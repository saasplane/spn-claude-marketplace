// The analytics ref a builder reads (`MKT.REFS.28`): the spn-product analytics ref sends a builder here for a module's
// sources, what it ships and the warehouse seam, so the file holds the three and both doors into it resolve.
import { PLUGIN } from "../../helpers/harness.mjs";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`);
};

const NAME = "refs/support/analytics/README.md";
const REF = resolve(PLUGIN, "src", NAME);
const text = existsSync(REF) ? readFileSync(REF, "utf8") : "";

console.log("=== MKT.REFS.28 a builder reads what a module wires into analytics");
for (const part of ["## Sources", "## Ships", "## Providers"]) ok(`[MKT.REFS.28] the ref holds ${part.slice(3)}`, text.includes(part), REF);
for (const from of [resolve(PLUGIN, "src", "skills", "implement", "SKILL.md"), resolve(PLUGIN, "..", "plugin-spn-product", "src", "refs", "support", "analytics", "README.md")])
  ok(`[MKT.REFS.28] ${from.split("/src/")[1]} of ${from.split("packages/")[1].split("/")[0]} names the ref`, readFileSync(from, "utf8").includes(NAME), from);

console.log(failed ? `\n${failed} of ${total} failed` : `\nall ${total} passed`);
process.exit(failed ? 1 : 0);
