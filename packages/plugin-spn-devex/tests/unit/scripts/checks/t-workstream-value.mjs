// `lib/workstream-value.ts` through `workstream-state` and the close gate: a workstream says what it is for (RULE.DEVEX.WORKSPACE.623) by the KPIs it expects to move, or why
// it moves none, and the close gate refuses no KPI and no `noKpi`, a code the catalogue lacks, an arc KPI the workstream lacks, and a KPI change after DECIDED with no words (RULE.DEVEX.WORKSPACE.624).
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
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
const HOW = (code, extra = []) => ["--how", `${code}=A reader sees ${code} so it moves`, ...extra];
const BOTH = [...HOW("KPI.ACTIVATION"), ...HOW("KPI.CHURN")];
const catalogue = (root, metrics) => {
  mkdirSync(join(root, "spn-ws", "data", "company"), { recursive: true });
  writeFileSync(join(root, "spn-ws", "sprepo.json"), JSON.stringify({ type: "WORKSPACE" }));
  writeFileSync(join(root, "spn-ws", "data", "company", "catalogue.data.json"), JSON.stringify({ metrics }));
};
const METRICS = [{ field: { code: "KPI.ACTIVATION" } }, { field: { code: "KPI.CHURN" } }, { field: { code: "KPI.OLD" }, retired: true }];

console.log("=== RULE.DEVEX.WORKSPACE.623 — a workstream carries a value file, written only by the command");
{
  const { root, ws } = await dataWorkspace("value-623");
  catalogue(root, METRICS);
  ok("[RULE.DEVEX.WORKSPACE.623] passed: the fixture's value file, written by the command, has no finding", valueOf(ws).length === 0, said(valueOf(ws)));
  const file = join(ws, "value.json");
  const kept = readFileSync(file, "utf8");
  rmSync(file);
  ok("[RULE.DEVEX.WORKSPACE.623] refused: a workstream with no value.json", /has no `value\.json`/.test(said(valueOf(ws))), said(valueOf(ws)));
  writeFileSync(file, kept.replace('"noKpi": "the probe"', '"noKpi": null'));
  ok("[RULE.DEVEX.WORKSPACE.623] refused: a value file that names no KPI and has no noKpi", /names no KPI and has no `noKpi`/.test(said(valueOf(ws))), said(valueOf(ws)));
  writeFileSync(file, kept.replace('"why": "the probe"', '"why": ""'));
  ok("[RULE.DEVEX.WORKSPACE.623] refused: a value file with no one line of why", /no one line of `why`/.test(said(valueOf(ws))), said(valueOf(ws)));
  writeFileSync(file, kept.replace('"why": "the probe"', '"why": "changed by hand"'));
  ok("[RULE.DEVEX.WORKSPACE.623] refused: a value file edited by hand instead of by `workstream value set`", /edited by hand/.test(said(valueOf(ws))), said(valueOf(ws)));
  const set = cli(root, [...SET, "--kpis", "KPI.ACTIVATION,KPI.CHURN", ...BOTH, "--expected", "KPI.CHURN=-2", "--basis", "KPI.CHURN=last quarter's churn", "--why", "lets a partner read activation", "--words", "yes, those two"]);
  ok("[RULE.DEVEX.WORKSPACE.623] passed: `workstream value set` writes the file again, and the check reads it as the command's", set.code === 0 && valueOf(ws).length === 0, `${set.out} ${said(valueOf(ws))}`);
  const written = JSON.parse(readFileSync(file, "utf8"));
  ok("the file holds the KPIs and why the command was given, and no stream, products or bets", written.kpis.map((line) => line.kpi).join() === "KPI.ACTIVATION,KPI.CHURN" && /^A reader sees KPI.ACTIVATION/.test(written.kpis[0].how) && written.kpis[1].expected === -2 && written.kpis[1].basis === "last quarter's churn" && !("expected" in written.kpis[0]) && written.noKpi === null && written.why === "lets a partner read activation" && !("stream" in written) && !("products" in written) && !("bets" in written), JSON.stringify(written));
  const noHow = cli(root, [...SET, "--kpis", "KPI.CHURN", "--why", "x"]);
  ok("refused: a KPI with no how", noHow.code !== 0 && /no `how`/.test(noHow.out), noHow.out);
  const noBasis = cli(root, [...SET, "--kpis", "KPI.CHURN", ...HOW("KPI.CHURN", ["--expected", "KPI.CHURN=3"]), "--why", "x"]);
  ok("refused: an estimate with no basis", noBasis.code !== 0 && /no `basis`/.test(noBasis.out), noBasis.out);
  const textBasis = cli(root, [...SET, "--kpis", "KPI.CHURN", ...HOW("KPI.CHURN", ["--expected-text", "KPI.CHURN=a little lower", "--basis", "KPI.CHURN=the research brief"]), "--why", "x", "--words", "yes"]);
  const textWritten = JSON.parse(readFileSync(join(ws, "value.json"), "utf8"));
  ok("passed: expectedText with a basis is written", textBasis.code === 0 && textWritten.kpis[0].expectedText === "a little lower" && textWritten.kpis[0].basis === "the research brief", `${textBasis.out} ${JSON.stringify(textWritten)}`);
  const strayHow = cli(root, [...SET, "--kpis", "KPI.CHURN", ...HOW("KPI.CHURN"), ...HOW("KPI.ACTIVATION"), "--why", "x"]);
  ok("refused: a how for a KPI not in --kpis", strayHow.code !== 0 && /not named in `--kpis`/.test(strayHow.out), strayHow.out);
  const typo = cli(root, [...SET, "--kpis", "KPI.CHRN", ...HOW("KPI.CHRN"), "--why", "x"]);
  ok("[RULE.DEVEX.WORKSPACE.623] refused: an unknown code, by name, with the nearest code", typo.code !== 0 && typo.out.includes("KPI.CHRN") && typo.out.includes("nearest is `KPI.CHURN`"), typo.out);
  const old = cli(root, [...SET, "--kpis", "KPI.OLD", ...HOW("KPI.OLD"), "--why", "x"]);
  ok("[RULE.DEVEX.WORKSPACE.623] refused: a retired code, by name", old.code !== 0 && old.out.includes("KPI.OLD") && old.out.includes("retired"), old.out);
  const bare = cli(root, [...SET, "--why", "x"]);
  ok("[RULE.DEVEX.WORKSPACE.623] refused: neither `--kpis` nor `--no-kpi`", bare.code !== 0 && /--kpis/.test(bare.out), bare.out);
  const both = cli(root, [...SET, "--kpis", "KPI.CHURN", ...HOW("KPI.CHURN"), "--no-kpi", "none to move", "--why", "x"]);
  ok("[RULE.DEVEX.WORKSPACE.623] refused: both `--kpis` and `--no-kpi`", both.code !== 0 && /not both/.test(both.out), both.out);
  const stream = cli(root, [...SET, "--stream", "RUN", "--kpis", "KPI.CHURN", ...HOW("KPI.CHURN"), "--why", "x"]);
  ok("`--stream` is gone from the command", stream.code !== 0 && /does not take `--stream`/.test(stream.out), stream.out);
}

console.log("\n=== RULE.DEVEX.WORKSPACE.624 — the close gate and the arc's KPIs");
{
  const { root, ws } = await dataWorkspace("value-624");
  catalogue(root, METRICS);
  ok("[RULE.DEVEX.WORKSPACE.624] passed: a workstream with a noKpi may close", closeValueRefusals(ws).length === 0, said(closeValueRefusals(ws)));
  const file = join(ws, "value.json");
  const kept = readFileSync(file, "utf8");
  writeFileSync(file, kept.replace('"noKpi": "the probe"', '"noKpi": null'));
  ok("[RULE.DEVEX.WORKSPACE.624] refused: no KPI and no noKpi", /names no KPI and has no `noKpi`/.test(said(closeValueRefusals(ws))), said(closeValueRefusals(ws)));
  cli(root, [...SET, "--kpis", "KPI.ACTIVATION,KPI.CHURN", ...BOTH, "--why", "the probe", "--words", "yes, those two"]);
  ok("[RULE.DEVEX.WORKSPACE.624] passed: a workstream with catalogue KPIs", closeValueRefusals(ws).length === 0, said(closeValueRefusals(ws)));
  catalogue(root, [{ field: { code: "KPI.ACTIVATION" } }]);
  ok("[RULE.DEVEX.WORKSPACE.624] refused: a code the catalogue no longer has", /KPI\.CHURN/.test(said(closeValueRefusals(ws))) && /not in the catalogue/.test(said(closeValueRefusals(ws))), said(closeValueRefusals(ws)));
  catalogue(root, METRICS);

  // The fixture's N001 is DECIDED, so a change to its KPIs carries the developer's words.
  const bareArc = cli(root, ["workstream", "arc", "edit", "031/N001", "--kpis", "KPI.CHURN"]);
  ok("[RULE.DEVEX.WORKSPACE.624] refused: a KPI change on a decided arc with no words", bareArc.code !== 0 && /developer's words/.test(bareArc.out), bareArc.out);
  const spoken = cli(root, ["workstream", "arc", "edit", "031/N001", "--kpis", "KPI.CHURN", "--words", "yes, this one moves churn"]);
  ok("[RULE.DEVEX.WORKSPACE.624] passed: the same change with words writes the arc's KPIs and its log line", spoken.code === 0 && closeValueRefusals(ws).length === 0 && valueOf(ws).length === 0, `${spoken.out} ${said(closeValueRefusals(ws))} ${said(valueOf(ws))}`);
  const arcLog = readFileSync(join(ws, "arcs", "N001", "log.jsonl"), "utf8");
  ok("the change is logged on the arc, with the words", /"kind":"kpis"/.test(arcLog) && /yes, this one moves churn/.test(arcLog), arcLog);
  const outside = cli(root, ["workstream", "arc", "edit", "031/N001", "--kpis", "KPI.OLD2", "--words", "w"]);
  ok("[RULE.DEVEX.WORKSPACE.624] refused: an arc KPI that is not in the catalogue", outside.code !== 0 && outside.out.includes("KPI.OLD2"), outside.out);
  catalogue(root, [...METRICS, { field: { code: "KPI.USE" } }]);
  const notSubset = cli(root, ["workstream", "arc", "edit", "031/N001", "--kpis", "KPI.USE", "--words", "w"]);
  ok("[RULE.DEVEX.WORKSPACE.624] refused: an arc KPI outside the workstream's list without --add", notSubset.code !== 0 && /subset/.test(notSubset.out), notSubset.out);
  const added = cli(root, ["workstream", "arc", "edit", "031/N001", "--kpis", "KPI.USE", "--add", "--words", "yes, add use"]);
  ok("[RULE.DEVEX.WORKSPACE.624] refused: --add with no how for the added KPI", added.code !== 0 && /--how KPI\.USE/.test(added.out), added.out);
  const addedHow = cli(root, ["workstream", "arc", "edit", "031/N001", "--kpis", "KPI.USE", "--add", "--how", "KPI.USE=A reader uses it so use rises", "--words", "yes, add use"]);
  const after = JSON.parse(readFileSync(file, "utf8"));
  ok("[RULE.DEVEX.WORKSPACE.624] passed: --add puts the arc's KPI on the workstream too", addedHow.code === 0 && after.kpis.some((line) => line.kpi === "KPI.USE" && /^A reader uses it/.test(line.how)) && after.arcs.N001.kpis.join() === "KPI.USE", `${addedHow.out} ${JSON.stringify(after)}`);
  const hand = JSON.parse(readFileSync(file, "utf8"));
  hand.arcs.N001 = { kpis: ["KPI.ACTIVATION", "KPI.NOPE"] };
  writeFileSync(file, JSON.stringify(hand));
  ok("[RULE.DEVEX.WORKSPACE.624] refused: an arc KPI the workstream's list does not hold", /KPI\.NOPE, which the workstream does not/.test(said(closeValueRefusals(ws))), said(closeValueRefusals(ws)));
}

console.log(`\n${failed ? `${failed} of ${total} FAILED` : `all ${total} passed`}`);
process.exit(failed ? 1 : 0);
