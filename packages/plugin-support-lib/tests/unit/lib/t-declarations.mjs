// `declarations.ts` — what a TypeScript file exports, and the comments that still name what a change took out of it.
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const { exportNameFault, staleComments } = await import(pathToFileURL(resolve(import.meta.dirname, "..", "..", "..", "src", "lib", "declarations.ts")).href);

let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (!condition) failed += 1;
  console.log(`  ${condition ? "PASS" : "FAIL"}  ${label}${condition ? "" : `\n        ${detail}`}`);
};

console.log("=== staleComments");
const before = "/** A. */\nexport const first = 1;\n/** See `first`. */\nexport const second = 2;\n";
const said = (after, was = before) => staleComments("one.ts", was, after);
ok("a comment left naming a symbol the change removes is told", said("/** See `first`. */\nexport const second = 2;\n").length === 1);
ok("red: one that was reworded and still names it is told", said("/** Look at `first`. */\nexport const second = 2;\n").length === 1);
ok("red: a comment after code on its line does not pass for the symbol itself", said("/** See `first`. */\nexport const second = 2; // as `first`\n").length >= 1, JSON.stringify(said("/** See `first`. */\nexport const second = 2; // as `first`\n")));
ok("a comment this change is the first to write is not told", said("/** The other module has `first`. */\nexport const second = 2;\n", "/** A. */\nexport const first = 1;\n/** B. */\nexport const second = 2;\n").length === 0);
ok("red: a plain word that is no mention of the symbol is not told", said("/** The first of two. */\nexport const second = 2;\n", "/** The first of two. */\nexport const first = 1;\nexport const second = 2;\n").length === 0);
ok("a symbol that stays is not told", said(before.replace("= 1", "= 3")).length === 0);

console.log("\n=== exportNameFault");
ok("a file named after another export is told", Boolean(exportNameFault("/r/Other.ts", "export class PThing {}\n")));
ok("a file named after its export is not", exportNameFault("/r/PThing.ts", "export class PThing {}\n") === null);

console.log(failed ? `\n  ${failed} of ${total} FAILED — declarations` : `\n  all ${total} passed — declarations`);
process.exit(failed ? 1 : 0);
