// `lib/challenge.ts` — the thinking is checked before the change: the first order of a change opens with that step, and nothing starts while it is open.
import { join } from "node:path";
import { LIB } from "../../../helpers/harness.mjs";

const { CHALLENGE_TEXT, challengeFault, owesChallenge } = await import(join(LIB, "challenge.ts"));
const { newOrder, claim, take, stepDone, stepDrop, isCodeReview } = await import(join(LIB, "order-records.ts"));

let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`);
};

const step = { text: CHALLENGE_TEXT, kind: "PROVE", status: "TODO", by: null, at: null, proof: null, found: null, lens: null, decisionId: null };
const base = newOrder("54", "1", 1, { title: "t", repo: "spn-x" });
const order = { ...base, steps: [step, ...base.steps] };
const now = new Date("2026-12-31T12:00:00Z");

ok("[RULE.DEVEX.FUNCTION.149] the first order of a change owes the check; a later one and a fix do not", owesChallenge({ isFix: false }, 0) && !owesChallenge({ isFix: false }, 1) && !owesChallenge({ isFix: true }, 0));
ok("[RULE.DEVEX.FUNCTION.149] a claim is refused while the check is open, and says how to record it", claim(order, "ana", now).fault?.includes("order step done 54-O1 1 --proof"));
ok("[RULE.DEVEX.FUNCTION.149] a take is no way round it", take(order, "ana", now, "urgent").fault?.includes("unchecked"));
ok("it is no code review", !isCodeReview(step));
ok("it is never dropped", stepDrop(order, 1, "no time", "ana", now.toISOString()).fault?.includes("never dropped"));
ok("it is recorded on an order nobody holds, and needs what it changed", stepDone(order, 1, { proof: "six questions, by ana", by: "ana", at: now.toISOString() }).fault?.includes("--found"));
const done = stepDone(order, 1, { proof: "six questions, by a fresh reader", found: "the ask was general and was read as one kind of question; the scope widened", by: "ana", at: now.toISOString() });
ok("[RULE.DEVEX.FUNCTION.149] once recorded the order is claimed", !!done.order && challengeFault(done.order) === null && !!claim(done.order, "ana", now).order, done.fault);
ok("an order with no such step is claimed as before", !!claim(base, "ana", now).order);

console.log(`\n${total - failed}/${total} passed`);
process.exit(failed ? 1 : 0);
