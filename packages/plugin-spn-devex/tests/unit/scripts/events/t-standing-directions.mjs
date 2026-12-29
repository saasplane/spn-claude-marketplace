// `events/orientation.ts` — the session start quotes the developer's standing directions from the newest handover of each open
// workstream, so a new window reads them before it acts (RULE.DEVEX.WORKSPACE.783).
import { utimesSync } from "node:fs";
import { join } from "node:path";
import { EVENTS } from "../../../helpers/harness.mjs";
import { workspace } from "../../../helpers/fixture.mjs";

const { standingDirectionLines } = await import(join(EVENTS, "orientation.ts"));

let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`);
};
const R = "RULE.DEVEX.WORKSPACE.783";
const WS = ".spndevex/workstreams/open/042-probe";
const state = JSON.stringify({ schemaVersion: 2, arc: "N001", subject: "probe", title: "probe", status: "DECIDED", rows: [] });
const handover = (directions) => `# Handover\n\n## The developer's standing directions (12-29), quoted\n\n${directions.map((one) => `- "${one}"`).join("\n")}\n\n## Next, in order\n\n- not a direction\n`;

const root = workspace("standing", {
  [`${WS}/arcs/N001/state.json`]: state,
  [`${WS}/notes/N001/work/handover-old.md`]: handover(["an older direction"]),
  [`${WS}/notes/N001/work/handover-new.md`]: handover(["keep going in this window", "as decided can do local releases"]),
});
utimesSync(join(root, WS, "notes/N001/work/handover-old.md"), new Date("2026-12-28T10:00:00Z"), new Date("2026-12-28T10:00:00Z"));
const lines = standingDirectionLines(root);
ok(`[MKT.HOOKS.651] [${R}] the session start quotes the newest handover's standing directions, under a heading naming the file`,
  lines[0]?.includes("042-probe") && lines[0]?.includes("handover-new.md") && lines.includes('  - "keep going in this window"') && lines.includes('  - "as decided can do local releases"'), lines.join("\n"));
ok(`[MKT.HOOKS.651] [${R}] an older handover and another section are not quoted`, !lines.join("\n").includes("an older direction") && !lines.join("\n").includes("not a direction"));
const many = workspace("standing-many", {
  [`${WS}/arcs/N001/state.json`]: state,
  [`${WS}/notes/N001/work/handover.md`]: handover(Array.from({ length: 12 }, (_, at) => `direction ${at + 1}`)),
});
const capped = standingDirectionLines(many, 3);
ok(`[MKT.HOOKS.651] [${R}] past the cap the rest are counted, so the start stays inside its ceiling`,
  capped.filter((line) => line.startsWith("  - ")).length === 3 && capped.some((line) => line.includes("and 9 more")), capped.join("\n"));
const none = workspace("standing-none", { [`${WS}/arcs/N001/state.json`]: state, [`${WS}/notes/N001/work/handover.md`]: "# Handover\n\n## Next\n\n- x\n" });
ok(`[MKT.HOOKS.652] [${R}] a handover with no standing directions prints nothing`, standingDirectionLines(none).length === 0);

console.log(`\nall ${total} passed`.replace("all", failed ? `${failed} failed of` : "all"));
process.exit(failed ? 1 : 0);
