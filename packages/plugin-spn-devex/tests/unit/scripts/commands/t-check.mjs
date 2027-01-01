// `spn-devex check [<path>]` runs every check owed for the path and prints one list (RULE.DEVEX.WORKSPACE.795).
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { owedBy } from "../../../../src/scripts/commands/check.ts";
import { repository } from "../../../helpers/change-fixture.mjs";
import { CLI } from "../../../helpers/workstream-fixture.mjs";

let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`);
};

const root = mkdtempSync(join(tmpdir(), "t-check-"));
mkdirSync(join(root, "repo", "docs"), { recursive: true });
writeFileSync(join(root, "repo", "spn.devex.repo.json"), '{"mtype":"APPS"}');
mkdirSync(join(root, ".spndevex", "workstreams", "open", "031-probe"), { recursive: true });
writeFileSync(join(root, "repo", "docs", "page.html"), "<p>x</p>");

console.log("=== the checks a path owes");
{
  const docs = owedBy(join(root, "repo")).map((words) => words.slice(0, 3).join(" "));
  ok("[MKT.SCRIPTS.809] a repository with a docs tree owes the audit, coherence, topics and parity checks", ["docs audit check", "docs coherence check", "docs topics check", "docs parity check"].every((one) => docs.includes(one)), docs.join(" | "));
  ok("[MKT.SCRIPTS.809] a page owes its page check as well", owedBy(join(root, "repo", "docs", "page.html")).some((words) => words.slice(0, 3).join(" ") === "docs page check"));
  ok("[MKT.SCRIPTS.809] a workstream folder owes its state check", owedBy(join(root, ".spndevex", "workstreams", "open", "031-probe")).some((words) => words.join(" ") === "workstream state check 031-probe"));
  ok("[MKT.SCRIPTS.809] a folder that is none of these owes nothing", owedBy(root).length === 0);
}

console.log("\n=== the command prints one list");
{
  const listed = spawnSync(process.execPath, [CLI, "check", "--list", join(root, "repo")], { encoding: "utf8" });
  ok("[MKT.SCRIPTS.809] `check --list` names each check it would run, and runs none", listed.status === 0 && listed.stdout.split("\n").filter((line) => line.startsWith("would run · spn-devex docs ")).length === 4, listed.stdout + listed.stderr);
  const none = spawnSync(process.execPath, [CLI, "check", root], { encoding: "utf8" });
  ok("[MKT.SCRIPTS.809] red: a path that owes no check is refused with exit 2", none.status === 2, none.stdout + none.stderr);
}

console.log("\n=== over changed files, the exit says what the run is worth");
{
  const ID = "[MKT.SCRIPTS.835]";
  const { dir, git, put } = repository("exits", { "a.txt": "a\n" });
  const ask = (...words) => spawnSync(process.execPath, [CLI, "check", ...words], { cwd: dir, encoding: "utf8" });
  git("switch", "-q", "-c", "work");
  put("src/one.ts", "/** Adds one. */\nexport const add = (n: number): number => n + 1;\n");
  git("add", "-A"); git("commit", "-q", "-m", "one");
  const fine = ask("--base", "main");
  ok(`${ID} a change with nothing refused exits 0`, fine.status === 0, fine.stdout + fine.stderr);
  const bad = ask("--base", "no-such-ref");
  ok(`${ID} red: a base git does not know is no green run`, bad.status === 2 && /nothing was checked/.test(bad.stdout), bad.stdout + bad.stderr);
  const late = ask("--base", "main", "--within", "0");
  ok(`${ID} red: a run that ran out of time is no green run`, late.status === 2 && /OUT OF TIME/.test(late.stdout), late.stdout + late.stderr);
  put("src/one.ts", "/**\n * Adds one.\n * @deprecated use `plus`\n */\nexport const add = (n: number): number => n + 1;\n");
  git("commit", "-q", "-am", "two");
  const refused = ask("--base", "main");
  ok(`${ID} red: a refusal exits 1`, refused.status === 1 && /REFUSED · comment/.test(refused.stdout), refused.stdout + refused.stderr);
}

console.log(failed ? `\n  ${failed} of ${total} FAILED — check` : `\n  all ${total} passed — check`);
process.exit(failed ? 1 : 0);
