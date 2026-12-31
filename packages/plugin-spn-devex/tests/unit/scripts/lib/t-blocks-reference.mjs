// The blocks reference, held to the contract and to the reader: an entry for every block type a person writes, of one shape, whose filled
// example the site's own Markdown reader draws as that block and no other way.
import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";
import { PLUGIN } from "../../../helpers/harness.mjs";

const require = createRequire(join(PLUGIN, "package.json"));
const { SPContentBlockType } = require("@saasplane/support-contract-ts");
const { prepareIds, readMarkdownBlocks } = require("@saasplane/support-ts");
let failed = 0, total = 0;
const ok = (label, condition, detail = "") => { total += 1; if (!condition) failed += 1; console.log(`  ${condition ? "PASS" : "FAIL"}  ${label}${condition || !detail ? "" : `\n        ${detail}`}`); };

console.log("=== the blocks reference");
const text = readFileSync(join(PLUGIN, "src", "refs", "devex", "workspace", "docs", "blocks.md"), "utf8");
const from = text.indexOf("## The blocks, one by one"), to = text.indexOf("## To be cut");
const part = text.slice(from, to);
const heads = [...part.matchAll(/^### `([A-Z_]+)` · .+$/gm)];
const entries = new Map(heads.map((head, at) => [head[1], part.slice(head.index, heads[at + 1]?.index ?? part.length)]));
/** The types with no entry, each named in the opening with its reason. */
const reasoned = [...part.slice(0, heads[0]?.index ?? 0).matchAll(/\*\*`([A-Z_]+)` has no entry, because /g)].map((one) => one[1]);
/** An entry that is no type of its own: it fills others with a dataset's records. */
const FILLS = "DATASET";

const types = Object.values(SPContentBlockType);
const lacks = types.filter((one) => !entries.has(one) && !reasoned.includes(one));
ok("every block type of the contract has an entry, or a reason for having none", lacks.length === 0, lacks.join(", "));
const extra = [...entries.keys()].filter((one) => one !== FILLS && !types.includes(one));
ok("no entry names a type the contract does not have", extra.length === 0, extra.join(", "));

const PARTS = ["- **Use when** ", "- **Not for** ", "- **Its limit:** ", "- **Options:** ", "- **Drawn on** ", "Copy this:", "Filled:"];
const shapeless = [...entries].filter(([, body]) => { let at = -1; return !PARTS.every((one) => { const next = body.indexOf(one, at + 1); const found = next > at; at = next; return found; }); }).map(([name]) => name);
ok("every entry has the same parts in the same order", shapeless.length === 0, shapeless.join(", "));

/** The filled example of an entry: the body of its last fence. */
const filled = (body) => /\n(`{3,})markdown\n([\s\S]*?)\n\1/.exec(body.slice(body.indexOf("Filled:")))?.[2] ?? "";
const wrong = [];
for (const [name, body] of entries) {
  const errors = [];
  const read = readMarkdownBlocks(filled(body), { label: name, errors, warnings: [], ids: prepareIds([]), figure: (data) => ({ mtype: "DIAGRAM", data }), resolve: (href) => href, file: (src) => src, preview: () => null });
  const drawn = [...(read.before ?? []), ...(read.sections ?? []).flatMap((one) => [{ mtype: "HEADING" }, ...one.blocks])].map((one) => one.mtype);
  if (errors.length || !(name === FILLS ? drawn.some((one) => one === "TABLE" || one === FILLS) : drawn.includes(name))) wrong.push(`${name}: drew ${drawn.join(", ") || "nothing"} ${errors.join("; ")}`);
}
ok("every filled example is read as its own block, with no error", wrong.length === 0, wrong.join("\n        "));
const kept = [...entries].filter(([, body]) => /\{[A-Z][^{}\n="]*\}/.test(filled(body))).map(([name]) => name);
ok("no filled example holds a placeholder", kept.length === 0, kept.join(", "));

// Beside a checkout of the book, the words of an entry are the book's own.
const book = resolve(PLUGIN, "..", "..", "..", "spn-foundation", "docs", "04-capabilities", "01-devex", "05-workspace", "04-docs", "06-blocks.md");
if (existsSync(book)) {
  const cells = (line) => line.replaceAll("\\|", "\u0000").slice(1, -1).split("|").map((one) => one.trim().replaceAll("\u0000", "|"));
  const rows = readFileSync(book, "utf8").split("\n").filter((line) => /^\| `[A-Z_]+`/.test(line)).map(cells);
  const drift = [...entries].flatMap(([name, body]) => {
    const guide = rows.find((row) => row.length === 5 && row[0].startsWith(`\`${name}\` · `)), options = rows.find((row) => row.length === 3 && row[0] === `\`${name}\``);
    const said = [guide && `- **Use when** ${guide[2]}.`, guide && `- **Not for** ${guide[3]}.`, guide && `- **Its limit:** ${guide[4]}.`, options && `- **Options:** ${options[1]}.`, options && `- **Drawn on** ${options[2]}.`];
    return said.every((one) => one && body.includes(one)) ? [] : [name];
  });
  ok("an entry says when, what for, its limit and its options in the book's words", drift.length === 0, drift.join(", "));
}
console.log(failed ? `${failed} of ${total} FAILED` : `all ${total} passed`);
process.exit(failed ? 1 : 0);
