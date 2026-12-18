// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § The header · § The blocks · § The shape of a section, on every page kind · § One stylesheet, served in versions
//           docs/04-capabilities/01-devex/05-workspace/04-docs/02-document.md § Metadata
// The chapters are the source of truth. A rule change is edited there first, then here, in the same change.
//
// The page, produced from the seat file. The agent authors the markdown; this writes the HTML —
// the body from the markdown, each figure drawn from its spec, then the furniture. So a page is
// never hand-edited, and the header can never disagree with the block it is rendered from.
// Every class it writes opens with `sds-`, and the furniture is the two lines that load the shared files.
//
// It is deliberately a small renderer rather than a markdown library: the seat file's grammar is
// closed — headings, paragraphs, tables, lists, fenced blocks — and a dependency would have to be
// installed on a partner's machine to read a document.

import { execFileSync } from "node:child_process";
import { dirname, join, relative, resolve, sep } from "node:path";
import { existsSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";

import { draw, figureOf, type Spec } from "./draw.ts";
import { readsAsCondition } from "./block-fit.ts";
import { sentenceColumn } from "./item-cells.ts";
import { colours, linesOf } from "./code-colour.ts";
import { isSeatFile, producedPageOf, visibilityOf } from "../../../../plugin-support-lib/src/lib/docs-tree.ts";
import { stylesDir } from "../../../../plugin-support-lib/src/lib/page-styles.ts";
import { RULE_ID_SRC, chipOf, parseFields } from "../../../../plugin-support-lib/src/lib/rule-mark.ts";

/** The words of a short name: a run that holds a letter or a digit, so a dash, a `·` and a number's separator are not words (RULE.DEVEX.WORKSPACE.517). */
export const nameWords = (name: string): number => name.split(/\s+/).filter((word) => /[\p{L}\p{N}]/u.test(word)).length;

/** `stops` says the finding is the render's: the page is not written while it stands (RULE.DEVEX.WORKSPACE.538). */
export type Finding = { message: string; line?: number; stops?: boolean };

// ---------------------------------------------------------------------------- the UNIT block

/**
 * The render of one file: what `spnutils apps surface render --file <file> --app <code> --modes LIGHT,DARK --devices DESKTOP` prints,
 * or the words it refused with: the markup of the tree alone, for each mode and device.
 * It is ONE FUNCTION, so a test replaces it with `setUnitRender`.
 */
export type UnitRender = (file: string, options?: { app: string; ds?: string }) => string;

/**
 * The app a `unit` fence is drawn under when the fence names none: `surface`, Surface's own brand-free language (decided by the lead,
 * 2026-11-23). It is drawn with `--ds <version>`, the version `design-system-units.css` was cut from; a fence naming another app sends no `--ds`.
 */
export const DEFAULT_RENDER_APP = "surface";

const findingWords = (findings: any[]): string => findings.map((f: any) => (typeof f === "string" ? f : f?.message ?? JSON.stringify(f))).join("; ");

/**
 * The page of each mode in what the render printed. Two shapes are read. The new render prints
 * `{ renderVersion, ds, app, renders: { LIGHT: { DESKTOP: { html, findings } }, DARK: { … } } }`, and the page of a mode is its first
 * device's `html`; a finding in any mode or device stops the write with the render's words. The released render prints
 * `{ pages: [{ html, findings }] }`, and its first page stands for both modes. Printed text that is no JSON is the page itself.
 */
export function pagesFromRender(printed: string): { LIGHT: string; DARK: string } {
  const text = printed.trim();
  if (!text.startsWith("{")) return { LIGHT: printed, DARK: printed };
  let out: any;
  try { out = JSON.parse(text); } catch { return { LIGHT: printed, DARK: printed }; }
  if (out && typeof out.renders === "object" && out.renders) {
    const pages: Record<string, string> = {};
    const said: any[] = [];
    for (const [mode, devices] of Object.entries<any>(out.renders)) {
      for (const [device, one] of Object.entries<any>(devices ?? {})) {
        if (Array.isArray(one?.findings)) said.push(...one.findings);
        if (!(mode in pages) && typeof one?.html === "string") pages[mode] = one.html;
        else if (typeof one?.html !== "string") said.push(`the render printed no page for ${mode} on ${device}: its JSON holds no \`html\``);
      }
    }
    if (said.length) throw new Error(findingWords(said));
    const light = pages.LIGHT ?? pages.DARK, dark = pages.DARK ?? pages.LIGHT;
    if (light === undefined || dark === undefined) throw new Error("the render printed no page: its JSON holds no `renders`");
    return { LIGHT: light, DARK: dark };
  }
  const first = Array.isArray(out?.pages) ? out.pages[0] : out;
  const findings = Array.isArray(first?.findings) ? first.findings : [];
  if (findings.length) throw new Error(findingWords(findings));
  if (typeof first?.html !== "string") throw new Error("the render printed no page: its JSON holds no `html`");
  return { LIGHT: first.html, DARK: first.html };
}

/** The first mode's page of what the render printed (see `pagesFromRender`). */
export function pageFromRender(printed: string): string { return pagesFromRender(printed).LIGHT; }

const spnutilsRender: UnitRender = (file, options = { app: DEFAULT_RENDER_APP }) => {
  try {
    return execFileSync("spnutils", ["apps", "surface", "render", "--file", file, "--app", options.app, ...(options.ds ? ["--ds", options.ds] : []), "--modes", "LIGHT,DARK", "--devices", "DESKTOP"],
      { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], maxBuffer: 64 * 1024 * 1024 });
  } catch (error) {
    const failed = error as { stdout?: unknown; stderr?: unknown; message?: string };
    throw new Error(`${String(failed.stderr ?? "")}${String(failed.stdout ?? "")}`.trim() || String(failed.message));
  }
};
let unitRender: UnitRender = spnutilsRender;
/** Replace the render, or give back the real one with no argument. */
export function setUnitRender(render: UnitRender = spnutilsRender): void { unitRender = render; }

/**
 * The version of `@saasplane/support-web-ds-ts` the docs stylesheet's Support release pins: the tag the tokens file in the
 * plugin's styles folder was copied from, which `docs styles cut` writes in its first line. Null where it cannot be read.
 */
export function designSystemVersion(styles: string | null = stylesDir(import.meta.dirname), file = "design-system-tokens.css"): string | null {
  if (!styles || !existsSync(join(styles, file))) return null;
  return /support-web-ds-ts v?(\d+\.\d+\.\d+)/.exec(readFileSync(join(styles, file), "utf8").split("\n")[0])?.[1] ?? null;
}

/** Set by `unitFrame` when a page draws a unit, so the page links `design-system-units.css` (`ds-unit.css` in a version before 1.16.0); reset for every page. */
let unitUsed = false;
/** The page's link to the shared docs stylesheet, which a framed unit's document takes its `design-system.css` link from; set for every page. */
let unitStylesheet = "";

/**
 * The markup a render's printed page stands for in the docs page itself: the `<body>` content, with no `<style>` and no
 * `<script>`. A printed page with no `<body>` loses its document furniture instead.
 */
function unitMarkup(page: string): string {
  const body = /<body\b[^>]*>([\s\S]*?)<\/body>/i.exec(page);
  let html = body ? body[1] : page.replace(/<!doctype[^>]*>/gi, "").replace(/<head\b[\s\S]*?<\/head>/gi, "").replace(/<\/?html\b[^>]*>/gi, "");
  html = html.replace(/<style\b[\s\S]*?<\/style>/gi, "").replace(/<script\b[\s\S]*?<\/script>/gi, "");
  return html.trim();
}

/**
 * A fence tagged `unit`: one tree, a unit with its props. It is wrapped as a render file and drawn by the render, and the
 * unit's own markup stands in the page, once in light and once in dark, side by side (`.sds-unit`, styled by `design-system-units.css`),
 * with the tree below as code. A window-sized unit (the first unit is `DSLayout`, or the tree has more than one section) is drawn in an `iframe`
 * instead, 640px high and full width, whose `srcdoc` is a document built from the render's markup, with `design-system.css` linked at the page's own stylesheet version and `data-mode` set, one for light and one for dark; a top-level
 * `"frame": true|false` forces either. The tree may carry a top-level `"caption"`: it is the figcaption's text, the unit's name stays
 * as the small label. `caption`, `frame` and `app` (the code of the app row it is drawn under) are taken out before the render and before the tree is shown. A tree that is no JSON, a refusal
 * and a finding each stop the write with the render's words.
 */
function unitFrame(body: string[], findings: Finding[]): string {
  const stop = (message: string): string => { findings.push({ message, stops: true }); return ""; };
  let tree: any;
  try { tree = JSON.parse(body.join("\n")); } catch (e) { return stop(`a \`unit\` fence is not strict JSON — ${(e as Error).message}`); }
  let caption = "";
  let forced: boolean | null = null;
  let app = DEFAULT_RENDER_APP;
  if (tree && typeof tree === "object" && !Array.isArray(tree) && ("caption" in tree || "frame" in tree || "app" in tree)) {
    const { caption: said, frame, app: named, ...rest } = tree;
    if (named !== undefined) {
      if (typeof named !== "string" || !named.trim()) return stop("a `unit` fence's `app` is the code of an app row, a string: the app the unit is drawn under");
      app = named.trim();
    }
    if (said !== undefined) {
      if (typeof said !== "string") return stop("a `unit` fence's `caption` is a string, the words under the unit");
      caption = said.trim();
    }
    if (frame !== undefined) {
      if (typeof frame !== "boolean") return stop("a `unit` fence's `frame` is `true` or `false`: `true` draws the unit in a frame, `false` draws it inline");
      forced = frame;
    }
    tree = rest;
  }
  const sections = Array.isArray(tree?.sections) ? tree.sections : [tree];
  const name = sections[0]?.unit;
  if (typeof name !== "string") return stop("a `unit` fence holds a tree whose first unit has no name: `{ \"unit\": \"DSFeature\", \"props\": { … } }`");
  // A window-sized unit, a layout or a page of several sections, stands in a frame of its own; `frame` says otherwise.
  const framed = forced ?? (name === "DSLayout" || sections.length > 1);
  // The render takes the tree alone, and the app row it is drawn under comes from `--app`. The `surface` app is drawn with the design
  // system version its unit stylesheet was cut from, so a unit's markup and its styles always match.
  const ds = app === DEFAULT_RENDER_APP ? (designSystemVersion(undefined, "design-system-units.css") ?? designSystemVersion()) : null;
  if (app === DEFAULT_RENDER_APP && !ds) return stop("a `unit` fence cannot be drawn: the docs stylesheet's design-system version is not read from `design-system-units.css` or `design-system-tokens.css` in the plugin's styles folder");
  const file = { treeVersion: 1, sections };
  const folder = mkdtempSync(join(tmpdir(), "spn-unit-"));
  let pages: { LIGHT: string; DARK: string };
  try {
    const path = join(folder, "unit.json");
    writeFileSync(path, JSON.stringify(file));
    pages = pagesFromRender(unitRender(path, { app, ...(ds ? { ds } : {}) }));
  } catch (e) {
    return stop(`the render stopped the \`${name}\` fence: ${(e as Error).message}`);
  } finally { rmSync(folder, { recursive: true, force: true }); }
  let mode: (m: "light" | "dark") => string;
  if (framed) {
    // The frame's document is built here from the render's markup, the way the surface page template builds its own: `design-system.css`
    // is linked at the version of the page's shared stylesheet, and the mode is set on `<html>`. The markup carries no page of its own.
    const link = /(?:docs-language|sds-docs)\.css/.test(unitStylesheet)
      ? unitStylesheet.replace(/(?:docs-language|sds-docs)\.css/, "design-system.css").replace(/\s(?:integrity|crossorigin)="[^"]*"/g, "") : "";
    const document = (m: "light" | "dark"): string => {
      const markup = unitMarkup(pages[m === "light" ? "LIGHT" : "DARK"]);
      const whole = `<!doctype html><html lang="en" data-mode="${m}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">${link}<style>html,body{margin:0}body{background:var(--surface,var(--background));color:var(--foreground)}</style></head><body><div id="root">${markup}</div></body></html>`;
      return whole.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
    };
    mode = (m) => `    <iframe class="sds-unit-frame" data-mode="${m}" title="${esc(name)}, ${m}" width="100%" height="640" srcdoc="${document(m)}"></iframe>`;
  } else {
    unitUsed = true;
    mode = (m) => `    <div class="sds-unit" data-mode="${m}">${unitMarkup(pages[m === "light" ? "LIGHT" : "DARK"])}</div>`;
  }
  const label = caption ? `<span class="sds-file-path">${inline(caption)}</span><span class="sds-file-lang">${esc(name)}</span>`
    : `<span class="sds-file-path">${esc(name)}</span><span class="sds-file-lang">unit</span>`;
  return `  <figure class="sds-file">\n    <figcaption>${label}</figcaption>\n`
    + `    <div class="sds-unit-pair">\n${mode("light")}\n${mode("dark")}\n    </div>\n`
    + `    <pre data-lang="json">${escapedCode(JSON.stringify(sections.length === 1 && !Array.isArray(tree?.sections) ? tree : { specVersion: 1, sections }, null, 2))}</pre>\n  </figure>`;
}

/**
 * A docs page draws a built unit as a skeleton of its structure, naming its showcase page (N017, 2026-11-24), so a `dg` skeleton that
 * names a built unit no longer stops the write. A `unit` fence draws a render, which belongs on a surface sample page (a design
 * language's samples or a surface page preview), so on a docs page it stops the write. `"planned": true` still marks a shape not built yet.
 */
let unitFenceAllowed = false;
/** Let a `unit` fence be drawn (a test of the drawing itself); a docs page never does. */
export function setUnitFence(allowed = false): void { unitFenceAllowed = allowed; }

const LENS_LABEL: Record<string, string> = {
  LEAD: "Engineering leader", BUSINESS: "Business manager", PRODUCT: "Product manager",
  ARCHITECT: "Architect", SERVER_DEV: "Backend developer", WEB_DEV: "Web developer",
  QA: "Quality engineer", INFRA: "DevOps engineer", TRUST: "Security engineer",
  PARTNER: "Partner / integrator", VOICE: "Editor", UX: "UX designer",
  STRATEGY: "Chief executive", UI: "UI designer", MARKETING: "Product marketer", SALES: "Sales lead",
  GROWTH: "Growth lead", SUPPORT: "Customer success lead", FINANCE: "Finance lead", DATA: "Data lead", AI: "AI lead",
};
const STATUS_GLYPH: Record<string, string> = { DONE: "&#x2705;", IMPLEMENTING: "&#x1F6A7;", PLANNING: "&#x1F52E;" };

/** The block a section declares, chosen the way the chapter's own order chooses it. */
const esc = (s: string) => s.replace(/&(?![a-zA-Z#][a-zA-Z0-9]*;)/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
/** Code is a literal, so every `&` is written as an entity: a block tagged with a language shows each character its author typed. */
const escapedCode = (code: string) => code.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/**
 * Inline markdown, in the order that stops one form eating another. Inline code is held behind a
 * marker so no later pass can see inside it — the marker carries its index in letters and is built
 * from SUB at runtime, for the reason `figures.ts` records: a digit in the marker gets matched, and
 * writing the control character as a literal puts raw NUL bytes in this file.
 */
/** The folder holding `docs/` that a seat file sits in: the repository root a `file=` path is read from. Null where the path has no `docs` folder. */
export function docsRoot(seat: string): string | null {
  const at = seat.lastIndexOf("/docs/");
  return at < 0 ? null : seat.slice(0, at);
}

/** The repository root the page is written from, set by `renderPage`; null where the caller names none. */
let pageRoot: string | null = null;

/**
 * How a relative link is re-expressed for the produced page. Set by `renderPage`, identity by default.
 *
 * A seat file's links are written from the SEAT's folder, and the page is produced into a different
 * one whose siblings carry different names — `platform-grants.md` beside the seat is
 * `platform-grants-construct.html` beside the page. Copying the href across verbatim broke a link on
 * **every produced page in the workspace, 166 of 166**, and no check saw it: `docs.ts audit` reads
 * structure and never follows a link.
 */
let rewriteHref: (href: string) => string = (h) => h;

const remotes = new Map<string, { top: string; url: string } | null>();

/**
 * The address of a file on github.com, read from the git remote of the repository that holds it, or null where there is no remote that names
 * github.com. It reads the remote with git and never the network.
 */
export function githubAddress(path: string): string | null {
  let file = path;
  try { file = realpathSync(path); } catch { /* a file not written yet keeps the path it was given */ }
  const folder = dirname(file);
  if (!remotes.has(folder)) {
    try {
      const top = execFileSync("git", ["-C", folder, "rev-parse", "--show-toplevel"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
      const raw = execFileSync("git", ["-C", folder, "remote", "get-url", "origin"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
      const found = /github\.com[:/]([^/\s]+\/[^/\s]+?)(?:\.git)?$/.exec(raw);
      remotes.set(folder, found ? { top, url: `https://github.com/${found[1]}` } : null);
    } catch { remotes.set(folder, null); }
  }
  const remote = remotes.get(folder);
  return remote ? `${remote.url}/blob/HEAD/${relative(remote.top, file).split(sep).join("/")}` : null;
}

/**
 * Re-express a seat file's link for the page produced from it.
 *
 * Resolve against the seat's folder, swap a construct seat file for the page produced from it, then
 * express the result relative to the page's own folder. A construct seat always owes a page, so the
 * swap is unconditional rather than a filesystem check — that keeps the answer the same whatever
 * order the pages are produced in. `README.md` is a domain face with no page, and keeps pointing at
 * the seat tree.
 */
export function hrefForPage(seat: string, out: string): (href: string) => string {
  const seatDir = dirname(seat);
  const outDir = dirname(out);
  // A public page links no `.md` seat file (RULE.DEVEX.WORKSPACE.555): a link to one becomes the file's address on github.com.
  const publicPage = visibilityOf(out) === "public";
  return (href) => {
    if (/^(?:[a-z]+:|#|\/\/|\/)/i.test(href)) return href;
    const hash = href.indexOf("#");
    const path = hash < 0 ? href : href.slice(0, hash);
    const frag = hash < 0 ? "" : href.slice(hash);
    if (!path) return href;
    let target = resolve(seatDir, path);
    if (isSeatFile(target)) target = producedPageOf(target);
    if (publicPage && target.endsWith(".md")) { const address = githubAddress(target); if (address) return address + frag; }
    const rel = relative(outDir, target);
    return (rel.startsWith(".") ? rel : `./${rel}`) + frag;
  };
}

/**
 * A rule's parenthesis shows as a chip: MUST and its class, or Guidance, with the id as its anchor so a citation can
 * link to it, and the holder on hover. A parenthesis that does not read stays as written, and the book check names it.
 */
// nosemgrep: javascript.lang.security.audit.detect-non-literal-regexp.detect-non-literal-regexp -- built from the parser's own constant
const RULE_MARK = new RegExp(`\\(rule (${RULE_ID_SRC})((?: \u00b7 [^()]+)*)\\)`, "g");
const chip = (whole: string, id: string, rest: string): string => {
  const read = parseFields(rest);
  if ("fault" in read || read.level === null) return whole;
  const { label, anchor, title } = chipOf(id, read.level, read.params);
  return `<a class="sds-badge" id="${anchor}" href="#${anchor}" title="${title}">${label}</a>`;
};

function inline(s: string): string {
  const SEP = String.fromCharCode(26);
  const code: string[] = [];
  const mark = (i: number) => {
    let out = "", n = i + 1;
    while (n > 0) { out = String.fromCharCode(97 + ((n - 1) % 26)) + out; n = Math.floor((n - 1) / 26); }
    return SEP + out + SEP;
  };
  let out = s.replace(/`([^`]+)`/g, (_, c) => { code.push(c); return mark(code.length - 1); });
  out = esc(out);
  out = out.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, t, h) => `<a href="${rewriteHref(h)}">${t}</a>`);
  out = out.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  out = out.replace(/(^|[^*])\*([^*]+)\*(?!\*)/g, "$1<em>$2</em>");
  out = out.replace(RULE_MARK, chip);
  return out.replace(new RegExp(`${SEP}([a-z]+)${SEP}`, "g"), (_, k: string) => {
    let i = 0;
    for (const ch of k) i = i * 26 + (ch.charCodeAt(0) - 96);
    return `<code>${esc(code[i - 1])}</code>`;
  });
}

/** A cell that a dash or nothing fills says nothing, so no level of an item cell is made from it. */
const isBlank = (cell: string): boolean => /^(?:—|–|-|&mdash;)?$/.test(cell.trim());

/** A level's text in bold, unless its author already set it so. */
const bold = (html: string): string => /^<strong>[\s\S]*<\/strong>$/.test(html) ? html : `<strong>${html}</strong>`;

/**
 * An item cell (05-pages.md § The shape of a section, on every page kind): the title in the first
 * paragraph, the line under it, and the facts as `Key: value` pairs in the page's small type. A level
 * with nothing to say is left out. The stylesheet tones and spaces the levels, so the cell carries no style.
 */
function itemCell(title: string, line: string, facts: [string, string][]): string {
  const said = facts.filter(([, value]) => !isBlank(value)).map(([key, value]) => `<span class="sds-fact-key">${esc(key)}</span><span class="sds-fact-value">${factHtml(value, key)}</span>`);
  return [
    isBlank(title) ? "" : `<p>${title}</p>`,
    isBlank(line) ? "" : `<p>${inline(line)}</p>`,
    said.length ? `<span class="sds-small sds-facts">${said.join(" &middot; ")}</span>` : "",
  ].join("");
}

/**
 * A Terms row's contract term as the page writes it: the seat's code as written, and a note the seat adds after the
 * code (`` `OrgType` — the closed set … ``) under it in the page's small type. A dash is an empty cell.
 */
function contractCell(cell: string): string {
  const noted = cell.match(/^((?:`[^`]+`(?:\s*[·,]\s*)?)+)\s+[—–]\s+([\s\S]+)$/);
  return noted ? `${inline(noted[1].trim())}<br><span class="sds-small">${inline(noted[2])}</span>` : inline(cell);
}

/**
 * The tables every construct carries, and the two shapes the corpus repeats, each written as item
 * cells: a column a reader compares down stays a column, and the rest of what a row says about its
 * item becomes a level of the item's cell. The seat file keeps its markdown columns, because the
 * glossary is generated from them. Any other table keeps its columns, except one whose cells hold sentences.
 */
const ITEM_SHAPES: { head: RegExp[]; columns: string[]; row: (cells: string[]) => string[]; tableClass?: string }[] = [
  { // Terms: three columns, because a reader compares the person's word with the contract's spelling down the rows.
    head: [/^Term$/, /^Contract term$/, /^What it means/],
    columns: ["Term", "Contract term", "Description"],
    // The shared styles give the three columns fixed shares, and stack a row under 40rem.
    tableClass: "sds-terms",
    row: ([term, contract, means]) => [
      isBlank(term) ? inline(contract) : `<strong>${inline(term)}</strong>`,
      isBlank(term) || isBlank(contract) ? "" : contractCell(contract),
      inline(means),
    ],
  },
  { // Binds: the rule and what it decides; the weight is read down the column.
    head: [/^Rule$/, /^What it decides$/, /^Weight$/],
    columns: ["Rule", "Weight"],
    row: ([rule, decides, weight]) => [itemCell(inline(rule), decides, []), inline(weight)],
  },
  { // A Model's pieces: the piece, the question it answers, and its terms.
    head: [/^Piece$/, /^The question it answers$/, /^Its terms$/],
    columns: ["Piece"],
    row: ([piece, question, terms]) => [itemCell(bold(inline(piece)), question, [["Terms", terms]])],
  },
  { // A Boundary's edges: what this construct owns beside what it refuses, and who owns that instead.
    head: [/^Owns$/, /^Refuses$/, /^Who owns that instead$/],
    columns: ["Owns", "Refuses"],
    // Both sides are lines, read across the row, so neither takes the title's tone.
    row: ([owns, refuses, instead]) => [inline(owns), inline(refuses) + itemCell("", "", [["Owned by", instead]])],
  },
];

/**
 * Any other table, where a column after the first holds sentences (RULE.DEVEX.WORKSPACE.259): that column is a level of
 * the first column's cell, under its title. One such column is the line; where several are, each is a paragraph led by
 * its column's name. Every other column stays, as written. A table with no column of sentences has no shape here.
 */
function sentenceShape(head: string[], rows: string[][]): (typeof ITEM_SHAPES)[number] | undefined {
  const folded = head.map((_, at) => at).filter((at) => at > 0 && sentenceColumn(rows.map((r) => inline(r[at] ?? ""))).sentences);
  if (!folded.length) return undefined;
  const kept = head.map((_, at) => at).filter((at) => at > 0 && !folded.includes(at));
  const words = (html: string): boolean => /[a-z]/i.test(html.replace(/<code\b[\s\S]*?<\/code>/gi, "").replace(/<[^>]+>/g, ""));
  return {
    head: [],
    columns: [inline(head[0]), ...kept.map((at) => inline(head[at]))],
    row: (cells) => {
      const title = inline(cells[0] ?? "");
      const lines = folded.map((at) => [head[at], cells[at] ?? ""]).filter(([, cell]) => !isBlank(cell))
        .map(([name, cell]) => folded.length === 1 ? `<p>${inline(cell)}</p>` : `<p><strong>${inline(name)}:</strong> ${inline(cell)}</p>`);
      const item = (isBlank(title) ? "" : `<p>${words(title) ? bold(title) : title}</p>`) + lines.join("");
      return [item, ...kept.map((at) => inline(cells[at] ?? ""))];
    },
  };
}

/**
 * A table whose first column is only a number (RULE.DEVEX.WORKSPACE.569): the number and the item's title, the second column, stand on one
 * line, and a column of sentences after them is the line under the title. Every other column stays, as written.
 */
function numberedShape(head: string[], rows: string[][]): (typeof ITEM_SHAPES)[number] | undefined {
  if (head.length < 2 || !rows.length || !rows.every((r) => /^\d+[.)]?$/.test((r[0] ?? "").trim()))) return undefined;
  const folded = head.map((_, at) => at).filter((at) => at > 1 && sentenceColumn(rows.map((r) => inline(r[at] ?? ""))).sentences);
  const kept = head.map((_, at) => at).filter((at) => at > 1 && !folded.includes(at));
  const sentences = sentenceColumn(rows.map((r) => inline(r[1] ?? ""))).sentences;
  return {
    head: [],
    columns: [inline(head[1]), ...kept.map((at) => inline(head[at]))],
    row: (cells) => {
      const title = inline(cells[1] ?? "");
      const lines = folded.map((at) => cells[at] ?? "").filter((cell) => !isBlank(cell)).map((cell) => `<p>${inline(cell)}</p>`);
      const number = `<span class="sds-num">${esc(cells[0].trim().replace(/[.)]$/, ""))}</span>`;
      return [`<p>${number} ${sentences ? title : bold(title)}</p>${lines.join("")}`, ...kept.map((at) => inline(cells[at] ?? ""))];
    },
  };
}

/** A plain table that reads as a catalog: a name column, a description column, and more than four rows. */
const NAME_HEAD = /^(?:name|term|item|block|unit|command|page|check|field|option|figure|kind|type|tool|file|rule|view|layout|part)s?$/i;
const DESCRIPTION_HEAD = /^(?:description|meaning|purpose|summary|what (?:it|this)\b.*|use|uses|does|about)$/i;
const bare = (cell: string): string => cell.replace(/[`*]/g, "").trim();
/** The description column's name where the table reads as a catalog, else null. */
function readsAsCatalog(head: string[], rows: string[][]): string | null {
  // A glossary, a Terms table and a Binds table stay tables: the docs tools build the glossary and the rules index from them (RULE.DEVEX.WORKSPACE.577).
  if (/^(?:term|rule)$/i.test(bare(head[0]))) return null;
  const at = head.findIndex((name, k) => k > 0 && DESCRIPTION_HEAD.test(bare(name)));
  return rows.length > 4 && head.length <= 3 && NAME_HEAD.test(bare(head[0])) && at > 0 ? bare(head[at]) : null;
}

function table(lines: string[], findings: Finding[] = []): string {
  // A `\|` inside a cell is a pipe the author wants shown, not a column break — markdown's own rule,
  // and the one the first pattern table in the corpus needed (`{org}-{family}-public\|-private`).
  const cells = (l: string) => l.trim().replace(/^\|/, "").replace(/\|$/, "").split(/(?<!\\)\|/).map((c) => c.trim().replace(/\\\|/g, "|"));
  const head = cells(lines[0]);
  const rows = lines.slice(2).map(cells);
  const shape = ITEM_SHAPES.find((one) => one.head.length === head.length && one.head.every((name, at) => name.test(head[at])))
    ?? numberedShape(head, rows) ?? sentenceShape(head, rows);
  // SOFT: a table of names and what each is, past four rows, is a catalog a reader browses (the block table in 05-pages.md).
  const described = ITEM_SHAPES.includes(shape as (typeof ITEM_SHAPES)[number]) ? null : readsAsCatalog(head, rows);
  if (described) findings.push({ message: `a table of ${rows.length} rows reads as a catalog, a \`${bare(head[0])}\` column and a \`${described}\` column: a \`:::records\` block (\`view=grid\`, or \`rows\` where the names are long) lets a reader browse them, and a plain table is for a wide comparison of attributes` });
  let columns = shape ? shape.columns : head.map(inline);
  let drawn = rows.map((r) => shape ? shape.row(r) : r.map(inline));
  let tableClass = shape?.tableClass;
  // A Terms table whose Contract term cells are all empty or a dash draws no Contract term column (RULE.DEVEX.WORKSPACE.574).
  if (tableClass === "sds-terms" && drawn.length && drawn.every((cells) => cells[1] === "")) {
    columns = columns.filter((_, at) => at !== 1);
    drawn = drawn.map((cells) => cells.filter((_, at) => at !== 1));
    tableClass = "sds-terms sds-terms-two";
  }
  const th = columns.map((c) => `<th>${c}</th>`).join("");
  const tb = drawn.map((cells) => `<tr>${cells.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("\n      ");
  return `  <div class="sds-scroll"><table${tableClass ? ` class="${tableClass}"` : ""}>\n    <thead><tr>${th}</tr></thead>\n    <tbody>\n      ${tb}\n    </tbody>\n  </table></div>`;
}

function anchorOf(text: string): string {
  return text.toLowerCase().replace(/`/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
}

// ---------------------------------------------------------------------------- the CATALOG block

/** The layouts and the media a `catalog` fence tag may name (the design system's `DSDataTableConfigLayoutType`, `DSItemMediaType`, `DSFeatureType`). */
const CATALOG_LAYOUTS = ["GRID", "LIST", "TABLE"];
const CATALOG_MEDIA = ["ICON", "MARK", "AVATAR", "AVATAR_GROUP", "MEDIA_TOP"];
/**
 * Where a LIST's facts stand (S75, the developer, 2026-11-24): `AFTER_DESCRIPTION`, the design system's own value
 * (`DSItemFactsPlacementType`) and the default, under the description; `END`, named for `DSItem`'s `endNode`, as columns at the
 * row's end under a header row. The fence chooses, and the writer never infers it.
 */
const CATALOG_FACTS = ["END", "AFTER_DESCRIPTION"];

/** The icons an `ICON` or `MARK` item may name, as the sample draws them (24-unit boxes, drawn by the stylesheet's stroke). */
const ICONS: Record<string, string> = {
  globe: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
  file: '<path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"/><path d="M14 2v5a1 1 0 0 0 1 1h5"/>',
  "file-x": '<path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"/><path d="M14 2v5a1 1 0 0 0 1 1h5"/><path d="m14.5 12.5-5 5"/><path d="m9.5 12.5 5 5"/>',
  shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
  key: '<path d="m2 21 9.6-9.6"/><path d="m7.5 15.5 2.3 2.3a1 1 0 0 1 0 1.4l-2.1 2.1a1 1 0 0 1-1.4 0L4 19"/><circle cx="15.5" cy="7.5" r="5.5"/>',
  "app-window": '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M10 4v4"/><path d="M2 8h20"/><path d="M6 4v4"/>',
  user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  circle: '<circle cx="12" cy="12" r="10"/>',
  // MARKETPLACE's mark: a Seeker finds and chooses among records (041 N017, the developer: 'include MARKETPLACE as category').
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.34-4.34"/>',
};

/** The drawings a `MEDIA_TOP` item may name: the four layouts' wireframes, and a plain frame for any other name. */
const WIRES: Record<string, string> = {
  rail: '<rect class="nav" x="1" y="1" width="34" height="94" rx="3"/><rect class="line" x="8" y="10" width="20" height="4" rx="2"/><rect class="line" x="8" y="22" width="16" height="3" rx="1.5"/><rect class="line" x="8" y="30" width="18" height="3" rx="1.5"/><rect class="line" x="12" y="38" width="14" height="3" rx="1.5"/><rect class="line" x="12" y="46" width="12" height="3" rx="1.5"/><rect class="line" x="46" y="12" width="60" height="5" rx="2"/><rect class="box" x="46" y="26" width="104" height="60" rx="3"/>',
  dock: '<rect class="nav" x="1" y="1" width="158" height="14" rx="3"/><rect class="line" x="8" y="6" width="20" height="4" rx="2"/><rect class="nav" x="8" y="22" width="34" height="66" rx="3"/><rect class="line" x="13" y="30" width="22" height="3" rx="1.5"/><rect class="line" x="13" y="38" width="18" height="3" rx="1.5"/><rect class="line" x="13" y="46" width="20" height="3" rx="1.5"/><rect class="line" x="52" y="24" width="56" height="5" rx="2"/><rect class="box" x="52" y="36" width="98" height="52" rx="3"/>',
  topnav: '<rect class="nav" x="1" y="1" width="158" height="14" rx="3"/><rect class="line" x="8" y="6" width="20" height="4" rx="2"/><rect class="line" x="80" y="6.5" width="14" height="3" rx="1.5"/><rect class="line" x="100" y="6.5" width="14" height="3" rx="1.5"/><rect class="line" x="120" y="6.5" width="14" height="3" rx="1.5"/><rect class="line" x="30" y="26" width="64" height="5" rx="2"/><rect class="box" x="30" y="38" width="100" height="50" rx="3"/>',
  canvas: '<rect class="box" x="50" y="22" width="60" height="52" rx="3"/><rect class="line" x="60" y="32" width="40" height="4" rx="2"/><rect class="line" x="60" y="44" width="40" height="6" rx="2"/><rect class="nav" x="60" y="58" width="40" height="8" rx="2"/>',
};

type CatalogItem = { name: string; line: string; third: string; anchor?: string; facts: [string, string][]; quote?: string; note?: [string, string]; guidance?: [string, string][]; detail?: [string, string][]; cases?: [string, string][] };
/** The detail lines of an item that open under its row as one fold, "Guidance" (S77, the developer, 2026-11-24: "a row opens to its guidance"). */
const GUIDANCE_KEYS = ["For", "Choose when", "Not when", "Rules"];
/** The lines that say how a kind is laid out, opening in a fold of their own, "Detail" (a page kind's level and order, the default case), and one `Case: Name | when` line for each case, a fold "Cases". */
const DETAIL_KEYS = ["Default case", "At level", "Order"];
function guidanceHtml(item: CatalogItem): string {
  const detail = item.detail?.length ? `<details class="sds-fold sds-guidance"><summary>Detail</summary>${item.detail.map(([key, value]) => `<p class="sds-small"><strong>${esc(key)}</strong> ${inline(value)}</p>`).join("")}</details>` : "";
  const cases = item.cases?.length ? `<details class="sds-fold sds-guidance"><summary>Cases</summary><ul class="sds-small">${item.cases.map(([name, when]) => `<li><strong>${inline(name)}</strong>${when ? ` ${inline(when)}` : ""}</li>`).join("")}</ul></details>` : "";
  if (!item.guidance?.length) return detail + cases;
  return detail + cases + `<details class="sds-fold sds-guidance"><summary>Guidance</summary>${item.guidance.map(([key, value]) => key === "Rules" ? `<p class="sds-small"><strong>${esc(key)}</strong> <span class="sds-guidance-ids">${value.split(/\s+/).filter(Boolean).map((id) => `<span>${esc(id)}</span>`).join("")}</span></p>` : `<p class="sds-small"><strong>${esc(key)}</strong> ${inline(value)}</p>`).join("")}</details>`;
}
type CatalogGroup = { name: string | null; items: CatalogItem[] };

/** A fence tag's `key=value` words, and the bare words beside them. */
function tagWords(tag: string): { words: string[]; options: Record<string, string> } {
  const words: string[] = [], options: Record<string, string> = {};
  for (const word of tag.split(/\s+/).filter(Boolean)) {
    const at = word.indexOf("=");
    if (at > 0) options[word.slice(0, at)] = word.slice(at + 1); else words.push(word);
  }
  return { words, options };
}

/**
 * A `catalog` fence's lines: an item is an unindented `Name | one line | third` line, and the indented lines under it are its
 * facts, `Key: value`, one a line; a key is a word or two, never a sentence. An indented `> text` line is what the item prints, drawn as a quoted
 * italic line, and an indented `~ Label: phrase` line is one conditional phrase, drawn as a note. A line `## <Group name>` starts a group.
 */
function catalogLines(body: string[], findings: Finding[]): CatalogGroup[] {
  const groups: CatalogGroup[] = [{ name: null, items: [] }];
  for (const raw of body) {
    if (!raw.trim()) continue;
    const group = /^##\s+(\S.*)$/.exec(raw);
    if (group) { groups.push({ name: group[1].trim(), items: [] }); continue; }
    if (/^\s+\S/.test(raw)) {
      const item = groups[groups.length - 1].items.at(-1);
      const fact = /^\s+[-*]?\s*([^:]+?):\s+(\S.*)$/.exec(raw);
      if (!item) { findings.push({ message: `a \`catalog\` fact with no item above it: "${raw.trim()}"` }); continue; }
      const quote = /^\s+>\s*(\S.*)$/.exec(raw);
      if (quote) { item.quote = quote[1].trim(); continue; }
      const note = /^\s+~\s*([^:]+?):\s+(\S.*)$/.exec(raw);
      if (note) { item.note = [note[1].trim(), note[2].trim()]; continue; }
      if (fact && fact[1].trim() === "Anchor" && /^[a-z0-9][a-z0-9-]*$/.test(fact[2].trim())) { item.anchor = fact[2].trim(); continue; }
      const detail = GUIDANCE_KEYS.find((key) => key !== "For" && fact?.[1].trim() === key);
      if (fact && detail) { (item.guidance ??= []).push([detail, fact[2].trim()]); continue; }
      if (fact && DETAIL_KEYS.includes(fact[1].trim())) { (item.detail ??= []).push([fact[1].trim(), fact[2].trim()]); continue; }
      if (fact && fact[1].trim() === "Case") { const [name, ...when] = fact[2].split(/\s+\|\s+/); (item.cases ??= []).push([name.trim(), when.join(" | ").trim()]); continue; }
      // A line of tags alone is a fact with no key, drawn as bare badges; it is allowed only as the item's one fact (S75).
      if (/^\s+(\[[^\]\[]+\]\s*)+$/.test(raw)) { item.facts.push(["", raw.trim()]); continue; }
      if (!fact || fact[1].trim().split(/\s+/).length > 3) { findings.push({ message: `a \`catalog\` fact is \`Key: value\`, with a key of a word or two, never a sentence: "${raw.trim()}"` }); continue; }
      item.facts.push([fact[1].trim(), fact[2].trim()]);
      continue;
    }
    if (raw.startsWith("#")) continue;
    const [name, line = "", third = ""] = raw.trim().replace(/^[-*]\s+/, "").split(/\s+\|\s+/).map((cell) => cell.trim());
    groups[groups.length - 1].items.push({ name, line, third, facts: [] });
  }
  // A `For:` line is guidance only beside another guidance line; alone it stays the fact it always was.
  for (const group of groups) for (const item of group.items) {
    const forAt = item.facts.findIndex(([key]) => key === "For");
    if (item.guidance?.length && forAt >= 0) item.guidance.unshift(["For", item.facts.splice(forAt, 1)[0][1]]);
  }
  if (!groups[0].items.length) groups.shift();
  return groups;
}

/** One item's media: the span (or, for `MEDIA_TOP`, the picture) the fence's one media names. */
function mediaOf(media: string, item: CatalogItem, findings: Finding[]): string {
  const text = item.name.replace(/`/g, "");
  if (media === "ICON" || media === "MARK") {
    const key = item.third.replace(/^`|`$/g, "").toLowerCase().replace(/[\s_]+/g, "-");
    if (key && !ICONS[key]) findings.push({ message: `a \`catalog\` item names the icon "${item.third}", which is none of: ${Object.keys(ICONS).join(", ")}` });
    return `<span class="sds-tile-media" data-media="${media}"><svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[key] ?? ICONS.circle}</svg></span>`;
  }
  if (media === "AVATAR") return `<span class="sds-tile-media" data-media="AVATAR">${esc((item.third || text.charAt(0)).toUpperCase())}</span>`;
  if (media === "AVATAR_GROUP") {
    const initials = (item.third ? item.third.split(",").map((one) => one.trim()).filter(Boolean) : [text.charAt(0)]).slice(0, 4);
    return `<span class="sds-tile-media" data-media="AVATAR_GROUP">${initials.map((one) => `<span>${esc(one.toUpperCase())}</span>`).join("")}</span>`;
  }
  const wire = item.third.replace(/^`|`$/g, "").toLowerCase();
  if (wire && !WIRES[wire]) findings.push({ message: `a \`catalog\` MEDIA_TOP item names the drawing "${item.third}", which is none of: ${Object.keys(WIRES).join(", ")}` });
  return `<div class="sds-tile-picture"><svg class="sds-wire" viewBox="0 0 160 96" aria-hidden="true"><rect class="frame" x="0.5" y="0.5" width="159" height="95" rx="4"/>${WIRES[wire] ?? ""}</svg></div>`;
}

/** A fact whose value is long (over about 40 characters) or holds a sentence (a full stop then more text, or over six words) takes a whole row; short facts share one. */
export function wideFact(value: string): boolean {
  const plain = value.replace(/<[^>]*>/g, "").trim();
  return plain.length > 40 || /\.\s+\S/.test(plain) || plain.split(/\s+/).length > 6;
}

/** A short fact is a word, a number, a status or a version: up to 20 characters, no sentence. */
export function shortFact(value: string): boolean {
  if (/^\s*(\[[^\]\[]+\]\s*)+$/.test(value)) return (value.match(/\[/g) ?? []).length <= 3;
  const plain = value.replace(/<[^>]*>/g, "").trim();
  return plain.length > 0 && plain.length <= 20 && !/[.!?]\s+\S/.test(plain);
}

/**
 * The fact names of a LIST whose items hold at most two short facts each, and at least one item holds one, in first-seen order
 * and at most two; else null (the list draws its facts under the description). An item without a fact leaves its column empty
 * (RULE.DEVEX.WORKSPACE.563), so one item with no fact never sends the whole list's facts under the line.
 */
export function sideFactKeys(items: CatalogItem[]): string[] | null {
  if (!items.some((item) => item.facts.length) || items.some((item) => item.facts.length > 2 || item.facts.some(([key, value]) => !key || !shortFact(value)))) return null;
  const keys: string[] = [];
  for (const item of items) for (const [key] of item.facts) if (!keys.includes(key)) keys.push(key);
  return keys.length <= 2 ? keys : null;
}

/** The value of a fact as JSON when it is an object or a list (a whole value in backticks or bare, an empty one too), else null. A string or a number is not. */
function jsonOf(value: string): unknown | null {
  const text = value.trim().replace(/^`([^`]+)`$/, "$1").trim();
  if (!/^[\[{]/.test(text)) return null;
  try {
    const parsed = JSON.parse(text);
    return parsed !== null && typeof parsed === "object" ? parsed : null;
  } catch { return null; }
}

/** A key in words: `roomAndLayouts` is "Room and layouts", `MARKETING_SITE` is "Marketing site". */
export function keyInWords(key: string): string {
  const spaced = key.replace(/[_-]+/g, " ").replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2").trim().toLowerCase();
  return spaced ? spaced[0].toUpperCase() + spaced.slice(1) : key;
}

let jsonPopovers = 0;

/** The pretty JSON with quiet colours: a key, a string, a number, and a boolean or null each take their own class. */
function jsonColoured(pretty: string): string {
  return esc(pretty).replace(/("(?:[^"\\\n]|\\.)*")(\s*:)?|\b(true|false|null)\b|(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)/g,
    (m, str, colon, word, num) => str ? (colon ? `<span class="sds-jk">${str}</span>${colon}` : `<span class="sds-js">${str}</span>`) : word ? `<span class="sds-jb">${word}</span>` : `<span class="sds-jn">${num}</span>`);
}

/** The chip's words in the code face: an object's count of keys, `{ 3 keys }`, never a key's name; a list's item count; `{}` or `[]` when empty. */
export function jsonChipWords(json: unknown): string {
  if (Array.isArray(json)) return json.length ? `[ ${json.length} ${json.length === 1 ? "item" : "items"} ]` : "[]";
  const count = Object.keys(json as object).length;
  if (!count) return "{}";
  return `{ ${count} ${count === 1 ? "key" : "keys"} }`;
}

const jsonBrackets = (v: unknown): [string, string] => (Array.isArray(v) ? ["[", "]"] : ["{", "}"]);

/** One scalar of the foldable tree, coloured like the formatted JSON. */
function jsonLeaf(v: unknown): string {
  return typeof v === "string" ? `<span class="sds-js">${esc(JSON.stringify(v))}</span>` : v === null || typeof v === "boolean" ? `<span class="sds-jb">${String(v)}</span>` : `<span class="sds-jn">${esc(String(v))}</span>`;
}

/**
 * One value of the foldable tree. An object or a list that holds something is a `<details>`: its summary shows the key and the opening bracket (and, closed, ` … }` or ` … ]`),
 * and it is open down to two levels (depth 0 and 1). An empty one and a scalar are one line.
 */
function jsonTree(v: unknown, key: string | null, depth: number, last: boolean): string {
  const k = key === null ? "" : `<span class="sds-jk">${esc(JSON.stringify(key))}</span>: `;
  const comma = last ? "" : ",";
  if (v === null || typeof v !== "object") return `<div class="sds-jt-line">${k}${jsonLeaf(v)}${comma}</div>`;
  const [open, close] = jsonBrackets(v);
  const entries = Array.isArray(v) ? v.map((one): [string | null, unknown] => [null, one]) : Object.entries(v as Record<string, unknown>);
  if (!entries.length) return `<div class="sds-jt-line">${k}${open}${close}${comma}</div>`;
  const inner = entries.map(([name, one], i) => jsonTree(one, name, depth + 1, i === entries.length - 1)).join("");
  return `<details class="sds-jt"${depth < 2 ? " open" : ""}><summary>${k}${open}<span class="sds-jt-more"> … ${close}${comma}</span></summary><div class="sds-jt-in">${inner}</div><div class="sds-jt-line sds-jt-end">${close}${comma}</div></details>`;
}

/**
 * A fact whose value is a JSON object or list (RULE.DEVEX.WORKSPACE.580): a chip with a tree icon and the value's count of keys or items, on one fill in the code face.
 * A short value (its formatted JSON is at most 20 lines) opens a popover under the chip, holding the coloured JSON with its copy button in the corner.
 * A long one opens a native dialog drawn as a sheet from the right (the whole screen on a phone): its head holds the fact's label, Collapse all, Expand all, copy
 * and close; its body is the value as nested `<details>`, open to two levels.
 */
function jsonFact(json: unknown, name: string): string {
  const id = `sds-json-${++jsonPopovers}`;
  const title = name.replace(/<[^>]*>/g, "").trim() || (Array.isArray(json) ? "List" : "Values");
  const label = jsonChipWords(json);
  const pretty = JSON.stringify(json, null, 2);
  const attr = pretty.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  const short = pretty.split("\n").length <= 20;
  const close = `<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false"><path d="M3.5 3.5l9 9m0-9l-9 9" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`;
  const icon = (cls: string, paths: string) => `<svg class="${cls}" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;
  const copyIcon = icon("sds-json-ico-copy", `<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>`);
  const checkIcon = icon("sds-json-ico-check", `<path d="M20 6 9 17l-5-5"/>`);
  const tree = `<svg class="sds-json-mark" viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12h-8"/><path d="M21 6H8"/><path d="M21 18h-8"/><path d="M3 6v4c0 1.1.9 2 2 2h3"/><path d="M3 10v6c0 1.1.9 2 2 2h3"/></svg>`;
  const copy = `<button type="button" class="sds-json-copy" aria-label="Copy JSON" data-tip="Copy JSON" data-json="${attr}">${copyIcon}${checkIcon}</button>`;
  const live = `<span class="sds-json-live" role="status" aria-live="polite"></span>`;
  const chipLabel = `${tree}<span class="sds-json-label">${esc(label)}</span>`;
  if (short) {
    return `<button type="button" class="sds-json-chip" data-json-open="${id}" popovertarget="${id}" aria-haspopup="true" aria-expanded="false" aria-label="${esc(label)}, JSON value, opens a popover">${chipLabel}</button>`
      + `<div id="${id}" class="sds-json-pop" popover="auto" aria-label="${esc(title)}">${copy}<pre><code>${jsonColoured(pretty)}</code></pre>${live}</div>`;
  }
  const fold = (action: string, text: string) => `<button type="button" class="sds-json-fold" data-json-fold="${action}">${text}</button>`;
  return `<button type="button" class="sds-json-chip" data-json-open="${id}" aria-haspopup="dialog" aria-expanded="false" aria-label="${esc(label)}, JSON value, opens a sheet">${chipLabel}</button>`
    + `<dialog id="${id}" class="sds-json-dialog" aria-labelledby="${id}-t">`
    + `<div class="sds-json-head"><div class="sds-json-titles"><div class="sds-json-title" id="${id}-t" role="heading" aria-level="2">${esc(title)}</div></div>`
    + `${fold("collapse", "Collapse all")}${fold("expand", "Expand all")}${copy}`
    + `<button type="button" class="sds-json-close" aria-label="Close" autofocus>${close}</button>${live}</div>`
    + `<div class="sds-json-body sds-json-code" role="region" tabindex="0" aria-label="JSON">${jsonTree(json, null, 0, true)}</div></dialog>`;
}

/** A fact's value drawn inline: a JSON object or list as a chip with its dialog (named by the fact's key), anything else as words (`inline`). */
function factHtml(value: string, key = ""): string {
  const json = jsonOf(value);
  return json === null ? inline(value) : jsonFact(json, key);
}

/** A fact's value: words as written, or tags where the value is only bracketed codes (`[UNIT] [COMPONENT]`), each drawn as a badge, for a value from a closed set. */
export function factValue(value: string, key = ""): string {
  const tags = /^\s*(\[[^\]\[]+\]\s*)+$/.test(value) ? [...value.matchAll(/\[([^\]]+)\]/g)].map((m) => m[1].trim()) : null;
  return tags ? `<span class="sds-tags">${tags.map((tag) => `<span class="sds-badge">${esc(tag)}</span>`).join(" ")}</span>` : factHtml(value, key);
}

/** Every fact name a set of items holds, in first-seen order; a keyless fact (tags alone) names none. */
function factKeys(items: CatalogItem[]): string[] {
  const keys: string[] = [];
  for (const item of items) for (const [key] of item.facts) if (key && !keys.includes(key)) keys.push(key);
  return keys;
}

/** One fact as a definition: its key over its value, or, with no key, the value's tags alone. */
function factCell(key: string, value: string): string {
  return key ? `<div><dt>${inline(key)}</dt><dd>${factValue(value, key)}</dd></div>` : `<div class="sds-tile-fact-bare"><dt hidden>Tags</dt><dd>${factValue(value)}</dd></div>`;
}

/** The cards of one set of items, as the fence's layout and media draw them. Without either, and with no facts, the one-line tile of old. */
/** An item's anchor as the id of its row or tile: an item that holds an `Anchor:` line (S87: the entry a sample's note links to). */
const anchorAttr = (item: CatalogItem): string => (item.anchor ? ` id="${item.anchor}"` : "");

function catalogHtml(items: CatalogItem[], layout: string | null, media: string | null, findings: Finding[], compact = false, factsAt: string | null = null): string {
  const hasFacts = items.some((item) => item.facts.length || item.quote || item.note || item.guidance?.length || item.detail?.length || item.cases?.length);
  const words = (text: string): number => text.trim().split(/\s+/).filter(Boolean).length;
  const longForCards = items.some((item) => words(item.name) > 4 || words(item.line ?? "") > 15 || item.facts.length > 3 || item.facts.some(([, value]) => words(value) > 5));
  if (!layout && longForCards) findings.push({ message: "these items are long for cards: layout=LIST (rule 549)" });
  const condition = items.find((item) => readsAsCondition(item.name));
  if (condition) findings.push({ message: `a \`catalog\` item "${condition.name}" reads as a condition: a first column of conditions is a table (rule 549)` });
  if (!layout && !media && !hasFacts) {
    const tiles = items.map((item) => { const { name, line, third } = item; return `    <div class="sds-tile"${anchorAttr(item)}><h4>${inline(name)}</h4>${line ? `<p>${inline(line)}</p>` : ""}${third ? `<p class="sds-small"><code>${esc(third.replace(/^`|`$/g, ""))}</code></p>` : ""}</div>`; });
    return `  <div class="sds-tiles">\n${tiles.join("\n")}\n  </div>`;
  }
  const kind = layout ?? "GRID";
  // A LIST HOLDS UP TO THREE FACT KEYS (RULE.DEVEX.WORKSPACE.576): four or more are a table's columns, not a row's facts.
  if (kind === "LIST") {
    // In a group panel a fact of bracketed codes is the row's badge, drawn at its end and not on the facts line, so it is not counted.
    const badge = (key: string): boolean => inGroup && items.every((item) => item.facts.every(([name, value]) => name !== key || /^\s*(\[[^\]\[]+\]\s*)+$/.test(value)));
    const named = factKeys(items).filter((key) => !badge(key));
    if (named.length >= 4) findings.push({ message: `a \`catalog layout=LIST\` holds up to three fact keys, this list names ${named.length} (${named.join(", ")}): fold a phrase into the item's line, or write a table`, stops: true });
    if (factsAt === "END" && !items.some((item) => item.facts.length)) findings.push({ message: "`facts=END` draws a column for each fact, and no item of this list holds one: write the facts under their items, or leave `facts=END` out (rule 563)" });
  }
  // IN A GROUP PANEL A LIST IS THE PLAN TABLE'S ROWS (the approach page's Plan): a line between rows, the name in bold, the description under it,
  // the facts on one small line under that joined with ` · `, and a fact that is only bracketed codes as a badge at the row's end.
  if (inGroup && kind === "LIST" && !media) {
    const rows = items.map((item) => {
      const tags = item.facts.find(([, value]) => /^\s*(\[[^\]\[]+\]\s*)+$/.test(value));
      const small = item.facts.filter((fact) => fact !== tags).map(([key, value]) => `${key ? `<span class="sds-fact-key">${inline(key)}</span>` : ""}<span class="sds-fact-value">${factHtml(value, key)}</span>`);
      const badge = tags ? factValue(tags[1]) : "";
      return `      <tr${anchorAttr(item)}><td><p><strong>${inline(item.name)}</strong></p>${item.line ? `<p>${inline(item.line)}</p>` : ""}${small.length ? `<span class="sds-small sds-facts">${small.join(" &middot; ")}</span>` : ""}${guidanceHtml(item)}</td>${items.some((one) => one.facts.some(([, value]) => /^\s*(\[[^\]\[]+\]\s*)+$/.test(value))) ? `<td>${badge}</td>` : ""}</tr>`;
    });
    return `  <div class="sds-scroll"><table>\n    <tbody>\n${rows.join("\n")}\n    </tbody>\n  </table></div>`;
  }
  if (kind === "TABLE") {
    if (media) findings.push({ message: `a \`catalog\` in TABLE has no media; \`media=${media}\` is not drawn` });
    const keys: string[] = [];
    for (const item of items) for (const [key] of item.facts) if (!keys.includes(key)) keys.push(key);
    const head = items.map((item) => `<th><h4>${inline(item.name)}</h4>${item.line ? `<p>${inline(item.line)}</p>` : ""}</th>`).join("");
    const rows = keys.map((key) => `      <tr><th>${inline(key)}</th>${items.map((item) => `<td>${inline(item.facts.find(([name]) => name === key)?.[1] ?? "")}</td>`).join("")}</tr>`);
    return `  <div class="sds-scroll"><table class="sds-catalog-table">\n    <thead><tr><th></th>${head}</tr></thead>\n    <tbody>\n${rows.join("\n")}\n    </tbody>\n  </table></div>`;
  }
  if (factsAt && kind !== "LIST") findings.push({ message: `a \`catalog\` places its facts with \`facts=\` in LIST only; \`facts=${factsAt}\` is not drawn in ${kind}` });
  const keyless = items.find((item) => item.facts.some(([key]) => !key) && item.facts.length > 1);
  if (keyless) findings.push({ message: `a \`catalog\` item "${keyless.name}" holds a line of tags with no key beside other facts: tags stand bare only as an item's one fact (S75)` });
  const keys = factKeys(items);
  // END: the facts stand as columns at the row's end under a header row, so every value must be short (rule 563, S75).
  let side: string[] | null = null;
  if (kind === "LIST" && factsAt === "END") {
    const long = items.flatMap((item) => item.facts.filter(([, value]) => !shortFact(value)).map(([key]) => `${item.name}: ${key}`));
    if (long.length) findings.push({ message: `\`facts=END\` draws each fact as a column, so each value is a word, a number, a status, a version (up to about 20 characters) or up to three tags; too long: ${long.join(", ")}. Write \`facts=AFTER_DESCRIPTION\` (rule 563)`, stops: true });
    if (keys.length > 3) findings.push({ message: `\`facts=END\` holds up to three columns, this list names ${keys.length}: write \`facts=AFTER_DESCRIPTION\` (rule 563)`, stops: true });
    if (items.some((item) => item.facts.some(([key]) => !key))) findings.push({ message: "`facts=END` heads each column with its key, so a line of tags with no key is not drawn there (S75)", stops: true });
    side = keys;
  } else if (kind === "LIST" && !factsAt && sideFactKeys(items)) {
    findings.push({ message: "every fact of this list is short: `facts=END` draws them as columns under a header row (rule 563)" });
  }
  // AFTER_DESCRIPTION: one fact name across the list is one `Key: value` line under the description; two or more are cells, each
  // key over its value, one column per key in the same place on every item, an empty cell kept (rule 563, S75).
  const below = kind === "LIST" && !side && keys.length >= 2 ? keys : null;
  let kept = media;
  if (kept === "MEDIA_TOP" && kind !== "GRID") { findings.push({ message: "a `catalog` draws `media=MEDIA_TOP` in GRID only" }); kept = null; }
  const tiles = items.map((item) => {
    const cell = ([key, value]: [string, string]): string => key && wideFact(value) && kind !== "LIST" ? factCell(key, value).replace("<div>", '<div class="sds-tile-fact-wide">') : factCell(key, value);
    // A GRID card's short facts stand side by side in one row, and its longer facts stack under them, each across the card
    // (S77, the developer, 2026-11-24: "if small side by side else vertical and when vertical add some spece between facts").
    const shortOnes = kind === "GRID" ? item.facts.filter(([key, value]) => key && shortFact(value)) : [];
    const sideBySide = shortOnes.length > 1;
    const stacked = sideBySide ? item.facts.filter((fact) => !shortOnes.includes(fact)) : item.facts;
    const facts = item.facts.length
      ? `<dl class="sds-tile-facts${kind === "LIST" && !side && !below ? " sds-tile-facts-one" : ""}">${sideBySide ? `<div class="sds-tile-fact-row">${shortOnes.map(([key, value]) => factCell(key, value)).join("")}</div>` : ""}${stacked.map(cell).join("")}</dl>` : "";
    if (kind === "GRID" && item.facts.length > 3) findings.push({ message: `a GRID card holds up to three facts, "${item.name}" has ${item.facts.length}; use \`layout=LIST\`` });
    const count = kind === "GRID" && item.facts.length ? ` data-facts="${Math.min((sideBySide ? 1 : 0) + stacked.length, 3)}"` : "";
    const words = `<h4>${inline(item.name)}</h4>${item.line ? `<p>${inline(item.line)}</p>` : ""}${item.quote ? `<p class="sds-tile-quote">&ldquo;${inline(item.quote)}&rdquo;</p>` : ""}${item.note ? `<p class="sds-tile-note"><span>${inline(item.note[0])}</span> <em>${inline(item.note[1])}</em></p>` : ""}`;
    if (kind === "LIST" && side) {
      const cells = side.map((key) => { const found = item.facts.find(([name]) => name === key); return found ? factCell(key, found[1]) : `<div class="sds-tile-fact-none"></div>`; });
      const mediaHtml = kept ? mediaOf(kept, item, findings) : "";
      return `    <div class="sds-tile"${anchorAttr(item)}><div class="sds-tile-main">${mediaHtml}<div class="sds-tile-body">${words}</div></div>\n      <dl class="sds-tile-facts">${cells.join("")}</dl></div>`;
    }
    if (kind === "LIST") {
      const mediaHtml = kept ? mediaOf(kept, item, findings) : "";
      const bare = item.facts.length === 1 && !item.facts[0][0];
      const shown = below && item.facts.length && !bare
        ? `<dl class="sds-tile-facts" data-columns="${Math.min(below.length, 3)}">${below.map((key) => { const found = item.facts.find(([name]) => name === key); return found ? factCell(key, found[1]) : `<div class="sds-tile-fact-none"></div>`; }).join("")}</dl>`
        : facts;
      return `    <div class="sds-tile"${anchorAttr(item)}>${mediaHtml}<div class="sds-tile-body">${words}\n      ${shown}${guidanceHtml(item)}</div></div>`;
    }
    if (kept === "MEDIA_TOP") return `    <div class="sds-tile"${anchorAttr(item)}${count}>${mediaOf(kept, item, findings)}\n      <div class="sds-tile-head"><div>${words}</div></div>\n      ${facts}</div>`;
    if (kept) return `    <div class="sds-tile"${anchorAttr(item)}${count}><div class="sds-tile-head">${mediaOf(kept, item, findings)}<div>${words}</div></div>\n      ${facts}</div>`;
    return `    <div class="sds-tile"${anchorAttr(item)}${count}><h4>${inline(item.name)}</h4>${item.line ? `<p class="sds-tile-line">${inline(item.line)}</p>` : ""}${item.third ? `<p class="sds-small"><code>${esc(item.third.replace(/^`|`$/g, ""))}</code></p>` : ""}\n      ${facts}</div>`;
  });
  const head = side ? `    <div class="sds-tiles-head" aria-hidden="true"><span>${inline(catalogNoun)}</span>${side.map((key) => `<span>${inline(key)}</span>`).join("")}</div>\n` : "";
  return `  <div class="sds-tiles${compact ? " sds-tiles-compact" : ""}" data-layout="${kind}"${side ? ` data-facts="side" data-columns="${side.length}"` : ""}${kept ? ` data-media="${kept}"` : ""}>\n${head}${tiles.join("\n")}\n  </div>`;
}

/** Group ids already used on the page, so a second catalog's group of the same name gets its own anchor. */
let groupIds = new Set<string>();
/** True while a group panel's body is drawn: a catalog LIST there is the Plan table's rows. */
let inGroup = false;

/**
 * A `catalog` fence: ```catalog layout=GRID|LIST|TABLE media=ICON|MARK|AVATAR|AVATAR_GROUP|MEDIA_TOP facts=END|AFTER_DESCRIPTION (LIST only). The item line is
 * `Name | one line | third`, and the third cell is the literal (a code line) where the fence has no media, the icon's name with
 * ICON and MARK (`globe`, `file`, `file-x`, `shield`, `key`, `app-window`, `user`, `circle`, `search`), the initials with AVATAR, a comma list of
 * initials with AVATAR_GROUP, and a drawing's name with MEDIA_TOP (`rail`, `dock`, `topnav`, `canvas`). With two or more
 * `## Group` lines, each group is a panel and a row of links above them jumps to each.
 */
/** The noun that heads a list's main column when it shows side columns: `name=Form` in the fence tag, else "Item". */
let catalogNoun = "Item";

function catalogBlock(tag: string, body: string[], findings: Finding[]): string {
  const { options } = tagWords(tag);
  catalogNoun = options.name?.trim() || "Item";
  let layout: string | null = null, media: string | null = null;
  if ("layout" in options) {
    if (!CATALOG_LAYOUTS.includes(options.layout)) findings.push({ message: `a \`catalog\` layout is one of ${CATALOG_LAYOUTS.join(", ")}, not \`${options.layout}\``, stops: true });
    else layout = options.layout;
  }
  if ("media" in options) {
    if (!CATALOG_MEDIA.includes(options.media)) findings.push({ message: `a \`catalog\` media is one of ${CATALOG_MEDIA.join(", ")}, not \`${options.media}\``, stops: true });
    else media = options.media;
  }
  let factsAt: string | null = null;
  if ("facts" in options) {
    if (!CATALOG_FACTS.includes(options.facts)) findings.push({ message: `a \`catalog\` facts placement is one of ${CATALOG_FACTS.join(", ")}, not \`${options.facts}\``, stops: true });
    else factsAt = options.facts;
  }
  const groups = catalogLines(body, findings);
  if (!groups.length) { findings.push({ message: "a `catalog` block with no line" }); return ""; }
  const named = groups.filter((group) => group.name !== null);
  if (named.length < 2) return catalogHtml(groups.flatMap((group) => group.items), layout, media, findings, false, factsAt);
  const out: string[] = [];
  if (groups[0].name === null) {
    findings.push({ message: "a `catalog` with groups holds items above its first `## Group` line; they are drawn before the panels" });
    out.push(catalogHtml(groups[0].items, layout, media, findings, false, factsAt));
  }
  const panels = named.map((group) => {
    if (!group.items.length) findings.push({ message: `a \`catalog\` group with no item, "${group.name}"` });
    let id = `g-${anchorOf(group.name as string)}`;
    for (let n = 2; groupIds.has(id); n++) id = `g-${anchorOf(group.name as string)}-${n}`;
    groupIds.add(id);
    const compact = layout !== "LIST" && layout !== "TABLE" && !media && group.items.every((item) => !item.facts.length);
    const members = group.items.length ? catalogHtml(group.items, layout ?? "GRID", media, findings, compact, factsAt) : "";
    const count = `${group.items.length} ${group.items.length === 1 ? "item" : "items"}`;
    return { id, group, count, html: `<section class="sds-group" id="${id}" aria-labelledby="${id}-title">\n  <div class="sds-group-head"><h5 id="${id}-title">${inline(group.name as string)}</h5><span class="sds-group-count">${count}</span></div>\n  <div class="sds-group-body">${members.trim()}</div>\n</section>` };
  });
  out.push(`  <nav class="sds-group-jumps" aria-label="Groups">${panels.map((p) => `<a class="sds-group-jump" href="#${p.id}">${inline(p.group.name as string)} <span>${p.group.items.length}</span></a>`).join(" ")}</nav>`);
  out.push(...panels.map((p) => p.html));
  return out.join("\n");
}

// ---------------------------------------------------------------------------- the GROUP panel

/** The line after a tilde fence's opening line where it closes: a `~~~tabs` or `~~~group` line opens one level and a line of three tildes alone closes the innermost, so a group holding tabs closes on its own line. -1 where it is never closed. */
function tildeFenceEnd(lines: string[], open: number): number {
  let depth = 1;
  for (let k = open + 1; k < lines.length; k++) {
    if (/^~~~(?:tabs|group|fold)\b/.test(lines[k])) depth++;
    else if (/^~~~\s*$/.test(lines[k]) && --depth === 0) return k;
  }
  return -1;
}

/** What a group panel counts: the tabs of the `tabs` fence it holds, or the items of its `catalog`; null where it holds neither. */
function groupCount(body: string[]): { n: number; noun: string } | null {
  const at = body.findIndex((line) => line.trim());
  if (at < 0) return null;
  if (/^~~~tabs\b/.test(body[at])) {
    let fenced = false, n = 0;
    for (const line of body.slice(at + 1)) { if (/^```/.test(line)) fenced = !fenced; else if (!fenced && /^---\s+\S/.test(line)) n++; }
    return { n, noun: n === 1 ? "tab" : "tabs" };
  }
  if (/^```catalog\b/.test(body[at])) {
    const inner: string[] = [];
    for (let k = at + 1; k < body.length && !/^```/.test(body[k]); k++) inner.push(body[k]);
    const n = catalogLines(inner, []).reduce((sum, group) => sum + group.items.length, 0);
    return { n, noun: n === 1 ? "item" : "items" };
  }
  return null;
}

/**
 * A fence of tildes tagged `group <name>` or `group <name> | <description>`, holding one `tabs` or `catalog` fence, is one panel: the name and the
 * count of its members in its head, the description a line under the name, the block in its body. It closes on the line of three tildes that
 * matches its opening, counting the `~~~tabs` it holds, so no fence takes a different closing line when it holds tabs. Consecutive groups
 * (only blank lines between) share one row of links above the panels.
 */
function drawnInGroup(body: string[], findings: Finding[]): string {
  const before = inGroup;
  inGroup = true;
  try { return renderBody(body, findings).trim(); } finally { inGroup = before; }
}

function groupPanels(heads: { name: string; description: string; body: string[] }[], findings: Finding[]): string {
  const panels = heads.map((group) => {
    let id = `g-${anchorOf(group.name)}`;
    for (let n = 2; groupIds.has(id); n++) id = `g-${anchorOf(group.name)}-${n}`;
    groupIds.add(id);
    if (group.body.some((line) => /^~~~group\b/.test(line))) findings.push({ message: `a \`group\` fence holds one \`tabs\` or \`catalog\` fence, and groups never nest: "${group.name}"`, stops: true });
    const counted = groupCount(group.body);
    if (!counted) findings.push({ message: `a \`group\` fence holds a \`tabs\` or a \`catalog\` fence, "${group.name}" holds neither`, stops: true });
    const count = counted ? `${counted.n} ${counted.noun}` : "";
    const title = `<h5 id="${id}-title">${inline(group.name)}</h5>`;
    const head = group.description
      ? `<div class="sds-group-head"><div class="sds-group-title">${title}<p class="sds-group-line">${inline(group.description)}</p></div>${count ? `<span class="sds-group-count">${count}</span>` : ""}</div>`
      : `<div class="sds-group-head">${title}${count ? `<span class="sds-group-count">${count}</span>` : ""}</div>`;
    const html = `<section class="sds-group" id="${id}" aria-labelledby="${id}-title">\n  ${head}\n  <div class="sds-group-body">${drawnInGroup(group.body, findings)}</div>\n</section>`;
    return { id, group, n: counted?.n ?? 0, html };
  });
  // Fenced group panels draw no row of jump links: each panel's head already names it, and the page's own
  // outline reaches each one (the developer, 2026-11-24: "can we drop these pills").
  return panels.map((p) => p.html).join("\n");
}

// ---------------------------------------------------------------------------- the TABS block

const TAB_LOOKS = ["LINE", "SWITCH", "PILL"];
/** How many tabsets this page has drawn, so each tab and panel has its own id. */
let tabsDrawn = 0;

/**
 * A fence opened with tildes: `~~~tabs look=LINE|SWITCH|PILL`, a `--- <label>` line before each panel, and a closing `~~~`.
 * Each panel's body is ordinary markdown, drawn by the body renderer; tabs inside tabs are refused, and so are fewer than
 * two or more than six tabs. Every panel is in the markup, so with no script every panel shows.
 */
function tabsBlock(tag: string, body: string[], findings: Finding[], nested: boolean): string {
  const stop = (message: string): string => { findings.push({ message, stops: true }); return ""; };
  const { options } = tagWords(tag);
  const look = options.look ?? "LINE";
  if (!TAB_LOOKS.includes(look)) return stop(`a \`tabs\` look is one of ${TAB_LOOKS.join(", ")}, not \`${look}\``);
  if (nested || body.some((line) => /^~~~(?:tabs|group)\b/.test(line))) return stop("tabs inside tabs are refused: a panel holds ordinary blocks, and a second set of alternatives is a fold or a part of its own");
  const panels: { label: string; lines: string[] }[] = [];
  let fenced = false;
  for (const line of body) {
    if (/^```/.test(line)) fenced = !fenced;
    const start = fenced ? null : /^---\s+(\S.*)$/.exec(line);
    if (start) panels.push({ label: start[1].trim(), lines: [] });
    else if (panels.length) panels[panels.length - 1].lines.push(line);
    else if (line.trim()) return stop("a `tabs` fence starts each panel with a `--- <label>` line, and holds nothing before the first");
  }
  if (panels.length < 2 || panels.length > 6) return stop(`a \`tabs\` fence takes two to six tabs, this one has ${panels.length}`);
  const n = ++tabsDrawn;
  const bar = panels.map((panel, k) => `      <button type="button" role="tab" id="t-${n}-${k + 1}" aria-controls="p-${n}-${k + 1}" aria-selected="${k === 0}">${inline(panel.label)}</button>`);
  const body_ = panels.map((panel, k) => `    <div class="sds-tabset-panel" role="tabpanel" id="p-${n}-${k + 1}" aria-labelledby="t-${n}-${k + 1}">\n${renderBody(panel.lines, findings, true)}\n    </div>`);
  return `  <div class="sds-tabset" data-type="${look}">\n    <div class="sds-tabset-bar" role="tablist" aria-label="${esc(panels.map((p) => p.label).join(", "))}">\n${bar.join("\n")}\n    </div>\n${body_.join("\n")}\n  </div>`;
}

/**
 * The blocks that have a spelling of their own in markdown, each a fenced block tagged with its name and holding one line per thing, its parts split on ` | `:
 *   catalog   Name | one line | third, and facts indented under it       see `catalogBlock`; the tag takes layout=, media= and facts=
 *   cards     [Kicker |] Title | description | link                       a door each: the whole card is one link, an arrow after the title; four parts name a kicker, three do not
 *   next      previous | Title | link, and next | Title | link            the two doors either side of the page
 */
function spelled(kind: string, body: string[], findings: Finding[]): string {
  const rows = body.map((row) => row.trim()).filter((row) => row && !row.startsWith("#")).map((row) => row.replace(/^[-*]\s+/, "").split(/\s+\|\s+/).map((cell) => cell.trim()));
  if (!rows.length) { findings.push({ message: `a \`${kind}\` block with no line` }); return ""; }
  if (kind === "cards") {
    // A KICKER IS TOLD FROM A TITLE BY THE PART COUNT: four parts are Kicker | Title | line | link, anything shorter is Title | line | link.
    const tiles = rows.map((row) => {
      const [kicker, title, line = "", link = ""] = row.length >= 4 ? row : ["", ...row];
      if (!link) findings.push({ message: `a \`cards\` line with no link, "${title}" — a card is [Kicker | ]Title | description | link` });
      const href = rewriteHref(link || "#");
      return `    <a class="sds-tile sds-door" href="${esc(href)}">${kicker ? `<span class="sds-door-kicker">${inline(kicker)}</span>` : ""}<span class="sds-door-title">${inline(title ?? "")}<span class="sds-door-arrow" aria-hidden="true">&rarr;</span></span>${line ? `<span class="sds-door-line">${inline(line)}</span>` : ""}</a>`;
    });
    return `  <div class="sds-tiles">\n${tiles.join("\n")}\n  </div>`;
  }
  const door = (direction: string) => {
    const row = rows.find((one) => one[0].toLowerCase() === direction);
    if (!row) return "";
    const [, title = "", link = ""] = row;
    const mark = direction === "previous" ? "&larr; Previous" : "Next &rarr;";
    return `    <a class="sds-nextnav-card${direction === "next" ? " sds-next" : ""}" href="${esc(rewriteHref(link || "#"))}"><span class="sds-direction">${mark}</span><span class="sds-title">${inline(title)}</span></a>`;
  };
  const doors = [door("previous"), door("next")].filter(Boolean);
  if (!doors.length) { findings.push({ message: "a `next` block with no `previous | Title | link` or `next | Title | link` line" }); return ""; }
  return `  <div class="sds-nextnav">\n${doors.join("\n")}\n  </div>`;
}

/** A code frame folds past this many lines, and shows this many of them while shut (RULE.DEVEX.WORKSPACE.573). */
const FOLD_PAST = 20, PEEK = 10;

/** A `mark=` value, `3-5,9`, as the set of line numbers it names; null where it is not that. */
function markedLines(value: string): Set<number> | null {
  const set = new Set<number>();
  for (const part of value.split(",")) {
    const m = /^(\d+)(?:-(\d+))?$/.exec(part);
    if (!m) return null;
    const from = Number(m[1]), to = m[2] ? Number(m[2]) : from;
    if (to < from) return null;
    for (let n = from; n <= to; n++) set.add(n);
  }
  return set;
}

/**
 * The code frame of a file excerpt, a marked line or code past twenty lines (RULE.DEVEX.WORKSPACE.573): the path (linking the whole file
 * where its repository has a github.com remote) and the lines as the title, the language as a badge, every line its own element so a
 * marked line can be shaded and the gutter can number it, the colours written in, and a fold that shows the first lines while shut.
 */
function codeFrame(o: { path: string | null; range: string | null; href: string | null; lang: string; lines: string[]; first: number; marks: Set<number>; numbered: boolean; folded: boolean }): string {
  const runs = colours(o.lang) ? linesOf(o.lines.join("\n"), o.lang) : o.lines.map((text) => [{ cls: null as string | null, text }]);
  const drawn = o.lines.map((_, k) => {
    const n = o.first + k;
    const text = (runs[k] ?? []).map((r) => r.cls ? `<span class="sds-tk-${r.cls}">${escapedCode(r.text)}</span>` : escapedCode(r.text)).join("");
    return `<span class="sds-ln${o.marks.has(n) ? " sds-mark" : ""}" data-n="${n}">${text}</span>`;
  });
  const attr = o.lang ? ` data-lang="${o.lang}"` : "";
  const long = drawn.length > FOLD_PAST;
  const shown = long ? drawn.slice(0, PEEK) : drawn;
  const rest = long ? drawn.slice(PEEK) : [];
  const where = o.path ? (o.href ? `<a class="sds-file-path" href="${esc(o.href)}">${esc(o.path)}${o.range ? `<span class="sds-file-lines">:${o.range}</span>` : ""}</a>` : `<span class="sds-file-path">${esc(o.path)}${o.range ? `<span class="sds-file-lines">:${o.range}</span>` : ""}</span>`) : `<span class="sds-file-path"></span>`;
  const more = rest.length ? `\n    <details class="sds-more"><summary>Show ${rest.length} more lines</summary><pre${attr}>${rest.join("\n")}</pre></details>` : "";
  const frame = `  <figure class="sds-file sds-code${o.numbered ? " sds-code-numbered" : ""}">\n    <figcaption>${where}${o.lang ? `<span class="sds-file-lang">${esc(o.lang)}</span>` : ""}</figcaption>\n    <pre${attr}>${shown.join("\n")}</pre>${more}\n  </figure>`;
  return o.folded && o.path ? `  <details class="sds-fold">\n    <summary>${esc(o.path)}${o.range ? `:${o.range}` : ""}</summary>\n${frame}\n  </details>` : frame;
}

/** One section's body: paragraphs, tables, lists, fenced blocks and figures. */
/** The `key=value` and `key="a value"` words of a container's `{…}`. */
function containerOptions(text: string | undefined): Record<string, string> {
  const options: Record<string, string> = {};
  for (const word of (text ?? "").matchAll(/([A-Za-z][\w-]*)=(?:"([^"]*)"|(\S+))/g)) options[word[1]] = word[2] ?? word[3];
  return options;
}

/** A record's item line: `**Name** — line` (or `Name — line`), as the page writer draws it. */
function recordItem(text: string): { name: string; line: string } {
  const [head, ...rest] = text.split(/\s+—\s+/);
  return { name: head.trim().replace(/^\*\*(.+)\*\*$/, "$1"), line: rest.join(" — ").trim() };
}

/**
 * The records chapter's spelling (`06-blocks.md` § Each block, once), read as the fence the block draws from: `:::records{view=…}` over
 * bullets, a fact a sub-bullet. `rows` is a `catalog layout=LIST`, `grid` a `catalog layout=GRID`, `table` a `catalog layout=TABLE`, `facts` a line of
 * facts, and a grid or rows of `[**Title**](page.md) — line` bullets are doors, a `cards` fence. A `pager` is the `next` fence.
 */
function recordsFence(options: Record<string, string>, body: string[]): string[] {
  const view = options.view ?? "rows";
  const bullets = body.filter((line) => line.trim());
  if (view === "facts") {
    const facts = bullets.map((line) => line.replace(/^\s*[-*]\s+/, "").trim()).map((fact) => { const [key, ...value] = fact.split(/:\s+/); return value.length ? `**${key.trim()}:** ${value.join(": ").trim()}` : fact; });
    return [facts.join(" · "), ""];
  }
  if (view === "pager") {
    const doors = bullets.map((line) => /^\s*[-*]\s+\[(Previous|Next):\s*([^\]]+)\]\(([^)]+)\)/i.exec(line)).filter((one): one is RegExpExecArray => one !== null)
      .map((one) => `${one[1].toLowerCase()} | ${one[2].trim()} | ${one[3].trim()}`);
    return ["```next", ...doors, "```", ""];
  }
  const doorLine = (line: string) => /^[-*]\s+\[\*\*(.+?)\*\*\]\(([^)]+)\)(?:\s+—\s+(.*))?$/.exec(line.trim());
  if ((view === "grid" || view === "rows") && bullets.length && bullets.every((line) => /^\S/.test(line) ? doorLine(line) !== null : false)) {
    return ["```cards", ...bullets.map((line) => { const door = doorLine(line)!; return `${door[1]} | ${door[3] ?? ""} | ${door[2]}`; }), "```", ""];
  }
  const layout = view === "grid" ? "GRID" : view === "table" ? "TABLE" : "LIST";
  const tag = ["catalog", `layout=${layout}`, options.media ? `media=${options.media.toUpperCase()}` : "", options.facts ? `facts=${options.facts.toUpperCase().replace(/-/g, "_")}` : "", options.name ? `name=${options.name.replace(/\s+/g, "_")}` : ""].filter(Boolean).join(" ");
  const rows: string[] = [];
  for (const line of body) {
    if (!line.trim()) continue;
    const top = /^[-*]\s+(.*)$/.exec(line);
    if (top) { const item = recordItem(top[1]); rows.push(item.line ? `${item.name} | ${item.line}` : item.name); continue; }
    rows.push(`  ${line.trim().replace(/^[-*]\s+/, "")}`);
  }
  return ["```" + tag, ...rows, "```", ""];
}

/** True where every line of a body is a record: a bold-named bullet, with its sub-bullets, quote and note lines under it. */
function readsAsRecords(body: string[]): boolean {
  const held = body.filter((line) => line.trim());
  return held.length > 0 && /^[-*]\s+\*\*/.test(held[0]) && held.every((line) => /^[-*]\s+\*\*/.test(line) || /^\s+(?:[-*]\s+|>\s*|~\s*)\S/.test(line));
}

/**
 * The colon containers and the `<details>` fold of the book's one dialect, read as the fences the renderer draws from: `:::records`,
 * `:::panel[Name]{description="…"}`, `::::tabs{look=pill|line|switch}` over `:::tab[Label]`, and `<details><summary>…</summary>`. A line that
 * is none of them passes through, so a page in the older spelling reads as it did.
 */
function modernBlocks(lines: string[]): string[] {
  const out: string[] = [];
  let i = 0;
  const closeAt = (from: number, colons: number): number => {
    let depth = 0, fenced = false;
    for (let k = from; k < lines.length; k++) {
      if (/^\s*(`{3,}|~{3,})/.test(lines[k])) { fenced = !fenced; continue; }
      if (fenced) continue;
      const colonLine = /^(:{3,})(\S*)\s*$/.exec(lines[k]);
      if (!colonLine || colonLine[1].length !== colons) continue;
      if (colonLine[2] === "") { if (depth === 0) return k; depth--; } else depth++;
    }
    return -1;
  };
  while (i < lines.length) {
    const line = lines[i];
    if (/^\s*(`{3,}|~{3,})/.test(line)) {
      const mark = /^\s*(`{3,}|~{3,})/.exec(line)![1];
      out.push(line); i++;
      while (i < lines.length && !lines[i].trim().startsWith(mark)) out.push(lines[i++]);
      if (i < lines.length) out.push(lines[i++]);
      continue;
    }
    const open = /^(:{3,})([a-z]+)(?:\[([^\]]*)\])?(?:\{(.*)\})?\s*$/.exec(line);
    if (open && ["records", "panel", "tabs"].includes(open[2])) {
      const end = closeAt(i + 1, open[1].length);
      if (end > 0) {
        const body = modernBlocks(lines.slice(i + 1, end));
        const options = containerOptions(open[4]);
        if (open[2] === "records") out.push(...recordsFence(options, lines.slice(i + 1, end)));
        else if (open[2] === "panel" && !options.frame && !options.href) {
          out.push(`~~~group ${open[3] ?? "Group"}${options.description ? ` | ${options.description}` : ""}`);
          out.push(...(readsAsRecords(lines.slice(i + 1, end)) ? recordsFence({ view: "rows" }, lines.slice(i + 1, end)) : body), "~~~", "");
        } else if (open[2] === "tabs") {
          const panels: string[] = [];
          const inner = lines.slice(i + 1, end);
          for (let k = 0; k < inner.length; k++) {
            const tab = /^(:{3,})tab\[([^\]]*)\]\s*$/.exec(inner[k]);
            if (!tab) { if (inner[k].trim()) panels.push(inner[k]); continue; }
            const tabEnd = (() => { let depth = 0; for (let m = k + 1; m < inner.length; m++) { const c = /^(:{3,})(\S*)\s*$/.exec(inner[m]); if (!c || c[1].length !== tab[1].length) continue; if (c[2] === "") { if (depth === 0) return m; depth--; } else depth++; } return -1; })();
            if (tabEnd < 0) break;
            panels.push(`--- ${tab[2]}`);
            const tabBody = inner.slice(k + 1, tabEnd);
            panels.push(...(readsAsRecords(tabBody) ? recordsFence({ view: "rows" }, tabBody) : modernBlocks(tabBody)));
            k = tabEnd;
          }
          out.push(`~~~tabs look=${(options.look ?? "line").toUpperCase()}`, ...panels, "~~~", "");
        } else { out.push(...lines.slice(i, end + 1)); }
        i = end + 1;
        continue;
      }
    }
    const fold = /^<details(?:\s+open)?>\s*<summary>(.*?)<\/summary>\s*$/.exec(line);
    if (fold) {
      const end = lines.findIndex((one, at) => at > i && /^<\/details>\s*$/.test(one));
      if (end > 0) { out.push(`~~~fold ${fold[1]}`, ...modernBlocks(lines.slice(i + 1, end)), "~~~", ""); i = end + 1; continue; }
    }
    out.push(line); i++;
  }
  return out;
}

function renderBody(lines: string[], findings: Finding[], nested = false): string {
  lines = modernBlocks(lines);
  const out: string[] = [];
  let i = 0;
  const para: string[] = [];
  const flush = () => { if (para.length) { out.push(`  <p>${inline(para.join(" "))}</p>`); para.length = 0; } };

  while (i < lines.length) {
    const l = lines[i];

    // An HTML comment in the seat file is a note to the author — a RESTATES header, a block
    // declaration — and never part of the page. Before this it was escaped into the paragraph and
    // the reader saw the whole note as text (N13's sample, 2026-09-21). Single-line or spanning lines.
    if (/^\s*<!--/.test(l)) {
      flush();
      while (i < lines.length && !/-->\s*$/.test(lines[i])) i++;
      i++; continue;
    }

    // A `###` is a part and a `####` a sub-part; both are headings the seat file may use, so both are
    // rendered. Before this, a `####` fell through to the paragraph path and the reader saw the
    // hashes as text — found on the first page long enough to need one (N13's sample, 2026-09-21).
    if (/^#{3,5}\s/.test(l)) {
      flush();
      const level = (l.match(/^#+/) ?? ["###"])[0].length;
      const t = l.replace(/^#+\s*/, "");
      out.push(`  <h${level} id="${anchorOf(t)}">${inline(t)}</h${level}>`);
      i++; continue;
    }
    // A fence of tildes tagged `group` is a panel; groups in a row share one row of jump links.
    if (/^~~~group\b/.test(l)) {
      flush();
      const heads: { name: string; description: string; body: string[] }[] = [];
      while (i < lines.length && /^~~~group\b/.test(lines[i])) {
        const tag = lines[i].replace(/^~~~group\s*/, "").trim();
        const [name, ...rest] = tag.split(/\s+\|\s+/);
        const end = tildeFenceEnd(lines, i);
        if (!name.trim()) findings.push({ message: "a `group` fence is tagged with its name: `~~~group <name>` or `~~~group <name> | <description>`", stops: true });
        if (end < 0) { findings.push({ message: `a \`group\` fence is never closed with \`~~~\`: "${name.trim()}"`, stops: true }); heads.push({ name: name.trim() || "Group", description: rest.join(" | ").trim(), body: lines.slice(i + 1) }); i = lines.length; break; }
        heads.push({ name: name.trim(), description: rest.join(" | ").trim(), body: lines.slice(i + 1, end) });
        i = end + 1;
        let peek = i;
        while (peek < lines.length && !lines[peek].trim()) peek++;
        if (peek < lines.length && /^~~~group\b/.test(lines[peek])) i = peek;
      }
      out.push(groupPanels(heads, findings));
      continue;
    }
    // A FENCE OF TILDES TAGGED `fold <summary>` is a fold over ordinary blocks, a long table above all (RULE.DEVEX.WORKSPACE.575): shut, with the summary as its line.
    if (/^~~~fold\b/.test(l)) {
      flush();
      const summary = l.replace(/^~~~fold\s*/, "").trim();
      const end = tildeFenceEnd(lines, i);
      if (!summary) findings.push({ message: "a `fold` fence is tagged with its summary: `~~~fold <summary>`", stops: true });
      if (end < 0) { findings.push({ message: `a \`fold\` fence is never closed with \`~~~\`: "${summary}"`, stops: true }); i = lines.length; continue; }
      out.push(`  <details class="sds-fold sds-fold-block">\n    <summary>${inline(summary)}</summary>\n${renderBody(lines.slice(i + 1, end), findings, nested)}\n  </details>`);
      i = end + 1;
      continue;
    }
    // A fence of tildes is the TABS block, closed by a line of three tildes alone.
    if (/^~~~tabs\b/.test(l)) {
      flush();
      const tag = l.replace(/^~~~/, "").trim();
      const body: string[] = [];
      // The fence closes on the line of three tildes that matches its opening, counting the fences it holds (a fold, a refused set of tabs).
      const close = tildeFenceEnd(lines, i);
      i++;
      while (i < lines.length && (close < 0 ? !/^~~~\s*$/.test(lines[i]) : i < close)) body.push(lines[i++]);
      if (i >= lines.length) findings.push({ message: "a `tabs` fence is never closed with `~~~`", stops: true });
      i++;
      out.push(tabsBlock(tag, body, findings, nested));
      continue;
    }
    if (/^```/.test(l)) {
      flush();
      const tag = l.replace(/^```/, "").trim();
      // A fence tag is a language, and may carry `file=<path>`: the block then stands in a FILE frame titled by that path,
      // and the word `fold` draws that frame inside a `details` whose summary is the path.
      const fileAt = /\bfile=(\S+)/.exec(tag);
      const linesAt = /\blines=(\S+)/.exec(tag);
      const markAt = /\bmark=(\S+)/.exec(tag);
      const folded = /(?:^|\s)fold(?=\s|$)/.test(tag);
      const lang = tag.replace(/\b(?:file|lines|mark)=\S+/g, "").replace(/(?:^|\s)fold(?=\s|$)/, " ").trim();
      const kind = lang.split(/\s+/)[0];
      const body: string[] = [];
      i++;
      while (i < lines.length && !/^```/.test(lines[i])) body.push(lines[i++]);
      i++;
      // A FILE EXCERPT: `lines=a-b` with an empty body reads those lines of the file (RULE.DEVEX.WORKSPACE.573). A path that is not there,
      // a range outside the file, or a body beside `lines=` stops the write.
      let first = 1, range: string | null = null, href: string | null = null;
      if (linesAt) {
        const stop = (message: string) => { findings.push({ message, stops: true }); };
        const span = /^(\d+)-(\d+)$/.exec(linesAt[1]);
        const where = fileAt && pageRoot ? resolve(pageRoot, fileAt[1]) : null;
        if (!fileAt) { stop("`lines=a-b` reads a file: the fence's tag needs `file=<path>` too"); continue; }
        if (!span || Number(span[1]) < 1 || Number(span[2]) < Number(span[1])) { stop(`\`lines=${linesAt[1]}\` is a range of two line numbers, \`lines=a-b\`, a from 1 and b from a`); continue; }
        if (body.some((line) => line.trim())) { stop("a fence with `lines=` holds no body: the excerpt is read from the file, never pasted"); continue; }
        if (!where || !existsSync(where)) { stop(`\`lines=${linesAt[1]}\` reads \`${fileAt[1]}\` from the repository root${pageRoot ? "" : " (the page's folder holding `docs/` is not known)"}, and no file is there`); continue; }
        const all = readFileSync(where, "utf8").replace(/\n$/, "").split("\n");
        if (Number(span[2]) > all.length) { stop(`\`lines=${linesAt[1]}\` runs past the end of \`${fileAt[1]}\`, which holds ${all.length} lines`); continue; }
        first = Number(span[1]);
        range = `${span[1]}-${span[2]}`;
        body.length = 0;
        body.push(...all.slice(first - 1, Number(span[2])));
        href = githubAddress(where);
      }
      // A FOLDED FENCE WITH NO BODY READS ITS FILE: the path is relative to the folder holding `docs/`, so a page shows a spec
      // without copying it into the markdown. A path that is not there stops the write.
      if (!linesAt && folded && fileAt && !body.some((line) => line.trim())) {
        const where = pageRoot ? resolve(pageRoot, fileAt[1]) : null;
        if (!where || !existsSync(where)) {
          findings.push({ message: `a folded fence with no body reads \`${fileAt[1]}\` from the repository root${pageRoot ? "" : " (the page's folder holding \`docs/\` is not known)"}, and no file is there`, stops: true });
          continue;
        }
        body.push(...readFileSync(where, "utf8").replace(/\n$/, "").split("\n"));
      }
      let marks = new Set<number>();
      if (markAt) {
        const read = markedLines(markAt[1]);
        if (!read) { findings.push({ message: `\`mark=${markAt[1]}\` names lines as \`a-b\` or \`a\`, joined by commas`, stops: true }); continue; }
        const last = first + body.length - 1;
        const outside = [...read].filter((n) => n < first || n > last);
        if (outside.length) { findings.push({ message: `\`mark=${markAt[1]}\` names line ${outside[0]}, outside the lines this fence shows (${first}-${last})`, stops: true }); continue; }
        marks = read;
      }
      if (kind === "catalog") {
        out.push(catalogBlock(lang, body, findings));
      } else if (lang === "cards" || lang === "next") {
        out.push(spelled(lang, body, findings));
      } else if (lang === "unit") {
        if (unitFenceAllowed) out.push(unitFrame(body, findings));
        else findings.push({ message: "a `unit` fence draws a render, and a render belongs on a surface sample page (a design language's samples or a surface page preview): on a docs page draw the unit's structure as a `dg` skeleton and name its showcase page", stops: true });
      } else if (lang === "dg") {
        let spec: Spec | null = null;
        try { spec = JSON.parse(body.join("\n")); } catch (e) { findings.push({ message: `a \`dg\` figure is not strict JSON — ${(e as Error).message}` }); }
        if (spec) {
          const { svg, findings: df } = draw(spec);
          for (const m of df) findings.push({ message: m });
          if (svg) {
            out.push(figureOf(spec, svg, spec.caption ? inline(spec.caption) : ""));
            // The spec stays in the page as a comment, so the figure's source travels with it.
            out.push(`  <!-- dg:source\n${body.join("\n")}\n  -->`);
          }
        }
      } else if (lang === "html") {
        out.push(body.join("\n"));
      } else {
        // Plain code is tagged with its language, and the shared script colours it when the page opens. An excerpt, a marked line
        // or a long block is drawn by `codeFrame`, which writes its colours.
        const pre = `<pre${lang ? ` data-lang="${lang}"` : ""}>${lang ? escapedCode(body.join("\n")) : esc(body.join("\n"))}</pre>`;
        if (folded && !fileAt) findings.push({ message: "the word `fold` needs a `file=<path>` in the same fence tag: the fold's summary is the path" });
        // A frame of its own: an excerpt, a marked line, or code past twenty lines (never a shell command, which the page script frames, nor a tree).
        const framed = linesAt || markAt || (body.length > FOLD_PAST && kind !== "sh" && kind !== "bash" && kind !== "tree");
        if (framed) out.push(codeFrame({ path: fileAt ? fileAt[1] : null, range, href, lang, lines: body, first, marks, numbered: !!linesAt, folded }));
        else if (fileAt) {
          const frame = `  <figure class="sds-file">\n    <figcaption><span class="sds-file-path">${esc(fileAt[1])}</span>${lang ? `<span class="sds-file-lang">${esc(lang)}</span>` : ""}</figcaption>\n    ${pre}\n  </figure>`;
          out.push(folded ? `  <details class="sds-fold">\n    <summary>${esc(fileAt[1])}</summary>\n${frame}\n  </details>` : frame);
        } else out.push(`  ${pre}`);
      }
      continue;
    }
    if (/^\s*\|/.test(l)) {
      flush();
      const block: string[] = [];
      while (i < lines.length && /^\s*\|/.test(lines[i])) block.push(lines[i++]);
      if (block.length >= 2) out.push(table(block, findings));
      else findings.push({ message: "a table with no body row" });
      continue;
    }
    if (/^[-*]\s/.test(l)) {
      flush();
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s/.test(lines[i])) items.push(lines[i++].replace(/^[-*]\s*/, ""));
      out.push(`  <ul>\n${items.map((x) => `    <li>${inline(x)}</li>`).join("\n")}\n  </ul>`);
      continue;
    }
    // A numbered list, where the order IS the content. Without this it fell through to the paragraph
    // path and the reader met one run-on paragraph beginning with the characters `1.` — found on the
    // Sign-in construct, whose four organization checks run in a fixed order (N13, 2026-09-22).
    if (/^\d+[.)]\s/.test(l)) {
      flush();
      const items: string[] = [];
      while (i < lines.length && /^\d+[.)]\s/.test(lines[i])) items.push(lines[i++].replace(/^\d+[.)]\s*/, ""));
      out.push(`  <ol>\n${items.map((x) => `    <li>${inline(x)}</li>`).join("\n")}\n  </ol>`);
      continue;
    }
    if (/^>\s?/.test(l)) {
      flush();
      const q: string[] = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) q.push(lines[i++].replace(/^>\s?/, ""));
      out.push(`  <div class="sds-pull"><p>${inline(q.join(" "))}</p></div>`);
      continue;
    }
    if (!l.trim()) { flush(); i++; continue; }
    para.push(l.trim());
    i++;
  }
  flush();
  return out.join("\n");
}

export function renderPage(opts: {
  block: any;
  markdown: string;
  workspace: string;
  location: string;
  /** The line that links the shared stylesheet, the line that loads the shared script, and the footer. */
  furniture: { stylesheet: string; script: string; footer: string };
  /** Given a seat file's href, the one the produced page should carry. Identity when omitted. */
  link?: (href: string) => string;
  /**
   * The way back, named for where it goes (Q238).
   *
   * A page's way back is the page one level up IN THE SAME RENDERING, and it says which one:
   * a construct returns to its domain's overview, an overview to its repository. The corpus had
   * SEVEN vocabularies for this link across 157 pages — `← the model` on 117 of them — and only
   * two of the seven named a destination at all. The rest named a CATEGORY, which tells a reader
   * what kind of thing they are going to and not which one. Omitted, the constructs seat's own
   * face stands, which is what every produced page carried before.
   */
  home?: { href: string; label: string };
  /** The address of the Concept page, which the eyebrow's first level (the organization) links. Omitted where the repository has no Concept page. */
  hub?: string | null;
  /** The folder holding `docs/`: where a folded fence with no body reads its `file=` path from (`docsRoot(seat)`). */
  root?: string | null;
}): { html: string; findings: Finding[] } {
  const previousRewrite = rewriteHref, previousRoot = pageRoot;
  rewriteHref = opts.link ?? ((h) => h);
  pageRoot = opts.root ?? null;
  jsonPopovers = 0;
  try {
    return renderPageBody(opts);
  } finally {
    rewriteHref = previousRewrite;
    pageRoot = previousRoot;
  }
}

function renderPageBody(opts: Parameters<typeof renderPage>[0]): { html: string; findings: Finding[] } {
  const findings: Finding[] = [];
  const { block } = opts;
  const lines = opts.markdown.split("\n");
  tabsDrawn = 0; groupIds = new Set(); inGroup = false; unitUsed = false; unitStylesheet = opts.furniture.stylesheet;

  // Everything above the first `##` is the lead: the h1 and the tag line are the masthead's,
  // so they are dropped here rather than rendered twice.
  // A `## ` line inside a fence is not a section: a catalog fence uses it for its groups.
  const sectionAt = new Set<number>();
  for (let k = 0; k < lines.length; k++) {
    if (/^```/.test(lines[k])) { k++; while (k < lines.length && !/^```/.test(lines[k])) k++; continue; }
    if (/^~~~(?:tabs|group|fold)\b/.test(lines[k])) { const end = tildeFenceEnd(lines, k); k = end < 0 ? lines.length : end; continue; }
    if (/^##\s/.test(lines[k])) sectionAt.add(k);
  }
  const firstSection = lines.findIndex((_, k) => sectionAt.has(k));
  const leadLines = lines.slice(0, firstSection < 0 ? lines.length : firstSection)
    .filter((l) => !/^#\s/.test(l) && !/^`(For|Lenses):/.test(l.trim()));
  // The first lead paragraph is the standfirst — the page's promise in one line — and the ones after it
  // are the summary. Rendering the first with the standfirst class is what gives a construct the same
  // masthead rhythm as an overview (the developer's rule, 2026-09-21).
  const lead = renderBody(leadLines, findings).replace(/^(\s*)<p>/, "$1<p class=\"sds-standfirst\">");

  const sections: string[] = [];
  if (firstSection >= 0) {
    const bounds: number[] = [];
    lines.forEach((_, k) => { if (k >= firstSection && sectionAt.has(k)) bounds.push(k); });
    bounds.push(lines.length);
    for (let s = 0; s < bounds.length - 1; s++) {
      const heading = lines[bounds[s]].replace(/^##\s*/, "");
      const name = heading.split(/\s+[—–-]\s+/)[0].trim();
      const body = lines.slice(bounds[s] + 1, bounds[s + 1]);
      sections.push(
        `<!-- ${String(s).padStart(2, "0")} -->\n` +
        // NOTHING DECLARES *THE* BLOCK OF A SECTION, because a section rarely has one. The renderer
        // stamped one anyway, guessed from the section's NAME — Model became `map`, Parts became
        // `reasons`, anything with a table became `comparison` — which is the model the developer
        // corrected: *blocks are not dictating usual paragraphs and text, blocks are basically have
        // different visual appeal to differentiate from normal paragraphs list etc..* A block is a
        // visually distinct insert a section may hold none, one or several of, so an attribute
        // naming one per section was a claim the chapter denies (05-pages.md § The blocks).
        `<section id="s${s}">\n` +
        // A number orders a file in a tree; a heading is a name. The section head carries no number
        // on the page and none in the rail (the developer's rule, 2026-09-21).
        `  <div class="sds-section-head"><h2>${inline(heading)}</h2></div>\n` +
        renderBody(body, findings) + `\n</section>`);
    }
  }

  const lensChips = (block.lenses ?? []).map((l: string) => {
    if (!LENS_LABEL[l]) findings.push({ message: `\`${l}\` is not a lens` });
    return `<span class="sds-badge sds-lens">${LENS_LABEL[l] ?? l}</span>`;
  }).join("");
  const type = block.variant ? block.variant.charAt(0).toUpperCase() + block.variant.slice(1) : "";
  const statusPart = block.variant === "overview" || !block.status ? "" :
    `<span class="sds-state"><span class="sds-label">Status:</span> <span class="sds-badge sds-status sds-${String(block.status).toLowerCase()}">${STATUS_GLYPH[block.status] ?? ""} ${block.status}</span></span>`;

  // The line under the title is the seat block's `description`, one plain sentence of at most 160 characters; the lead's
  // first paragraph stays the standfirst, and the block's `summary` is a paragraph only the page draws (Q156).
  const subtitle = block.description ? `  <p class="sds-subtitle">${esc(String(block.description))}</p>\n` : "";

  // THE PAGE'S SHORT NAME AND ITS HEADING ARE TWO THINGS. `name` is the tab, the outline's title, the eyebrow's last segment and the index
  // entry, at most three words (RULE.DEVEX.WORKSPACE.517); `title` is the heading, in the `<h1>` alone. A block with no `name` has the
  // `title` for both, so no seat needs a change. A `name` of more than three words stops the write.
  const name = typeof block.name === "string" && block.name.trim() ? block.name.trim() : String(block.title ?? "");
  if (typeof block.name === "string" && nameWords(block.name) > 3)
    findings.push({ message: `\`name\` is ${nameWords(block.name)} words, and a short name is at most three (RULE.DEVEX.WORKSPACE.517): ${block.name.trim()}`, stops: true });
  // THE EYEBROW'S FIRST LINE IS THE BREADCRUMB: the organization links the Concept page, the location links the page above (the overview, or
  // the constructs seat's own face where there is none), and the page's own name is plain.
  const workspaceLevel = opts.hub ? `<a href="${opts.hub}">${opts.workspace}</a>` : opts.workspace;
  const upHref = opts.home ? opts.home.href : rewriteHref("../README.md");
  const masthead =
`<header class="sds-masthead">
  <!-- Rendered from the spn:doc block by \`docs.ts page\`. Never typed: a header that disagreed with its block is what this removes. -->
  <div class="sds-eyebrow"><span class="sds-line1">${workspaceLevel} &middot; <a href="${upHref}">${opts.location}</a> &middot; ${esc(name)}</span><span class="sds-line"><span class="sds-label">Type:</span> <span class="sds-badge sds-type">${type}</span><span class="sds-separator">|</span><span class="sds-label">For:</span> <span class="sds-audience">${lensChips}</span>${statusPart}</span></div>
  <h1>${esc(block.title)}</h1>
${subtitle}${lead}
</header>`;

  const html = [
    `<meta charset="utf-8">`,
    `<title>${esc(name)}</title>`,
    `<!-- spn:doc\n${JSON.stringify(block)}\n-->`,
    `<!-- Produced by \`docs.ts page\` from the seat file. Never edit this page: edit the seat file and produce it again. -->`,
    opts.furniture.stylesheet,
    // A page that draws a unit also links the design system's unit styles, from the folder of the shared stylesheet, after it.
    ...(unitUsed && /(?:docs-language|sds-docs)\.css/.test(opts.furniture.stylesheet)
      ? [opts.furniture.stylesheet.replace(/docs-language\.css/, "design-system-units.css").replace(/sds-docs\.css/, "ds-unit.css").replace(/\s(?:integrity|crossorigin)="[^"]*"/g, "")] : []),
    `<div class="sds-page">`,
    ``,
    `<nav class="sds-rail" id="rail">`,
    // THE RAIL CARRIES THE PAGE'S OWN NAME, NOT THE WORD `Outline` (Q239). A reader already knows a
    // rail is an outline — it is a list of this page's headings sitting beside them. What the label
    // can add is WHOSE, which is the one thing the rail does not say once the masthead has scrolled
    // away. 157 of 157 pages said `Outline`, and `blocks-template.html` already said `Blocks`.
    `  <div class="sds-rail-title">${esc(name || "Outline")}</div>`,
    `</nav>`,
    `<div class="sds-wrap">`,
    // THE WAY BACK IS THE EYEBROW'S SECOND LEVEL (Q238): the location links the page above, in the masthead's first line.
    masthead,
    ``,
    sections.join("\n\n"),
    ``,
    opts.furniture.footer,
    ``,
    `</div>`,
    `</div>`,
    ``,
    opts.furniture.script,
    ``,
  ].join("\n");

  return { html, findings };
}
