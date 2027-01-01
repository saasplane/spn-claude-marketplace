// RESTATES: spn-foundation docs/04-capabilities/01-devex/03-agent/01-agent/02-review-gates.md § Verify each commit
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// The door the verify step opens in this plugin: a changed file in, the faults its stack's checks find out. This file knows no stack. It reads
// the one the repository declares and hands the file to `providers/<stack>/scripts/checks/changed.ts`.
import type { ChangedFile, Checked } from "../../../plugin-support-lib/src/lib/checker.ts";
import { stackOf } from "../../../plugin-support-lib/src/lib/stack.ts";

/** The faults a change brings to one file, or null where this plugin ships no check for its stack or its kind. */
export async function check(file: ChangedFile): Promise<Checked> {
  const stack = stackOf(file.path);
  if (!stack) return null;
  let provider: { check?: (file: ChangedFile) => Checked };
  // The path is composed from the declaration: a static import would be this file naming a stack.
  try { provider = await import(`../providers/${stack}/scripts/checks/changed.ts`); } catch { return null; }
  return typeof provider.check === "function" ? provider.check(file) : null;
}
