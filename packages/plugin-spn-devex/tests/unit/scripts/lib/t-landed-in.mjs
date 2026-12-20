// `unlandedItems` — a decided card or suggestion names the line of the docs that took it (RULE.DEVEX.WORKSPACE.676), and the
// close gate and `go check` refuse one with none.
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { LIB } from "../../../helpers/harness.mjs";

const { unlandedItems, questionsFileOf, suggestionsFileOf } = await import(join(LIB, "workstream.ts"));

let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`);
};

const ws = realpathSync(mkdtempSync(join(tmpdir(), "landed-in-")));
const jsonl = (rows) => rows.map((row) => JSON.stringify(row)).join("\n") + "\n";
try {
  mkdirSync(ws, { recursive: true });
  writeFileSync(questionsFileOf(ws), jsonl([
    { id: "q1", arc: "N001", state: "answered", answer: { key: "A", words: "yes", at: "x" } },
    { id: "q2", arc: "N001", state: "answered", answer: { key: "A", words: "yes", at: "x", landedIn: "docs/a.md#12" } },
    { id: "q3", arc: "N002", state: "withdrawn", answer: { words: "no", at: "x" } },
    { id: "q4", arc: "N002", state: "open", answer: null },
  ]));
  writeFileSync(suggestionsFileOf(ws), jsonl([
    { id: "s1", arc: "N002", state: "decided", title: "t" },
    { id: "s2", arc: "N002", state: "decided", title: "t", landedIn: "docs/b.md" },
    { id: "s3", arc: "N002", state: "parked", title: "t" },
    { id: "s4", arc: "N002", state: "decided", title: "t", landedIn: "  " },
  ]));
  const all = unlandedItems(ws);
  ok("an answered question and a decided suggestion with no landedIn are named", all.join(" ") === "Q1 S1 S4", all.join(" "));
  ok("a landed one, a withdrawn question, an open one and a parked suggestion are not", !all.some((name) => ["Q2", "Q3", "Q4", "S2", "S3"].includes(name)));
  ok("an arc bounds it to its own items", unlandedItems(ws, "N001").join(" ") === "Q1" && unlandedItems(ws, "N002").join(" ") === "S1 S4");
} finally { rmSync(ws, { recursive: true, force: true }); }

console.log(`\n${failed ? `${failed} of ${total} FAILED` : `all ${total} passed`}`);
process.exit(failed ? 1 : 0);
