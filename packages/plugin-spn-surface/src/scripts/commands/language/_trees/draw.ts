// What the samples command does, apart from how it is typed: read the language's spec and the catalogue, make each category's pages, find
// what the design system does not build and draw it as planned, draw every page, and write the pages, the index data and the home.
import { existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { appPages } from "./draw-app.ts";
import { type Folders, sitePages, wrapSite } from "./draw-site.ts";
import { dataPages } from "./data.ts";
import type { LanguageData } from "../_folder.ts";
import { categoryValuePages, sharedPages } from "./values.ts";
import { type AssetFile, type DrawnCase, type PageOptions, indexHtml, pageHtml, treeOf } from "./files.ts";
import { plannedPanel, plannedSection, setDs, unknownIcons } from "./kit.ts";
import { memberOf, setMedia } from "./media.ts";
import { appLayout } from "./layouts.ts";
import { slugOf } from "./notes.ts";
import { DEVICES, type Device, type Drawn, MODES, type Mode, type ThemeChoice, drawSections } from "./render.ts";
import { BRIEFS, useWords } from "./words.ts";
import type { CatKind, Entry, Page, PageCase, Tree } from "./types.ts";
import { APP_WORDS } from "./words.ts";

export type OutlinePart = { code: string; title: string; description: string; values?: { ALL?: string[] } };
export type Catalogue = { version: string; outline: { groups?: Array<{ code: string; parts: OutlinePart[] }>; categories: Record<string, { family: string; person: string; description: string }> }; categories: Record<string, Record<string, CatKind[]>> };
/** A part's `kinds` in a language's spec: which of the catalogue's kinds it takes (`isPickAll`, or the `pick` codes), `customize` for the ones it changes, `add` for new ones, and `notUsed` for the ones it leaves out. Null for a Shared part and an INHERITED one. */
export type PartKinds = { isPickAll?: boolean; pick?: Array<string | { code: string }>; customize?: unknown[]; add?: unknown[]; notUsed?: Array<string | { code: string }> };
export type PartSetting = { source?: string; why?: string; values?: unknown; kinds?: PartKinds | null };
export type Spec = { name: string; shared?: Record<string, Record<string, unknown>>; categories: Record<string, Record<string, PartSetting>> };
export type Options = { indexShell: string; language: string; catalogue: Catalogue; spec: Spec; out: string; template: string; ds: string; theme: ThemeChoice; assets: string | null; place: string; only: string | null; log: (line: string) => void; words?: unknown; languageFolder: string | null; assetFile?: AssetFile; data?: LanguageData | null };

const PARTS = ["LAYOUTS", "PAGES", "CONTAINERS", "WIDGETS"] as const;
const ALL_PARTS = ["OVERVIEW", ...PARTS, "THEME", "MEDIA", "MOTION", "WORDS", "BRAND", "DRAWING", "VOICE", "DATA"];
const TITLES: Record<string, string> = { site: "Site", app: "App", shared: "Shared" };
const num = (n: number): string => String(n).padStart(2, "0");

/** The kinds of a part a language takes: all where `kinds.isPickAll`, else the codes `kinds.pick` names, less those `kinds.notUsed` leaves out, and the kinds it adds built from units. */
export function pickKinds(catalogue: Catalogue, spec: Spec, category: string, part: string): CatKind[] {
  const all = catalogue.categories[category]?.[part] ?? [];
  const kinds = spec.categories[category]?.[part]?.kinds ?? null;
  const code = (one: string | { code: string }): string => (typeof one === "string" ? one : one.code).split(".")[0];
  const named = new Set((kinds?.pick ?? []).map(code));
  const picked = kinds === null || kinds.isPickAll ? all : all.filter((kind) => named.has(kind.code));
  const out = new Set((kinds?.notUsed ?? []).map(code));
  const added = (kinds?.add ?? []).filter((one): one is CatKind => typeof one === "object" && one !== null && "code" in (one as object) && "title" in (one as object));
  return [...picked.filter((kind) => !out.has(kind.code)), ...added.map((kind) => ({ status: "BUILT", description: "", ...kind }))];
}

/** The categories the language serves, in the catalogue's order, each with its family's folder. */
export function categoriesOf(catalogue: Catalogue, spec: Spec): Array<{ code: string; family: string; folder: string }> {
  const served = Object.keys(catalogue.outline.categories).filter((code) => spec.categories[code]);
  const seen: Record<string, number> = {};
  return served.map((code) => {
    const family = catalogue.outline.categories[code].family === "APP" ? "app" : "site";
    seen[family] = (seen[family] ?? 0) + 1;
    return { code, family, folder: `${family === "site" ? "02-site" : "03-app"}/${num(seen[family])}-${code.toLowerCase()}` };
  });
}

/** Every page of the language, before any is drawn. */
export function pagesOf(options: Options): Array<Page & { family: string }> {
  const { catalogue, spec } = options;
  const out: Array<Page & { family: string }> = [];
  const outline = (catalogue.outline.groups ?? []).flatMap((group) => group.parts);
  const sharedParts = (catalogue.outline.groups ?? []).find((group) => group.code === "SHARED")?.parts ?? [];
  const titles: Record<string, string> = {};
  for (const part of outline) { titles[part.code] = part.title; titles[`${part.code}-ask`] = part.description; }
  for (const page of sharedPages(sharedParts, spec.shared)) out.push({ ...page, family: "site" });
  for (const page of dataPages(options.data ?? null)) out.push({ ...page, family: "site" });
  for (const { code, family, folder } of categoriesOf(catalogue, spec)) {
    const folders: Folders = { base: folder, part: (part) => `${folder}/${num(PARTS.indexOf(part as (typeof PARTS)[number]) + 1)}-${part.toLowerCase()}` };
    const picked = (part: string): CatKind[] => pickKinds(catalogue, spec, code, part);
    const pages = family === "site" ? sitePages(code, catalogue.categories[code], BRIEFS[code] ?? BRIEFS.MARKETING, folders, picked) : appPages(code, folders, picked);
        for (const page of [...pages, ...categoryValuePages(code, folder, catalogue.categories[code], spec.categories[code] as never, titles)]) out.push({ ...page, family });
  }
  return options.only ? out.filter((page) => page.file.includes(options.only as string)) : out;
}

export const wrapperOf = (page: Page & { family: string }, children: Tree[], layout = page.layout): Tree =>
  page.family === "site" ? wrapSite(BRIEFS[page.category] ?? BRIEFS.MARKETING, { ...page, layout }, children) : appLayout(APP_WORDS[page.category] ?? APP_WORDS.DASHBOARD, layout, children);

/** The whole screens a page draws: its cases, or the page itself as its one screen. */
export const screensOf = (page: Page): PageCase[] => page.cases ?? [{ code: "DEFAULT", title: page.title, entries: page.entries, layout: page.layout }];

/** The surface category a page is drawn in: its own, and Marketing for the Shared pages, which every category takes. */
const drawnIn = (page: Page): string => (page.category === "SHARED" ? "MARKETING" : page.category);

/** Draw the entries the design system cannot draw as the planned mark, and say which unit each needs. */
export function probe(pages: Array<Page & { family: string }>, options: Options): number {
  const spots: Array<{ entry: Entry; page: Page & { family: string }; layout: string }> = [];
  for (const page of pages) for (const screen of screensOf(page)) for (const entry of screen.entries) {
    if (entry.planned || entry.heading) continue;
    spots.push({ entry, page, layout: screen.layout });
  }
  let planned = 0;
  const CHUNK = 60;
  const categories = [...new Set(spots.map((spot) => drawnIn(spot.page)))];
  for (const category of categories) {
    const mine = spots.filter((spot) => drawnIn(spot.page) === category);
    for (let from = 0; from < mine.length; from += CHUNK) {
      options.log(`probing ${category.toLowerCase()} sections ${from + 1} to ${Math.min(from + CHUNK, mine.length)} of ${mine.length}`);
      const part = mine.slice(from, from + CHUNK);
      const drawn = drawSections(part.map((spot) => wrapperOf(spot.page, [spot.entry.node], spot.layout)), category, options.theme, options.ds, ["LIGHT"], ["DESKTOP"], true);
      const units = new Map<number, Set<string>>();
      for (const finding of drawn.findings) units.set(finding.section, (units.get(finding.section) ?? new Set()).add(finding.unit));
      for (const [at, set] of units) {
        const { entry, page } = part[at];
        const need = [...set].join(", ");
        const icons = unknownIcons(entry.node);
        entry.note = icons.length ? `Planned: ${need} would not draw, because the design system holds no icon ${icons.join(", ")}.` : `Planned: needs ${need}, which the design system has not built.`;
        entry.planned = true;
        entry.node = page.family === "site" ? plannedSection(entry.kind, `${entry.kind}${entry.case ? `, ${entry.case}` : ""}: a section a visitor would meet, drawn once the unit is built.`, `${entry.kind}${entry.case ? `, ${entry.case}` : ""}`) : plannedPanel(entry.kind, `${entry.kind}${entry.case ? `, ${entry.case}` : ""}`);
        planned += 1;
        options.log(`planned ${page.file} · ${entry.kind} ${entry.case} (${need})`);
      }
    }
  }
  return planned;
}

/** A screen's notes: one for each section that is not a family page's heading, counted among all the screen's top-level sections. */
const notesOf = (entries: Entry[]): DrawnCase["notes"] =>
  entries.flatMap((entry, n) => (entry.heading ? [] : [{ n, kind: entry.kind, case: entry.case, text: entry.note }]));

/** The segment of a path in words: `02-site` is Site, `01-marketing` is Marketing, `03-containers` is Containers. */
export const titleOf = (segment: string): string => {
  const name = segment.replace(/^\d+-/, "").replace(/\.html$/, "");
  return TITLES[name] ?? name.split("-").map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(" ");
};

/** The words an app sample was written with, said again in the language's own: the product's name and the person who is signed in. */
export function localize<T>(node: T, from: Array<[string, string]>): T {
  if (typeof node === "string") return from.reduce((text, [a, b]) => (b ? text.split(a).join(b) : text), node as string) as T;
  if (Array.isArray(node)) return node.map((one) => localize(one, from)) as T;
  if (node && typeof node === "object") return Object.fromEntries(Object.entries(node as Record<string, unknown>).map(([key, value]) => [key, localize(value, from)])) as T;
  return node;
}

export function run(options: Options): { pages: number; entries: number; planned: number; byCategory: Record<string, Record<string, number>>; files: string[] } {
  setDs(options.ds);
  setMedia(options.language, options.languageFolder, options.data ?? null);
  useWords(options.words ?? null);
  const pages = pagesOf(options);
  const name = options.spec.name.charAt(0).toUpperCase() + options.spec.name.slice(1);
  if (!pages.length) throw new Error("the language serves no page the catalogue draws.");
  for (const page of pages) {
    if (page.family !== "app") continue;
    const org = APP_WORDS[page.category]?.org ?? "";
    const person = memberOf(org);
    const from: Array<[string, string]> = [["Lumen Labs", org], ["lumenlabs.example", `${org.toLowerCase().replace(/[^a-z0-9]+/g, "")}.example`], ["Dana Lee", person], ["Dana", person.split(" ")[0] ?? ""]];
    for (const screen of screensOf(page)) for (const entry of screen.entries) entry.node = localize(entry.node, from);
  }
  probe(pages, options);
  const planned = pages.reduce((sum, page) => sum + screensOf(page).reduce((inner, screen) => inner + screen.entries.filter((entry) => entry.planned).length, 0), 0);
  const pageOptions: PageOptions = { template: options.template, ds: options.ds, appCss: "", assets: options.assets, out: options.out, assetFile: options.assetFile, log: options.log };
  const written: string[] = [];
  // Every screen of every page, drawn in batches of one category, then written page by page.
  const drawnScreens = new Map<string, DrawnCase[]>();
  const jobs = pages.flatMap((page) => screensOf(page).map((screen) => ({ page, screen })));
  const CHUNK = 12;
  for (const category of [...new Set(jobs.map((job) => drawnIn(job.page)))]) {
    const mine = jobs.filter((job) => drawnIn(job.page) === category);
    for (let from = 0; from < mine.length; from += CHUNK) {
      const batch = mine.slice(from, from + CHUNK);
      const drawn: Drawn = drawSections(batch.map((job) => wrapperOf(job.page, job.screen.entries.map((entry) => entry.node), job.screen.layout)), category, options.theme, options.ds);
      if (drawn.findings.length) throw new Error(`the render has findings after planned units were set aside: ${JSON.stringify(drawn.findings.slice(0, 3))}`);
      batch.forEach((job, at) => {
        const html = {} as Record<Mode, Record<Device, string>>;
        for (const mode of MODES) { html[mode] = {} as Record<Device, string>; for (const device of DEVICES) html[mode][device] = drawn.html[mode][device][at]; }
        const list = drawnScreens.get(job.page.file) ?? [];
        list.push({ code: job.screen.code, title: job.screen.title, html, notes: notesOf(job.screen.entries) });
        drawnScreens.set(job.page.file, list);
      });
    }
  }
  for (const page of pages) {
    const file = join(options.out, page.file);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, pageHtml(page, drawnScreens.get(page.file) ?? [], pageOptions));
    written.push(page.file);
    options.log(`wrote ${page.file}`);
  }
  // the index data and the home
  const label = (page: Page): string => `${titleOf(page.category.toLowerCase())} · ${titleOf(page.part.toLowerCase())} · ${page.title}`;
  const samples = pages.map((page) => ({ file: page.file, label: label(page), category: page.category, part: page.part, kinds: page.kinds, ask: page.ask }));
  const dataFile = join(options.out, "samples.json");
  if (existsSync(dataFile)) {
    // a page an earlier run listed and this run no longer draws is taken away, so no stale page stands beside the new ones
    try {
      const old = JSON.parse(readFileSync(dataFile, "utf8")) as { samples?: Array<{ file: string; category?: string | null; part?: string }> };
      const drawn = new Set(categoriesOf(options.catalogue, options.spec).map((c) => c.code));
      for (const entry of old.samples ?? []) if (entry.category && (drawn.has(entry.category) || entry.category === "SHARED") && ALL_PARTS.includes(entry.part as string) && !written.includes(entry.file) && !options.only) {
        try { unlinkSync(join(options.out, entry.file)); } catch { /* already gone */ }
      }
    } catch { /* an index that cannot be read is written again */ }
  }
  writeFileSync(dataFile, `${JSON.stringify({ language: options.language, name, home: "index.html", samples }, null, 1)}\n`);
  const tree = treeOf(pages.map((page) => ({ file: page.file, title: page.title, label: label(page) })), titleOf);
  writeFileSync(join(options.out, "index.html"), indexHtml(options.indexShell, name, options.place, `${name}'s samples: Shared, then each category's layouts, pages, containers, widgets, media, motion and words.`, tree, "", options.assets, options.out));
  const byCategory: Record<string, Record<string, number>> = {};
  for (const page of pages) { const cat = (byCategory[page.category] ??= {}); cat[page.part] = (cat[page.part] ?? 0) + 1; }
  return { pages: pages.length, entries: pages.reduce((sum, page) => sum + screensOf(page).reduce((inner, screen) => inner + screen.entries.filter((entry) => !entry.heading).length, 0), 0), planned, byCategory, files: written };
}
export { basename, slugOf };
