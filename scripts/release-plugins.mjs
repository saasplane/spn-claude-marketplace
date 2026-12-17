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
//     npm run release:plugins -- tag                  print the five tags the release would cut
//     npm run release:plugins -- tag --push           cut them, push them, read them back
//
// PREPARE refuses a dirty tree, a version that is not `X.Y.Z`, one not above the newest `vX.Y.Z`
// tag on `origin`, read by number as Support reads it, and a book whose parentheses do not read, checked before anything is written. It writes the version into every manifest
// the listing names (the field only, every other byte kept), runs `build:plugins` and the whole
// test run, and commits the manifests and any rebuilt `dist/` by path. It pushes nothing: the commit
// travels by the usual PRs, to `develop` and then to `main`.
//
// TAG runs on `main` once that commit has landed. It refuses unless `HEAD` is `origin/main`, the
// tree is clean, the manifests agree and none of the five tags exists locally or on `origin`.
// Without `--push` it prints the tags and their messages and changes nothing. With `--push` it cuts
// them annotated, pushes those five refs and no others, and reads them back from `origin`, failing
// by name on any that did not land on `HEAD`.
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
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { touchesProposalSurface } from "./lib/proposal-cases.mjs";
import { greenFile, suitesLine } from "./lib/package-scope.mjs";
import {
  VERSION_PATTERN, agreedVersion, compareVersions, listedPlugins, newestReleaseNumber, readVersions,
  releaseTags, withVersion,
} from "./lib/plugin-versions.mjs";

const USAGE = [
  "usage: npm run release:plugins -- prepare <version> [--skip-cases \"<reason>\"] [--all-suites]",
  "       npm run release:plugins -- tag [--push]",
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

/** The paths changed since the newest release, or null where that release's tag is not in this checkout (then the cases run). */
function changedSince(root, newest) {
  if (newest === null) return null;
  try { return git(root, ["diff", "--name-only", `v${newest}`, "HEAD"]).split("\n").filter(Boolean); } catch { return null; }
}

async function prepare(root, version, skipReason = null, allSuites = false) {
  if (!version) throw new Refusal(`prepare needs a version\n${USAGE}`);
  if (!VERSION_PATTERN.test(version)) throw new Refusal(`"${version}" is not a version — write it as X.Y.Z, numbers only`);
  refuseDirty(root);
  const newest = newestReleaseNumber(remoteTags(root));
  if (newest !== null && compareVersions(version, newest) <= 0) {
    throw new Refusal(`${version} is not above the newest release, v${newest} — choose a number above it`);
  }

  // A book with a parenthesis that does not read is never released: the rules index would leave that rule out. It is read first,
  // so a refusal comes before the version is written or anything is built.
  const faults = await bookFaults(root);
  if (faults.length > 0) {
    throw new Refusal(`the book holds ${faults.length} parenthes(es) that do not read — nothing is written, built or committed:\n${faults.join("\n")}`);
  }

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
  try {
    rmSync(greenFile(root, "summary"), { force: true });
    run(root, "npm", ["test", ...(allSuites ? ["--", "--all"] : [])]);
  } catch {
    restore();
    throw new Refusal("the build or the tests failed — the manifests are restored and nothing is committed");
  }

  // THE PROPOSAL CASES (RULE.DEVEX.AGENT.169): run when the diff touches what they guard, and a failed case holds the release.
  const touched = changedSince(root, newest);
  if (skipReason !== null) console.log(`proposal cases skipped — ${skipReason}`);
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
  const stray = changed.filter((path) => !manifests.has(path) && !/^packages\/[^/]+\/src\/dist\//.test(path));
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

function tag(root, push) {
  git(root, ["fetch", "-q", "origin"]);
  const head = git(root, ["rev-parse", "HEAD"]);
  let main = null;
  try { main = git(root, ["rev-parse", "--verify", "-q", "refs/remotes/origin/main"]); } catch { main = null; }
  if (head !== main) throw new Refusal(`HEAD is not origin/main — the release tags only the commit main holds (HEAD ${head.slice(0, 8)}, origin/main ${main ? main.slice(0, 8) : "missing"})`);
  refuseDirty(root);
  const plugins = readVersions(root);
  const version = agreedVersion(plugins);
  const tags = releaseTags(plugins, version);

  const onRemote = new Set(remoteTags(root).split("\n").map((line) => line.split(/\s+/)[1]).filter(Boolean));
  const existing = tags.filter((t) => {
    let local = false;
    try { git(root, ["rev-parse", "--verify", "-q", `refs/tags/${t.name}`]); local = true; } catch { local = false; }
    return local || onRemote.has(`refs/tags/${t.name}`);
  });
  if (existing.length > 0) throw new Refusal(`already tagged: ${existing.map((t) => t.name).join(", ")} — a release is cut once`);

  if (!push) {
    console.log(`the release of ${version} would cut, on ${head.slice(0, 8)}:`);
    for (const t of tags) console.log(`  ${t.name.padEnd(24)} ${t.message}`);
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
  console.log(`released ${version}: ${tags.length} tags on origin, at ${head.slice(0, 8)}`);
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
    await prepare(root, rest[0], skipReason, allSuites);
  }
  else if (action === "tag") {
    const unknown = rest.filter((arg) => arg !== "--push");
    if (unknown.length > 0) throw new Refusal(`unknown option(s): ${unknown.join(" ")}\n${USAGE}`);
    tag(root, rest.includes("--push"));
  } else throw new Refusal(action ? `unknown action "${action}"\n${USAGE}` : USAGE);
} catch (error) {
  // A refusal, a manifest the shared reader refuses, or a git command that failed: each is said in
  // one line by its own message, and the command exits non-zero.
  const said = error instanceof Refusal ? error.message : String(error.stderr || error.message).trim();
  console.error(`release:plugins refused — ${said}`);
  process.exit(1);
}
