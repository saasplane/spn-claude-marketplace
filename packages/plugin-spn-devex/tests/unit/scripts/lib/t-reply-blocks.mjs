// A reply holds a Proposal, a Question and a Suggestion and nothing else (RULE.DEVEX.AGENT.185, .245, .246).
import { blocksOf, checkReplyBlocks, decidedHere, asksApproval } from "../../../../src/scripts/lib/reply-blocks.ts";

let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`);
};
const messages = (reply) => checkReplyBlocks(reply).map((one) => one.message);

const whole = "**Proposal**\n\nThe shape.\n\n**Decided here**\n- the plugin keeps only the owner of worktrees\n- a card is raised from a template\n\n**Question**\n\nShould the page carry a view?\n\nA. yes ★\nB. no\n\n**Suggestion**\n\nA light idea: why, where it lands, when.\n";
console.log("=== the blocks are read from their headings");
{
  const blocks = blocksOf(whole);
  ok("[MKT.HOOKS.657] one Proposal, one Question and one Suggestion are found", blocks.proposal !== null && blocks.questions.length === 1 && blocks.suggestions.length === 1);
  ok("[MKT.HOOKS.657] the Decided here list is read", decidedHere(blocks.proposal).length === 2);
  ok("[MKT.HOOKS.657] green: a reply of the three blocks, whole, has no finding", messages(whole).length === 0, messages(whole).join(" | "));
  ok("[MKT.HOOKS.657] green: a reply with no block is read as it always was", messages("Done. The checks are green.").length === 0);
  ok("[MKT.HOOKS.656] an approval ask is no choice", asksApproval("Approve this proposal?") && !asksApproval("Which of the two do you prefer?"));
}

console.log("\n=== what each block may not hold");
{
  ok("[MKT.HOOKS.657] red: a round of a proposal beside the first is sent back", messages("**Proposal**\n\nOne.\n\n**Proposal (round 2)**\n\nTwo.").some((one) => /round/.test(one)));
  ok("[MKT.HOOKS.657] red: a Suggestion with an options table is sent back", messages("**Suggestion**\n\nAn idea.\n\nA. one\nB. two\n").some((one) => /Suggestion 1/.test(one)));
  ok("[MKT.HOOKS.657] red: a Question of four options is sent back", messages("**Question**\n\nA. a\nB. b\nC. c\nD. d\n").some((one) => /4 options/.test(one)));
  ok("[MKT.HOOKS.657] red: a Question with no ★ is sent back", messages("**Question**\n\nA. a\nB. b\n").some((one) => /★/.test(one)));
  ok("[MKT.HOOKS.657] red: a Question that asks again what Decided here holds is sent back, naming the rule", messages("**Proposal**\n\nx\n\n**Decided here**\n- the plugin keeps only the owner of worktrees\n\n**Question**\n\nIs it right that the plugin keeps only the owner of worktrees?\n\nA. yes ★\nB. no\n").some((one) => /RULE\.DEVEX\.AGENT\.246/.test(one)));
  ok("[MKT.HOOKS.657] red: the lenses' views shown twice are sent back", messages("**Views**\n\nOne.\n\n**Views**\n\nTwo.").some((one) => /views/.test(one)));
  ok("[MKT.HOOKS.657] green: a fence holds no block", messages("```text\n**Question**\nA. a\nB. b\nC. c\nD. d\n```").length === 0);
}

console.log(failed ? `\n  ${failed} of ${total} FAILED — reply blocks` : `\n  all ${total} passed — reply blocks`);
process.exit(failed ? 1 : 0);
