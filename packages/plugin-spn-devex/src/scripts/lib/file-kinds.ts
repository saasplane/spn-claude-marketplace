// RESTATES: spn-foundation docs/04-capabilities/01-devex/03-agent/01-agent/03-file-kinds.md § How an entry reads
//           docs/04-capabilities/01-devex/03-agent/01-agent/02-review-gates.md § Write properly: the standard at the write, and one reader for each patch
// The chapters are the source of truth; a rule change is edited there first, then here, in the same change.
//
// The file-kind index: for each kind of file, its paths, place, name, header and comments, template, rules and checks.
//
// THE BOOK STATES IT AND THE BUILD WRITES IT. `parseKinds` reads the book chapter's tables, and `writeFileKindsIndex` writes
// `refs/file-kinds.json` from them, the way the rules index is written. The file is never edited by hand and holds no rule
// sentence: a card names rule ids, and `rules show` reads each sentence from `refs/rules.json`.
//
// IT EXTENDS THE WORK MAP AND DOES NOT REPLACE IT. A kind names the work-map row it belongs to (`work`), and the build fails
// when it names a row the map does not hold. The map keeps the skill, the first reads and the lessons; the kind adds name,
// header, template, rules and checks.
//
// A PATH THAT MATCHES NO KIND GETS NOTHING: no card, no guess. A missing index reads as no kinds, never as an error.
//
//   called by: checks/file-kind.ts (the write note), commands/rules/show.ts, commands/restates/check.ts (the build)

import { existsSync, readFileSync, writeFileSync } from "node:fs";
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
};

/** One stated place: a path with `<placeholders>`, and a name where the kind states more than one. */
export type Place = { name: string; path: string };

/**
 * A placeholder the book's table names, with the node it comes from in the workspace: the repository's world, the node's kind in its
 * `spn.apps.kind.json`, and what its folder's name starts with. The map's levels are read from these, never typed in the plugin.
 */
export type Placeholder = { name: string; world: string; nodeKind: string; prefix: string };

export type Family = "hand-written" | "command-written" | "built" | "never";
const FAMILIES: readonly Family[] = ["hand-written", "command-written", "built", "never"];

export type KindIndex = { schemaVersion: 1; book: { repository: string; commit: string }; kinds: FileKind[]; placeholders?: Placeholder[] };

/** The chapter that states the kinds, from the book's root. */
export const KINDS_CHAPTER = join(DOCS, SEAT.capabilities, "01-devex", "03-agent", "01-agent", "03-file-kinds.md");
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
    const pattern = spans(name)[0] ?? "";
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

/** A path a glob names, made up by filling its wildcards. */
const sampleOf = (glob: string): string => glob.replace(/\*\*\//g, "x/y/").replace(/\*\*/g, "x/y").replace(/\*/g, "s").replace(/\[0-9\]/g, "0");

/** Every path must resolve to one kind: where a path one kind names is also named by another, the build fails and names both. */
export function overlaps(kinds: readonly FileKind[]): string[] {
  const faults: string[] = [];
  for (const a of kinds)
    for (const glob of a.paths) {
      const sample = `/r/${sampleOf(glob)}`;
      for (const b of kinds) if (b !== a && b.paths.some((other) => globToRegExp(other).test(sample))) faults.push(`${a.id} and ${b.id} both claim ${glob.slice(0, 60)}`);
    }
  return [...new Set(faults)];
}

/** Writes `refs/file-kinds.json` from the book, beside the rules index; returns what it wrote and what is wrong. */
export function writeFileKindsIndex(book: string, marketplace: string, commit: string): { kinds: number; faults: string[]; written: string[] } {
  const chapter = join(book, KINDS_CHAPTER);
  if (!existsSync(chapter)) return { kinds: 0, faults: [], written: [] };
  const kinds = parseKinds(readFileSync(chapter, "utf8"));
  const map = join(marketplace, "packages", "plugin-spn-devex", "src", "refs", "devex", "agent", "work-map.md");
  const faults = kindFaults(kinds, mapRows(map).map((row) => row.work));
  const target = join(marketplace, "packages", "plugin-spn-devex", "src", "refs", "file-kinds.json");
  const text = JSON.stringify({ schemaVersion: 1, book: { repository: "spn-foundation", commit }, kinds, placeholders: parsePlaceholders(readFileSync(chapter, "utf8")) } satisfies KindIndex, null, 2) + "\n";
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

/** The first kind whose paths match a file, or null. A path no kind names gets nothing. Held to the plugin's own index, a glob is tried only after its extension and literal folders are found in the path. */
export function kindOf(path: string, kinds?: readonly FileKind[]): FileKind | null {
  if (kinds) {
    for (const kind of kinds) for (const glob of kind.paths) if (globToRegExp(glob).test(path)) return kind;
    return null;
  }
  const dot = path.lastIndexOf(".");
  const ext = dot > path.lastIndexOf("/") ? path.slice(dot) : "";
  for (const one of loaded(refFile("file-kinds.json")))
    for (const glob of one.globs) {
      if (glob.ext && glob.ext !== ext) continue;
      if (glob.needle && !path.includes(glob.needle)) continue;
      if (glob.re.test(path)) return one.kind;
    }
  return null;
}

/** The base name of a path. */
const baseOf = (path: string): string => path.slice(path.lastIndexOf("/") + 1);

/** Whether a file's name follows its kind's pattern. A kind with no pattern holds every name. */
export function nameFollows(kind: FileKind, path: string): boolean {
  if (!kind.name.pattern) return true;
  try { return new RegExp(kind.name.pattern).test(baseOf(path)); } catch { return true; }
}

/** The card of a kind: what the agent is told at the first write of the kind in a window, held to `CARD_BYTES`. */
export function cardOf(kind: FileKind): string {
  if (kind.card === "needs a card")
    return `File kind: ${kind.id} (${kind.family}). ${kind.lives} Its card is still owed: say so in your report, and follow the nearest kind's standard meanwhile. More: spn-devex rules show --path <file>`;
  const lines = [
    `File kind: ${kind.id}${kind.work ? ` (work: ${kind.work})` : ""}. Lives: ${kind.lives}`,
    `Name: ${kind.name.text || kind.name.pattern}`,
    `Header and comments: ${kind.header}`,
    `Template: ${kind.template || "none"}.${kind.rules.length ? ` Rules: ${kind.rules.slice(0, CARD_RULES).join(" ")}${kind.rules.length > CARD_RULES ? " …" : ""}.` : ""}`,
    `More: spn-devex rules show --path <file>`,
  ];
  // The middle lines give way first; the first line and the pointer stay.
  while (Buffer.byteLength(lines.join("\n")) > CARD_BYTES && lines[2].length > 40) lines[2] = `${lines[2].slice(0, Math.max(40, lines[2].length - 60))}…`;
  return lines.join("\n");
}

/** The one line a later write of the kind is told. */
export const lineOf = (kind: FileKind): string => `File kind ${kind.id}: name ${kind.name.text || kind.name.pattern}${kind.template ? `; template ${kind.template}` : ""}.`;

/**
 * The refusal for a hand edit of a command-written file, naming its command, or null. It is the only refusal of the families: a built or a
 * never-touched path is told by `noteOf`, so this release breaks no existing flow.
 */
export function refusalOf(kind: FileKind, path: string): string | null {
  const base = path.slice(path.lastIndexOf("/") + 1);
  if (kind.family === "command-written") return `Denied: ${base} is written by \`${kind.command}\` (${kind.title}), never by hand. Run the command and read its diff; a hand edit is lost at the next run.`;
  return null;
}

/** The note for a path of a family the agent should not edit: built output (rebuild) or a path it never touches. Null for the other families. */
export function noteOf(kind: FileKind, path: string): string | null {
  const base = path.slice(path.lastIndexOf("/") + 1);
  if (kind.family === "built") return `${base} is built output (${kind.title}): it is never edited or committed. Rebuild it from its source.`;
  if (kind.family === "never") return `${base} is ${kind.title}: the agent never touches it. Stop and ask the developer.`;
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
 * The kinds a new file's name says it is, when its path stands where no kind is: a service named `JOBFooService.ts` written outside
 * `app/services/`. None where a kind already names the path, which is the name check's to judge.
 */
export function misplacedKinds(path: string, kinds: readonly FileKind[]): FileKind[] {
  if (kindOf(path, kinds)) return [];
  const base = baseOf(path);
  return kinds.filter((kind) => nameClaim(kind)?.test(base) && nameFollows(kind, path));
}

/** The subject of a new file for a kind's place: its name without the part the kind adds (`JOBFoo` for `JOBFooService.ts`). */
export function subjectOf(kind: FileKind, path: string): string {
  const claim = nameClaim(kind);
  return (claim ? baseOf(path).replace(claim, "") : baseOf(path)).replace(/\.tsx?$/, "");
}
