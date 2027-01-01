// `spn-surface language samples write` — the samples of a design language, drawn the same way for every language.
//
//     spn-surface language samples write <language> [--out <dir>] [--book <folder>] [--spec <file>] [--catalogue <folder>] [--template <file>]
//                                        [--assets <folder>] [--ds <version>] [--app <package> | --theme <file>] [--only <text>]
//
// It reads the language's folder (`docs/specs/surface/languages/<language>/` of the repository: `spdl.json` and `assets/`; the older
// place for one release; `surface` is read as `base`) and the surface catalogue's folder, and for each
// category the language serves it draws the samples home's shape (RULE.SUPPORT.SURFACE.643): the Layouts as one page of tabs, each
// page kind in its family's folder with its cases on the Case switch, each container and widget family as one page drawing every kind and case
// at once, and Media, Motion and Words. Each screen is a tree of the design system's units, carrying its category, with the words of `--words <file>`, drawn by `spnutils apps surface render` for light and dark and for a desktop, a tablet and a phone, in the design
// system's default theme, or an app's with `--app <package>`, or a theme file's with `--theme <file>`. A picture a tree names by its language
// and path is copied beside the pages (RULE.SUPPORT.SURFACE.644). A unit the design system has not built is drawn as the planned mark, and its note says
// which unit it needs. It writes each page in the surface page template, its index and the home's `index.html` under `--out`, which is
// `docs/artifacts/public/surface/<language>/` of the book unless named. The same spec and catalogue write the same files, so a second run changes nothing.
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, unlinkSync, writeFileSync } from "node:fs";
import { basename, dirname, join, relative, resolve } from "node:path";
import { DOCS, surfacePagesDir } from "../../../../../plugin-support-lib/src/lib/docs-tree.ts";
import { type Action, FLAG, UsageFault, VALUE, readWords } from "../../../../../plugin-support-lib/src/lib/command.ts";
import { readCarriedCatalogue, specsRoot } from "../catalogue/show.ts";
import { surfaceShell } from "../page/copy.ts";
import { bookFrom, datasetFolder, findLanguage, loadData, type LanguageData } from "./_folder.ts";
import { unnamedTypes } from "./_trees/data.ts";
import { INDEX_SHELL } from "./_trees/index-shell.ts";
import { type Catalogue, type Spec, localize, pagesOf, probe, run as draw, screensOf, wrapperOf } from "./_trees/draw.ts";
import { picturesOf, siteTrees } from "./_trees/site-trees.ts";
import { setDs } from "./_trees/kit.ts";
import { setMedia, memberOf } from "./_trees/media.ts";
import { APP_WORDS, useWords } from "./_trees/words.ts";
import { installedVersion } from "./_trees/render.ts";
import { installedNodes, resolveLanguage } from "./resolve.ts";

export const describe = "Draw a design language's samples home: Shared, then each category's layouts, pages, containers, widgets, media, motion and words, in the surface page template";
export const usage = "<language> [--out <dir>] [--words <file>] [--book <folder>] [--spec <file>] [--catalogue <folder>] [--template <file>] [--assets <folder>] [--ds <version>] [--app <package> | --theme <file>] [--only <text>]";

/**
 * The words the trees draw, `{ categories: { <CATEGORY>: { words, navigation } } }`: `--words <file>`, else the words file this
 * plugin carries beside its copy of the base language. A language holds no samples.json now, so none is read from one.
 */
function readWordsFile(file: string | undefined): unknown {
  const carried = join(specsRoot(), "languages", "base", "samples.json");
  const at = file ? resolve(file) : carried;
  if (file && !existsSync(at)) throw new UsageFault(`found no words file at ${file}.`);
  if (!existsSync(at)) throw new UsageFault("found no words for the trees: name them with `--words <file>`.");
  return JSON.parse(readFileSync(at, "utf8"));
}

function write(args: string[]): number {
  const words = readWords(args, { out: VALUE, words: VALUE, book: VALUE, spec: VALUE, catalogue: VALUE, template: VALUE, assets: VALUE, ds: VALUE, app: VALUE, theme: VALUE, only: VALUE, place: VALUE, quiet: FLAG });
  if (words.value("app") && words.value("theme")) throw new UsageFault("takes `--app <package>` or `--theme <file>`, never both: a sample wears one theme.");
  if (words.paths.length !== 1 || !/^[a-z][a-z0-9-]*$/.test(words.paths[0])) throw new UsageFault("takes one language, by its name, such as `base`.");
  const asked = words.paths[0];
  const book = words.value("book") ? resolve(words.value("book") as string) : bookFrom(process.cwd());
  const located = findLanguage(asked, book, words.value("spec"));
  const language = located?.name ?? asked;
  const specFile = located?.spec ?? "";
  for (const note of located?.notes ?? []) console.log(note);
  if (!specFile || !existsSync(specFile)) throw new UsageFault(`found no spec for \`${language}\`; name it with \`--spec <file>\` or the book with \`--book <folder>\`.`);
  const catalogueFolder = words.value("catalogue") ? resolve(words.value("catalogue") as string) : join(specsRoot(), "catalogue");
  const catalogue = readCarriedCatalogue(catalogueFolder) as unknown as Catalogue | null;
  if (!catalogue) throw new UsageFault(`found no catalogue at ${catalogueFolder}; name its folder with \`--catalogue <folder>\`.`);
  const out = resolve(words.value("out") ?? (book ? join(surfacePagesDir(join(book, DOCS)), language) : ""));
  if (!out || out === resolve("/")) throw new UsageFault("needs `--out <dir>`, because no book was found to put the samples in.");
  const shell = surfaceShell(words.value("template"));
  const spec = JSON.parse(readFileSync(specFile, "utf8")) as Spec;
  const quiet = words.given("quiet");
  // The words the trees draw come from `--words <file>`; a language holds no samples.json now. The records are a dataset's: none here.
  const options: Parameters<typeof draw>[0] & { data: ReturnType<typeof loadData>["data"] | null } = {
    indexShell: INDEX_SHELL, language, catalogue, spec, out, template: shell, ds: words.value("ds") ?? installedVersion(), theme: { app: words.value("app") ?? null, theme: words.value("theme") ? resolve(words.value("theme") as string) : null },
    assets: words.value("assets") ? resolve(words.value("assets") as string) : null, place: words.value("place") ?? `SaaS Plane · ${book ? resolve(book).split("/").pop() : language}`,
    only: words.value("only"), log: (line) => { if (!quiet) console.log(line); },
    data: located?.folder && (existsSync(join(located.folder, "data")) || existsSync(join(located.folder, "dataset.json"))) ? loadData(located.folder).data : null,
    words: readWordsFile(words.value("words")),
    languageFolder: located?.folder ?? null,
    assetFile: (name, path) => {
      const folder = resolveLanguage(name, book, name === language ? [] : installedNodes(book ?? process.cwd())).found;
      return folder ? join(folder, "assets", path) : null;
    },
  };
  const result = draw(options);
  console.log(`OK ${out}: ${result.pages} pages, ${result.entries} sections, ${result.planned} planned`);
  for (const [category, parts] of Object.entries(result.byCategory)) console.log(`  ${category}: ${Object.entries(parts).map(([part, count]) => `${part.toLowerCase()} ${count}`).join(", ")}`);
  const unnamed = unnamedTypes(options.data ?? null);
  if (unnamed.length) console.log(`  unnamed: ${unnamed.join(", ")} (no catalogue widget; drawn as a table)`);
  return 0;
}

const SURFACE_PAGE_SUFFIX = ".surface.json";
/** The key gen names a screen's tree file by: its path below `pages/`, less the suffix, in lower case with hyphens. */
const keyOf = (below: string): string => below.replace(/([a-z])([A-Z])/g, "$1-$2").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "item";

function listSurfacePages(dir: string): string[] {
  const found: string[] = [];
  for (const entry of existsSync(dir) ? readdirSync(dir, { withFileTypes: true }) : []) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) found.push(...listSurfacePages(full));
    else if (entry.name.endsWith(SURFACE_PAGE_SUFFIX)) found.push(full);
  }
  return found.sort();
}

/**
 * The records of a screen's `dataset:<code>/<file>` links, the dataset named by its code alone and found in the site's repository or the
 * workspace beside it (`data/datasets/<code>/` or `data/sites/<code>/`), as the data a drawer takes.
 */
function recordsOf(repoRoot: string, links: string[], where: string): LanguageData {
  const files: LanguageData["files"] = {};
  for (const link of links) {
    const found = /^dataset:([a-z0-9]+(?:-[a-z0-9]+)*)\/(.+)$/.exec(link);
    if (!found) throw new UsageFault(`${where}: \`${link}\` is no \`dataset:<code>/<file>\` link.`);
    const folder = datasetFolder(found[1], repoRoot);
    if (folder === null) throw new UsageFault(`${where}: ${link} names the dataset '${found[1]}', which no repository of the workspace holds.`);
    const file = join(folder, ...found[2].split("/"));
    if (!existsSync(file)) throw new UsageFault(`${where}: ${link} reaches no file (${relative(repoRoot, file)}).`);
    const stem = found[2].replace(/^.*\//, "").replace(/\.json$/, "");
    files[stem] = JSON.parse(readFileSync(file, "utf8"));
  }
  return { folder: repoRoot, index: null, files, types: {}, assets: null, sources: null };
}

export const treesDescribe = "Compose one tree for each surface page file of a Surface site, from its language, its page kind and the records its dataset links name";
export const treesUsage = "<language> --site <site folder> --out <dir> [--words <file>] [--book <folder>] [--spec <file>] [--catalogue <folder>] [--ds <version>]";

/**
 * `language samples trees`: for each `pages/<name>.surface.json` of the site, the tree gen reads with `--surface-trees <dir>`, written to
 * `<dir>/<language>/<name>.tree.json` (the name is the file's path below `pages/`, in lower case with hyphens). The page is the catalogue's
 * `<CATEGORY>.<KIND>`; the records are the data of the linked dataset files, so the tree shows them and never made-up words.
 */
/** The repository a site folder sits in: `<repository>/data/sites/<code>`, or the older `<repository>/<folder>/<code>`. */
function repositoryOfSite(siteDir: string): string {
  const sites = dirname(siteDir);
  return basename(sites) === "sites" && basename(dirname(sites)) === "data" ? dirname(dirname(sites)) : dirname(sites);
}

function trees(args: string[]): number {
  const words = readWords(args, { site: VALUE, out: VALUE, words: VALUE, book: VALUE, spec: VALUE, catalogue: VALUE, ds: VALUE, quiet: FLAG });
  if (words.paths.length !== 1 || !/^[a-z][a-z0-9-]*$/.test(words.paths[0])) throw new UsageFault("takes one language, by its name, such as `base`.");
  const site = words.value("site"), out = words.value("out");
  if (!site || !out) throw new UsageFault("needs `--site <site folder>` and `--out <dir>`.");
  const siteDir = resolve(site), repoRoot = repositoryOfSite(siteDir);
  const book = words.value("book") ? resolve(words.value("book") as string) : bookFrom(repoRoot);
  const located = findLanguage(words.paths[0], book ?? repoRoot, words.value("spec"));
  if (!located || !existsSync(located.spec)) throw new UsageFault(`found no spec for \`${words.paths[0]}\`; name it with \`--spec <file>\` or the book with \`--book <folder>\`.`);
  const catalogueFolder = words.value("catalogue") ? resolve(words.value("catalogue") as string) : join(specsRoot(), "catalogue");
  const catalogue = readCarriedCatalogue(catalogueFolder) as unknown as Catalogue | null;
  if (!catalogue) throw new UsageFault(`found no catalogue at ${catalogueFolder}; name its folder with \`--catalogue <folder>\`.`);
  const wordsFile = readWordsFile(words.value("words"));
  const spec = JSON.parse(readFileSync(located.spec, "utf8")) as Spec;
  const ds = words.value("ds") ?? installedVersion();
  const pagesDir = join(siteDir, "pages");
  let written = 0;
  for (const file of listSurfacePages(pagesDir)) {
    const below = relative(pagesDir, file).slice(0, -SURFACE_PAGE_SUFFIX.length);
    const where = relative(repoRoot, file);
    const source = JSON.parse(readFileSync(file, "utf8")) as { page?: string; records?: string[] };
    const parts = /^([A-Z][A-Z0-9_]*)\.([A-Z][A-Z0-9_]*)$/.exec(String(source.page));
    if (!parts) throw new UsageFault(`${where}: the page \`${String(source.page)}\` is no \`<CATEGORY>.<KIND>\`.`);
    const data = recordsOf(repoRoot, source.records ?? [], where);
    setDs(ds);
    setMedia(located.name, located.folder, data);
    useWords(wordsFile);
    const options = { indexShell: "", language: located.name, catalogue, spec, out: "", template: "", ds, theme: { app: null, theme: undefined }, assets: null, place: "", only: null, log: () => undefined, languageFolder: located.folder, data } as unknown as Parameters<typeof draw>[0];
    const page = pagesOf(options).find((one) => one.category === parts[1] && one.kinds.includes(parts[2]));
    if (!page) throw new UsageFault(`${where}: the catalogue draws no page kind ${parts[2]} in ${parts[1]}, or the language does not serve it.`);
    if (page.family === "app") {
      const org = APP_WORDS[page.category]?.org ?? "";
      const person = memberOf(org);
      const from: Array<[string, string]> = [["Lumen Labs", org], ["lumenlabs.example", `${org.toLowerCase().replace(/[^a-z0-9]+/g, "")}.example`], ["Dana Lee", person], ["Dana", person.split(" ")[0] ?? ""]];
      for (const screen of screensOf(page)) for (const entry of screen.entries) entry.node = localize(entry.node, from);
    }
    const screen = screensOf(page)[0];
    const tree = { category: page.category, ...wrapperOf(page, screen.entries.map((entry) => entry.node), screen.layout) };
    const target = join(resolve(out), located.name, `${keyOf(below)}.tree.json`);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, `${JSON.stringify(tree)}\n`, "utf8");
    written += 1;
    if (!words.given("quiet")) console.log(`wrote ${relative(process.cwd(), target)}`);
  }
  console.log(`OK ${resolve(out)}: ${written} trees`);
  return 0;
}

export const siteDescribe = "Draw the category pages of a language's own Surface site: a stored tree for each layout, page kind and case, container, widget, media, motion and words, and the pictures they name, as assets of the site";
export const siteUsage = "<language> --site <site folder> [--words <file>] [--book <folder>] [--spec <file>] [--catalogue <folder>] [--ds <version>]";

/** The folders of the site this command owns whole: a file here that no drawing names any more is removed. */
const SITE_TREES = "assets/trees/catalogue";
const SITE_PICTURES = "assets/language";
const SITE_SOURCE = "spn-surface language samples site";

const filesBelow = (dir: string): string[] => (existsSync(dir) ? readdirSync(dir, { withFileTypes: true }).flatMap((one) => (one.isDirectory() ? filesBelow(join(dir, one.name)) : [join(dir, one.name)])) : []);

/**
 * `language samples site`: the drawings of the site's category pages (RULE.SUPPORT.SURFACE.643), each written as the contract's tree to
 * `assets/trees/catalogue/<category>/<part>/<kind>/<n>-<case>.tree.json`, each picture to `assets/language/<language>/<path>`, and both listed in
 * the site's `assets.json`. `spnutils data site refresh <code>` then places each on its page. The same inputs write the same files.
 */
function site(args: string[]): number {
  const words = readWords(args, { site: VALUE, words: VALUE, book: VALUE, spec: VALUE, catalogue: VALUE, ds: VALUE, quiet: FLAG });
  if (words.paths.length !== 1 || !/^[a-z][a-z0-9-]*$/.test(words.paths[0])) throw new UsageFault("takes one language, by its name, such as `base`.");
  if (!words.value("site")) throw new UsageFault("needs `--site <site folder>`.");
  const siteDir = resolve(words.value("site") as string);
  const listFile = join(siteDir, "assets.json");
  if (!existsSync(listFile)) throw new UsageFault(`${relative(process.cwd(), siteDir)} is no site: it holds no assets.json.`);
  const repoRoot = repositoryOfSite(siteDir);
  const book = words.value("book") ? resolve(words.value("book") as string) : bookFrom(repoRoot);
  const located = findLanguage(words.paths[0], book ?? repoRoot, words.value("spec"));
  if (!located || !existsSync(located.spec)) throw new UsageFault(`found no spec for \`${words.paths[0]}\`; name it with \`--spec <file>\` or the book with \`--book <folder>\`.`);
  const catalogueFolder = words.value("catalogue") ? resolve(words.value("catalogue") as string) : join(specsRoot(), "catalogue");
  const catalogue = readCarriedCatalogue(catalogueFolder) as unknown as Catalogue | null;
  if (!catalogue) throw new UsageFault(`found no catalogue at ${catalogueFolder}; name its folder with \`--catalogue <folder>\`.`);
  const spec = JSON.parse(readFileSync(located.spec, "utf8")) as Spec;
  const ds = words.value("ds") ?? installedVersion();
  const held = located.folder && (existsSync(join(located.folder, "data")) || existsSync(join(located.folder, "dataset.json"))) ? loadData(located.folder).data : null;
  const log = (line: string): void => { if (!words.given("quiet")) console.log(line); };
  setDs(ds);
  setMedia(located.name, located.folder, held);
  useWords(readWordsFile(words.value("words")));
  const options = { indexShell: "", language: located.name, catalogue, spec, out: "", template: "", ds, theme: { app: null, theme: null }, assets: null, place: "", only: null, log, languageFolder: located.folder, data: held } as Parameters<typeof draw>[0];
  const pages = pagesOf(options).filter((page) => page.category !== "SHARED");
  for (const page of pages) if (page.family === "app") {
    const org = APP_WORDS[page.category]?.org ?? "";
    const person = memberOf(org);
    const from: Array<[string, string]> = [["Lumen Labs", org], ["lumenlabs.example", `${org.toLowerCase().replace(/[^a-z0-9]+/g, "")}.example`], ["Dana Lee", person], ["Dana", person.split(" ")[0] ?? ""]];
    for (const screen of screensOf(page)) for (const entry of screen.entries) entry.node = localize(entry.node, from);
  }
  // Each section is drawn once, so a unit that will not draw never reaches a page. Before a version is released the render cannot read
  // it: the drawings are written all the same, and the line says they were not tried.
  try { probe(pages, options); } catch (error) {
    if (!/cannot be read from the registry/.test(String(error))) throw error;
    console.log(`the design system ${ds} is not in the registry, so the drawings were not tried: look at each page of the site`);
  }
  const { trees: made, skipped } = siteTrees(pages, catalogue);
  const pictures = picturesOf(made);
  const listed: Array<{ id: string; path: string; source: string; licence: string | null; caption: string | null; isActive: boolean }> = [];
  const counts = new Map<string, number>();
  const wanted = new Set<string>();
  for (const one of made) {
    const folder = [one.category, one.part, one.kind].map(keyOf).join("/");
    const n = (counts.get(folder) ?? 0) + 1;
    counts.set(folder, n);
    const path = `${SITE_TREES}/${folder}/${String(n).padStart(2, "0")}-${keyOf(one.case)}.tree.json`;
    mkdirSync(dirname(join(siteDir, path)), { recursive: true });
    writeFileSync(join(siteDir, path), `${JSON.stringify(one.tree)}\n`, "utf8");
    wanted.add(join(siteDir, path));
    listed.push({ id: `catalogue-${folder.split("/").join("-")}-${String(n).padStart(2, "0")}`, path, source: SITE_SOURCE, licence: null, caption: null, isActive: true });
  }
  for (const picture of pictures) {
    // The language's own pictures stand beside the spec that was read; another language's are found as its packages are.
    const folder = picture.language === located.name ? dirname(located.spec) : resolveLanguage(picture.language, book, installedNodes(book ?? process.cwd())).found;
    const from = folder ? join(folder, "assets", picture.path) : "";
    if (!from || !existsSync(from)) { log(`asset not found: ${picture.language}/${picture.path}`); continue; }
    const path = `${SITE_PICTURES}/${picture.language}/${picture.path}`;
    mkdirSync(dirname(join(siteDir, path)), { recursive: true });
    copyFileSync(from, join(siteDir, path));
    wanted.add(join(siteDir, path));
    listed.push({ id: `language-${keyOf(`${picture.language}/${picture.path}`)}`, path, source: SITE_SOURCE, licence: `as the LICENSES.md of the ${picture.language} language records it`, caption: null, isActive: true });
  }
  for (const file of [SITE_TREES, SITE_PICTURES].flatMap((dir) => filesBelow(join(siteDir, dir)))) if (!wanted.has(file)) unlinkSync(file);
  const others = (JSON.parse(readFileSync(listFile, "utf8")) as Array<{ source?: string | null }>).filter((one) => one.source !== SITE_SOURCE);
  writeFileSync(listFile, `${JSON.stringify([...others, ...listed], null, 2)}\n`, "utf8");
  console.log(`OK ${relative(process.cwd(), siteDir)}: ${made.length} drawings, ${pictures.length} pictures, ${skipped.length} not drawn`);
  for (const one of skipped) log(`  not drawn: ${one}`);
  return 0;
}

export const actions: Record<string, Action> = { write: { describe, usage, run: write }, trees: { describe: treesDescribe, usage: treesUsage, run: trees }, site: { describe: siteDescribe, usage: siteUsage, run: site } };
