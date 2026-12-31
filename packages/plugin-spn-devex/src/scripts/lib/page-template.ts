// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § Page kind templates · § Page templates
// The chapter is the source of truth. A rule change is edited there first, then here, in the same change.
//
// A source page of an artifact site read against the template of its kind, while it is written.
//
// A page is read against its template as it is written, so the agent hears what it lacks before `gen` refuses it. Every finding is SOFT.
// It ports `spnutils`'s reading of sections, runs, min and max (`artifact-page-template.ts`), which a plugin cannot import; blocks are `gen`'s to judge.

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { CONSTRUCT_PAGES, DOCS, POCKET, SEAT, WORKSTREAMS, PLUGIN_TEMPLATES } from "../../../../plugin-support-lib/src/lib/docs-tree.ts";
import { copiedLines } from "./page-notes.ts";

export type Finding = [severity: string, message: string];

/** How much a section holds: lines, items (list items and table rows) or blocks at least, the block it takes, and whether a figure is expected. */
export type Depth = { lines?: number; items?: number; blocks?: number; block?: string; figure?: boolean };
type Fixed = { kind: "fixed"; depth?: Depth; heading: string | null; required: boolean; blocks?: string[]; subs: Entry[] | "free" };
type Repeated = { kind: "repeat"; depth?: Depth; min: number; max: number | null; pattern: string | null; from: string; subs: Entry[] | "free" };
type Free = { kind: "free"; depth?: Depth; min: number };
type Entry = Fixed | Repeated | Free;

/** One template, its `spn:plugin` TEMPLATE head read. */
export type Template = { file: string; kinds: string[]; areas: string[]; head: string | null; data: boolean; samples?: string[]; sections: Entry[]; variants?: { by: string; sets: Record<string, Entry[]> } };

type Json = Record<string, unknown>;
const isRecord = (value: unknown): value is Json => value !== null && typeof value === "object" && !Array.isArray(value);

function readDepth(value: unknown): Depth | undefined {
  if (!isRecord(value)) return undefined;
  const num = (key: string): number | undefined => (typeof value[key] === "number" ? value[key] as number : undefined);
  return { lines: num("lines"), items: num("items"), blocks: num("blocks"), block: typeof value.block === "string" ? value.block : undefined, figure: value.figure === true };
}

function readEntry(value: unknown): Entry {
  if (!isRecord(value)) throw new Error("a section is not an object");
  const depth = readDepth(value.depth);
  const subs = (): Entry[] | "free" => (Array.isArray(value.subsections) ? value.subsections.map(readEntry) : "free");
  if (value.free === true) return { kind: "free", depth, min: typeof value.min === "number" ? value.min : 0 };
  if (isRecord(value.repeat)) {
    const heading = isRecord(value.heading) ? value.heading : {};
    const max = value.repeat.max;
    return {
      kind: "repeat", depth, min: typeof value.repeat.min === "number" ? value.repeat.min : 0, max: typeof max === "number" ? max : null,
      pattern: typeof heading.pattern === "string" ? heading.pattern : null, from: typeof heading.from === "string" ? heading.from : "a section", subs: subs(),
    };
  }
  return {
    kind: "fixed", depth, heading: typeof value.heading === "string" ? value.heading : null, required: value.required === true,
    blocks: Array.isArray(value.blocks) ? value.blocks.map(String) : undefined, subs: subs(),
  };
}

/** A template's header, or null where the file holds none that reads. */
function readVariants(value: unknown): Template["variants"] {
  if (!isRecord(value) || typeof value.by !== "string" || !isRecord(value.sets)) return undefined;
  const sets: Record<string, Entry[]> = {};
  for (const [key, set] of Object.entries(value.sets)) sets[key] = Array.isArray(set) ? set.map(readEntry) : [];
  return { by: value.by, sets };
}

export function parseTemplate(file: string, text: string): Template | null {
  const match = /<!--\s*spn:plugin\s*(\{[\s\S]*?\})\s*-->/.exec(text);
  if (!match) return null;
  try {
    const head: unknown = JSON.parse(match[1]);
    // The outline is the `template` of the file's `spn:plugin` head of type TEMPLATE.
    if (!isRecord(head) || head.type !== "TEMPLATE") return null;
    const raw: unknown = head.template;
    // The book's header names a template's page codes under `pages` (`kinds` before the 12-24 rename).
    const served = isRecord(raw) ? (Array.isArray(raw.pages) ? raw.pages : raw.kinds) : undefined;
    if (!isRecord(raw) || !Array.isArray(served) || !Array.isArray(raw.sections)) return null;
    return {
      file, kinds: served.map(String), areas: Array.isArray(raw.areas) ? raw.areas.map(String) : [],
      head: typeof raw.head === "string" ? raw.head : null, data: isRecord(raw.data),
      samples: Array.isArray(raw.exemplars) ? raw.exemplars.map(String).filter((one) => one.endsWith("-sample.md")) : [], sections: raw.sections.map(readEntry), variants: readVariants(raw.variants),
    };
  } catch { return null; }
}

/** The plugin's copy of the templates, found up from this file in source or in a bundle; null where absent. */
function templatesDir(from: string = dirname(fileURLToPath(import.meta.url))): string | null {
  for (let dir = from; dirname(dir) !== dir; dir = dirname(dir)) {
    const found = join(dir, PLUGIN_TEMPLATES);
    if (existsSync(found)) return found;
  }
  return null;
}

function templateFiles(dir: string, prefix: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? templateFiles(join(dir, entry.name), `${prefix}${entry.name}/`)
      : entry.name.endsWith("-template.md") ? [`${prefix}${entry.name}`] : []);
}

let held: { dir: string; templates: Template[] } | null = null;

/** Every page template of the plugin's copy (the `artifacts` and `docs` groups), read once. A file whose header does not read is left out. */
export function readTemplates(dir: string | null = templatesDir()): Template[] {
  if (!dir) return [];
  if (held?.dir === dir) return held.templates;
  const templates: Template[] = [];
  for (const group of [POCKET.artifacts, DOCS, "workstream"]) {
    const base = join(dir, group);
    if (!existsSync(base)) continue;
    const prefix = group === POCKET.artifacts ? "" : `${group}/`;
    for (const file of templateFiles(base, "")) {
      try {
        const one = parseTemplate(`${prefix}${file}`, readFileSync(join(base, file), "utf8"));
        if (one) templates.push(one);
      } catch { /* a template that cannot be read is skipped */ }
    }
  }
  held = { dir, templates };
  return templates;
}

// ---------------------------------------------------------------------------- which template a page starts from

/** The page kind a head type and a site type answer; null where none has a template of its own. The same table as `artifacts check`. */
export function kindOf(siteType: string | null, head: string): string | null {
  const byHead: Record<string, string | null> = {
    CUSTOM: "COMMON_CUSTOM", TOPIC: siteType ? `${siteType}_TOPIC` : null, POST: "BLOG_TOPIC", RELEASE: "CHANGELOG_TOPIC",
    REPORT: "INSIGHTS_REPORT", DASHBOARD: "INSIGHTS_DASHBOARD", APPROACH: "WORKSTREAMS_WORKSTREAM", ARC: "WORKSTREAMS_ARC",
  };
  return byHead[head] ?? null;
}

/** The templates of a kind that serve a page at this path: those whose area is a folder of the path where there are any, else those naming none. */
export function templatesFor(kind: string, path: string, all: Template[] = readTemplates()): Template[] {
  const served = all.filter((one) => !one.data && one.kinds.includes(kind));
  const folders = path.split(/[\\/]/).slice(0, -1);
  const byArea = served.filter((one) => one.areas.some((area) => folders.includes(area)));
  return byArea.length > 0 ? byArea : served.filter((one) => one.areas.length === 0);
}

// ---------------------------------------------------------------------------- reading a page

type Section = { heading: string | null; line: number; subs: Section[]; body: string[] };

/** The page's head type, from its `spn:page` comment; null where there is none that reads. */
/** One field of a page's `spn:page` head, as text; null where the head or the field is not there. */
export function headField(text: string, field: string): string | null {
  const match = /<!--\s*spn:page\s*(\{[\s\S]*?\})\s*-->/.exec(text);
  if (!match) return null;
  try { const raw: unknown = JSON.parse(match[1]); return isRecord(raw) && typeof raw[field] === "string" ? raw[field] as string : null; } catch { return null; }
}

export function headOf(text: string): string | null {
  const match = /<!--\s*spn:page\s*(\{[\s\S]*?\})\s*-->/.exec(text);
  if (!match) return null;
  try { const raw: unknown = JSON.parse(match[1]); return isRecord(raw) && typeof raw.mtype === "string" ? raw.mtype : null; } catch { return null; }
}

/** The headings of a page's body as an opening and its sections, each with its level-3 and level-4 subsections. A first `#` is the title and is left out. */
export function readSections(text: string): Section[] {
  const opening: Section = { heading: null, line: 1, subs: [], body: [] };
  const sections: Section[] = [opening];
  let sub: Section | null = null;
  let fence: string | null = null;
  let titled = false;
  let current: Section = opening;
  const tail = (raw: string): void => { current.body.push(raw); };
  let inComment = false;
  const front = /^---\n[\s\S]*?\n---\n/.exec(text)?.[0].split("\n").length ?? 0;
  text.split("\n").forEach((raw, index) => {
    const line = index + 1;
    if (index < front - 1) return;
    if (inComment) { if (raw.includes("-->")) inComment = false; return; }
    if (raw.trimStart().startsWith("<!--") && !raw.includes("-->")) { inComment = true; return; }
    const fenced = /^\s*(`{3,}|~{3,}|:{3,})/.exec(raw);
    if (fence !== null) { tail(raw); if (fenced && fenced[1][0] === fence[0] && fenced[1].length >= fence.length && !raw.slice(fenced[0].length).trim().match(/^[\w[{]/)) fence = null; return; }
    if (fenced && fenced[1][0] !== ":") { fence = fenced[1]; tail(raw); return; }
    if (fenced) { tail(raw); return; }
    const heading = /^(#{1,6})\s+(.+?)\s*#*\s*$/.exec(raw);
    if (!heading) { tail(raw); return; }
    const level = heading[1].length;
    const name = heading[2];
    if (level === 1 && !titled && sections.length === 1) { titled = true; return; }
    if (level <= 2) { current = { heading: name, line, subs: [], body: [] }; sections.push(current); sub = null; }
    else if (sections.length === 1) return;
    else if (level === 3) { sub = { heading: name, line, subs: [], body: [] }; current = sub; sections[sections.length - 1].subs.push(sub); }
    else if (level === 4) { current = { heading: name, line, subs: [], body: [] }; (sub ?? sections[sections.length - 1]).subs.push(current); }
  });
  return sections;
}

// ---------------------------------------------------------------------------- how much a section holds

/** What a section's own text holds: its non-blank lines, its list items and table rows, its blocks, and the kinds of block and figure among them. */
export function measure(body: string[]): { lines: number; items: number; blocks: number; kinds: Set<string>; figure: boolean } {
  const kinds = new Set<string>();
  let lines = 0, items = 0, blocks = 0, figure = false;
  let previous = "";
  let fence: string | null = null;
  for (const raw of body) {
    const line = raw.trim();
    if (fence !== null) {
      lines += 1;
      if (line.startsWith(fence)) fence = null;
      continue;
    }
    if (!line) { previous = ""; continue; }
    if (line.startsWith("<!--")) continue;
    lines += 1;
    const open = /^(`{3,}|~{3,})\s*([\w-]*)/.exec(line);
    let kind = "paragraph";
    if (open) {
      fence = open[1];
      kind = open[2] === "dg" || open[2] === "chart" || open[2] === "tree" ? "figure" : "code";
      if (kind === "figure") figure = true;
      if (open[2]) kinds.add(open[2]);
    } else if (/^:{3,}/.test(line)) kind = /^:{3,}\s*(?:figure|diagram)/i.test(line) ? "figure" : "container";
    else if (/^\|/.test(line)) { kind = "table"; if (!/^\|[\s:|-]+\|?$/.test(line)) items += 1; else items -= 1; }
    else if (/^(?:[-*+]|\d+[.)])\s/.test(line)) { kind = "list"; items += 1; }
    else if (/^>/.test(line)) kind = "quote";
    else if (/^!\[/.test(line)) { kind = "figure"; figure = true; }
    if (kind === "figure") figure = true;
    if (kind !== previous || kind === "code" || kind === "figure") blocks += 1;
    kinds.add(kind);
    previous = fence !== null ? "" : kind;
  }
  return { lines, items, blocks, kinds, figure };
}

/** What a section lacks of its depth: one phrase for each shortfall. */
export function thin(section: Section, depth: Depth | undefined): string[] {
  if (!depth) return [];
  const got = measure([...section.body, ...section.subs.flatMap((one) => one.body)]);
  const out: string[] = [];
  if (depth.lines !== undefined && got.lines < depth.lines) out.push(`holds ${got.lines} line(s): is all that is known about it there?`);
  if (depth.items !== undefined && got.items < depth.items) out.push(`holds ${got.items} item(s): is all that is known about it there?`);
  if (depth.blocks !== undefined && got.blocks < depth.blocks) out.push(`holds ${got.blocks} block(s): is all that is known about it there?`);
  if (depth.block !== undefined && got.lines > 0 && !got.kinds.has(depth.block)) out.push(`holds only text where the template expects a ${depth.block}`);
  if (depth.block !== undefined && got.lines === 0) out.push(`is empty where the template expects a ${depth.block}`);
  if (depth.figure && !got.figure) out.push("holds no figure, and the template expects one");
  return out;
}

// ---------------------------------------------------------------------------- checking

const stripCount = (heading: string): string => heading.replace(/\s+[—–-]\s+.*$/, "").trim();
const matchesHeading = (heading: string | null, wanted: string): boolean => heading !== null && (heading.trim().toLowerCase() === wanted.toLowerCase() || stripCount(heading).toLowerCase() === stripCount(wanted).toLowerCase());
const matchesPattern = (heading: string | null, pattern: string): boolean => {
  const escaped = pattern.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace("\\{n\\}", "\\d+").replace(/\\\{[a-z]+\\\}/g, ".+");
  return heading !== null && new RegExp(`^${escaped}$`, "i").test(heading.trim());
};
const nextFixed = (entries: Entry[], at: number): string[] =>
  entries.slice(at + 1).flatMap((entry) => (entry.kind === "fixed" && entry.heading !== null ? [entry.heading] : []));

type Say = (line: number, what: string, fix: string) => void;

function checkLevel(entries: Entry[], found: Section[], parentLine: number, parentLabel: string, level: number, say: Say): void {
  const marks = "#".repeat(level);
  let at = 0;
  const used = new Set<number>();
  const misplaced = new Set<string>();
  const stray = (section: Section, why: string, fix: string): void => say(section.line, `the section "${section.heading}" ${why}`, fix);
  const into = (entry: Entry, section: Section): void => {
    for (const why of thin(section, entry.depth)) say(section.line, `the section "${section.heading}" ${why}`, "write what the template's note for it asks, in the block it names");
    if (entry.kind !== "free" && Array.isArray(entry.subs)) checkLevel(entry.subs, section.subs, section.line, `"${section.heading}"`, level + 1, say);
  };
  entries.forEach((entry, entryAt) => {
    if (entry.kind === "fixed") {
      if (entry.heading === null) return;
      const wanted = entry.heading;
      const index = found.findIndex((one, position) => !used.has(position) && matchesHeading(one.heading, wanted));
      if (index < 0) {
        if (entry.required && !misplaced.has(wanted.toLowerCase())) say(parentLine, `${parentLabel} has no "${wanted}" section`, `write ${marks} ${wanted}`);
        return;
      }
      if (index < at) {
        stray(found[index], "stands before the sections the template puts ahead of it", `move ${marks} ${found[index].heading} to follow the sections the template puts before it`);
      } else {
        for (let skipped = at; skipped < index; skipped++) {
          if (used.has(skipped)) continue;
          const later = nextFixed(entries, entryAt - 1).find((one) => matchesHeading(found[skipped].heading, one));
          if (later !== undefined) {
            misplaced.add(later.toLowerCase());
            stray(found[skipped], `stands before "${wanted}", which the template puts ahead of it`, `move it to follow "${wanted}"`);
          } else {
            stray(found[skipped], "is not in the template at this place", `remove it, or move it into a free run (the template fixes "${wanted}" next)`);
          }
          used.add(skipped);
        }
        at = index + 1;
      }
      used.add(index);
      into(entry, found[index]);
      return;
    }
    const stops = nextFixed(entries, entryAt);
    const pattern = entry.kind === "repeat" ? entry.pattern : null;
    const run: number[] = [];
    for (let position = at; position < found.length; position++) {
      if (used.has(position)) continue;
      const heading = found[position].heading;
      if (stops.some((stop) => matchesHeading(heading, stop))) break;
      if (pattern !== null && !matchesPattern(heading, pattern)) break;
      run.push(position);
    }
    const min = entry.min;
    const max = entry.kind === "repeat" ? entry.max : null;
    const label = entry.kind === "free" ? "free run" : `run of "${entry.from}"`;
    if (run.length < min)
      say(parentLine, `${parentLabel} holds ${run.length} section(s) of the ${label}, and the template asks for at least ${min}`,
        pattern === null ? `write ${min - run.length} more ${marks} section(s) here` : `write ${min - run.length} more ${marks} section(s) headed like "${pattern}"`);
    if (max !== null && run.length > max)
      say(found[run[max]].line, `${parentLabel} holds ${run.length} sections of the ${label}, and the template allows ${max}`, `merge or remove ${run.length - max} of them`);
    for (const position of run) { used.add(position); into(entry, found[position]); }
    if (run.length > 0) at = run[run.length - 1] + 1;
  });
  found.forEach((section, position) => {
    if (!used.has(position)) stray(section, "is outside the template", "remove it, or put it in a free run (the template declares none here)");
  });
}

/** One page's text against one template: what the page lacks or misplaces, one string for each. */
export function checkAgainst(label: string, text: string, template: Template, drawnOptional = false): string[] {
  const findings: string[] = [];
  const say: Say = (line, what, fix) => findings.push(`${label}:${line}: ${what} (template ${template.file}); ${fix}`);
  const [opening, ...headed] = readSections(text);
  let entries = template.sections;
  const variants = template.variants;
  if (variants) {
    const value = headField(text, variants.by) ?? "";
    const set = variants.sets[value];
    if (set === undefined) {
      const known = Object.keys(variants.sets).filter((key) => key !== "");
      findings.push(`${label}:1: the head's ${variants.by} is "${value}", which the template does not know (template ${template.file}); use one of ${known.join(", ")}`);
    } else entries = [...template.sections, ...set];
  }
  let leading = 0;
  while (leading < entries.length) {
    const one = entries[leading];
    if (one.kind === "fixed" && one.heading === null) leading++; else break;
  }
  // A workstream's page leaves its drawn parts to the site, so a section the template fixes to extension blocks is not required of it.
  const sections = entries.slice(leading).map((one): Entry =>
    drawnOptional && one.kind === "fixed" && (one.blocks ?? []).some((block) => block.startsWith("EXTENSION:")) ? { ...one, required: false } : one);
  const lead = entries.slice(0, leading).find((one) => one.depth !== undefined);
  if (lead) for (const why of thin(opening, lead.depth)) say(opening.line, `the opening ${why}`, "write what the template's note for the opening asks, in the block it names");
  checkLevel(sections, headed, opening.line, "the page", 2, say);
  return findings;
}

/** A page against every template that serves it: it passes where one is met in full, and is reported against the nearer where none is. */
export function checkPage(label: string, path: string, text: string, kind: string, drawnOptional = false, all: Template[] = readTemplates()): string[] {
  const served = templatesFor(kind, path, all);
  if (served.length === 0) return [];
  const results = served.map((one) => checkAgainst(label, text, one, drawnOptional));
  if (results.some((found) => found.length === 0)) return [];
  return results.reduce((nearest, found) => (found.length < nearest.length ? found : nearest));
}

// ---------------------------------------------------------------------------- which pages are read

const slashes = (path: string): string => path.split("\\").join("/");

/** Where a source page sits, and so which template it is read against: by page kind (a site's page, from its head), or by the template's own file. */
export type Seat =
  | { place: "kind"; kind: string; drawn: boolean }
  | { place: "files"; files: string[] };

/**
 * The page kind of each items record type whose text is a written page (RULE.SUPPORT.APPS.351): its `body.md` sits in the record's folder,
 * `data/datasets/<code>/records/<record-type>/<id>/body.md`, and carries no head. A `SITE_PAGE` takes its page type from the record's row, which
 * a body does not hold, so it is read against no template here.
 */
const BODY_KINDS: Record<string, string> = {
  "help-article": "HELP_TOPIC", "guide-task": "GUIDE_TOPIC", "blog-post": "BLOG_TOPIC", "changelog-release": "CHANGELOG_TOPIC", "custom-page": "COMMON_CUSTOM",
};

/** What a path is: the body of an items record of a site, a book or workstream file with a template of its own, or none of these. */
export function pageSeat(path: string): Seat | null {
  const norm = slashes(path);
  if (!norm.endsWith(".md")) return null;
  if (new RegExp(`(?:^|/)${WORKSTREAMS}/[^/]+/approach\\.md$`).test(norm)) return { place: "kind", kind: "WORKSTREAMS_WORKSTREAM", drawn: true };
  if (new RegExp(`(?:^|/)${WORKSTREAMS}/[^/]+/arcs/[^/]+/arc\\.md$`).test(norm)) return { place: "kind", kind: "WORKSTREAMS_ARC", drawn: true };
  const body = /(?:^|\/)data\/(?:datasets|sites)\/[^/]+\/records\/([a-z][a-z0-9-]*)\/[^/]+\/body\.md$/.exec(norm);
  if (body) return BODY_KINDS[body[1]] ? { place: "kind", kind: BODY_KINDS[body[1]], drawn: false } : null;
  // Workstream files: a plan, a handover and an order, in the arc's notes.
  if (/\/notes\/[^/]+\/plan\.md$/.test(norm)) return { place: "files", files: ["workstream/plan-template.md"] };
  if (/\/notes\/[^/]+\/(?:[^/]*-)?handover\.md$/.test(norm)) return { place: "files", files: ["workstream/handover-template.md"] };
  if (/\/notes\/[^/]+\/orders\/(?!.*\.report\.md$)[^/]+\.md$/.test(norm)) return { place: "files", files: ["workstream/order-template.md"] };
  // Book and docs seats.
  if (/(?:^|\/)CONCEPT\.md$/.test(norm)) return { place: "files", files: ["docs/concept/concept-template.md"] };
  // A report is a data page of the Insights site, drawn from records: it has no Markdown template to hold it to (RULE.DEVEX.WORKSPACE.719).
  if (/(?:^|\/)docs\/05-reports\/.+\.md$/.test(norm) && !/(?:^|\/)README\.md$/.test(norm)) return null;
  const docs = new RegExp(`(?:^|/)${DOCS}/(0[1-5]-[^/]+|${POCKET.registers})/(.+\\.md)$`).exec(norm);
  if (!docs) return null;
  const [, seat, rest] = docs;
  const depth = rest.split("/").length - 1;
  if (seat === POCKET.registers) return { place: "files", files: [`${DOCS}/${POCKET.registers}/register-template.md`] };
  if (/(?:^|\/)README\.md$/.test(rest)) {
    if (depth === 1) return { place: "files", files: ["docs/readmes/domain-readme-template.md"] };
    if (depth >= 2 && seat !== SEAT.capabilities) return { place: "files", files: ["docs/readmes/subdomain-readme-template.md"] };
    return null;
  }
  if (seat.startsWith("02-")) return { place: "files", files: [`${DOCS}/${CONSTRUCT_PAGES}/construct-template.md`] };
  if (seat.startsWith("03-")) return { place: "files", files: ["docs/behaviors/behaviors-template.md"] };
  if (seat.startsWith("04-")) return { place: "files", files: ["docs/capabilities/capability-template.md", "docs/capabilities/standard-template.md"] };
  if (seat.startsWith("05-")) return { place: "kind", kind: "GUIDE_TOPIC", drawn: false };
  return null;
}

/** The lines a page kept from the finished sample its kind is written from (RULE.DEVEX.WORKSPACE.837), one string for each. */
function sampleFindings(label: string, text: string, served: Template[], dir: string | null = templatesDir()): string[] {
  if (!dir) return [];
  return [...new Set(served.flatMap((one) => one.samples ?? []))].flatMap((sample) => {
    let held: string;
    try { held = readFileSync(join(dir, sample), "utf8"); } catch { return []; }
    return copiedLines(text, held).map((one) => `${label}:${one.line}: keeps a line of ${sample}, which is read and never copied; write this page's own`);
  });
}

/** What a workstream's Overview or page kept from its template's sample, as the notes its command prints; "" where it kept nothing. */
export function sampleNote(file: string, text: string): string {
  return sampleFindings("body.md", text, readTemplates().filter((one) => one.file === file)).map((one) => `\nnote · ${one}`).join("");
}

/** The findings, as SOFT, for a source page's text written at `path`; none where the page is no source page or its kind has no template. */
export function pageTemplateFindings(path: string, text: string, all: Template[] = readTemplates()): Finding[] {
  const seat = pageSeat(path);
  if (!seat) return [];
  const label = slashes(path).split("/").slice(-3).join("/");
  let found: string[];
  let served: Template[];
  if (seat.place === "kind") {
    served = templatesFor(seat.kind, path, all);
    found = checkPage(label, path, text, seat.kind, seat.drawn, all);
  } else {
    served = all.filter((one) => seat.files.includes(one.file));
    if (served.length === 0) return [];
    const results = served.map((one) => checkAgainst(label, text, one));
    found = results.some((one) => one.length === 0) ? [] : results.reduce((nearest, one) => (one.length < nearest.length ? one : nearest));
  }
  return [...found, ...sampleFindings(label, text, served)].map((message): Finding => ["SOFT", message]);
}
