// `checks/decided-anchor.ts` — words that say the developer decided something cite what holds it, in a reply and in a helper's brief (RULE.DEVEX.AGENT.100).
import { join } from "node:path";
import { CHECKS } from "../../../helpers/harness.mjs";

const { briefRefusal, checkDecidedAnchor, decidedWithoutAnchor, namesRule } = await import(join(CHECKS, "decided-anchor.ts"));

let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`);
};

const BARE = "Implement the card. This was decided with the developer, so do not ask again.";
ok("[MKT.HOOKS.620] [RULE.DEVEX.AGENT.100] known-bad: a brief that says it was decided with the developer and cites nothing is refused, quoting the sentence", /decided with the developer/.test(briefRefusal(BARE) ?? "") && (briefRefusal(BARE) ?? "").includes("Q<n>"), String(briefRefusal(BARE)));
ok("[MKT.HOOKS.620] [RULE.DEVEX.AGENT.100] known-bad: the same words in a reply are sent back", checkDecidedAnchor(BARE).length === 1 && checkDecidedAnchor(BARE)[0].check === "decided-without-anchor");
for (const anchored of ["Decided with the developer in Q282 (answered A).", "The developer decided it: \"so u decide how it should be\".", "Decided with the developer, DEC.DEVEX.WORKSPACE.045.", "The developer approved it on 12-26 10:50."])
  ok(`[MKT.HOOKS.620] [RULE.DEVEX.AGENT.100] an anchored decision passes: ${anchored.slice(0, 50)}`, decidedWithoutAnchor(anchored).length === 0 && briefRefusal(anchored) === null);
ok("[MKT.HOOKS.620] the anchor may stand in the next sentence", decidedWithoutAnchor("Decided with the developer. See Q12.").length === 0);
ok("[MKT.HOOKS.620] a wish, a wait and a fenced sample are not claims", ["It must be decided with the developer first.", "Once the developer decides, go on."].every((text) => decidedWithoutAnchor(text).length === 0) && decidedWithoutAnchor("```\ndecided with the developer\n```").length === 0);
ok("[MKT.HOOKS.620] a brief names its rule by a rule id or a decided line", namesRule("carries out RULE.DEVEX.WORKSPACE.762") && namesRule("per DEC.DEVEX.WORKSPACE.045") && !namesRule("do the thing"));

console.log(`\n${failed ? `${failed} of ${total} FAILED` : `all ${total} passed`}`);
process.exit(failed ? 1 : 0);
