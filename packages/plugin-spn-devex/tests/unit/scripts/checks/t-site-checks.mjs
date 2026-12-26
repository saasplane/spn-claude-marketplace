// `lib/site-checks.ts` through `doc-check`: the rules of a built site's search file (633 to 637) and of a DOCS site's pages (622). Each rule is made to
// refuse once on a small site that breaks it, and to pass once on the fixture that keeps it. The fixture is `fixtures/doc-check/site`, copied for each case.
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync, realpathSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const { siteFindings, siteOf, headerKindOf } = await import("../../../../src/scripts/lib/site-checks.ts");
const { checkDoc } = await import("../../../../src/scripts/checks/doc-check.ts");

const FIXTURE = resolve(import.meta.dirname, "../../../fixtures/doc-check/site");
let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`);
};

const roots = [];
process.on("exit", () => roots.forEach((root) => rmSync(root, { recursive: true, force: true })));
/** A fresh copy of the fixture site: its repository folder and its site folder. */
function copy() {
  const root = realpathSync(mkdtempSync(join(tmpdir(), "site-checks-")));
  roots.push(root);
  cpSync(FIXTURE, root, { recursive: true });
  return { root, site: join(root, "artifacts/public/docs") };
}
const read = (path) => JSON.parse(readFileSync(path, "utf8"));
const put = (path, data) => writeFileSync(path, `${JSON.stringify(data, null, 2)}\n`);
/** Changes one JSON file of a copy with `change`, which gets its parsed value. */
const edit = (path, change) => { const data = read(path); change(data); put(path, data); };
const said = (findings) => findings.map(([, message]) => message).join(" | ");
const refuses = (findings, id, pattern = /./) => findings.some(([, message]) => message.includes(`RULE.DEVEX.WORKSPACE.${id}`) && pattern.test(message));

console.log("=== the fixture site holds every rule");
{
  const { site } = copy();
  const found = siteFindings(site);
  ok("green: the fixture site, as gen builds it, has no finding", found.length === 0, said(found));
  ok("a built site's data file is found by its site file", siteOf(join(site, "data/search.data.json")) === site);
  ok("a file that is no data file of a site is no site's", siteOf(join(site, "pages/home.page.json")) === null);
  ok("a header's kind is read from its `type`, or its `kind` where it has no type", headerKindOf('<!-- spn:doc\n{"type": "DOMAIN_CONSTRUCT"}\n-->') === "construct" && headerKindOf('<!-- spn:doc\n{"type": "PURPOSE_WHY"}\n-->') === "purpose" && headerKindOf('<!-- spn:doc\n{"type": "REGISTER_DECISIONS"}\n-->') === "register" && headerKindOf('<!-- spn:doc\n{"kind": "face"}\n-->') === "face");
}

console.log("\n=== RULE.DEVEX.WORKSPACE.633 — a site has one search file, built in the address list's pass");
{
  const { site } = copy();
  rmSync(join(site, "data/search.data.json"));
  const red = siteFindings(site);
  ok("[RULE.DEVEX.WORKSPACE.633] refused: a site with no data/search.data.json", refuses(red, "633", /no `data\/search\.data\.json`/), said(red));
  const second = copy();
  writeFileSync(join(second.site, "data/search.data.json"), JSON.stringify({ rows: [] }));
  ok("[RULE.DEVEX.WORKSPACE.633] refused: a file with no entries, which gen did not build", refuses(siteFindings(second.site), "633", /no `entries`/));
  const third = copy();
  edit(join(third.site, "data/search.data.json"), (data) => data.entries.push({ pageCode: "OLD", path: "/gone", title: "Gone", description: "", keywords: [], anchor: null }));
  ok("[RULE.DEVEX.WORKSPACE.633] refused: an entry the address list does not hold, left by another pass", refuses(siteFindings(third.site), "633", /\/gone/));
  ok("[RULE.DEVEX.WORKSPACE.633] passed: the fixture site's one file has entries and starts", !refuses(siteFindings(copy().site), "633"));
}

console.log("\n=== RULE.DEVEX.WORKSPACE.634 — every address is indexed, or left out for a reason gen states");
{
  const { site } = copy();
  edit(join(site, "data/urls.data.json"), (data) => data.urls.push({ path: "/devex/extra", mtype: "PAGE", code: "EXTRA", file: "pages/devex/lifecycle.page.json" }));
  const red = siteFindings(site);
  ok("[RULE.DEVEX.WORKSPACE.634] refused: an address neither indexed nor left out", refuses(red, "634", /\/devex\/extra/), said(red));
  edit(join(site, "data/urls.data.json"), (data) => { data.urls.pop(); data.urls.push({ path: "/devex/categories", mtype: "INDEX" }); });
  ok("[RULE.DEVEX.WORKSPACE.634] passed: the search page and an index are left out for the reasons gen states", !refuses(siteFindings(site), "634"), said(siteFindings(site)));
  edit(join(site, "data/urls.data.json"), (data) => data.urls.push({ path: "/devex/draft", mtype: "PAGE", code: "DRAFT", file: "pages/devex/lifecycle.page.json" }));
  edit(join(site, "data/pages.data.json"), (data) => data.pages.push({ code: "DRAFT", status: "DRAFT", path: "/devex/draft" }));
  ok("[RULE.DEVEX.WORKSPACE.634] passed: a draft page is left out", !refuses(siteFindings(site), "634"), said(siteFindings(site)));
}

console.log("\n=== RULE.DEVEX.WORKSPACE.635 — a row carries its page's address by number, and no path of its own");
{
  const { site } = copy();
  edit(join(site, "data/search.data.json"), (data) => { data.entries[6].path = "/purpose/why"; });
  ok("[RULE.DEVEX.WORKSPACE.635] refused: a section row that carries a path where its page holds it", refuses(siteFindings(site), "635", /carries a `path` of its own/));
  const second = copy();
  edit(join(second.site, "data/search.data.json"), (data) => { data.entries[6].of = 99; });
  ok("[RULE.DEVEX.WORKSPACE.635] refused: an `of` that is no page row", refuses(siteFindings(second.site), "635", /no page row/));
  const third = copy();
  edit(join(third.site, "data/search.data.json"), (data) => { for (let at = 0; at < 6000; at += 1) data.entries.push({ of: 2, title: `Section ${at} ${Math.random().toString(36)}${Math.random().toString(36)}`, description: Math.random().toString(36).repeat(8), keywords: [], anchor: `s-${at}-${Math.random().toString(36)}` }); });
  ok("[RULE.DEVEX.WORKSPACE.635] refused: a file over 150 KB gzipped, naming the kinds that weigh most", refuses(siteFindings(third.site), "635", /over the 153600 limit; the kinds that weigh most: SECTION/));
  ok("[RULE.DEVEX.WORKSPACE.635] passed: the fixture's section row names its page by `of`", !refuses(siteFindings(copy().site), "635"));
}

console.log("\n=== RULE.DEVEX.WORKSPACE.636 — `starts` is generated, never written");
{
  const { site } = copy();
  edit(join(site, "data/search.data.json"), (data) => { delete data.starts; });
  ok("[RULE.DEVEX.WORKSPACE.636] refused: a file whose starts is missing", refuses(siteFindings(site), "636", /no `starts`/));
  const second = copy();
  edit(join(second.site, "data/search.data.json"), (data) => { data.starts = []; });
  ok("[RULE.DEVEX.WORKSPACE.636] refused: a starts that is empty on a site with entries", refuses(siteFindings(second.site), "636", /starts` is empty/));
  const third = copy();
  edit(join(third.site, "data/search.data.json"), (data) => { data.starts.push({ title: "My favourites", items: [{ path: "/concept", anchor: null }] }); data.starts.push({ title: "Recently visited", items: [] }); });
  const red = siteFindings(third.site);
  ok("[RULE.DEVEX.WORKSPACE.636] refused: a group written by hand, which the site's type does not generate", refuses(red, "636", /"My favourites"/), said(red));
  ok("[RULE.DEVEX.WORKSPACE.636] refused: a Recently visited group, which the browser keeps", refuses(red, "636", /kept in the browser/));
  const fourth = copy();
  edit(join(fourth.site, "data/search.data.json"), (data) => { data.starts[0].items.push({ path: "/nowhere", anchor: null }); });
  ok("[RULE.DEVEX.WORKSPACE.636] refused: a start that names no entry", refuses(siteFindings(fourth.site), "636", /\/nowhere/));
  ok("[RULE.DEVEX.WORKSPACE.636] passed: the fixture's Start here and Areas, from the docs site's type", !refuses(siteFindings(copy().site), "636"));
}

console.log("\n=== RULE.DEVEX.WORKSPACE.637 — one search unit serves the top bar and the page");
{
  const { site } = copy();
  writeFileSync(join(site, "data/page-search.data.json"), "{}\n");
  ok("[RULE.DEVEX.WORKSPACE.637] refused: a second search file beside the one", refuses(siteFindings(site), "637", /page-search\.data\.json/));
  const second = copy();
  edit(join(second.site, "spn.devex.artifact.site.json"), (data) => { data.app.layout.toolActions.push("SEARCH"); });
  ok("[RULE.DEVEX.WORKSPACE.637] refused: the top bar naming the search twice", refuses(siteFindings(second.site), "637", /twice/));
  ok("[RULE.DEVEX.WORKSPACE.637] passed: one file and one top-bar search", !refuses(siteFindings(copy().site), "637"));
}

console.log("\n=== RULE.DEVEX.WORKSPACE.622 — a DOCS site gives each file of the book one page, by the kind in its own header");
{
  const { root, site } = copy();
  writeFileSync(join(root, "docs/03-behaviors/02-extra.md"), '<!-- spn:doc\n{"type": "DOMAIN_BEHAVIORS"}\n-->\n\n# Extra\n\nA line.\n');
  ok("[RULE.DEVEX.WORKSPACE.622] refused: a book file that has no page", refuses(siteFindings(site), "622", /02-extra\.md has no page/), said(siteFindings(site)));
  const second = copy();
  edit(join(second.site, "pages/devex/lifecycle.page.json"), (data) => { data.variant = "BEHAVIORS"; });
  ok("[RULE.DEVEX.WORKSPACE.622] refused: a page made by a kind other than the one in the file's own header", refuses(siteFindings(second.site), "622", /01-lifecycle\.md is kind `construct`.*SEAT BEHAVIORS, not SEAT CONSTRUCT/), said(siteFindings(second.site)));
  const third = copy();
  writeFileSync(join(third.root, "docs/02-constructs/01-devex/02-odd.md"), '<!-- spn:doc\n{"type": "DOMAIN_CAPABILITY"}\n-->\n\n# Odd\n\nA line.\n');
  ok("[RULE.DEVEX.WORKSPACE.622] refused: a file whose kind maps to no page", refuses(siteFindings(third.site), "622", /02-odd\.md has the kind `capability`, which maps to no page/));
  const fourth = copy();
  edit(join(fourth.site, "pages/purpose/why.page.json"), (data) => { data.restates.push({ path: "docs/01-purpose/README.md", seen: "0" }); });
  ok("[RULE.DEVEX.WORKSPACE.622] refused: a page for a seat's own README, which builds no page", refuses(siteFindings(fourth.site), "622", /seat's own README/));
  ok("[RULE.DEVEX.WORKSPACE.622] passed: every file of the fixture book has its one page, and the seat READMEs have none", !refuses(siteFindings(copy().site), "622"));
}

console.log("\n=== the hook reads a site's data file as a site");
{
  const { site } = copy();
  const file = join(site, "data/search.data.json");
  const verdict = checkDoc({ tool_name: "Write", tool_input: { file_path: file, content: JSON.stringify({ rows: [] }) } });
  ok("a write of a search file with no starts is noted with its rule", !!verdict?.note && verdict.note.includes("RULE.DEVEX.WORKSPACE.633"), JSON.stringify(verdict));
  const clean = checkDoc({ tool_name: "Write", tool_input: { file_path: file, content: readFileSync(file, "utf8") } });
  ok("a write of the file as gen builds it is silent", clean === null, JSON.stringify(clean));
}

console.log(`\n${failed ? `${failed} of ${total} FAILED` : `all ${total} passed`}`);
process.exit(failed ? 1 : 0);
