// `checks/book-links.ts` — the book's link check: a relative link points at a file that exists and, where it names a heading, at a heading
// that file holds, in the form the host writes the heading's anchor. The symbol rules below are the host's: a heading's code marks and
// emphasis are dropped, every character that is not a letter, a digit, a space, an underscore or a hyphen goes, each space becomes a
// hyphen, and a repeated heading takes `-1`, `-2`. A heading that reads `Name — what it says` is reached by its whole anchor, the dash
// leaving two hyphens, and NOT by the words after the dash: the docs sites build the anchor of a heading from its whole text, so a link
// by the tail words lands nowhere.
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { CHECKS } from "../../../helpers/harness.mjs";

const { anchorsOf, bookLinkFaults } = await import(join(CHECKS, "book-links.ts"));

let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`);
};

console.log("=== a heading's anchor is the host's");
{
  const a = anchorsOf("# Stack units — Base and stack units\n\n## A `code` mark and *emphasis*\n\n## What & why? (a note)\n\n## [A linked](x.md) heading\n\n## Under_score and-hyphen\n");
  ok("a dash between words leaves two hyphens, the whole heading in one anchor", a.has("stack-units--base-and-stack-units"), [...a].join(" | "));
  ok("known-bad: the words after the dash are no anchor of their own (the site builds none)", !a.has("base-and-stack-units"), [...a].join(" | "));
  ok("code marks and emphasis are dropped, the words kept", a.has("a-code-mark-and-emphasis"), [...a].join(" | "));
  ok("a symbol goes and the spaces around it stay as hyphens: `&`, `?` and brackets", a.has("what--why-a-note"), [...a].join(" | "));
  ok("a link in a heading is its words", a.has("a-linked-heading"), [...a].join(" | "));
  ok("an underscore and a hyphen stay", a.has("under_score-and-hyphen"), [...a].join(" | "));
}
{
  const a = anchorsOf("## Same\n\n## Same\n\n## Same\n\n```md\n## In a fence\n```\n\n~~~\n## In a tilde fence\n~~~\n");
  ok("a repeated heading takes -1, -2", a.has("same") && a.has("same-1") && a.has("same-2") && !a.has("same-3"), [...a].join(" | "));
  ok("a heading inside a code fence is no anchor", !a.has("in-a-fence") && !a.has("in-a-tilde-fence"), [...a].join(" | "));
}

console.log("\n=== a link is read against the file and the anchors it names");
{
  const dir = mkdtempSync(join(tmpdir(), "spn-book-links-"));
  try {
    mkdirSync(join(dir, "sub"));
    writeFileSync(join(dir, "sub", "target.md"), "# Target\n\n## Stack units — Base and stack units\n\n## Same\n\n## Same\n");
    const from = join(dir, "chapter.md");
    const faults = (text) => bookLinkFaults(from, text);
    ok("a link to the whole anchor of a dashed heading holds", faults("[a](sub/target.md#stack-units--base-and-stack-units)").length === 0, faults("[a](sub/target.md#stack-units--base-and-stack-units)").join("\n"));
    const tail = faults("[a](sub/target.md#base-and-stack-units)");
    ok("known-bad: a link by the words after the dash names a heading the file does not hold", tail.length === 1 && tail[0].includes("names a heading"), tail.join("\n"));
    ok("a link to the second of two equal headings holds", faults("[a](sub/target.md#same-1)").length === 0);
    const missing = faults("[a](sub/none.md)");
    ok("known-bad: a link to no file is named", missing.length === 1 && missing[0].includes("points at no file"), missing.join("\n"));
    ok("a link in a code span or a fence is an example and is not read", faults("`[a](none.md)`\n\n```md\n[a](none.md)\n```\n").length === 0);
    ok("a finished sample beside a template links pages of its made-up book, so its links are not read", bookLinkFaults(join(dir, "templates", "docs", "guide-sample.md"), "[a](none.md)").length === 0 && bookLinkFaults(join(dir, "docs", "guide-sample.md"), "[a](none.md)").length === 1);
    ok("a link that leaves the repository is not read", faults("[a](https://example.com/x#y) [b](mailto:a@b.c)").length === 0);
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

console.log(failed ? `\n  ${failed} of ${total} FAILED — book links` : `\n  all ${total} passed — book links`);
process.exit(failed ? 1 : 0);
