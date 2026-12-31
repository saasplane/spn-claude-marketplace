// `checks/page-template.ts` — a source page read against its template while it is written: missing sections, runs under their
// minimum and thin sections, as SOFT advice that never blocks. One fitting page and one thin page for each family: a book seat, a
// record body of an items dataset, a workstream file.
const { checkPageTemplate } = await import("../../../../src/scripts/checks/page-template.ts");
const { pageSeat, pageTemplateFindings, measure, parseTemplate, checkAgainst } = await import("../../../../src/scripts/lib/page-template.ts");
const { mkdtempSync, mkdirSync, rmSync, writeFileSync } = await import("node:fs");
const { tmpdir } = await import("node:os");
const { join } = await import("node:path");

let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`);
};
const dir = mkdtempSync(join(tmpdir(), "page-template-"));
process.on("exit", () => rmSync(dir, { recursive: true, force: true }));
const put = (rel, text) => { const path = join(dir, rel); mkdirSync(join(path, ".."), { recursive: true }); writeFileSync(path, text); return path; };
const write = (file_path, content) => ({ tool_name: "Write", cwd: dir, tool_input: { file_path, content } });
const said = (path, text) => pageTemplateFindings(path, text).map(([, message]) => message);
const verdictOf = (verdict) => (verdict?.deny ? "deny" : verdict?.note ? "note" : "silent");

console.log("=== a line kept from the sample of the page's kind (RULE.DEVEX.WORKSPACE.837)");
{
  const article = put("data/datasets/x-help/records/help-article/1/body.md", "");
  ok("a help article that keeps a line of its sample is told so, as SOFT advice", pageTemplateFindings(article, "When a workshop is full, you can ask for the next free seat, and the person who has waited longest is asked first. Waiting costs nothing: you pay only if you take a seat.\n")
    .some(([severity, message]) => severity === "SOFT" && message.includes("keeps a line of artifacts/help/article-sample.md")));
  ok("a help article in its own words is told nothing of the sample", !said(article, "Open the order and choose **Return**. You have thirty days from the day it arrived.\n").some((m) => m.includes("sample")));
}

console.log("=== family: a book seat (CONCEPT.md, a behaviors file)");
const concept = (extra = "") => `## Overview

What it is and owns.
Read the Purpose pages.

## Why

The gap, in words.
Read the scope.

## Vision

What is true once closed.
Read holds.

## Who

Who consumes it.
Read People.

## What

- does one thing
- owns one thing
- refuses one thing

## How

How it works.
Read the constructs.

## Goals

The measure.
Read goals.

## Domains

| Domain | What | Where |
| --- | --- | --- |
| a | one line | link |

## Start here

Read the first page.
${extra}`;
const conceptPath = put("CONCEPT.md", "");
ok("a CONCEPT.md that holds every section at its depth has no finding", said(conceptPath, concept()).length === 0, said(conceptPath, concept()).join("\n"));
const thinConcept = concept().replace(/## Domains[\s\S]*?## Start here/, "## Domains\n\nSeveral.\n\n## Start here").replace(/## Goals[\s\S]*?## Domains/, "## Domains");
const thinFound = said(conceptPath, thinConcept);
ok("a CONCEPT.md with no Goals is told so", thinFound.some((m) => m.includes('no "Goals" section')), thinFound.join("\n"));
ok("a CONCEPT.md whose Domains is one line is told it is thin", thinFound.some((m) => m.includes('"Domains"') && m.includes("holds 1 line(s)")), thinFound.join("\n"));
const behaviours = put("docs/03-behaviors/01-x/promises.md", "");
ok("a behaviors file with its table has no finding", said(behaviours, "## Overview\n\nThe construct makes these promises.\n\n## Promises\n\n| Id | Who |\n| --- | --- |\n| A.01 | a |\n").length === 0);
ok("a behaviors file with no table is told it wants one", said(behaviours, "## Overview\n\nThe construct makes these promises.\n\n## Promises\n\nNone yet.\n").some((m) => m.includes("expects a table")));

console.log("\n=== family: a record body of an items dataset");
const guidePath = put("data/datasets/guides/records/guide-task/a-guide/body.md", "");
const head = "# A guide\n\n";
const fitGuide = head + "`For: Dev`\n\nIntro.\n\n## Overview\n\nBy the end you have it.\n\n## Before you start\n\n- a thing\n\n## Stage — it is done\n\n### Step one — do it\n\nRun `x`.\n\n## Where to go next\n\n- [next](/a)\n";
ok("a guide holding its overview, before-you-start, a stage with a step and where to go next has no finding", said(guidePath, fitGuide).length === 0, said(guidePath, fitGuide).join("\n"));
const lacking = head + "`For: Dev`\n\n## Overview\n\nBy the end you have it.\n\n## Where to go next\n\n- [next](/a)\n";
const lackFound = said(guidePath, lacking);
ok("a guide with no stage lacks its run, and is told how many", lackFound.some((m) => m.includes("holds 0 section(s)")), lackFound.join("\n"));
ok("a guide with no Before you start is told so", lackFound.some((m) => m.includes('no "Before you start"')), lackFound.join("\n"));
ok("the body of a record type that is no written page is not read", said(put("data/sites/guides/records/site-page/home/body.md", ""), "# Home\n").length === 0);
ok("a record body is a seat, and a Markdown file under data/ that is no record body is not", pageSeat(guidePath) !== null && pageSeat(join(dir, "data/datasets/guides/records/guide-task/a-guide/notes.md")) === null);

console.log("\n=== family: a workstream file");
const plan = put("workstreams/001-x/notes/N001/plan.md", "");
ok("a plan with its traps as a list has no finding", said(plan, "# N001 — plan\n\n## Traps — read before any row\n\n- **A trap.** What to do instead.\n").length === 0);
ok("a plan whose traps are only a lead line is told it wants a list", said(plan, "# N001 — plan\n\n## Traps — read before any row\n\nBe careful.\n").some((m) => m.includes("expects a list")));
const handover = put("workstreams/001-x/notes/N001/handover.md", "");
const nine = ["continue", "model", "read first", "pins", "state", "live now", "done when", "do not touch", "open"].map((l) => `${l}: x`).join("\n");
ok("a handover with its nine labels in a fence has no finding", said(handover, "```text\n" + nine + "\n```\n").length === 0);
ok("a handover of three lines is thin", said(handover, "```text\ncontinue: x\nmodel: y\nopen: none\n```\n").some((m) => m.includes("holds 5 line(s)") || m.includes("line(s)")));

console.log("\n=== nested subsections, and a thin subsection");
const readme = put("docs/02-constructs/01-x/02-y/README.md", "");
const nested = "## Overview\n\nThe domain in a paragraph of three lines.\nIt holds chapters.\nRead on.\n\n## Standards\n\nThe group answers what a thing owes a person.\nIt holds two chapters.\n\n### A\n\nThe first chapter says one thing.\nIt says it in two lines.\n\n### B\n\nThe second chapter says another.\nIt says it in two lines.\n";
ok("a domain README whose group holds ### chapters of two lines has no finding", said(readme, nested).length === 0, said(readme, nested).join("\n"));
const thinSub = nested.replace("The second chapter says another.\nIt says it in two lines.", "One line.");
ok("a ### chapter of one line under a group is told it is thin", said(readme, thinSub).some((m) => m.includes('"B"') && m.includes("line(s)")), said(readme, thinSub).join("\n"));
const cardsConcept = "```cards\nA | one | docs/a.md\n```";
const fm = measure(cardsConcept.split("\n"));
ok("a fenced cards block is counted as a cards block and as code", fm.kinds.has("cards") && fm.kinds.has("code"), JSON.stringify([...fm.kinds]));

console.log("\n=== family: a report page of the workspace is a data page, with no template");
const reportPath = put("docs/05-reports/03-repos/x/coverage.md", "");
const reportHead = '<!-- spn:page\n{ "mtype": "REPORT", "reportType": "COVERAGE", "repo": "x", "title": "Coverage", "name": "Coverage report" }\n-->\n\n# Coverage: x\n\n';
const fitReport = reportHead + "## Summary\n\nA verdict.\n\n### Top gaps\n\n1. one\n\n## Findings\n\n### Repository\n\n| Name | Written |\n| --- | --- |\n| x | 1 |\n\n## Measured\n\n### Scope\n\nRead.\n\n### Measure again\n\nRun it.\n\n### Not looked at\n\n- y\n\n## Recommendations\n\n### Agent closes\n\nNone.\n\n### Closes and flags\n\nNone.\n\n### Needs you\n\nNone.\n";
ok("a report with its five parts has no finding", said(reportPath, fitReport).length === 0, said(reportPath, fitReport).join("\n"));
// A report is a data page of the Insights site: drawn from records, with no Markdown and no template to check (RULE.DEVEX.WORKSPACE.719, .720).
ok("a report page has no template, so a report with no Recommendations is told nothing", said(reportPath, fitReport.replace(/## Recommendations[\s\S]*$/, "")).length === 0);

console.log("\n=== variants: a template's sections, then the set its head's field picks");
const sec = (heading) => ({ heading, required: true });
const variantTemplate = parseTemplate("x-template.md", "<!-- spn:plugin " + JSON.stringify({ type: "TEMPLATE", restates: {}, template: { kinds: ["X"], head: "DASHBOARD", sections: [sec("Summary")], variants: { by: "dashboardType", sets: { ORG: [sec("Teams")], REPO: [sec("Packages")], "": [sec("Notes")] } } }, page: null }) + " -->");
const dash = (type, body) => `<!-- spn:page\n{ "mtype": "DASHBOARD"${type ? `, "dashboardType": "${type}"` : ""} }\n-->\n\n# D\n\n${body}`;
const vfound = (type, body) => checkAgainst("d.md", dash(type, body), variantTemplate);
ok("a dashboard of type ORG holding Summary and Teams has no finding", vfound("ORG", "## Summary\n\nx\n\n## Teams\n\nx\n").length === 0, vfound("ORG", "## Summary\n\nx\n\n## Teams\n\nx\n").join("\n"));
ok("a dashboard of type ORG without Teams is told so, and is not asked for Packages", (() => { const f = vfound("ORG", "## Summary\n\nx\n"); return f.some((m) => m.includes('no "Teams"')) && !f.some((m) => m.includes("Packages")); })());
const unknown = vfound("MOON", "## Summary\n\nx\n");
ok("an unknown type is a finding that names the known values", unknown.some((m) => m.includes("MOON") && m.includes("ORG, REPO") && !m.includes(", ,")), unknown.join("\n"));
ok("a dashboard with no type takes the empty set", vfound("", "## Summary\n\nx\n\n## Notes\n\nx\n").length === 0, vfound("", "## Summary\n\nx\n\n## Notes\n\nx\n").join("\n"));
ok("a template with no variants behaves as before", checkAgainst("d.md", "# D\n\n## Summary\n\nx\n", parseTemplate("y-template.md", "<!-- spn:plugin " + JSON.stringify({ type: "TEMPLATE", restates: {}, template: { kinds: ["Y"], sections: [sec("Summary")] }, page: null }) + " -->")).length === 0);

console.log("\n=== the hook never blocks");
ok("[a thin concept] the verdict is a note and never a deny", verdictOf(checkPageTemplate(write(conceptPath, thinConcept))) === "note");
ok("[a fitting concept] the verdict is silent", verdictOf(checkPageTemplate(write(conceptPath, concept()))) === "silent");
ok("a file that is no source page is silent", verdictOf(checkPageTemplate(write(join(dir, "notes.md"), "# x\n"))) === "silent");
ok("a thin Write names the command that starts a page", (checkPageTemplate(write(conceptPath, thinConcept))?.note ?? "").includes("data record add"));

console.log("\n=== the measure");
const m = measure(["a line", "", "| a | b |", "| --- | --- |", "| 1 | 2 |", "", "- one", "- two"]);
ok("a table's rows and a list's items are counted, the table's rule is not", m.items === 3 && m.kinds.has("table") && m.kinds.has("list"), JSON.stringify([m.items, [...m.kinds]]));

console.log(`\n${total - failed}/${total} passed`);
process.exit(failed ? 1 : 0);
