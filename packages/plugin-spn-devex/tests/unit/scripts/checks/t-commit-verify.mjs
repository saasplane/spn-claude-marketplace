// `checks/commit-verify.ts` — the verify step at `git commit`: a refusal refuses the commit, anything else is a note, and a step that fails or
// runs long says it did not check and lets the commit go on.
import { join } from "node:path";
import { CHECKS } from "../../../helpers/harness.mjs";
import { repository, tally } from "../../../helpers/change-fixture.mjs";

const { applies, checkCommitVerify, verifyCommit } = await import(join(CHECKS, "commit-verify.ts"));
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

console.log("\n=== a step that fails");
{
  const { dir, put } = repository("fails");
  const call = { dir, pathspecs: [], all: false };
  const crash = verifyCommit(call, put("crash.mjs", 'console.log("half an answer"); process.exit(1);\n'));
  ok(`${ID} red: a crash with a failing exit refuses nothing and says it did not check`, crash.outcome === "not-checked" && /nothing was checked/.test(crash.text), said(crash));
  const slow = verifyCommit(call, put("slow.mjs", "setTimeout(() => {}, 30000);\n"), 300);
  ok(`${ID} red: a step past its deadline is stopped, refuses nothing and says so`, slow.outcome === "not-checked" && /ran past 0.3 seconds/.test(slow.text), said(slow));
  const nowhere = verifyCommit({ ...call, dir: join(dir, "none") });
  ok(`${ID} red: a folder that is not there is said, not thrown`, nowhere.outcome === "not-checked", said(nowhere));
}
done();
