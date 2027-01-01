#!/usr/bin/env node
// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/06-blocks.md § Dataset in pages
// A page of a site or a sample never draws a whole dataset down one section. A section that maps a set of records (a `::dataset` leaf,
// or an `:::items` block given a `source`) is capped, paged or searchable, and a section taller than three screens is told to split.
//
// The three values the check holds, each read from the source text of the write (the hook sees the text being written and never a
// built page, so a measure from the text is the one it can make on every write):
//   cap            `limit=` of 1 to 24 rows; a `filter=` stands for search, and an `:::items{view=pager}` in the section for a pager
//   screen height  900 px, the height of a laptop window at the design system's desktop band (1024 px and wider)
//   measured on    the written Markdown, one section being the lines between two `##` headings; a row counts 48 px in a table, 72 in rows,
//                  40 in facts and 80 in a grid, a prose line 28 px and a heading 48 px
// A section with no cap, pager or search is refused; one over three screens (2700 px) is a note, never a refusal. A Write is judged whole;
// an Edit is judged on the file with its replacement made, and only for what the edit adds, so an old page takes an unrelated edit.

import { existsSync, readFileSync } from "node:fs";

import { emit, readPayload, runAlone, type Payload, type Verdict } from "../lib/payload.ts";

/** The most rows a `::dataset` leaf draws before it must page or search. */
export const CAP = 24;
/** A screen's height in px, and how many of them a section may take. */
export const SCREEN = 900;
export const SCREENS = 3;

const ROW_PX: Record<string, number> = { table: 48, rows: 72, facts: 40, grid: 80 };
const LINE_PX = 28;
const HEADING_PX = 48;

/** A page of a site (a record's body, or a content page) or a Markdown sample a workstream keeps. */
export function applies(path: string): boolean {
  const p = path.split("\\").join("/");
  if (!p.endsWith(".md")) return false;
  return /\/data\/sites\/[^/]+\/records\/site-page\/[^/]+\/body\.md$/.test(p)
    || /\/content\/[^/]+\/pages\/.+\.md$/.test(p)
    || /\/notes\/[^/]+\/samples\/.+\.md$/.test(p);
}

/** The sections of a page: the lines under each `##` heading, with the heading's own line number. Text before the first heading is the first section. */
export function sectionsOf(text: string): { title: string; line: number; lines: string[] }[] {
  const out: { title: string; line: number; lines: string[] }[] = [{ title: "(top of the page)", line: 1, lines: [] }];
  let fenced = false;
  text.split("\n").forEach((line, at) => {
    if (/^\s*(```|~~~)/.test(line)) fenced = !fenced;
    if (!fenced && /^##\s/.test(line)) out.push({ title: line.replace(/^##\s+/, "").trim(), line: at + 1, lines: [] });
    else out[out.length - 1].lines.push(line);
  });
  return out;
}

const option = (options: string, name: string): string | undefined => new RegExp(`(?:^|\\s)${name}=("[^"]*"|\\S+)`).exec(options)?.[1]?.replace(/^"|"$/g, "");

/** What one section holds: its dataset sets, whether each is bounded, and its estimated height in px. */
export function judge(section: { lines: string[] }): { uncapped: string[]; px: number } {
  const body = section.lines;
  const paged = body.some((line) => /^\s*:{3,}items\{[^}]*view=pager/.test(line));
  const uncapped: string[] = [];
  let px = 0;
  let fenced = false;
  let items = false;
  for (const line of body) {
    if (/^\s*(```|~~~)/.test(line)) { fenced = !fenced; continue; }
    if (fenced) continue;
    const leaf = /^\s*::dataset\{(.*)\}\s*$/.exec(line);
    const block = /^\s*:{3,}items\{(.*)\}\s*$/.exec(line);
    const options = leaf?.[1] ?? (block && option(block[1], "source") !== undefined ? block[1] : null);
    if (options !== null && options !== undefined) {
      const limit = Number(option(options, "limit"));
      const view = option(options, "view") ?? "table";
      const capped = Number.isInteger(limit) && limit >= 1 && limit <= CAP;
      if (!capped && option(options, "filter") === undefined && !paged) uncapped.push(option(options, "source") ?? "a source");
      px += (Number.isInteger(limit) && limit >= 1 ? Math.min(limit, 1000) : CAP) * (ROW_PX[view] ?? ROW_PX.rows);
      continue;
    }
    if (block) { items = true; continue; }
    if (/^\s*:{3,}\s*$/.test(line)) { items = false; continue; }
    if (/^#{3,6}\s/.test(line)) px += HEADING_PX;
    else if (items && /^\s*-\s/.test(line)) px += ROW_PX.rows;
    else if (line.trim() !== "" && !/^\s*::/.test(line)) px += LINE_PX;
  }
  return { uncapped, px };
}

/** Each uncapped set and each tall section of a page, keyed by its section and what it maps, so two states of a page can be compared. */
function faultsOf(text: string): { refused: { key: string; says: string }[]; tall: { key: string; says: string }[] } {
  const refused: { key: string; says: string }[] = [];
  const tall: { key: string; says: string }[] = [];
  for (const section of sectionsOf(text)) {
    const { uncapped, px } = judge(section);
    for (const source of uncapped)
      refused.push({ key: `${section.title}|${source}`, says: `line ${section.line}: the section "${section.title}" maps ${source} with no cap, pager or search` });
    if (px > SCREEN * SCREENS)
      tall.push({ key: section.title, says: `line ${section.line}: the section "${section.title}" is about ${Math.round(px / SCREEN * 10) / 10} screens tall` });
  }
  return { refused: refused, tall: tall };
}

/** The entries of `after` that `before` does not already hold, one for one. */
function added(after: { key: string; says: string }[], before: { key: string }[]): string[] {
  const held = before.map((one) => one.key);
  return after.filter((one) => {
    const at = held.indexOf(one.key);
    if (at < 0) return true;
    held.splice(at, 1);
    return false;
  }).map((one) => one.says);
}

/** The page before and after the call: a Write's content, or the file on disk with an Edit's replacement made. */
function statesOf(payload: Payload, path: string): { before: string; after: string } | null {
  const input = payload.tool_input ?? {};
  if (payload.tool_name === "Write") return typeof input.content === "string" ? { before: "", after: input.content } : null;
  if (payload.tool_name !== "Edit" || input.old_string === undefined || input.new_string === undefined || !existsSync(path)) return null;
  const disk = readFileSync(path, "utf8");
  const next = input.new_string;
  return { before: disk, after: input.replace_all ? disk.split(input.old_string).join(next) : disk.replace(input.old_string, () => next) };
}

/** The verdict for a write or an edit of a site page or a sample page. */
export function checkDatasetCap(payload: Payload): Verdict {
  const path = payload.tool_input?.file_path ?? "";
  if (!applies(path)) return null;
  const states = statesOf(payload, path);
  return states === null ? null : verdictOf(states.before, states.after);
}

/** The verdict for a page that goes from one text to another: only what the change adds is judged. */
export function verdictOf(textBefore: string, textAfter: string): Verdict {
  const before = faultsOf(textBefore);
  const after = faultsOf(textAfter);
  const refused = added(after.refused, before.refused);
  const tall = added(after.tall, before.tall);
  if (refused.length)
    return { deny:
      `A page draws a set of records in a bounded section. ${refused.join("; ")}.\n` +
      `Add \`limit=\` of ${CAP} or fewer to the \`::dataset\` leaf, a \`filter=\`, or an \`:::items{view=pager}\` in the same section ` +
      `(RULE.DEVEX.WORKSPACE.733).` };
  if (tall.length)
    return { note:
      `A section is taller than ${SCREENS} screens of ${SCREEN} px, a height that makes a reader scroll past what they came for. ${tall.join("; ")}. ` +
      `Split it under its own heading, or cap what it draws.` };
  return null;
}

if (runAlone("dataset-cap.ts")) {
  try { emit(checkDatasetCap(readPayload())); } catch { /* a guard never takes the chain down */ }
  process.exit(0);
}
