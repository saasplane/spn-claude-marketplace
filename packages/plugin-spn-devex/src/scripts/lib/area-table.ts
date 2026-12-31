// RESTATES: spn-foundation docs/04-capabilities/01-devex/03-agent/03-lenses/01-lenses.md § Planning by area (RULE.DEVEX.AGENT.257, RULE.DEVEX.AGENT.258)
// The chapter is the source of truth; a rule change is edited there first, then in the ref's table, in the same change.
//
// THE ONE TABLE, READ AND NEVER COPIED. The ref `refs/devex/agent/lenses.md` holds the table of areas, and this file reads it: which area each file of an order
// falls in, and which passes that area owes before the work is called ready. A pass is one `;` item of the row's *Owed before ready*, and each becomes a step
// of the order. No pass is named in this file, so a change to the table changes the steps.
//
// A backticked span of *Its files* that holds a `/` is a path, and any other is a file-kind work id. A path wins over a work id, whichever row it stands in,
// so a design system's unit and a website's page are read before the general web module row.
//
//   called by: commands/workstream/order.ts (the steps an entry adds), lib/record-lifecycle.ts (the brief)

import { readFileSync } from "node:fs";
import { kindOf, loadKinds, type FileKind } from "./file-kinds.ts";
import { globToRegExp, refFile, tableRowsOf } from "./work-map.ts";

export type AreaRow = { area: string; paths: string[]; works: string[]; views: string; says: string; owed: string; passes: string[] };

const spans = (cell: string): string[] => [...cell.matchAll(/`([^`]+)`/g)].map((one) => one[1]);
const plain = (cell: string): string => cell.replace(/\*\*/g, "").trim();
const asGlob = (path: string): string => `**/${path.replace(/\/$/, "")}/**`;

/** The rows of the area table in a ref's text. */
export function parseAreaTable(text: string): AreaRow[] {
  return tableRowsOf(text, "Area").filter((row) => row.area).map((row) => {
    const named = spans(row["its files"] ?? "");
    return {
      area: plain(row.area), paths: named.filter((one) => one.includes("/")), works: named.filter((one) => !one.includes("/")),
      views: row["views · skill"] ?? "", says: row["the plan says"] ?? "", owed: row["owed before ready"] ?? "",
      passes: (row["owed before ready"] ?? "").split(";").map((one) => one.trim()).filter(Boolean),
    };
  });
}

/** The table the plugin carries, or `[]` where it cannot be read. */
export function areaTable(): AreaRow[] {
  try { return parseAreaTable(readFileSync(refFile("devex/agent/lenses.md"), "utf8")); } catch { return []; }
}

/** The row a file of an order falls in (`<repo>:<path>`), or null where the table names none. */
export function areaOfFile(file: string, rows: readonly AreaRow[] = areaTable(), kinds: readonly FileKind[] = loadKinds()): AreaRow | null {
  const path = `/${file.replace(":", "/")}`;
  const byPath = rows.find((row) => row.paths.some((one) => globToRegExp(asGlob(one)).test(path)));
  if (byPath) return byPath;
  const work = kindOf(path, kinds)?.work;
  return work ? rows.find((row) => row.works.includes(work)) ?? null : null;
}

/** The areas an order's files fall in, each once, in the table's order. */
export function areasOfFiles(files: readonly string[], rows: readonly AreaRow[] = areaTable(), kinds: readonly FileKind[] = loadKinds()): AreaRow[] {
  const held = new Set(files.map((file) => areaOfFile(file, rows, kinds)?.area));
  return rows.filter((row) => held.has(row.area));
}

/** The words a pass step begins with, which mark it as one an area owes. */
export const PASS_MARK = "pass · ";

/** The pass steps the areas owe, as their step texts, each pass once however many areas owe it. */
export function passTexts(areas: readonly AreaRow[]): string[] {
  const out = new Map<string, string>();
  for (const row of areas) for (const pass of row.passes) if (!out.has(pass)) out.set(pass, `${PASS_MARK}${pass} (${row.area})`);
  return [...out.values()];
}

/** The brief's part on its areas: what each area's plan says and what it owes before ready. Empty where no file falls in an area. */
export function areaBriefRows(areas: readonly AreaRow[]): string[] {
  if (!areas.length) return [];
  return ["## By area", ...areas.flatMap((row) => [`- ${row.area} (${row.views})`, `  - The plan says: ${row.says}`, `  - Owed before ready: ${row.owed}`]), ""];
}
