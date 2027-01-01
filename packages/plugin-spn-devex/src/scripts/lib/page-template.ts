// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § Page kind templates · § Page templates
// The chapter is the source of truth. A rule change is edited there first, then here, in the same change.
//
// A written page read against the template of its kind, while it is written.
//
// A template is a head, which says in words how the page is written, and the clean page below it, which is what is copied. So a page is
// told three things and no more: the `##` headings of its template it does not hold, what it kept of the template (a placeholder, a word
// of its head), and the lines it kept of the finished sample. Every finding is SOFT: how much a section holds is the writer's to judge.
// Which page a template serves is told here by its path, and the finished sample stands beside the template under the same name.

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { CONSTRUCT_PAGES, DOCS, PLUGIN_TEMPLATES, POCKET, SEAT, WORKSTREAMS } from "../../../../plugin-support-lib/src/lib/docs-tree.ts";
import { copiedLines } from "./page-notes.ts";

export type Finding = [severity: string, message: string];

/** One template: its file below the templates folder, its id, how its page is written, the headings a page is expected to hold, and its placeholders. */
export type Template = { file: string; id: string | null; instructions: string; headings: string[]; slots: string[] };

type Json = Record<string, unknown>;
const isRecord = (value: unknown): value is Json => value !== null && typeof value === "object" && !Array.isArray(value);

/** A placeholder: a brace that opens on a word. A block's attributes (`{view=grid}`) and an object of a code sample are none. */
const SLOT = /\{(?=[A-Za-z…])[^{}\n="]*\}/g;
const HEAD = /<!--\s*spn:plugin\s*(\{[\s\S]*?\})\s*-->/;

/** The `##` headings of a text, outside its fences and comments. */
export function headingsOf(text: string): string[] {
  const out: string[] = [];
  let fence: string | null = null;
  for (const line of text.replace(/<!--[\s\S]*?-->/g, "").split("\n")) {
    const edge = /^\s*(`{3,}|~{3,})/.exec(line);
    if (fence !== null) { if (edge && edge[1][0] === fence[0] && edge[1].length >= fence.length) fence = null; continue; }
    if (edge) { fence = edge[1]; continue; }
    const heading = /^##\s+(.+?)\s*#*\s*$/.exec(line);
    if (heading) out.push(heading[1]);
  }
  return out;
}

/** A template read from the plugin's copy, or null where the file has no head that says how its page is written. */
export function parseTemplate(file: string, text: string): Template | null {
  const match = HEAD.exec(text);
  if (!match) return null;
  try {
    const head: unknown = JSON.parse(match[1]);
    if (!isRecord(head) || head.type !== "TEMPLATE" || typeof head.agentInstructions !== "string") return null;
    const page = text.slice(match.index + match[0].length).replace(/<!--[\s\S]*?-->/g, "");
    return {
      file, id: isRecord(head.page) && typeof head.page.id === "string" ? head.page.id : null, instructions: head.agentInstructions,
      // A heading that is a placeholder is any heading, so a page is not asked for it.
      headings: headingsOf(page).filter((one) => !one.match(SLOT)), slots: [...new Set(page.match(SLOT) ?? [])],
    };
  } catch { return null; }
}

/** The plugin's copy of the templates, found up from this file in source or in a bundle; null where absent. */
export function templatesDir(from: string = dirname(fileURLToPath(import.meta.url))): string | null {
  for (let dir = from; dirname(dir) !== dir; dir = dirname(dir)) {
    const found = join(dir, PLUGIN_TEMPLATES);
    if (existsSync(found)) return found;
  }
  return null;
}

/** Every Markdown template below the folder, as its path there. */
export function templateFiles(dir: string, prefix = ""): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? templateFiles(join(dir, entry.name), `${prefix}${entry.name}/`)
      : entry.name.endsWith("-template.md") ? [`${prefix}${entry.name}`] : []).sort();
}

const held = new Map<string, Template | null>();

/** One template of the plugin's copy by its file, read once; null where it is not there or does not read. */
export function readTemplate(file: string, dir: string | null = templatesDir()): Template | null {
  if (!dir) return null;
  const path = join(dir, file);
  if (!held.has(path)) held.set(path, existsSync(path) ? parseTemplate(file, readFileSync(path, "utf8")) : null);
  return held.get(path) ?? null;
}

// ---------------------------------------------------------------------------- which template a page is written from

/** The template of each page of a workstream: its Overview, a page of each domain, a custom page, and a release's note. */
export const WORKSTREAM_TEMPLATES: Record<string, string> = {
  OVERVIEW: `${POCKET.artifacts}/${WORKSTREAMS}/overview-template.md`, PRODUCT: `${POCKET.artifacts}/${WORKSTREAMS}/product-template.md`, SURFACE: `${POCKET.artifacts}/${WORKSTREAMS}/surface-template.md`,
  APPS: `${POCKET.artifacts}/${WORKSTREAMS}/apps-template.md`, INFRA: `${POCKET.artifacts}/${WORKSTREAMS}/infra-template.md`, ANALYTICS: `${POCKET.artifacts}/${WORKSTREAMS}/analytics-template.md`,
  DELIVERY: `${POCKET.artifacts}/${WORKSTREAMS}/delivery-template.md`, CUSTOM: `${POCKET.artifacts}/common/custom-template.md`,
};

/** The templates a guide may be written from: a task, a move to a release, and the one that says how to test and verify. */
export const GUIDE_TEMPLATES = ["docs/guides/guide-template.md", "docs/guides/move-template.md", "docs/guides/test-and-verify-template.md"];

/**
 * The templates of each items record type whose text is a written page (RULE.SUPPORT.APPS.351): its `body.md` sits in the record's folder,
 * `data/datasets/<code>/records/<record-type>/<id>/body.md`, and carries no head. A `SITE_PAGE` takes its page type from the record's row, which
 * a body does not hold, so it is read against no template here.
 */
export const RECORD_TEMPLATES: Record<string, string[]> = {
  "help-article": [`${POCKET.artifacts}/help/article-template.md`], "guide-task": GUIDE_TEMPLATES, "blog-post": [`${POCKET.artifacts}/blog/post-template.md`],
  "changelog-release": [`${POCKET.artifacts}/changelog/release-template.md`], "custom-page": [WORKSTREAM_TEMPLATES.CUSTOM], "workstreams-overview": [WORKSTREAM_TEMPLATES.OVERVIEW],
};

/** The six Purpose pages, each with a template of its own, and the folder's first page. */
const PURPOSE = /^(?:\d+-)?(why|vision|who|what|how|goals)\.md$/;

const slashes = (path: string): string => path.split("\\").join("/");

/** The templates the page at a path may be written from; none where it is no written page, or its kind has no template. */
export function templatesFor(path: string): string[] {
  const norm = slashes(path);
  if (!norm.endsWith(".md")) return [];
  if (new RegExp(`(?:^|/)${WORKSTREAMS}/[^/]+/approach\\.md$`).test(norm)) return [WORKSTREAM_TEMPLATES.OVERVIEW];
  const body = /(?:^|\/)data\/(?:datasets|sites)\/[^/]+\/records\/([a-z][a-z0-9-]*)\/[^/]+\/body\.md$/.exec(norm);
  if (body) return RECORD_TEMPLATES[body[1]] ?? [];
  // Workstream files: a plan, a handover and an order, in the arc's notes.
  if (/\/notes\/[^/]+\/plan\.md$/.test(norm)) return ["workstream/plan-template.md"];
  if (/\/notes\/[^/]+\/(?:[^/]*-)?handover\.md$/.test(norm)) return ["workstream/handover-template.md"];
  if (/\/notes\/[^/]+\/orders\/(?!.*\.report\.md$)[^/]+\.md$/.test(norm)) return ["workstream/order-template.md"];
  // Book and docs seats.
  if (/(?:^|\/)CONCEPT\.md$/.test(norm)) return ["docs/concept/concept-template.md"];
  const docs = new RegExp(`(?:^|/)${DOCS}/(0[1-5]-[^/]+|${POCKET.registers})/(.+\\.md)$`).exec(norm);
  if (!docs) return [];
  const [, seat, rest] = docs;
  const depth = rest.split("/").length - 1;
  if (seat === POCKET.registers) return [`${DOCS}/${POCKET.registers}/register-template.md`];
  if (/(?:^|\/)README\.md$/.test(rest)) {
    if (seat.startsWith("01-")) return depth === 0 ? ["docs/purpose/readme-template.md", "docs/purpose/starter-template.md"] : [];
    if (depth === 1) return ["docs/readmes/domain-readme-template.md", "docs/readmes/area-readme-template.md"];
    return depth >= 2 && seat !== SEAT.capabilities ? ["docs/readmes/subdomain-readme-template.md", "docs/readmes/domain-readme-template.md"] : [];
  }
  if (seat.startsWith("01-")) { const named = PURPOSE.exec(rest); return named ? [`docs/purpose/${named[1]}-template.md`] : []; }
  if (seat.startsWith("02-")) return [`${DOCS}/${CONSTRUCT_PAGES}/construct-template.md`];
  if (seat.startsWith("03-")) return ["docs/behaviors/behaviors-template.md"];
  if (seat.startsWith("04-")) return ["docs/capabilities/capability-template.md", "docs/capabilities/standard-template.md"];
  return [];
}

/** The finished sample of a template, beside it under the same name; null where it has none. */
export function sampleOf(file: string, dir: string | null = templatesDir()): string | null {
  const sample = file.replace(/-template\.md$/, "-sample.md");
  return dir && existsSync(join(dir, sample)) ? sample : null;
}

// ---------------------------------------------------------------------------- reading a page

/** A heading as it is compared: lower case, less a count or a name after a dash. */
const plain = (heading: string): string => heading.replace(/\s+[—–-]\s+.*$/, "").trim().toLowerCase();

/** The headings of its template a page does not hold, as one note; "" where it holds them all. */
function missing(text: string, template: Template): string {
  const found = new Set(headingsOf(text).map(plain));
  const lacks = template.headings.filter((one) => !found.has(plain(one)));
  return lacks.length ? `has no ${lacks.map((one) => `"${one}"`).join(", ")}, which ${template.file} holds; write it, or leave it out where the template's instructions say so` : "";
}

/** What a page kept of its template: a placeholder, and a word of the template's own head. One string for each, with its line. */
export function keptOf(text: string, template: Template): string[] {
  const own = ['"isTemplate"', '"agentInstructions"', ...(template.id === null ? [] : [`"${template.id}"`])];
  let fenced = false;
  return text.split("\n").flatMap((line, at) => {
    if (/^\s*(?:`{3,}|~{3,})/.test(line)) { fenced = !fenced; return []; }
    // Inside code a brace may be the page's own (`/orders/{id}`), so there only a placeholder of several words is one of the template's.
    const prose = fenced ? "" : line.replace(/`[^`]*`/g, "");
    const left = [...new Set(line.match(SLOT) ?? [])].filter((one) => template.slots.includes(one) && (one.includes(" ") || prose.includes(one)));
    return [
      ...left.map((one) => `${at + 1}: still holds the template's ${one}; write what goes there`),
      // A page about templates names the words of a head in code, so only one left standing in the page itself is a leftover.
      ...own.filter((one) => prose.includes(one)).map((one) => `${at + 1}: still holds ${one} of the template's own head; take it out`),
    ];
  });
}

/** The lines a page kept from the finished sample of its kind (RULE.DEVEX.WORKSPACE.837), one string for each. */
function copiedOf(text: string, file: string, dir: string | null = templatesDir()): string[] {
  const sample = sampleOf(file, dir);
  if (!dir || !sample) return [];
  return copiedLines(text, readFileSync(join(dir, sample), "utf8")).map((one) => `${one.line}: keeps a line of ${basename(sample)}, which is read and never copied; write this page's own`);
}

/** What a page of a workstream kept of its template and of the finished sample, as the notes its command prints; "" where it kept nothing. */
export function keptNote(file: string, text: string): string {
  const template = readTemplate(file);
  return [...(template ? keptOf(text, template) : []), ...copiedOf(text, file)].map((one) => `\nnote · body.md:${one}`).join("");
}

/** The findings, as SOFT, for a page's text written at `path`; none where it is no written page. Where several templates serve it, the nearest is the one it is read against. */
export function pageTemplateFindings(path: string, text: string): Finding[] {
  const label = slashes(path).split("/").slice(-3).join("/");
  const results = templatesFor(path).flatMap((file) => {
    const template = readTemplate(file);
    if (!template) return [];
    const lacks = missing(text, template);
    return [{ gap: lacks ? template.headings.length - template.headings.filter((one) => headingsOf(text).map(plain).includes(plain(one))).length : 0, said: [...(lacks ? [`1: ${lacks}`] : []), ...keptOf(text, template), ...copiedOf(text, file)] }];
  });
  if (!results.length) return [];
  return results.reduce((near, one) => (one.gap < near.gap ? one : near)).said.map((said): Finding => ["SOFT", `${label}:${said}`]);
}
