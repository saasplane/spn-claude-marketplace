// `lib/workstream-value.ts` through `workstream-state` and the close gate: a workstream says what it is for (RULE.DEVEX.WORKSPACE.623), and the close gate
// refuses a workstream with no stream, a BUILD with no product or bet, and a retag after DECIDED with no note (RULE.DEVEX.WORKSPACE.624).
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { cli, dataWorkspace } from "../../../helpers/workstream-fixture.mjs";

const { checkWorkstream, closeValueRefusals } = await import("../../../../src/scripts/checks/workstream-state.ts");

let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`);
};
const valueOf = (ws) => checkWorkstream(ws).filter((one) => one.check === "value");
const said = (list) => list.map((one) => (typeof one === "string" ? one : one.message)).join(" | ");
const SET = ["workstream", "value", "set", "031"];

console.log("=== RULE.DEVEX.WORKSPACE.623 — a workstream carries a value file, written only by the command");
{
  const { root, ws } = await dataWorkspace("value-623");
  ok("[RULE.DEVEX.WORKSPACE.623] passed: the fixture's value file, written by the command, has no finding", valueOf(ws).length === 0, said(valueOf(ws)));
  const file = join(ws, "value.json");
  const kept = readFileSync(file, "utf8");
  rmSync(file);
  ok("[RULE.DEVEX.WORKSPACE.623] refused: a workstream with no value.json", /has no `value\.json`/.test(said(valueOf(ws))), said(valueOf(ws)));
  writeFileSync(file, kept.replace('"RUN"', '"restructure"'));
  ok("[RULE.DEVEX.WORKSPACE.623] refused: a value file that names no stream of the three", /names no stream/.test(said(valueOf(ws))), said(valueOf(ws)));
  writeFileSync(file, kept.replace('"why": "the probe"', '"why": ""'));
  ok("[RULE.DEVEX.WORKSPACE.623] refused: a value file with no one line of why", /no one line of `why`/.test(said(valueOf(ws))), said(valueOf(ws)));
  writeFileSync(file, kept.replace('"the probe"', '"changed by hand"'));
  ok("[RULE.DEVEX.WORKSPACE.623] refused: a value file edited by hand instead of by `workstream value set`", /edited by hand/.test(said(valueOf(ws))), said(valueOf(ws)));
  const set = cli(root, [...SET, "--stream", "BUILD", "--product", "platform,support", "--bet", "platform/activation", "--why", "lets a partner read activation"]);
  ok("[RULE.DEVEX.WORKSPACE.623] passed: `workstream value set` writes the file again, and the check reads it as the command's", set.code === 0 && valueOf(ws).length === 0, `${set.out} ${said(valueOf(ws))}`);
  const written = JSON.parse(readFileSync(file, "utf8"));
  ok("the file holds the stream, products, bets and why the command was given", written.stream === "BUILD" && written.products.join() === "platform,support" && written.bets.join() === "platform/activation" && written.why === "lets a partner read activation", JSON.stringify(written));
  const bad = cli(root, [...SET, "--stream", "restructure", "--product", "none", "--bet", "none", "--why", "x"]);
  ok("the command takes a stream from BUILD, RUN or LEVERAGE and no other", bad.code !== 0 && /BUILD · RUN · LEVERAGE/.test(bad.out), bad.out);
  const bare = cli(root, [...SET, "--stream", "RUN"]);
  ok("the command refuses a call that leaves out a list or the why", bare.code !== 0 && /needs/.test(bare.out), bare.out);
}

console.log("\n=== RULE.DEVEX.WORKSPACE.624 — the close gate refuses no stream, a BUILD with no product or bet, and a retag after DECIDED with no note");
{
  const { root, ws } = await dataWorkspace("value-624");
  ok("[RULE.DEVEX.WORKSPACE.624] passed: a RUN workstream with a stream may close", closeValueRefusals(ws).length === 0, said(closeValueRefusals(ws)));
  cli(root, [...SET, "--stream", "BUILD", "--product", "platform", "--bet", "none", "--why", "the probe"]);
  ok("[RULE.DEVEX.WORKSPACE.624] refused: a BUILD workstream that names a product and no bet", /BUILD and names no product or no bet/.test(said(closeValueRefusals(ws))), said(closeValueRefusals(ws)));
  cli(root, [...SET, "--stream", "BUILD", "--product", "none", "--bet", "platform/activation", "--why", "the probe"]);
  ok("[RULE.DEVEX.WORKSPACE.624] refused: a BUILD workstream that names a bet and no product", /BUILD and names no product or no bet/.test(said(closeValueRefusals(ws))));
  cli(root, [...SET, "--stream", "BUILD", "--product", "platform", "--bet", "platform/activation", "--why", "the probe"]);
  ok("[RULE.DEVEX.WORKSPACE.624] passed: a BUILD workstream with a product and a bet", closeValueRefusals(ws).length === 0, said(closeValueRefusals(ws)));
  rmSync(join(ws, "value.json"));
  ok("[RULE.DEVEX.WORKSPACE.624] refused: a workstream with no stream", /carries no stream/.test(said(closeValueRefusals(ws))), said(closeValueRefusals(ws)));
  cli(root, [...SET, "--stream", "LEVERAGE", "--product", "none", "--bet", "none", "--why", "the probe"]);

  // The fixture's N001 is DECIDED, so a retag of it carries the developer's words.
  const bare = cli(root, ["workstream", "arc", "edit", "031/N001", "--stream", "RUN", "--reason", "the run of it"]);
  ok("[RULE.DEVEX.WORKSPACE.624] refused: a retag of a decided arc with no note in the developer's words", bare.code !== 0 && /developer's words/.test(bare.out), bare.out);
  const said1 = cli(root, ["workstream", "arc", "edit", "031/N001", "--stream", "RUN", "--reason", "the run of it", "--note", "yes, tag it as run"]);
  ok("[RULE.DEVEX.WORKSPACE.624] passed: the same retag with a note writes the override and its log line", said1.code === 0 && closeValueRefusals(ws).length === 0 && valueOf(ws).length === 0, `${said1.out} ${said(closeValueRefusals(ws))} ${said(valueOf(ws))}`);
  const arcLog = readFileSync(join(ws, "arcs", "N001", "log.jsonl"), "utf8");
  ok("the retag is logged on the arc, so it can be read back", /"kind":"retag"/.test(arcLog) && /yes, tag it as run/.test(arcLog), arcLog);
  const noted = JSON.parse(readFileSync(join(ws, "value.json"), "utf8"));
  noted.arcs.N001 = { stream: "BUILD", reason: "by hand" };
  writeFileSync(join(ws, "value.json"), JSON.stringify(noted));
  ok("[RULE.DEVEX.WORKSPACE.624] refused: an arc's stream with no retag on its log", /tagged BUILD with no retag/.test(said(closeValueRefusals(ws))), said(closeValueRefusals(ws)));
  const line = JSON.stringify({ at: "t", kind: "retag", row: null, note: null, from: "LEVERAGE", to: "BUILD", reason: "by hand", afterDecided: true });
  writeFileSync(join(ws, "arcs", "N001", "log.jsonl"), `${arcLog.split("\n").filter((one) => !one.includes('"retag"')).join("\n")}\n${line}\n`);
  ok("[RULE.DEVEX.WORKSPACE.624] refused: a retag logged after DECIDED with no note", /retagged after DECIDED with no note/.test(said(closeValueRefusals(ws))), said(closeValueRefusals(ws)));
}

console.log(`\n${failed ? `${failed} of ${total} FAILED` : `all ${total} passed`}`);
process.exit(failed ? 1 : 0);
