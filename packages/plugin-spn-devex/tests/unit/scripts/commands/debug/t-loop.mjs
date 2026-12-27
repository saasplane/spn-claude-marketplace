// `debug loop show` — the per-check view: how often each check fired, its median and slowest 1 in 100 milliseconds, and how often it was acted on or slipped.
import { join } from "node:path";
import { PLUGIN } from "../../../../helpers/harness.mjs";

const { perCheck, eventCounts } = await import(join(PLUGIN, "src", "scripts", "commands", "debug", "loop.ts"));
let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`);
};
const rows = [
  ...Array.from({ length: 100 }, (_, i) => ({ window: "w", step: "write", event: "kind-card", ms: i === 99 ? 40 : 1 + (i % 5) })),
  { window: "w", step: "prove", event: "ready-refused" },
  { window: "w", step: "prove", event: "review" },
  { window: "w", step: "prove", event: "ready-refused" },
  { window: "x", step: "write", event: "commit" },
];
const lines = perCheck(rows);
const card = lines.find((one) => one.event === "kind-card");
ok("[RULE.DEVEX.AGENT.214] a check's line says how often it fired, its median and its slowest 1 in 100", card?.fired === 100 && card.median === 3 && card.p99 === 5, JSON.stringify(card));
ok("a check that records no ms shows none", lines.find((one) => one.event === "commit")?.median === null);
const refused = lines.find((one) => one.event === "ready-refused");
ok("a refusal followed by a review in its window was acted on, and the other slipped", refused?.fired === 2 && refused.acted === 1 && refused.slipped === 1, JSON.stringify(refused));
ok("the busiest check comes first", lines[0].event === "kind-card");
const stream = [
  { window: "w", step: "read", event: "cited", kind: "3" },
  { window: "w", step: "discuss", event: "marked", kind: "5" },
  { window: "w", step: "discuss", event: "card-raised", kind: "Q300" },
  { window: "w", step: "discuss", event: "card-raised", kind: "Q301" },
  { window: "w", step: "discuss", event: "panel-verdict", kind: "ARCHITECT", outcome: "OK" },
  { window: "w", step: "write", event: "fixed", kind: "ready-refused" },
  { window: "w", step: "prove", event: "serve-start" },
  { window: "w", step: "escape", event: "correction", kind: "read" },
];
const counts = eventCounts(stream);
ok("[MKT.HOOKS.612] [RULE.DEVEX.AGENT.214] debug loop show counts every event kind the stream holds, cited, marked, card-raised, panel-verdict and fixed among them", ["cited", "marked", "card-raised", "panel-verdict", "fixed", "serve-start"].every((name) => counts.some((one) => one.event === name)), JSON.stringify(counts));
ok("[MKT.HOOKS.612] the busiest event comes first, and an escape is no event of the stream", counts[0].event === "card-raised" && counts[0].count === 2 && !counts.some((one) => one.event === "correction"), JSON.stringify(counts));
console.log(`\n${total - failed}/${total} passed`);
process.exit(failed ? 1 : 0);
