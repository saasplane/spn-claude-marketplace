// RESTATES: spn-foundation docs/04-capabilities/01-devex/03-agent/01-agent/03-file-kinds.md § The map: where each kind may stand
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// The workspace map's levels, derived from the workspace and never typed: a real path for a new file of a kind.
//
// WHERE EACH LEVEL COMES FROM. The members of the workspace and each one's world come from `workspaceMapOf` (the go's repository map,
// `lib/go-plan.ts`, which reads each member's `spn.devex.repo.json`), and each node's kind from its `spn.apps.kind.json`. The book's placeholder table
// says which world and node kind a placeholder such as `<server module>` stands for, so a new node kind is a row of the table and never
// a line here. A folder the place names that has children (a seat, a dataset, a workstream) is read from disk: the first child, or the
// newest for a workstream and an arc.
//
// IT NEVER GUESSES A NAME. The file's own name is the last placeholder: it is put in by `--for <subject>` and is otherwise left as the
// placeholder, because only the work knows it. Every folder before it is real, and the answer says which folders it chose among.
//
//   called by: commands/rules/place.ts

import { existsSync, readdirSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { DEVEX, WORKSTREAMS } from "../../../../plugin-support-lib/src/lib/docs-tree.ts";
import type { WorkspaceMap } from "./go-plan.ts";
import { workspaceMapOf } from "./go-plan.ts";
import { workspaceRoot } from "./payload.ts";
import type { FileKind, Placeholder } from "./file-kinds.ts";

/** The placeholders that stand for the newest folder, not the first: the workstream a window is in and its arc. */
const NEWEST = new Set(["<NNN-subject>", "<arc>"]);

/** What a place resolved to: the path, the folders chosen among, and what is still to be said. */
export type Resolved = { path: string; /** The folder above the part that holds the subject: every folder in it is real. */ parent: string; chose: string[]; notes: string[] };

/** The map of a workspace, read once for the life of the process. */
const MAPS = new Map<string, WorkspaceMap>();
export function mapOf(root: string): WorkspaceMap {
  const held = MAPS.get(root);
  if (held) return held;
  const made = workspaceMapOf(root);
  MAPS.set(root, made);
  return made;
}

const dirsOf = (dir: string): string[] => { try { return readdirSync(dir, { withFileTypes: true }).filter((one) => one.isDirectory() && !one.name.startsWith(".") && one.name !== "node_modules").map((one) => one.name).sort(); } catch { return []; } };
const timeOf = (dir: string): number => { try { return statSync(dir).mtimeMs; } catch { return 0; } };

/** The member repository that holds a folder, by the workspace's own layout: the folder name under the root. */
function memberOf(root: string, cwd: string): string | null {
  const rel = resolve(cwd).slice(resolve(root).length + 1);
  const first = rel.split("/")[0];
  return first && existsSync(join(root, first, "spn.devex.repo.json")) ? first : null;
}

/**
 * The node a placeholder stands for: a node of the placeholder's kind, in a repository of its world, whose folder starts with its prefix.
 * The repository of the working folder comes first, then the map's order, then the folder's name, so the answer is the same every time.
 */
export function nodeFor(map: WorkspaceMap, holder: Placeholder, home: string | null): { repo: string; folder: string } | null {
  const order = [...(home ? [home] : []), ...map.order.filter((one) => one !== home), ...map.repos.map((one) => one.repo).filter((one) => one !== home && !map.order.includes(one))];
  for (const repo of order) {
    const member = map.repos.find((one) => one.repo === repo);
    if (!member || member.world !== holder.world) continue;
    const nodes = member.nodes.filter((node) => node.kind === holder.nodeKind && (!holder.prefix || (node.folder.split("/").pop() ?? "").startsWith(holder.prefix))).sort((a, b) => a.folder.localeCompare(b.folder));
    if (nodes.length) return { repo, folder: nodes[0].folder };
  }
  return null;
}

/**
 * A kind's place as a real path in the workspace at `root`, or null where the place cannot be derived (the repository the place names is
 * not a member, or no node of the kind exists). `cwd` says which repository comes first; `subject` is put in the last placeholder.
 */
export function resolvePlace(template: string, root: string, placeholders: readonly Placeholder[], opts: { cwd?: string; subject?: string } = {}): Resolved | null {
  const map = mapOf(root);
  const home = opts.cwd ? memberOf(root, opts.cwd) : null;
  const parts = template.split("/");
  const chose: string[] = [];
  const notes: string[] = [];
  let at = "";
  let parent = "";
  // THE SUBJECT IS THE LAST PLACEHOLDER: the part of the path that only the work can name. Every placeholder before it is a real folder.
  const subjectAt = parts.reduce((found, part, index) => (part.includes("<") ? index : found), -1);
  for (let index = 0; index < parts.length; index += 1) {
    const part = parts[index];
    const last = index === subjectAt;
    const holder = /^<[^>]+>$/.exec(part) ? placeholders.find((one) => one.name === part) : undefined;
    if (index === 0) {
      if (part === "<workstreams>") { at = join(root, DEVEX, WORKSTREAMS); continue; }
      if (holder) {
        const node = nodeFor(map, holder, home);
        if (!node) return null;
        at = join(root, node.repo, node.folder);
        const others = map.repos.flatMap((one) => one.world === holder.world ? one.nodes.filter((n) => n.kind === holder.nodeKind && (!holder.prefix || (n.folder.split("/").pop() ?? "").startsWith(holder.prefix))).map((n) => `${one.repo}/${n.folder}`) : []);
        if (others.length > 1) chose.push(`${part} = ${node.repo}/${node.folder}, one of ${others.length} nodes`);
        continue;
      }
      if (part === "<repository>") {
        // The repository the work is in, else the first in the map that holds the folder the place names next.
        const next = parts.slice(1).findIndex((one) => one.startsWith("<"));
        const literal = parts.slice(1, next < 0 ? parts.length - 1 : next + 1).join("/");
        const order = [...(home ? [home] : []), ...map.order, ...map.repos.map((one) => one.repo)];
        const found = order.find((repo, at2) => order.indexOf(repo) === at2 && existsSync(join(root, repo, "spn.devex.repo.json")) && (!literal || existsSync(join(root, repo, literal))));
        if (!found) return null;
        at = join(root, found);
        continue;
      }
      return null;
    }
    if (!part.includes("<")) { at = join(at, part); continue; }
    if (last) { parent = at; at = join(at, opts.subject ? part.replace(/<[^>]+>(?![\s\S]*<[^>]+>)/, opts.subject) : part); continue; }
    if (!/^<[^>]+>$/.test(part)) { at = join(at, part); continue; }
    // A folder is chosen by what the place needs under it: the literal folders that follow, and a folder of its own where a placeholder follows.
    const ahead: string[] = [];
    for (let next = index + 1; next < parts.length && !parts[next].includes("<"); next += 1) ahead.push(parts[next]);
    const needsKids = index + 1 < subjectAt && /^<[^>]+>$/.test(parts[index + 1] ?? "");
    const all = dirsOf(at);
    const fitting = all.filter((kid) => (!ahead.length || existsSync(join(at, kid, ...ahead))) && (!needsKids || dirsOf(join(at, kid)).length > 0));
    const kids = fitting.length ? fitting : all;
    if (!kids.length) { notes.push(`${part} dropped: ${at.slice(root.length + 1)} holds no folder, so the file goes directly in it`); continue; }
    const pick = NEWEST.has(part) ? [...kids].sort((a, b) => timeOf(join(at, b)) - timeOf(join(at, a)))[0] : kids[0];
    chose.push(`${part} = ${pick}${all.length > 1 ? `, ${NEWEST.has(part) ? "the newest" : "the first"} of ${kids.length} that fit: ${kids.slice(0, 6).join(", ")}${kids.length > 6 ? ", …" : ""}` : ""}`);
    at = join(at, pick);
  }
  return { path: at, parent: parent || at, chose, notes };
}

/** The workspace's root from a working folder, or null. */
export const rootOf = (cwd: string): string | null => workspaceRoot(cwd);

/** Whether the folder above the subject exists; a new file's own name is never required to. */
export const folderExists = (resolved: Resolved): boolean => existsSync(resolved.parent);

export type { FileKind };
