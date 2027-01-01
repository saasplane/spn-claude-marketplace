// RESTATES: spn-foundation docs/04-capabilities/01-devex/03-agent/01-agent/02-review-gates.md § Verify each commit
//           RULE.DEVEX.AGENT.261, every file a commit carries is verified before the commit, however it was written
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// The verify step: the files a change carries in, one result for each file and the faults the change brings out.
//
// IT KNOWS KINDS AND NO LANGUAGE. A file's kind comes from the file-kind index. The name, the page and the write refusals of this plugin are
// asked by path; what needs a language read, a comment or an export, is asked of the plugins installed beside this one.
// IT HOLDS NO CHECK OF ITS OWN. Each fault is found by a check that lives elsewhere, and this file says only which ran and what counts.
// NOTHING PASSES IN SILENCE. A file nobody read, one that could not be read, one the kinds leave out, one the time ran out on and one whose
// check broke are each said to be unchecked. The name, the comments and the secret search read a part of a file, so none of them alone
// makes a file count as checked.
// THE SECRET SEARCH COMES FIRST AND READS EVERY TEXT, so a run that is cut short has searched as much as it could.
// A SOFT FINDING IS LEFT OUT: it is a hint to the writer while the page is written, and nothing a commit owes.
//
//   called by: commands/check.ts

import { basename, relative } from "node:path";
import { type ChangedFile, type CheckFinding, type Checker, still } from "../../../../plugin-support-lib/src/lib/checker.ts";
import { type Finding, findingsFor as docFindings, refuses as docRefuses } from "../checks/doc-check.ts";
import { FREE_NAMES } from "../checks/file-kind.ts";
import { type Carried, type Change, readChange } from "./changed-files.ts";
import { type FileKind, kindOf, kindsIn, nameFault, skippedBy } from "./file-kinds.ts";
import { loadChecker, type Neighbour, neighbours, pluginsOn } from "./neighbour-checkers.ts";
import { pageTemplateFindings, templatesFor } from "./page-template.ts";
import { eventWorkspace } from "./payload.ts";
import { WRITE_CHECKS } from "./write-checks.ts";

/**
 * THE ONE SETTING. A check named here only notes, whatever it says itself, because the tree still holds its fault. Take a name out when a count
 * finds the tree clean of it, and the check refuses from the next release.
 */
export const ONLY_NOTES: ReadonlySet<string> = new Set(["published-name", "file-name", "no-history", "page-title"]);

export type Result = "ok" | "found" | "not checked by machine" | "unknown kind" | "not hand-written";
export type Row = { path: string; kind: string; result: Result; faults: CheckFinding[]; why?: string };
export type Report = {
  repository: string;
  rows: Row[];
  /** The files the kinds leave out, by the pattern that names them: each was searched for a secret alone. */
  left: Map<string, number>;
  /** The checks that broke, each with the first reason. */
  failed: Map<string, string>;
  /** How many files the time ran out on. */
  late: number;
  /** Whether a plugin that searches for secrets was found. */
  hasSecretSearch: boolean;
  ms: number;
};

/** What a run may be given: `withinMs`, when it stops asking checks (a run with none finishes), and a case's own checkers. */
export type Given = { checkers?: Array<Neighbour & { load?: () => Promise<Checker> }>; withinMs?: number };

const fault = (check: string, message: string, refuse: boolean, line: number | null = null): CheckFinding => ({ check, refuse, line, message });

/** The faults of a file's name against its kind's pattern: only a path that is new to the repository is judged. */
function nameFaults(kind: FileKind, file: ChangedFile): CheckFinding[] {
  const base = basename(file.path);
  const found = file.isNewPath && !FREE_NAMES.test(base) ? nameFault(kind, file.path) : null;
  return found ? [fault("file-name", `Rename ${base}: ${found}.`, true)] : [];
}

/** How often each message stands in a list, its numbers set aside. */
function countsOf(found: readonly Finding[] | null): Map<string, number> {
  const out = new Map<string, number>();
  for (const [, message] of found ?? []) out.set(still(message), (out.get(still(message)) ?? 0) + 1);
  return out;
}

/** The faults of a page: what its added words break, and what it lacks of its template that it did not lack before. */
function pageFaults(file: ChangedFile): CheckFinding[] | null {
  const isNew = file.before === null;
  const words = docFindings(file.path, file.added, !isNew, file.after);
  const templated = templatesFor(file.path).length > 0;
  if (words === null && !templated) return null;
  let hard = (words ?? []).filter(([severity]) => severity !== "SOFT");
  if (hard.length && !isNew) {
    // A FAULT OF THE ADDED WORDS STANDS. One of the page's shape is read from the whole page on both sides, and only as many count as it gained.
    const [now, was] = [countsOf(docFindings(file.path, "", true, file.after)), countsOf(docFindings(file.path, "", true, file.before!))];
    const left = new Map([...now].map(([key, count]) => [key, count - (was.get(key) ?? 0)]));
    hard = hard.filter(([, message]) => { const key = still(message); if (!now.has(key)) return true; left.set(key, left.get(key)! - 1); return left.get(key)! >= 0; });
  }
  const found = hard.map((one) => fault("page", one[1], docRefuses(one)));
  if (!templated) return found;
  const lacked = isNew ? new Set<string>() : new Set(pageTemplateFindings(file.path, file.before!).map(([, message]) => message));
  return [...found, ...pageTemplateFindings(file.path, file.after).filter(([, message]) => !lacked.has(message)).map(([, message]) => fault("page-template", message, false))];
}

/** Verifies a change. It throws only where git cannot read the change; a check that throws costs its own answer and is named in `failed`. */
export async function verify(dir: string, change: Change, given: Given = {}): Promise<Report> {
  const began = Date.now();
  const isLate = (): boolean => given.withinMs !== undefined && Date.now() - began > given.withinMs;
  const root = eventWorkspace(dir);
  const kinds = kindsIn(root);
  const read = readChange(dir, change);
  const on = pluginsOn(read.repository);
  const failed = new Map<string, string>();
  const broke = (name: string, error: unknown): void => { if (!failed.has(name)) failed.set(name, String((error as Error)?.message ?? error).split("\n")[0].slice(0, 160)); };
  const checkers: Array<{ plugin: string; isOn: boolean; checker: Checker }> = [];
  for (const one of read.files.length ? given.checkers ?? neighbours() : []) {
    try { checkers.push({ plugin: one.plugin, isOn: on === null || on.has(one.plugin), checker: await ((one as { load?: () => Promise<Checker> }).load?.() ?? loadChecker(one)) }); }
    catch (error) { broke(one.plugin, error); }
  }
  const searches = checkers.filter((one) => one.checker.secrets);
  const left = new Map<string, number>();
  const rows: Row[] = [];
  for (const one of read.unread) rows.push({ path: one.path, kind: kindOf(one.path, kinds)?.id ?? "—", result: "not checked by machine", faults: [], why: one.why });

  // THE SECRET SEARCH, over every text the change carries.
  const open: Array<{ carried: Carried; secrets: CheckFinding[]; why?: string }> = [];
  for (const carried of read.files) {
    const one: (typeof open)[number] = { carried, secrets: [] };
    open.push(one);
    if (isLate()) { one.why = "out of time"; continue; }
    for (const { plugin, isOn, checker } of searches) {
      try { one.secrets.push(...checker.secrets!({ ...carried, kind: null, isNamedByExport: false }).map((found) => ({ ...found, refuse: found.refuse && isOn }))); }
      catch (error) { broke(plugin, error); one.why = `did not run: ${plugin}`; }
    }
  }

  let late = 0;
  for (const { carried, secrets, why } of open) {
    const kind = kindOf(carried.path, kinds);
    const glob = skippedBy(carried.path);
    const file: ChangedFile = { ...carried, kind: kind?.id ?? null, isNamedByExport: kind?.named ?? false };
    if (glob && !why) {
      for (const one of WRITE_CHECKS) if (one.asksPlace && one.applies(file.path)) { try { secrets.push(...one.run(file)); } catch (error) { broke(one.name, error); } }
      if (!secrets.length) { left.set(glob, (left.get(glob) ?? 0) + 1); continue; }
    }
    const row: Row = { path: file.path, kind: file.kind ?? "—", result: "not checked by machine", faults: secrets, why };
    rows.push(row);
    const isJudged = !glob && (!kind || kind.family === "hand-written");
    if (why === "out of time" || (isJudged && isLate())) { late += 1; row.why = "out of time"; if (row.faults.length) row.result = "found"; continue; }
    let isRead = false;
    const broken = new Set<string>();
    /** Asks one check: null is a check that does not read the file, and a throw costs this answer alone. */
    const ask = async (name: string, run: () => CheckFinding[] | null | Promise<CheckFinding[] | null>, counts = true): Promise<void> => {
      try {
        const found = await run();
        if (found === null) return;
        isRead ||= counts;
        row.faults.push(...found);
      } catch (error) { broke(name, error); broken.add(name); }
    };
    if (isJudged) {
      if (kind) await ask("file-name", () => nameFaults(kind, file), false);
      await ask("page", () => pageFaults(file));
      for (const one of WRITE_CHECKS) if (one.applies(file.path)) await ask(one.name, () => one.run(file), false);
      for (const one of checkers) {
        if (one.checker.everywhere) await ask(one.plugin, () => one.checker.everywhere!(file), false);
        if (one.isOn) await ask(one.plugin, () => one.checker.check(file));
      }
    }
    for (const one of row.faults) if (ONLY_NOTES.has(one.check)) one.refuse = false;
    if (broken.size) row.why = `did not run: ${[...broken].join(", ")}`;
    else if (glob) row.why = "left out by the kinds";
    row.result = row.faults.length ? "found" : row.why ? "not checked by machine" : !kind ? "unknown kind" : kind.family !== "hand-written" ? "not hand-written" : isRead ? "ok" : "not checked by machine";
  }
  return { repository: read.repository, rows: rows.sort((a, b) => a.path.localeCompare(b.path)), left, failed, late, hasSecretSearch: !read.files.length || searches.length > 0, ms: Date.now() - began };
}

/** Whether a fault of the report refuses the commit. */
export const refused = (report: Report): boolean => report.rows.some((row) => row.faults.some((one) => one.refuse));

/** Whether every check the change owes ran to its end. */
export const isWhole = (report: Report): boolean => !report.failed.size && !report.late && report.hasSecretSearch;

/** The most of each list a hook prints; the command prints them whole. */
const BRIEF = 12;
const FAULT_CHARS = 420;

/** The report as text: a line for each file, then each fault, then one closing line. `brief` counts the files with nothing found by result and kind, and cuts the lists. */
export function render(report: Report, brief = false): string {
  const short = (path: string): string => relative(report.repository, path);
  const cut = <T>(list: T[]): T[] => (brief ? list.slice(0, BRIEF) : list);
  const more = (list: unknown[], what: string): string[] => (brief && list.length > BRIEF ? [`  … and ${list.length - BRIEF} more ${what}: \`spn-devex check --staged\` or \`--files <path>…\` lists them all`] : []);
  const line = (result: string, kind: string, what: string): string => `  ${result.padEnd(23)} ${kind.padEnd(18)} ${what}`;
  const files: string[] = [];
  const grouped = new Map<string, Row[]>();
  for (const row of report.rows) {
    if (!brief || row.faults.length) { files.push(line(row.result === "found" ? `found ${row.faults.length}` : row.result, row.kind, `${short(row.path)}${row.why ? ` (${row.why})` : ""}`)); continue; }
    if (["ok", "not hand-written"].includes(row.result)) continue;
    const key = `${row.result}|${row.kind}|${row.why ?? ""}`;
    grouped.set(key, [...(grouped.get(key) ?? []), row]);
  }
  for (const rows of grouped.values())
    files.push(line(rows[0].result, rows[0].kind, `${rows.length === 1 ? short(rows[0].path) : `${rows.length} files, ${short(rows[0].path)} first`}${rows[0].why ? ` (${rows[0].why})` : ""}`));
  if (!brief) for (const [glob, count] of report.left) files.push(line("left out", "—", `${glob}: ${count} file(s), searched for a secret alone`));
  const lines = [...cut(files), ...more(files, "line(s)")];
  const faults = report.rows.flatMap((row) => row.faults.map((one) => ({ row, one }))).sort((a, b) => Number(b.one.refuse) - Number(a.one.refuse));
  for (const { row, one } of cut(faults)) {
    const text = one.message.length > FAULT_CHARS ? `${one.message.slice(0, FAULT_CHARS)}…` : one.message;
    lines.push(`  ${one.refuse ? "REFUSED" : "note"} · ${one.check} · ${short(row.path)}${one.line ? `:${one.line}` : ""}\n      ${text.split("\n").map((part) => part.trim()).join("\n      ")}`);
  }
  lines.push(...more(faults, "fault(s)"));
  for (const [name, why] of report.failed) lines.push(`  DID NOT RUN · ${name}: ${why}`);
  const count = (result: Result): number => report.rows.filter((row) => row.result === result).length;
  const refusals = faults.filter(({ one }) => one.refuse).length;
  const skipped = [...report.left.values()].reduce((sum, one) => sum + one, 0);
  const parts = [`${count("ok")} ok`, `${count("found")} with a fault (${refusals} refused, ${faults.length - refusals} noted)`, `${count("not checked by machine")} not checked by machine`,
    ...(count("unknown kind") ? [`${count("unknown kind")} of an unknown kind`] : []), ...(count("not hand-written") ? [`${count("not hand-written")} not hand-written`] : []),
    ...(skipped ? [`${skipped} left out, searched for a secret alone`] : []), ...(report.late ? [`${report.late} OUT OF TIME`] : []),
    ...(report.failed.size ? [`DID NOT RUN: ${[...report.failed.keys()].join(", ")}`] : []), ...(report.hasSecretSearch ? [] : ["NO SECRET SEARCH: no installed plugin brings one"])];
  lines.push(`verify · ${report.rows.length + skipped} file(s): ${parts.join(" · ")} · ${report.ms} ms`);
  return lines.join("\n");
}
