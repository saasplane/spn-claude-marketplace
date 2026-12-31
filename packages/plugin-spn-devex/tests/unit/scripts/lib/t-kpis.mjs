// `lib/kpis.ts` — the workspace's KPI catalogue, read from the `WORKSPACE_KPI` records of its dataset through Support's file provider (RULE.DEVEX.WORKSPACE.623):
// one record for each code, an organization's and a product's, a retired code is no code, no package or no dataset gives null, and a typo is given the nearest live code.
//
// Each case is tagged with its behaviour row — MKT.SCRIPTS.750 (the catalogue read) or MKT.SCRIPTS.751 (the value file's KPI check) — and keeps the rule
// the sibling suites (t-workstream-value, t-lifecycle) and the reader's own header name: RULE.DEVEX.WORKSPACE.623.
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { writeCatalogue } from "../../../helpers/workstream-fixture.mjs";

const { kpiCatalogue, kpiCatalogueFault, codeFaults, nearestCode, datasetDefining } = await import("../../../../src/scripts/lib/kpis.ts");

let n = 0, failed = 0;
const check = (label, ok, detail = "") => { n += 1; if (!ok) failed += 1; console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${ok || !detail ? "" : `\n        ${detail}`}`); };
const fresh = () => mkdtempSync(join(tmpdir(), "spn-devex-kpis-"));
const shown = (catalogue) => JSON.stringify(catalogue && [...catalogue]);

console.log("=== RULE.DEVEX.WORKSPACE.623 — the codes the dataset holds");
{
  const root = fresh();
  writeCatalogue(root, [{ code: "KPI.ACTIVATION" }, { code: "KPI.CHURN", product: true }, { code: "KPI.OLD", retired: true }, { code: "KPI.SHELVED", product: true, retired: true }]);
  const catalogue = kpiCatalogue(root);
  check("[MKT.SCRIPTS.750] [RULE.DEVEX.WORKSPACE.623] passed: an organization's and a product's KPI are read alike, each by its record's id",
    catalogue?.get("KPI.ACTIVATION")?.retired === false && catalogue?.get("KPI.CHURN")?.retired === false, shown(catalogue));
  check("[MKT.SCRIPTS.751] [RULE.DEVEX.WORKSPACE.623] refused: a retired record is not a code", catalogue?.get("KPI.OLD")?.retired === true && catalogue?.get("KPI.SHELVED")?.retired === true
    && codeFaults(["KPI.OLD", "KPI.SHELVED"], catalogue).every((line) => line.includes("is retired")) && codeFaults(["KPI.ACTIVATION", "KPI.CHURN"], catalogue).length === 0, shown(catalogue));
  check("[MKT.SCRIPTS.751] [RULE.DEVEX.WORKSPACE.623] passed: a code the catalogue never held is not in it", !catalogue?.has("KPI.NEVER") && codeFaults(["KPI.NEVER"], catalogue)[0]?.includes("is not in the catalogue"));
  check("[MKT.SCRIPTS.750] [RULE.DEVEX.WORKSPACE.623] passed: a second read of the same dataset is the same catalogue", kpiCatalogue(root) === catalogue);
}

console.log("\n=== RULE.DEVEX.WORKSPACE.623 — no package or no dataset gives null");
{
  const none = fresh();
  check("[MKT.SCRIPTS.750] [RULE.DEVEX.WORKSPACE.623] refused: a folder with no workspace repository has no catalogue, and the reason says so", kpiCatalogue(none) === null && /says `WORKSPACE`/.test(kpiCatalogueFault(none)));
  const bare = fresh();
  mkdirSync(join(bare, "spn-ws"), { recursive: true });
  writeFileSync(join(bare, "spn-ws", "spn.devex.repo.json"), JSON.stringify({ type: "WORKSPACE" }));
  check("[MKT.SCRIPTS.750] [RULE.DEVEX.WORKSPACE.623] refused: a workspace repository with no dataset has no catalogue", kpiCatalogue(bare) === null);
  const folder = fresh();
  mkdirSync(join(folder, "spn-ws", "data", "fixture-workspace"), { recursive: true });
  writeFileSync(join(folder, "spn-ws", "spn.devex.repo.json"), JSON.stringify({ type: "WORKSPACE" }));
  check("[MKT.SCRIPTS.750] [RULE.DEVEX.WORKSPACE.623] refused: a dataset folder with no `dataset.json` is no dataset", kpiCatalogue(folder) === null);
  const noPackage = fresh();
  writeCatalogue(noPackage, [{ code: "KPI.ACTIVATION" }]);
  const path = process.env.PATH;
  process.env.PATH = "";
  try { check("[RULE.DEVEX.WORKSPACE.623] refused: a dataset with no provider package installed (none beside it, none under `spnutils`) has no catalogue", kpiCatalogue(noPackage) === null); }
  finally { process.env.PATH = path; }
}

console.log("\n=== RULE.DEVEX.WORKSPACE.623 — a typo is given the nearest live code");
{
  const root = fresh();
  writeCatalogue(root, [{ code: "KPI.ACTIVATION" }, { code: "KPI.CHURN", product: true }, { code: "KPI.ACTIVATOR", retired: true }]);
  const catalogue = kpiCatalogue(root);
  check("[MKT.SCRIPTS.751] [RULE.DEVEX.WORKSPACE.623] passed: a typo names the nearest code", codeFaults(["KPI.ACTIVATON"], catalogue).join() === "the KPI `KPI.ACTIVATON` is not in the catalogue; the nearest is `KPI.ACTIVATION`", codeFaults(["KPI.ACTIVATON"], catalogue).join());
  check("[MKT.SCRIPTS.751] [RULE.DEVEX.WORKSPACE.623] passed: the case of the word does not move the nearest", nearestCode("kpi.churm", catalogue) === "KPI.CHURN");
  check("[MKT.SCRIPTS.751] [RULE.DEVEX.WORKSPACE.623] refused: a retired code is never offered as the nearest, though it is the closest", nearestCode("KPI.ACTIVATOR", catalogue) === "KPI.ACTIVATION");
  check("[MKT.SCRIPTS.751] [RULE.DEVEX.WORKSPACE.623] refused: a retired code says it is retired, and names the nearest live one", codeFaults(["KPI.ACTIVATOR"], catalogue).join() === "the KPI `KPI.ACTIVATOR` is retired; the nearest is `KPI.ACTIVATION`", codeFaults(["KPI.ACTIVATOR"], catalogue).join());
}

console.log("\n=== a dataset is found by the record type it defines, its code by level (data-renames-1228)");
{
  const root = fresh();
  const dataset = (code, types) => {
    mkdirSync(join(root, code), { recursive: true });
    writeFileSync(join(root, code, "dataset.json"), JSON.stringify({ code }));
    writeFileSync(join(root, code, "definitions.json"), JSON.stringify(types.map((one) => ({ code: one }))));
  };
  dataset("spn-company", ["ORGANIZATION"]);
  dataset("spn-metrics", ["INSIGHTS_REPORT_RUN"]);
  dataset("spn-org", ["WORKSPACE_KPI", "WORKSPACE_REPO"]);
  check("[MKT.SCRIPTS.750] passed: the workspace dataset is the one that defines WORKSPACE_KPI, whatever its code ends with", datasetDefining(root, "WORKSPACE_KPI", "-workspace") === "spn-org");
  check("[MKT.SCRIPTS.750] passed: the insights dataset is the one that defines INSIGHTS_REPORT_RUN", datasetDefining(root, "INSIGHTS_REPORT_RUN", "-insights") === "spn-metrics");
  const old = fresh();
  mkdirSync(join(old, "acme-workspace", "records"), { recursive: true });
  check("[MKT.SCRIPTS.750] passed: where none defines it, a folder named before codes by level is found by its suffix", datasetDefining(old, "WORKSPACE_KPI", "-workspace") === "acme-workspace");
  check("[MKT.SCRIPTS.750] refused: no folder defines it or carries the suffix", datasetDefining(root, "WORKSTREAMS_PART", "-workstreams") === null);
}

console.log(failed ? `\n  ${failed} FAILED` : `\n  all ${n} passed`);
process.exit(failed ? 1 : 0);
