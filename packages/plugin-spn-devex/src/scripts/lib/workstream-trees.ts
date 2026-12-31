// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § Workstream pages (RULE.DEVEX.WORKSPACE.238, RULE.DEVEX.WORKSPACE.800)
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// THE FOLDER TREES OF A WORKSTREAM KEPT AS RECORDS: a page's `## Where it lands`, down to the files, and the Overview's `### What changes where` inside How, folders only.
// Both are `tree` fences, which the site draws with `new`, `changed` and `removed` in their colours; a `text` fence is drawn as plain text. Read as Markdown, never as drawn.
//
//   called by: commands/workstream/overview.ts and page.ts, before a body is written (the faults) and after it (the note on a repository the Overview's tree misses)

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { all, folderOf } from "./workstream-records.ts";

export const WHERE_IT_LANDS = "Where it lands";
export const WHAT_CHANGES_WHERE = "What changes where";

/** One line of a tree: how deep it stands (a repository is 0), its name, and its note ("" where it has none). */
export type TreeLine = { depth: number; name: string; note: string };

/** The part of a body under `## <name>` or `### <name>`, to the next heading of its level or above; null where it has none. A heading inside a fence is text. */
export function partUnder(text: string, level: 2 | 3, name: string): string | null {
  let isFenced = false;
  let held: string[] | null = null;
  for (const line of text.split("\n")) {
    if (/^\s*```/.test(line)) isFenced = !isFenced;
    const heading = isFenced ? null : /^(#{1,6})\s+(.+?)\s*$/.exec(line);
    if (heading && held !== null && heading[1].length <= level) break;
    if (heading && held === null && heading[1].length === level && heading[2] === name) { held = []; continue; }
    held?.push(line);
  }
  return held === null ? null : held.join("\n");
}

const fencesOf = (part: string): { lang: string; text: string }[] =>
  [...part.matchAll(/^[ \t]*```([^\s`]*)[^\n]*\n([\s\S]*?)^[ \t]*```/gm)].map((one) => ({ lang: one[1], text: one[2] }));

/** The lines of a tree, indented two spaces a level or drawn with `├──`, their depth counted from the lines they stand under. */
export function treeLines(text: string): TreeLine[] {
  const over: number[] = [];
  return text.split("\n").filter((line) => line.trim() !== "").map((line) => {
    const at = /^[\s│├└─]*/.exec(line)?.[0].length ?? 0;
    while (over.length && over[over.length - 1] >= at) over.pop();
    over.push(at);
    const [name, ...note] = line.slice(at).split(/\s+/);
    return { depth: over.length - 1, name, note: note.join(" ").trim() };
  });
}

/** Whether a fence's lines are paths: each opens with a folder or a file, and one of them is a folder. */
const isFolderTree = (text: string): boolean => {
  const names = treeLines(text).map((line) => line.name);
  return names.some((name) => name.endsWith("/")) && names.every((name) => name.includes("/") || /\.[A-Za-z]+$/.test(name));
};

/** A folder tree under `heading` written in a plain fence, which the site draws as plain text. */
const plainTreeFaults = (part: string, heading: string): string[] =>
  fencesOf(part).some((fence) => ["", "text", "txt"].includes(fence.lang) && isFolderTree(fence.text))
    ? [`draws a folder tree under \`${heading}\` in a plain fence: open it with \`\`\`tree`] : [];

/** What refuses a page's `Where it lands`. */
export function whereItLandsFaults(text: string): string[] {
  const part = partUnder(text, 2, WHERE_IT_LANDS);
  return part === null ? [] : plainTreeFaults(part, `## ${WHERE_IT_LANDS}`);
}

/**
 * What refuses the Overview's `What changes where`: no tree, a plain fence, a file, a third level under a repository, or a note that opens with no word the site
 * colours. A body without the heading has no fault.
 */
export function whatChangesWhereFaults(text: string): string[] {
  const part = partUnder(partUnder(text, 2, "How") ?? "", 3, WHAT_CHANGES_WHERE);
  if (part === null) return [];
  const heading = `### ${WHAT_CHANGES_WHERE}`;
  const plain = plainTreeFaults(part, heading);
  if (plain.length) return plain;
  const trees = fencesOf(part).filter((fence) => fence.lang === "tree");
  if (!trees.length) return [`draws no \`tree\` fence under \`${heading}\`: leave the heading out where no repository changes`];
  const lines = trees.flatMap((tree) => treeLines(tree.text));
  const file = lines.find((line) => !line.name.endsWith("/"));
  const deep = lines.find((line) => line.depth > 2);
  const unsaid = lines.find((line) => line.note !== "" && !/^(?:new|changed|removed)\b/.test(line.note));
  return [
    ...(file ? [`names \`${file.name}\` under \`${heading}\`, which holds folders only, each ending in \`/\`: a file stands in its page's ${WHERE_IT_LANDS}`] : []),
    ...(deep ? [`goes three levels under a repository at \`${deep.name}\` under \`${heading}\`: two at most`] : []),
    ...(unsaid ? [`has a note at \`${unsaid.name}\` under \`${heading}\` that opens with none of \`new\`, \`changed\` and \`removed\``] : []),
  ];
}

/** The repositories a part's trees name: the lines nothing stands over. */
const repositoriesOf = (part: string | null): string[] =>
  part === null ? [] : [...new Set(fencesOf(part).filter((fence) => fence.lang === "tree").flatMap((fence) => treeLines(fence.text)).filter((line) => line.depth === 0).map((line) => line.name.replace(/\/.*$/, "")))];

/** The repositories the pages' trees name and the Overview's tree does not. */
export function missingRepositories(overview: string, pages: readonly string[]): string[] {
  const held = repositoriesOf(partUnder(partUnder(overview, 2, "How") ?? "", 3, WHAT_CHANGES_WHERE));
  return [...new Set(pages.flatMap((page) => repositoriesOf(partUnder(page, 2, WHERE_IT_LANDS))))].filter((one) => !held.includes(one));
}

/** The line a write of an Overview or a page adds where the Overview's tree misses a repository its pages name; "" where it misses none, or no Overview body stands yet. */
export function missingNote(records: string, workstream: string): string {
  const bodyOf = (type: "overview" | "page", id: string): string => { try { return readFileSync(join(records, folderOf(type), id, "body.md"), "utf8"); } catch { return ""; } };
  const overview = bodyOf("overview", workstream);
  if (!overview) return "";
  const missing = missingRepositories(overview, all<any>(records, "page").filter((one) => one.workstreamId === workstream && one.isActive !== false).map((one) => bodyOf("page", one.id)));
  return missing.length ? `\nnote · the Overview's \`### ${WHAT_CHANGES_WHERE}\` does not name ${missing.join(", ")}, which its pages' ${WHERE_IT_LANDS} ${missing.length === 1 ? "names" : "name"}` : "";
}
