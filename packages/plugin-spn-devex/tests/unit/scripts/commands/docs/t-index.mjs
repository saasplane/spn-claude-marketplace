// `docs index write` writes the index of a repository's artifacts from the pages on disk, and `docs
// index check` compares the tree of the index that is there with those pages. Every case builds a small
// repository in a temporary folder, runs the real command through `cli.ts`, and reads the page back.
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join, relative, resolve } from "node:path";
import { PLUGIN, TEMPLATES_DIR } from "../../../../helpers/harness.mjs";
import { ARTIFACT, ARTIFACT_INDEX, CONSTRUCT_PAGES, DOCS, HUB, POCKET } from "../../../../../../plugin-support-lib/src/lib/docs-tree.ts";
import { INDEX_SCRIPT, OWN_COPY, linesFor } from "../../../../../../plugin-support-lib/src/lib/page-styles.ts";

const TOOL = resolve(PLUGIN, "src", "scripts", "cli.ts");
const BASE = mkdtempSync(join(tmpdir(), "t-docs-index-"));
process.on("exit", () => rmSync(BASE, { recursive: true, force: true }));

let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${String(detail).slice(0, 900)}` : ""}`);
};
const same = (label, got, want) => ok(label, JSON.stringify(got) === JSON.stringify(want), `got:  ${JSON.stringify(got)}\n        want: ${JSON.stringify(want)}`);

// Three versions were cut here, and the newest is not the last by its letters.
const STYLES = join(BASE, "styles");
mkdirSync(STYLES);
writeFileSync(join(STYLES, "versions.json"), JSON.stringify({ "1.0.0": {}, "1.10.0": {}, "1.2.0": {} }));
// Each cut version has the hash of each served file, as `docs styles cut` records them.
const HASHES = Object.fromEntries(["1.0.0", "1.10.0", "1.2.0"].map((version) => [version,
  { "sds-docs.css": `sha384-css${version}`, "sds-docs.js": `sha384-js${version}`, "sds-index.js": `sha384-index${version}` }]));
writeFileSync(join(STYLES, "integrity.json"), JSON.stringify(HASHES));
const NEWEST = "1.10.0";

const environment = { ...process.env, SPN_TELEMETRY: "off", SPN_WORKSPACE: BASE, SPN_STYLES: STYLES,
  SPN_TEMPLATES: TEMPLATES_DIR };
/** One run of `docs index` through the entry, typed after the subject, with its exit code and what it printed. */
const index = (args, extra = {}) => {
  try { return { code: 0, out: execFileSync(process.execPath, [TOOL, "docs", "index", ...args], { encoding: "utf8", env: { ...environment, ...extra }, stdio: "pipe" }) }; }
  catch (error) { return { code: error.status ?? 1, out: String(error.stdout ?? "") + String(error.stderr ?? "") }; }
};

const ARTIFACTS = `${DOCS}/${POCKET.artifacts}`;
// The pocket's `docs` folder holds the Concept page and one folder for each domain. A page's path in the tree
// of the index starts at the pocket, so it starts with this folder's name.
const POCKET_DOCS = `${ARTIFACTS}/${ARTIFACT.docs}`;
/** A construct page of one domain, by its path under the pocket's `docs` folder. */
const constructOf = (domain, name) => `${domain}/${CONSTRUCT_PAGES}/${name}-construct.html`;
const REPORTS = `${ARTIFACTS}/${ARTIFACT.reports}`;
const GUIDES = `${ARTIFACTS}/${ARTIFACT.guides}`;
const INDEX = `${ARTIFACTS}/${ARTIFACT_INDEX}`;

/** A page in the form every page has: its block, and the line that links the shared stylesheet. */
const page = (block, body = "") =>
  `<meta charset="utf-8">\n<title>${block.title}</title>\n<!-- spn:doc\n${JSON.stringify(block)}\n-->\n${linesFor("1.0.0").stylesheet}\n<div class="sds-page">\n${body}\n</div>\n`;
/** A page with no block, so its `<title>` is its name. */
const bare = (title) => `<meta charset="utf-8">\n<title>${title}</title>\n${linesFor("1.0.0").stylesheet}\n<div class="sds-page"></div>\n`;
/**
 * Links from an overview to construct pages, as an overview writes them. `from` is the overview's
 * folder under the pocket's `docs` folder, and each path is a page's path under that same folder.
 */
const to = (from, ...paths) => paths.map((path) => `<p><a class="sds-more" href="${relative(from, path)}#top">a construct</a></p>`).join("\n");

let made = 0;
/** A repository under the scratch folder, from a map of path to text. Its manifest names it Sample. */
const repo = (files) => {
  made += 1;
  const root = join(BASE, `spn-sample-${made}`);
  for (const [path, text] of Object.entries({ "sprepo.json": '{"type":"APPS","name":"Sample","config":null}', ...files })) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text, "utf8");
  }
  return root;
};
const read = (root, path) => readFileSync(join(root, path), "utf8");
const treeOf = (text) => JSON.parse(/<script type="application\/json" id="index-data">([\s\S]*?)<\/script>/.exec(text)[1]);
const entries = (node) => [...(node.path === undefined ? [] : [node]), ...(node.children ?? []).flatMap(entries)];
/** Every file under a folder, by its path from that folder. */
const filesUnder = (folder, from = folder) => readdirSync(folder, { withFileTypes: true }).flatMap((one) =>
  one.isDirectory() ? filesUnder(join(folder, one.name), from) : [relative(from, join(folder, one.name)).split("\\").join("/")]).sort();

// ---------------------------------------------------------------------------- a repository with areas

const overview = (id, title, body = "") => page({ id, variant: "overview", title, lenses: ["ARCHITECT"], summary: "s" }, body);
const construct = (id, title) => page({ id, variant: "construct", title, lenses: ["ARCHITECT"], status: "DONE", summary: "s" });
const guide = (title, source) => page({ id: title, variant: "guide", title, lenses: ["QA"], summary: "s", source });

const AGENT = "01-devex/02-agent", APPS = "02-support/02-apps";
const withAreas = () => repo({
  // The Concept page links every construct, and holds none: a construct sits under an overview of its own domain.
  [`${POCKET_DOCS}/${HUB}`]: overview("hub", "Concept",
    to("", constructOf(AGENT, "01-lens"), constructOf(APPS, "01-kind"))),
  [`${POCKET_DOCS}/${AGENT}/devex-agent-overview.html`]: overview("agent", "DevEx Agent",
    to(AGENT, constructOf(AGENT, "02-skill"), constructOf(AGENT, "01-lens"), constructOf(APPS, "01-kind"))),
  [`${POCKET_DOCS}/${APPS}/support-apps-kind-overview.html`]: overview("kind", "Support Apps Kind",
    to(APPS, constructOf(APPS, "02-manifest"), constructOf(APPS, "03-release"))),
  // This one links one construct that the other links too, so that construct sits here: the narrower page.
  [`${POCKET_DOCS}/${APPS}/support-apps-delivery-overview.html`]: overview("delivery", "Support Apps Delivery",
    to(APPS, constructOf(APPS, "03-release"))),
  [`${POCKET_DOCS}/concept-overview.bundled.html`]: overview("hub", "Concept"),
  [`${POCKET_DOCS}/${constructOf(AGENT, "01-lens")}`]: construct("lens", "Lens"),
  [`${POCKET_DOCS}/${constructOf(AGENT, "02-skill")}`]: construct("skill", "Skill"),
  [`${POCKET_DOCS}/${constructOf(AGENT, "03-loose")}`]: bare("Loose &amp; Free"),
  [`${POCKET_DOCS}/${constructOf(APPS, "01-kind")}`]: construct("kind", "Kind"),
  [`${POCKET_DOCS}/${constructOf(APPS, "02-manifest")}`]: construct("manifest", "Manifest"),
  [`${POCKET_DOCS}/${constructOf(APPS, "03-release")}`]: construct("release", "Release"),
  // By its file name the later guide comes first. By the guide it was produced from, it comes second.
  [`${GUIDES}/a-later-guide.html`]: guide("A Later Guide", `content/guides/pages/build/07-a-later.md`),
  [`${GUIDES}/getting-started-guide.html`]: guide("Getting Started", `content/guides/pages/build/01-getting-started.md`),
  [`${ARTIFACTS}/README.md`]: "# Artifacts\n",
});

{
  const root = withAreas();
  const before = filesUnder(root);
  const ran = index(["write", root]);
  ok("[MKT.SCRIPTS.104] the index is written, and the run exits 0", ran.code === 0 && existsSync(join(root, INDEX)), ran.out);
  same("[MKT.SCRIPTS.104] the run writes the index and no other file", filesUnder(root), [...before, INDEX].sort());
  const text = read(root, INDEX);
  const tree = treeOf(text);

  same("[MKT.SCRIPTS.104] a repository with no report has the groups Docs and Guides, and no Reports group",
    tree.groups.map((group) => group.label), ["Docs", "Guides"]);
  const pagesOnDisk = before.filter((path) => path.endsWith(".html") && !path.endsWith(".bundled.html"))
    .map((path) => path.slice(ARTIFACTS.length + 1));
  same("[MKT.SCRIPTS.104] the tree holds every page on disk once, and no bundled copy and no index",
    tree.groups.flatMap(entries).map((node) => node.path).sort(), pagesOnDisk.sort());

  const at = (path) => ({ kind: path.includes("overview") ? "overview" : "construct", path: `${ARTIFACT.docs}/${path}` });
  same("[MKT.SCRIPTS.104] Docs: the Concept page by its name, an area as a folder, a domain with one overview as the link to it, a domain with two as a folder",
    tree.groups[0].children, [
      { label: "Concept", ...at(HUB) },
      { label: "DevEx", children: [
        { label: "Agent", ...at(`${AGENT}/devex-agent-overview.html`), title: "DevEx Agent", folded: true, children: [
          { label: "Lens", ...at(constructOf(AGENT, "01-lens")) },
          { label: "Skill", ...at(constructOf(AGENT, "02-skill")) },
          { label: "Loose & Free", ...at(constructOf(AGENT, "03-loose")) }] }] },
      { label: "Support", children: [
        { label: "Apps", folded: true, children: [
          { label: "Support Apps Kind", ...at(`${APPS}/support-apps-kind-overview.html`), children: [
            { label: "Manifest", ...at(constructOf(APPS, "02-manifest")) }] },
          { label: "Support Apps Delivery", ...at(`${APPS}/support-apps-delivery-overview.html`), children: [
            { label: "Release", ...at(constructOf(APPS, "03-release")) }] },
          { label: "Kind", ...at(constructOf(APPS, "01-kind")) }] }] }]);
  const agent = tree.groups[0].children[1].children[0], apps = tree.groups[0].children[2].children[0];
  ok("[MKT.SCRIPTS.104] the domain with one overview opens a page, and the domain with two opens none",
    typeof agent.path === "string" && apps.path === undefined, JSON.stringify([agent.path, apps.path]));
  ok("[MKT.SCRIPTS.104] a page with no block is named by its `<title>`, and its kind is read from its file name",
    agent.children[2].label === "Loose & Free" && agent.children[2].kind === "construct", JSON.stringify(agent.children[2]));
  same("[MKT.SCRIPTS.104] Guides stand in the order of the guides they were produced from",
    tree.groups[1].children.map((node) => [node.label, node.kind]), [["Getting Started", "guide"], ["A Later Guide", "guide"]]);
  ok("the run says which construct no overview of its domain links", /SOFT[^\n]*01-kind-construct\.html\n[^\n]*no overview of its domain links/.test(ran.out), ran.out);

  ok("the data keeps the path to the pages empty, and no limit of tabs", tree.base === "" && !("tabs" in tree), JSON.stringify(tree).slice(0, 80));
  const lines = linesFor(NEWEST, INDEX_SCRIPT, HASHES[NEWEST]);
  ok("the page links the newest version that was cut, and loads the index's script from it",
    text.includes(lines.stylesheet) && text.includes(lines.script) && !text.includes("/1.0.0/") && !text.includes("/1.2.0/"),
    text.split("\n").filter((line) => line.includes("sds-")).slice(0, 2).join("\n"));
  ok("the page holds no slot, no footer and no note to an author of the template",
    !text.includes("{{") && !text.includes("<footer>") && !text.includes("RESTATES") && text.startsWith('<meta charset="utf-8">'), text.slice(0, 200));
  ok("the head card says the workspace and the repository's declared name", text.includes('<span class="sds-rail-place">SaaS Plane · Sample</span>'));
  ok("the line shown with scripts off points at the Concept page", text.includes(`<a href="${ARTIFACT.docs}/${HUB}">the Concept page</a>`));
  ok("the page's own block says it is the index, and a line says the page is produced",
    text.includes('"variant":"index"') && text.includes("<!-- Produced by `docs index`"));

  const again = index(["write", root]);
  ok("a second run writes the same bytes", again.code === 0 && read(root, INDEX) === text && again.out.includes("current"), again.out);
  ok("the index itself is not a page of the tree on the second run", !treeOf(read(root, INDEX)).groups.flatMap(entries).some((node) => node.path === ARTIFACT_INDEX));

  // ------------------------------------------------------------------------ check
  const checked = index(["check", root]);
  ok("[MKT.SCRIPTS.105] `check` on an index that holds every page exits 0", checked.code === 0 && checked.out.includes("current"), checked.out);

  writeFileSync(join(root, POCKET_DOCS, constructOf(AGENT, "04-new")), construct("new", "New"));
  rmSync(join(root, POCKET_DOCS, constructOf(APPS, "02-manifest")));
  const stale = index(["check", root]);
  ok("[MKT.SCRIPTS.105] `check` exits 1 where the tree and the pages disagree", stale.code === 1, stale.out);
  ok("[MKT.SCRIPTS.105] `check` lists a page the tree lacks",
    /RULE[^\n]*04-new-construct\.html\n[^\n]*lacks this page/.test(stale.out), stale.out);
  ok("[MKT.SCRIPTS.105] `check` lists an entry that has no page",
    /the entry `Manifest` has no page: [^\n]*02-manifest-construct\.html is not there/.test(stale.out), stale.out);
  ok("[MKT.SCRIPTS.105] `check` names no page that the tree and the disk agree on", !/01-lens-construct|03-release-construct/.test(stale.out), stale.out);
  ok("[MKT.SCRIPTS.105] `check` writes nothing", read(root, INDEX) === text);

  const mended = index(["write", root]);
  const after = treeOf(read(root, INDEX)).groups.flatMap(entries).map((node) => node.path);
  ok("the next `write` brings the index to the pages on disk",
    mended.code === 0 && mended.out.includes("rewrote") && after.some((path) => path.endsWith("04-new-construct.html")) && !after.some((path) => path.endsWith("02-manifest-construct.html")), mended.out);

  // A page's name changed, and no page came or went: the entries agree, so the exit code stays 0.
  const written = read(root, INDEX);
  writeFileSync(join(root, POCKET_DOCS, constructOf(AGENT, "01-lens")), construct("lens", "Lens, Named Again"));
  const renamed = index(["check", root]);
  ok("`check` says, without failing, that a name changed since the index was written",
    renamed.code === 0 && /SOFT[^\n]*index\.html\n[^\n]*not what `docs index write` writes now/.test(renamed.out) && read(root, INDEX) === written, renamed.out);
}

// ---------------------------------------------------------------------------- no index yet, and no pocket

{
  const root = withAreas();
  const before = filesUnder(root);
  const none = index(["check", root]);
  ok("[MKT.SCRIPTS.105] `check` with no index says so, exits 1 and writes none",
    none.code === 1 && none.out.includes("there is no index here") && JSON.stringify(filesUnder(root)) === JSON.stringify(before), none.out);

  const out = join(BASE, "elsewhere", ARTIFACT_INDEX);
  mkdirSync(dirname(out));
  const away = index(["write", root, "--out", out]);
  const tree = existsSync(out) ? treeOf(readFileSync(out, "utf8")) : { base: null };
  ok("`--out` writes the page elsewhere, keeps the path to the pages in `base`, and writes nothing into the repository",
    away.code === 0 && tree.base === `../spn-sample-${made}/${ARTIFACTS}/` && JSON.stringify(filesUnder(root)) === JSON.stringify(before), `${away.out}\n${tree.base}`);
}

{
  const root = repo({ [`${DOCS}/README.md`]: "# Docs\n" });
  const refused = index(["write", root]);
  ok("a repository with no artifacts pocket is refused, and nothing is written",
    refused.code === 1 && refused.out.includes(`has no ${ARTIFACTS}`) && !existsSync(join(root, ARTIFACTS)), refused.out);
}

// ---------------------------------------------------------------------------- the grammar: an action, and a path inside a repository

{
  const CHECK_USAGE = "usage: spn-devex docs index check [<path>] [--out <file>]";
  const WRITE_USAGE = "usage: spn-devex docs index write <path> [--out <file>]";
  const USAGE = `${CHECK_USAGE}\n${WRITE_USAGE.replace("usage: ", "       ")}`;
  /** The same run, from a folder: `check` with no path reads the folder it is run from. */
  const indexIn = (cwd, args) => {
    try { return { code: 0, out: execFileSync(process.execPath, [TOOL, "docs", "index", ...args], { encoding: "utf8", cwd, env: environment, stdio: "pipe" }) }; }
    catch (error) { return { code: error.status ?? 1, out: String(error.stdout ?? "") + String(error.stderr ?? "") }; }
  };
  const root = withAreas();
  const before = filesUnder(root);
  const unchanged = () => JSON.stringify(filesUnder(root)) === JSON.stringify(before);

  const none = index([]);
  ok("[MKT.SCRIPTS.111] with no action the entry prints each usage line, says an action is owed and exits 2",
    none.code === 2 && none.out === `${USAGE}\n\`docs index\` needs an action.\n`, none.out);
  const option = index([root, "--check"]);
  ok("[MKT.SCRIPTS.111] a repository where the action belongs is refused the same way, and `--check` is named as the action `check`",
    option.code === 2 && option.out === `${USAGE}\n\`docs index\` needs an action. \`--check\` is the action \`check\`.\n`, option.out);
  const alone = index([root]);
  ok("[MKT.SCRIPTS.111] a repository alone, and a word that is no action, are refused with exit 2", alone.code === 2 && index(["produce", root]).code === 2, alone.out);
  const noPath = indexIn(root, ["write"]);
  ok("[MKT.SCRIPTS.112] `write` with no path prints its usage line, says a path is owed and exits 2, from inside a repository too",
    noPath.code === 2 && noPath.out === `${WRITE_USAGE}\n\`docs index write\` needs a path.\n`, noPath.out);
  const noOption = index(["write", root, "--json"]);
  ok("an option the command does not take is refused by its name, with exit 2",
    noOption.code === 2 && noOption.out === `${WRITE_USAGE}\n\`docs index write\` does not take \`--json\`.\n`, noOption.out);
  ok("a second path is refused with exit 2", index(["write", root, root]).code === 2);
  ok("no refused run wrote a file", unchanged());
  const outside = indexIn(BASE, ["check"]);
  ok("[MKT.SCRIPTS.113] where the caller is in no repository, `check` with no path says to name one, and exits 2",
    outside.code === 2 && outside.out === `${CHECK_USAGE}\n\`docs index check\` needs a path here, because the folder it is run from is in no repository. Name a repository.\n`, outside.out);

  // A PATH INSIDE THE REPOSITORY FINDS THE REPOSITORY. One page of the pocket, handed to `write`, writes the one index.
  const fromPage = index(["write", join(root, GUIDES, "getting-started-guide.html")]);
  ok("[MKT.SCRIPTS.133] `write` handed one page of the pocket finds the repository and writes its one index",
    fromPage.code === 0 && fromPage.out.includes("wrote") && existsSync(join(root, INDEX))
      && treeOf(read(root, INDEX)).groups.flatMap(entries).some((node) => node.path.endsWith("01-lens-construct.html")), fromPage.out);
  const text = read(root, INDEX);
  const here = indexIn(root, ["check"]), inside = indexIn(join(root, GUIDES), ["check"]);
  ok("[MKT.SCRIPTS.113] `check` with no path takes the repository the caller is in, from a folder inside it too",
    here.code === 0 && here.out.includes("current") && inside.code === 0 && inside.out.includes("current"), here.out + inside.out);

  // TWO FAULTS, IN TWO FOLDERS: a construct page the tree lacks, and a guide whose page is gone.
  writeFileSync(join(root, POCKET_DOCS, constructOf(AGENT, "04-new")), construct("new", "New"));
  rmSync(join(root, GUIDES, "a-later-guide.html"));
  const whole = index(["check", root]);
  ok("known-bad: `check` of the repository reports both faults and exits 1",
    whole.code === 1 && whole.out.includes("04-new-construct.html") && whole.out.includes("the entry `A Later Guide` has no page"), whole.out);
  const guides = index(["check", join(root, GUIDES)]);
  ok("[MKT.SCRIPTS.133] `check` narrowed to the guides folder reports the entry whose page is gone from it, and nothing from the folder beside it",
    guides.code === 1 && guides.out.includes("the entry `A Later Guide` has no page") && !guides.out.includes("04-new-construct.html"), guides.out);
  const constructs = index(["check", join(root, POCKET_DOCS, AGENT)]);
  ok("[MKT.SCRIPTS.133] and narrowed to one domain's folder it reports the page the tree lacks, and not the guide",
    constructs.code === 1 && constructs.out.includes("04-new-construct.html") && !constructs.out.includes("A Later Guide"), constructs.out);
  const clean = index(["check", join(root, POCKET_DOCS, APPS)]);
  ok("[MKT.SCRIPTS.133] narrowed to a folder with no fault it reports neither fault, and exits 0",
    clean.code === 0 && !clean.out.includes("RULE") && !clean.out.includes("04-new-construct.html") && !clean.out.includes("A Later Guide"), clean.out);
  const onePage = index(["check", join(root, POCKET_DOCS, HUB)]);
  ok("[MKT.SCRIPTS.133] narrowed to one page that has its entry it says the tree and the page agree, and exits 0",
    onePage.code === 0 && onePage.out.includes("agree") && !onePage.out.includes("RULE"), onePage.out);
  ok("no `check` wrote a byte", read(root, INDEX) === text);

  const beside = index(["write", join(root, ARTIFACTS, "README.md")]);
  ok("a file of the pocket that is no page still names the pocket, so `write` writes the index", beside.code === 0 && beside.out.includes("rewrote"), beside.out);
  mkdirSync(join(root, DOCS, "scratch"));
  const written = read(root, INDEX);
  writeFileSync(join(root, POCKET_DOCS, constructOf(AGENT, "05-newer")), construct("newer", "Newer"));
  const away = index(["write", join(root, DOCS, "scratch")]);
  ok("a path of the repository that holds no page of the pocket and no index feeds nothing, so `write` says so and writes nothing",
    away.code === 0 && away.out.includes("nothing to write") && read(root, INDEX) === written, away.out);
}

// ---------------------------------------------------------------------------- no areas, and reports

{
  const report = (title) => page({ id: title, variant: "report", title, lenses: ["LEAD"], summary: "s" });
  const root = repo({
    [`${POCKET_DOCS}/${HUB}`]: overview("hub", "Concept"),
    [`${POCKET_DOCS}/02-core/core-overview.html`]: overview("core", "Core", to("02-core", constructOf("02-core", "01-runtime"))),
    // Two overviews sit in one domain's folder, and the name of the second says nothing of that folder.
    [`${POCKET_DOCS}/04-server/server-overview.html`]: overview("server", "Server",
      to("04-server", constructOf("04-server", "01-boot"), constructOf("04-server", "02-entry"))),
    [`${POCKET_DOCS}/04-server/framework-overview.html`]: overview("framework", "Framework", to("04-server", constructOf("04-server", "02-entry"))),
    // This one links constructs of two domains, so it sits beside the Concept page and is listed after it.
    [`${POCKET_DOCS}/sample-overview.html`]: overview("sample", "Sample",
      to("", constructOf("02-core", "01-runtime"), constructOf("04-server", "01-boot"))),
    [`${POCKET_DOCS}/${constructOf("02-core", "01-runtime")}`]: construct("runtime", "Runtime"),
    [`${POCKET_DOCS}/${constructOf("04-server", "01-boot")}`]: construct("boot", "Service Boot"),
    [`${POCKET_DOCS}/${constructOf("04-server", "02-entry")}`]: construct("entry", "Entry"),
    [`${POCKET_DOCS}/${constructOf("09-no-overview", "01-alone")}`]: construct("alone", "Alone"),
    [`${REPORTS}/tests-report.html`]: report("Tests report"),
    [`${REPORTS}/audit-report.html`]: report("Audit report"),
    [`${ARTIFACTS}/loose/odd-page.html`]: bare("Odd"),
  });
  const ran = index(["write", root]);
  const tree = ran.code === 0 ? treeOf(read(root, INDEX)) : { groups: [] };
  same("[MKT.SCRIPTS.104] a repository with reports and no guide page has the groups Docs and Reports",
    tree.groups.map((group) => group.label), ["Docs", "Reports"]);
  const shape = (node) => (node.children ? { [node.label + (node.path ? " →" : "")]: node.children.map(shape) } : node.label);
  same("[MKT.SCRIPTS.104] with no areas the domains sit under Docs, and each overview is listed by its own name",
    tree.groups[0]?.children.map(shape), [
      "Concept", "Sample",
      { "Core →": ["Runtime"] },
      { "Server": [{ "Server →": ["Service Boot"] }, { "Framework →": ["Entry"] }] },
      { "No overview": ["Alone"] },
      "Odd"]);
  same("[MKT.SCRIPTS.104] the reports stand in the order of their paths", tree.groups[1]?.children.map((node) => node.label), ["Audit report", "Tests report"]);
  ok("[MKT.SCRIPTS.104] no entry of the tree reads Overview", !tree.groups.flatMap(entries).some((node) => node.label === "Overview"));
  ok("the run says which overview sits beside the Concept page, and which page the tree has no place for",
    /sample-overview\.html\n[^\n]*beside the Concept page[^\n]*links constructs of 2 folder/.test(ran.out) && /odd-page\.html\n[^\n]*listed last under Docs/.test(ran.out), ran.out);

  const docsGroup = tree.groups[0]?.children ?? [];
  const pathsOf = (node) => [node.path ?? null, ...(node.children ?? []).map((child) => child.path)];
  same("[MKT.SCRIPTS.110] a domain's folder with one overview is the link to that overview, and the pages of its constructs folder sit under it",
    pathsOf(docsGroup[2] ?? {}), [`${ARTIFACT.docs}/02-core/core-overview.html`, `${ARTIFACT.docs}/${constructOf("02-core", "01-runtime")}`]);
  same("[MKT.SCRIPTS.110] a domain's folder with two overviews is a folder, and each construct sits under the overview of that folder that links it",
    [docsGroup[3]?.path ?? null, ...(docsGroup[3]?.children ?? []).map(pathsOf)],
    [null, [`${ARTIFACT.docs}/04-server/server-overview.html`, `${ARTIFACT.docs}/${constructOf("04-server", "01-boot")}`],
      [`${ARTIFACT.docs}/04-server/framework-overview.html`, `${ARTIFACT.docs}/${constructOf("04-server", "02-entry")}`]]);
  same("[MKT.SCRIPTS.110] an overview beside the Concept page is listed after the Concept page, and it holds nothing",
    docsGroup.slice(0, 2), [{ label: "Concept", kind: "overview", path: `${ARTIFACT.docs}/${HUB}` },
      { label: "Sample", kind: "overview", path: `${ARTIFACT.docs}/sample-overview.html` }]);
}

// ---------------------------------------------------------------------------- the folders are the outline

{
  const root = repo({
    [`${POCKET_DOCS}/${HUB}`]: overview("hub", "Concept"),
    // The name of this overview names no folder and its page links no construct. Its folder is its domain.
    [`${POCKET_DOCS}/01-one/anything-overview.html`]: overview("anything", "Anything"),
    [`${POCKET_DOCS}/${constructOf("01-one", "01-first")}`]: construct("first", "First"),
    // The second overview of this domain links a construct of the other domain alone, so it holds nothing.
    [`${POCKET_DOCS}/02-two/near-overview.html`]: overview("near", "Near", to("02-two", constructOf("02-two", "01-second"))),
    [`${POCKET_DOCS}/02-two/far-overview.html`]: overview("far", "Far", to("02-two", constructOf("01-one", "01-first"))),
    [`${POCKET_DOCS}/${constructOf("02-two", "01-second")}`]: construct("second", "Second"),
    [`${POCKET_DOCS}/${constructOf("02-two", "02-third")}`]: construct("third", "Third"),
    // A construct page beside its domain's overviews, and a page in a folder below a constructs folder.
    [`${POCKET_DOCS}/02-two/03-stray-construct.html`]: construct("stray", "Stray"),
    [`${POCKET_DOCS}/02-two/${CONSTRUCT_PAGES}/deeper/04-deep-construct.html`]: construct("deep", "Deep"),
    // Two folders directly in the pocket that its set does not hold, each with one page.
    [`${ARTIFACTS}/probe-overviews/left-overview.html`]: overview("left", "Left Overview"),
    [`${ARTIFACTS}/${CONSTRUCT_PAGES}/01-one/02-left-construct.html`]: construct("left", "Left Construct"),
  });
  const ran = index(["write", root]);
  const tree = ran.code === 0 ? treeOf(read(root, INDEX)) : { groups: [] };
  const shape = (node) => (node.children ? { [node.label + (node.path ? " →" : "")]: node.children.map(shape) } : node.label);
  same("[MKT.SCRIPTS.110] the outline is read from the folders: an overview belongs to the domain whose folder holds it, whatever it links",
    tree.groups[0]?.children.map(shape), [
      "Concept",
      { "One →": ["First"] },
      { "Two": [{ "Near →": ["Second"] }, "Far", "Third"] },
      "Left Construct", "Stray", "Deep", "Left Overview"]);
  ok("[MKT.SCRIPTS.110] the run says which construct no overview of its domain links",
    /01-first-construct\.html\n[^\n]*no overview of its domain links/.test(ran.out) && /02-third-construct\.html\n[^\n]*no overview of its domain links/.test(ran.out)
      && !/01-second-construct\.html\n[^\n]*no overview/.test(ran.out), ran.out);
  ok("[MKT.SCRIPTS.110] a page outside a domain's folder, or beside its overviews, or below its constructs folder is listed last and named",
    ["left-overview", "02-left-construct", "03-stray-construct", "04-deep-construct"]
      .every((name) => new RegExp(`${name}\\.html\\n[^\\n]*listed last under Docs`).test(ran.out)), ran.out);
  same("[MKT.SCRIPTS.110] every page is in the tree once", tree.groups.flatMap(entries).map((node) => node.path).sort(),
    filesUnder(join(root, ARTIFACTS)).filter((path) => path.endsWith(".html") && path !== ARTIFACT_INDEX).sort());
}

// ---------------------------------------------------------------------------- a template of the form before

{
  const root = withAreas();
  const templates = join(BASE, "templates-before");
  mkdirSync(join(templates, "docs", "pages"), { recursive: true });
  writeFileSync(join(templates, "docs", "pages", "index-template.html"), "<title>Index</title>\n<style>.tree{}</style>\n<div class=\"index\"></div>\n");
  const refused = index(["write", root], { SPN_TEMPLATES: templates });
  ok("a template that links no shared stylesheet is refused in the one wording, and no index is written",
    refused.code === 1 && refused.out.includes(OWN_COPY) && !existsSync(join(root, INDEX)), refused.out);

  const none = join(BASE, "styles-none");
  mkdirSync(none);
  const unpinned = join(BASE, "styles-unpinned");
  mkdirSync(unpinned);
  writeFileSync(join(unpinned, "versions.json"), JSON.stringify({ "4.0.0": {} }));
  const noHash = index(["write", root], { SPN_STYLES: unpinned });
  ok("[MKT.SCRIPTS.178] a version with no integrity hash is refused by name, and no index is written",
    noHash.code === 1 && noHash.out.includes("version 4.0.0 has no integrity hash") && !existsSync(join(root, INDEX)), noHash.out);
  const uncut = index(["write", root], { SPN_STYLES: none });
  ok("with no version cut the command stops and writes no index",
    uncut.code === 1 && uncut.out.includes("no version of the shared styles was cut") && !existsSync(join(root, INDEX)), uncut.out);
}

console.log("\n=== the head card opens the index itself, at its default page");
{
  const root = withAreas();
  index(["write", root]);
  const text = read(root, INDEX);
  ok("the head card sits at the top of the side and links the index file itself, with no hash, named by the repository",
    text.includes(`<aside class="sds-index-side" id="index-side">\n    <div class="sds-rail-head">\n      <a class="sds-rail-brand" href="index.html"`)
      && text.includes(`<span class="sds-rail-name">${basename(root)}</span>`) && !text.includes("sds-home"));
  const away = join(BASE, "elsewhere-back", ARTIFACT_INDEX);
  mkdirSync(dirname(away));
  index(["write", root, "--out", away]);
  ok("written elsewhere, the Concept page is the link in the note of a page whose script does not run, by its path from where the page sits",
    readFileSync(away, "utf8").includes(`Start at <a href="${relative(dirname(away), join(root, POCKET_DOCS, HUB))}">the Concept page</a>`));
  const bare = repo({ [`${POCKET_DOCS}/${AGENT}/devex-agent-overview.html`]: overview("agent", "DevEx Agent"), [`${ARTIFACTS}/README.md`]: "# Artifacts\n" });
  index(["write", bare]);
  ok("a repository with no Concept page: the note names the first page of the tree, and no other way back is drawn",
    !read(bare, INDEX).includes("sds-home") && read(bare, INDEX).includes(`Start at <a href="${ARTIFACT.docs}/${AGENT}/devex-agent-overview.html">the Concept page</a>`));
}

console.log("\n=== an arc's samples index (RULE.DEVEX.WORKSPACE.520)");
{
  const samples = join(BASE, "samples-ws", "041-probe", "notes", "N001", "samples");
  const page = (title) => `<!doctype html><title>${title}</title><p>${title}</p>`;
  const put = (path, text) => { mkdirSync(dirname(join(samples, path)), { recursive: true }); writeFileSync(join(samples, path), text); };
  put("drawn-on-an-app/landing-in-stone.html", page("Landing in Stone"));
  put("drawn-on-an-app/landing-in-daylight.html", page("Landing in Daylight"));
  put("read-from-a-reference/strand.html", page("Strand, read"));
  put("how-the-agent-works.html", page("How the agent works"));
  const written = index(["write", samples]);
  const file = join(samples, ARTIFACT_INDEX);
  const data = existsSync(file) ? JSON.parse(/<script type="application\/json" id="index-data">([\s\S]*?)<\/script>/.exec(readFileSync(file, "utf8"))?.[1] ?? "null") : null;
  ok("[RULE.DEVEX.WORKSPACE.520] `docs index write` on an arc's samples folder writes samples/index.html from the pages on disk", written.code === 0 && existsSync(file) && data !== null, written.out);
  same("[RULE.DEVEX.WORKSPACE.520] the tree groups the pages by the folder each sits in, the pages directly in samples/ first", (data?.groups ?? []).map((group) => [group.label, group.children.map((child) => child.path)]), [
    ["Samples", ["how-the-agent-works.html"]],
    ["Drawn on an app", ["drawn-on-an-app/landing-in-daylight.html", "drawn-on-an-app/landing-in-stone.html"]],
    ["Read from a reference", ["read-from-a-reference/strand.html"]],
  ]);
  ok("[RULE.DEVEX.WORKSPACE.520] the page is named by its own title, and the index lists no page of itself", (data?.groups ?? []).flatMap((group) => group.children).map((child) => child.label).includes("Landing in Stone") && !JSON.stringify(data).includes(ARTIFACT_INDEX));
  const check = index(["check", samples]);
  ok("[RULE.DEVEX.WORKSPACE.520] `docs index check` reads the written index as current", check.code === 0 && check.out.includes("current"), check.out);
  put("drawn-on-an-app/landing-in-slate.html", page("Landing in Slate"));
  const stale = index(["check", samples]);
  ok("[RULE.DEVEX.WORKSPACE.520] red: a page added since the index was written is reported, and `check` writes nothing", stale.code !== 0 && stale.out.includes("landing-in-slate.html") && !readFileSync(file, "utf8").includes("Slate"), stale.out);
  const empty = join(BASE, "samples-ws", "042-probe", "notes", "N001", "samples");
  mkdirSync(empty, { recursive: true });
  const none = index(["write", empty]);
  ok("[RULE.DEVEX.WORKSPACE.520] red: a samples folder with no page has nothing to list, and no index is written", none.code !== 0 && none.out.includes("holds no page") && !existsSync(join(empty, ARTIFACT_INDEX)), none.out);
}

console.log(failed ? `\n  ${failed} of ${total} FAILED` : `\n  all ${total} passed`);
process.exit(failed ? 1 : 0);
