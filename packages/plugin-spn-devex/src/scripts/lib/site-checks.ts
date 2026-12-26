// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § A DOCS site gives each file of the book one page, by the kind in its own header (RULE.DEVEX.WORKSPACE.622) ·
//           § A site has one search file (RULE.DEVEX.WORKSPACE.633) · § Every address is indexed, or left out for a reason gen states (RULE.DEVEX.WORKSPACE.634) ·
//           § A row carries the address of its page by number (RULE.DEVEX.WORKSPACE.635) · § Before a word is typed the box shows `starts` (RULE.DEVEX.WORKSPACE.636) ·
//           § One search unit serves the top bar and the page (RULE.DEVEX.WORKSPACE.637)
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// What `doc-check` reads of a BUILT site: the files gen wrote in its `data/` folder, and for a DOCS site the pages beside them. The site is found by
// `spn.devex.artifact.site.json` above `data/`; nothing here builds or repairs a file, it reads what gen left and refuses what the rules refuse.

import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { basename, dirname, join, relative, sep } from "node:path";
import { gzipSync } from "node:zlib";
import { SEATS } from "../../../../plugin-support-lib/src/lib/docs-tree.ts";

export type SiteFinding = [severity: string, message: string];
type Json = Record<string, unknown>;

/** The most a site's search file weighs gzipped (RULE.DEVEX.WORKSPACE.635). */
export const SEARCH_LIMIT_BYTES = 150 * 1024;
const SITE_FILE = "spn.devex.artifact.site.json";
const SEARCH_FILE = "data/search.data.json";
const rule = (id: string, message: string): SiteFinding => ["RULE", `${message} (RULE.DEVEX.WORKSPACE.${id})`];

const isObject = (value: unknown): value is Json => !!value && typeof value === "object" && !Array.isArray(value);
const readJson = (path: string): unknown => { try { return JSON.parse(readFileSync(path, "utf8")); } catch { return undefined; } };
const slashes = (path: string): string => path.split(sep).join("/");

/** The site folder a written path belongs to: the one above its `data/` that holds the site file. Null for any other path. */
export function siteOf(path: string): string | null {
  const parts = slashes(path).split("/");
  const at = parts.lastIndexOf("data");
  if (at < 1 || !basename(path).endsWith(".data.json") || parts.length - at !== 2) return null;
  const dir = parts.slice(0, at).join("/") || "/";
  return existsSync(join(dir, SITE_FILE)) && existsSync(join(dir, "data/urls.data.json")) ? dir : null;
}

/** Every built site under `root`: a folder with the site file and an address list. */
export function sitesUnder(root: string): string[] {
  const out: string[] = [];
  const stack = [root];
  while (stack.length) {
    const dir = stack.pop()!;
    let entries: string[];
    try { entries = readdirSync(dir); } catch { continue; }
    if (entries.includes(SITE_FILE) && existsSync(join(dir, "data/urls.data.json"))) { out.push(dir); continue; }
    for (const entry of entries) {
      if (entry === "node_modules" || entry === ".git" || entry === ".worktrees") continue;
      const full = join(dir, entry);
      try { if (statSync(full).isDirectory()) stack.push(full); } catch { /* gone */ }
    }
  }
  return out.sort();
}

type Row = { path: string; mtype: string; code: string | null };
type Group = { title: string; items: Json[] };

/** The group titles gen writes for each site type (RULE.DEVEX.WORKSPACE.636); a site type with none named takes `Workstreams` or `Pages`. */
const START_TITLES: Record<string, string[]> = {
  DOCS: ["Start here", "Areas"],
  GUIDE: ["Categories", "Newest guides"],
  HELP: ["Categories", "Getting started"],
  BLOG: ["Latest posts", "Categories", "Authors"],
  CHANGELOG: ["Latest releases"],
};
const TAKES_CATEGORIES = ["DOCS", "GUIDE", "HELP", "BLOG"];

/** A search row's address: its own, or its page row's by `of`. */
const addressOf = (entries: unknown[], row: unknown): string | null => {
  if (!isObject(row)) return null;
  if (typeof row.path === "string") return row.path;
  const page = typeof row.of === "number" ? entries[row.of] : undefined;
  return isObject(page) && typeof page.path === "string" ? page.path : null;
};

/** Rules 633 to 637: the search file of one built site against its address list. `held` stands in for the file as it is about to be written. */
export function searchFindings(dir: string, held: { file: string; text: string } | null = null): SiteFinding[] {
  const urls = readJson(join(dir, "data/urls.data.json"));
  const rows = (isObject(urls) && Array.isArray(urls.urls) ? urls.urls : []).filter(isObject) as unknown as Row[];
  if (!rows.length) return [];
  const config = readJson(join(dir, SITE_FILE));
  const type = isObject(config) && typeof config.mtype === "string" ? config.mtype : "";
  const out: SiteFinding[] = [];
  const searchPath = join(dir, SEARCH_FILE);
  const writing = held && slashes(held.file).endsWith(`/${SEARCH_FILE}`) ? held.text : null;

  // 637: one search unit, one file, one entry in the bar.
  const stray = existsSync(join(dir, "data")) ? readdirSync(join(dir, "data")).filter((name) => /search/i.test(name) && name !== "search.data.json") : [];
  if (stray.length) out.push(rule("637", `the site holds a second search file, ${stray.map((name) => `data/${name}`).join(", ")}: one search unit serves the top bar and the page, and reads the one \`data/search.data.json\``));
  const layout = isObject(config) && isObject(config.app) && isObject(config.app.layout) ? config.app.layout : null;
  const actions = Array.isArray(layout?.toolActions) ? (layout!.toolActions as unknown[]) : [];
  if (actions.filter((action) => action === "SEARCH").length > 1) out.push(rule("637", "the site's top bar names the search twice in `toolActions`: one search unit serves the top bar and the page"));

  // 633: the file is there, and gen built it in the address list's pass.
  if (writing === null && !existsSync(searchPath)) return [...out, rule("633", "the site has no `data/search.data.json`: every site has one search file, and `artifacts gen` builds it in the same pass as the address list")];
  const text = writing ?? readFileSync(searchPath, "utf8");
  let data: unknown;
  try { data = JSON.parse(text); } catch { return [...out, rule("633", "`data/search.data.json` does not read as JSON: gen writes it, and `artifacts gen` writes it again")]; }
  if (!isObject(data) || !Array.isArray(data.entries)) return [...out, rule("633", "`data/search.data.json` has no `entries`: a file gen did not build holds `entries` and `starts`")];
  if (!Array.isArray(data.starts)) return [...out, rule("636", "`data/search.data.json` has no `starts`: the box shows `starts` before a word is typed, and gen writes it with the entries")];
  const entries = data.entries as unknown[];
  const addresses = new Set(rows.map((row) => row.path));
  const stale = [...new Set(entries.map((entry) => addressOf(entries, entry)).filter((path): path is string => path !== null && !addresses.has(path)))];
  if (stale.length) out.push(rule("633", `\`data/search.data.json\` indexes ${stale.slice(0, 3).join(", ")}${stale.length > 3 ? ` and ${stale.length - 3} more` : ""}, which the address list does not hold: gen builds the two in one pass, so \`artifacts gen\` builds them again`));

  // 635: a row names its page by `of`, and carries no path of its own where a page holds it. The weight is held too.
  const kindOf = (row: Json): string => String(row.kind ?? (row.anchor === null || row.anchor === undefined ? "PAGE" : "SECTION"));
  const weights: Record<string, number> = {};
  for (const [at, entry] of entries.entries()) {
    if (!isObject(entry)) { out.push(rule("635", `\`entries\` row ${at} is not an object`)); continue; }
    weights[kindOf(entry)] = (weights[kindOf(entry)] ?? 0) + JSON.stringify(entry).length;
    if (entry.of === undefined) {
      if (typeof entry.path !== "string") out.push(rule("635", `\`entries\` row ${at} names no page: a page row carries its \`path\`, and a row under a page carries \`of\``));
      continue;
    }
    const page = typeof entry.of === "number" ? entries[entry.of] : undefined;
    if (!isObject(page) || page.of !== undefined) out.push(rule("635", `\`entries\` row ${at} has \`of\` ${String(entry.of)}, which is no page row: \`of\` is the position of the page row`));
    if (entry.path !== undefined || entry.pageCode !== undefined) out.push(rule("635", `\`entries\` row ${at} carries a ${entry.path !== undefined ? "`path`" : "`pageCode`"} of its own where its page holds it: a section and a term name their page by \`of\``));
  }
  const gzipBytes = gzipSync(Buffer.from(text, "utf8")).length;
  if (gzipBytes > SEARCH_LIMIT_BYTES) {
    const heaviest = Object.entries(weights).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([kind, bytes]) => `${kind} ${bytes} bytes`).join(", ");
    out.push(rule("635", `\`data/search.data.json\` is ${gzipBytes} bytes gzipped, over the ${SEARCH_LIMIT_BYTES} limit; the kinds that weigh most: ${heaviest}`));
  }

  // 634: every address is indexed, or left out for a reason gen states: the search page, an index, a category list of a site whose pages hold the same words, a draft.
  const indexed = new Set(entries.map((entry) => addressOf(entries, entry)).filter((path): path is string => path !== null));
  const pages = readJson(join(dir, "data/pages.data.json"));
  const drafts = new Set((isObject(pages) && Array.isArray(pages.pages) ? pages.pages : []).filter((page) => isObject(page) && page.status === "DRAFT").map((page) => String((page as Json).path)));
  const missing = rows.filter((row) => {
    if (indexed.has(row.path) || drafts.has(row.path)) return false;
    if (row.mtype === "SEARCH" || row.mtype === "INDEX") return false;
    if (row.mtype === "CATEGORY" && !TAKES_CATEGORIES.includes(type)) return false;
    return true;
  });
  if (missing.length) out.push(rule("634", `${missing.length === 1 ? "an address is" : `${missing.length} addresses are`} neither indexed nor left out for a reason gen states: ${missing.slice(0, 4).map((row) => `${row.path} (${row.mtype})`).join(", ")}${missing.length > 4 ? ` and ${missing.length - 4} more` : ""}`));

  // 636: `starts` is gen's, never written: its groups are the ones the site's type shows, each item an entry, and a reader's own history never in the file.
  const allowed = START_TITLES[type] ?? ["Workstreams", "Pages"];
  for (const [at, group] of (data.starts as unknown[]).entries()) {
    if (!isObject(group) || typeof group.title !== "string" || !Array.isArray(group.items)) { out.push(rule("636", `\`starts\` group ${at} is not a title and a list of items`)); continue; }
    const one = group as unknown as Group;
    if (/recent/i.test(one.title)) out.push(rule("636", `\`starts\` holds a "${one.title}" group: a reader's own visited pages are kept in the browser, never on the site`));
    else if (!allowed.includes(one.title)) out.push(rule("636", `\`starts\` holds a "${one.title}" group, which a ${type || "this"} site's gen does not write (${allowed.join(", ")}): \`starts\` is generated, never written by hand`));
    for (const item of one.items) {
      const path = isObject(item) && typeof item.path === "string" ? item.path : null;
      if (path === null || !indexed.has(path)) out.push(rule("636", `\`starts\` group "${one.title}" names ${path ?? "an item with no path"}, which is no entry: gen writes \`starts\` from the entries, and \`artifacts gen\` writes it again`));
    }
  }
  if (!(data.starts as unknown[]).length && entries.length) out.push(rule("636", "`starts` is empty on a site that has entries: the box shows nothing before a word is typed, and gen writes the groups of its type"));
  return out;
}

// ---------------------------------------------------------------------------- 622 · a DOCS site gives each file of the book one page

/** The page a file of each header kind builds, as `mtype/variant`. `face` and `overview` are the domain README's kind. */
const PAGE_OF_KIND: Record<string, string> = {
  purpose: "SEAT/PURPOSE", construct: "SEAT/CONSTRUCT", behaviors: "SEAT/BEHAVIORS", register: "SEAT/REGISTER",
  face: "OVERVIEW/", overview: "OVERVIEW/",
};

/**
 * The kind a Markdown file's own `spn:doc` header names, read from its `type` (the page model's head key): `PURPOSE_*` is `purpose`,
 * `DOMAIN_CONSTRUCT` is `construct`, `DOMAIN_BEHAVIORS` is `behaviors` and `REGISTER_*` is `register`. Any other type is its own words
 * lower-cased, a kind that maps to no page. A header with no `type` reads its `kind` where it has one. Null where it names neither.
 */
export function headerKindOf(text: string): string | null {
  const header = /<!--\s*spn:doc\s*([\s\S]*?)-->/.exec(text)?.[1];
  if (!header) return null;
  try {
    const read = JSON.parse(header) as Json;
    if (typeof read.type === "string") {
      if (/^PURPOSE_/.test(read.type)) return "purpose";
      if (/^REGISTER_/.test(read.type)) return "register";
      return read.type.replace(/^DOMAIN_/, "").toLowerCase();
    }
    return typeof read.kind === "string" ? read.kind : null;
  } catch { return null; }
}

function markdownUnder(dir: string): string[] {
  const out: string[] = [];
  let entries: string[];
  try { entries = readdirSync(dir).sort(); } catch { return out; }
  for (const entry of entries) {
    const full = join(dir, entry);
    try { if (statSync(full).isDirectory()) out.push(...markdownUnder(full)); else if (entry.endsWith(".md")) out.push(full); } catch { /* gone */ }
  }
  return out;
}

function pageFilesUnder(dir: string): string[] {
  const out: string[] = [];
  let entries: string[];
  try { entries = readdirSync(dir).sort(); } catch { return out; }
  for (const entry of entries) {
    const full = join(dir, entry);
    try { if (statSync(full).isDirectory()) out.push(...pageFilesUnder(full)); else if (entry.endsWith(".page.json")) out.push(full); } catch { /* gone */ }
  }
  return out;
}

/** Rule 622: a DOCS site gives each file of the book one page, by the kind in the file's own header, and refuses a file whose kind maps to no page. */
export function docsPageFindings(dir: string): SiteFinding[] {
  const config = readJson(join(dir, SITE_FILE));
  if (!isObject(config) || config.mtype !== "DOCS") return [];
  // The site sits at <repo>/artifacts/<expose>/<site>; its book is the repository's `docs/`.
  const repo = dirname(dirname(dirname(dir)));
  const docs = join(repo, "docs");
  if (!existsSync(docs)) return [];
  const out: SiteFinding[] = [];
  const rel = (path: string): string => slashes(relative(repo, path));

  // What each page restates, and the page it is.
  const built = new Map<string, string[]>();
  for (const file of pageFilesUnder(join(dir, "pages"))) {
    const page = readJson(file);
    if (!isObject(page) || page.code === "HOME") continue;
    const key = `${String(page.mtype)}/${typeof page.variant === "string" ? page.variant : ""}`;
    for (const held of Array.isArray(page.restates) ? page.restates : []) {
      if (!isObject(held) || typeof held.path !== "string") continue;
      built.set(held.path, [...(built.get(held.path) ?? []), key]);
    }
  }

  const files = [...markdownUnder(docs).filter((file) => SEATS.includes(slashes(relative(docs, file)).split("/")[0])), ...(existsSync(join(repo, "CONCEPT.md")) ? [join(repo, "CONCEPT.md")] : [])];
  for (const file of files) {
    const path = rel(file);
    const parts = slashes(relative(repo, file)).split("/");
    const seatReadme = parts.length === 3 && parts[2] === "README.md";
    const keys = built.get(path) ?? [];
    if (path === "CONCEPT.md") { if (!keys.length) out.push(rule("622", "`CONCEPT.md` has no page: it is the CONCEPT page at `/concept`")); continue; }
    if (seatReadme) {
      if (keys.length) out.push(rule("622", `${path} is a seat's own README and builds no page, and the site has one for it: the seat's first page stands in for it in a link`));
      continue;
    }
    // A domain's README that names no kind is its front page: `face`.
    const kind = headerKindOf(readFileSync(file, "utf8")) ?? (basename(file) === "README.md" ? "face" : null);
    const expected = kind === null ? undefined : PAGE_OF_KIND[kind];
    if (!expected) { out.push(rule("622", `${path} has ${kind === null ? "no kind in its own header" : `the kind \`${kind}\``}, which maps to no page: a file of the book is \`purpose\`, \`construct\`, \`behaviors\`, \`register\` or a domain's \`face\``)); continue; }
    if (!keys.length) { out.push(rule("622", `${path} has no page: gen gives each file of the book one page, by the kind in its own header (\`${kind}\`, ${expected.replace("/", " ").trim()})`)); continue; }
    const wrong = keys.filter((key) => key !== expected);
    if (wrong.length) out.push(rule("622", `${path} is kind \`${kind}\` and its page is ${wrong[0].replace("/", " ").trim()}, not ${expected.replace("/", " ").trim()}: a page is made by the kind in the file's own header, never by its folder`));
  }
  return out;
}

/** Every finding of one built site: its search file, and for a DOCS site its pages. */
export function siteFindings(dir: string, held: { file: string; text: string } | null = null): SiteFinding[] {
  return [...docsPageFindings(dir), ...searchFindings(dir, held)];
}
