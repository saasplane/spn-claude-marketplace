// RESTATES: spn-foundation docs/04-capabilities/01-devex/03-agent/01-agent/02-review-gates.md § Verify each commit
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// The refusals this plugin makes at a write, asked again of each file a commit carries, whatever wrote it. Every one is the write check's own
// reading; this file only hands it the change.
//
// TWO WAYS TO ASK. A check that reads words is asked about the added lines, and about the whole text before and after where a fault spans
// more than they hold. A check that reads a page's shape is asked about the whole text on both sides, and only what the page gained counts.
//
// WHAT IS NOT HERE, because a commit cannot answer it: who wrote a file (a dataset record, a copy of the book's template, generated output),
// and what the window did first (its go, its documents, its reads, the brief of an order). The chapter lists them.
//
//   called by: lib/verify.ts

import type { ChangedFile, CheckFinding } from "../../../../plugin-support-lib/src/lib/checker.ts";
import { findingsOf, still } from "../../../../plugin-support-lib/src/lib/checker.ts";
import { applies as isMigration, checkAlterMigration } from "../checks/alter-migration.ts";
import { applies as isCapped, verdictOf as capVerdict } from "../checks/dataset-cap.ts";
import { envFileRefusal } from "../checks/env-keys.ts";
import { drawingFaults, spacingRefusal } from "../checks/figure-spacing.ts";
import { applies as isGuide, checkGuideCommands } from "../checks/guide-commands.ts";
import { applies as isKept, refusal as keptRefusal } from "../checks/kept-paths.ts";
import { applies as isPresentTense, checkNoHistory } from "../checks/no-history.ts";
import { applies as hasTitles, longHeadings, titleRefusal } from "../checks/page-title.ts";
import { applies as isScript, checkShellRefusals } from "../checks/shell-refusals.ts";
import type { Payload, Verdict } from "./payload.ts";

/** A write check's answer to one text of a file. */
type Ask = (path: string, text: string) => Verdict;
const asWrite = (check: (payload: Payload) => Verdict): Ask => (path, text) => check({ tool_name: "Write", tool_input: { file_path: path, content: text } });

/** Checks that read words: the added lines answer for themselves, and the whole text finds a fault that spans an added line and an old one. */
const WORDS: Array<{ name: string; applies: (path: string) => boolean; ask: Ask; passes?: (file: ChangedFile) => boolean; asksPlace?: boolean }> = [
  { name: "no-history", applies: isPresentTense, ask: asWrite(checkNoHistory) },
  { name: "guide-commands", applies: isGuide, ask: asWrite(checkGuideCommands) },
  { name: "alter-migration", applies: isMigration, ask: asWrite(checkAlterMigration) },
  { name: "shell-refusals", applies: (path) => isScript(path, ""), ask: asWrite(checkShellRefusals) },
  // A workstream's folder moves into `closed/` as it closes, which is no edit of a closed one.
  { name: "kept-paths", asksPlace: true, applies: (path) => isKept(path), passes: (file) => file.before !== null && file.isNewPath && !file.added, ask: (path, text) => { const why = keptRefusal(path, text); return why ? { deny: `Denied: ${why}` } : null; } },
  { name: "env-keys", applies: (path) => path.endsWith(".env"), ask: (path, text) => { const why = envFileRefusal(path, text); return why ? { deny: why } : null; } },
];

/** The entries of `after` that `before` does not hold, one for one; a number in one may have moved. */
function gained(after: string[], before: string[]): string[] {
  const held = before.map(still);
  return after.filter((one) => { const at = held.indexOf(still(one)); if (at < 0) return true; held.splice(at, 1); return false; });
}

/** Checks that read a page's shape, each with the text on both sides of the change. */
const SHAPES: Array<{ name: string; applies: (path: string) => boolean; ask: (path: string, before: string, after: string) => Verdict }> = [
  { name: "page-title", applies: hasTitles, ask: (path, before, after) => { const long = gained(longHeadings(path, after), longHeadings(path, before)); return long.length ? { deny: titleRefusal(long) } : null; } },
  { name: "figure-spacing", applies: (path) => /\.(?:md|html)$/.test(path),
    ask: (_path, before, after) => { const found = gained(drawingFaults(after), drawingFaults(before)); return found.length ? { deny: spacingRefusal(found) } : null; } },
  { name: "dataset-cap", applies: isCapped, ask: (_path, before, after) => capVerdict(before, after) },
];

/** One write check, named, with what it says of a changed file. `asksPlace` is one about where a file stands, so it reads the files the kinds leave out as well. */
export type WriteCheck = { name: string; asksPlace?: boolean; applies: (path: string) => boolean; run: (file: ChangedFile) => CheckFinding[] };

export const WRITE_CHECKS: WriteCheck[] = [
  ...WORDS.map((one): WriteCheck => ({ name: one.name, asksPlace: one.asksPlace, applies: one.applies, run: (file) => {
    if (one.passes?.(file)) return [];
    const own = one.ask(file.path, file.added);
    if (own || file.before === null) return findingsOf(one.name, own);
    return findingsOf(one.name, one.ask(file.path, file.after), { was: one.ask(file.path, file.before) });
  } })),
  ...SHAPES.map((one): WriteCheck => ({ name: one.name, applies: one.applies, run: (file) => findingsOf(one.name, one.ask(file.path, file.before ?? "", file.after)) })),
];
