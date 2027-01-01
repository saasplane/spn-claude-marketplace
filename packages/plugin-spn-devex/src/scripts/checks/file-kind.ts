#!/usr/bin/env node
// RESTATES: spn-foundation docs/04-capabilities/01-devex/03-agent/01-agent/02-review-gates.md § Write properly
//           docs/04-capabilities/01-devex/03-agent/01-agent/03-file-kinds/README.md § How a row reads, § A folder no row names,
//           § A partner's own rows
// The chapters are the source of truth. A rule change is edited there first, then here, in the same change.
//
// The standard of a kind of file, told as the file is written, and the checks a machine can answer without a model.
//
// IT EXTENDS THREE EXISTING PIECES AND ADDS NO SECOND MECHANISM. The kind comes from the file-kind index, which nests under the
// work map's rows (`lib/file-kinds.ts`). "Told once for a window" is the window note's `alreadyTold`, the store the work note uses.
// The doc-comment finding is the one `comment-check` stopped short of, because a fragment cannot know what its package
// publishes; the kind says it, for the kinds that are published surface.
//
// WHAT IT SAYS. The first write of a kind in a window gets the kind's card (about nine lines, at most 900 bytes). A later write of
// the kind says nothing unless a finding is made. Then, for a code file of a kind that asks for them, up to three findings:
//   1  the file's name departs from its kind's pattern, or names no export of a file the standard names for one
//   2  an exported declaration this write adds has no doc comment (contract states and web module pages only)
//   3  a comment names an exported symbol that this same edit removed
// And one more, for a file that is NEW and whose path no kind names:
//   4  its name is one only a single kind can have (`JOBFooService.ts`), so the right place is named, from the same derivation
//      `rules place` answers (`lib/workspace-places.ts`). It runs only for a Write of a file that does not exist yet.
// A NEW file in a folder of a repository that no row names is told once for the folder. A partner's rows are read after ours.
// A path of a built or never-touched kind gets its one-line note, and the loop stream counts it (`built-path`, `never-path`): that count
// is the measure the book names for turning the note into a refusal.
//
// A NOTE, NEVER A REFUSAL, EXCEPT ONE. The one refusal is a hand edit of a command-written file, which names its command. Every finding
// above is a note; a finding graduates to a refusal only after a count against the tree shows the tree clean of it. A missing index reads
// as no kinds. There is no model call and no read beyond the file being written and the partner's rows (the wrong-place note also reads
// the workspace's manifests, and only for a new file).
//
//   called by: events/pretooluse.ts, on a Write or Edit call

import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { emit, eventWorkspace, readPayload, runAlone, type Payload, type Verdict } from "../lib/payload.ts";
import { alreadyTold, patchOf, takeTold } from "../lib/window.ts";
import { loopEvent, workName } from "../lib/loop-log.ts";
import { cardOf, kindOf, kindsIn, loadKinds, loadPlaceholders, misplacedKinds, nameFault, neverReported, partnerRows, PARTNER_FILE, placeOf, refusalOf, subjectOf, type FileKind } from "../lib/file-kinds.ts";
import { resolvePlace } from "../lib/workspace-places.ts";
import { span } from "../../../../plugin-support-lib/src/lib/timing.ts";

/** The most of a file read from disk to judge an edit, in bytes; a larger file is judged by its name alone. */
export const READ_BYTES = 256 * 1024;
/** A soft deadline for the findings: past it, the rest are dropped and the note says what it has (never a refusal). */
export const SOFT_MS = 50;

/** The kinds whose every exported declaration is published surface, so each owes a doc comment. */
const OWES_DOC_COMMENT = new Set(["contract-state", "web-module-page"]);
/** File names that no kind's pattern holds to: a folder's README and the generated index of a folder. */
export const FREE_NAMES = /^(?:README\.md|index\.[a-z]+)$/;
export const CODE = /\.(?:ts|tsx)$/;
const EXPORT = /^\s*export\s+(?:declare\s+)?(?:const|function|class|interface|type|enum|abstract class)\s+([A-Za-z_$][\w$]*)/;

/** A path a kind names, or any other the agent may be told about: a new file in the wrong place or in a folder no row names. */
export function applies(path: string): boolean {
  if (!path.length) return false;
  return kindOf(path) !== null || !neverReported(path);
}

/** The repository folder of the workspace that holds a path: the nearest folder above it, below the root, with a `.git`. */
function repositoryOf(path: string, root: string): string | null {
  for (let at = dirname(path); at.startsWith(`${root}/`); at = dirname(at)) if (existsSync(join(at, ".git"))) return at;
  return null;
}

/**
 * The note for a NEW file in a folder no row names (RULE.DEVEX.AGENT.251), with the folder it is about, or null. A file outside a
 * repository of the workspace, and a path that is never reported, say nothing.
 */
export function unknownNote(path: string, cwd: string): { folder: string; note: string } | null {
  if (existsSync(path) || neverReported(path)) return null;
  const root = eventWorkspace(cwd);
  if (!root || !repositoryOf(path, root)) return null;
  const folder = relative(root, dirname(path));
  const base = path.slice(path.lastIndexOf("/") + 1);
  return {
    folder,
    note: `No file kind names the folder ${folder}/, so ${base} is written with no standard of its own. Nothing is refused: \`spn-devex rules show --unknown\` lists such files, and a row in ${PARTNER_FILE} at the workspace root gives the folder one.`,
  };
}

/**
 * The note for a NEW file whose name says a kind and whose path no kind names: where a file of that kind goes, from `rules place`, so the
 * agent moves it before it is written and imported. A file that already exists is never judged (it may be old); a note and never a refusal.
 */
export function wrongPlaceNote(path: string, cwd: string): string | null {
  if (existsSync(path) || !CODE.test(path)) return null;
  const root = eventWorkspace(cwd);
  const kinds = misplacedKinds(path, kindsIn(root) ?? loadKinds());
  if (!kinds.length) return null;
  const kind = kinds[0];
  const base = path.slice(path.lastIndexOf("/") + 1);
  const subject = subjectOf(kind, path);
  const real = root ? resolvePlace(placeOf(kind) ?? "", root, loadPlaceholders(), { cwd, subject }) : null;
  const where = real ? real.path.slice(root!.length + 1) : placeOf(kind, subject);
  return `${base} is named like a ${kind.title.toLowerCase()} (${kind.id}), and no ${kind.id} stands at this path. ` +
    `A ${kind.id} goes at ${where ?? "its folder"} (\`spn-devex rules place ${kind.id} --for ${subject}\`): write it there, or rename it if it is another thing.`;
}

/** The text this call writes, and the text that was there: a Write's content over the file on disk, or an Edit's replacement. */
function writing(payload: Payload): { added: string; before: string; after: string } | null {
  const input = payload.tool_input ?? {};
  const path = input.file_path ?? "";
  let disk = "";
  try { if (path && existsSync(path) && statSync(path).size <= READ_BYTES) disk = readFileSync(path, "utf8"); else if (path && existsSync(path)) return null; } catch { return null; }
  if (typeof input.content === "string") return { added: input.content, before: disk, after: input.content };
  if (typeof input.new_string !== "string" || typeof input.old_string !== "string") return null;
  const after = input.replace_all ? disk.split(input.old_string).join(input.new_string) : disk.replace(input.old_string, () => input.new_string ?? "");
  return { added: input.new_string, before: disk, after };
}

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

/** Comment lines of the text that mention a symbol as a whole word. */
export function commentsNaming(text: string, symbol: string): string[] {
  const word = wordOf(symbol);
  return text.split("\n").filter((line) => COMMENT_LINE.test(line) && word.test(line)).map((line) => line.trim().slice(0, 80));
}

/** The comments a change leaves behind: each stood in the file before, and names an exported symbol that no code of it holds any more. */
export function staleComments(base: string, before: string, after: string): string[] {
  const out: string[] = [];
  const gone = exportsOf(before).filter((name) => !exportsOf(after).includes(name));
  const code = after.split("\n").filter((line) => !COMMENT_LINE.test(line)).join("\n");
  for (const name of gone.filter((one) => !wordOf(one).test(code)).slice(0, 3)) {
    const stood = new Set(commentsNaming(before, name));
    const left = commentsNaming(after, name).filter((line) => stood.has(line));
    if (left.length) out.push(`Rewrite the comment in ${base} that names "${name}": this edit removes it, and the comment "${left[0]}" now describes code that is gone`);
  }
  return out;
}

/** Findings for a write of one kind: each says the file, the name and the one change. */
export function findings(kind: FileKind, path: string, written: { added: string; before: string; after: string }): string[] {
  const out: string[] = [];
  const base = path.slice(path.lastIndexOf("/") + 1);
  const misnamed = FREE_NAMES.test(base) ? null : nameFault(kind, path, written.after);
  if (misnamed) out.push(`Rename ${base}: ${misnamed}`);
  if (!CODE.test(path)) return out;
  if (OWES_DOC_COMMENT.has(kind.id)) {
    const bare = undocumented(written.added, written.added === written.after).slice(0, 4);
    if (bare.length) out.push(`Add a one-line doc comment above ${bare.map((name) => `"${name}"`).join(", ")} in ${base}: the ${kind.id} kind owes one for each exported declaration`);
  }
  return [...out, ...staleComments(base, written.before, written.after)];
}

export function checkFileKind(payload: Payload): Verdict {
  // EVERY LOOP LINE THIS CHECK WRITES CARRIES ITS OWN `ms` (the book's telemetry rule), so `debug loop show` can say how long each check took.
  const startedAt = Date.now();
  const tool = payload.tool_name;
  if (tool !== "Write" && tool !== "Edit") return null;
  const path = payload.tool_input?.file_path ?? "";
  const cwd = payload.cwd ?? process.cwd();
  const root = eventWorkspace(cwd);
  const kind = kindOf(path, kindsIn(root));
  const noted = (event: string): void => {
    loopEvent(root, payload.session_id, workName(root && payload.session_id ? patchOf(root, payload.session_id).work?.anchors[0] : undefined), { step: "write", event: "note", kind: event, ms: Date.now() - startedAt });
  };
  if (!kind) {
    if (tool !== "Write") return null;
    // A NEW FILE IN THE WRONG PLACE: one note naming the right place. Said once for a path in a window, never a refusal.
    const wrong = wrongPlaceNote(path, cwd);
    if (wrong) {
      if (root && payload.session_id && alreadyTold(root, payload.session_id, `kind-place|${path}`, wrong)) return null;
      noted("wrong-place");
      return { note: wrong };
    }
    // A FOLDER NO ROW NAMES: said once for the folder in a window.
    const unknown = unknownNote(path, cwd);
    if (!unknown || (root && payload.session_id && alreadyTold(root, payload.session_id, `kind-unknown|${unknown.folder}`, "1"))) return null;
    noted("unknown-folder");
    return { note: unknown.note };
  }
  // A HAND EDIT OF A COMMAND-WRITTEN, A BUILT OR A NEVER-TOUCHED FILE IS REFUSED, naming the command, the source or the developer; the loop stream counts the last two.
  const refused = refusalOf(kind, path);
  if (refused) {
    if (kind.family !== "command-written") {
      const workKept = root && payload.session_id ? workName(patchOf(root, payload.session_id).work?.anchors[0]) : "";
      loopEvent(root, payload.session_id, workKept, { step: "write", event: "note", kind: kind.family === "built" ? "built-path" : "never-path", path: kind.id, outcome: "refused", ms: Date.now() - startedAt });
    }
    return { deny: refused };
  }
  // Told once for a window: the first write of a kind gets the card. A later write of it says nothing, unless a check found something.
  const first = !(root && payload.session_id && alreadyTold(root, payload.session_id, `kind|${kind.id}`, "card"));
  const lines: string[] = first ? [cardOf(kind)] : [];
  // A general row takes any name, so a new file named like another kind under it is still told where that kind goes.
  if (kind.general && tool === "Write") {
    const wrong = wrongPlaceNote(path, cwd);
    if (wrong && !(root && payload.session_id && alreadyTold(root, payload.session_id, `kind-place|${path}`, wrong))) { lines.push(`  - ${wrong}`); noted("wrong-place"); }
  }
  // A partner's row that cannot be read is said once in a window, so it is not silently dropped.
  const faults = root ? partnerRows(root, loadKinds()).faults : [];
  if (faults.length && !(root && payload.session_id && alreadyTold(root, payload.session_id, "kind-partner", faults.join("\n")))) lines.push(...faults.map((one) => `  - ${one}.`));
  // The work context's purpose, one line, on the first write of a kind: what this write is for, so the file is brought up to date for it.
  const work = root && payload.session_id ? patchOf(root, payload.session_id).work : undefined;
  if (first && work?.purpose) lines.push(`Purpose of this work: ${work.purpose.slice(0, 120)}${work.anchors[1] ? ` (rests on: "${work.anchors[1].slice(0, 80)}")` : ""}`);
  const workId = workName(work?.anchors[0]);
  if (first) loopEvent(root, payload.session_id, workId, { step: "write", event: "kind-card", kind: kind.id, ms: Date.now() - startedAt });
  const began = Date.now();
  const written = writing(payload);
  if (written && Date.now() - began < SOFT_MS) {
    const found = span({ group: "file-kind", action: "findings" }, () => findings(kind, path, written));
    if (Date.now() - began < SOFT_MS) {
      lines.push(...found.map((one) => `  - ${one}.`));
      // A NOTE THE NEXT WRITE OF THE FILE NO LONGER EARNS WAS FIXED (RULE.DEVEX.AGENT.214): counted once on the loop stream.
      if (root && payload.session_id) {
        if (found.length) alreadyTold(root, payload.session_id, `kind-noted|${path}`, "1");
        else if (takeTold(root, payload.session_id, `kind-noted|${path}`)) loopEvent(root, payload.session_id, workId, { step: "write", event: "fixed", kind: "note", path: kind.id });
      }
      for (const one of found) loopEvent(root, payload.session_id, workId, { step: "write", event: "note", kind: one.startsWith("Rename") ? "name" : one.startsWith("Add a one-line") ? "doc-comment" : "stale-comment", path: kind.id, ms: Date.now() - startedAt });
    }
  }
  if (!lines.length) return null;
  // THE SAME FINDING ABOUT THE SAME FILE IS SAID ONCE IN A WINDOW (RULE.DEVEX.AGENT.092), as a doc finding is.
  const heard = root && payload.session_id ? alreadyTold(root, payload.session_id, `kind-found|${path}`, lines.slice(first ? 1 : 0).join("\n")) : false;
  if (!first && heard) return null;
  if (!first) lines.unshift(`File kind ${kind.id}:`);
  return { note: lines.join("\n") };
}

if (runAlone("file-kind.ts")) {
  try { emit(checkFileKind(readPayload())); } catch { /* a check never takes the chain down */ }
  process.exit(0);
}
