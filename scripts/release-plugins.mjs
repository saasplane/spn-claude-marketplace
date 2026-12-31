#!/usr/bin/env node
// RESTATES: spn-foundation docs/04-capabilities/01-devex/03-agent/04-plugins/01-plugins.md § The
// place you are standing decides the install mode, and § What names a plugin, and what a version
// means (RULE.DEVEX.AGENT.109, RULE.DEVEX.AGENT.110). The chapter is the source of truth; a rule change
// is edited there first, then here, in the same change.
//
// The plugins' one release command. The four plugins release in lockstep at one version, and the
// marketplace's release tag is that version.
//
//     npm run release:plugins -- prepare <version> [--skip-cases "<reason>"] [--all-suites]    write the version, build, test, run the proposal cases, commit
//     npm run release:plugins -- prepare <version> --local     stage the plugins into the machine store at <version>-local.<n>; no commit, no tag
//     npm run release:plugins -- tag                  print the five tags the release would cut, and the channel (the dry run: nothing is tagged)
//     npm run release:plugins -- tag --dry-run        the same, named; it refuses to go with --push
//     npm run release:plugins -- tag --push           cut them, push them, read them back
//
// A VERSION IS A RELEASE `X.Y.Z` OR A CANDIDATE `X.Y.Z-rc.N`. A candidate is published while a release is reviewed, on the `next` channel,
// tagged `vX.Y.Z-rc.N`; earlier candidates stay, and each review fix is the next one. The release `vX.Y.Z` is the approved candidate's
// exact contents and is never rebuilt: its tag is refused where a file other than a manifest differs from the newest candidate in
// anything but the version it stamps, and its prepare runs no test again, because the candidate's proof stands. A fix after a release is
// `X.Y.(Z+1)`, through its own candidates. A candidate tags `origin/develop` or `origin/main`; a release tags `origin/main` only.
// `repo agent-sync` installs releases by default, and a workspace may opt into `next`.
//
// PREPARE refuses a dirty tree, a version that is not `X.Y.Z`, one not above the newest `vX.Y.Z`
// tag on `origin`, read by number as Support reads it, and a book whose parentheses do not read, checked before anything is written. It writes the version into every manifest
// the listing names (the field only, every other byte kept), runs `build:plugins` and the whole
// test run, and commits the manifests, any rebuilt `dist/` and each plugin's generated command list (`src/refs/commands.md`, whose
// head the build stamps with the version) by path; any other file the build or the tests changed refuses the release. It pushes nothing: the commit
// travels by the usual PRs, to `develop` and then to `main`.
//
// TAG runs on `main` once that commit has landed. It refuses unless `HEAD` is `origin/main`, the
// tree is clean, the manifests agree and none of the five tags exists locally or on `origin`.
// Without `--push` it prints the tags and their messages and changes nothing. With `--push` it cuts
// them annotated, pushes those five refs and no others, and reads them back from `origin`, failing
// by name on any that did not land on `HEAD`.
//
// PREPARE --LOCAL STAGES A LOCAL BUILD (RULE.DEVEX.FUNCTION.144, spn-foundation 05-deliver.md § Local releases). Run in a worktree while the
// developer reviews: it writes `<version>-local.<n>` into the manifests, builds, runs the suites whose inputs changed (every other package's
// green run is reused), and copies the marketplace listing and each plugin's `src/` into the machine store,
// `~/.saasplane/state/store/saasplane/plugin/saasplane/<version>-local.<n>/`, laid out as the repository lays them out, with a `release.json`.
// Then it puts the manifests and the command lists back, so the worktree holds no local version. It refuses a manifest with an uncommitted
// change of its own, makes no commit and no tag, and reaches no channel; `spnutils workspace agent-sync --local` installs the newest build.
//
// THE TEST RUN REUSES WHAT ALREADY PASSED ON THE SAME INPUTS (scripts/lib/package-scope.mjs): a package whose files, root scripts,
// lockfile, restated book chapters and imported packages are as they were when its suite last passed reuses that green run, so a
// release right after a green full run runs nothing again. Writing the version and rebuilding `dist/` change no input. The commit
// names which suites ran and which were reused; `--all-suites` runs every one.
//
// THE PROPOSAL CASES RUN FIRST WHEN THE RELEASE'S DIFF TOUCHES THE IDEATE SKILL, THE PANEL OR THE CARD GRAMMAR (RULE.DEVEX.AGENT.169): each
// fixed case in tests/proposal-cases is answered by a fresh agent session, and a failed case restores the manifests and commits nothing.
// `--skip-cases` exists only with a reason, which is printed into the release commit.
//
// The repository is the one the command runs in — `npm run` runs it at the marketplace root.

import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";
import { pathToFileURL } from "node:url";
import { touchesProposalSurface } from "./lib/proposal-cases.mjs";
import { greenFile, suitesLine } from "./lib/package-scope.mjs";
import {
  CANDIDATE_CHANNEL, agreedVersion, candidateOf, compareVersions, isVersion, listedPlugins, newestCandidateNumber,
  newestReleaseNumber, readVersions, releaseTags, withVersion,
} from "./lib/plugin-versions.mjs";

const USAGE = [
  "usage: npm run release:plugins -- prepare <version> [--skip-cases \"<reason>\"] [--all-suites]   (<version> is X.Y.Z, or X.Y.Z-rc.N for a candidate)",
  "       npm run release:plugins -- prepare <version> --local   (stage <version>-local.<n> into the machine store; no commit, no tag)",
  "       npm run release:plugins -- tag [--push | --dry-run]",
].join("\n");

class Refusal extends Error {}

function git(root, args, options = {}) {
  return execFileSync("git", ["-C", root, ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], ...options }).trim();
}

function repositoryRoot() {
  try {
    return execFileSync("git", ["rev-parse", "--show-toplevel"], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
  } catch {
    throw new Refusal("not inside a git repository — run it at the marketplace root");
  }
}

/** The tag of the newest candidate of `base` on origin, or null where none was cut. */
function newestCandidateTag(root, base) {
  const n = newestCandidateNumber(remoteTags(root), base);
  return n > 0 ? `v${base}-rc.${n}` : null;
}

/**
 * The release is the approved candidate's exact contents (never rebuilt): the files that differ from the candidate's tag are the
 * manifests, and files whose only changed lines are the version they stamp. Returns the paths that differ in anything else.
 */
function departuresFromCandidate(root, candidateTag, version, manifests) {
  const candidateVersion = candidateTag.slice(1);
  const names = git(root, ["diff", "--name-only", candidateTag, "HEAD"]).split("\n").filter(Boolean);
  return names.filter((name) => {
    if (manifests.has(name)) return false;
    const lines = git(root, ["diff", "-U0", candidateTag, "HEAD", "--", name]).split("\n")
      .filter((line) => /^[+-]/.test(line) && !/^(\+\+\+|---)/.test(line));
    const removed = lines.filter((line) => line.startsWith("-")).map((line) => line.slice(1));
    const added = lines.filter((line) => line.startsWith("+")).map((line) => line.slice(1));
    // A CHANGED LINE IS THE CANDIDATE'S LINE WITH THE VERSION REPLACED, never a line that merely holds the version: each added line
    // equals the removed line at its place once the candidate's version is the release's.
    const stampOnly = removed.length === added.length && removed.every((line, at) => line.split(candidateVersion).join(version) === added[at]);
    return !stampOnly;
  });
}

function refuseDirty(root) {
  const status = git(root, ["status", "--porcelain"]);
  if (status) throw new Refusal(`the tree is not clean — commit or set aside first:\n${status}`);
}

function remoteTags(root) {
  return git(root, ["ls-remote", "--tags", "origin"]);
}

function run(root, command, args) {
  execFileSync(command, args, { cwd: root, stdio: "inherit" });
}

/**
 * The restates module the book is read through: the bundle the checkout holds where it holds one, else the source bundled the
 * way the build bundles it (`bundle`, `node`, `esm`, `node22`) into a folder of its own, so the check can run before any build.
 * Null where the checkout holds neither.
 */
async function restatesModule(root) {
  const plugin = join(root, "packages", "plugin-spn-devex", "src");
  const bundle = join(plugin, "dist", "commands", "restates", "check.mjs");
  if (existsSync(bundle)) return import(pathToFileURL(bundle).href);
  const entry = join(plugin, "scripts", "commands", "restates", "check.ts");
  if (!existsSync(entry)) return null;
  const esbuild = await import("esbuild");
  const folder = mkdtempSync(join(tmpdir(), "restates-"));
  try {
    const outfile = join(folder, "check.mjs");
    await esbuild.build({ entryPoints: [entry], outfile, bundle: true, platform: "node", format: "esm", target: "node22", logLevel: "silent" });
    return await import(pathToFileURL(outfile).href);
  } finally { rmSync(folder, { recursive: true, force: true }); }
}

/**
 * The faults of the book the build reads, read through the restates module; none where there is none or no book. SPN_BOOK names
 * that book when it is not the sibling `spn-foundation`, exactly as the build finds it, so the check and the rules index read one
 * book. Reading the book writes its rules index, so where the book has a fault the files that write changed are put back, and a
 * refusal leaves the tree as it found it.
 */
async function bookFaults(root) {
  const restates = await restatesModule(root);
  if (restates === null) return [];
  const book = restates.findBook(process.env.SPN_BOOK || undefined, root);
  if (book === null) return [];
  const { faults, written = [] } = restates.writeRulesIndex(book, root);
  if (faults.length > 0 && written.length > 0) git(root, ["checkout", "--", ...written]);
  return faults;
}

/**
 * The book as `origin/develop` holds it, in a folder of its own named as the book is, so a stamp's path still resolves. Null where
 * the book is no repository with that branch. A fetch that fails leaves the branch as this checkout last saw it, and says so.
 */
function developBook(book) {
  let commit;
  try {
    try { git(book, ["fetch", "-q", "origin", "develop"]); } catch { console.log("the book's origin/develop could not be fetched — read as this checkout last saw it"); }
    commit = git(book, ["rev-parse", "--verify", "-q", "origin/develop^{commit}"]);
  } catch { return null; }
  const folder = mkdtempSync(join(tmpdir(), "release-book-"));
  const path = join(folder, basename(book));
  execFileSync("git", ["clone", "-q", "--shared", "--no-checkout", git(book, ["rev-parse", "--show-toplevel"]), path], { stdio: ["ignore", "pipe", "pipe"] });
  git(path, ["checkout", "-q", "--detach", commit]);
  return { path, commit, remove: () => rmSync(folder, { recursive: true, force: true }) };
}

/**
 * THE PLUGINS STAND IN STEP WITH THE BOOK (F8.30): `restates check`, every kind at once, against the book at `origin/develop`, so a
 * release never counts a line the book has not landed. SPN_BOOK names a book outright, and it is read as it stands. The count it
 * returns is drift, level, undeclared, unstamped, broken-header and misplaced lines together; any above 0 is a refusal. Null where
 * there is no book or no restates module, as for `bookFaults`, so a checkout with no book beside it still prepares a candidate it
 * cannot judge. A local release does not ask this, so it works while the book's branch is unpushed.
 */
async function restatesDrift(root) {
  const restates = await restatesModule(root);
  if (restates === null) return null;
  const named = process.env.SPN_BOOK || undefined;
  const book = restates.findBook(named, root);
  if (book === null) return null;
  const landed = named === undefined && existsSync(book) ? developBook(book) : null;
  if (landed === null) return restates.main([book], root);
  try {
    console.log(`restates check reads the book at origin/develop (${landed.commit.slice(0, 9)})`);
    return restates.main([landed.path], root);
  } finally { landed.remove(); }
}

/** The paths changed since the newest release, or null where that release's tag is not in this checkout (then the cases run). */
function changedSince(root, newest) {
  if (newest === null) return null;
  try { return git(root, ["diff", "--name-only", `v${newest}`, "HEAD"]).split("\n").filter(Boolean); } catch { return null; }
}

async function prepare(root, version, skipReason = null, allSuites = false) {
  if (!version) throw new Refusal(`prepare needs a version\n${USAGE}`);
  if (!isVersion(version)) throw new Refusal(`"${version}" is not a version — write it as X.Y.Z, or X.Y.Z-rc.N for a candidate, numbers only`);
  refuseDirty(root);
  const newest = newestReleaseNumber(remoteTags(root));
  const candidate = candidateOf(version);
  if (newest !== null && compareVersions(version, newest) <= 0) {
    throw new Refusal(`${version} is not above the newest release, v${newest} — choose a number above it`);
  }
  if (candidate !== null) {
    const last = newestCandidateNumber(remoteTags(root), candidate.base);
    if (candidate.n <= last) throw new Refusal(`${version} is not above the newest candidate, v${candidate.base}-rc.${last} — each review round is the next number`);
  }
  // A release whose candidate was cut is that candidate's contents: the candidate's proof stands, so the suites and the cases do not run again.
  const approved = candidate === null ? newestCandidateTag(root, version) : null;
  if (approved !== null) console.log(`${version} follows ${approved}: its proof stands, so no suite and no proposal case runs again`);

  // A book with a parenthesis that does not read is never released: the rules index would leave that rule out. It is read first,
  // so a refusal comes before the version is written or anything is built.
  const faults = await bookFaults(root);
  if (faults.length > 0) {
    throw new Refusal(`the book holds ${faults.length} parenthes(es) that do not read — nothing is written, built or committed:\n${faults.join("\n")}`);
  }

  const drift = await restatesDrift(root);
  if (drift !== null && drift > 0) {
    throw new Refusal(`restates check reads ${drift} line(s) above 0 against the book — bring the plugins in step with the book (\`spn-devex restates check\`); nothing is written, built or committed`);
  }
  if (drift === 0) console.log("restates check: drift 0");

  const plugins = listedPlugins(root);
  for (const plugin of plugins) {
    const path = join(root, plugin.manifest);
    writeFileSync(path, withVersion(readFileSync(path, "utf8"), version, plugin.manifest), "utf8");
  }
  agreedVersion(readVersions(root));
  console.log(`wrote ${version} into ${plugins.map((plugin) => plugin.manifest).join(", ")}`);

  const restore = () => git(root, ["checkout", "--", ...plugins.map((plugin) => plugin.manifest)]);
  try {
    run(root, "npm", ["run", "build:plugins"]);
  } catch {
    restore();
    throw new Refusal("the build or the tests failed — the manifests are restored and nothing is committed");
  }
  if (approved === null) try {
    rmSync(greenFile(root, "summary"), { force: true });
    run(root, "npm", ["test", ...(allSuites ? ["--", "--all"] : [])]);
  } catch {
    restore();
    throw new Refusal("the build or the tests failed — the manifests are restored and nothing is committed");
  }

  // THE PROPOSAL CASES (RULE.DEVEX.AGENT.169): run when the diff touches what they guard, and a failed case holds the release.
  const touched = changedSince(root, newest);
  if (approved !== null) { /* the candidate's cases stand */ }
  else if (skipReason !== null) console.log(`proposal cases skipped — ${skipReason}`);
  else if (touched === null || touchesProposalSurface(touched)) {
    console.log("proposal cases: the release changes the ideate skill, the panel or the card grammar — running them");
    const { runAndReport } = await import("./proposal-cases.mjs");
    const workspace = process.env.SPN_WORKSPACE ? process.env.SPN_WORKSPACE : join(root, "..");
    if (!runAndReport(workspace)) {
      restore();
      throw new Refusal("a proposal case failed — the manifests are restored and nothing is committed (`--skip-cases \"<reason>\"` skips them, and the reason goes into the release commit)");
    }
  }

  const manifests = new Set(plugins.map((plugin) => plugin.manifest));
  // `-z` keeps each entry's two status columns intact, where a trimmed line would lose the first.
  const changed = execFileSync("git", ["-C", root, "status", "--porcelain", "-z", "--untracked-files=all"], { encoding: "utf8" })
    .split("\0").filter(Boolean).map((entry) => entry.slice(3));
  // A release carries the manifests, the rebuilt `dist/`, and each plugin's generated command list (`src/refs/commands.md`), whose
  // head `build:plugins` stamps with the version being released. Anything else the build or the tests changed is stray.
  const carried = (path) =>
    manifests.has(path) || /^packages\/[^/]+\/src\/dist\//.test(path) || /^packages\/[^/]+\/src\/refs\/commands\.md$/.test(path);
  const stray = changed.filter((path) => !carried(path));
  if (stray.length > 0) {
    throw new Refusal(`the build or the tests changed files a release does not carry — nothing is committed:\n${stray.join("\n")}`);
  }
  git(root, ["add", "--", ...changed]);
  let summary = null;
  try { summary = JSON.parse(readFileSync(greenFile(root, "summary"), "utf8")); } catch { /* a run that left no summary names nothing */ }
  const suites = suitesLine(summary);
  if (suites) console.log(suites);
  git(root, ["commit", "-q", "-m", `chore(release): plugins ${version}`, ...(suites ? ["-m", suites] : []), ...(skipReason !== null ? ["-m", `Proposal cases skipped: ${skipReason}`] : []), "--", ...changed]);
  console.log(`committed ${changed.length} file(s) as "chore(release): plugins ${version}" — nothing is pushed`);
  console.log("next: the PRs to develop and then to main; on main, `npm run release:plugins -- tag`, then `-- tag --push`");
}

/** The machine store's root, as spnutils reads it: `SPN_STORE_ROOT` where a case names its own, else `<machine home>/state/store`. */
const storeRoot = () => process.env.SPN_STORE_ROOT || join(process.env.SPN_MACHINE_HOME || join(homedir(), ".saasplane"), "state", "store");

/** The next local version of `version` the store holds no folder for: `<version>-local.<n>`, numbered from 1. */
function nextLocalVersion(folder, version) {
  let names = [];
  try { names = readdirSync(folder); } catch { names = []; }
  const taken = names.map((name) => new RegExp(`^${version.replace(/\./g, "\\.")}-local\\.(\\d+)$`).exec(name)).filter(Boolean).map((m) => Number(m[1]));
  return `${version}-local.${taken.length ? Math.max(...taken) + 1 : 1}`;
}

async function prepareLocal(root, version) {
  if (!version) throw new Refusal(`prepare --local needs a version\n${USAGE}`);
  if (!/^\d+\.\d+\.\d+$/.test(version)) throw new Refusal(`"${version}" is not X.Y.Z — a local build is numbered from the release it leads to`);
  const plugins = listedPlugins(root);
  const files = [...plugins.map((plugin) => plugin.manifest), ...plugins.map((plugin) => join(dirname(dirname(plugin.manifest)), "refs", "commands.md"))]
    .filter((path) => existsSync(join(root, path)));
  const dirty = git(root, ["status", "--porcelain", "--", ...files]);
  if (dirty) throw new Refusal(`a manifest or a command list holds an uncommitted change of its own, which the local build would put back — commit it first:\n${dirty}`);
  const faults = await bookFaults(root);
  if (faults.length > 0) throw new Refusal(`the book holds ${faults.length} parenthes(es) that do not read — nothing is built or staged:\n${faults.join("\n")}`);

  const home = join(storeRoot(), "saasplane", "plugin", "saasplane");
  const local = nextLocalVersion(home, version);
  for (const plugin of plugins) {
    const path = join(root, plugin.manifest);
    writeFileSync(path, withVersion(readFileSync(path, "utf8"), local, plugin.manifest), "utf8");
  }
  const restore = () => git(root, ["checkout", "--", ...files]);
  try {
    run(root, "npm", ["run", "build:plugins"]);
    rmSync(greenFile(root, "summary"), { force: true });
    run(root, "npm", ["test"]);
  } catch {
    restore();
    throw new Refusal("the build or the tests failed — the manifests are put back and nothing is staged");
  }
  // A WHOLE FOLDER OR NOTHING: the copy is made in a staging folder beside the version, then renamed into place.
  const staging = join(home, `.staging-${local}`);
  const target = join(home, local);
  try {
    rmSync(staging, { recursive: true, force: true });
    mkdirSync(join(staging, ".claude-plugin"), { recursive: true });
    cpSync(join(root, ".claude-plugin", "marketplace.json"), join(staging, ".claude-plugin", "marketplace.json"));
    for (const plugin of plugins) {
      const source = dirname(dirname(plugin.manifest));
      cpSync(join(root, source), join(staging, source), { recursive: true, filter: (from) => !/[\\/]node_modules([\\/]|$)/.test(from) });
    }
    let summary = null;
    try { summary = JSON.parse(readFileSync(greenFile(root, "summary"), "utf8")); } catch { /* none */ }
    writeFileSync(join(staging, "release.json"), `${JSON.stringify({
      kind: "plugin", name: "saasplane", version: local, repository: "spn-claude-marketplace", commit: git(root, ["rev-parse", "HEAD"]),
      dirty: git(root, ["status", "--porcelain"]) !== "", plugins: plugins.map((plugin) => plugin.name), checks: suitesLine(summary) ?? "the touched suites", at: new Date().toISOString(),
    }, null, 2)}\n`, "utf8");
    renameSync(staging, target);
  } catch (error) {
    rmSync(staging, { recursive: true, force: true });
    restore();
    throw new Refusal(`the store could not take the build — nothing is staged: ${error.message}`);
  }
  restore();
  console.log(`staged plugins ${local} into ${target} — the manifests are put back; nothing is committed or tagged`);
  console.log("next: `spnutils workspace agent-sync --local` installs it, and a fresh window loads it");
}

function tag(root, push) {
  git(root, ["fetch", "-q", "origin"]);
  const head = git(root, ["rev-parse", "HEAD"]);
  const remoteHead = (branch) => { try { return git(root, ["rev-parse", "--verify", "-q", `refs/remotes/origin/${branch}`]); } catch { return null; } };
  const main = remoteHead("main");
  refuseDirty(root);
  const plugins = readVersions(root);
  const version = agreedVersion(plugins);
  const candidate = candidateOf(version);
  if (candidate === null && head !== main) throw new Refusal(`HEAD is not origin/main — the release tags only the commit main holds (HEAD ${head.slice(0, 8)}, origin/main ${main ? main.slice(0, 8) : "missing"})`);
  if (candidate !== null && head !== main && head !== remoteHead("develop")) {
    throw new Refusal(`HEAD is not origin/develop or origin/main — a candidate tags the commit under review (HEAD ${head.slice(0, 8)})`);
  }
  const tags = releaseTags(plugins, version);
  // The release is the approved candidate's exact contents, never rebuilt.
  let approved = null;
  if (candidate === null) {
    approved = newestCandidateTag(root, version);
    if (approved !== null) {
      const departures = departuresFromCandidate(root, approved, version, new Set(plugins.map((plugin) => plugin.manifest)));
      if (departures.length > 0) throw new Refusal(`${version} is not ${approved}'s contents — these files differ from the approved candidate beyond its version:\n${departures.join("\n")}\ncut a new candidate for the fix`);
    }
  }

  const onRemote = new Set(remoteTags(root).split("\n").map((line) => line.split(/\s+/)[1]).filter(Boolean));
  const existing = tags.filter((t) => {
    let local = false;
    try { git(root, ["rev-parse", "--verify", "-q", `refs/tags/${t.name}`]); local = true; } catch { local = false; }
    return local || onRemote.has(`refs/tags/${t.name}`);
  });
  if (existing.length > 0) throw new Refusal(`already tagged: ${existing.map((t) => t.name).join(", ")} — a release is cut once`);

  if (!push) {
    console.log(candidate !== null
      ? `the candidate ${version} would cut, on ${head.slice(0, 8)}, for the channel ${CANDIDATE_CHANNEL}:`
      : `the release of ${version} would cut, on ${head.slice(0, 8)}${approved !== null ? `, the contents of ${approved}` : " (no candidate was cut for it)"}:`);
    for (const t of tags) console.log(`  ${t.name.padEnd(30)} ${t.message}`);
    console.log("nothing is tagged — run `-- tag --push` to cut and push them");
    return;
  }

  for (const t of tags) git(root, ["tag", "-a", t.name, "-m", t.message, head]);
  git(root, ["push", "-q", "origin", ...tags.map((t) => `refs/tags/${t.name}`)]);
  const landed = new Map(remoteTags(root).split("\n").filter(Boolean).map((line) => {
    const [sha, ref] = line.split(/\s+/);
    return [ref, sha];
  }));
  const missing = tags.filter((t) => landed.get(`refs/tags/${t.name}^{}`) !== head);
  if (missing.length > 0) throw new Refusal(`did not land on origin at ${head.slice(0, 8)}: ${missing.map((t) => t.name).join(", ")}`);
  for (const t of tags) console.log(`  pushed ${t.name}`);
  console.log(candidate !== null
    ? `candidate ${version} published on the ${CANDIDATE_CHANNEL} channel: ${tags.length} tags on origin, at ${head.slice(0, 8)}`
    : `released ${version}: ${tags.length} tags on origin, at ${head.slice(0, 8)}`);
}

const [action, ...rest] = process.argv.slice(2);
try {
  const root = repositoryRoot();
  if (action === "prepare") {
    const at = rest.indexOf("--skip-cases");
    let skipReason = null;
    if (at >= 0) {
      skipReason = (rest[at + 1] ?? "").trim();
      if (!skipReason || skipReason.startsWith("--")) throw new Refusal(`--skip-cases needs a reason, which is printed into the release commit\n${USAGE}`);
      rest.splice(at, 2);
    }
    const allSuites = rest.includes("--all-suites");
    if (allSuites) rest.splice(rest.indexOf("--all-suites"), 1);
    if (rest.includes("--local")) { rest.splice(rest.indexOf("--local"), 1); await prepareLocal(root, rest[0]); }
    else await prepare(root, rest[0], skipReason, allSuites);
  }
  else if (action === "tag") {
    const unknown = rest.filter((arg) => arg !== "--push" && arg !== "--dry-run");
    if (unknown.length > 0) throw new Refusal(`unknown option(s): ${unknown.join(" ")}\n${USAGE}`);
    if (rest.includes("--push") && rest.includes("--dry-run")) throw new Refusal(`--dry-run tags nothing, so it does not go with --push\n${USAGE}`);
    tag(root, rest.includes("--push"));
  } else throw new Refusal(action ? `unknown action "${action}"\n${USAGE}` : USAGE);
} catch (error) {
  // A refusal, a manifest the shared reader refuses, or a git command that failed: each is said in
  // one line by its own message, and the command exits non-zero.
  const said = error instanceof Refusal ? error.message : String(error.stderr || error.message).trim();
  console.error(`release:plugins refused — ${said}`);
  process.exit(1);
}
