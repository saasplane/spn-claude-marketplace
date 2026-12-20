// `lib/work-ledger.ts` and `debug time show` — the time ledger as dated rows by stage, the version gate on writing it, and the
// split of a workstream's command time by stage and kind (RULE.DEVEX.FUNCTION.123).
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { LIB, PLUGIN } from "../../../helpers/harness.mjs";

const { atLeast, checkRows, describeNotes, ledgerReachable, ledgerRows, lastDayIn } = await import(join(LIB, "work-ledger.ts"));

let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`);
};

console.log("=== rows");
const lines = [
  { mtype: "COMMAND", at: "2026-12-20T10:00:00Z", ms: 60000, workstream: 42, stage: "BUILD" },
  { mtype: "COMMAND", at: "2026-12-20T11:00:00Z", ms: 30000, workstream: 42, stage: "BUILD" },
  { mtype: "TEST", at: "2026-12-20T12:00:00Z", ms: 120000, workstream: 42, stage: "TEST" },
  { mtype: "TURN", at: "2026-12-21T09:00:00Z", ms: 60000, workstream: null, stage: null, tokens: { in: 10, out: 5, cacheRead: 3, cacheWrite: 2 } },
  { mtype: "COMMAND", at: "2026-12-21T09:30:00Z", ms: 6000, workstream: 42, stage: "MEASURE" },
  { mtype: "CHECK", at: "2026-12-21T09:30:00Z", ms: 5 },
];
const { rows, notes } = ledgerRows(lines);
const sum = (metric, day, ws, stage) => rows.find((r) => r.metricCode === metric && r.dimensions.DAY === day && r.dimensions.WORKSTREAM === ws && r.dimensions.STAGE === stage)?.value;
ok("commands of a day, workstream and stage add up in minutes", sum("DVX.WORK.COMMAND_MINUTES", "2026-12-20", "42", "BUILD") === 1.5);
ok("a test run counts as command time under its stage", sum("DVX.WORK.COMMAND_MINUTES", "2026-12-20", "42", "TEST") === 2);
ok("a turn with no stage and no workstream is NONE, with its tokens", sum("DVX.WORK.AGENT_MINUTES", "2026-12-21", "NONE", "NONE") === 1 && sum("DVX.WORK.TOKENS", "2026-12-21", "NONE", "NONE") === 20);
ok("a stage the source does not name counts as NONE and is noted", sum("DVX.WORK.COMMAND_MINUTES", "2026-12-21", "42", "NONE") === 0.1 && notes.foreignStage === 1);
ok("the note says what fell outside", /2 timed line\(s\) with no stage/.test(describeNotes(notes) ?? ""), describeNotes(notes));
ok("a check line counts nothing", rows.every((r) => r.dimensions.DAY !== undefined) && rows.length === 5, String(rows.length));
ok("the rows pass the source's own check", checkRows(rows).length === 0, checkRows(rows).join(" · "));
ok("a row with no day and a stage outside the set are refused", checkRows([{ metricCode: "DVX.WORK.TOKENS", value: 1, dimensions: { DAY: "", WORKSTREAM: "1", STAGE: "BOOTSTRAP" }, labels: null }]).length === 2);

console.log("\n=== the version gate");
ok("25.3.0 and later read the ledger", atLeast("25.3.0") && atLeast("25.10.1") && atLeast("26.0.0"));
ok("an earlier version, or none, does not", !atLeast("25.2.9") && !atLeast("24.9.0") && !atLeast(null) && !atLeast("x"));
const root = realpathSync(mkdtempSync(join(tmpdir(), "work-ledger-")));
try {
  ok("a workspace with no Support checkout says why it is not written", /no Support checkout/.test(ledgerReachable(root) ?? ""));
  mkdirSync(join(root, "spn-support-ts"), { recursive: true });
  writeFileSync(join(root, "spn-support-ts", "package.json"), JSON.stringify({ version: "25.1.1" }));
  ok("Support 25.1.1 is named as too early", /25\.1\.1/.test(ledgerReachable(root) ?? ""));
  writeFileSync(join(root, "spn-support-ts", "package.json"), JSON.stringify({ version: "25.3.0" }));
  ok("Support 25.3.0 reads it", ledgerReachable(root) === null);
  const file = join(root, "DVX.WORK.jsonl");
  writeFileSync(file, `${JSON.stringify({ rows })}\n`);
  ok("the last day a file holds is the latest row's day", lastDayIn(file) === "2026-12-21");

  console.log("\n=== debug time show");
  const tele = join(root, ".spndevex", ".debug", "telemetry");
  mkdirSync(tele, { recursive: true });
  mkdirSync(join(root, ".spndevex", "workstreams", "open", "042-restructure"), { recursive: true });
  const row = (extra) => JSON.stringify({ v: 1, mtype: "COMMAND", at: "2026-12-20T10:00:00Z", session: "s1", workstream: 42, call: { program: "git", group: "status", action: null }, ...extra });
  writeFileSync(join(tele, "hooks.jsonl"), [row({ ms: 120000, stage: "BUILD" }), row({ ms: 60000, stage: "BUILD", call: { program: "spnutils", group: "apps", action: "test unit" } }), row({ ms: 30000, stage: null }), row({ ms: 999000, workstream: 7, stage: "TEST" })].join("\n") + "\n");
  const typed = (...words) => {
    try { return { out: execFileSync("node", [join(PLUGIN, "src", "scripts", "cli.ts"), "debug", "time", ...words], { encoding: "utf8", stdio: "pipe", env: { ...process.env, SPN_TELEMETRY: "off", SPN_WORKSPACE: root }, cwd: root }), code: 0 }; }
    catch (error) { return { out: `${error.stdout ?? ""}${error.stderr ?? ""}`, code: error.status ?? -1 }; }
  };
  const shown = typed("show", "042", "--json");
  const data = shown.code === 0 ? JSON.parse(shown.out) : null;
  const build = data?.stages.find((one) => one.stage === "BUILD");
  ok("a workstream's time is split by stage, the other workstream left out", !!build && build.commands === 2 && Math.abs(build.minutes - 3) < 1e-9 && !data.stages.some((one) => one.stage === "TEST"), shown.out);
  ok("inside a stage it splits by kind of command", !!build && Math.abs(build.byKind.proof - 1) < 1e-9 && Math.abs(build.byKind.managing - 2) < 1e-9, JSON.stringify(build));
  ok("work with no stage is Outside a stage, listed last", data?.stages.at(-1).stage === "Outside a stage", shown.out);
  const text = typed("show", "all");
  ok("the table names the stages and says how much fell outside any", text.code === 0 && /Build/.test(text.out) && /outside any stage/.test(text.out), text.out);
} finally { rmSync(root, { recursive: true, force: true }); }

console.log(`\n${failed ? `${failed} of ${total} FAILED` : `all ${total} passed`}`);
process.exit(failed ? 1 : 0);
