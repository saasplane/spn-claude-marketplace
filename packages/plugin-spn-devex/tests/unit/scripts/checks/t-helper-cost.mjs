// `checks/helper-cost.ts` — the third helper of a turn waits until the turn has said what the fan-out costs, once.
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { CHECKS } from "../../../helpers/harness.mjs";
const { checkHelperCost, saysCost } = await import(join(CHECKS, "helper-cost.ts"));
let total = 0, failed = 0;
const ok = (label, condition, detail = "") => { total += 1; if (condition) console.log(`  PASS  ${label}`); else { failed += 1; console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`); } };

const file = join(mkdtempSync(join(tmpdir(), "spn-cost-")), "t.jsonl");
const user = (text) => ({ type: "user", message: { content: text } });
const said = (text) => ({ type: "assistant", message: { content: [{ type: "text", text }] } });
const launch = { type: "assistant", message: { content: [{ type: "tool_use", name: "Agent", input: {} }] } };
const third = (lines, told = () => false) => { writeFileSync(file, lines.map((one) => JSON.stringify(one)).join("\n")); return checkHelperCost({ tool_name: "Agent", transcript_path: file }, told); };
ok("[MKT.HOOKS.658] refused: a third helper with no cost said", /Denied once/.test(third([user("go"), said("Starting."), launch, launch])?.deny ?? ""));
ok("[MKT.HOOKS.658] passed: the turn said how many run and what they cost", third([user("go"), said("I launch 4 helpers on Sonnet, about 400k tokens in all; a script cannot judge prose."), launch, launch]) === null);
ok("[MKT.HOOKS.658] passed: two helpers owe nothing, and an earlier turn's launches are not this turn's", third([user("go"), launch]) === null && third([user("a"), launch, launch, user("b")]) === null);
ok("[MKT.HOOKS.658] passed: a turn already sent back", third([user("go"), launch, launch], () => true) === null);
ok("[MKT.HOOKS.658] passed: a count alone, or a cost alone, says it only in part", !saysCost("I launch 4 helpers.") && !saysCost("About 20 minutes."));

console.log(failed ? `\n${failed} failed` : `\nall ${total} passed`);
process.exit(failed ? 1 : 0);
