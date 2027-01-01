// RESTATES: spn-foundation docs/04-capabilities/01-devex/03-agent/01-agent/02-review-gates.md § Verify each commit
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// The door the verify step opens in this plugin: a changed file in, the faults its stack's checks find out. This file knows no stack. It reads
// the one the repository declares and hands the file to `providers/<stack>/scripts/checks/changed.ts`.
//
// A PROVIDER THAT IS NOT THERE IS NO CHECK; ONE THAT DOES NOT LOAD IS A FAULT. The folder on disk says which providers ship, so a broken one
// throws, and the step names this plugin as one that did not run.
import { existsSync, readdirSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import type { ChangedFile, Checked } from "../../../plugin-support-lib/src/lib/checker.ts";
import { stackOf } from "../../../plugin-support-lib/src/lib/stack.ts";

type Provider = { check: (file: ChangedFile) => Checked; everywhere?: (file: ChangedFile) => Checked; reads?: (path: string) => boolean };

/** The plugin's `providers/`, beside `scripts/` from source and beside `dist/` once bundled. */
const PROVIDERS = join(dirname(import.meta.dirname), "providers");

/** Whether a stack's provider answers for a changed file. */
const ships = (stack: string): boolean => basename(stack) === stack && existsSync(join(PROVIDERS, stack, "scripts", "checks", "changed.ts"));

// The path is composed from the declaration: a static import would be this file naming a stack.
const load = (stack: string): Promise<Provider> => import(`../providers/${stack}/scripts/checks/changed.ts`);

/** The faults a change brings to one file, or null where this plugin ships no check for its stack or its kind. */
export async function check(file: ChangedFile): Promise<Checked> {
  const stack = stackOf(file.path);
  return stack && ships(stack) ? (await load(stack)).check(file) : null;
}

/** What the provider of the file's language says of it, in any repository and whether or not a stack is declared there. */
export async function everywhere(file: ChangedFile): Promise<Checked> {
  for (const stack of readdirSync(PROVIDERS).sort()) {
    if (!ships(stack)) continue;
    const provider = await load(stack);
    if (provider.everywhere && provider.reads?.(file.path)) return provider.everywhere(file);
  }
  return null;
}
