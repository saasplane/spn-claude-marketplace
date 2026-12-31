// The map of every kind of Markdown, held to what it names: the contract's page types, the template files on disk and the Markdown files
// the repositories track. A tracked file of an unknown kind is a note, printed and never a failure, because a new kind is added to the
// map by whoever writes the first one.
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";
import { PLUGIN } from "../../../helpers/harness.mjs";
import { PLUGIN_TEMPLATES } from "../../../../../plugin-support-lib/src/lib/docs-tree.ts";
import { FILE_KINDS, markdownKindOf, namedTemplates, PAGE_KINDS, renderKinds } from "../../../../src/scripts/lib/markdown-kinds.ts";
import { templateFiles, templatesFor } from "../../../../src/scripts/lib/page-template.ts";

const contract = createRequire(join(PLUGIN, "package.json"))("@saasplane/support-contract-ts");
let failed = 0, total = 0;
const ok = (label, condition, detail = "") => { total += 1; if (!condition) failed += 1; console.log(`  ${condition ? "PASS" : "FAIL"}  ${label}${condition || !detail ? "" : `\n        ${detail}`}`); };

console.log("=== the map of every kind of Markdown");
const enumOf = (site) => Object.values(contract[`SPArtifact${site[0]}${site.slice(1).toLowerCase()}PageType`]);
const sites = Object.values(contract.SPArtifactSiteType);
ok("every site type of the contract stands in the map, and no other", [...new Set(PAGE_KINDS.map((one) => one.site))].sort().join() === [...sites].sort().join());
for (const site of sites) {
  const mapped = new Set(PAGE_KINDS.filter((one) => one.site === site).map((one) => one.page));
  const lacks = enumOf(site).filter((one) => !mapped.has(one)), extra = [...mapped].filter((one) => !enumOf(site).includes(one));
  ok(`${site}: every page type stands in the map, and no other`, !lacks.length && !extra.length, `lacks ${lacks.join(", ") || "none"}; extra ${extra.join(", ") || "none"}`);
}
ok("a page with words of its own names a template, and a drawn one names none", PAGE_KINDS.every((one) => (one.words === "DRAWN") === (one.templates.length === 0)),
  PAGE_KINDS.filter((one) => (one.words === "DRAWN") !== (one.templates.length === 0)).map((one) => `${one.site} ${one.page}`).join(", "));

const dir = join(PLUGIN, "src", PLUGIN_TEMPLATES);
const onDisk = templateFiles(dir), named = namedTemplates();
ok("every template the map names is on disk", named.every((one) => onDisk.includes(one)), named.filter((one) => !onDisk.includes(one)).join(", "));
ok("every template on disk is named by the map", onDisk.every((one) => named.includes(one)), onDisk.filter((one) => !named.includes(one)).join(", "));

const text = renderKinds([...onDisk, "artifacts/help/article-sample.md"]).join("\n");
const customs = text.split("`artifacts/common/custom-template.md`").length - 1;
ok("a row every site repeats is drawn once, so the custom template is named for the CUSTOM site's home and for every site", customs === 2, String(customs));
ok("the map names a sample that exists and no other", text.includes("`article-sample.md`") && !text.includes("`post-sample.md`"));
ok("a file kind with neither a template nor a command says why", FILE_KINDS.every((one) => one.templates?.length || one.from));

ok("a file a command makes is told from one you write", markdownKindOf("CLAUDE.md")?.how === "MADE" && markdownKindOf("docs/02-constructs/01-a/02-b.md")?.how === "WRITTEN");
ok("a file beside code is known by its folder, and a README keeps its own kind", [
  ["packages/a/docs/skip-list.md", "a list a package's code cites"], ["apps/a/assets/b/c.README.md", "a page a command copies out"], ["apps/a/public/content/b.md", "sample words a showcase draws"],
  ["apps/a/tests/unit/b/c.approach.md", "a fixture of a test"], ["apps/a/tests/README.md", "a repository's, an app's or a package's README"],
].every(([path, kind]) => markdownKindOf(path)?.kind === kind));
ok("a file of no known kind has none", markdownKindOf("notes-to-self.md") === null);
ok("a page is read against templates the map gives for its file", ["docs/02-constructs/01-a/02-b.md", "docs/03-behaviors/01-a/02-b.md", "docs/04-capabilities/01-a/02-b.md", "CONCEPT.md", "docs/01-purpose/01-why.md", "docs/01-purpose/README.md"]
  .every((path) => templatesFor(path).length > 0 && templatesFor(path).every((one) => markdownKindOf(path)?.templates?.includes(one))));

// The Markdown each checkout beside this one tracks.
const root = resolve(PLUGIN, "..", "..", "..");
const unknown = readdirSync(root).filter((one) => one.startsWith("spn-") && existsSync(join(root, one, ".git"))).flatMap((one) =>
  execFileSync("git", ["ls-files", "*.md"], { cwd: join(root, one), encoding: "utf8", maxBuffer: 1 << 26 }).split("\n").filter((path) => path && markdownKindOf(path) === null).map((path) => `${one}/${path}`));
for (const path of unknown) console.log(`  NOTE  ${path} is Markdown of no kind the map knows`);
console.log(failed ? `${failed} of ${total} FAILED` : `all ${total} passed`);
process.exit(failed ? 1 : 0);
