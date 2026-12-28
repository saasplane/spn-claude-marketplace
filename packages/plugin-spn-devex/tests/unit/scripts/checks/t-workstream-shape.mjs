// `checks/workstream-shape.ts` — a record workstream's text uses its own shape's words, and the arc shape's words are refused with file:line (MKT.SCRIPTS.780).
const { retiredWords, shapeFault } = await import("../../../../src/scripts/checks/workstream-shape.ts");

let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`);
};

const refused = retiredWords("# Today\nThe work is in arc 3.\n", "today.md");
ok("[MKT.SCRIPTS.780] red: a page saying \"arc 3\" is refused with file:line and the new word", refused.length === 1 && refused[0].startsWith("today.md:2:") && /use domain/.test(refused[0]), JSON.stringify(refused));
ok("[MKT.SCRIPTS.780] red: a retired page heading is refused", retiredWords("# Plan\n", "p.md").length === 1);
ok("[MKT.SCRIPTS.780] red: \"ideate arc\" names a part or a change", /part, or a change/.test(retiredWords("the ideate arc waits", "p.md")[0] ?? ""));
ok("[MKT.SCRIPTS.780] green: a page in the record shape's words passes", shapeFault("# Overview\nThe domain, its parts and its orders.\n", "o.md") === null);
ok("[MKT.SCRIPTS.780] green: a word inside a code block is not read", shapeFault("```\narc 3 row 2\n```\n", "o.md") === null);
ok("[MKT.SCRIPTS.780] a fault names the first five and counts the rest", /and 2 more/.test(shapeFault("arc\nrow\narc\nrow\narc\nrow\narc\n", "o.md") ?? ""));

console.log(`\n${total - failed}/${total} passed`);
process.exit(failed ? 1 : 0);
