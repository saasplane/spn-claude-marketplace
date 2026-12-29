// A language's `extends` as a link, and a language's flows (RULE.SUPPORT.SURFACE.628 to 640): a parent is named by a bare name or by a link like a
// JSON Schema `$ref`, and every step of a flow names a page the catalogue holds.
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const SRC = resolve(import.meta.dirname, "..", "..", "..", "..", "..", "src");
const { parentOf, parentName, linkedFile, checkFlows } = await import(pathToFileURL(join(SRC, "scripts", "commands", "language", "_folder.ts")).href);

let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${String(detail).slice(0, 500)}` : ""}`);
};

console.log("=== extends — a name or a link");
ok("[MKT.SCRIPTS.770] a bare name reads as itself and carries no link", parentName("base") === "base" && parentOf("base").link === null);
ok("[MKT.SCRIPTS.770] the old forms read for one release: base@1 and surface", parentName("base@1") === "base" && parentName("surface") === "base");
const internal = "dataset:spn-foundation-surface/assets/languages/base/spdl.json";
ok("[MKT.SCRIPTS.770] an internal dataset: link names the language of its folder and keeps the link", parentName(internal) === "base" && parentOf(internal).link === internal);
ok("[MKT.SCRIPTS.770] a site: link reads the same way", parentName("site:spn-foundation-surface/assets/languages/atelier/spdl.json") === "atelier");
const url = "https://example.test/artifacts/datasets/surface/assets/languages/atelier/spdl.json";
ok("[MKT.SCRIPTS.770] a full URL names the language of its folder", parentName(url) === "atelier" && parentOf(url).link === url);
ok("[MKT.SCRIPTS.770] text that is neither a name nor a link is no parent", parentName("Not A Name") === null && parentName("dataset:nothing") === null && parentName(null) === null);

const root = mkdtempSync(join(tmpdir(), "t-language-extends-"));
process.on("exit", () => rmSync(root, { recursive: true, force: true }));
mkdirSync(join(root, "ws", "repo"), { recursive: true });
// The dataset is named by its code alone, and found in whichever repository of the workspace holds it.
const held = join(root, "ws", "spn-foundation", "data", "sites", "spn-foundation-surface");
mkdirSync(join(held, "assets", "languages", "atelier"), { recursive: true });
writeFileSync(join(held, "dataset.json"), "{}");
writeFileSync(join(held, "assets", "languages", "atelier", "spdl.json"), "{}");
const link = "dataset:spn-foundation-surface/assets/languages/atelier/spdl.json";
ok("[MKT.SCRIPTS.770] an internal link resolves by the dataset's code to its file in the workspace beside the repository", linkedFile(link, join(root, "ws", "repo")) === join(held, "assets", "languages", "atelier", "spdl.json"));
ok("[MKT.SCRIPTS.770] a link whose file is not there, an old {repo}/{path} link, and a URL, resolve to no file", linkedFile("dataset:spn-foundation-surface/none/spdl.json", join(root, "ws", "repo")) === null && linkedFile("dataset:spn-foundation/data/sites/spn-foundation-surface/assets/languages/atelier/spdl.json", join(root, "ws", "repo")) === null && linkedFile(url, join(root, "ws", "repo")) === null);

console.log("=== flows — each step names a page the catalogue holds");
const catalogue = { categories: { MARKETPLACE: { PAGES: [{ code: "MARKET_ITEM" }, { code: "MARKET_SEARCH" }] }, PORTAL: { PAGES: [{ code: "HOME_APP" }] } } };
const flow = (steps, extra = {}) => ({ code: "BUY", title: "Buy", description: "A seeker buys.", steps, ...extra });
const good = { categories: { MARKETPLACE: { flows: [flow([{ page: "MARKET_SEARCH", line: "Searches." }, { page: "MARKET_ITEM", line: "Opens one." }])] } }, flows: [flow([{ page: "MARKETPLACE.MARKET_ITEM", line: "Opens one." }, { page: "PORTAL.HOME_APP", line: "Lands home." }])] };
ok("[MKT.SCRIPTS.771] a language whose flows name pages the catalogue holds has no problem", checkFlows(good, catalogue).length === 0, checkFlows(good, catalogue).join("; "));
const unknown = { categories: { MARKETPLACE: { flows: [flow([{ page: "MARKET_NOPE", line: "x" }])] } } };
ok("[MKT.SCRIPTS.771] a flow naming an unknown page is refused, naming the flow and the page", /categories\.MARKETPLACE\.flows\[0\] BUY step 1 names the page `MARKET_NOPE`/.test(checkFlows(unknown, catalogue).join("\n")), checkFlows(unknown, catalogue).join("; "));
const journey = { flows: [flow([{ page: "MARKET_ITEM", line: "x" }])] };
ok("[MKT.SCRIPTS.771] a journey must name CATEGORY.PAGE", /names no category/.test(checkFlows(journey, catalogue).join("\n")));
const bare = { categories: { PORTAL: { flows: [{ code: "X", title: "", description: "d", steps: [] }] } } };
ok("[MKT.SCRIPTS.771] a flow with no title and no steps is refused", /has no `title`/.test(checkFlows(bare, catalogue).join("\n")) && /has no steps/.test(checkFlows(bare, catalogue).join("\n")));
const prose = { categories: { PORTAL: { flows: [flow([{ page: "HOME_APP" }])] } } };
ok("[MKT.SCRIPTS.771] a step with no line is refused: a flow is never prose with directives", /says no `line`/.test(checkFlows(prose, catalogue).join("\n")));

console.log(failed ? `\n  ${failed} of ${total} FAILED` : `\n  all ${total} passed`);
process.exit(failed ? 1 : 0);
