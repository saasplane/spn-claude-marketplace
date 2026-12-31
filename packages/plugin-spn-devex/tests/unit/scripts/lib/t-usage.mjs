// `lib/usage.ts` — what each model turn cost, read from a transcript into `usage.jsonl` (RULE.DEVEX.AGENT.082): a reply timed on one
// clock that a line stamped earlier never moves back, a turn counted once by its message id, the row's own stamp and counts, and the
// order a helper was launched for (MKT.SCRIPTS.179, MKT.SCRIPTS.326).
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { launchedWork, recordUsage, turnsIn } from "../../../../src/scripts/lib/usage.ts";

delete process.env.SPN_TELEMETRY;
let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`);
};
const same = (label, got, want) => ok(label, JSON.stringify(got) === JSON.stringify(want), `got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`);

/** A transcript line: a user prompt or an assistant reply stamped `at`, with the message id and counts of a reply. */
const user = (at, content = "go") => JSON.stringify({ type: "user", timestamp: at, message: { role: "user", content } });
const reply = (at, id, usage = {}, model = "claude-opus-5-5") => JSON.stringify({ type: "assistant", timestamp: at,
  message: { id, model, role: "assistant", usage: { input_tokens: 1, output_tokens: 1, cache_read_input_tokens: 0, cache_creation_input_tokens: 0, ...usage } } });
const lines = (...all) => `${all.join("\n")}\n`;

console.log("=== one clock for model time");
const back = turnsIn(lines(
  user("2026-10-31T12:00:00.000Z", "do it"),
  JSON.stringify({ type: "user", isCompactSummary: true, timestamp: "2026-10-31T07:30:00.000Z", message: { role: "user", content: "summary" } }),
  reply("2026-10-31T12:00:07.700Z", "msg_a")));
same("[MKT.SCRIPTS.179] a summary line stamped four and a half hours earlier moves nothing: the reply is timed from the prompt", back.map((one) => one.ms), [7700]);

const note = turnsIn(lines(
  user("2026-10-31T12:00:00.000Z"), reply("2026-10-31T12:00:05.000Z", "msg_a"),
  user("2026-10-31T12:10:00.000Z", "<task-notification>helper done</task-notification>"), reply("2026-10-31T12:10:03.200Z", "msg_b")));
same("[MKT.SCRIPTS.179] a background helper's notification times the reply after it, not the idle ten minutes", note.map((one) => one.ms), [5000, 3200]);

console.log("\n=== a turn is counted once, by its message id");
const streamed = turnsIn(lines(
  user("2026-10-31T12:20:00.000Z"),
  reply("2026-10-31T12:20:01.000Z", "msg_s", { output_tokens: 1, cache_read_input_tokens: 500 }, "claude-opus-5-5"),
  reply("2026-10-31T12:20:02.000Z", "msg_s", { output_tokens: 5, cache_read_input_tokens: 500 }, "claude-sonnet-5-5"),
  reply("2026-10-31T12:20:04.000Z", "msg_s", { output_tokens: 40, cache_read_input_tokens: 520, cache_creation_input_tokens: 9 }, "claude-sonnet-5-5")));
same("[MKT.SCRIPTS.326] a turn streamed over three lines is one turn", streamed.length, 1);
same("it carries the id, and the counts of its last line", [streamed[0].id, streamed[0].tokens], ["msg_s", { in: 1, out: 40, cacheRead: 520, cacheWrite: 9 }]);
same("and the model, the stamp and the model time of its first line", [streamed[0].model, streamed[0].at, streamed[0].ms], ["claude-opus-5-5", "2026-10-31T12:20:01.000Z", 1000]);

console.log("\n=== the row written");
const root = realpathSync(mkdtempSync(join(tmpdir(), "usage-")));
try {
  mkdirSync(join(root, ".spndevex", ".debug"), { recursive: true });
  writeFileSync(join(root, ".spndevex", ".debug", "switches.json"), "{\"telemetry\": true}\n");
  const transcript = join(root, "t.jsonl");
  writeFileSync(transcript, lines(user("2026-10-31T12:20:00.000Z"),
    reply("2026-10-31T12:20:01.000Z", "msg_s", { input_tokens: 3, output_tokens: 2 }),
    reply("2026-10-31T12:20:04.000Z", "msg_s", { input_tokens: 3, output_tokens: 40, cache_read_input_tokens: 520, cache_creation_input_tokens: 9 })));
  const facts = { session: "w1", agent: null, workstream: "036-x", arc: "N017", part: null, skill: null };
  recordUsage(root, facts, transcript);
  const log = join(root, ".spndevex", ".debug", "telemetry", "usage.jsonl");
  const rows = readFileSync(log, "utf8").split("\n").filter(Boolean).map((one) => JSON.parse(one));
  same("[MKT.SCRIPTS.326] the turn is one row, a TURN of version 1 whose id is the message id", [rows.length, rows[0]?.v, rows[0]?.mtype, rows[0]?.id], [1, 1, "TURN", "msg_s"]);
  same("its tokens are the line's own counts: fresh, output, cache read and cache write", rows[0]?.tokens, { in: 3, out: 40, cacheRead: 520, cacheWrite: 9 });
  same("its at is when the turn started, the reply's own stamp less its model time, to the second", [rows[0]?.at, rows[0]?.ms], ["2026-10-31T12:20:00Z", 1000]);
  same("its head names the window, the workstream's id as a digit string, the arc type and number, and the event STOP", [rows[0]?.session, rows[0]?.workstream, rows[0]?.arcType, rows[0]?.arc, rows[0]?.event], ["w1", "36", "BUILD", 17, "STOP"]);
  recordUsage(root, facts, transcript);
  same("reading the same transcript again adds no row", readFileSync(log, "utf8").split("\n").filter(Boolean).length, 1);

  console.log("\n=== the work a helper was launched for");
  const orders = join(root, ".spndevex", "workstreams", "open", "036-x", "notes", "N017", "orders");
  mkdirSync(orders, { recursive: true });
  const order = join(orders, "code-spn-claude-marketplace-4.md");
  writeFileSync(order, "---\ngo: \"N016\"\npart: \"code-spn-claude-marketplace-4\"\n---\n# Part\n");
  const launched = (name, prompt) => { const file = join(root, name); writeFileSync(file, lines(user("2026-10-31T12:00:00.000Z", prompt))); return file; };
  same("[MKT.SCRIPTS.326] the order the first prompt names gives the workstream, the arc and part of its front matter, and the part's work",
    launchedWork(launched("a.jsonl", `Do the work in ${order} now.`)),
    { workstream: "036-x", arc: "N016", part: "code-spn-claude-marketplace-4", work: "CODE" });
  const bare = join(orders, "docs-spn-foundation-1.md");
  same("an order with no file to read gives the arc of its folder and its own name as the part",
    launchedWork(launched("b.jsonl", `Read ${bare}.`)), { workstream: "036-x", arc: "N017", part: "docs-spn-foundation-1", work: "DOCS" });
  same("a prompt naming an order's brief in the dataset gives the workstream and the order, and no arc",
    launchedWork(launched("d.jsonl", "Read /w/devex/data/datasets/spn-workstreams/records/workstreams-order/51-x-O1/brief.md and carry it out.")), { workstream: "51", arc: null, part: "51-x-O1", work: null });
  same("a prompt naming no order gives null", launchedWork(launched("c.jsonl", "fix the typo in the readme")), null);
  same("a transcript that is not there gives null", launchedWork(join(root, "none.jsonl")), null);
  same("and no transcript gives null", launchedWork(undefined), null);

  console.log("\n=== the part the coordinating window carries");
  const turnIn = (name, id, at) => { const file = join(root, name); writeFileSync(file, lines(user(at), reply(at.replace(":00.000", ":02.000"), id))); return file; };
  const partOf = (id) => readFileSync(log, "utf8").split("\n").filter(Boolean).map((one) => JSON.parse(one)).find((row) => row.id === id)?.deliverable;
  const lead = { session: "w2", agent: null, workstream: "036-x", arc: "N016", part: "code-spn-claude-marketplace-4", skill: null };
  recordUsage(root, lead, turnIn("d1.jsonl", "msg_d1", "2026-10-31T13:00:00.000Z"));
  recordUsage(root, { ...lead, arc: "N017", part: null }, turnIn("d2.jsonl", "msg_d2", "2026-10-31T13:01:00.000Z"));
  same("[MKT.SCRIPTS.456] the main window launches a part's brief, then runs a command naming another arc: the reply after it carries that part", [partOf("msg_d1"), partOf("msg_d2")], ["code-spn-claude-marketplace-4", "code-spn-claude-marketplace-4"]);
  recordUsage(root, { ...lead, arc: "N017", part: "code-spn-claude-marketplace-5" }, turnIn("d3.jsonl", "msg_d3", "2026-10-31T13:02:00.000Z"));
  recordUsage(root, { ...lead, arc: "N018", part: null }, turnIn("d4.jsonl", "msg_d4", "2026-10-31T13:03:00.000Z"));
  same("[MKT.SCRIPTS.456] a later go start of another part moves it, and the next call naming other work keeps the new one", [partOf("msg_d3"), partOf("msg_d4")], ["code-spn-claude-marketplace-5", "code-spn-claude-marketplace-5"]);

  console.log("\n=== the stage a row carries");
  const rowOf = (id) => readFileSync(log, "utf8").split("\n").filter(Boolean).map((one) => JSON.parse(one)).find((row) => row.id === id);
  recordUsage(root, { session: "w3", agent: "h1", workstream: "036-x", arc: "N016", part: "proof-spn-x", skill: null }, turnIn("e1.jsonl", "msg_e1", "2026-10-31T14:00:00.000Z"));
  same("[MKT.SCRIPTS.472] a helper's turn for part 'proof-spn-x' with no skill is written with stage TEST and work PROOF", [rowOf("msg_e1")?.stage, rowOf("msg_e1")?.work], ["TEST", "PROOF"]);
  recordUsage(root, { session: "w4", agent: null, workstream: "036-x", arc: "N016", part: null, skill: "DEVEX_IDEATE" }, turnIn("e2.jsonl", "msg_e2", "2026-10-31T14:01:00.000Z"));
  recordUsage(root, { session: "w4", agent: null, workstream: "036-x", arc: "N016", part: null, skill: null }, turnIn("e3.jsonl", "msg_e3", "2026-10-31T14:02:00.000Z"));
  same("[MKT.SCRIPTS.472] a lead turn in a window that carried DEVEX_IDEATE is written with stage IDEATE", [rowOf("msg_e2")?.stage, rowOf("msg_e3")?.stage], ["IDEATE", "IDEATE"]);
  same("[MKT.SCRIPTS.472] every row written has the key stage", readFileSync(log, "utf8").split("\n").filter(Boolean).map((one) => "stage" in JSON.parse(one)), Array(readFileSync(log, "utf8").split("\n").filter(Boolean).length).fill(true));

  console.log("\n=== a helper's turn takes the work of the window that launched it");
  recordUsage(root, { session: "w5", agent: null, workstream: "036-x", arc: "N017", part: null, skill: "DEVEX_BUILD" }, turnIn("f1.jsonl", "msg_f1", "2026-12-17T10:00:00.000Z"));
  recordUsage(root, { session: "w5", agent: "h5", workstream: null, arc: null, part: null, skill: null }, turnIn("f2.jsonl", "msg_f2", "2026-12-17T10:01:00.000Z"));
  same("[MKT.SCRIPTS.472] a SUBAGENT_STOP line with no workstream of its own takes the workstream, arc and stage its window carries, as the STOP line does",
    [rowOf("msg_f2")?.event, rowOf("msg_f2")?.workstream, rowOf("msg_f2")?.arcType, rowOf("msg_f2")?.arc, rowOf("msg_f2")?.stage],
    ["SUBAGENT_STOP", "36", "BUILD", 17, "BUILD"]);
  same("a helper in a window that carried nothing stays untagged", (recordUsage(root, { session: "w6", agent: "h6", workstream: null, arc: null, part: null, skill: null }, turnIn("f3.jsonl", "msg_f3", "2026-12-17T10:02:00.000Z")), rowOf("msg_f3")?.workstream), null);
  same("no line carries a person: the local log belongs to one person", readFileSync(log, "utf8").includes("person"), false);
} finally { rmSync(root, { recursive: true, force: true }); }

console.log("\n=== a turn's stage comes from what the turn did, never from the last skill (RULE.DEVEX.FUNCTION.123, 125)");
{
  const withTools = (at, id, tools) => JSON.stringify({ type: "assistant", timestamp: at, message: { id, model: "claude-opus-5-5", role: "assistant",
    content: tools.map(([name, input]) => ({ type: "tool_use", name, input })),
    usage: { input_tokens: 1, output_tokens: 1, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 } } });
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "usage-stage-")));
  try {
    mkdirSync(join(dir, ".spndevex", ".debug"), { recursive: true });
    writeFileSync(join(dir, ".spndevex", ".debug", "switches.json"), "{\"telemetry\": true}\n");
    const file = join(dir, "s.jsonl");
    const cases = [
      ["t_edit", [["Edit", { file_path: `${dir}/spn-x/src/a.ts` }]], "BUILD"],
      ["t_note", [["Write", { file_path: `${dir}/.spndevex/workstreams/open/001-x/notes/ideate/plan.md` }]], "IDEATE"],
      ["t_read", [["Read", { file_path: `${dir}/spn-x/src/a.ts` }], ["Grep", { pattern: "x" }]], "IDEATE"],
      ["t_talk", [], "IDEATE"],
      ["t_test", [["Edit", { file_path: `${dir}/spn-x/src/a.ts` }], ["Bash", { command: "SPN_TELEMETRY=off npx vitest run a.test.ts" }]], "TEST"],
      ["t_push", [["Bash", { command: "git push origin feat/x" }]], "DELIVER"],
      ["t_commit", [["Bash", { command: "git commit -m x -- a.ts" }]], "BUILD"],
      ["t_release", [["Bash", { command: "spnutils apps release --apply" }]], "DELIVER"],
      ["t_heredoc", [["Bash", { command: "cat > spn-x/src/b.ts <<'EOF'\nexport const b = 1;\nEOF" }]], "BUILD"],
      ["t_sedi", [["Bash", { command: "sed -i.bak 's/a/b/' spn-x/src/a.ts" }]], "BUILD"],
      ["t_inline", [["Bash", { command: "python3 - <<'EOF'\nopen('spn-x/src/a.ts','w').write('x')\nEOF" }]], "BUILD"],
      ["t_scratch", [["Bash", { command: "cat > /tmp/probe.txt <<'EOF'\nx\nEOF" }]], "IDEATE"],
    ];
    writeFileSync(file, lines(user("2026-12-23T10:00:00.000Z"), ...cases.map(([id, tools], i) => withTools(`2026-12-23T10:0${i + 1}:00.000Z`, id, tools))));
    recordUsage(dir, { session: "w9", agent: null, workstream: "036-x", arc: "ideate", part: null, skill: "DEVEX_IDEATE" }, file);
    const got = Object.fromEntries(readFileSync(join(dir, ".spndevex", ".debug", "telemetry", "usage.jsonl"), "utf8").split("\n").filter(Boolean).map((one) => JSON.parse(one)).map((row) => [row.id, [row.stage, row.skill]]));
    const msOf = Object.fromEntries(readFileSync(join(dir, ".spndevex", ".debug", "telemetry", "usage.jsonl"), "utf8").split("\n").filter(Boolean).map((one) => JSON.parse(one)).map((row) => [row.id, row.ms]));
    same("[MKT.SCRIPTS.472] an edit turn's own model time (the thinking before the call it emitted) is carried by the BUILD row, not the next turn", [msOf.t_edit, msOf.t_note, got.t_edit[0]], [60000, 60000, "BUILD"]);
    for (const [id, , want] of cases) same(`[MKT.SCRIPTS.472] ${id}: the turn is ${want}, with the loaded skill kept as its own field`, got[id], [want, "DEVEX_IDEATE"]);
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

console.log(failed ? `\n  ${failed} of ${total} FAILED — usage` : `\n  all ${total} passed — usage`);
process.exit(failed ? 1 : 0);
