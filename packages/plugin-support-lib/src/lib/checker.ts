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
};

/** One fault a check found. `refuse` is the check's own view; the step has the last word. */
export type CheckFinding = { check: string; refuse: boolean; line: number | null; message: string };

/** A checker's answer for one file: null where it has no check that reads the file, which is never the same as a pass. */
export type Checked = CheckFinding[] | null;

/** What `checker.ts` exports. */
export type Checker = {
  /** Asked where the plugin is on for the repository. */
  check: (file: ChangedFile) => Promise<Checked>;
  /** Asked of every file in every repository, whichever plugins are on. */
  secrets?: (file: ChangedFile) => CheckFinding[];
};

/** A message with its numbers taken out, so a fault that only moved reads as the same fault. */
export const still = (message: string): string => message.replace(/\d+/g, "#");

/** Whether a line of a message is one fault of a list. */
const isItem = (line: string): boolean => /^\s*-\s/.test(line);

/**
 * A write check's verdict as findings. `was` is the verdict the same check gives the text before the change: a fault it already names is the
 * file's own and is left out.
 */
export function findingsOf(check: string, now: Verdict, was: Verdict = null): CheckFinding[] {
  const message = now?.deny ?? now?.note;
  if (!message) return [];
  const before = was?.deny ?? was?.note;
  if (before && still(before) === still(message)) return [];
  // A verdict that lists its faults is compared fault by fault, so one old fault is not named again beside a new one.
  const held = new Set((before ?? "").split("\n").filter(isItem).map(still));
  const lines = message.split("\n");
  const left = lines.filter((line) => !isItem(line) || !held.has(still(line)));
  if (lines.some(isItem) && !left.some(isItem)) return [];
  return [{ check, refuse: Boolean(now?.deny), line: null, message: left.join("\n") }];
}
