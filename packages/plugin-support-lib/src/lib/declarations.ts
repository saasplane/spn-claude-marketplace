// What a source file declares, and what its name and comments owe to it. Asked at the write by `file-kind` of spn-devex, and by the checker of
// spn-apps before a commit.
import { basename } from "node:path";
import { mask } from "./source.ts";

/** The source files these readings understand. */
export const CODE = /\.(?:ts|tsx)$/;
const EXPORT = /^\s*export\s+(?:declare\s+)?(?:const|function|class|interface|type|enum|abstract class)\s+([A-Za-z_$][\w$]*)/;

/** The exported names a text declares. */
export function exportsOf(text: string): string[] {
  return text.split("\n").map((line) => EXPORT.exec(line)?.[1] ?? "").filter(Boolean);
}

/** The exported declarations of a fragment with no doc comment on the line before; the first line of an Edit's fragment is not judged, since its line before is not in hand. */
export function undocumented(fragment: string, wholeFile: boolean): string[] {
  const lines = fragment.split("\n");
  const found: string[] = [];
  lines.forEach((line, at) => {
    const name = EXPORT.exec(line)?.[1];
    if (!name || (at === 0 && !wholeFile)) return;
    let up = at - 1;
    // Decorators and blank lines between a comment and its declaration do not break the pair.
    while (up >= 0 && (/^\s*$/.test(lines[up]) || /^\s*@/.test(lines[up]))) up -= 1;
    if (up < 0 || !/\*\/\s*$/.test(lines[up])) found.push(name);
  });
  return found;
}

const COMMENT_LINE = /^\s*(?:\/\/|\/?\*)/;
/** A symbol as a whole word. */
const wordOf = (symbol: string): RegExp => new RegExp(`(?<![\\w$])${symbol.replace(/\$/g, "\\$")}(?![\\w$])`);

/** Comment lines of the text that mention a symbol as a whole word. A symbol that is a plain word, such as `first`, counts only in a code span or as a call. */
export function commentsNaming(text: string, symbol: string): string[] {
  const word = /^[a-z]+$/.test(symbol) ? new RegExp(`\`[^\`]*\\b${symbol}\\b[^\`]*\`|\\b${symbol}\\(`) : wordOf(symbol);
  return text.split("\n").filter((line) => COMMENT_LINE.test(line) && word.test(line)).map((line) => line.trim().slice(0, 80));
}

/** The comments a change leaves behind: each names an exported symbol that no code of the file holds any more, in a file whose comments named it before. */
export function staleComments(base: string, before: string, after: string): string[] {
  const out: string[] = [];
  const gone = exportsOf(before).filter((name) => !exportsOf(after).includes(name));
  const code = mask(after);
  for (const name of gone.filter((one) => !wordOf(one).test(code)).slice(0, 3)) {
    // A change that writes the first comment to name the symbol knows what it removes; one that keeps or rewords an old comment may not.
    const left = commentsNaming(before, name).length ? commentsNaming(after, name) : [];
    if (left.length) out.push(`Rewrite the comment in ${base} that names "${name}": this edit removes it, and the comment "${left[0]}" now describes code that is gone`);
  }
  return out;
}

/** The names the standard gives a file for what it holds, never for one export. */
const WELL_KNOWN = /^(?:index|interface|constants?|utils|types)$/;
const DECLARED = /^export\s+(?:default\s+)?(?:declare\s+)?(?:abstract\s+)?(?:async\s+)?(class|function|const|let|interface|type|enum)\s+([A-Za-z_$][\w$]*)/gm;
const LISTED = /^export\s+(?:type\s+)?\{([^}]*)\}/gm;

/**
 * What the name of a file named after its export breaks, or null: a name that says an export must find it, and a file of one class must be
 * named for the class (the file naming standard's single-export files).
 */
export function exportNameFault(path: string, text: string): string | null {
  const base = basename(path);
  if (!/\.tsx?$/.test(base) || base.endsWith(".d.ts")) return null;
  const stem = base.replace(/\.tsx?$/, "").replace(/^_/, "");
  if (stem.includes(".") || WELL_KNOWN.test(stem)) return null;
  const declared = [...text.matchAll(DECLARED)].map((one) => ({ kind: one[1], name: one[2] }));
  const listed = [...text.matchAll(LISTED)].flatMap((one) => one[1].split(",").map((name) => name.trim().split(/\s+as\s+/).pop() as string)).filter(Boolean);
  const names = [...declared.map((one) => one.name), ...listed];
  if (!names.length) return null;
  if (/[A-Z]/.test(stem)) {
    if (names.includes(stem)) return null;
    return names.length === 1 ? `it exports no \`${stem}\`, and a single export names its file exactly` : `none of its exports is \`${stem}\`, and a file of several exports has a kebab-case name`;
  }
  const values = declared.filter((one) => one.kind === "class" || one.kind === "function" || one.kind === "const");
  return values.length === 1 && values[0].kind === "class" ? `its one export is the class \`${values[0].name}\`, so the file is \`${values[0].name}.ts\`` : null;
}
