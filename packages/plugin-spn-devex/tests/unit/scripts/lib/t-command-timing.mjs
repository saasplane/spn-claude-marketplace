// `lib/command-timing.ts` — each command's p50 and p95 from the hooks' COMMAND rows, written to `loop.jsonl` once per growth of its count (MKT.SCRIPTS.785).
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { commandName, commandTimings, percentile, readCommandTimings, recordCommandTimings } from "../../../../src/scripts/lib/command-timing.ts";
import { telemetryFolder, writeSwitch } from "../../../../../plugin-support-lib/src/lib/debug-store.ts";

delete process.env.SPN_TELEMETRY;
let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`);
};
const same = (label, got, want) => ok(label, JSON.stringify(got) === JSON.stringify(want), `got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`);

const root = realpathSync(mkdtempSync(join(tmpdir(), "t-command-timing-")));
try {
  mkdirSync(join(root, ".spndevex", ".debug", "telemetry"), { recursive: true });
  writeSwitch(root, "telemetry", true);
  const folder = telemetryFolder(root);
  const row = (ms, action = "order usage") => JSON.stringify({ mtype: "COMMAND", ms, call: { program: "spn-devex", group: "workstream", action } });
  writeFileSync(join(folder, "hooks.jsonl"), [...[100, 200, 300, 400, 1000].map((ms) => row(ms)), row(50, "status"), JSON.stringify({ mtype: "TEST", ms: 9 }), row(0), "torn"].join("\n") + "\n");

  console.log("=== percentiles and names");
  same("[MKT.SCRIPTS.785] a command is named by program, group and action, never an argument", commandName({ program: "spn-devex", group: "workstream", action: "order usage", args: ["x"] }), "spn-devex workstream order usage");
  same("[MKT.SCRIPTS.785] nearest-rank p50 and p95", [percentile([100, 200, 300, 400, 1000], 50), percentile([100, 200, 300, 400, 1000], 95), percentile([], 95)], [300, 1000, 0]);
  const timings = commandTimings(root);
  same("[MKT.SCRIPTS.785] COMMAND rows with a positive ms are grouped, slowest p95 first; TEST rows, zero ms and torn lines are left out", timings.map((one) => [one.command, one.count, one.p50, one.p95]),
    [["spn-devex workstream order usage", 5, 300, 1000], ["spn-devex workstream status", 1, 50, 50]]);

  console.log("=== loop.jsonl");
  same("[MKT.SCRIPTS.785] the first record writes one line for each command", recordCommandTimings(root).length, 2);
  same("[MKT.SCRIPTS.785] a second record with no new run writes nothing", recordCommandTimings(root).length, 0);
  writeFileSync(join(folder, "hooks.jsonl"), readFileSync(join(folder, "hooks.jsonl"), "utf8") + row(2000) + "\n");
  same("[MKT.SCRIPTS.785] a command that grew is written again and the others are not", recordCommandTimings(root).map((one) => one.command), ["spn-devex workstream order usage"]);
  const read = readCommandTimings(root);
  same("[MKT.SCRIPTS.785] the newest line of each command is its reading", read.map((one) => [one.command, one.count, one.p95]), [["spn-devex workstream order usage", 6, 2000], ["spn-devex workstream status", 1, 50]]);
} finally { rmSync(root, { recursive: true, force: true }); }

console.log(`\n${total - failed}/${total} passed`);
process.exit(failed ? 1 : 0);
