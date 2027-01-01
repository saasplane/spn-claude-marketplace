// `checks/commit-verify.ts` — the verify step at `git commit`: a refusal refuses the commit, anything else is a note, and a step that fails or
// runs long says it did not check and lets the commit go on.
import { join } from "node:path";
import { CHECKS, LIB } from "../../../helpers/harness.mjs";
import { repository, tally } from "../../../helpers/change-fixture.mjs";

const { applies, checkCommitVerify, unreadBy, verifyOnce } = await import(join(CHECKS, "commit-verify.ts"));
const { readCommits } = await import(join(LIB, "command-reader.ts"));
const { ok, done } = tally("commit-verify");
const ID = "[MKT.HOOKS.669]";
const commit = (cwd, command) => ({ tool_name: "Bash", cwd, tool_input: { command } });
const said = (verdict) => JSON.stringify(verdict);

console.log("=== which commands it reads");
ok(`${ID} a commit in any spelling, and no other git call`, applies("", "git -C /x commit -m y") && applies("", "git add a && git commit") && !applies("", "git log --oneline") && !applies("", "ls commit"));

console.log("\n=== what it says");
{
  const { dir, git, put } = repository("hook", { ".claude/settings.json": '{"enabledPlugins":{"spn-devex@x":true}}' });
  put("src/app/services/one.ts", "/** Adds one. */\nexport const add = (n: number): number => n + 1;\n");
  git("add", "-A");
  const fine = checkCommitVerify(commit(dir, "git commit -m x"));
  ok(`${ID} a commit whose files are in order is told nothing`, fine === null || !fine.deny && /file-name/.test(fine.note) && !/REFUSED/.test(fine.note), said(fine));
  put("src/app/services/one.ts", "/**\n * Adds one.\n * @deprecated use `plus`\n */\nexport const add = (n: number): number => n + 1;\n");
  const unstaged = checkCommitVerify(commit(dir, "git commit -m x"));
  ok(`${ID} an edit that is not staged is not in the commit, so it is not judged`, !unstaged?.deny, said(unstaged));
  const named = checkCommitVerify(commit(dir, "git commit -m x -- src/app/services/one.ts"));
  ok(`${ID} red: a file the commit names with a fault the tree is clean of refuses the commit, by the rule`, /REFUSED · comment/.test(named?.deny ?? "") && named.deny.includes("RULE.DEVEX.AGENT.261"), said(named));
  ok(`${ID} red: a file written by a shell command is judged like any other`, Boolean(checkCommitVerify(commit(dir, "git commit -am x"))?.deny));
  git("checkout", "-q", "--", ".");
  git("commit", "-q", "-m", "one");
  put("odd/place.xyz", "x\n");
  const chained = checkCommitVerify(commit(dir, "git add odd && git commit -m x"));
  ok(`${ID} files the command stages itself are said to be unread`, /were not read: name them on the commit/.test(chained?.note ?? ""), said(chained));
}

console.log("\n=== what the command changes before it commits");
{
  const unread = (command) => unreadBy(readCommits(command, "/r")[0]) ?? "";
  ok(`${ID} red: the word add in a message stages nothing`, unread('git commit -m "docs: add a page"') === "" && unread('git log --grep add; git commit -m x') === "");
  ok(`${ID} red: a move, a patch or a stash before the commit is said to be unread`, ["git mv a b", "git apply x.patch", "git stash pop", "git -C /r restore a"].every((one) => /was not read: run it first/.test(unread(`${one} && git commit -m x`))));
  ok(`${ID} red: with \`-a\`, a new file the command stages is said to be unread`, /a new file it stages was not read/.test(unread("git add -A && git commit -a -m x")));
  ok(`${ID} a path the commit names is read whether it is staged or not`, unread("git add a && git commit -m x -- a") === "");
  ok(`${ID} a new branch, and a call in another repository, change nothing here`, unread("git switch -c work && git commit -m x") === "" && unread("git -C /other add a && git commit -m x") === "");
  ok(`${ID} red: files chosen out of sight of the command are said to be unread`, ["--pathspec-from-file=f", "--pathspec-from-file f", "-p"].every((one) => /not named on the command/.test(unread(`git commit -m x ${one}`))));
}
{
  const { dir, git, put } = repository("include", { "a.ts": "/** A. */\nexport const a = 1;\n" });
  put("b.sh", "x\n"); git("add", "b.sh");
  put("a.ts", "/** A. */\nexport const a = 2;\n");
  const both = checkCommitVerify(commit(dir, "git commit -m x -i a.ts"));
  ok(`${ID} red: \`--include\` is read as what is staged and what is named`, (both?.note ?? "").split("verify · ").length === 3, said(both));
}

console.log("\n=== a step that fails");
{
  const { dir, put } = repository("fails");
  const staged = ["--staged"];
  const crash = verifyOnce(dir, staged, put("crash.mjs", 'console.log("half an answer"); process.exit(1);\n'));
  ok(`${ID} red: a crash with a failing exit refuses nothing and says it did not check`, crash.outcome === "not-checked" && /nothing was checked/.test(crash.text), said(crash));
  const slow = verifyOnce(dir, staged, put("slow.mjs", "setTimeout(() => {}, 30000);\n"), 400);
  ok(`${ID} red: a step past its deadline is stopped, refuses nothing and says so`, slow.outcome === "not-checked" && /ran past 0.4 seconds/.test(slow.text), said(slow));
  const limit = verifyOnce(dir, staged, put("limit.mjs", 'console.log(`verify · within ${process.argv[process.argv.indexOf("--within") + 1]}`);\n'), 4000);
  ok(`${ID} the hook gives the step its limit, inside its own deadline`, limit.outcome === "ok", said(limit));
  const spent = verifyOnce(dir, staged, undefined, 10);
  ok(`${ID} red: a commit the time of the command ran out before is said to be unchecked`, spent.outcome === "not-checked" && /spent on the commits before it/.test(spent.text), said(spent));
  const incomplete = verifyOnce(dir, staged, put("two.mjs", 'console.log("verify · 1 file(s): DID NOT RUN: x"); process.exit(2);\n'));
  ok(`${ID} red: a step that checked less than it owes refuses nothing and is never told as in order`, incomplete.outcome === "noted" && incomplete.text !== "", said(incomplete));
  const nowhere = verifyOnce(join(dir, "none"), staged);
  ok(`${ID} red: a folder that is not there is said, not thrown`, nowhere.outcome === "not-checked", said(nowhere));
}
done();
