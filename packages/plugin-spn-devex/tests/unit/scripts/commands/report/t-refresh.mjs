// `report refresh` — measures a `coverage` or a `tests` report again. `write` puts the numbers into
// its page file, and `check` prints them beside the ones the page holds. Every case builds a repository
// and a REPORT page file of a reports site in a temporary folder, runs the real command through
// `cli.ts`, and reads the page back from disk: the numbers it must write, the sentences it must leave,
// and the pages it must refuse. A measure the page draws from the site's answers file is read from
// that file.
import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { PLUGIN } from "../../../../helpers/harness.mjs";
import { SEAT } from "../../../../../../plugin-support-lib/src/lib/docs-tree.ts";

const TOOL = resolve(PLUGIN, "src", "scripts", "cli.ts");
const kept = [];
process.on("exit", () => { for (const dir of kept) rmSync(dir, { recursive: true, force: true }); });

let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${String(detail).slice(0, 700)}` : ""}`);
};

const repo = (files) => {
  const root = join(mkdtempSync(join(tmpdir(), "refresh-")), "spn-sample-ts");
  kept.push(dirname(root));
  for (const [path, body] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), body, "utf8");
  }
  return root;
};

// Pinned, so a stamped date reads the same on any machine: the page writes it in the local zone.
const ENV = { ...process.env, TZ: "Asia/Kolkata", SPN_TELEMETRY: "off" };
/** One run of a command through the entry, with its exit code and what it printed. */
const command = (...args) => {
  try { return { code: 0, out: execFileSync(process.execPath, [TOOL, ...args], { encoding: "utf8", env: ENV, stdio: "pipe" }) }; }
  catch (error) { return { code: error.status ?? 1, out: String(error.stdout ?? "") + String(error.stderr ?? "") }; }
};
const refresh = (page) => command("report", "refresh", "write", page);
const checked = (page) => command("report", "refresh", "check", page);

// ---------------------------------------------------------------------------- the repository

const APPS = { "sprepo.json": '{"type":"APPS","config":{"mtype":"APPS","stack":"TS"}}' };
const node = (dir, kind) => ({
  [`${dir}/package.json`]: `{"name":"${dir.split("/").pop()}"}`,
  [`${dir}/spkind.json`]: `{"kind":"${kind}","config":{"mtype":"${kind}"}}`,
});
const HEAD = ["| Id | Who | Does | Sees | Type | Tier | Status | Updated at |", "| --- | --- | --- | --- | --- | --- | --- | --- |"];
const rowsAt = (path, ...rows) => ({
  [`docs/${SEAT.behaviors}/${path}`]: [...HEAD,
    ...rows.map(([id, tier, status, at = "—"]) => `| ${id} | a person | acts | a result | POSITIVE | ${tier} | ${status} | ${at} |`), ""].join("\n"),
});
const chapter = (domain, pkg, name, path) => ({
  [`docs/${SEAT.constructs}/${domain}/${name}.md`]: `# ${name}\n`,
  [`docs/${SEAT.capabilities}/${domain}/${pkg}/${name}.md`]: [
    `# ${name} in ${pkg}`, "", "## Where", "", "| Part | Lives in | What it is |", "| --- | --- | --- |", `| a part | \`${path}\` | what it is |`, ""].join("\n"),
});
/** A repository of one package and one app: three behaviours in the domain `01-core`, and one about the whole repository. */
const sample = (stamp = "2026-09-28T02:00:00Z · full-1") => ({
  ...APPS, ...node("packages/store", "MODULE_SERVER"), ...node("apps/web", "APP_WEB"),
  "packages/store/src/app/services/StoreService.ts": "export const value = 1;\n",
  [`docs/${SEAT.behaviors}/01-core/README.md`]: "# Behaviors — Core\n",
  ...rowsAt("01-core/01-store.md", ["COR.STORE.01", "UNIT", "SUCCESS", stamp], ["COR.STORE.02", "UNIT", "PLANNED"], ["COR.STORE.03", "JOURNEY", "FAILED", stamp]),
  ...chapter("01-core", "store", "01-store", "src/app/services/StoreService.ts"),
  ...rowsAt("README.md", ["COR.REPO.01", "UNIT", "PENDING", stamp]),
});

// ---------------------------------------------------------------------------- the page file

const OLD_DIGEST = "sha256:0000000000000000";
const VERDICT = "Tests prove 9 of 9 behaviours. Nothing needs your decision.";
const SITE = ["artifacts", "private", "reports"];
const OLD_DESCRIPTION = "What the tests prove. Measured September 1, 2026.";

const text = (value) => ({ text: value, textParts: null, colSpan: null, description: null, facts: [], blocks: [] });
const cell = (value, description = null, facts = []) => ({ ...text(value), description: description, facts: facts });
const heading = (level, title) => ({ mtype: "HEADING", id: title.toLowerCase().replace(/\W+/g, "-"), level: level, text: title, padding: null, look: null });
const paragraph = (words) => ({ mtype: "PARAGRAPH", text: words, textParts: null, padding: null, look: null });
const item = (words) => ({ text: words, textParts: null, title: null, marker: null, blocks: [] });
const list = (...items) => ({ mtype: "LIST", padding: null, look: null, marker: "BULLET", start: null, isMarkerHighlighted: null, size: null, rowRoom: null, items: items.map(item) });
const facts = (...entries) => ({ mtype: "FACTS", padding: null, look: null, display: "GRID", facts: entries.map(([label, words]) => ({ mtype: "TEXT", label: label, text: words, textParts: null })) });
const mark = (label) => ({ mtype: "BADGE", labelDisplay: "TOOLTIP", label: label, text: label, startIcon: null, endIcon: null, color: label === "Gap" ? "WARNING" : "ERROR",
  customColor: null, variant: null, shape: null, count: null, countLook: null });
/** A table of its columns and its rows; a row is [name, second line, values], and `foot` rows take the same shape. */
const table = (title, columns, rows, foot = []) => [heading(3, title), {
  mtype: "TABLE", padding: null, look: null, caption: null, isStriped: null, size: null, rowRoom: null, stickyColumns: null,
  columns: ["Name", ...columns].map((name, at) => ({ code: `c${at + 1}`, title: name, align: null, width: null, wrap: null })),
  rows: rows.map(([name, second, values]) => [cell(name, second), ...values.map((value) => cell(String(value)))]),
  foot: foot.map(([name, second, values]) => [cell(name, second), ...values.map((value) => cell(String(value)))]),
}];

/** A REPORT page: its head, then the outline's headings with the stale numbers under them. */
const page = (head, { summary, tables, measure = [`\`command\``, `Digest: ${OLD_DIGEST}`] }) => ({
  code: head.reportType, slug: head.reportType.toLowerCase(), status: "PUBLISHED", name: `${head.reportType} report`, mtype: "REPORT", categoryCode: "REPORTS",
  language: "en-US", title: head.reportType, description: OLD_DESCRIPTION, tagCodes: [], keywords: [], fields: {}, restates: [], readers: [], lenses: null,
  measuredAt: "2026-08-31", ...head,
  body: { blocks: [
    heading(2, "Summary"), paragraph(VERDICT), ...summary,
    heading(2, "Findings"), ...tables.flat(),
    heading(2, "Measured"), heading(3, "Measure again"), ...(measure === null ? [] : [list(...measure)]),
  ] },
});

const TESTS_COLUMNS = ["Written", "Built", "SUCCESS", "FAILED", "PENDING", "PLANNED"];
const nine = (count) => Array.from({ length: count }, () => 9);
const testsTables = () => [
  table("By tier", ["Runs", ...TESTS_COLUMNS], [
    ["UNIT", "one piece of code", nine(7)], ["JOURNEY", "a whole journey", nine(7)], ["COMPONENT", "one screen part", nine(7)]], [["All tiers", null, nine(7)]]),
  table("Repository", TESTS_COLUMNS, [
    ["Core", "`01-core/`", nine(6)], ["Whole repository", `\`docs/${SEAT.behaviors}/README.md\``, nine(6)]], [["spn-sample-ts", null, nine(6)]]),
  table("Apps", TESTS_COLUMNS, [["web", "APP_WEB - journey", nine(6)]], [["All 1 apps", null, nine(6)]]),
  table("Packages", TESTS_COLUMNS, [["store", "MODULE_SERVER - unit", nine(6)]], [["All 1 packages", null, nine(6)]]),
];
const testsPage = (head = {}, tables = testsTables(), measure) => page({ reportType: "TESTS", ...head }, {
  summary: [
    facts(["SUCCESS", "9 / 9 (100%)"], ["FAILED", "9 / 9 (100%)"], ["PENDING", "9 / 9 (100%)"], ["PLANNED", "9 / 9 (100%)"]),
    paragraph("The 9 behaviours, by what their stamped run found"),
    facts(["SUCCESS", "9"], ["FAILED", "9"], ["PENDING", "9"], ["PLANNED", "9"]),
  ],
  tables: tables, ...(measure === undefined ? {} : { measure: measure }),
});

const COVERAGE_COLUMNS = ["Written", "Built", "Proved", "Not written", "Not built", "Not proved"];
const coveragePage = () => page({ reportType: "COVERAGE" }, {
  summary: [{ mtype: "ANALYTICS", padding: null, look: null, block: { mtype: "STATS", code: "coverage-rows" } }],
  tables: [
    table("Repository", COVERAGE_COLUMNS, [
      ["Core", "`01-core/`", [9, 9, 9, "—", 9, 9]], ["Whole repository", `\`docs/${SEAT.behaviors}/README.md\``, [9, 9, 9, "—", 9, 9]]], [["spn-sample-ts", null, nine(6)]]),
    table("Apps", COVERAGE_COLUMNS, [["web", "APP_WEB", nine(6)]]),
    table("Packages", COVERAGE_COLUMNS, [["store", "MODULE_SERVER", nine(6)]]),
  ],
});
const metric = (code, value) => ({ mtype: "VALUE", code: code, metricCode: code, values: { values: [value], gaps: [] } });
/** The answers file the coverage page draws its stats from: four stale numbers, one the measurement does not give, and one chart. */
const ANSWERS = () => ({ sourceCode: "coverage", answers: [
  { answer: { dimensions: [], metrics: [metric("written", 9), metric("built", 9), metric("proved", 9), metric("notBuilt", 9), metric("builtNotStated", 9)] } },
  { answer: { dimensions: [], metrics: [metric("constructsWritten", 9)] } },
  { answer: { dimensions: [{ code: "domain" }], metrics: [{ mtype: "SERIES", code: "written", metricCode: "written", values: { values: [9, 9], gaps: [] } }] } },
] });

const pageAt = (root, name) => join(root, ...SITE, "pages", "reports", name);
const answersAt = (root) => join(root, ...SITE, "data", "analytics", "coverage.answers.json");
const placed = (root, name, body) => {
  mkdirSync(dirname(pageAt(root, name)), { recursive: true });
  writeFileSync(pageAt(root, name), `${JSON.stringify(body, null, 2)}\n`, "utf8");
  return pageAt(root, name);
};
const read = (path) => JSON.parse(readFileSync(path, "utf8"));
const blocksOf = (path) => read(path).body.blocks;
const factsOf = (path) => blocksOf(path).filter((block) => block.mtype === "FACTS").flatMap((block) => block.facts).map((fact) => `${fact.label} ${fact.text}`);
/** The count cells of one table row, found by the row's name, with each cell's marks: `1:Gap`. */
const rowOf = (path, title, name, foot = false) => {
  const blocks = blocksOf(path);
  const at = blocks.findIndex((block) => block.mtype === "HEADING" && block.text === title);
  const found = blocks.slice(at + 1).find((block) => block.mtype === "TABLE");
  const row = (foot ? found.foot : found.rows).find((one) => one[0].text === name) ?? [];
  return row.slice(1).map((one) => [one.text, ...one.facts.map((fact) => fact.label)].join(":")).join(" ");
};
const digestOf = (path) => blocksOf(path).filter((block) => block.mtype === "LIST").flatMap((block) => block.items.map((one) => one.text)).filter((words) => words.startsWith("Digest: "));

// ---------------------------------------------------------------------------- a tests report

console.log("=== report refresh — a tests report");
{
  const root = repo(sample());
  const path = placed(root, "tests.page.json", testsPage());
  const measured = JSON.parse(command("behaviours", "coverage", "show", root, "--json").out);

  // `check` first, on the stale page: it prints what a write would put there, and leaves every byte.
  const stale = readFileSync(path, "utf8");
  const looked = checked(path);
  ok("[MKT.SCRIPTS.169] `check` exits 0 and says the page would be written, not that it was", looked.code === 0 && /^would write /.test(looked.out) && !/^wrote /m.test(looked.out), looked.out);
  ok("[MKT.SCRIPTS.169] `check` prints each number it would write, with the number the page holds",
    looked.out.includes("  tile SUCCESS: 1 / 4 (25%) — the page holds 9 / 9 (100%)\n") && looked.out.includes("  breakdown FAILED: 1 — the page holds 9\n")
      && looked.out.includes("  By tier · UNIT · Written: 3 — the page holds 9\n") && looked.out.includes("  Repository · spn-sample-ts · PLANNED: 1 — the page holds 9\n"), looked.out);
  ok("[MKT.SCRIPTS.169] and the digest and the measured date it would write, each beside the page's own",
    looked.out.includes(`  digest: ${measured.digest} — the page holds ${OLD_DIGEST}\n`) && looked.out.includes("  measuredAt: 2026-09-28 — the page holds 2026-08-31\n"), looked.out);
  ok("[MKT.SCRIPTS.169] `check` writes nothing: the page keeps every byte", readFileSync(path, "utf8") === stale);

  const ran = refresh(path);
  const written = read(path);
  ok("[MKT.SCRIPTS.81] the command exits 0 and says what it wrote", ran.code === 0 && /wrote/.test(ran.out) && ran.out.includes(measured.digest), ran.out);
  ok("[MKT.SCRIPTS.81] each tile carries its measured count, its total and its share, and each state its count",
    JSON.stringify(factsOf(path)) === JSON.stringify([
      "SUCCESS 1 / 4 (25%)", "FAILED 1 / 4 (25%)", "PENDING 1 / 4 (25%)", "PLANNED 1 / 4 (25%)", "SUCCESS 1", "FAILED 1", "PENDING 1", "PLANNED 1"]), factsOf(path).join(" · "));
  ok("[MKT.SCRIPTS.81] By tier: each tier's row holds its runs and its counts, a gap cell is marked, and a tier nobody names reads 0",
    rowOf(path, "By tier", "UNIT") === "1 3 2 1 0 1:Gap 1:Gap" && rowOf(path, "By tier", "JOURNEY") === "1 1 1 0 1:Failure 0 0"
      && rowOf(path, "By tier", "COMPONENT") === "0 0 0 0 0 0 0" && rowOf(path, "By tier", "All tiers", true) === "1 4 3 1 1:Failure 1:Gap 1:Gap",
    ["UNIT", "JOURNEY", "COMPONENT"].map((name) => rowOf(path, "By tier", name)).join(" | "));
  ok("[MKT.SCRIPTS.81] Repository: a domain is found by its folder, the whole-repository row by its file, and the total is the foot",
    rowOf(path, "Repository", "Core") === "3 3 1 1:Failure 0 1:Gap" && rowOf(path, "Repository", "Whole repository") === "1 0 0 0 1:Gap 0"
      && rowOf(path, "Repository", "spn-sample-ts", true) === "4 3 1 1:Failure 1:Gap 1:Gap",
    ["Core", "Whole repository"].map((name) => rowOf(path, "Repository", name)).join(" | "));
  ok("[MKT.SCRIPTS.81] Apps and Packages: a project counts the behaviours of the design topics it has a chapter for",
    rowOf(path, "Packages", "store") === "3 3 1 1:Failure 0 1:Gap" && rowOf(path, "Packages", "All 1 packages", true) === "3 3 1 1:Failure 0 1:Gap"
      && rowOf(path, "Apps", "web") === "0 0 0 0 0 0", [rowOf(path, "Packages", "store"), rowOf(path, "Packages", "All 1 packages", true), rowOf(path, "Apps", "web")].join(" | "));
  ok("[MKT.SCRIPTS.81] the digest is the one `Digest:` item under Measure again, and the stale one is gone",
    JSON.stringify(digestOf(path)) === JSON.stringify([`Digest: ${measured.digest}`]), digestOf(path).join(" | "));
  ok("[MKT.SCRIPTS.81] a tests report's `measuredAt` is the date of the newest `Updated at` the rows carry, and the description ends with it",
    written.measuredAt === "2026-09-28" && written.description === "What the tests prove. Measured September 28, 2026.", `${written.measuredAt} | ${written.description}`);
  ok("[MKT.SCRIPTS.81] the command writes numbers and never a sentence: the verdict and the breakdown's title are as they were",
    blocksOf(path).some((block) => block.text === VERDICT) && blocksOf(path).some((block) => block.text === "The 9 behaviours, by what their stamped run found"));
  ok("[MKT.SCRIPTS.81] and it names what it left to the agent", /verdict/i.test(ran.out) && /Recommendations/.test(ran.out), ran.out);

  const before = statSync(path).mtimeMs;
  const again = refresh(path);
  ok("[MKT.SCRIPTS.81] a page whose digest already matches is left as it is, and the command says so",
    again.code === 0 && /current/.test(again.out) && statSync(path).mtimeMs === before, again.out);
  const settled = checked(path);
  ok("[MKT.SCRIPTS.169] after the write a `check` reads the page as current, and prints no number", settled.code === 0 && /^current /.test(settled.out) && !settled.out.includes("the page holds"), settled.out);
}

console.log("\n=== report refresh — a page with no digest item reads as not current, and the item is added");
{
  const root = repo(sample());
  const path = placed(root, "tests.page.json", testsPage({}, testsTables(), ["`command`"]));
  const looked = checked(path);
  ok("[MKT.SCRIPTS.81] `check` says the page holds no digest", looked.code === 0 && /the page holds none/.test(looked.out), looked.out);
  const ran = refresh(path);
  ok("[MKT.SCRIPTS.81] a write adds the one `Digest:` item, after the command", ran.code === 0 && digestOf(path).length === 1
    && read(path).body.blocks.find((block) => block.mtype === "LIST").items[1].text.startsWith("Digest: sha256:"), ran.out);
}

console.log("\n=== report refresh — a tests report where no run is stamped");
{
  const root = repo({ ...APPS, ...node("packages/store", "MODULE_SERVER"), ...rowsAt("01-core/01-store.md", ["COR.STORE.01", "UNIT", "PLANNED"]) });
  const path = placed(root, "tests.page.json", testsPage());
  const ran = refresh(path);
  const written = read(path);
  ok("[MKT.SCRIPTS.82] where no row cites a run `measuredAt` is `null`, and the description still says when it was measured",
    ran.code === 0 && written.measuredAt === null && /Measured [A-Z][a-z]+ \d{1,2}, \d{4}\.$/.test(written.description) && written.description !== OLD_DESCRIPTION, JSON.stringify([written.measuredAt, written.description]));
  ok("[MKT.SCRIPTS.82] and the command says that no run is stamped", /no run is stamped/.test(ran.out), ran.out);
}

// ---------------------------------------------------------------------------- a coverage report

console.log("\n=== report refresh — a coverage report");
{
  const root = repo(sample());
  const path = placed(root, "coverage.page.json", coveragePage());
  mkdirSync(dirname(answersAt(root)), { recursive: true });
  writeFileSync(answersAt(root), `${JSON.stringify(ANSWERS(), null, 2)}\n`, "utf8");
  const measured = JSON.parse(command("coverage", "measure", root, "--json").out);
  const looked = checked(path);
  ok("[MKT.SCRIPTS.169] `check` of a coverage report prints the answers it would write and the table numbers",
    looked.code === 0 && looked.out.includes("  answers written: 4 — the page holds 9\n") && looked.out.includes("  Packages · store · Not proved: 2 — the page holds 9\n")
      && readFileSync(path, "utf8").includes(OLD_DIGEST), looked.out);
  const answersBefore = readFileSync(answersAt(root), "utf8");
  ok("[MKT.SCRIPTS.169] and `check` writes neither the page nor the answers file", readFileSync(answersAt(root), "utf8") === answersBefore);
  const ran = refresh(path);
  const written = read(path);
  const answers = read(answersAt(root));
  const values = (code) => answers.answers.flatMap((one) => one.answer.metrics).filter((one) => one.code === code).map((one) => one.values.values.join(","));
  ok("[MKT.SCRIPTS.81] a coverage report is refreshed from `coverage measure`", ran.code === 0 && digestOf(path)[0] === `Digest: ${measured.digest}`, ran.out);
  ok("[MKT.SCRIPTS.81] a measure the page draws is written in the answers file, never in the block",
    values("written")[0] === "4" && values("built")[0] === "3" && values("proved")[0] === "1" && values("notBuilt")[0] === "1" && values("builtNotStated")[0] === "0"
      && JSON.stringify(blocksOf(path).find((block) => block.mtype === "ANALYTICS")) === JSON.stringify(coveragePage().body.blocks.find((block) => block.mtype === "ANALYTICS")),
    JSON.stringify(values("written")));
  ok("[MKT.SCRIPTS.81] a metric the measurement does not give, and a chart, are named and left as written",
    values("constructsWritten")[0] === "9" && /! the answers file holds `constructsWritten`/.test(ran.out) && /draws `written` as a chart/.test(ran.out), ran.out);
  ok("[MKT.SCRIPTS.81] Repository: a cell that holds a dash stays a dash, the gaps are Written less Built and less Proved, and the total is the foot",
    rowOf(path, "Repository", "Core") === "3 3 1 — 0 2:Gap", rowOf(path, "Repository", "Core"));
  ok("[MKT.SCRIPTS.81] the whole-repository row and the foot carry their gaps marked",
    rowOf(path, "Repository", "Whole repository") === "1 0 0 — 1:Gap 1:Gap" && rowOf(path, "Repository", "spn-sample-ts", true) === "4 3 1 0 1:Gap 3:Gap",
    [rowOf(path, "Repository", "Whole repository"), rowOf(path, "Repository", "spn-sample-ts", true)].join(" | "));
  ok("[MKT.SCRIPTS.81] Packages and Apps hold each project's counts, and a table with no foot gets none",
    rowOf(path, "Packages", "store") === "3 3 1 0 0 2:Gap" && rowOf(path, "Apps", "web") === "0 0 0 0 0 0", [rowOf(path, "Packages", "store"), rowOf(path, "Apps", "web")].join(" | "));
  ok("[MKT.SCRIPTS.81] a coverage report's `measuredAt` is the day it was measured, and the description ends with it",
    /^\d{4}-\d{2}-\d{2}$/.test(written.measuredAt) && written.description.startsWith("What the tests prove. Measured ") && written.description !== OLD_DESCRIPTION, JSON.stringify([written.measuredAt, written.description]));
}

// ---------------------------------------------------------------------------- what it could not place

console.log("\n=== report refresh — a row it cannot place is printed, never guessed");
{
  const root = repo({ ...sample(), ...node("packages/shelf", "MODULE_SERVER") });
  const tables = [
    table("By tier", ["Runs", ...TESTS_COLUMNS], [["UNIT", "one piece of code", nine(7)]], [["All tiers", null, nine(7)]]),
    table("Repository", TESTS_COLUMNS, [["Core", "`01-core/`", nine(6)]], [["spn-sample-ts", null, nine(6)]]),
    table("Packages", TESTS_COLUMNS, [["store", "MODULE_SERVER - unit", nine(6)], ["retired-ts", "MODULE_SERVER - unit", nine(6)]], [["All 2 packages", null, nine(6)]]),
  ];
  const path = placed(root, "tests.page.json", testsPage({}, tables));
  const ran = refresh(path);
  ok("[MKT.SCRIPTS.81] a project the page has no row for is printed with its counts", /! Packages: the page has no row for `shelf`/.test(ran.out), ran.out);
  ok("[MKT.SCRIPTS.81] a row the measurement does not return is printed, and its cells are left as they were",
    /! Packages: the row `retired-ts` is on the page, and the measurement returns no such row/.test(ran.out) && rowOf(path, "Packages", "retired-ts") === "9 9 9 9 9 9", ran.out);
  ok("[MKT.SCRIPTS.81] a table the page does not carry is printed by its heading", /! the page has no `Apps` table/.test(ran.out), ran.out);
  ok("[MKT.SCRIPTS.81] a tier and the whole-repository row the page leaves out are printed too",
    /! By tier: the page has no row for `Journey`/.test(ran.out) && /! Repository: the page has no row for the behaviours about the whole repository/.test(ran.out), ran.out);
  ok("[MKT.SCRIPTS.81] the rows it could place are still written", rowOf(path, "Packages", "store") === "3 3 1 1:Failure 0 1:Gap" && ran.code === 0, rowOf(path, "Packages", "store"));

  // A repository with no app, and a page that carries no Apps table: nothing is missing.
  const noApps = repo({ ...APPS, ...node("packages/store", "MODULE_SERVER"), ...rowsAt("01-core/01-store.md", ["COR.STORE.01", "UNIT", "PLANNED"]) });
  const lean = refresh(placed(noApps, "tests.page.json", testsPage({}, testsTables().filter((one) => one[0].text !== "Apps"))));
  ok("[MKT.SCRIPTS.81] a table the page leaves out is not printed where the measurement has no row for it",
    lean.code === 0 && !/Apps/.test(lean.out), lean.out);
}

// ---------------------------------------------------------------------------- refused

console.log("\n=== report refresh — refused by name, and nothing written");
{
  const root = repo(sample());
  for (const [type, name] of [["AUDIT", "audit"], ["CODE", "code"], ["DOCS", "docs"]]) {
    const path = placed(root, `${name}.page.json`, testsPage({ reportType: type }));
    const text = readFileSync(path, "utf8");
    const ran = refresh(path);
    ok(`[MKT.SCRIPTS.81] known-bad: ${name === "audit" ? "an" : "a"} \`${name}\` report is refused by name, and its page is left as it was`,
      ran.code === 1 && ran.out.includes(`\`${name}\` report`) && /several commands and a reading/.test(ran.out) && readFileSync(path, "utf8") === text, ran.out);
  }
  const noList = placed(root, "tests.page.json", testsPage({}, testsTables(), null));
  const noListText = readFileSync(noList, "utf8");
  const undated = refresh(noList);
  ok("[MKT.SCRIPTS.81] known-bad: a page with no list under Measure again is refused, because the digest has nowhere to go",
    undated.code === 1 && /digest/.test(undated.out) && readFileSync(noList, "utf8") === noListText, undated.out);
  const plain = join(root, "notes.json");
  writeFileSync(plain, '{"title":"not a report"}\n', "utf8");
  ok("[MKT.SCRIPTS.81] known-bad: a file that is not a report page is refused", refresh(plain).code === 1, refresh(plain).out);
  const USAGE = "usage: spn-devex report refresh check <page>\n       spn-devex report refresh write <page>\n";
  ok("[MKT.SCRIPTS.111] with no action the entry prints each usage line, says an action is owed, and exits 2",
    command("report", "refresh").code === 2 && command("report", "refresh").out === USAGE + "`report refresh` needs an action.\n", command("report", "refresh").out);
  const stalePath = placed(root, "tests.page.json", testsPage());
  const before = readFileSync(stalePath, "utf8");
  const bare = command("report", "refresh", stalePath);
  ok("[MKT.SCRIPTS.111] a page where the action belongs is refused with exit 2, and the page keeps every byte",
    bare.code === 2 && bare.out === USAGE + "`report refresh` needs an action.\n" && readFileSync(stalePath, "utf8") === before, bare.out);
  for (const action of ["check", "write"]) {
    const none = command("report", "refresh", action);
    ok(`[MKT.SCRIPTS.112] \`${action}\` with no page prints its usage line and says a path is owed, with exit 2`,
      none.code === 2 && none.out === `usage: spn-devex report refresh ${action} <page>\n\`report refresh ${action}\` needs a path.\n`, none.out);
    const option = command("report", "refresh", action, stalePath, "--json");
    ok(`[MKT.SCRIPTS.174] \`${action}\` refuses an option it does not take, with exit 2`, option.code === 2 && option.out.includes("does not take `--json`."), option.out);
    ok(`\`${action}\` refuses a second page with exit 2`, command("report", "refresh", action, stalePath, stalePath).code === 2);
  }
  ok("and no refused run wrote", readFileSync(stalePath, "utf8") === before);
  const refusedCheck = checked(plain);
  ok("[MKT.SCRIPTS.169] known-bad: `check` refuses a file that is not a report page the way `write` does, with exit 1", refusedCheck.code === 1 && /not a report page/.test(refusedCheck.out), refusedCheck.out);
  const foundation = repo({ "sprepo.json": '{"type":"FOUNDATION","config":{"mtype":"FOUNDATION"}}' });
  const none = placed(foundation, "tests.page.json", testsPage());
  ok("[MKT.SCRIPTS.81] known-bad: a foundation repository owes no report, so there is nothing to refresh", refresh(none).code === 1 && /FOUNDATION/.test(refresh(none).out), refresh(none).out);
}

console.log(failed ? `\n  ${failed} of ${total} FAILED — report refresh` : `\n  all ${total} passed — report refresh`);
process.exit(failed ? 1 : 0);
