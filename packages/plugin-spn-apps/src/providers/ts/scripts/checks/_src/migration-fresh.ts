#!/usr/bin/env node
// Refuse a migration write that ALTERs or RENAMEs a table another migration of the same module creates.
//
// In alpha a clean reset and an edit to an existing migration are allowed (the plugins chapter's stage paragraph), so a
// table's shape is stated once, by the migration that creates it. A migration that follows it with `ALTER TABLE` keeps the
// old shape alive beside the new one, and a database reset can no longer tell which of the two is the table. The way out is
// to edit the creating migration, which this check never refuses.
//
// It judges only the SQL the write introduces (a migration already in the repository is never read unless it is edited), and
// it reads its siblings only to find which table each one creates. A table that no sibling creates is not judged: the
// framework's own tables are created outside the module's migrations.
// A table counts as created however it is made: `CREATE TABLE x (...)` (with or without LIKE), `CREATE TABLE x PARTITION OF y` and
// `CREATE TABLE x AS SELECT ...`. An ALTER inside the file that creates the table (a foreign key two tables hold on each other)
// passes, and so does a seed migration that holds no ALTER.
//
//   hook :  migration-fresh.ts       (PreToolUse JSON on stdin; denies with the creating migration named)

import { readdirSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import type { Payload, ToolInput, Verdict } from "../../../../../../../plugin-support-lib/src/lib/payload.ts";
import { emit, payload, runAlone } from "../../../../../../../plugin-support-lib/src/lib/payload.ts";
import { inComment, mask, read, resultingText } from "../../../../../../../plugin-support-lib/src/lib/source.ts";
import { introduced } from "../../../../../scripts/lib/source.ts";

// NAME THE RULE, NEVER ANOTHER PLUGIN'S FILE: the sentence is the book's, from the plugins chapter's stage paragraph.
const SENTENCE = "In alpha a clean reset and an edit to an existing migration are allowed.";

const slashed = (path: string) => path.split("\\").join("/");

/** A migration of a module: a `.ts` file directly in a `migrations` folder. */
export const watched = (path: string) => /\/migrations\/[^/]+\.ts$/.test(slashed(path));

const IDENT = String.raw`[A-Za-z_]\w*`;
const QUALIFIER = String.raw`(?:(?:\$\{[^}]*\}|${IDENT})\s*\.\s*)?`;
const CREATE_TABLE = new RegExp(String.raw`\bCREATE\s+(?:UNLOGGED\s+)?TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?${QUALIFIER}(${IDENT})\s*(?:\(|PARTITION\s+OF\b|AS\b)`, "gi");
const ALTER_TABLE = new RegExp(String.raw`\bALTER\s+TABLE\s+(?:IF\s+EXISTS\s+)?(?:ONLY\s+)?${QUALIFIER}(${IDENT})\b([^;]*)`, "gi");

/** The tables a migration's text creates, lower case, outside its comments. */
export function created(source: string): Set<string> {
  const masked = mask(source);
  const out = new Set<string>();
  for (const found of source.matchAll(CREATE_TABLE))
    if (!inComment(masked, found.index ?? 0)) out.add(found[1].toLowerCase());
  return out;
}

/** One ALTER TABLE the text holds: the table, whether it renames, and its span. */
export type Alter = { table: string; renames: boolean; region: [number, number] };

/** Every `ALTER TABLE` of the text, outside its comments. */
export function alters(source: string): Alter[] {
  const masked = mask(source);
  const out: Alter[] = [];
  for (const found of source.matchAll(ALTER_TABLE)) {
    const at = found.index ?? 0;
    if (inComment(masked, at)) continue;
    out.push({ table: found[1].toLowerCase(), renames: /\bRENAME\b/i.test(found[2]), region: [at, at + found[0].length] });
  }
  return out;
}

/** The sibling migrations of a path, with the tables each creates; the file written is never its own sibling. */
function siblings(path: string): Map<string, string> {
  const creators = new Map<string, string>();
  const folder = dirname(path);
  let names: string[] = [];
  try { names = readdirSync(folder).filter((name) => name.endsWith(".ts")).sort(); } catch { return creators; }
  for (const name of names) {
    if (name === basename(path)) continue;
    const text = read(join(folder, name));
    if (text === null) continue;
    for (const table of created(text)) if (!creators.has(table)) creators.set(table, name);
  }
  return creators;
}

/** The verdict for one write, given text already read by the subject. Called alone and by the dispatcher. */
export function verdict(path: string, source: string | null, added: string | null): Verdict {
  if (source === null) return null;
  let found: string[];
  try {
    const own = created(source);
    const creators = siblings(path);
    found = alters(source)
      .filter((item) => !own.has(item.table) && creators.has(item.table) && introduced(source, item.region, added))
      .map((item) => `  ${item.renames ? "RENAME" : "ALTER"} of \`${item.table}\`, which ${creators.get(item.table)} creates.`);
  } catch {
    return null;                     // a parse this check cannot do allows, never blocks
  }
  if (!found.length) return null;
  return { deny: [
    `Denied — a migration that changes a table another migration creates. ${found.length} in ${basename(path)}:`,
    ...found,
    `  ${SENTENCE} Edit the creating migration so it states the table's new shape, and write no ALTER or RENAME migration.`,
  ].join("\n") };
}

/** The verdict for one write, parsed here. Called alone; the dispatcher goes through a subject. */
export function run(input: ToolInput): Verdict {
  const path = input.file_path ?? "";
  if (!watched(path)) return null;
  const [source, added] = resultingText(input, path);
  return verdict(path, source, added);
}

export const CHECK = { name: "migration-fresh", run, watched };

if (runAlone("migration-fresh.ts")) {
  const event = (await payload()) as Payload | null;
  emit(event ? run(event.tool_input ?? {}) : null);
  process.exit(0);
}
