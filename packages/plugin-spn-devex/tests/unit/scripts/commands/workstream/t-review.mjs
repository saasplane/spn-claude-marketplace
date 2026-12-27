// `spn-devex workstream review open|close|show` — the desk review's state, kept in the window's note (draft; RULE.DEVEX.AGENT.238).
import { bindOpen } from "../../../../helpers/fixture.mjs";
import { cli, dataWorkspace } from "../../../../helpers/workstream-fixture.mjs";
import { deskReviewOf } from "../../../../../src/scripts/lib/window.ts";

let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${String(detail).slice(0, 300)}` : ""}`);
};

const { root } = await dataWorkspace("review-command");
const WINDOW = "desk-cmd";
bindOpen(root, WINDOW);
const env = { CLAUDE_CODE_SESSION_ID: WINDOW };

const opened = cli(root, ["workstream", "review", "open", "031", "--surface", "http://127.0.0.1:9448/?path=/story/card"], env);
ok("[MKT.HOOKS.624] [RULE.DEVEX.AGENT.238] `review open` keeps the surface for the window and says what waits until it closes", opened.code === 0 && opened.out.includes("desk review open · 031-probe") && opened.out.includes("wait until it closes"), opened.out);
ok("[MKT.HOOKS.624] the window's note holds the workstream and the surface", deskReviewOf(root, WINDOW)?.surface === "http://127.0.0.1:9448/?path=/story/card" && deskReviewOf(root, WINDOW)?.workstream === "031-probe");
ok("[MKT.HOOKS.624] `review show` says it is open", cli(root, ["workstream", "review", "show"], env).out.includes("desk review open · 031-probe"));
const bare = cli(root, ["workstream", "review", "open", "031"], env);
ok("[MKT.HOOKS.624] known-bad: `review open` with no surface is refused, naming `--surface`", bare.code !== 0 && bare.out.includes("--surface"), bare.out);
const noWindow = cli(root, ["workstream", "review", "open", "031", "--surface", "x"], { CLAUDE_CODE_SESSION_ID: "" });
ok("[MKT.HOOKS.624] known-bad: a run with no window keeps no review and says so", noWindow.code !== 0 && noWindow.out.includes("this run has none"), noWindow.out);
const closed = cli(root, ["workstream", "review", "close", "031"], env);
ok("[MKT.HOOKS.624] `review close` closes it and says what follows", closed.code === 0 && closed.out.includes("desk review closed") && deskReviewOf(root, WINDOW) === null, closed.out);
ok("[MKT.HOOKS.624] closing one that is not open says so, and is no failure", cli(root, ["workstream", "review", "close", "031"], env).out.includes("no desk review was open"));

console.log(`\n${failed ? `${failed} of ${total} FAILED` : `all ${total} passed`}`);
process.exit(failed ? 1 : 0);
