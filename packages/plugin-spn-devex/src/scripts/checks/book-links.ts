// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § Write `../` and never `file://`, a machine path, or a hosted URL
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// The book's link check: every relative Markdown link of a chapter points at a file that exists and, where it names a
// heading, at a heading that file holds. A link that leaves the repository (a scheme, a host, `mailto:`) is not read,
// and neither is a link inside a code fence or a code span, where the text is an example.
//
//   called by: `docs book check` over every chapter of the book
//
// A heading's anchor is the host's: the heading text in lower case, its code marks and emphasis dropped, every
// character that is not a letter, a digit, a space, an underscore or a hyphen removed, each space made a hyphen, and a heading that
// repeats an earlier one in the same file takes `-1`, `-2` after it.
// A heading written `Name — what it says` has one anchor, the whole text with the dash gone (two hyphens); the words after the dash are
// no anchor, because the docs sites build a heading's id from its whole text.

import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { TEMPLATES } from "../../../../plugin-support-lib/src/lib/docs-tree.ts";

/** The anchors the headings of a Markdown text make, in the host's form. */
export function anchorsOf(text: string): Set<string> {
  const seen = new Map<string, number>();
  const anchors = new Set<string>();
  let fence: string | null = null;
  for (const line of text.split("\n")) {
    const mark = /^\s*(`{3,}|~{3,})/.exec(line);
    if (mark) { fence = fence === null ? mark[1][0] : fence === mark[1][0] ? null : fence; continue; }
    if (fence !== null) continue;
    const heading = /^#{1,6}\s+(.*?)\s*#*\s*$/.exec(line);
    if (!heading) continue;
    const base = heading[1].replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/[`*]/g, "").trim().toLowerCase()
      .replace(/[^\p{L}\p{N} _\-]/gu, "").replace(/ /g, "-");
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    anchors.add(count === 0 ? base : `${base}-${count}`);
  }
  return anchors;
}

/** The links of a text that a reader would follow, each with its line: code fences and code spans left out. */
function linksOf(text: string): Array<{ line: number; target: string }> {
  const found: Array<{ line: number; target: string }> = [];
  let fence: string | null = null;
  text.split("\n").forEach((line, index) => {
    const mark = /^\s*(`{3,}|~{3,})/.exec(line);
    if (mark) { fence = fence === null ? mark[1][0] : fence === mark[1][0] ? null : fence; return; }
    if (fence !== null) return;
    const bare = line.replace(/`[^`]*`/g, "");
    for (const link of bare.matchAll(/\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) found.push({ line: index + 1, target: link[1] });
  });
  return found;
}

const isFile = (path: string): boolean => { try { return statSync(path).isFile(); } catch { return false; } };

/**
 * The faults of one chapter's relative links: one for each link that points at no file, and one for each that names a
 * heading its Markdown target does not hold. `file` is the chapter's own path, and the links resolve from its folder.
 */
export function bookLinkFaults(file: string, text: string): string[] {
  // A finished sample beside a template links the pages of the made-up book it is from, which are not here.
  if (new RegExp(`/${TEMPLATES}/.*-sample\\.md$`).test(file.split("\\").join("/"))) return [];
  const faults: string[] = [];
  const held = new Map<string, Set<string>>();
  const anchorsAt = (path: string): Set<string> => {
    if (!held.has(path)) held.set(path, anchorsOf(readFileSync(path, "utf8")));
    return held.get(path)!;
  };
  // In a template a `{name}` in a link is a blank, filled when a page is written from it, and is not read.
  const isTemplate = new RegExp(`/${TEMPLATES}/.*-template\\.md$`).test(resolve(file).split("\\").join("/"));
  for (const { line, target } of linksOf(text)) {
    if (/^[a-z][a-z0-9+.-]*:/i.test(target) || target.startsWith("//") || target.startsWith("/") || (isTemplate && target.includes("{"))) continue;
    const [path, ...rest] = target.split("#");
    const anchor = rest.join("#");
    const at = path === "" ? file : resolve(dirname(file), decodeURI(path));
    if (!existsSync(at)) { faults.push(`${file}:${line}: the link \`${target}\` points at no file`); continue; }
    if (anchor !== "" && isFile(at) && at.endsWith(".md") && !anchorsAt(at).has(anchor.toLowerCase()))
      faults.push(`${file}:${line}: the link \`${target}\` names a heading that ${path === "" ? "this chapter" : "its target"} does not hold`);
  }
  return faults;
}

/** The faults of a book's chapters, the paths in each shown from `root`. */
export function bookLinkFaultsOf(root: string, chapters: string[]): string[] {
  return chapters.flatMap((chapter) => bookLinkFaults(chapter, readFileSync(chapter, "utf8")).map((fault) => fault.replace(join(root, "/"), "")));
}
