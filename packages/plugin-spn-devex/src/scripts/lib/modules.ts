// RESTATES: spn-foundation docs/04-capabilities/01-devex/01-lifecycle/01-ideate.md § The challenge round
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// The modules a workspace can see, for `precedent find --modules`. Two sources and no index of its own: a repository's own module
// folders with their `spn.apps.kind.json`, and the installed packages its symbol index (`.claude/saasplane/`) lists.

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";

/** One module: its code, its name, one line on what it owns where one is written, and the folder or package that holds it. */
export type ModuleLine = { code: string; name: string; owns: string; where: string; pkg: string | null };

const readJson = <T>(file: string): T | null => { try { return JSON.parse(readFileSync(file, "utf8")) as T; } catch { return null; } };
const names = (dir: string): string[] => { try { return readdirSync(dir).filter((name) => !name.startsWith(".")).sort(); } catch { return []; } };

/** The first sentence of the first paragraph of a README, without its Markdown marks; empty where there is none. */
export function ownsIn(readme: string): string {
  const paragraph = readme.split(/\n\s*\n/).map((block) => block.trim()).find((block) => block && !/^(#|<|>|\||```|!|-)/.test(block)) ?? "";
  const plain = paragraph.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/[*`]/g, "").replace(/\s+/g, " ");
  const sentences = plain.match(/.*?[.!?](?=\s|$)/g)?.map((one) => one.trim()) ?? [plain];
  // "This package is IAM, a module package for the platform" repeats the name: the sentence after it says what the module holds.
  return sentences.length > 1 && /^This package is /.test(sentences[0]) ? sentences[1] : sentences[0];
}

/** The module a folder declares: null where the folder has no manifest of a server module. */
function moduleAt(dir: string, where: string, intent = ""): ModuleLine | null {
  const manifest = readJson<{ kind?: string; name?: string; config?: { code?: string } }>(join(dir, "spn.apps.kind.json"));
  if (manifest?.kind !== "MODULE_SERVER") return null;
  let owns = intent;
  try { owns ||= ownsIn(readFileSync(join(dir, "README.md"), "utf8")); } catch { /* a module with no README says only its name */ }
  const pkg = readJson<{ name?: string }>(join(dir, "package.json"))?.name ?? null;
  return { code: manifest.config?.code ?? "?", name: manifest.name ?? "?", owns, where, pkg };
}

/**
 * Every server module of the repositories under `root` (and of `root` itself, for a checkout with no workspace around it): the ones
 * a repository writes, then the installed ones it does not hold the source of. A package is listed once.
 */
export function modulesAt(root: string): ModuleLine[] {
  const repos = [root, ...names(root).map((name) => join(root, name))];
  const own: ModuleLine[] = [];
  for (const repo of repos) {
    const folders = [
      ...names(join(repo, "packages")).map((name) => join(repo, "packages", name)),
      ...names(join(repo, "apps")).flatMap((app) => names(join(repo, "apps", app, "src", "modules")).map((name) => join(repo, "apps", app, "src", "modules", name))),
    ];
    for (const dir of folders) {
      const found = moduleAt(dir, relative(root, dir));
      if (found) own.push(found);
    }
  }
  const held = new Set(own.map((one) => one.pkg));
  const installed: ModuleLine[] = [];
  for (const repo of repos) {
    for (const file of ["spn-symbols.json", "spn.apps.symbols.json"]) {
      const index = readJson<{ capabilities?: Array<{ name: string; kind?: string; intent?: string | null; code?: string | null }> }>(join(repo, ".claude", "saasplane", file));
      for (const one of index?.capabilities ?? []) {
        if (one.kind !== "MODULE_SERVER" || held.has(one.name)) continue;
        held.add(one.name);
        const dir = join(repo, "node_modules", ...one.name.split("/"));
        const where = `installed ${one.name}`;
        installed.push((existsSync(dir) ? moduleAt(dir, where, one.intent ?? "") : null)
          ?? { code: one.code ?? "?", name: one.name, owns: one.intent ?? "", where, pkg: one.name });
      }
    }
  }
  return [...own, ...installed].sort((a, b) => a.code.localeCompare(b.code));
}

const cut = (text: string, to = 110): string => (text.length > to ? `${text.slice(0, to - 3)}...` : text);
/** One module as a line: code, name, what it owns, where it is. */
export const moduleLine = (one: ModuleLine): string => `${one.code} · ${one.name}${one.owns ? ` · ${cut(one.owns)}` : ""} · ${one.where}`;
