// The plugin's side of RULE.DEVEX.WORKSPACE.695 and RULE.DEVEX.WORKSPACE.696.
//
// THE HOLDER IS SUPPORT'S, NOT THE PLUGIN'S. Both rules are held by `check:artifact-workstream-outline.spec.ts`, the outline check of the
// spn-support-ts repository, which reads a built workstream page. This marketplace holds two things for them, and this file proves each:
//
//   695  a heading is a noun of one or two words, never a sentence — the plugin's write hook refuses the sentence form (`checks/page-title.ts`,
//        a looser five-word line, so everything the outline check refuses as a sentence is refused here first), and the plugin's refs state the rule
//   696  an arc's domains are its content headings and the approach's are their union — the plugin's refs restate it in the words Support's check reads
//
// The cases below are named after the rule they cover; a case for one of them that fails means the plugin's text and Support's check have parted.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { PLUGIN } from "../../../helpers/harness.mjs";

const { checkPageTitle } = await import("../../../../src/scripts/checks/page-title.ts");

let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`);
};
const verdictOf = (verdict) => (verdict?.deny ? "deny" : verdict?.note ? "note" : "silent");
const page = (body) => ({ tool_name: "Write", cwd: "/repo", tool_input: { file_path: "/ws/.spndevex/workstreams/open/036-x/approach.html", content: body } });
const ref = (path) => readFileSync(resolve(PLUGIN, "src/refs/devex/workspace", path), "utf8");

console.log("=== RULE.DEVEX.WORKSPACE.695: a heading is a noun, never a sentence");
ok("[RULE.DEVEX.WORKSPACE.695] refused: a sentence heading on a workstream page",
  verdictOf(checkPageTitle(page("<h3>What the agent decided about the plan, and why</h3>"))) === "deny");
ok("[RULE.DEVEX.WORKSPACE.695] passed: a noun heading of two words",
  verdictOf(checkPageTitle(page("<h3>Open decisions</h3>"))) === "silent");
ok("[RULE.DEVEX.WORKSPACE.695] the plugin's writing guide states the rule and names Support's outline check as holder",
  /heading is a noun of one or two words, never a sentence[^\n]*RULE\.DEVEX\.WORKSPACE\.695[^\n]*check:artifact-workstream-outline\.spec\.ts/.test(ref("docs/writing-a-page.md")));

console.log("\n=== RULE.DEVEX.WORKSPACE.696: an arc's domains are its content headings; the approach's are their union");
const workstream = ref("workstream.md").replace(/\s+/g, " ");
ok("[RULE.DEVEX.WORKSPACE.696] passed: the workstream ref states both halves of the rule with its holder",
  /an arc's domains are its content headings[:,] (?:and )?the approach's domains are their union \(`RULE\.DEVEX\.WORKSPACE\.696` · MUST · check:artifact-workstream-outline\.spec\.ts\)/.test(workstream));
ok("[RULE.DEVEX.WORKSPACE.696] refused: the rule is stated once, so a copy that drifts is one to fix, not a second wording",
  workstream.split("RULE.DEVEX.WORKSPACE.696").length === 2);

console.log(`\n${total - failed}/${total} passed`);
process.exit(failed ? 1 : 0);
