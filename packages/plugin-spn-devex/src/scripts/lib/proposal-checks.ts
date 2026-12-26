// RESTATES: spn-foundation docs/04-capabilities/01-devex/03-agent/01-agent/04-replies.md § The proposal
//           docs/04-capabilities/01-devex/03-agent/01-agent/02-review-gates.md § Discuss enough: marks, a challenge round and cards
// The chapters are the source of truth; a rule change is edited there first, then here, in the same change.
//
// A PROPOSAL REPLY GETS THE SAME CHECKS AS A FILE (RULE.DEVEX.AGENT.226), as notes and never refusals. They read the reply's text, a tree's paths
// against the workspace, and nothing else:
//   names     a new contract state starts `SP` and a new design-system unit starts `DS` (apps naming chapter, "Classes", 02-naming.md:166-172);
//             the book's rule index holds the rules' sentences and not these two prefixes, so they are the two patterns below
//   labels    the labels a person reads (the previews) carry none of the modelling words: kind, item, org, entity, record, type, id
//   paths     each path of a "Where it lands" tree is a real file (changed or removed), or a new file whose folder exists or whose kind stands
//             there by the file-kind index, which is what `rules show --path` and `rules place` answer
//   code      a block that shows a changed file the workspace holds today is a diff against it, never the changed file whole
//
//   called by: events/stop.ts (the `proposal-code` check), only for a reply that is a proposal

import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { kindOf, loadKinds } from "./file-kinds.ts";
import { mapOf } from "./workspace-places.ts";

type Warning = { check: string; message: string };

/** The words a person never reads in a label: they describe how the data is modelled, not what it is. */
export const MODELLING_WORDS = /\b(?:kinds?|items?|orgs?|entit(?:y|ies)|records?|types?|ids?)\b/i;
const STATE_PATH = /contract\/states\//;
const DS_PATH = /support-web-ds[\w-]*\/src\/ui\//;
const FENCE = /```([a-z]*)[^\n]*\n([\s\S]*?)```/g;
const CITE = /^\s*(?:\/\/|\/\*|#)?\s*([\w@.-]+)\s*[·|]\s*(\S+\.[A-Za-z]+)\s*$/;

/** Everything a check needs from the workspace; absent, only the checks that read the reply alone run. */
export type Where = { root?: string; exists?: (path: string) => boolean };

/** The folder of a package in the workspace, by its folder name: `support-contract-ts` is `<repo>/packages/support-contract-ts`. */
function packageDir(root: string, name: string): string | null {
  for (const repo of mapOf(root).repos) for (const node of repo.nodes) if (node.folder.split("/").pop() === name) return join(root, repo.repo, node.folder);
  return null;
}

/**
 * The marked paths of every diff block, `+ path`, `! path`, `- path`. A tree is a real tree: folders end in `/`, branches are `├──`, `└──` and `│`, and a
 * file's folder is the nearest line above it that starts further left. The column a name starts at is its depth, so the glyphs carry no meaning of their own.
 */
export function treePaths(reply: string): Array<{ mark: string; path: string }> {
  const out: Array<{ mark: string; path: string }> = [];
  for (const block of reply.matchAll(FENCE)) {
    if (block[1] !== "diff") continue;
    const stack: Array<{ depth: number; name: string }> = [];
    for (const line of block[2].split("\n")) {
      const found = /^([+!-]| )([ │├└─]*)(\S+)/.exec(line);
      if (!found || !/[./]/.test(found[3]) || found[3].startsWith("//")) continue;
      const depth = found[1].length + found[2].length;
      const name = found[3];
      while (stack.length && stack[stack.length - 1].depth >= depth) stack.pop();
      if (name.endsWith("/")) { stack.push({ depth, name }); continue; }
      if (found[1] !== " ") out.push({ mark: found[1], path: stack.map((one) => one.name).join("") + name });
    }
  }
  return out;
}

export function checkProposalCode(reply: string, where: Where = {}): Warning[] {
  const notes: string[] = [];
  const has = where.exists ?? existsSync;
  for (const block of reply.matchAll(FENCE)) {
    const cite = CITE.exec((block[2].split("\n").find((line) => line.trim()) ?? "").replace(/^[+!\- ]\s*/, ""));
    const file = cite?.[2] ?? "";
    for (const line of block[2].split("\n")) {
      const added = /^\+\s*export\s+(?:declare\s+)?(?:interface|type|enum|class|const)\s+([A-Za-z_$][\w$]*)/.exec(line);
      if (added && STATE_PATH.test(file) && !added[1].startsWith("SP")) notes.push(`${added[1]} in ${file} is a contract state and starts SP`);
    }
    // A changed file the workspace holds today, shown whole with no diff marks.
    if (cite && where.root && /^(?:ts|tsx|typescript)$/.test(block[1])) {
      const dir = packageDir(where.root, cite[1]);
      if (dir && has(join(dir, file)) && !/^[+!-]\s/m.test(block[2])) notes.push(`${file} exists today in ${cite[1]}, and the block shows it whole: show a change as a diff`);
    }
  }
  for (const { mark, path } of treePaths(reply)) {
    const base = path.slice(path.lastIndexOf("/") + 1);
    if (mark === "+" && DS_PATH.test(path) && /\.tsx$/.test(base) && !/^(?:DS|index|interface|constants)/.test(base) && !/\.stories\.tsx$/.test(base)) notes.push(`${path} is a design-system unit and starts DS`);
    if (!where.root) continue;
    const abs = path.startsWith("/") ? path : join(where.root, path);
    if (mark !== "+" && !has(abs)) notes.push(`${path} is shown as ${mark === "!" ? "changed" : "removed"} and no such file stands today`);
    if (mark === "+" && !has(dirname(abs)) && !kindOf(`/${path}`, loadKinds())) notes.push(`${path} is new under no folder the workspace holds and no file kind stands there (\`rules place <kind>\` says where it goes)`);
  }
  // The labels a person reads: the plain blocks under Previews.
  const previews = /\*{0,2}Previews\*{0,2}\s*\n+([\s\S]*?)(?=\n\*{0,2}What doesn['\u2019]?t change|\n\*{0,2}Costs and timing|$)/i.exec(reply)?.[1] ?? "";
  for (const block of previews.matchAll(FENCE)) {
    if (block[1] === "diff") continue;
    const found = block[2].match(new RegExp(MODELLING_WORDS.source, "gi"));
    if (found) notes.push(`a preview label says "${[...new Set(found.map((word) => word.toLowerCase()))].join('", "')}", a word of how the data is modelled and not of what a person reads`);
  }
  if (!notes.length) return [];
  return [{ check: "proposal-code", message:
    `This proposal has ${notes.length === 1 ? "a thing" : `${notes.length} things`} a file would be noted for: ${notes.slice(0, 5).join("; ")}${notes.length > 5 ? `; and ${notes.length - 5} more` : ""}. ` +
    "A proposal is read as a file is: names follow the naming chapter, labels use the words a person uses, each path is real or stands where its kind goes, and a change is a diff (RULE.DEVEX.AGENT.226)." }];
}
