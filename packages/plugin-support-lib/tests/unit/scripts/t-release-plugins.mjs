// The plugins' release command, `scripts/release-plugins.mjs`, run against a temporary marketplace
// with a bare repository as its `origin` — never the real one. Every case builds its own pair, so no
// case reads what another left behind (RULE.DEVEX.AGENT.110).
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const SCRIPT = resolve(import.meta.dirname, "../../../../../scripts/release-plugins.mjs");
const PLUGINS = ["spn-devex", "spn-surface", "spn-apps", "spn-infra"];

let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`);
};

// The person's own git settings never reach a case: no signing, no hooks, a fixed identity.
function isolatedEnv(home) {
  const config = join(home, "gitconfig");
  writeFileSync(config, "[init]\n\tdefaultBranch = main\n[tag]\n\tgpgSign = false\n[commit]\n\tgpgSign = false\n", "utf8");
  return {
    ...process.env,
    GIT_CONFIG_GLOBAL: config, GIT_CONFIG_NOSYSTEM: "1",
    GIT_AUTHOR_NAME: "Release Case", GIT_AUTHOR_EMAIL: "case@example.invalid",
    GIT_COMMITTER_NAME: "Release Case", GIT_COMMITTER_EMAIL: "case@example.invalid",
  };
}

/** A marketplace with four listed plugins at disagreeing numbers, pushed to a bare `origin` tagged `v0.4.0`. */
function fixture() {
  const home = mkdtempSync(join(tmpdir(), "release-plugins-"));
  const env = isolatedEnv(home);
  const remote = join(home, "remote.git");
  const work = join(home, "work");
  const git = (cwd, ...args) => {
    const result = spawnSync("git", args, { cwd, env, encoding: "utf8" });
    if (result.status !== 0) throw new Error(`git ${args.join(" ")}: ${result.stderr}`);
    return result.stdout.trim();
  };
  git(home, "init", "-q", "--bare", "-b", "main", remote);
  git(home, "init", "-q", "-b", "main", work);
  mkdirSync(join(work, ".claude-plugin"), { recursive: true });
  writeFileSync(join(work, ".claude-plugin", "marketplace.json"), JSON.stringify({
    name: "fixture",
    plugins: PLUGINS.map((name) => ({ name, source: `./packages/plugin-${name}/src` })),
  }, null, 2) + "\n", "utf8");
  const numbers = { "spn-devex": "0.75.0", "spn-surface": "0.3.0", "spn-apps": "0.67.0", "spn-infra": "0.59.0" };
  for (const name of PLUGINS) {
    const dir = join(work, "packages", `plugin-${name}`, "src", ".claude-plugin");
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, "plugin.json"),
      `{\n  "name": "${name}",\n  "version": "${numbers[name]}",\n  "description": "fixture \\u2014 ${name}"\n}\n`, "utf8");
  }
  // The build writes one bundle, so prepare has a rebuilt `dist/` to carry; the tests pass.
  const build = "node -e \"require('fs').mkdirSync('packages/plugin-spn-devex/src/dist',{recursive:true});"
    + "require('fs').writeFileSync('packages/plugin-spn-devex/src/dist/cli.mjs','// built')\"";
  writeFileSync(join(work, "package.json"), JSON.stringify({
    name: "fixture", private: true, scripts: { "build:plugins": build, test: "node -e \"\"" },
  }, null, 2) + "\n", "utf8");
  git(work, "add", "-A");
  git(work, "commit", "-q", "-m", "fixture");
  git(work, "remote", "add", "origin", remote);
  git(work, "push", "-q", "origin", "main");
  git(work, "tag", "-a", "v0.4.0", "-m", "SaaS Plane marketplace 0.4.0");
  git(work, "push", "-q", "origin", "refs/tags/v0.4.0");
  git(work, "fetch", "-q", "origin");
  const release = (...args) => spawnSync(process.execPath, [SCRIPT, ...args], { cwd: work, env, encoding: "utf8" });
  const manifest = (name) => readFileSync(join(work, "packages", `plugin-${name}`, "src", ".claude-plugin", "plugin.json"), "utf8");
  const versionOf = (name) => JSON.parse(manifest(name)).version;
  /** Sets all four manifests to one version and lands that commit on origin/main. */
  const landAt = (version, off = {}) => {
    for (const name of PLUGINS) {
      const path = join(work, "packages", `plugin-${name}`, "src", ".claude-plugin", "plugin.json");
      writeFileSync(path, manifest(name).replace(/"version": "[^"]*"/, `"version": "${off[name] ?? version}"`), "utf8");
    }
    git(work, "commit", "-q", "-am", `land ${version}`);
    git(work, "push", "-q", "origin", "main");
    git(work, "fetch", "-q", "origin");
  };
  /** A read that may find nothing: the empty string rather than a throw, so a missing tag is a failed case. */
  const read = (cwd, ...args) => { try { return git(cwd, ...args); } catch { return ""; } };
  const cleanup = () => rmSync(home, { recursive: true, force: true });
  return { home, work, remote, git, read, release, manifest, versionOf, landAt, cleanup };
}

const said = (result) => `${result.stdout}${result.stderr}`;

console.log("=== prepare writes all four and commits");
{
  const f = fixture();
  try {
    const before = f.manifest("spn-devex");
    const result = f.release("prepare", "0.76.0");
    ok("exits 0", result.status === 0, said(result));
    ok("all four carry 0.76.0", PLUGINS.every((name) => f.versionOf(name) === "0.76.0"), PLUGINS.map(f.versionOf).join(" "));
    ok("only the version field moved", f.manifest("spn-devex") === before.replace("0.75.0", "0.76.0"));
    ok("committed as chore(release): plugins 0.76.0", f.git(f.work, "log", "-1", "--format=%s") === "chore(release): plugins 0.76.0");
    const files = f.git(f.work, "show", "--name-only", "--format=", "HEAD").split("\n").sort();
    ok("the commit holds the four manifests and the rebuilt dist/", files.length === 5
      && files.includes("packages/plugin-spn-devex/src/dist/cli.mjs"), files.join(", "));
    ok("the tree is clean after", f.git(f.work, "status", "--porcelain") === "");
    ok("nothing is pushed", f.git(f.remote, "rev-parse", "main") !== f.git(f.work, "rev-parse", "HEAD"));
  } finally { f.cleanup(); }
}

console.log("\n=== prepare carries the generated command list the build stamps, and refuses any other file it changes");
{
  /** Points the fixture's build at a script that also writes `path`, and commits that, so the tree is clean for prepare. */
  const buildAlsoWrites = (f, path) => {
    const pkg = JSON.parse(readFileSync(join(f.work, "package.json"), "utf8"));
    pkg.scripts["build:plugins"] += ` && node -e "require('fs').mkdirSync(require('path').dirname('${path}'),{recursive:true});`
      + `require('fs').writeFileSync('${path}','<!-- stamped -->')"`;
    writeFileSync(join(f.work, "package.json"), JSON.stringify(pkg, null, 2) + "\n", "utf8");
    f.git(f.work, "commit", "-q", "-am", "build also writes");
  };
  const carried = fixture();
  try {
    buildAlsoWrites(carried, "packages/plugin-spn-devex/src/refs/commands.md");
    const result = carried.release("prepare", "0.76.0");
    ok("a stamped src/refs/commands.md is carried", result.status === 0, said(result));
    const files = carried.git(carried.work, "show", "--name-only", "--format=", "HEAD").split("\n");
    ok("the release commit holds it", files.includes("packages/plugin-spn-devex/src/refs/commands.md"), files.join(", "));
  } finally { carried.cleanup(); }
  const stray = fixture();
  try {
    buildAlsoWrites(stray, "packages/plugin-spn-devex/src/refs/other.md");
    const result = stray.release("prepare", "0.76.0");
    ok("another ref the build changes is refused", result.status !== 0 && /does not carry/.test(said(result)), said(result));
    ok("and nothing is committed", stray.git(stray.work, "log", "-1", "--format=%s") === "build also writes");
  } finally { stray.cleanup(); }
}

console.log("\n=== prepare refuses a dirty tree, a malformed version, and one not above the newest tag");
{
  const f = fixture();
  try {
    writeFileSync(join(f.work, "stray.txt"), "x\n", "utf8");
    const dirty = f.release("prepare", "0.76.0");
    ok("a dirty tree is refused", dirty.status !== 0 && /not clean/.test(said(dirty)), said(dirty));
    ok("and nothing was written", f.versionOf("spn-devex") === "0.75.0");
    rmSync(join(f.work, "stray.txt"));
    for (const bad of ["0.76", "v0.76.0", "0.76.0-rc.0", "0.76.0-rc", "0.76.0-beta.1", "00.76.0"]) {
      const result = f.release("prepare", bad);
      ok(`"${bad}" is refused as malformed`, result.status !== 0 && /not a version/.test(said(result)), said(result));
    }
    for (const low of ["0.4.0", "0.3.9"]) {
      const result = f.release("prepare", low);
      ok(`${low} is refused, not above v0.4.0`, result.status !== 0 && /not above the newest release, v0\.4\.0/.test(said(result)), said(result));
    }
    f.git(f.work, "tag", "-a", "v0.10.0", "-m", "ten");
    f.git(f.work, "push", "-q", "origin", "refs/tags/v0.10.0");
    const numeric = f.release("prepare", "0.9.0");
    ok("the newest is read by number: 0.9.0 is below v0.10.0", numeric.status !== 0 && /v0\.10\.0/.test(said(numeric)), said(numeric));
    ok("no refusal wrote a manifest", PLUGINS.every((name) => f.versionOf(name) !== "0.9.0" && f.versionOf(name) !== "0.76.0"));
  } finally { f.cleanup(); }
}

console.log("\n=== tag refuses off origin/main, on versions that disagree, and on a tag that exists");
{
  const f = fixture();
  try {
    f.release("prepare", "0.76.0");
    const off = f.release("tag");
    ok("a prepared commit not yet on main is refused", off.status !== 0 && /not origin\/main/.test(said(off)), said(off));
  } finally { f.cleanup(); }
}
{
  const f = fixture();
  try {
    const disagree = f.release("tag");
    ok("four manifests that disagree are refused", disagree.status !== 0 && /disagree/.test(said(disagree)), said(disagree));
    f.landAt("0.76.0", { "spn-surface": "0.75.0" });
    const oneOff = f.release("tag");
    ok("one manifest off by one is refused, by name", oneOff.status !== 0 && /spn-surface 0\.75\.0/.test(said(oneOff)), said(oneOff));
  } finally { f.cleanup(); }
}
{
  const f = fixture();
  try {
    f.landAt("0.76.0");
    f.git(f.work, "tag", "-a", "spn-infra--v0.76.0", "-m", "spn-infra 0.76.0");
    const local = f.release("tag");
    ok("a tag that exists locally is refused, by name", local.status !== 0 && /already tagged: spn-infra--v0\.76\.0/.test(said(local)), said(local));
    f.git(f.work, "push", "-q", "origin", "refs/tags/spn-infra--v0.76.0");
    f.git(f.work, "tag", "-d", "spn-infra--v0.76.0");
    const remote = f.release("tag");
    ok("a tag that exists on origin is refused", remote.status !== 0 && /already tagged/.test(said(remote)), said(remote));
  } finally { f.cleanup(); }
}
{
  const f = fixture();
  try {
    f.landAt("0.76.0");
    writeFileSync(join(f.work, "stray.txt"), "x\n", "utf8");
    const dirty = f.release("tag");
    ok("a dirty tree is refused", dirty.status !== 0 && /not clean/.test(said(dirty)), said(dirty));
  } finally { f.cleanup(); }
}

console.log("\n=== tag prints five tags without --push, and cuts nothing");
{
  const f = fixture();
  try {
    f.landAt("0.76.0");
    const tagsBefore = f.git(f.work, "tag", "--list");
    const result = f.release("tag");
    const out = said(result);
    ok("exits 0", result.status === 0, out);
    ok("prints the marketplace tag and its message", out.includes("v0.76.0")
      && out.includes("SaaS Plane marketplace 0.76.0: spn-devex 0.76.0, spn-apps 0.76.0, spn-infra 0.76.0, spn-surface 0.76.0"), out);
    ok("prints a tag for each plugin", PLUGINS.every((name) => out.includes(`${name}--v0.76.0`) && out.includes(`${name} 0.76.0`)), out);
    ok("no tag is cut locally", f.git(f.work, "tag", "--list") === tagsBefore);
    ok("no tag reaches origin", f.git(f.remote, "tag", "--list") === "v0.4.0");
  } finally { f.cleanup(); }
}

console.log("\n=== a candidate X.Y.Z-rc.N is prepared, tagged on the next channel, and its release is its contents");
{
  const f = fixture();
  try {
    const prepared = f.release("prepare", "0.76.0-rc.1");
    ok("[MKT.SCRIPTS.672] a candidate version is prepared", prepared.status === 0, said(prepared));
    ok("all four carry 0.76.0-rc.1", PLUGINS.every((name) => f.versionOf(name) === "0.76.0-rc.1"), PLUGINS.map(f.versionOf).join(" "));
    ok("committed as chore(release): plugins 0.76.0-rc.1", f.git(f.work, "log", "-1", "--format=%s") === "chore(release): plugins 0.76.0-rc.1");
    f.git(f.work, "push", "-q", "origin", "main");
    f.git(f.work, "fetch", "-q", "origin");
    const dry = f.release("tag", "--dry-run");
    ok("[MKT.SCRIPTS.673] --dry-run names the candidate and the next channel and cuts nothing", dry.status === 0 && /candidate 0\.76\.0-rc\.1/.test(said(dry)) && /channel next/.test(said(dry))
      && said(dry).includes("v0.76.0-rc.1") && PLUGINS.every((name) => said(dry).includes(`${name}--v0.76.0-rc.1`)) && f.git(f.remote, "tag", "--list") === "v0.4.0", said(dry));
    const both = f.release("tag", "--dry-run", "--push");
    ok("[MKT.SCRIPTS.673] --dry-run does not go with --push", both.status !== 0 && /does not go with --push/.test(said(both)), said(both));
    const pushed = f.release("tag", "--push");
    ok("[MKT.SCRIPTS.672] the candidate's five tags reach origin", pushed.status === 0 && f.git(f.remote, "tag", "--list").split("\n").length === 6 && /next channel/.test(said(pushed)), said(pushed));
    ok("the candidate tag says it is a candidate", /candidate, channel next/.test(f.git(f.remote, "tag", "-l", "--format=%(contents:subject)", "v0.76.0-rc.1")));
    const again = f.release("prepare", "0.76.0-rc.1");
    ok("[MKT.SCRIPTS.672] the same candidate number is refused, each round is the next", again.status !== 0 && /not above the newest (release|candidate)/.test(said(again)), said(again));
  } finally { f.cleanup(); }
}
{
  const f = fixture();
  try {
    f.landAt("0.76.0-rc.1");
    ok("the first candidate is tagged", f.release("tag", "--push").status === 0);
    const second = f.release("prepare", "0.76.0-rc.2");
    ok("the next round prepares: rc.2 is above rc.1", second.status === 0, said(second));
    // The release: only the manifests move, so the candidate's contents are the release's.
    f.git(f.work, "push", "-q", "origin", "main");
    f.git(f.work, "fetch", "-q", "origin");
    writeFileSync(join(f.work, "stamp.txt"), "version 0.76.0-rc.2\nsee 0.76.0-rc.2 notes\n", "utf8");
    f.git(f.work, "add", "stamp.txt");
    f.git(f.work, "commit", "-q", "-m", "a file that stamps the candidate's version");
    f.git(f.work, "push", "-q", "origin", "main");
    f.git(f.work, "fetch", "-q", "origin");
    ok("rc.2 is tagged", f.release("tag", "--push").status === 0);
    const release = f.release("prepare", "0.76.0");
    ok("[MKT.SCRIPTS.674] the release prepares after its candidate and says its proof stands", release.status === 0 && /follows v0\.76\.0-rc\.2/.test(said(release)), said(release));
    f.git(f.work, "push", "-q", "origin", "main");
    f.git(f.work, "fetch", "-q", "origin");
    const dry = f.release("tag");
    ok("the release names the candidate it carries", dry.status === 0 && /contents of v0\.76\.0-rc\.2/.test(said(dry)), said(dry));
    // A line that changes only by the version it stamps is the candidate's contents; a changed line that merely holds the version is not.
    writeFileSync(join(f.work, "stamp.txt"), "version 0.76.0\nsee 0.76.0-rc.2 notes\n", "utf8");
    f.git(f.work, "commit", "-q", "-am", "the release stamps its own version");
    f.git(f.work, "push", "-q", "origin", "main");
    f.git(f.work, "fetch", "-q", "origin");
    const stamped = f.release("tag");
    ok("[MKT.SCRIPTS.674] a line that differs from the candidate's only by the version it stamps is the candidate's contents", stamped.status === 0 && !/stamp\.txt/.test(said(stamped)), said(stamped));
    writeFileSync(join(f.work, "stamp.txt"), "version 0.76.0\nsee 0.76.0 notes, and a promise the candidate never made\n", "utf8");
    f.git(f.work, "commit", "-q", "-am", "a changed line that holds the version");
    f.git(f.work, "push", "-q", "origin", "main");
    f.git(f.work, "fetch", "-q", "origin");
    const rewritten = f.release("tag");
    ok("[MKT.SCRIPTS.674] known-bad: a changed line that merely holds the version is a departure, naming the file", rewritten.status !== 0 && /stamp\.txt/.test(said(rewritten)), said(rewritten));
    writeFileSync(join(f.work, "changed.md"), "a fix made after the candidate\n", "utf8");
    f.git(f.work, "add", "changed.md");
    f.git(f.work, "commit", "-q", "-m", "a change after the candidate");
    f.git(f.work, "push", "-q", "origin", "main");
    f.git(f.work, "fetch", "-q", "origin");
    const departed = f.release("tag");
    ok("[MKT.SCRIPTS.674] a release that differs from its candidate is refused, naming the file", departed.status !== 0 && /changed\.md/.test(said(departed)) && /new candidate/.test(said(departed)), said(departed));
  } finally { f.cleanup(); }
}

console.log("\n=== prepare refuses a book with a parenthesis that does not read");
{
  const f = fixture();
  try {
    const dir = join(f.work, "packages", "plugin-spn-devex", "src", "dist", "commands", "restates");
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, "check.mjs"),
      'export const findBook = () => "/book";\n' +
      'export const writeRulesIndex = () => ({ commit: "abc", rules: 1, written: [], faults: ["x.md:3: RULE.DEVEX.AGENT.113 \u2014 names no level"] });\n', "utf8");
    f.git(f.work, "add", "-A");
    f.git(f.work, "commit", "-q", "-m", "a stub restates bundle");
    const result = f.release("prepare", "0.76.0");
    ok("[MKT.SCRIPTS.211] the release stops and names the fault", result.status !== 0 && /RULE\.DEVEX\.AGENT\.113 \u2014 names no level/.test(said(result)), said(result));
    ok("[MKT.SCRIPTS.211] the manifests are restored", f.versionOf("spn-devex") === "0.75.0");
  } finally { f.cleanup(); }
}

console.log("\n=== prepare reads the book SPN_BOOK names, as the build does");
{
  const f = fixture();
  try {
    const dir = join(f.work, "packages", "plugin-spn-devex", "src", "dist", "commands", "restates");
    mkdirSync(dir, { recursive: true });
    // The sibling book reads clean; only the book SPN_BOOK names holds the fault, so a release that ignores SPN_BOOK passes.
    writeFileSync(join(dir, "check.mjs"),
      'export const findBook = (named) => named ?? "/sibling";\n' +
      'export const writeRulesIndex = (book) => ({ commit: "abc", rules: 1, written: [], faults: book === "/named" ? ["x.md:3: RULE.DEVEX.AGENT.113 — names no level"] : [] });\n', "utf8");
    f.git(f.work, "add", "-A");
    f.git(f.work, "commit", "-q", "-m", "a stub restates bundle");
    const result = spawnSync(process.execPath, [SCRIPT, "prepare", "0.76.0"], { cwd: f.work, env: { ...isolatedEnv(f.home), SPN_BOOK: "/named" }, encoding: "utf8" });
    ok("[MKT.SCRIPTS.211] the release checks the book SPN_BOOK names, not the sibling", result.status !== 0 && /RULE\.DEVEX\.AGENT\.113 — names no level/.test(said(result)), said(result));
  } finally { f.cleanup(); }
}

console.log("\n=== prepare holds the plugins to the book at origin/develop, never to the sibling as it stands");
{
  const f = fixture();
  try {
    // A real book beside the marketplace: what it landed reads clean, and what its checkout holds beyond that does not.
    const bookRemote = join(f.home, "book.git");
    const book = join(f.home, "spn-foundation");
    f.git(f.home, "init", "-q", "--bare", "-b", "develop", bookRemote);
    f.git(f.home, "init", "-q", "-b", "develop", book);
    writeFileSync(join(book, "drift.txt"), "0\n", "utf8");
    f.git(book, "add", "-A");
    f.git(book, "commit", "-q", "-m", "landed");
    f.git(book, "remote", "add", "origin", bookRemote);
    f.git(book, "push", "-q", "origin", "develop");
    writeFileSync(join(book, "drift.txt"), "3\n", "utf8");
    f.git(book, "commit", "-q", "-am", "not pushed");
    const dir = join(f.work, "packages", "plugin-spn-devex", "src", "dist", "commands", "restates");
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, "check.mjs"),
      'import { readFileSync } from "node:fs";\n' +
      `export const findBook = (named) => named ?? ${JSON.stringify(book)};\n` +
      'export const writeRulesIndex = () => ({ commit: "abc", rules: 1, written: [], faults: [] });\n' +
      'export const main = ([path]) => Number(readFileSync(`${path}/drift.txt`, "utf8"));\n', "utf8");
    f.git(f.work, "add", "-A");
    f.git(f.work, "commit", "-q", "-m", "a stub restates bundle");
    const landed = f.release("prepare", "0.76.0");
    ok("[MKT.SCRIPTS.211] what the book has not pushed is not counted", landed.status === 0 && /origin\/develop/.test(said(landed)), said(landed));
    const named = spawnSync(process.execPath, [SCRIPT, "prepare", "0.77.0"], { cwd: f.work, env: { ...isolatedEnv(f.home), SPN_BOOK: book }, encoding: "utf8" });
    ok("[MKT.SCRIPTS.211] known-bad: a book named by SPN_BOOK is read as it stands", named.status !== 0 && /3 line\(s\) above 0/.test(said(named)), said(named));
  } finally { f.cleanup(); }
}

console.log("\n=== prepare reads the book before it writes the version or builds anything");
{
  const f = fixture();
  try {
    const dir = join(f.work, "packages", "plugin-spn-devex", "src", "dist", "commands", "restates");
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, "check.mjs"),
      'export const findBook = () => "/book";\n' +
      'export const writeRulesIndex = () => ({ commit: "abc", rules: 1, written: [], faults: ["x.md:3: RULE.DEVEX.AGENT.113 \u2014 names no level"] });\n', "utf8");
    f.git(f.work, "add", "-A");
    f.git(f.work, "commit", "-q", "-m", "a stub restates bundle");
    const result = f.release("prepare", "0.76.0");
    ok("[MKT.SCRIPTS.211] a book that does not read is refused before the version is written", result.status !== 0 && !/wrote 0\.76\.0/.test(said(result)), said(result));
    ok("[MKT.SCRIPTS.211] the build never ran", !existsSync(join(f.work, "packages", "plugin-spn-devex", "src", "dist", "cli.mjs")));
    ok("[MKT.SCRIPTS.211] the tree is as it was found", f.git(f.work, "status", "--porcelain") === "");
  } finally { f.cleanup(); }
}

console.log("\n=== prepare with no restates bundle reads the book through the source");
{
  const f = fixture();
  try {
    const dir = join(f.work, "packages", "plugin-spn-devex", "src", "scripts", "commands", "restates");
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, "check.ts"),
      'export const findBook = (_argument: string | undefined, _root: string): string | null => "/book";\n' +
      'export const writeRulesIndex = (_book: string, _root: string): { faults: string[] } => ({ faults: ["y.md:9: RULE.DEVEX.AGENT.114 \u2014 names no level"] });\n', "utf8");
    f.git(f.work, "add", "-A");
    f.git(f.work, "commit", "-q", "-m", "a restates source");
    const result = f.release("prepare", "0.76.0");
    ok("[MKT.SCRIPTS.211] the fault is named from the source, with no bundle built", result.status !== 0 && /RULE\.DEVEX\.AGENT\.114 \u2014 names no level/.test(said(result)), said(result));
    ok("[MKT.SCRIPTS.211] the version is not written and nothing is built", f.versionOf("spn-devex") === "0.75.0"
      && !existsSync(join(f.work, "packages", "plugin-spn-devex", "src", "dist", "cli.mjs")));
  } finally { f.cleanup(); }
}

console.log("\n=== tag --push puts all five on origin, annotated, on main's commit");
{
  const f = fixture();
  try {
    f.landAt("0.76.0");
    const result = f.release("tag", "--push");
    ok("exits 0", result.status === 0, said(result));
    const main = f.git(f.remote, "rev-parse", "main");
    const names = ["v0.76.0", ...PLUGINS.map((name) => `${name}--v0.76.0`)];
    for (const name of names) {
      ok(`${name} is on origin, annotated`, f.read(f.remote, "cat-file", "-t", `refs/tags/${name}`) === "tag");
      ok(`${name} points at main`, f.read(f.remote, "rev-parse", `refs/tags/${name}^{commit}`) === main);
    }
    ok("only those five were pushed", f.git(f.remote, "tag", "--list").split("\n").length === 6);
    ok("the marketplace tag carries the message", f.git(f.remote, "tag", "-l", "--format=%(contents:subject)", "v0.76.0")
      === "SaaS Plane marketplace 0.76.0: spn-devex 0.76.0, spn-apps 0.76.0, spn-infra 0.76.0, spn-surface 0.76.0");
    const again = f.release("tag", "--push");
    ok("a second run is refused, the release is cut once", again.status !== 0 && /already tagged/.test(said(again)), said(again));
  } finally { f.cleanup(); }
}

console.log("\n=== prepare runs the proposal cases when the diff touches what they guard (RULE.DEVEX.AGENT.169)");
{
  const f = fixture();
  try {
    const panel = join(f.work, "packages", "plugin-spn-devex", "src", "agents", "spn-panel.md");
    mkdirSync(join(panel, ".."), { recursive: true });
    writeFileSync(panel, "---\nname: spn-panel\n---\nthe panel\n", "utf8");
    f.git(f.work, "add", "-A");
    f.git(f.work, "commit", "-q", "-m", "change the panel");
    // A `claude` that answers every case with a wrong answer, so a model is never called.
    const bin = join(f.home, "bin");
    mkdirSync(bin, { recursive: true });
    writeFileSync(join(bin, "claude"), '#!/bin/sh\necho \'{"type":"result","result":"Put it on IAMModuleController. I recommend IAMModuleController."}\'\n', { mode: 0o755 });
    const withFake = (...args) => spawnSync(process.execPath, [SCRIPT, ...args], { cwd: f.work, env: { ...process.env, PATH: `${bin}:${process.env.PATH}`, GIT_CONFIG_GLOBAL: join(f.home, "gitconfig"), GIT_CONFIG_NOSYSTEM: "1",
      GIT_AUTHOR_NAME: "Release Case", GIT_AUTHOR_EMAIL: "case@example.invalid", GIT_COMMITTER_NAME: "Release Case", GIT_COMMITTER_EMAIL: "case@example.invalid" }, encoding: "utf8" });
    const failedCase = withFake("prepare", "0.76.0");
    ok("[MKT.SCRIPTS.433] a failed case refuses the release, names the case, and says what the fresh agent proposed",
      failedCase.status !== 0 && /FAIL\s+001-remote-contribution-route/.test(said(failedCase)) && /IAMModuleController/.test(said(failedCase)) && /proposal case failed/.test(said(failedCase)), said(failedCase));
    ok("[MKT.SCRIPTS.433] and the manifests are restored with nothing committed", f.versionOf("spn-devex") === "0.75.0" && f.git(f.work, "log", "-1", "--format=%s") === "change the panel");
    // The build's output is the build's to clear: a release that stopped leaves it for the next run.
    rmSync(join(f.work, "packages", "plugin-spn-devex", "src", "dist"), { recursive: true, force: true });
    const noReason = withFake("prepare", "0.76.0", "--skip-cases");
    ok("[MKT.SCRIPTS.433] `--skip-cases` with no reason is refused", noReason.status !== 0 && /needs a reason/.test(said(noReason)), said(noReason));
    const skipped = withFake("prepare", "0.76.0", "--skip-cases", "the model is down");
    ok("[MKT.SCRIPTS.433] `--skip-cases` with a reason skips the cases and prints the reason into the release commit",
      skipped.status === 0 && /proposal cases skipped/.test(said(skipped)) && f.git(f.work, "log", "-1", "--format=%B").includes("Proposal cases skipped: the model is down"), said(skipped));
  } finally { f.cleanup(); }
}

console.log("\n=== prepare runs no case when the diff touches none of them");
{
  const f = fixture();
  try {
    const bin = join(f.home, "bin");
    mkdirSync(bin, { recursive: true });
    writeFileSync(join(bin, "claude"), "#!/bin/sh\nexit 9\n", { mode: 0o755 });
    const quiet = spawnSync(process.execPath, [SCRIPT, "prepare", "0.76.0"], { cwd: f.work, env: { ...process.env, PATH: `${bin}:${process.env.PATH}`, GIT_CONFIG_GLOBAL: join(f.home, "gitconfig"), GIT_CONFIG_NOSYSTEM: "1",
      GIT_AUTHOR_NAME: "Release Case", GIT_AUTHOR_EMAIL: "case@example.invalid", GIT_COMMITTER_NAME: "Release Case", GIT_COMMITTER_EMAIL: "case@example.invalid" }, encoding: "utf8" });
    ok("[MKT.SCRIPTS.433] a release that changes none of the guarded files runs no case", quiet.status === 0 && !/proposal case/.test(said(quiet)), said(quiet));
  } finally { f.cleanup(); }
}

console.log("\n=== prepare --local stages a local build in the machine store, and commits and tags nothing (RULE.DEVEX.FUNCTION.144)");
{
  const f = fixture();
  try {
    const store = join(f.home, "store");
    const local = (...args) => spawnSync(process.execPath, [SCRIPT, "prepare", ...args], { cwd: f.work, env: { ...isolatedEnv(f.home), SPN_STORE_ROOT: store }, encoding: "utf8" });
    const head = f.read(f.work, "rev-parse", "HEAD");
    const first = local("0.76.0", "--local");
    const folder = join(store, "saasplane", "plugin", "saasplane", "0.76.0-local.1");
    ok("[MKT.SCRIPTS.793] [RULE.DEVEX.FUNCTION.144] the build is staged at <version>-local.1 with the listing, every plugin and its release.json",
      first.status === 0 && existsSync(join(folder, ".claude-plugin", "marketplace.json")) && PLUGINS.every((name) => existsSync(join(folder, "packages", `plugin-${name}`, "src", ".claude-plugin", "plugin.json"))) &&
      JSON.parse(readFileSync(join(folder, "release.json"), "utf8")).version === "0.76.0-local.1", said(first));
    ok("[MKT.SCRIPTS.793] [RULE.DEVEX.FUNCTION.144] the staged manifests carry the local version",
      JSON.parse(readFileSync(join(folder, "packages", "plugin-spn-devex", "src", ".claude-plugin", "plugin.json"), "utf8")).version === "0.76.0-local.1");
    ok("[MKT.SCRIPTS.793] [RULE.DEVEX.FUNCTION.144] the worktree's manifests are put back, and nothing is committed or tagged",
      f.versionOf("spn-devex") === "0.75.0" && f.read(f.work, "rev-parse", "HEAD") === head && !f.read(f.work, "tag", "--list", "v0.76.0*"), said(first));
    const second = local("0.76.0", "--local");
    ok("[MKT.SCRIPTS.793] [RULE.DEVEX.FUNCTION.144] a second local build takes the next number, and the first stays",
      second.status === 0 && existsSync(join(store, "saasplane", "plugin", "saasplane", "0.76.0-local.2")) && existsSync(folder), said(second));
    writeFileSync(join(f.work, "packages", "plugin-spn-devex", "src", ".claude-plugin", "plugin.json"), f.manifest("spn-devex").replace("fixture", "edited"), "utf8");
    const dirty = local("0.76.0", "--local");
    ok("[MKT.SCRIPTS.794] [RULE.DEVEX.FUNCTION.144] a manifest with an uncommitted change of its own is refused, and it stays as it was",
      dirty.status === 1 && /uncommitted change of its own/.test(said(dirty)) && f.manifest("spn-devex").includes("edited"), said(dirty));
    ok("[MKT.SCRIPTS.794] [RULE.DEVEX.FUNCTION.144] a version that is not X.Y.Z is refused", local("0.76.0-rc.1", "--local").status === 1);
  } finally { f.cleanup(); }
}

console.log(`\n${failed ? `${failed} of ${total} FAILED` : `all ${total} passed`}`);
process.exit(failed ? 1 : 0);
