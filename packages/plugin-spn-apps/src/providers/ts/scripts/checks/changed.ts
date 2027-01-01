// RESTATES: spn-foundation docs/04-capabilities/01-devex/03-agent/01-agent/02-review-gates.md § Verify each commit
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// The TypeScript answer for one changed file: every rule of the `src` and `tests` subjects, each with the lines the change adds, and the one
// check that needs the whole package, a published name with no line saying what it is for.
import type { ChangedFile, Checked, CheckFinding } from "../../../../../../plugin-support-lib/src/lib/checker.ts";
import { findingsOf } from "../../../../../../plugin-support-lib/src/lib/checker.ts";
import { findings as publishedNames, watched as publishedWatched } from "./_src/published-names.ts";
import { RULES as SOURCE } from "./src.ts";
import { RULES as TESTS } from "./tests.ts";

/** A rule about how a file was written, which the file alone cannot answer: a vendored unit may come from its own command. */
const WRITE_ONLY = new Set(["shadcn-hands-off"]);
const RULES = [...SOURCE, ...TESTS].filter((rule) => !WRITE_ONLY.has(rule.name));

/** The faults this change brings to the file, or null where no TypeScript rule reads it. */
export function check(file: ChangedFile): Checked {
  const path = file.path;
  const applies = RULES.filter((rule) => { try { return rule.watched(path); } catch { return false; } });
  const published = publishedWatched(path);
  if (!applies.length && !published) return null;
  const found: CheckFinding[] = [];
  for (const rule of applies) {
    const now = rule.verdict(path, file.after, file.added, file.before);
    if (!now) continue;
    const was = file.before === null ? null : rule.verdict(path, file.before, file.before, null);
    found.push(...findingsOf(rule.name, now, was));
  }
  if (published)
    for (const one of publishedNames(path, file.before, file.after, file.addedLines))
      found.push({ check: "published-name", refuse: true, line: one.line, message: one.message });
  return found;
}
