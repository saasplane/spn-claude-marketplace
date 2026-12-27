// The build skill states RULE.DEVEX.WORKSPACE.697: the pages of a workstream are written for a developer, who reads them to understand,
// decide and approve. The holder is `skill:spn-devex/build`, so the rule is held when the skill carries it in its list of rules the step holds,
// once, with the level and the holder the book gives it, and the workstream ref points at the same holder.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { PLUGIN } from "../../helpers/harness.mjs";

let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`);
};
const skill = readFileSync(resolve(PLUGIN, "src/skills/build/SKILL.md"), "utf8");
const ref = readFileSync(resolve(PLUGIN, "src/refs/devex/workspace/workstream.md"), "utf8");
const rules = JSON.parse(readFileSync(resolve(PLUGIN, "src/refs/rules.json"), "utf8")).rules;
const book = rules.find((rule) => rule.id === "RULE.DEVEX.WORKSPACE.697");

console.log("=== RULE.DEVEX.WORKSPACE.697: the pages are written for a developer");
ok("[RULE.DEVEX.WORKSPACE.697] passed: the skill carries the rule with the book's level and holder",
  /\*\*The pages are written for a developer, who reads them to understand, decide and approve\*\* \(`RULE\.DEVEX\.WORKSPACE\.697` · MUST · skill:spn-devex\/build\)/.test(skill));
ok("[RULE.DEVEX.WORKSPACE.697] passed: the rules index names the same holder and level",
  book?.level === "MUST" && book?.params?.skill === "spn-devex/build", JSON.stringify(book?.params));
ok("[RULE.DEVEX.WORKSPACE.697] passed: the workstream ref cites the same holder",
  /`RULE\.DEVEX\.WORKSPACE\.697` · MUST · skill:spn-devex\/build/.test(ref));
ok("[RULE.DEVEX.WORKSPACE.697] refused: the rule is listed once in the skill, so a second wording cannot drift from the first",
  skill.split("RULE.DEVEX.WORKSPACE.697").length === 2);

console.log(`\n${total - failed}/${total} passed`);
process.exit(failed ? 1 : 0);
