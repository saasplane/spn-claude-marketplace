// RESTATES: spn-foundation docs/04-capabilities/01-devex/03-agent/01-agent/02-review-gates.md § Verify each commit
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// The TypeScript answer for one changed file: every rule of the `src` and `tests` subjects, each with the lines the change adds, and the one
// check that needs the whole package, a published name with no line saying what it is for. `everywhere` holds the write checks of spn-devex
// that read TypeScript: the comments, and the name of a file named after its export.
import { basename } from "node:path";
import type { ChangedFile, Checked, CheckFinding } from "../../../../../../plugin-support-lib/src/lib/checker.ts";
import { findingsOf } from "../../../../../../plugin-support-lib/src/lib/checker.ts";
import { applies as readsComments, findings as commentFindings, publishes } from "../../../../../../plugin-support-lib/src/lib/comments.ts";
import { CODE, exportNameFault, staleComments } from "../../../../../../plugin-support-lib/src/lib/declarations.ts";
import { findings as publishedNames, watched as publishedWatched } from "./_src/published-names.ts";
import { RULES as SOURCE } from "./src.ts";
import { RULES as TESTS } from "./tests.ts";

/** A rule about how a file was written, which the file alone cannot answer: a vendored unit may come from its own command. */
const WRITE_ONLY = new Set(["shadcn-hands-off"]);
const RULES = [...SOURCE, ...TESTS].filter((rule) => !WRITE_ONLY.has(rule.name));

/** The faults this change brings to the file, or null where no TypeScript rule reads it. */
export function check(file: ChangedFile): Checked {
  const path = file.path;
  const applies = RULES.filter((rule) => rule.watched(path));
  const published = publishedWatched(path);
  if (!applies.length && !published) return null;
  const found: CheckFinding[] = [];
  for (const rule of applies) {
    const now = rule.verdict(path, file.after, file.added, file.before);
    if (!now) continue;
    found.push(...findingsOf(rule.name, now, file.before === null ? {} : {
      was: rule.verdict(path, file.before, file.before, null), alone: rule.verdict(path, file.added, file.added, null), addedLines: file.addedLines }));
  }
  if (published)
    for (const one of publishedNames(path, file.before, file.after, file.addedLines))
      found.push({ check: "published-name", refuse: true, line: one.line, message: one.message });
  return found;
}

/** Whether this provider reads the language of a file, in a repository that declares no stack. */
export const reads = (path: string): boolean => CODE.test(path);

/** What the write checks of spn-devex say of a TypeScript file in any repository, or null for a file they do not read. */
export function everywhere(file: ChangedFile): Checked {
  if (!reads(file.path)) return null;
  const found: CheckFinding[] = [];
  const misnamed = file.isNamedByExport && file.isNewPath ? exportNameFault(file.path, file.after) : null;
  if (misnamed) found.push({ check: "file-name", refuse: true, line: null, message: `Rename ${basename(file.path)}: ${misnamed}.` });
  if (file.before !== null)
    for (const one of staleComments(basename(file.path), file.before, file.after)) found.push({ check: "stale-comment", refuse: false, line: null, message: `${one}.` });
  if (!readsComments(file.path)) return found.length ? found : null;
  const isTouched = (from: number, to: number): boolean => { for (let at = from; at <= to; at += 1) if (file.addedLines.has(at)) return true; return false; };
  for (const one of commentFindings(file.after, publishes(file.path)))
    if (one.deny && isTouched(one.line, one.end)) found.push({ check: "comment", refuse: true, line: one.line, message: one.message.replace(/^Line \d+ — /, "") });
  return found;
}
