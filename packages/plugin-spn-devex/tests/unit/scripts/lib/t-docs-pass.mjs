// The docs pass: every order that changes code owes one step for the docs that describe it, whichever areas it falls in, before its code review.
import { join } from "node:path";
import { LIB } from "../../../helpers/harness.mjs";

const { rowsOfFiles, domainTable, passTexts, DOCS_PASS, rowName, rowOfFile, docsFault, docsNamed, isDocsPass } = await import(join(LIB, "domain-table.ts"));
const { newOrder, withPasses, stepDone, stepDrop, isCodeReview } = await import(join(LIB, "order-records.ts"));

let failed = 0, total = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`);
};

const rows = domainTable();
const code = rows.filter((row) => row.kind !== "docs" && row.kind !== "artifact site page");
ok("[RULE.DEVEX.AGENT.258] every row of code owes the docs step, in the same words", code.length === 8 && code.every((row) => row.passes.includes(DOCS_PASS)), JSON.stringify(rows.map((row) => [row.kind, row.passes.includes(DOCS_PASS)])));

const backend = rowsOfFiles(["spn-x:apps/api-ts/src/modules/core/app/services/thing.service.ts"], rows);
const both = rowsOfFiles(["spn-x:apps/api-ts/src/modules/core/app/services/thing.service.ts", "spn-x:apps/web-www-ts/src/modules/home/entry/ui/pages/Home.tsx"], rows);
const base = { ...newOrder("1", "1", 1, { title: "t", repo: "spn-x" }), status: "RUNNING", runner: "ana" };
const first = withPasses(base, passTexts(backend, rows)).order;
const second = withPasses(first, passTexts(both, rows)).order;
const docs = second.steps.filter(isDocsPass);
ok("[RULE.DEVEX.AGENT.258] the step is added once for an order, not once for a row, also when a later entry brings a row", docs.length === 1 && both.length === 2, JSON.stringify(second.steps.map((one) => one.text)));
ok("[RULE.DEVEX.AGENT.258] it stands before the code review, so the reader reads the docs with the code", second.steps.findIndex(isDocsPass) < second.steps.findIndex(isCodeReview));

const at = second.steps.findIndex(isDocsPass) + 1;
const said = { by: "ana", at: "2026-12-31T00:00:00Z" };
const done = (proof) => stepDone(second, at, { ...said, proof });
ok("[RULE.DEVEX.AGENT.258] a bare `done` is refused", done("done").fault?.includes("names the docs files"), done("done").fault);
ok("[RULE.DEVEX.AGENT.258] `none` with no reason is refused", done("none").fault !== undefined);
ok("[RULE.DEVEX.AGENT.258] `none` with its reason stands", !("fault" in done("none: a private helper, no page describes it")));
ok("[RULE.DEVEX.AGENT.258] a proof that names the files stands", !("fault" in done("brought up to date: docs/things.md")));
ok("[RULE.DEVEX.AGENT.258] the files a proof names are read from it, the repository's own prefix taken off", docsNamed("docs/a.md, spn-x:docs/b.md and README.md.", "spn-x").join() === "docs/a.md,docs/b.md,README.md");
ok("[RULE.DEVEX.AGENT.258] `none` names no file", docsNamed("none: see docs/a.md, which already says it", "spn-x").length === 0);
ok("[RULE.DEVEX.AGENT.258] a named file the branch did not change is the fault", docsFault(["docs/a.md"], ["src/x.ts"])?.includes("docs/a.md") && docsFault(["docs/a.md"], ["docs/a.md"]) === null);
ok("[RULE.DEVEX.AGENT.258] the step is dropped only with a reason", stepDrop(second, at, "", "ana", said.at).fault?.includes("reason") && !("fault" in stepDrop(second, at, "no page describes it", "ana", said.at)));

ok("[RULE.DEVEX.AGENT.257] a row is named by its domain, subdomain and kind", rowName(rows[0]) === "Support · Surface · website page" && rowName(rows.at(-1)) === "DevEx · docs", rows.map(rowName).join("; "));
ok("[RULE.DEVEX.AGENT.257] a file no row holds is null, so no pass is owed for it", rowOfFile("spn-x:scripts/x.sh", rows) === null);

for (const [file, row] of [["m:packages/plugin-spn-devex/src/scripts/lib/a.ts", "DevEx · agent code"], ["m:packages/plugin-spn-devex/src/refs/devex/a.md", "DevEx · agent code"], ["s:packages/support-server-ts/src/cache/a.ts", "Support · Apps · service"], ["i:blueprints/spinfrapkg.json", "Support · Infra · estate"]]) {
  const found = rowOfFile(file);
  ok(`[RULE.DEVEX.AGENT.258] green: ${file.split(":")[1]} falls in ${row}, and owes the docs step`, found !== null && rowName(found) === row && found.passes.includes(DOCS_PASS));
}
console.log(`\n${failed ? `${failed} failed` : `${total} passed`}`);
process.exit(failed ? 1 : 0);
