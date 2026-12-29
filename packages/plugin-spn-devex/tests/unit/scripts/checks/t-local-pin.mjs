// `checks/local-pin.ts` — an act that leaves the machine is refused while the commits it carries pin a local build, read from HEAD's
// manifests and never from the working tree; a registry pin, an uncommitted local switch and a repository with no manifest pass
// (RULE.DEVEX.FUNCTION.143).
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { CHECKS } from "../../../helpers/harness.mjs";

const { applies, checkLocalPin, leavingOf, localPinsAt } = await import(join(CHECKS, "local-pin.ts"));

let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`);
};
const R = "RULE.DEVEX.FUNCTION.143";
const git = (dir, ...args) => execFileSync("git", ["-C", dir, ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });

/** A repository with one commit holding the files given. */
const repo = (files) => {
  const dir = mkdtempSync(join(tmpdir(), "spn-lpin-"));
  git(dir, "init", "-q", "-b", "feat/x");
  git(dir, "config", "user.email", "t@example.com");
  git(dir, "config", "user.name", "t");
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(join(dir, path, ".."), { recursive: true });
    writeFileSync(join(dir, path), text);
  }
  git(dir, "add", "-A");
  git(dir, "commit", "-q", "--allow-empty", "-m", "first");
  return dir;
};
const pkg = (version) => JSON.stringify({ name: "consumer", dependencies: { "@saasplane/support-ts": version } }, null, 2);
const LOCAL = "31.0.0-local.3+f0e6fe2";
const verdict = (dir, command = "git push origin feat/x") => checkLocalPin({ tool_name: "Bash", tool_input: { command }, cwd: dir });

console.log("=== the acts that leave the machine are read");
ok(`[MKT.HOOKS.642] [${R}] a push, a pull request, a merge, a promotion, a merge down and a --cloud command apply; a commit does not`,
  ["git push origin feat/x", "spnutils repo pr open --base develop", "spnutils repo pr merge 7", "spnutils repo promote main", "spnutils repo backmerge main",
    "gh pr create --repo a/b --head feat/x", "gh pr merge 7 --repo a/b --merge --admin", "spnutils infra platform up hrg --cloud --plan"].every((command) => applies("", command))
    && !applies("", "git commit -F m.txt -- a.ts"));
ok(`[MKT.HOOKS.642] [${R}] each spnutils flow is read as the act it is`,
  ["spnutils repo pr open", "spnutils repo pr merge 7", "spnutils repo promote main", "spnutils repo backmerge main"].map((command) => leavingOf(command, "/tmp")[0]?.act).join(",")
    === "pull request,merge,promotion,merge down");
ok(`[MKT.HOOKS.642] [${R}] a dry run and --help leave nothing`,
  leavingOf("git push --dry-run origin x", "/tmp").length === 0 && leavingOf("spnutils repo pr merge --help", "/tmp").length === 0
    && leavingOf("spnutils repo promote main --dry-run", "/tmp").length === 0);
ok(`[MKT.HOOKS.642] [${R}] a cd and a git -C move the folder read`,
  leavingOf("cd /a && git -C b push origin x", "/tmp")[0]?.dir === "/a/b");

console.log("\n=== a committed local pin is refused");
const pinned = repo({ "package.json": pkg(LOCAL) });
const refused = verdict(pinned);
ok(`[MKT.HOOKS.642] [${R}] a push whose HEAD's package.json names a -local version is refused, naming the file and the switch-back`,
  Boolean(refused?.deny) && refused.deny.includes("package.json") && refused.deny.includes("spnutils apps pins switch --to registry") && refused.deny.includes(R),
  JSON.stringify(refused));
const stored = repo({ "package.json": pkg("31.0.0"), "pnpm-lock.yaml": "  '@saasplane/support-ts': file:/Users/me/.saasplane/state/store/saasplane/npm/support-ts/31.0.0-local.3/package.tgz\n" });
const lock = verdict(stored, "spnutils repo pr merge 7");
ok(`[MKT.HOOKS.642] [${R}] a merge whose lockfile names a machine-store tarball is refused, naming the lockfile`,
  Boolean(lock?.deny) && lock.deny.includes("pnpm-lock.yaml") && lock.deny.includes("merge"), JSON.stringify(lock));

console.log("\n=== what passes");
const registry = repo({ "package.json": pkg("31.0.0") });
ok(`[MKT.HOOKS.643] [${R}] a registry pin passes`, verdict(registry) === null);
const switched = repo({ "package.json": pkg("31.0.0") });
writeFileSync(join(switched, "package.json"), pkg(LOCAL));
ok(`[MKT.HOOKS.643] [${R}] an uncommitted local switch does not hold a push: the working tree is never read`,
  verdict(switched) === null && localPinsAt(switched)?.length === 0);
const bare = repo({ "README.md": "# no manifest\n" });
ok(`[MKT.HOOKS.643] [${R}] a repository with no package.json passes`, verdict(bare) === null);
const fixture = repo({ "package.json": pkg("31.0.0"), "tests/fixtures/consumer/package.json": pkg(LOCAL) });
ok(`[MKT.HOOKS.643] [${R}] a test fixture's manifest is not what the repository installs, and passes`, verdict(fixture) === null);
ok(`[MKT.HOOKS.643] [${R}] a folder git cannot read passes`, verdict(mkdtempSync(join(tmpdir(), "spn-lpin-none-"))) === null);
ok(`[MKT.HOOKS.643] [${R}] a call that leaves nothing passes`, verdict(pinned, "git status") === null);

console.log(`\n${total - failed}/${total} passed`);
if (failed) process.exit(1);
