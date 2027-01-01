// RESTATES: spn-foundation docs/04-capabilities/01-devex/03-agent/01-agent/02-review-gates.md § Verify each commit
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// What the verify step hands a plugin's checker, and what the checker answers.
//
// A PLUGIN JOINS THE STEP BY SHIPPING `src/scripts/checker.ts`, which the build bundles to `dist/checker.mjs`. The step finds the file
// beside its own plugin and calls it; neither side imports the other, so a plugin that is not installed is a checker that is not asked.

import type { Verdict } from "./payload.ts";

/** One file a change carries, with its text on both sides of the change. */
export type ChangedFile = {
  /** The absolute path after the change. */
  path: string;
  /** The root of the repository the file is in. */
  repository: string;
  /** The id of the file's kind, or null where no row names its folder. */
  kind: string | null;
  /** The text before the change, or null for a new file. */
  before: string | null;
  after: string;
  /** The lines the change adds, each run of them parted from the next by an empty line. */
  added: string;
  /** The 1-based numbers of the added lines, in `after`. */
  addedLines: ReadonlySet<number>;
  /** Whether the path is new to the repository: a new file, or one that was moved. */
  isNewPath: boolean;
  /** Whether the file's kind is named after what the file exports, so a checker that reads the language compares the two. */
  isNamedByExport: boolean;
};

/** One fault a check found. `refuse` is the check's own view; the step has the last word. */
export type CheckFinding = { check: string; refuse: boolean; line: number | null; message: string };

/** A checker's answer for one file: null where it has no check that reads the file, which is never the same as a pass. */
export type Checked = CheckFinding[] | null;

/** What `checker.ts` exports. */
export type Checker = {
  /** Asked where the plugin is on for the repository. */
  check: (file: ChangedFile) => Promise<Checked>;
  /**
   * Asked in every repository, whichever plugins are on: the checks spn-devex makes at every write that need to read this plugin's languages.
   * They read a part of the file, so an answer here alone never makes a file count as checked.
   */
  everywhere?: (file: ChangedFile) => Promise<Checked>;
  /** Asked of the text of every file a change carries, in every repository: generated files and the files the kinds leave out as well. */
  secrets?: (file: ChangedFile) => CheckFinding[];
};

/** A message with its numbers taken out, so a fault that only moved reads as the same fault. */
export const still = (message: string): string => message.replace(/\d+/g, "#");

/** Whether a line of a message is one fault of a list. */
const isItem = (line: string): boolean => /^\s*-\s/.test(line);

/** How often each fault stands in a verdict. */
function countOf(verdict: Verdict): Map<string, number> {
  const message = verdict?.deny ?? verdict?.note ?? "";
  const items = message.split("\n").filter(isItem);
  const out = new Map<string, number>();
  for (const one of items.length ? items : message ? [message] : []) out.set(still(one), (out.get(still(one)) ?? 0) + 1);
  return out;
}

/** What a verdict is compared with, each the answer of the same check: to the text before the change, and to the added lines alone. */
export type Compared = { was?: Verdict; alone?: Verdict; addedLines?: ReadonlySet<number> };

/**
 * A write check's verdict as the findings a change answers for. Faults are compared by count, so a second fault of the same words beside an
 * old one is kept: of each fault, as many are named as the file gained, or as the added lines hold by themselves where that is more. The ones
 * named are those on an added line first.
 */
export function findingsOf(check: string, now: Verdict, { was = null, alone = null, addedLines }: Compared = {}): CheckFinding[] {
  const message = now?.deny ?? now?.note;
  if (!message) return [];
  const [here, before, own] = [countOf(now), countOf(was), countOf(alone)];
  const owed = (key: string): number => Math.max((here.get(key) ?? 0) - (before.get(key) ?? 0), Math.min(own.get(key) ?? 0, here.get(key) ?? 0));
  const finding = (text: string): CheckFinding[] => [{ check, refuse: Boolean(now?.deny), line: null, message: text }];
  const lines = message.split("\n");
  if (!lines.some(isItem)) return owed(still(message)) > 0 ? finding(message) : [];
  const isAdded = (line: string): boolean => addedLines?.has(Number(/\bline (\d+)/.exec(line)?.[1])) ?? false;
  const kept = new Set<number>();
  for (const key of here.keys()) {
    const at = lines.flatMap((line, index) => (isItem(line) && still(line) === key ? [index] : []));
    for (const one of [...at].sort((a, b) => Number(isAdded(lines[b])) - Number(isAdded(lines[a])) || b - a).slice(0, owed(key))) kept.add(one);
  }
  return kept.size ? finding(lines.filter((line, index) => !isItem(line) || kept.has(index)).join("\n")) : [];
}
