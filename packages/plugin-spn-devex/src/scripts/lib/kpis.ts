// The workspace's KPI catalogue, as a workstream's value names its KPIs from it (RULE.DEVEX.WORKSPACE.623).
//
// The catalogue is the workspace repository's `data/company/catalogue.data.json` (the repository whose `sprepo.json` says `WORKSPACE`): its `metrics`, each
// metric's code being `field.code` (`KPI.ACTIVATION`). A metric with `retired: true` is retired. Where the workspace has no such file there is no catalogue.

import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const json = (path: string): any => { try { return JSON.parse(readFileSync(path, "utf8")); } catch { return null; } };

/** The repository inside (or at) the root whose `sprepo.json` declares the type, such as `WORKSPACE` or `DEVEX`. Null where none. */
export function repoOfType(root: string, type: string): string | null {
  const names = (() => { try { return readdirSync(root); } catch { return []; } })();
  for (const dir of [root, ...names.map((name) => join(root, name))])
    if (json(join(dir, "sprepo.json"))?.type === type) return dir;
  return null;
}

/** The workspace repository: the folder whose `sprepo.json` says `WORKSPACE`. */
export const workspaceRepoOf = (root: string): string | null => repoOfType(root, "WORKSPACE");

/** The devex repository (`<org>-devex`): the folder whose `sprepo.json` says `DEVEX`; it holds the workstream records and the review site's. */
export const devexRepoOf = (root: string): string | null => repoOfType(root, "DEVEX");

export type Catalogue = Map<string, { retired: boolean }>;

/** Every KPI the catalogue holds, by code; null where the workspace has no catalogue file. */
export function kpiCatalogue(root: string): Catalogue | null {
  const repo = workspaceRepoOf(root);
  const metrics = repo ? json(join(repo, "data", "company", "catalogue.data.json"))?.metrics : null;
  if (!Array.isArray(metrics)) return null;
  const out: Catalogue = new Map();
  for (const one of metrics) if (typeof one?.field?.code === "string") out.set(one.field.code, { retired: one.retired === true });
  return out;
}

/** The edit distance between two words. */
export function distance(a: string, b: string): number {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
}

/** The live code nearest to a word, by edit distance on the upper-cased words; null where the catalogue holds none. */
export function nearestCode(word: string, catalogue: Catalogue): string | null {
  let best: string | null = null, at = Infinity;
  for (const [code, held] of catalogue) {
    if (held.retired) continue;
    const far = distance(word.toUpperCase(), code.toUpperCase());
    if (far < at) { at = far; best = code; }
  }
  return best;
}

/** What is wrong with each code against the catalogue, one line a code: unknown or retired, and the nearest live code. Empty where all stand. */
export function codeFaults(codes: readonly string[], catalogue: Catalogue): string[] {
  const out: string[] = [];
  for (const code of codes) {
    const held = catalogue.get(code);
    if (held && !held.retired) continue;
    const near = nearestCode(code, catalogue);
    out.push(`the KPI \`${code}\` ${held ? "is retired" : "is not in the catalogue"}${near && near !== code ? `; the nearest is \`${near}\`` : ""}`);
  }
  return out;
}
