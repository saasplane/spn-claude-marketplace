// `checks/workstream-shape.ts` — a record workstream's text uses its own shape's words, and the arc shape's words are refused with file:line (MKT.SCRIPTS.780).
const { retiredWords, shapeFault, lineFault, linesFault, runbookShapeFaults } = await import("../../../../src/scripts/checks/workstream-shape.ts");

let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`);
};

const { pageFaults } = await import("../../../../src/scripts/commands/workstream/page.ts");
const refused = retiredWords("# Today\nThe work is in arc 3.\n", "today.md");
ok("[MKT.SCRIPTS.780] red: a page saying \"arc 3\" is refused with file:line and the new word", refused.length === 1 && refused[0].startsWith("today.md:2:") && /use domain/.test(refused[0]), JSON.stringify(refused));
ok("[MKT.SCRIPTS.780] red: a retired page heading is refused", retiredWords("# Plan\n", "p.md").length === 1);
const infra = "## Today\nx\n## Proposed\n### Node\n#### Plan\nAn apply makes one database.\n## Where it lands\nx\n";
ok("[MKT.SCRIPTS.780] green: `#### Plan` under Proposed is what an apply does, and stands on an Infra page", retiredWords(infra, "p.md").length === 0 && !pageFaults("INFRA", infra).some((one) => /Plan/.test(one)));
ok("[MKT.SCRIPTS.780] red: `#### Plan` on a page of another domain is refused, by its line", ["APPS", "CUSTOM"].every((domain) => pageFaults(domain, infra).some((one) => /`#### Plan` at line 5/.test(one))));
ok("[MKT.SCRIPTS.780] red: Plan as a section, as a `###`, or outside Proposed is still refused", ["## Plan\n", "## Proposed\n### Plan\n", "## Today\n#### Plan\n"].every((text) => retiredWords(text, "p.md").length === 1));
ok("[MKT.SCRIPTS.780] red: \"ideate arc\" names a part or a change", /part, or a change/.test(retiredWords("the ideate arc waits", "p.md")[0] ?? ""));
ok("[MKT.SCRIPTS.780] green: a page in the record shape's words passes", shapeFault("# Overview\nThe domain, its parts and its orders.\n", "o.md") === null);
ok("[MKT.SCRIPTS.780] green: a word inside a code block is not read", shapeFault("```\narc 3 row 2\n```\n", "o.md") === null);
ok("[MKT.SCRIPTS.780] a fault names the first five and counts the rest", /and 2 more/.test(shapeFault("arc\nrow\narc\nrow\narc\nrow\narc\n", "o.md") ?? ""));

ok("[MKT.SCRIPTS.813] red: a title that names an arc is refused with the word to use", /"arc".*use domain/.test(lineFault("Close the arc", "title") ?? ""));
ok("[MKT.SCRIPTS.813] red: a numbered row is refused", /"row 12".*use step/.test(lineFault("Land row 12", "title") ?? ""));
ok("[MKT.SCRIPTS.813] green: a table's rows are an ordinary word", lineFault("Rows behind a figure", "title") === null && lineFault("one row for each reading", "words") === null);
ok("[MKT.SCRIPTS.813] a refusal names what is not written and the field", /^writes no order: it uses .* in its summary/.test(linesFault("order", { title: "Search", summary: "the ideate arc" }) ?? "") && linesFault("order", { title: "Search", summary: null }) === null);

// Every runbook the plugins ship (P22): no retired word outside the old-shape paragraph. The behaviour-row runbooks are not read.
import { readdirSync, readFileSync } from "node:fs";
const rootOf = (name) => new URL(`../../../../../${name}/src/refs/runbooks/`, import.meta.url);
const faults = [];
for (const plugin of ["plugin-spn-devex", "plugin-spn-apps", "plugin-spn-infra", "plugin-spn-product", "plugin-spn-surface"]) {
  let names = [];
  try { names = readdirSync(rootOf(plugin)).filter((n) => n.endsWith(".md")); } catch { continue; }
  for (const n of names) {
    if (n === "stamping-rows.md" || n === "proof-run.md") continue;
    faults.push(...runbookShapeFaults(readFileSync(new URL(n, rootOf(plugin)), "utf8"), `${plugin}/${n}`));
  }
}
// These are the book's runbook text (restamped, never edited here); each leaves with the book's own change.
const KNOWN = ["close-and-retire.md", "challenge-round.md", "correction.md", "helper-order.md", "milestone.md", "proposal-reply.md", "read-and-record.md", "recording-a-decision.md"].map((n) => `plugin-spn-devex/${n}`);
const unknown = faults.filter((f) => !KNOWN.some((k) => f.startsWith(k)));
ok("[MKT.SCRIPTS.780] a shipped runbook says no retired word outside the old-shape paragraph, but the book's own lines", unknown.length === 0, unknown.join(" | "));

console.log(`\n${total - failed}/${total} passed`);
process.exit(failed ? 1 : 0);
