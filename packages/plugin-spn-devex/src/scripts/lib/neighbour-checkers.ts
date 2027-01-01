// RESTATES: spn-foundation docs/04-capabilities/01-devex/03-agent/01-agent/02-review-gates.md § Verify each commit
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// The checkers of the plugins installed beside this one: each plugin that ships `checker` joins, and this file names none of them.
//
// WHERE A NEIGHBOUR STANDS. In a checkout and in the machine's store the plugins are `packages/plugin-<name>/src`; in Claude Code's cache they
// are `<name>/<version>`, and the plugins release at one version, so a neighbour is looked for at this plugin's own.
// WHICH ARE ON. A repository's `.claude/settings.json` lists its plugins. A repository that lists none has every checker.
//
//   called by: lib/verify.ts

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { pathToFileURL } from "node:url";
import type { Checker } from "../../../../plugin-support-lib/src/lib/checker.ts";

export type Neighbour = { plugin: string; file: string };

/** The checker of each plugin beside the one that holds `from`, found from source as `.ts` and from a bundle as `.mjs`. */
export function neighbours(from: string = import.meta.dirname): Neighbour[] {
  let at = from;
  while (!["scripts", "dist"].includes(basename(at))) { if (at === dirname(at)) return []; at = dirname(at); }
  const file = basename(at) === "dist" ? join("dist", "checker.mjs") : join("scripts", "checker.ts");
  const home = dirname(at);
  const inPackages = basename(home) === "src";
  const shelf = dirname(dirname(home));
  let names: string[] = [];
  try { names = readdirSync(shelf).sort(); } catch { return []; }
  return names.map((name) => ({ plugin: name.replace(/^plugin-/, ""), file: join(shelf, name, inPackages ? "src" : basename(home), file) })).filter((one) => existsSync(one.file));
}

/** The names of the plugins a repository turns on, or null where its settings list none. */
export function pluginsOn(repository: string): Set<string> | null {
  try {
    const held = JSON.parse(readFileSync(join(repository, ".claude", "settings.json"), "utf8")) as { enabledPlugins?: Record<string, unknown> };
    return held.enabledPlugins ? new Set(Object.entries(held.enabledPlugins).filter(([, on]) => on === true).map(([name]) => name.split("@")[0])) : null;
  } catch { return null; }
}

/** One neighbour's checker, loaded. */
export const loadChecker = async (one: Neighbour): Promise<Checker> => (await import(pathToFileURL(one.file).href)) as Checker;
