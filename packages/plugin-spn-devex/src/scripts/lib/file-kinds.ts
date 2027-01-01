// RESTATES: spn-foundation docs/04-capabilities/01-devex/03-agent/01-agent/03-file-kinds/README.md § How a row reads
//           docs/04-capabilities/01-devex/03-agent/01-agent/03-file-kinds/README.md § Which row wins
//           docs/04-capabilities/01-devex/03-agent/01-agent/03-file-kinds/README.md § A partner's own rows
//           docs/04-capabilities/01-devex/03-agent/01-agent/02-review-gates.md § Write properly
// The chapters are the source of truth; a rule change is edited there first, then here, in the same change.
//
// The file-kind index, the layout map of a workspace: for each kind of file, its paths, place, name, reader, facts, companions,
// check groups, owner, header and comments, template, rules and checks.
//
// THE BOOK STATES IT AND THE BUILD WRITES IT. `parseKinds` reads the tables of the chapter's pages, and `writeFileKindsIndex` writes
// `refs/file-kinds.json` from them, the way the rules index is written. The file is never edited by hand and holds no rule
// sentence: a card names rule ids, and `rules show` reads each sentence from `refs/rules.json`.
//
// IT EXTENDS THE WORK MAP AND DOES NOT REPLACE IT. A kind names the work-map row it belongs to (`work`), and the build fails
// when it names a row the map does not hold. The map keeps the skill, the first reads and the lessons; the kind adds name,
// header, template, rules and checks.
//
// THE NEAREST KNOWN FOLDER WINS. A folder made inside a row's folder inherits the row. A path no row names gets no card and no
// guess; the write check says so once, and `rules show --unknown` lists it. A missing index reads as no kinds, never as an error.
//
//   called by: checks/file-kind.ts (the write note), commands/rules/show.ts, commands/workstream/order.ts, commands/restates/check.ts (the build)

import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { DOCS, SEAT } from "../../../../plugin-support-lib/src/lib/docs-tree.ts";
import { globToRegExp, mapRows, refFile, tableRowsOf } from "./work-map.ts";

/** One kind of file, as the index holds it. */
export type FileKind = {
  id: string;
  title: string;
  /** The work-map row this kind belongs to, or "" where it belongs to none. */
  work: string;
  paths: string[];
  lives: string;
  /** A regular expression over the file's base name, and the words that explain it. */
  name: { pattern: string; text: string };
  header: string;
  template: string;
  rules: string[];
  checks: string;
  /** Who writes it: a hand-written kind has a card; a command-written one is never edited by hand; a built one is never edited or committed; a never-touched one is refused. */
  family: Family;
  /** For a command-written kind, the command that writes it. */
  command: string;
  /** `full` where the kind has a researched card, `needs a card` where it is listed and its card is still owed. */
  card: "full" | "needs a card";
  /** Where a new file of the kind goes, as a path with `<placeholders>`; empty where none is stated yet. */
  place: string;
  /** Every place the kind states: the first is the default, and the others are named (`report`, `sample`), as `rules place <kind>:<name>` asks for them. */
  places: Place[];
  /** Who reads a file of the kind; where its facts are kept; what changes with it. "" where no standard says. */
  reader: string;
  facts: string;
  goesWith: string;
  /** The check groups a change to the file is checked by. */
  groups: string[];
  /** The plugin that holds the kind's rules and checks. */
  owner: string;
  /** `copy`: the folder holds copies or test data; `fallback`: the row loses to every other; "" otherwise. */
  order: "" | "copy" | "fallback";
  /** The row carries the stack's general rules only. */
  general: boolean;
  /** The file is named after what it exports. */
  named: boolean;
  /** A row a partner added in their own workspace. */
  partner?: boolean;
};

/** A check group: what it asks, and what checks it. */
export type CheckGroup = { id: string; asks: string; checks: string };

/** One stated place: a path with `<placeholders>`, and a name where the kind states more than one. */
export type Place = { name: string; path: string };

/**
 * A placeholder the book's table names, with the node it comes from in the workspace: the repository's world, the node's kind in its
 * `spn.apps.kind.json`, and what its folder's name starts with. The map's levels are read from these, never typed in the plugin.
 */
export type Placeholder = { name: string; world: string; nodeKind: string; prefix: string };

export type Family = "hand-written" | "command-written" | "built" | "never";
const FAMILIES: readonly Family[] = ["hand-written", "command-written", "built", "never"];

export type KindIndex = { schemaVersion: 1; book: { repository: string; commit: string }; kinds: FileKind[]; placeholders?: Placeholder[]; groups?: CheckGroup[]; skip?: string[] };

/** The folder of the chapter that states the kinds, from the book's root: a README and one page of rows for each owner. */
export const KINDS_CHAPTER = join(DOCS, SEAT.capabilities, "01-devex", "03-agent", "01-agent", "03-file-kinds");
/** A partner's own rows, at their workspace root (RULE.DEVEX.AGENT.253). No command writes it. */
export const PARTNER_FILE = "spn.devex.kinds.json";
/** The bytes a kind's card may take. The card and the work note share one cap of `COMBINED_NOTE_BYTES`, so a card never takes more than half. */
export const CARD_BYTES = 900;
/** The most a kind's card and the work note may say together, in bytes (the work note alone had 1,500). */
export const COMBINED_NOTE_BYTES = 1800;
/** The most the index file may weigh; the build fails past it, because a hook reads it. */
export const INDEX_BYTES = 100 * 1024;
/** The most rule ids a card names before it points at `rules show`. */
export const CARD_RULES = 5;

const spans = (cell: string): string[] => [...cell.matchAll(/`([^`]+)`/g)].map((one) => one[1]);
const dash = (cell: string): string => (cell === "—" || cell === "none" ? "" : cell);

/**
 * The places a Place cell states: `` `path` `` for the default, and `` name: `path` `` for each further one, separated by ` · `.
 * A kind with one place states one span, as before.
 */
export function placesOf(cell: string): Place[] {
  const out: Place[] = [];
  for (const part of cell.split(/\s+·\s+/)) {
    const found = /^(?:([a-z][a-z0-9-]*):\s*)?`([^`]+)`/.exec(part.trim());
    if (found) out.push({ name: found[1] ?? "", path: found[2] });
  }
  return out;
}

/** The placeholders a chapter's table names: each row with a world and a node kind is derived from the workspace; the others are told in words. */
export function parsePlaceholders(chapter: string): Placeholder[] {
  return tableRowsOf(chapter, "Placeholder").flatMap((row) => {
    const name = spans(row.placeholder ?? "")[0];
    const world = row.world ?? "";
    const nodeKind = row["node kind"] ?? "";
    return name && world && nodeKind ? [{ name, world, nodeKind, prefix: spans(row["folder starts with"] ?? "")[0] ?? "" }] : [];
  });
}

/** The kinds a chapter states: each under a `###` heading, marked by a `` `kind: <id>` `` line, with a two-column table of parts. */
export function parseKinds(chapter: string): FileKind[] {
  const out: FileKind[] = [];
  for (const block of chapter.split(/^### /m).slice(1)) {
    const id = /`kind:\s*([a-z0-9-]+)`/.exec(block)?.[1];
    if (!id) continue;
    const part: Record<string, string> = {};
    for (const row of tableRowsOf(block, "Part")) if (row.part) part[row.part.toLowerCase()] = row.standard ?? "";
    const name = part.name ?? "";
    const pattern = name.startsWith("`") ? spans(name)[0] ?? "" : "";
    out.push({
      id, title: block.split("\n", 1)[0].trim(), work: dash(part.work ?? ""),
      paths: spans(part.paths ?? ""), lives: part.lives ?? "",
      name: { pattern, text: name.replace(/^`[^`]*`\s*—?\s*/, "").trim() },
      header: part["header and comments"] ?? "", template: dash(part.template ?? ""),
      rules: spans(part.rules ?? ""), checks: part.checks ?? "",
      family: (FAMILIES as readonly string[]).includes(part.family ?? "") ? (part.family as Family) : "hand-written",
      command: spans(part.command ?? "")[0] ?? "",
      card: /needs a card/i.test(part.card ?? "") ? "needs a card" : "full",
      place: placesOf(part.place ?? "")[0]?.path ?? "",
      places: placesOf(part.place ?? ""),
      reader: dash(part.reader ?? ""), facts: dash(part.facts ?? ""), goesWith: part["goes with"] === "nothing stated" ? "" : dash(part["goes with"] ?? ""),
      groups: (part.groups ?? "").split(",").map((one) => one.trim()).filter((one) => /^[a-z]+$/.test(one)),
      owner: part.owner ?? "",
      order: part.order === "copy" || part.order === "fallback" ? part.order : "",
      general: /^yes/i.test(part.general ?? ""), named: /^yes/i.test(part["named for export"] ?? ""),
    });
  }
  return out;
}

/** What is wrong with a parsed index: a kind with no path, a pattern that does not compile, or a work row the map does not hold. */
export function kindFaults(kinds: readonly FileKind[], workRows: readonly string[]): string[] {
  const faults: string[] = [];
  const seen = new Set<string>();
  for (const kind of kinds) {
    if (seen.has(kind.id)) faults.push(`${kind.id}: stated twice`);
    seen.add(kind.id);
    if (!kind.paths.length) faults.push(`${kind.id}: no paths`);
    try { new RegExp(kind.name.pattern); } catch { faults.push(`${kind.id}: the name pattern does not compile`); }
    if (kind.work && !workRows.includes(kind.work)) faults.push(`${kind.id}: names the work row "${kind.work}", which the work map does not hold`);
    if (kind.family === "command-written" && !kind.command) faults.push(`${kind.id}: is command-written and names no command`);
  }
  faults.push(...overlaps(kinds));
  return faults;
}

/** A compiled glob, kept: the same globs are tried for every file of a sweep. */
const COMPILED = new Map<string, RegExp>();
const compiled = (glob: string): RegExp => COMPILED.get(glob) ?? COMPILED.set(glob, globToRegExp(glob)).get(glob)!;
const segmentRe = (segment: string): RegExp => compiled(segment);

/**
 * How strongly a row claims a path through one glob (RULE.DEVEX.AGENT.250), compared place by place: a never-touched path, then a
 * folder of copies (the fallback row below every other); a row naming part of the file name; the depth of the deepest folder it
 * names; how many folders it names; how much of the file name; and, at an equal claim, a partner's own row.
 */
function claimOf(kind: FileKind, glob: string, path: string): number[] {
  const dirs = path.split("/").slice(0, -1);
  const parts = glob.split("/");
  const name = parts.pop() as string;
  const folders = parts.filter((one) => one !== "**" && one !== "*");
  let depth = -1;
  if (folders.length) {
    const last = segmentRe(folders[folders.length - 1]);
    for (let at = dirs.length - 1; at >= 0; at -= 1) if (last.test(dirs[at])) { depth = at; break; }
  }
  const pattern = name === "**" ? "" : name.replace(/\*/g, "");
  const beyond = pattern.replace(/\.[a-z0-9]+$/i, "").length; // letters of the name besides its extension
  const tier = kind.family === "never" ? 2 : kind.order === "copy" ? 1 : kind.order === "fallback" ? -1 : 0;
  return [tier, beyond > 0 ? 1 : 0, depth, folders.length, pattern.length, kind.partner ? 1 : 0];
}

const stronger = (a: readonly number[], b: readonly number[]): number => a.reduce((found, value, at) => found || value - b[at], 0);

/** A row's strongest claim on a path, or null where none of its globs matches it. */
function bestClaim(kind: FileKind, path: string): number[] | null {
  let best: number[] | null = null;
  for (const glob of kind.paths) {
    if (!compiled(glob).test(path)) continue;
    const claim = claimOf(kind, glob, path);
    if (!best || stronger(claim, best) > 0) best = claim;
  }
  return best;
}

/** A path a glob names, made up by filling its wildcards. */
const sampleOf = (glob: string): string => glob.replace(/\*\*\//g, "x/y/").replace(/\*\*/g, "x/y").replace(/\*/g, "s").replace(/\[0-9\]/g, "0");

/** Two rows of equal claim on one path are a fault, and the build names both; where one claim is stronger, it wins. */
export function overlaps(kinds: readonly FileKind[]): string[] {
  const faults: string[] = [];
  kinds.forEach((a, at) => {
    for (const glob of a.paths) {
      const sample = `/r/${sampleOf(glob)}`;
      const own = bestClaim(a, sample);
      if (!own) continue;
      for (const b of kinds.slice(0, at).concat(kinds.slice(at + 1))) {
        const other = bestClaim(b, sample);
        if (other && stronger(own, other) === 0) faults.push(`${[a.id, b.id].sort().join(" and ")} state an equal claim on ${sample.slice(3, 80)}`);
      }
    }
  });
  return [...new Set(faults)];
}

/** The chapter's pages: the README first, then each page of rows by name. A book without the folder has none. */
export function chapterPages(book: string): string[] {
  const folder = join(book, KINDS_CHAPTER);
  if (!existsSync(folder)) return [];
  const pages = readdirSync(folder).filter((name) => name.endsWith(".md")).sort((a, b) => (a === "README.md" ? -1 : b === "README.md" ? 1 : a.localeCompare(b)));
  return pages.map((name) => readFileSync(join(folder, name), "utf8"));
}

/** The check groups the chapter's table states. */
export function parseGroups(chapter: string): CheckGroup[] {
  return tableRowsOf(chapter, "Group").flatMap((row) => (row.group && row.asks ? [{ id: row.group, asks: row.asks, checks: row["checked by"] ?? "" }] : []));
}

/** The paths the chapter says are never reported: generated files and plain assets with no row. */
export function parseSkip(chapter: string): string[] {
  const line = chapter.split("\n").find((one) => one.startsWith("**Never reported:**"));
  return line ? spans(line) : [];
}

/**
 * The layout as one tree, drawn from the rows' paths and never typed: each folder a row names, and the kinds whose files stand
 * there. A row that names no folder, only a file name, is listed under `anywhere`.
 */
export function layoutTree(kinds: readonly FileKind[]): string {
  type Node = { kinds: Set<string>; inner: Map<string, Node> };
  const root: Node = { kinds: new Set(), inner: new Map() };
  const anywhere = new Set<string>();
  for (const kind of kinds)
    for (const glob of kind.paths) {
      const parts = glob.replace(/^\*\*\//, "").split("/");
      const name = parts.pop() as string;
      while (parts.length && parts[parts.length - 1] === "**") parts.pop();
      if (name !== "**" && !parts.length) { anywhere.add(kind.id); continue; }
      let node = root;
      for (const part of parts) node = node.inner.get(part) ?? node.inner.set(part, { kinds: new Set(), inner: new Map() }).get(part)!;
      node.kinds.add(kind.id);
    }
  const lines: string[] = [];
  const draw = (node: Node, depth: number): void => {
    for (const [name, child] of [...node.inner].sort((a, b) => a[0].localeCompare(b[0]))) {
      let label = name, at = child;
      while (!at.kinds.size && at.inner.size === 1) { const [next, only] = [...at.inner][0]; label += `/${next}`; at = only; }
      const held = [...at.kinds].sort().join(", ");
      lines.push(`${"  ".repeat(depth)}${label}/${held ? `  — ${held}` : ""}`);
      draw(at, depth + 1);
    }
  };
  draw(root, 0);
  lines.push(`anywhere  — ${[...anywhere].sort().join(", ")}`);
  return lines.join("\n");
}

/** Writes `refs/file-kinds.json` from the book, beside the rules index; returns what it wrote and what is wrong. */
export function writeFileKindsIndex(book: string, marketplace: string, commit: string): { kinds: number; faults: string[]; written: string[] } {
  const pages = chapterPages(book);
  if (!pages.length) return { kinds: 0, faults: [], written: [] };
  const [readme] = pages;
  const kinds = pages.flatMap(parseKinds);
  const map = join(marketplace, "packages", "plugin-spn-devex", "src", "refs", "devex", "agent", "work-map.md");
  const faults = kindFaults(kinds, mapRows(map).map((row) => row.work));
  const groups = parseGroups(readme);
  if (groups.length) for (const kind of kinds) for (const one of kind.groups) if (!groups.some((group) => group.id === one)) faults.push(`${kind.id}: names the check group "${one}", which the chapter does not state`);
  const drawn = /## The layout[\s\S]*?```\n([\s\S]*?)\n```/.exec(readme)?.[1];
  if (drawn !== undefined && drawn !== layoutTree(kinds)) faults.push("the chapter's layout tree is behind its rows: write what `spn-devex rules show --map --book <book>` prints into it");
  const target = join(marketplace, "packages", "plugin-spn-devex", "src", "refs", "file-kinds.json");
  // ONE ROW ON ONE LINE: a hook reads the file, so it is held small, and a change to one row is one line of a diff.
  const lines = (rows: readonly unknown[]): string => (rows.length ? `[\n${rows.map((row) => `    ${JSON.stringify(row)}`).join(",\n")}\n  ]` : "[]");
  const text = `{\n  "schemaVersion": 1,\n  "book": ${JSON.stringify({ repository: "spn-foundation", commit })},\n  "kinds": ${lines(kinds)},\n  "placeholders": ${lines(parsePlaceholders(readme))},\n  "groups": ${lines(groups)},\n  "skip": ${lines(parseSkip(readme))}\n}\n`;
  if (Buffer.byteLength(text) > INDEX_BYTES) faults.push(`the index weighs ${Buffer.byteLength(text)} bytes, past ${INDEX_BYTES}: a hook reads it`);
  const written: string[] = [];
  if (!faults.length && !(existsSync(target) && readFileSync(target, "utf8") === text)) { writeFileSync(target, text); written.push("packages/plugin-spn-devex/src/refs/file-kinds.json"); }
  return { kinds: kinds.length, faults, written };
}

/** The index by file, loaded once for the life of the process, with each kind's globs compiled and prefiltered at load. */
type Loaded = { kind: FileKind; globs: Array<{ re: RegExp; ext: string; needle: string }> };
const LOADED = new Map<string, Loaded[]>();

/** A glob's extension (`.ts`) and its longest literal run of folders (`contract/states`): the two cheap tests before its pattern. */
function prefilterOf(glob: string): { ext: string; needle: string } {
  const ext = /\.[a-z0-9]+$/.exec(glob)?.[0] ?? "";
  const runs = glob.split("/").reduce<string[][]>((all, part) => { if (part.includes("*") || part.includes(".")) all.push([]); else all[all.length - 1].push(part); return all; }, [[]]).map((one) => one.join("/"));
  return { ext, needle: runs.sort((a, b) => b.length - a.length)[0] ?? "" };
}

function loaded(file: string): Loaded[] {
  const held = LOADED.get(file);
  if (held) return held;
  let kinds: FileKind[] = [];
  try { kinds = (JSON.parse(readFileSync(file, "utf8")) as KindIndex).kinds ?? []; } catch { kinds = []; }
  const made = kinds.map((kind) => ({ kind, globs: kind.paths.map((glob) => ({ re: globToRegExp(glob), ...prefilterOf(glob) })) }));
  LOADED.set(file, made);
  return made;
}

/** The placeholders the index carries, or none where it cannot be read. */
export function loadPlaceholders(file = refFile("file-kinds.json")): Placeholder[] {
  try { return (JSON.parse(readFileSync(file, "utf8")) as KindIndex).placeholders ?? []; } catch { return []; }
}

/** The kinds the plugin carries, or none where the index cannot be read (a partner's older install is quiet, never an error). */
export function loadKinds(file = refFile("file-kinds.json")): FileKind[] {
  return loaded(file).map((one) => one.kind);
}

/**
 * The kind whose claim on a path is strongest (RULE.DEVEX.AGENT.250), or null where no row's folder holds it. Held to the plugin's own
 * index, a glob is tried only after its extension and literal folders are found in the path.
 */
export function kindOf(path: string, kinds?: readonly FileKind[]): FileKind | null {
  let found: FileKind | null = null;
  let best: number[] = [];
  const take = (kind: FileKind, glob: string): void => {
    const claim = claimOf(kind, glob, path);
    if (!found || stronger(claim, best) > 0) { found = kind; best = claim; }
  };
  if (kinds) {
    for (const kind of kinds) for (const glob of kind.paths) if (compiled(glob).test(path)) take(kind, glob);
    return found;
  }
  const dot = path.lastIndexOf(".");
  const ext = dot > path.lastIndexOf("/") ? path.slice(dot) : "";
  for (const one of loaded(refFile("file-kinds.json")))
    one.globs.forEach((glob, at) => {
      if (glob.ext && glob.ext !== ext) return;
      if (glob.needle && !path.includes(glob.needle)) return;
      if (glob.re.test(path)) take(one.kind, one.kind.paths[at]);
    });
  return found;
}

/** The check groups and the never-reported paths the index carries; none where it cannot be read. */
export function loadGroups(file = refFile("file-kinds.json")): CheckGroup[] {
  try { return (JSON.parse(readFileSync(file, "utf8")) as KindIndex).groups ?? []; } catch { return []; }
}

const SKIPPED = new Map<string, RegExp[]>();
/** Whether a path is one the map never reports: a generated file or a plain asset with no row. */
export function neverReported(path: string, file = refFile("file-kinds.json")): boolean {
  let skip = SKIPPED.get(file);
  if (!skip) {
    let globs: string[] = [];
    try { globs = (JSON.parse(readFileSync(file, "utf8")) as KindIndex).skip ?? []; } catch { globs = []; }
    SKIPPED.set(file, (skip = globs.map(compiled)));
  }
  return skip.some((one) => one.test(path));
}

/**
 * A partner's own rows (RULE.DEVEX.AGENT.253): each borrows one of our kinds and says where their files stand. They are read after ours,
 * win at an equal claim, and no command writes the file. A row with no paths, or one like a kind that is not there, is left out and said.
 */
export function partnerRows(root: string | null, kinds: readonly FileKind[]): { rows: FileKind[]; faults: string[] } {
  const file = root ? join(root, PARTNER_FILE) : "";
  if (!root || !existsSync(file)) return { rows: [], faults: [] };
  let held: { mtype?: string; kinds?: Array<{ paths?: unknown; like?: string; lives?: string; reader?: string }> };
  try { held = JSON.parse(readFileSync(file, "utf8")); } catch { return { rows: [], faults: [`${PARTNER_FILE} is not JSON, so none of its rows is read`] }; }
  const rows: FileKind[] = [];
  const faults: string[] = [];
  if (!held.mtype) faults.push(`${PARTNER_FILE} has no \`mtype\` at its root`);
  (held.kinds ?? []).forEach((row, at) => {
    const paths = Array.isArray(row.paths) ? row.paths.filter((one): one is string => typeof one === "string" && one !== "") : [];
    const like = kinds.find((one) => one.id === row.like);
    if (!paths.length) faults.push(`${PARTNER_FILE} row ${at + 1} names no \`paths\``);
    else if (!like) faults.push(`${PARTNER_FILE} row ${at + 1} is like "${row.like ?? ""}", and no kind has that id`);
    else rows.push({ ...like, paths, lives: row.lives ?? like.lives, reader: row.reader ?? like.reader, place: "", places: [], partner: true });
  });
  return { rows, faults };
}

/** The kinds in force in a workspace: ours, with its partner's own rows. Null root reads ours. */
export function kindsIn(root: string | null): readonly FileKind[] | undefined {
  const added = root && existsSync(join(root, PARTNER_FILE)) ? partnerRows(root, loadKinds()).rows : [];
  return added.length ? [...loadKinds(), ...added] : undefined;
}

/** The base name of a path. */
const baseOf = (path: string): string => path.slice(path.lastIndexOf("/") + 1);

/** Whether a file's name follows its kind's pattern. A kind with no pattern claims nothing, so every name follows it. */
export function nameFollows(kind: FileKind, path: string): boolean {
  if (!kind.name.pattern) return true;
  try { return new RegExp(kind.name.pattern).test(baseOf(path)); } catch { return true; }
}

/** The names the standard gives a file for what it holds, never for one export. */
const WELL_KNOWN = /^(?:index|interface|constants?|utils|types)$/;
const DECLARED = /^export\s+(?:default\s+)?(?:declare\s+)?(?:abstract\s+)?(?:async\s+)?(class|function|const|let|interface|type|enum)\s+([A-Za-z_$][\w$]*)/gm;
const LISTED = /^export\s+(?:type\s+)?\{([^}]*)\}/gm;

/**
 * What a file's name breaks, or null. The pattern first; then, for a kind named after its export, the two compared (the file naming
 * standard's single-export files): a name that says an export must find it, and a file of one class must be named for the class.
 */
export function nameFault(kind: FileKind, path: string, text?: string): string | null {
  const base = baseOf(path);
  if (!nameFollows(kind, path)) return `the ${kind.id} kind names its files ${(kind.name.text || kind.name.pattern).replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/\.$/, "")}`;
  if (!kind.named || text === undefined || !/\.tsx?$/.test(base) || base.endsWith(".d.ts")) return null;
  const stem = base.replace(/\.tsx?$/, "").replace(/^_/, "");
  if (stem.includes(".") || WELL_KNOWN.test(stem)) return null;
  const declared = [...text.matchAll(DECLARED)].map((one) => ({ kind: one[1], name: one[2] }));
  const listed = [...text.matchAll(LISTED)].flatMap((one) => one[1].split(",").map((name) => name.trim().split(/\s+as\s+/).pop() as string)).filter(Boolean);
  const names = [...declared.map((one) => one.name), ...listed];
  if (!names.length) return null;
  if (/[A-Z]/.test(stem)) {
    if (names.includes(stem)) return null;
    return names.length === 1 ? `it exports no \`${stem}\`, and a single export names its file exactly` : `none of its exports is \`${stem}\`, and a file of several exports has a kebab-case name`;
  }
  const values = declared.filter((one) => one.kind === "class" || one.kind === "function" || one.kind === "const");
  return values.length === 1 && values[0].kind === "class" ? `its one export is the class \`${values[0].name}\`, so the file is \`${values[0].name}.ts\`` : null;
}

/** A part of a card without its links and without the pointers a reader of the chapter follows. */
const plain = (text: string): string => text.replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/\*\*/g, "");

/**
 * The card of a kind: what the agent is told at the first write of the kind in a window, held to `CARD_BYTES`. The first line and the
 * pointer stay whole; the longest general line gives way first.
 */
export function cardOf(kind: FileKind): string {
  if (kind.card === "needs a card")
    return `File kind: ${kind.id} (${kind.family}). ${kind.lives} Its card is still owed: say so in your report, and follow the nearest kind's standard meanwhile. More: spn-devex rules show --path <file>`;
  const rules = kind.rules.length ? ` Rules: ${kind.rules.slice(0, CARD_RULES).join(" ")}${kind.rules.length > CARD_RULES ? " …" : ""}.` : "";
  const general = [
    `File kind: ${kind.id}${kind.work ? ` (work: ${kind.work})` : ""}${kind.general ? ", general rules only" : ""}. Lives: ${plain(kind.lives)}`,
    `Name: ${plain(kind.name.text || kind.name.pattern)}`,
    `Header and comments: ${plain(kind.header)}`,
    `Reader: ${plain(kind.reader) || "not stated"}`,
    `Facts: ${plain(kind.facts) || "not stated"}`,
    `Goes with: ${plain(kind.goesWith) || "nothing stated"}`,
  ];
  const fixed = [
    `Groups: ${kind.groups.join(", ") || "none"}.${kind.owner ? ` Owner: ${kind.owner}.` : ""}`,
    `Template: ${kind.template || "none"}.${rules}`,
    `More: spn-devex rules show --path <file>`,
  ];
  const card = (): string => [...general, ...fixed].join("\n");
  while (Buffer.byteLength(card()) > CARD_BYTES) {
    let longest = 0;
    general.forEach((line, at) => { if (line.length > general[longest].length) longest = at; });
    if (general[longest].length <= 48) break;
    general[longest] = `${general[longest].slice(0, Math.max(47, general[longest].length - 24)).replace(/[\s,;:…]+$/, "")}…`;
  }
  return card();
}

/** The one line a later write of the kind is told. */
export const lineOf = (kind: FileKind): string => `File kind ${kind.id}: name ${kind.name.text || kind.name.pattern}${kind.template ? `; template ${kind.template}` : ""}.`;

/**
 * The refusal for a hand edit of a file the agent does not write, or null: a command-written one names its command, built output its source, and a path the agent never
 * touches the developer.
 */
export function refusalOf(kind: FileKind, path: string): string | null {
  const base = path.slice(path.lastIndexOf("/") + 1);
  if (kind.family === "command-written") return `Denied: ${base} is written by \`${kind.command}\` (${kind.title}), never by hand. Run the command and read its diff; a hand edit is lost at the next run.`;
  if (kind.family === "built") return `Denied: ${base} is built output (${kind.title}), never edited by hand. Rebuild it from its source.`;
  if (kind.family === "never") return `Denied: ${base} is ${kind.title}, which the agent never touches. Stop and ask the developer.`;
  return null;
}

/** A new file's place for a kind: its template with the subject put at the last placeholder, or null where none is stated. */
export function placeOf(kind: FileKind, subject?: string, name = ""): string | null {
  const template = name ? kind.places?.find((one) => one.name === name)?.path : kind.place;
  if (!template) return null;
  return subject ? template.replace(/<[^>]+>(?![\s\S]*<[^>]+>)/, subject) : template;
}

/**
 * The part of a file's name that only one kind can have, or null where a kind's names are not told apart by their end. A mandatory word before
 * a code extension (`Service.ts`, `(Controller|Listener).ts`), a suffix that opens the pattern (`.spec.ts`), or an epoch prefix (`1700000000000-`).
 * A pattern whose word is optional (`(Page|Item)?.tsx`), or that ends in a document extension, claims nothing: it fits too many files.
 */
export function nameClaim(kind: FileKind): RegExp | null {
  const pattern = kind.name.pattern;
  if (!pattern || !kind.place) return null;
  if (/^\\\.[a-z]{3,}\\\.tsx\?\$$/.test(pattern)) return new RegExp(pattern);
  if (/^\^\\d\{1[0-9]\}-/.test(pattern)) return new RegExp(pattern.slice(0, pattern.indexOf("-") + 1));
  const tail = /(?:\(([A-Za-z]+(?:\|[A-Za-z]+)*)\)|([A-Za-z]{4,}))\\\.tsx?\$$/.exec(pattern);
  const words = tail?.[1] ?? tail?.[2];
  return words ? new RegExp(`(?:${words})\\.tsx?$`) : null;
}

/**
 * The kinds a new file's name says it is, when its path stands where no kind of its own is: a service named `JOBFooService.ts` written outside
 * `app/services/`. None where a kind already names the path, which is the name check's to judge.
 */
export function misplacedKinds(path: string, kinds: readonly FileKind[]): FileKind[] {
  const held = kindOf(path, kinds);
  if (held && !held.general) return []; // a general row takes any name, so a misplaced service under it is still told
  const base = baseOf(path);
  return kinds.filter((kind) => nameClaim(kind)?.test(base) && nameFollows(kind, path));
}

/** The subject of a new file for a kind's place: its name without the part the kind adds (`JOBFoo` for `JOBFooService.ts`). */
export function subjectOf(kind: FileKind, path: string): string {
  const claim = nameClaim(kind);
  return (claim ? baseOf(path).replace(claim, "") : baseOf(path)).replace(/\.tsx?$/, "");
}
