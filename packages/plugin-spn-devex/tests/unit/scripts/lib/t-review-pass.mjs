// `lib/review-pass.ts` — the eight parts of the pass after a batch (RULE.DEVEX.AGENT.240): each is done, not owed or open from the record.
import { join } from "node:path";
import { LIB } from "../../../helpers/harness.mjs";

const { readPass, kindsOf, lensesOwed } = await import(join(LIB, "review-pass.ts"));

let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`);
};
const SAID = { agreed: "the order's entries", corrections: "none" };
const open = (parts) => parts.filter((one) => one.state === "open").map((one) => one.part);
const code = { at: 10, project: "p", paths: ["src/scripts/commands/workstream/review.ts"] };
const bare = readPass({ commits: [code] }, [code], [], {});
ok("[RULE.DEVEX.AGENT.240] eight parts, and a batch with nothing on record is open at each it owes", bare.length === 8 && open(bare).join() === "1,2,3,4,6,7", JSON.stringify(bare));
const whole = { commits: [code], reviewAt: 11, proofs: [{ at: 12, kind: "vitest", project: "p", ok: true }], commandRuns: [{ at: 13, words: "workstream review pass" }] };
ok("[RULE.DEVEX.AGENT.240] with the review, the lens, the proof, the run and the two statements on record, the pass is whole", open(readPass(whole, [code], ["architect"], SAID)).length === 0);
const page = { at: 10, project: "p", paths: ["apps/web-www-ts/src/Home.tsx"] };
ok("[RULE.DEVEX.AGENT.240] a surface path owes ux, ui and voice, and a walk", lensesOwed([page]).join() === "ui,ux,voice" && open(readPass({ commits: [page] }, [page], ["ux", "ui", "voice"], SAID)).includes(5));
ok("[RULE.DEVEX.AGENT.240] a stated walk answers part 5, and a batch with no commit owes nothing but the statements", !open(readPass({ commits: [page] }, [page], [], { ...SAID, walked: ":10803" })).includes(5) && open(readPass({ commits: [] }, [], [], SAID)).length === 0);
ok("[RULE.DEVEX.AGENT.240] the kinds of a batch name what each adds", kindsOf([code, { at: 1, project: "spn-infra", paths: ["x.json"] }, { at: 1, project: "p", paths: ["docs/a.md", "data/b.json"] }]).join() === "Doc,Command,Data,Infra");

console.log(`\n${total - failed}/${total} passed`);
process.exit(failed ? 1 : 0);
