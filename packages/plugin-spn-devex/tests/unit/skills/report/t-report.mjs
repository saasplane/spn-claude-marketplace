// `skills/report/SKILL.md` — the report skill restates the book's § Reports and templates and the
// construct *The Report* for the agent (N122 step 5.1): per report type the command to run, the
// tables with their columns, how Records are grouped, who decides, the plain words, and that the
// report fixes nothing and is never published unless the developer asks.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PLUGIN } from "../../../helpers/harness.mjs";

const SKILL = readFileSync(join(PLUGIN, "src", "skills", "report", "SKILL.md"), "utf8");

let total = 0, failed = 0;
const check = (label, ok) => {
  total += 1;
  if (!ok) failed += 1;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}`);
};
const section = (heading) => {
  const at = SKILL.indexOf(`\n### ${heading}`);
  if (at < 0) return "";
  const next = SKILL.slice(at + 5).search(/\n#{2,3} /);
  return next < 0 ? SKILL.slice(at) : SKILL.slice(at, at + 5 + next);
};

console.log("=== 5.1 — the shared frame");
const order = ["Summary", "Findings", "Records", "Measured", "Recommendations"].map((name) => SKILL.indexOf(`| **${name}** |`));
check("5.1: the five sections are listed in the book's order", order.every((at, i) => at > 0 && (i === 0 || at > order[i - 1])));
check("5.1: the header's second line is Repo · Commit · Generated", SKILL.includes("Repo: <folder name> | Commit: <short hash> | Generated: <time>"));
check("5.1: a report is a data page, so the agent writes its records and never the page, and the Insights site draws it from the insights dataset",
  /the insights dataset/.test(SKILL) && /RULE\.DEVEX\.WORKSPACE\.719/.test(SKILL) && /RULE\.DEVEX\.WORKSPACE\.720/.test(SKILL) && /never the page/.test(SKILL)
  && SKILL.includes("spnutils data validate") && !/artifacts gen|artifacts check/.test(SKILL) && !SKILL.includes("docs/05-reports/03-repos/<repo>/<type>.md"));
check("5.1: the outline is one set of HEADING blocks", ["## Summary", "## Findings", "## Records", "## Measured", "## Recommendations"].every((heading) => SKILL.includes(`\`${heading}\``)));
check("5.1: no status and no comparison with an earlier report", /No status, and no comparison with an earlier report\*\* \(`RULE\.DEVEX\.WORKSPACE\.192` · MUST/.test(SKILL));
check("5.1: Measured shows Scope, Measure again and Not looked at, and folds Method",
  /\*\*Scope\*\*/.test(SKILL) && /\*\*Measure again\*\*/.test(SKILL) && /\*\*Not looked at\*\*/.test(SKILL) && /folded under \*How each number was produced\*/.test(SKILL));
check("5.1: the old section names are gone", !/What was measured|What this did not look at|What to do/.test(SKILL));
check("5.1: Recommendations is # · Recommendation · Closes · Done when, with no Effort column",
  SKILL.includes("**# · Recommendation · Closes · Done when**") && /No Decided by column and no Effort column/.test(SKILL));
check("5.1: Records are list items grouped by cause, each with its rule, severity, decider and location",
  /list items, never a table — MUST/.test(SKILL) && /One group per cause/.test(SKILL) && /its rule, severity, decider \(`agent`, `agent-flagged` or `developer`\) and location/.test(SKILL));
check("5.1: who decides has the three values and the per-type starting table",
  /\| \*\*Agent\*\* \|/.test(SKILL) && /\| \*\*Agent, flagged\*\* \|/.test(SKILL) && /\| \*\*Developer\*\* \|/.test(SKILL)
  && ["Progress", "Setup", "Code", "Docs"].every((type) => new RegExp(`^\\| ${type} \\|`, "m").test(SKILL)));
check("5.1: the plain words table maps seat, construct, kind and owed tier",
  /\| seat \| docs folder/.test(SKILL) && /\| construct, construct page \| design topic/.test(SKILL) && /\| kind \| project type/.test(SKILL) && /\| owed tier \|/.test(SKILL));
check("5.1: the report fixes nothing — a change for the agent's items, a question for the developer's",
  /\*\*The report fixes nothing\.\*\*/.test(SKILL) && /open a change for the records you may close/.test(SKILL) && /`workstream decision raise`/.test(SKILL));
check("2l: never published unless the developer asks, handed over as its address on the local site",
  /Never publish a report unless the developer asks\*\* \(`RULE\.DEVEX\.WORKSPACE\.117` · MUST/.test(SKILL) && /\*\*address\*\* of the drawn page on the local site/.test(SKILL) && /RULE\.DEVEX\.WORKSPACE\.117/.test(SKILL));

console.log("\n=== 5.1 — each report type: its command, its tables and its record groups");
const TYPES = {
  "Progress": [/spn-devex coverage measure <repo> --json/, /Name · Written · Built · Proved · Not written · Not built · Not proved/, /level 1 the gap/,
    /A `MANUAL` row counts in none of the numbers — MUST[\s\S]*Proved by hand/, /Proved counts a behaviour when a verdict matches its key, whether the file ran or was reused/],
  "Setup": [/spnutils apps validate repo/, /Plugin · Declared · Installed · Source · State/, /setup only — MUST/, /level 1 the area/],
  "Code": [/spnutils apps lint <package>/, /Group · Checks · PASS · WARN · FAIL/, /Lint is one check per package/, /level 1 the rule group/],
  "Docs": [/spn-devex docs status check <repo>\/docs\/02-constructs/, /the action is `check`, never `write`/, /Docs folder · Pages · DONE · IMPLEMENTING · PLANNING · No status/, /Rule · State · Pages/, /level 1 the rule/],
};
for (const [type, patterns] of Object.entries(TYPES)) {
  const text = section(`${type} — `);
  check(`5.1: the skill has a section for the ${type.toLowerCase()} report`, text.length > 0);
  patterns.forEach((pattern, i) => check(`5.1: ${type.toLowerCase()} — ${pattern.source.replace(/\\/g, "").slice(0, 60)}`, pattern.test(text)));
}

console.log("\n=== what the commands changed, stated where the agent reads it");
check("[MKT.SCRIPTS.82] only a Test run page carries `measuredAt`, and a report that reads the tree itself is stamped with the moment of its measurement",
  /A Test run page, which shows a run that ended before the page was generated, carries `measuredAt`/.test(SKILL) && /the block carries no `measuredAt` key/.test(section("Progress — ")));
check("the five report types are closed: four repository reports and the Test run page, with no Coverage, Audit or Tests report",
  /\*\*Four types measure a repository and one measures a run\*\*/.test(SKILL) && /`PROGRESS` · `SETUP` · `CODE` · `DOCS`/.test(SKILL) && /`TEST_RUN`/.test(SKILL)
    && /There is no Coverage, Audit or Tests report/.test(SKILL) && !/^\| \*\*`(coverage|tests|audit)`\*\* \|/m.test(SKILL));
check("the Test run page is read from the run's own files at /repos/<repo>/run?run=<id>, and is never written",
  /\/repos\/<repo>\/run\?run=<id>/.test(section("The Test run page — ")) && /You never write this page/.test(section("The Test run page — ")) && /passed · failed · flaky/.test(section("The Test run page — ")));
check("a repository has a dashboard whose Standards section only groups Setup, Code and Docs, and those three are the repair list",
  /Standards groups and is no report/.test(SKILL) && /RULE\.DEVEX\.WORKSPACE\.717/.test(SKILL) && /their target is no finding/.test(SKILL) && /RULE\.DEVEX\.WORKSPACE\.718/.test(SKILL));
check("[MKT.SCRIPTS.81] the skill names the refresh command, what it appends and what it leaves to the agent",
  /`spn-devex report refresh check\|write \[--repo <repo>\]` measures the repos of the workspace's products and appends the run/.test(SKILL)
    && /the insights dataset's LOG layout, committed append-only/.test(SKILL) && /\*\*What it leaves to you\*\*: every sentence/.test(SKILL)
    && /\*\*What it never does\*\*: write a page, or write a number into a note/.test(SKILL));
check("item 22: a self-dependency is no finding where the package's own source imports the package by its name",
  /\| Setup \| a self-dependency, which is no finding where the package's own source imports the package by its name;/.test(SKILL));
check("[MKT.SCRIPTS.88] the docs report counts a status that contradicts its rows once, because the audit runs the status check",
  /`docs audit` runs the same status check on each construct page it reads and writes nothing/.test(section("Docs — ")));

console.log(failed ? `\n  ${failed} of ${total} FAILED — report skill` : `\n  all ${total} passed — report skill`);
process.exit(failed ? 1 : 0);
