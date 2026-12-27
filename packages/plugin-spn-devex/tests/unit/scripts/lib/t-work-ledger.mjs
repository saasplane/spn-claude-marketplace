// `lib/work-ledger.ts` and `debug time show` — the time ledger as dated rows by stage, the version gate on writing it, and the
// split of a workstream's command time by stage and kind (RULE.DEVEX.FUNCTION.123).
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { LIB, PLUGIN } from "../../../helpers/harness.mjs";

const { atLeast, checkRows, describeNotes, ledgerReachable, ledgerRoot, ledgerRows, lastDayIn, provingRows, readLines, releaseRows, readReleaseTags, supportVersion } = await import(join(LIB, "work-ledger.ts"));

const git = (dir, ...args) => execFileSync("git", ["-C", dir, ...args], { stdio: "ignore" });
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

console.log("\n=== the stage list is the book's: Ideate, Design, Build, Test, Deliver, Measure, Operate, and Bootstrap is no stage");
{
  const staged = ledgerRows([
    { mtype: "COMMAND", at: "2026-12-22T10:00:00Z", ms: 60000, workstream: 42, stage: "BOOTSTRAP" },
    { mtype: "COMMAND", at: "2026-12-22T10:05:00Z", ms: 120000, workstream: 42, stage: "DESIGN" },
  ]);
  const at = (stage) => staged.rows.find((r) => r.metricCode === "DVX.WORK.COMMAND_MINUTES" && r.dimensions.STAGE === stage)?.value;
  ok("a command tagged BOOTSTRAP counts as IDEATE work", at("IDEATE") === 1 && at("BOOTSTRAP") === undefined, JSON.stringify(staged.rows.map((r) => r.dimensions)));
  ok("DESIGN is a stage of the ledger and is not noted as foreign", at("DESIGN") === 2 && staged.notes.foreignStage === 0, String(staged.notes.foreignStage));
  const { STAGES, stageLabel } = await import(join(LIB, "..", "commands", "debug", "time.ts"));
  ok("the time table runs Ideate, Design, Build, Test, Deliver, Measure, Operate, with no Bootstrap", STAGES.join(",") === "IDEATE,DESIGN,BUILD,TEST,DELIVER,MEASURE,OPERATE", STAGES.join(","));
  ok("the time table counts a BOOTSTRAP line under IDEATE", stageLabel("BOOTSTRAP") === "IDEATE" && stageLabel("DESIGN") === "DESIGN");
}

console.log("\n=== cost");
{
  const priced = ledgerRows([
    { mtype: "TURN", at: "2026-12-21T09:00:00Z", ms: 1000, workstream: 42, stage: "BUILD", model: "claude-opus-5-5", tokens: { in: 1000000, out: 1000000, cacheRead: 0, cacheWrite: 0 } },
    { mtype: "TURN", at: "2026-12-21T09:05:00Z", ms: 1000, workstream: 42, stage: "BUILD", model: "claude-opus-5-5", tokens: { in: 1000000, out: 0, cacheRead: 0, cacheWrite: 0 } },
    { mtype: "TURN", at: "2026-12-21T09:10:00Z", ms: 1000, workstream: 42, stage: "BUILD", model: "<synthetic>", tokens: { in: 5, out: 5, cacheRead: 0, cacheWrite: 0 } },
  ]);
  const cost = priced.rows.find((r) => r.metricCode === "DVX.WORK.COST" && r.dimensions.STAGE === "BUILD")?.value;
  ok("a turn's tokens cost what the price table says, summed by day, workstream and stage", Math.abs(cost - 28) < 1e-9, String(cost));
  ok("a turn on a model with no price adds no cost, and is noted", priced.notes.unpriced === 1 && /1 turn\(s\) on a model with no price/.test(describeNotes(priced.notes) ?? ""), describeNotes(priced.notes));
  ok("a turn with no model adds no cost, so the cost stays a gap and never a zero", ledgerRows([{ mtype: "TURN", at: "2026-12-21T09:00:00Z", ms: 1, tokens: { in: 5 } }]).rows.every((r) => r.metricCode !== "DVX.WORK.COST"));
  ok("cost rows pass the source's own check", checkRows(priced.rows).length === 0, checkRows(priced.rows).join(" · "));
}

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

  console.log("\n=== the ledger and Support are found at the workspace root, above the workspace repository");
  {
    const code = realpathSync(mkdtempSync(join(tmpdir(), "work-root-")));
    try {
      const repo = join(code, "spn-workspace"), support = join(code, "spn-support-ts");
      mkdirSync(join(repo, "content"), { recursive: true });
      mkdirSync(join(code, ".spndevex", ".debug", "telemetry"), { recursive: true });
      mkdirSync(join(code, ".spndevex", "workstreams", "open"), { recursive: true });
      mkdirSync(support, { recursive: true });
      ok("the ledger root is the folder above the workspace repository that holds `.spndevex`", ledgerRoot(repo) === code, String(ledgerRoot(repo)));
      writeFileSync(join(code, ".spndevex", ".debug", "telemetry", "hooks.jsonl"), `${JSON.stringify({ mtype: "COMMAND", at: "2026-12-20T10:00:00Z", ms: 60000, workstream: 42, stage: "BUILD" })}\n`);
      ok("its telemetry is read from the root, not from the repository", readLines(ledgerRoot(repo)).length === 1 && readLines(repo).length === 0);
      // Support's package.json says 0.0.1; the version is the release tag.
      writeFileSync(join(support, "package.json"), JSON.stringify({ version: "0.0.1" }));
      git(support, "init", "-q");
      git(support, "-c", "user.name=t", "-c", "user.email=t@t", "commit", "-q", "--allow-empty", "-m", "x");
      for (const tag of ["v25.2.9", "v25.10.0", "v9.0.0", "v26.0.2", "notaversion"]) git(support, "tag", tag);
      ok("the Support version is the highest release tag of the sibling checkout, not the package file's 0.0.1", supportVersion(repo) === "26.0.2", String(supportVersion(repo)));
      ok("a sibling Support at or after 25.3.0 reads the ledger", ledgerReachable(repo) === null, String(ledgerReachable(repo)));
      git(support, "tag", "-d", "v26.0.2");
      git(support, "tag", "-d", "v25.10.0");
      ok("an earlier tag is named as too early", /25\.2\.9/.test(ledgerReachable(repo) ?? ""), String(ledgerReachable(repo)));
    } finally { rmSync(code, { recursive: true, force: true }); }
  }

  console.log("\n=== KPI readings from the release tags and the ledger");
  {
    const tags = [
      { version: "26.0.0", day: "2026-12-18" }, { version: "26.0.1", day: "2026-12-18" }, { version: "25.4.2", day: "2026-12-19" },
      { version: "26.1.0", day: "2026-12-19" }, { version: "26.0.2", day: "2026-12-21" },
    ];
    const kpi = releaseRows(tags, { releases: null, rework: null }, "2026-12-21");
    const at = (code, day) => kpi.find((r) => r.metricCode === code && r.dimensions.DAY === day)?.value;
    ok("releases are the tags cut on a finished day", at("KPI.RELEASES", "2026-12-18") === 2 && at("KPI.RELEASES", "2026-12-19") === 2, JSON.stringify(kpi));
    ok("today is not a finished day", kpi.every((r) => r.dimensions.DAY < "2026-12-21"));
    ok("rework is the patches among them (Z above 0), and a day with none has no row", at("KPI.REWORK", "2026-12-18") === 1 && at("KPI.REWORK", "2026-12-19") === 1 && kpi.filter((r) => r.metricCode === "KPI.REWORK").length === 2);
    const later = releaseRows(tags, { releases: "2026-12-18", rework: "2026-12-18" }, "2026-12-21");
    ok("only the days after the last one written are added", later.every((r) => r.dimensions.DAY === "2026-12-19") && later.length === 2, JSON.stringify(later));
    ok("a KPI reading passes the source's check, a day and a value", checkRows(kpi).length === 0, checkRows(kpi).join(" · "));
    ok("a KPI reading is a day and a value only", kpi.every((r) => Object.keys(r.dimensions).join() === "DAY" && r.labels === null));
    const root2 = realpathSync(mkdtempSync(join(tmpdir(), "work-kpi-")));
    try {
      const file = join(root2, "DVX.WORK.jsonl");
      writeFileSync(file, `${JSON.stringify({ rows: [...rows, ...kpi] })}\n`);
      ok("the last day of a KPI is read apart from the ledger's", lastDayIn(file) === "2026-12-21" && lastDayIn(file, ["KPI.RELEASES"]) === "2026-12-19" && lastDayIn(file, ["KPI.PROVING_SHARE"]) === null);
    } finally { rmSync(root2, { recursive: true, force: true }); }

    const ledger = ledgerRows([
      { mtype: "COMMAND", at: "2026-12-10T10:00:00Z", ms: 60000, workstream: 42, stage: "BUILD" },
      { mtype: "COMMAND", at: "2026-12-19T10:00:00Z", ms: 60000, workstream: 42, stage: "BUILD" },
      { mtype: "COMMAND", at: "2026-12-19T11:00:00Z", ms: 60000, workstream: 42, stage: "TEST" },
      { mtype: "TURN", at: "2026-12-19T12:00:00Z", ms: 60000, workstream: 42, stage: "BUILD" },
      { mtype: "TURN", at: "2026-12-20T12:00:00Z", ms: 180000, workstream: 42, stage: "BUILD" },
      { mtype: "COMMAND", at: "2026-12-20T13:00:00Z", ms: 60000, workstream: 42, stage: "TEST" },
    ]).rows;
    const share = provingRows(ledger, null);
    ok("the proving share is the Test stage's minutes of a day over all its minutes, in percent", share.find((r) => r.dimensions.DAY === "2026-12-19")?.value === 33.3 && share.find((r) => r.dimensions.DAY === "2026-12-20")?.value === 25, JSON.stringify(share));
    ok("days before a test run carried the Test stage stay unmeasured, not zero", share.length === 2 && share.every((r) => r.dimensions.DAY >= "2026-12-19"), JSON.stringify(share));
    ok("a ledger with no Test-stage command reads nothing", provingRows(ledgerRows([{ mtype: "COMMAND", at: "2026-12-10T10:00:00Z", ms: 60000, workstream: 42, stage: "BUILD" }]).rows, null).length === 0);
    ok("only the days after the last one written are added to the share", provingRows(ledger, "2026-12-19").length === 1);
    const tagged = realpathSync(mkdtempSync(join(tmpdir(), "work-tags-")));
    try {
      git(tagged, "init", "-q");
      git(tagged, "-c", "user.name=t", "-c", "user.email=t@t", "commit", "-q", "--allow-empty", "-m", "x");
      git(tagged, "tag", "v1.2.3"); git(tagged, "tag", "nightly");
      const read = readReleaseTags([tagged, join(tagged, "nowhere")]);
      ok("the release tags of a checkout are its version tags with a UTC day", read.length === 1 && read[0].version === "1.2.3" && /^\d{4}-\d\d-\d\d$/.test(read[0].day), JSON.stringify(read));
    } finally { rmSync(tagged, { recursive: true, force: true }); }
  }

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
