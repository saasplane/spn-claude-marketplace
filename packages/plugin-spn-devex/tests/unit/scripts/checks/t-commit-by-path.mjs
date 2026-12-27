// `checks/commit-by-path.ts` — a Bash call that stages or commits more than the window's own files is
// refused, and the refusal names the command to use. It refuses `git add -A` and `git add .`, a commit with no path, a stash,
// `--pathspec-from-file`, a path of a file never committed, a path-limited commit during a merge, and a push or remote add inside
// `.spndevex`; it passes a commit that names its files, and a pathless commit of staged deletions the command names. Every refusal
// case is a command the developer corrected.
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { CHECKS } from "../../../helpers/harness.mjs";

const { applies, checkCommitByPath } = await import(join(CHECKS, "commit-by-path.ts"));

let total = 0, failed = 0;
const okAs = (id) => (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  [${id}] ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  [${id}] ${label}${detail ? `\n        ${detail}` : ""}`);
};
const ok = okAs("MKT.HOOKS.382");
const passes = okAs("MKT.HOOKS.383");

const bash = (command, cwd = "/opt/work/saasplane/code/spn-claude-marketplace") => ({ tool_name: "Bash", cwd, tool_input: { command } });
const kind = (verdict) => (verdict?.deny ? "deny" : verdict?.note ? "note" : "silent");

console.log("=== commands that take more than the window's own files");
for (const command of ["git add -A", "git add .", "git add --all", "git add -A && git commit -m 'x' -- a.ts", "git -C spn-x add ."]) {
  const verdict = checkCommitByPath(bash(command));
  ok(`\`${command}\` is refused, naming the path form`, kind(verdict) === "deny" && verdict.deny.includes("git add <path>"), JSON.stringify(verdict));
}
{
  const verdict = checkCommitByPath(bash("git commit -m 'milestone'"));
  ok("a commit with no path is refused, naming the commit-by-path form", kind(verdict) === "deny" && verdict.deny.includes("-- <path>"), JSON.stringify(verdict));
  ok("a stash is refused", kind(checkCommitByPath(bash("git stash"))) === "deny");
  ok("a push inside .spndevex is refused", kind(checkCommitByPath(bash("git push", "/opt/work/saasplane/code/.spndevex"))) === "deny");
  ok("a remote added to .spndevex is refused", kind(checkCommitByPath(bash("git -C .spndevex remote add origin x"))) === "deny");
  // The folder a command runs in decides, never the folder the session started in: a helper started from the workstream notes pushes from a repository worktree.
  const NOTES = "/opt/work/saasplane/code/.spndevex/workstreams/open/042-restructure/notes/N031";
  ok("a push after a cd into a repository, from a session started in .spndevex, passes", kind(checkCommitByPath(bash("cd /opt/work/saasplane/code/spn-claude-marketplace && git push", NOTES))) === "silent");
  ok("a push with git -C on a repository, from a session started in .spndevex, passes", kind(checkCommitByPath(bash("git -C /opt/work/saasplane/code/spn-claude-marketplace push origin x", NOTES))) === "silent");
  ok("a push after a cd into .spndevex is refused", kind(checkCommitByPath(bash("cd /opt/work/saasplane/code/.spndevex && git push", "/opt/work/saasplane/code/spn-claude-marketplace"))) === "deny");
  ok("a push with no cd, from a session started in the notes, is refused", kind(checkCommitByPath(bash("git push", NOTES))) === "deny");
}

console.log("\n=== commands it leaves alone");
{
  passes("a commit that names its files after -- passes", kind(checkCommitByPath(bash("git commit -m 'milestone' -- a.ts b.ts"))) === "silent");
  passes("adding one named file passes", kind(checkCommitByPath(bash("git add packages/a/src/a.ts"))) === "silent");
  passes("a push in an ordinary repository passes", kind(checkCommitByPath(bash("git push -u origin feature"))) === "silent");
  passes("a file merely named like a flag in a message passes", kind(checkCommitByPath(bash("git log --oneline -5"))) === "silent");
  passes("a call that is not git is not read", applies("", "ls -la") === false);
  passes("a tool that is not Bash is not read", kind(checkCommitByPath({ tool_name: "Write", tool_input: { command: "git add -A" } })) === "silent");
}

console.log("\n=== a message is read as a message, and only a first-word git is a commit (MKT.HOOKS.383)");
{
  const G = "git " + "commit";
  const named = [
    ["a two-line message", `${G} -m "feat: a\n\nbody line" -- src/a.ts`],
    ["a message holding ;", `${G} -m "feat: a; b" -- src/a.ts`],
    ["a message holding | and &", `${G} -m "a | b & c" -- src/a.ts`],
    ["a heredoc message", `${G} -m "$(cat <<'EOF'\nfeat: a; b\n\nbody (with) parens\nEOF\n)" -- src/a.ts`],
    ["a quoted path", `${G} -m "x" -- "src/a b.ts"`],
  ];
  for (const [label, command] of named)
    passes(`${label} before a -- that names a path passes`, kind(checkCommitByPath(bash(command))) === "silent", JSON.stringify(checkCommitByPath(bash(command))));
  passes("the words in a grep argument are not a commit", kind(checkCommitByPath(bash(`grep -rn "${G} with no path" docs/`))) === "silent");
  passes("the words in an echo argument are not a commit", kind(checkCommitByPath(bash(`echo '${G} -m x'`))) === "silent");
  ok("a commit with a multi-line message and no path is still refused", kind(checkCommitByPath(bash(`${G} -m "feat: a\n\nbody"`))) === "deny");
  ok("a commit with a heredoc message and no path is still refused", kind(checkCommitByPath(bash(`${G} -m "$(cat <<'EOF'\nmsg; more\nEOF\n)"`))) === "deny");
  ok("a commit after && with no path is still refused", kind(checkCommitByPath(bash(`cd x && ${G} -m "a;b"`))) === "deny");
}

console.log("\n=== a pathless commit of staged deletions the command names (MKT.HOOKS.382, MKT.HOOKS.383)");
{
  const repo = mkdtempSync(join(tmpdir(), "spn-cbp-"));
  const git = (...args) => execFileSync("git", ["-c", "user.email=t@t", "-c", "user.name=t", ...args], { cwd: repo, stdio: "ignore" });
  const reset = () => { git("reset", "-q", "--hard"); };
  const C = "git " + "commit";
  try {
    git("init", "-q");
    for (const name of ["Old.ts", "Older.ts", "keep.ts"]) writeFileSync(join(repo, name), `// ${name}\n`);
    git("add", "-A"); git("commit", "-q", "-m", "seed");

    git("rm", "-q", "Old.ts", "Older.ts");
    const both = checkCommitByPath(bash(`${C} -m "drop Old.ts and Older.ts" Old.ts Older.ts`, repo));
    passes("two staged deletions, both named in the command, pass without a --", kind(both) === "silent", JSON.stringify(both));
    const one = checkCommitByPath(bash(`${C} -m "drop Old.ts" Old.ts`, repo));
    ok("the same with one deletion not named is refused", kind(one) === "deny", JSON.stringify(one));
    ok("a pathless commit that names none of them is refused", kind(checkCommitByPath(bash(`${C} -m "drop them"`, repo))) === "deny");

    reset();
    git("rm", "-q", "Old.ts", "Older.ts");
    writeFileSync(join(repo, "added.ts"), "// added\n"); git("add", "added.ts");
    const added = checkCommitByPath(bash(`${C} -m "x" Old.ts Older.ts added.ts`, repo));
    ok("a staged change that holds an addition is refused", kind(added) === "deny", JSON.stringify(added));

    reset();
    git("rm", "-q", "Old.ts", "Older.ts");
    writeFileSync(join(repo, "keep.ts"), "// changed\n"); git("add", "keep.ts");
    const modified = checkCommitByPath(bash(`${C} -m "x" Old.ts Older.ts keep.ts`, repo));
    ok("a staged change that holds a modification is refused", kind(modified) === "deny", JSON.stringify(modified));
  } finally { rmSync(repo, { recursive: true, force: true }); }
}

console.log("\n=== files never committed, paths read from a file, and a path-limited commit during a merge (RULE.DEVEX.WORKSPACE.757, .314, .756)");
{
  const C = "git " + "commit";
  const never = ".github/workflows/ci.yml";
  for (const path of [".github/workflows/ci.yml", ".github/CODEOWNERS", "apps/x/deploy.yml", "apps/service-platform-ts/.debug/log.txt", "packages/a/.debug/x.json"]) {
    const added = checkCommitByPath(bash(`git add ${path}`));
    ok(`[MKT.HOOKS.609] [RULE.DEVEX.WORKSPACE.757] known-bad: adding ${path} is refused`, kind(added) === "deny" && added.deny.includes("never committed"), JSON.stringify(added));
  }
  ok("[MKT.HOOKS.609] [RULE.DEVEX.WORKSPACE.757] known-bad: a commit that names a workflow after -- is refused", kind(checkCommitByPath(bash(`${C} -m "x" -- a.ts ${never}`))) === "deny");
  ok("[MKT.HOOKS.609] [RULE.DEVEX.WORKSPACE.757] a file that only looks like one passes", kind(checkCommitByPath(bash("git add packages/a/src/deploy-plan.ts docs/debug.md"))) === "silent");
  ok("[MKT.HOOKS.610] [RULE.DEVEX.WORKSPACE.314] known-bad: --pathspec-from-file is refused", kind(checkCommitByPath(bash(`${C} -m "x" --pathspec-from-file=list.txt`))) === "deny" && kind(checkCommitByPath(bash("git add --pathspec-from-file list.txt"))) === "deny");
  // A commit that names a path after -- passes the no-path refusal, so only the pathspec refusal can stop this one.
  const fromFile = checkCommitByPath(bash(`${C} -F msg.txt --pathspec-from-file=list.txt -- a.ts`));
  ok("[MKT.HOOKS.610] [RULE.DEVEX.WORKSPACE.314] known-bad: a commit with -F, a path after -- and --pathspec-from-file reaches the pathspec refusal", kind(fromFile) === "deny" && fromFile.deny.includes("--pathspec-from-file") && !fromFile.deny.includes("no path"), JSON.stringify(fromFile));
  const repo = mkdtempSync(join(tmpdir(), "spn-cbp-merge-"));
  try {
    execFileSync("git", ["init", "-q"], { cwd: repo, stdio: "ignore" });
    ok("[MKT.HOOKS.611] [RULE.DEVEX.WORKSPACE.756] a path-limited commit with no merge under way passes", kind(checkCommitByPath(bash(`${C} -m "x" -- a.ts`, repo))) === "silent");
    writeFileSync(join(repo, ".git", "MERGE_HEAD"), "0000000000000000000000000000000000000000\n");
    const during = checkCommitByPath(bash(`${C} -m "x" -- a.ts`, repo));
    ok("[MKT.HOOKS.611] [RULE.DEVEX.WORKSPACE.756] known-bad: a path-limited commit during a merge is refused, naming -i", kind(during) === "deny" && during.deny.includes("-i"), JSON.stringify(during));
    ok("[MKT.HOOKS.611] [RULE.DEVEX.WORKSPACE.756] the same commit with -i during a merge passes", kind(checkCommitByPath(bash(`${C} -i -m "x" -- a.ts`, repo))) === "silent");
  } finally { rmSync(repo, { recursive: true, force: true }); }
}

console.log(failed ? `\n  ${failed} of ${total} FAILED — commit by path` : `\n  all ${total} passed — commit by path`);
process.exit(failed ? 1 : 0);
