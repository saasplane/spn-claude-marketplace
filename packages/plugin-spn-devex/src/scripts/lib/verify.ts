// RESTATES: spn-foundation docs/04-capabilities/01-devex/03-agent/01-agent/02-review-gates.md § Verify each commit
//           RULE.DEVEX.AGENT.261, every file a commit carries is verified before the commit, however it was written
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// The verify step: the files a change carries in, one result for each file and the faults the change brings out.
//
// IT KNOWS KINDS AND NO LANGUAGE. A file's kind comes from the file-kind index. The name, the comments and the page are read by the checks this
// plugin has at the write, each deciding by the path whether it reads the file; the rest is asked of the plugins installed beside this one.
// IT HOLDS NO CHECK OF ITS OWN. Each fault is found by a check that lives elsewhere, and this file says only which ran and what counts.
// A FILE NOBODY READ IS SAID TO BE UNREAD. The name and the secret search run on any file, so neither makes a file count as checked.
// A SOFT FINDING IS LEFT OUT: it is a hint to the writer while the page is written, and nothing a commit owes.
//
//   called by: commands/check.ts

import { basename, relative } from "node:path";
import { type ChangedFile, type CheckFinding, type Checker, still } from "../../../../plugin-support-lib/src/lib/checker.ts";
import { applies as readsComments, findings as commentFindings, publishes } from "../checks/comment-check.ts";
import { findingsFor as docFindings, refuses as docRefuses } from "../checks/doc-check.ts";
import { CODE, FREE_NAMES, staleComments } from "../checks/file-kind.ts";
import { type Change, readChange } from "./changed-files.ts";
import { type FileKind, kindOf, kindsIn, nameFault, neverReported } from "./file-kinds.ts";
import { loadChecker, type Neighbour, neighbours, pluginsOn } from "./neighbour-checkers.ts";
import { pageTemplateFindings, templatesFor } from "./page-template.ts";
import { eventWorkspace } from "./payload.ts";

/**
 * THE ONE SETTING. A check named here only notes, whatever it says itself, because the tree still holds its fault. Take a name out when a count
 * finds the tree clean of it, and the check refuses from the next release.
 */
export const ONLY_NOTES: ReadonlySet<string> = new Set(["published-name", "file-name"]);

/** When the step stops asking checks, in milliseconds: the files left are said to be unchecked. */
export const SOFT_MS = 6000;

export type Result = "ok" | "found" | "not checked by machine" | "unknown kind" | "not hand-written";
export type Row = { path: string; kind: string; result: Result; faults: CheckFinding[]; why?: string };
export type Report = { repository: string; rows: Row[]; left: number; failed: string[]; ms: number };

/** What a run may be given in place of what it finds: a case hands it its own checkers and clock. */
export type Given = { checkers?: Array<Neighbour & { load?: () => Promise<Checker> }>; softMs?: number };

const fault = (check: string, message: string, refuse: boolean, line: number | null = null): CheckFinding => ({ check, refuse, line, message });

/** The faults of a file's name: only a path that is new to the repository is judged. */
function nameFaults(kind: FileKind, file: ChangedFile, isNewPath: boolean): CheckFinding[] {
  const base = basename(file.path);
  const found = isNewPath && !FREE_NAMES.test(base) ? nameFault(kind, file.path, file.after) : null;
  return found ? [fault("file-name", `Rename ${base}: ${found}.`, true)] : [];
}

/** The faults of a file's comments: those of a comment the change touches, and a comment that names a symbol the change removes. */
function commentFaults(file: ChangedFile): CheckFinding[] | null {
  const stale = CODE.test(file.path) && file.before !== null ? staleComments(basename(file.path), file.before, file.after).map((one) => fault("stale-comment", `${one}.`, false)) : [];
  if (!readsComments(file.path)) return stale.length ? stale : null;
  const touched = (from: number, to: number): boolean => { for (let at = from; at <= to; at += 1) if (file.addedLines.has(at)) return true; return false; };
  return [...stale, ...commentFindings(file.after, publishes(file.path)).filter((one) => one.deny && touched(one.line, one.end)).map((one) => fault("comment", one.message.replace(/^Line \d+ — /, ""), true, one.line))];
}

/** The faults of a page: what its added words break, and what it lacks of its template that it did not lack before. */
function pageFaults(file: ChangedFile): CheckFinding[] | null {
  const isNew = file.before === null;
  const words = docFindings(file.path, file.added, !isNew, file.after);
  const templated = templatesFor(file.path).length > 0;
  if (words === null && !templated) return null;
  const hard = (words ?? []).filter(([severity]) => severity !== "SOFT");
  const old = hard.length && !isNew ? new Set((docFindings(file.path, file.before!, true) ?? []).map(([, message]) => still(message))) : new Set<string>();
  const found = hard.filter(([, message]) => !old.has(still(message))).map((one) => fault("page", one[1], docRefuses(one)));
  if (!templated) return found;
  const lacked = isNew ? new Set<string>() : new Set(pageTemplateFindings(file.path, file.before!).map(([, message]) => message));
  return [...found, ...pageTemplateFindings(file.path, file.after).filter(([, message]) => !lacked.has(message)).map(([, message]) => fault("page-template", message, false))];
}

/** Verifies a change. It throws only where git cannot read the change; a check that throws costs its own answer and is named in `failed`. */
export async function verify(dir: string, change: Change, given: Given = {}): Promise<Report> {
  const began = Date.now();
  const root = eventWorkspace(dir);
  const kinds = kindsIn(root);
  const read = readChange(dir, change, (path) => !neverReported(path));
  const on = pluginsOn(read.repository);
  const failed = new Set<string>();
  const checkers: Array<{ plugin: string; isOn: boolean; checker: Checker }> = [];
  for (const one of read.files.length ? given.checkers ?? neighbours() : []) {
    try { checkers.push({ plugin: one.plugin, isOn: on === null || on.has(one.plugin), checker: await ((one as { load?: () => Promise<Checker> }).load?.() ?? loadChecker(one)) }); }
    catch { failed.add(one.plugin); }
  }
  const rows: Row[] = read.unread.map((one) => {
    const kind = kindOf(one.path, kinds);
    return { path: one.path, kind: kind?.id ?? "—", result: kind && kind.family !== "hand-written" ? "not hand-written" : "not checked by machine", faults: [], why: one.why };
  });
  for (const carried of read.files) {
    const { isNewPath, ...rest } = carried;
    const kind = kindOf(rest.path, kinds);
    const file: ChangedFile = { ...rest, kind: kind?.id ?? null };
    const row: Row = { path: file.path, kind: file.kind ?? "—", result: "not checked by machine", faults: [] };
    rows.push(row);
    if (Date.now() - began > (given.softMs ?? SOFT_MS)) { row.why = "out of time"; continue; }
    let isRead = false;
    /** Asks one check: null is a check that does not read the file, and a throw costs this answer alone. */
    const ask = async (name: string, run: () => CheckFinding[] | null | Promise<CheckFinding[] | null>, counts = true): Promise<void> => {
      try {
        const found = await run();
        if (found === null) return;
        isRead ||= counts;
        row.faults.push(...found);
      } catch { failed.add(name); }
    };
    for (const one of checkers)
      if (one.checker.secrets) await ask(one.plugin, () => one.checker.secrets!(file).map((found) => ({ ...found, refuse: found.refuse && one.isOn })), false);
    if (kind?.family === "hand-written") {
      await ask("file-name", () => nameFaults(kind, file, isNewPath), false);
      await ask("comment", () => commentFaults(file));
      await ask("page", () => pageFaults(file));
      for (const one of checkers) if (one.isOn) await ask(one.plugin, () => one.checker.check(file));
    }
    for (const one of row.faults) if (ONLY_NOTES.has(one.check)) one.refuse = false;
    row.result = row.faults.length ? "found" : !kind ? "unknown kind" : kind.family !== "hand-written" ? "not hand-written" : isRead ? "ok" : "not checked by machine";
  }
  return { repository: read.repository, rows: rows.sort((a, b) => a.path.localeCompare(b.path)), left: read.left, failed: [...failed], ms: Date.now() - began };
}

/** Whether a fault of the report refuses the commit. */
export const refused = (report: Report): boolean => report.rows.some((row) => row.faults.some((one) => one.refuse));

/** The most of each list a hook prints; the command prints them whole. */
const BRIEF = 12;
const FAULT_CHARS = 420;

/** The report as text: a line for each file, then each fault, then one closing line. `brief` leaves out the files that owe nothing and cuts both lists. */
export function render(report: Report, brief = false): string {
  const short = (path: string): string => relative(report.repository, path);
  const shown = brief ? report.rows.filter((row) => !["ok", "not hand-written"].includes(row.result)) : report.rows;
  const cut = <T>(list: T[]): T[] => (brief ? list.slice(0, BRIEF) : list);
  const more = (list: unknown[], what: string): string[] => (brief && list.length > BRIEF ? [`  … and ${list.length - BRIEF} more ${what}: \`spn-devex check --staged\` or \`--files <path>…\` lists them all`] : []);
  const lines = cut(shown).map((row) => `  ${(row.result === "found" ? `found ${row.faults.length}` : row.result).padEnd(23)} ${row.kind.padEnd(18)} ${short(row.path)}${row.why ? ` (${row.why})` : ""}`);
  lines.push(...more(shown, "file(s)"));
  const faults = report.rows.flatMap((row) => row.faults.map((one) => ({ row, one }))).sort((a, b) => Number(b.one.refuse) - Number(a.one.refuse));
  for (const { row, one } of cut(faults)) {
    const text = one.message.length > FAULT_CHARS ? `${one.message.slice(0, FAULT_CHARS)}…` : one.message;
    lines.push(`  ${one.refuse ? "REFUSED" : "note"} · ${one.check} · ${short(row.path)}${one.line ? `:${one.line}` : ""}\n      ${text.split("\n").map((line) => line.trim()).join("\n      ")}`);
  }
  lines.push(...more(faults, "fault(s)"));
  const count = (result: Result): number => report.rows.filter((row) => row.result === result).length;
  const refusals = faults.filter(({ one }) => one.refuse).length;
  const parts = [`${count("ok")} ok`, `${count("found")} with a fault (${refusals} refused, ${faults.length - refusals} noted)`, `${count("not checked by machine")} not checked by machine`,
    ...(count("unknown kind") ? [`${count("unknown kind")} of an unknown kind`] : []), ...(count("not hand-written") ? [`${count("not hand-written")} not hand-written`] : []),
    ...(report.left ? [`${report.left} generated or asset file(s) left out`] : []), ...(report.failed.length ? [`DID NOT RUN: ${report.failed.join(", ")}`] : [])];
  lines.push(`verify · ${report.rows.length} file(s): ${parts.join(" · ")} · ${report.ms} ms`);
  return lines.join("\n");
}
