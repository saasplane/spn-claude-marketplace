#!/usr/bin/env node
// RESTATES: spn-foundation docs/02-constructs/02-support/04-apps/07-comments.md § Intent is harvested
//           docs/04-capabilities/01-devex/03-agent/01-agent/02-review-gates.md § Verify each commit
// The chapters are the source of truth; a rule change is edited there first, then here, in the same change.
//
// Names each declaration a package publishes that carries no doc comment.
//
// PUBLISHED IS READ FROM THE ENTRY, NEVER FROM THE WORD `export`. A package's entry is the `.` of its `exports`, else its `main`. The reader
// follows each re-export from there, so an export that no barrel passes on is the package's own business and owes nothing. A second entry,
// such as `./test`, serves a tool and is not read. An application has no reader of its names, so it publishes none.
//
// ONE LINE IS ENOUGH FOR A NAME. A function with several signatures, and a type and a value of one name, are documented once any of them is.
//
//   step :  `changed.ts` asks for the names one change adds or touches
//   scan :  published-names.ts <package folder> …   (every published name with no line, which is the count that turns the note into a refusal)
import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { runAlone } from "../../../../../../../plugin-support-lib/src/lib/payload.ts";
import { mask, read } from "../../../../../../../plugin-support-lib/src/lib/source.ts";
import { filesUnder, nodeKind } from "../../../../../scripts/lib/source.ts";

const SOURCE = /\.tsx?$/;
const NOT_JUDGED = /\.(?:d|test|spec|stories|gen)\.tsx?$|\/(?:dist|generated|node_modules|contract\/validators|contract\/methods)\//;

/** Whether the file is source of a package that others import. */
export function watched(path: string): boolean {
  const normalized = resolve(path).split("\\").join("/");
  if (!SOURCE.test(normalized) || !normalized.includes("/src/") || NOT_JUDGED.test(normalized)) return false;
  // The kind is the package's: a module an application holds has a manifest of its own and no `package.json`, and it is the application's.
  const folder = packageOf(normalized);
  return folder !== null && !/^APP(?:_|$)/.test(nodeKind(join(folder, "package.json")) ?? "APP");
}

/** Every name of a module, or the set of them that is asked for. */
type Wanted = "every" | Set<string>;

const DECLARATION = /^(export\s+)?(?:default\s+)?(?:declare\s+)?(?:abstract\s+)?(?:async\s+)?(?:const\s+enum|const|let|var|function\*?|class|interface|type|enum|namespace)\s+([A-Za-z_$][\w$]*)/gm;
const STAR = /^export\s+(?:type\s+)?\*\s*(?:as\s+[\w$]+\s+)?from\s*['"]([^'"]+)['"]/gm;
const LIST = /^export\s+(?:type\s+)?\{([^}]*)\}(?:\s*from\s*['"]([^'"]+)['"])?/gm;
const IMPORT = /^import\s+(?:type\s+)?(?:[\w$]+\s*,\s*)?\{([^}]*)\}\s*from\s*['"]([^'"]+)['"]/gm;

/** The pairs of a `{ a, type b as c }` list: the name inside the module, and the name outside it. */
const pairsOf = (list: string): Array<[inner: string, outer: string]> =>
  list.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, "").split(",").map((one) => one.trim().replace(/^type\s+/, "")).filter(Boolean)
    .map((one) => { const [inner, outer] = one.split(/\s+as\s+/); return [inner.trim(), (outer ?? inner).trim()]; });

/** The matches of a pattern that are code: one inside a comment or a string is a sample. */
function* inCode(pattern: RegExp, text: string, masked: string): Generator<RegExpMatchArray> {
  for (const match of text.matchAll(pattern)) if (masked.startsWith(match[0].slice(0, 6), match.index)) yield match;
}

/** The source file a relative specifier names, or null for another package's. */
function target(from: string, specifier: string): string | null {
  if (!specifier.startsWith(".")) return null;
  const base = resolve(dirname(from), specifier.replace(/\.jsx?$/, ""));
  for (const one of [`${base}.ts`, `${base}.tsx`, join(base, "index.ts"), join(base, "index.tsx"), base])
    if (SOURCE.test(one) && existsSync(one)) return one;
  return null;
}

/** The nearest folder above a file that holds a `package.json`. */
function packageOf(path: string): string | null {
  for (let at = dirname(resolve(path)); ; at = dirname(at)) {
    if (existsSync(join(at, "package.json"))) return at;
    if (at === dirname(at)) return null;
  }
}

/** The source file a package publishes from, or null where it declares no entry. */
function entryOf(folder: string): string | null {
  let held: { exports?: unknown; main?: unknown };
  try { held = JSON.parse(readFileSync(join(folder, "package.json"), "utf8")); } catch { return null; }
  const leaf = (value: unknown): string | null => {
    if (typeof value === "string") return value;
    if (!value || typeof value !== "object") return null;
    for (const key of ["types", "import", "default"]) { const found = leaf((value as Record<string, unknown>)[key]); if (found) return found; }
    return null;
  };
  const own = held.exports as Record<string, unknown> | string | undefined;
  const named = typeof own === "string" ? own : own && typeof own === "object" ? leaf("." in own ? own["."] : own) : null;
  const entry = named ?? (typeof held.main === "string" ? held.main : null);
  if (!entry) return null;
  // An entry that names build output is published from the source barrel the build reads.
  for (const one of [join(folder, entry), join(folder, "src", "index.ts")]) if (SOURCE.test(one) && !one.endsWith(".d.ts") && existsSync(one)) return one;
  return null;
}

/** What each module of a package publishes, read from the package's entry. `texts` holds a file's text where it is not the one on disk. */
export function published(folder: string, texts: ReadonlyMap<string, string> = new Map()): Map<string, Wanted> {
  const found = new Map<string, Wanted>();
  const entry = entryOf(folder);
  if (!entry) return found;
  const queue: Array<[string, Wanted]> = [[entry, "every"]];
  while (queue.length) {
    const [file, wanted] = queue.pop()!;
    const held = found.get(file);
    if (held === "every") continue;
    const fresh: Wanted = wanted === "every" ? "every" : new Set([...wanted].filter((name) => !held?.has(name)));
    if (fresh !== "every" && !fresh.size) continue;
    found.set(file, fresh === "every" ? "every" : new Set([...(held ?? []), ...fresh]));
    const text = texts.get(file) ?? read(file);
    if (text === null) continue;
    const masked = mask(text);
    const asks = (outer: string): boolean => fresh === "every" || fresh.has(outer);
    const passedOn = new Set<string>();
    for (const [, list, from] of inCode(LIST, text, masked)) {
      const inner = pairsOf(list).filter(([, outer]) => asks(outer)).map(([name]) => name);
      const next = from ? target(file, from) : file;
      if (from && next && inner.length) queue.push([next, new Set(inner)]);
      if (!from) for (const name of inner) passedOn.add(name);
    }
    for (const [, from] of inCode(STAR, text, masked)) { const next = target(file, from); if (next) queue.push([next, fresh]); }
    if (!passedOn.size) continue;
    if (fresh !== "every") for (const name of passedOn) (found.get(file) as Set<string>).add(name);
    for (const [, list, from] of inCode(IMPORT, text, masked)) {
      const next = target(file, from);
      const inner = pairsOf(list).filter(([, local]) => passedOn.has(local)).map(([name]) => name);
      if (next && inner.length) queue.push([next, new Set(inner)]);
    }
  }
  return found;
}

/** Whether a doc comment stands over the line: decorators, line comments and empty lines between the two do not part them. */
function documented(lines: readonly string[], at: number): boolean {
  let up = at - 1;
  while (up >= 0) {
    const line = lines[up].trim();
    if (!line || line.startsWith("//")) { up -= 1; continue; }
    if (line.endsWith("*/")) return true;
    // A decorator may run over several lines: climb to the line that opens it, and give up at any other code.
    let open = up;
    while (open >= 0 && /^[\s)}\]]/.test(lines[open])) open -= 1;
    if (open < 0 || !lines[open].startsWith("@")) return false;
    up = open - 1;
  }
  return false;
}

/** Each name a module declares, with its lines, whether any of them is exported where it is declared, and whether any is documented. */
function declared(text: string): Map<string, { lines: number[]; exported: boolean; documented: boolean }> {
  const out = new Map<string, { lines: number[]; exported: boolean; documented: boolean }>();
  const lines = text.split("\n");
  for (const match of inCode(DECLARATION, text, mask(text))) {
    const at = text.slice(0, match.index).split("\n").length;
    const held = out.get(match[2]) ?? { lines: [], exported: false, documented: false };
    held.lines.push(at);
    held.exported ||= Boolean(match[1]);
    held.documented ||= documented(lines, at - 1);
    out.set(match[2], held);
  }
  return out;
}

/** The names of a module that its package publishes and that have no doc comment, each with its first line. */
function bare(text: string, wanted: Wanted | undefined): Map<string, number[]> {
  const out = new Map<string, number[]>();
  if (!wanted) return out;
  const listed = new Set([...inCode(LIST, text, mask(text))].filter((one) => !one[2]).flatMap((one) => pairsOf(one[1]).map(([inner]) => inner)));
  for (const [name, one] of declared(text))
    if (!one.documented && (one.exported || listed.has(name)) && (wanted === "every" || wanted.has(name))) out.set(name, one.lines);
  return out;
}

/** What a package publishes, kept for the life of the process: a change often touches several files of one package. */
const KEPT = new Map<string, Map<string, Wanted>>();

/**
 * The published names with no doc comment that this change answers for: one it declares, one whose declaration it touches, and one whose
 * doc comment it took away. A name that was bare before and is left alone is the file's own.
 */
export function findings(path: string, before: string | null, after: string, addedLines: ReadonlySet<number>): Array<{ line: number; message: string }> {
  const folder = packageOf(path);
  if (!folder) return [];
  const kept = KEPT.get(folder) ?? KEPT.set(folder, published(folder, new Map([[resolve(path), after]]))).get(folder)!;
  const now = bare(after, kept.get(resolve(path)));
  if (!now.size) return [];
  const then = before === null ? new Map<string, unknown>() : declared(before);
  const wasBare = (name: string): boolean => { const held = then.get(name) as { documented: boolean } | undefined; return held !== undefined && !held.documented; };
  return [...now].filter(([name, lines]) => lines.some((line) => addedLines.has(line)) || (before !== null && then.has(name) && !wasBare(name)))
    .map(([name, lines]) => ({ line: lines[0], message: `\`${name}\` is published and no line says what it is for. Write one doc comment above it.` }));
}

/** Every published name with no doc comment in the packages named; prints them with the count, and is 1 while any is left. */
export function scan(folders: string[]): number {
  let total = 0;
  for (const folder of folders.map((one) => resolve(one))) {
    if (!statSync(folder).isDirectory()) continue;
    const modules = published(folder);
    for (const file of filesUnder([join(folder, "src")])) {
      if (!watched(file)) continue;
      for (const [name, lines] of bare(read(file) ?? "", modules.get(file))) { total += 1; console.log(`${file}:${lines[0]}: ${name}`); }
    }
  }
  console.log(`\n${total} published name(s) with no line saying what they are for`);
  return total ? 1 : 0;
}

if (runAlone("published-names.ts")) process.exit(scan(process.argv.slice(2)));
