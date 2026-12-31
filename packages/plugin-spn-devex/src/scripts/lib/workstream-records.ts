// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § An order's `patch/` holds entries (RULE.DEVEX.WORKSPACE.326)
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// The records of a workstream of the `spn-workstreams` dataset, as Support's contracts hold them: the Workstream, its Overview, its Pages, their Deliverables, its
// Decisions, Changes, Releases and Measures, its Samples, Orders and Facts. A record is one file of its record type's folder, the type's code in lowercase with dashes
// (`WORKSTREAMS_PAGE` is `records/workstreams-page/<id>.json`), and its id is a digit string: a workstream's is its number, an Overview's is its workstream's, an
// order's is its workstream's and its number there (`55-O2`), and every other id is one past the highest its type holds on any branch. Every record is written through the dataset command, `spnutils data record add|update|append`, which checks it against its
// contract and writes nothing it refuses, a text member as `@<file>`; each write then appends a line of `by` and `at` to the record's `events.jsonl`
// (RULE.DEVEX.WORKSPACE.732), and there is no other way to change a record. The person is the GitHub handle (`person.ts`). The pure parts take and return values.

import { execFileSync } from "node:child_process";
import { appendFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";
import { ensureUnion } from "./order-records.ts";
import { topLineOnBranches, topOnBranches } from "./workstream-number.ts";

/** The dataset every workstream record belongs to: its code, as `spnutils data record` takes it. */
/** The code of the dataset a records folder stands in, `<repo>/data/datasets/<code>/records`. */
export const datasetCodeOf = (records: string): string => basename(dirname(records));

/** Each record type a workstream command writes or reads, and its code in the dataset (Support's `known-support.ts`). */
export const CODES = {
  workstream: "WORKSTREAMS_WORKSTREAM",
  overview: "WORKSTREAMS_OVERVIEW",
  page: "WORKSTREAMS_PAGE",
  deliverable: "WORKSTREAMS_DELIVERABLE",
  decision: "WORKSTREAMS_DECISION",
  change: "WORKSTREAMS_CHANGE",
  release: "WORKSTREAMS_RELEASE",
  measure: "WORKSTREAMS_MEASURE",
  sample: "WORKSTREAMS_SAMPLE",
  order: "WORKSTREAMS_ORDER",
  fact: "WORKSTREAMS_FACT",
  correction: "WORKSTREAMS_CORRECTION",
  usage: "WORKSTREAMS_USAGE",
} as const;
export type RecordType = keyof typeof CODES;

/** The members of each record type held as Markdown by reference (`<id>/<member>.md`), which the dataset command takes as `@<file>`. */
export const TEXT_MEMBERS: Partial<Record<RecordType, readonly string[]>> = { overview: ["body"], page: ["body"], release: ["note"], sample: ["body"], order: ["brief", "report"] };

/** The domains of a page, in their order (the contract's `SPDevExWorkstreamDomainType`); a CUSTOM page holds no deliverable. */
export const DOMAINS = ["PRODUCT", "SURFACE", "APPS", "INFRA", "ANALYTICS", "CUSTOM"] as const;
/** The kinds of a deliverable, from its page's domain's list (the contract's `SPDevExWorkstreamDeliverableKindType`); a Surface one is named by its layer. */
export const DELIVERABLE_KINDS: Record<string, readonly string[]> = {
  PRODUCT: ["PURPOSE", "DOMAIN", "CONSTRUCT", "JOURNEY", "GOALS"],
  SURFACE: ["LANGUAGE", "LAYOUT", "FLOW", "SCREEN", "PAGE", "CONTAINER", "WIDGET", "COMPONENT", "OVERLAY"],
  APPS: ["MODULE", "APP", "PACKAGE"],
  INFRA: ["NODE"],
  ANALYTICS: ["DASHBOARD", "REPORT", "SOURCE"],
  CUSTOM: [],
};
export const DECISION_KINDS = ["QUESTION", "SUGGESTION"] as const;
export const DECISION_STATUS = ["OPEN", "ANSWERED", "PARKED", "DROPPED"] as const;
export const CHANGE_IMPACTS = ["ADDITIVE", "BREAKING"] as const;
export const WORKSTREAM_STATUS = ["BACKLOG", "OPEN", "PAUSED", "CLOSED"] as const;

/** A record type's folder: its code in lowercase with dashes, as the dataset derives it (`WORKSTREAMS_PAGE` → `workstreams-page`). */
export const folderOf = (type: RecordType): string => CODES[type].toLowerCase().replace(/[^a-z0-9]+/g, "-");
export const recordFile = (records: string, type: RecordType, id: string): string => join(records, folderOf(type), `${id}.json`);

/** Whether an id is a digit string, as every id of the dataset is (`55`, never `055` or `55-search`). */
export const isDigitId = (id: unknown): id is string => typeof id === "string" && /^(0|[1-9]\d*)$/.test(id);

/** The next id of a record type: one past the highest digit id its folder holds, here or on any local or origin branch, as a digit string; `1` for an empty one. */
export function nextId(records: string, type: RecordType): string {
  let top = 0;
  try {
    for (const name of readdirSync(join(records, folderOf(type)))) {
      const made = /^(\d+)\.json$/.exec(name);
      if (made) top = Math.max(top, Number(made[1]));
    }
  } catch { /* none yet */ }
  return String(Math.max(top, topOnBranches(records, folderOf(type), /^(\d+)\.json$/)) + 1);
}

export function read<T = any>(records: string, type: RecordType, id: string): T | null {
  try { return JSON.parse(readFileSync(recordFile(records, type, id), "utf8")) as T; } catch { return null; }
}

/** Every record of a type, in id order (by number). */
export function all<T = any>(records: string, type: RecordType): T[] {
  let names: string[] = [];
  try { names = readdirSync(join(records, folderOf(type))).filter((name) => name.endsWith(".json") && name !== "files.jsonl"); } catch { return []; }
  names.sort((a, b) => (Number.parseInt(a, 10) || 0) - (Number.parseInt(b, 10) || 0) || a.localeCompare(b));
  return names.flatMap((name) => { try { return [JSON.parse(readFileSync(join(records, folderOf(type), name), "utf8")) as T]; } catch { return []; } });
}

/** The repository a records folder stands in: `<repo>/data/datasets/<code>/records`. The dataset command runs there, so it writes this checkout's `data/`. */
export const repositoryOf = (records: string): string => dirname(dirname(dirname(dirname(records))));

/**
 * The words of one dataset-command write, pure: `data record add <dataset> <CODE> --id <id> --set …` for a record its folder does not hold, else
 * `data record update <dataset> <CODE> <id> --set …`. A member is set as JSON (`title="Search"`, `order=2`, `deliverableIds=["3"]`), so a digit string stays a string;
 * a text member takes `@<file>` from `texts`, is cleared with `null` on an add that gives none, and is left as it stands on an update that gives none.
 */
export function writeWords(type: RecordType, record: object & { id?: string }, isNew: boolean, texts: Record<string, string> = {}, dataset = "spn-workstreams"): string[] {
  const id = String(record.id);
  const textMembers = TEXT_MEMBERS[type] ?? [];
  const sets: string[] = [];
  for (const [member, value] of Object.entries(record)) {
    if (member === "id" || textMembers.includes(member)) continue;
    sets.push(`${member}=${JSON.stringify(value ?? null)}`);
  }
  for (const member of textMembers) {
    if (texts[member] !== undefined) sets.push(`${member}=@${texts[member]}`);
    else if (isNew) sets.push(`${member}=null`);
  }
  const head = isNew ? ["data", "record", "add", dataset, CODES[type], "--id", id] : ["data", "record", "update", dataset, CODES[type], id];
  return [...head, ...sets.flatMap((one) => ["--set", one])];
}

/** Runs the dataset command in the checkout the records stand in; a refusal of it is the command's refusal, in its words, and nothing is written. */
function runDataset(records: string, words: string[], what: string): void {
  try {
    execFileSync("spnutils", words, { cwd: repositoryOf(records), encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], maxBuffer: 16 * 1024 * 1024, timeout: 120_000 });
  } catch (thrown) {
    const said = String((thrown as { stderr?: string }).stderr ?? "").trim() || String((thrown as { stdout?: string }).stdout ?? "").trim() || (thrown as Error).message;
    throw new UsageFault(`writes no ${what}: the dataset command refused it:\n${said}`);
  }
}

/** An order's id: its workstream's and its number there, `55-O2`. Every other record's is a digit string. */
const isRecordId = (type: RecordType, id: string): boolean => (type === "order" ? /^.+-O[1-9]\d*$/.test(id) : isDigitId(id));

/**
 * Writes a record through the dataset command (add when its folder holds no file of its id, else update), then appends the event line: who did what, when.
 * A refusal of the dataset command is the command's refusal, in its words, and nothing is written.
 */
export function save(records: string, type: RecordType, record: { id: string }, by: string, what: string, detail: Record<string, unknown> = {}, texts: Record<string, string> = {}): void {
  if (!isRecordId(type, record.id)) throw new UsageFault(`writes no ${CODES[type]}: \`${record.id}\` is no ${type === "order" ? "order id, `<workstream>-O<n>`" : "digit string, and every id of the dataset is one"}.`);
  const isNew = !existsSync(recordFile(records, type, record.id));
  runDataset(records, writeWords(type, record, isNew, texts, datasetCodeOf(records)), `${CODES[type]} ${record.id}`);
  const log = join(records, folderOf(type), record.id, "events.jsonl");
  mkdirSync(dirname(log), { recursive: true });
  appendFileSync(log, `${JSON.stringify({ at: new Date().toISOString(), by, what, ...detail })}\n`);
}

const text = (value: unknown): value is string => typeof value === "string" && value.trim() !== "";

/** The workstream record of an id, or null. */
export const workstreamOf = (records: string, workstream: string): any => read(records, "workstream", workstream);

/** A fault, or null: the dataset holds the workstream. An old-shape folder (`042-restructure`) is no record of it, and its own arc and row commands answer for it. */
export function datasetFault(records: string, workstream: string): string | null {
  if (workstreamOf(records, workstream) !== null) return null;
  return `finds no workstream \`${workstream}\` in the dataset.${/^\d+$/.test(workstream) && isDigitId(workstream) ? "" : " A workstream of the old shape is written by its arc, row and sheet commands."}`;
}

/** The workstream a record of the dataset belongs to: its own `workstreamId`, or its page's, or its deliverable's page's; null where the chain breaks. */
export function workstreamOwning(records: string, record: any): string | null {
  if (typeof record?.workstreamId === "string") return record.workstreamId;
  if (typeof record?.pageId === "string") return workstreamOwning(records, read(records, "page", record.pageId));
  if (typeof record?.deliverableId === "string") return workstreamOwning(records, read(records, "deliverable", record.deliverableId));
  return null;
}

/** A fault, or null: each id names a record of the type, and of this workstream, never another's. */
export function outsideFault(records: string, workstream: string, type: "decision" | "deliverable" | "change" | "release", ids: readonly string[]): string | null {
  for (const id of ids) {
    const one = read(records, type, id);
    if (one === null) return `finds no ${type} \`${id}\`.`;
    const owner = workstreamOwning(records, one);
    if (owner !== workstream) return `${type} ${id} is workstream ${owner ?? "none"}'s, not ${workstream}'s.`;
  }
  return null;
}

/** A fault, or null: the workstream record names `login` as its owner. */
export function ownerFault(records: string, workstream: string, login: string, what: string): string | null {
  const missing = datasetFault(records, workstream);
  if (missing) return missing;
  const one = workstreamOf(records, workstream);
  if (one.owner && one.owner !== login) return `${what} is the workstream owner's (${one.owner}); ${login} asks them.`;
  return null;
}

// ---------------------------------------------------------------------------- decisions

/** Who may decide: the decision's named decider, else the workstream owner; an answered or dropped decision is not decided again. */
export function deciderFault(decision: { decider: string | null; status: string; id: string }, ownerOfWorkstream: string | null, login: string): string | null {
  const who = decision.decider ?? ownerOfWorkstream;
  if (who !== null && who !== login) return `${decision.id} is ${who}'s to decide, not ${login}'s.`;
  if (decision.status === "ANSWERED" || decision.status === "DROPPED") return `${decisionName(decision)} is already ${decision.status}.`;
  return null;
}

/** The lenses that read a decision about a deliverable of each domain before it is answered (RULE.DEVEX.AGENT.242); on a marketing page MARKETING reads beside them. */
export const DOMAIN_LENSES: Record<string, readonly string[]> = {
  PRODUCT: ["PRODUCT", "VOICE"], SURFACE: ["UX", "UI", "VOICE"], APPS: ["ARCHITECT", "SERVER_DEV", "WEB_DEV"], INFRA: ["INFRA", "TRUST"], ANALYTICS: ["DATA", "PRODUCT"],
};
type LensFinding = { at: string; by: string; lens: string; words: string };
const findingsOf = (records: string, decision: string): string => join(records, folderOf("decision"), decision, "findings.jsonl");

/** Appends a lens's finding on a decision; the file is merged by union, as an event log is. */
export function addLensFinding(records: string, decision: string, finding: LensFinding): void {
  mkdirSync(dirname(findingsOf(records, decision)), { recursive: true });
  appendFileSync(findingsOf(records, decision), `${JSON.stringify(finding)}\n`);
}

/** The lenses whose finding a decision still owes: those of the domains its deliverables stand in, less the ones recorded. [] for a decision about no deliverable. */
export function lensesOwed(records: string, decision: string): string[] {
  const domains = (read<any>(records, "decision", decision)?.deliverableIds ?? []).map((id: string) => read<any>(records, "page", read<any>(records, "deliverable", id)?.pageId ?? "")?.domain);
  const owed = [...new Set(domains.flatMap((domain: string) => DOMAIN_LENSES[domain] ?? []))] as string[];
  let held: string[] = [];
  try { held = readFileSync(findingsOf(records, decision), "utf8").split("\n").filter(Boolean).map((line) => JSON.parse(line).lens); } catch { /* none yet */ }
  return owed.filter((lens) => !held.includes(lens));
}

/** `decision add --file` lines: `quote | binds` — the developer's quoted words, then what they bind (optional). Blank and `#` lines are skipped. */
export function parseTold(textOf: string): { words: string; binds: string | null }[] | { fault: string } {
  const out: { words: string; binds: string | null }[] = [];
  for (const [i, raw] of textOf.split("\n").entries()) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const [words, binds] = line.split("|").map((one) => one.trim());
    if (!text(words)) return { fault: `line ${i + 1}: needs \`quote | binds\`.` };
    out.push({ words, binds: text(binds) ? binds : null });
  }
  return out.length ? out : { fault: "the file holds no line." };
}

// ---------------------------------------------------------------------------- where a command writes

import { UsageFault } from "../../../../plugin-support-lib/src/lib/command.ts";
import { currentPerson } from "./person.ts";
import { workspaceOf } from "./workstream.ts";
import { recordsOf } from "./order-records.ts";
import { shareWhenDone } from "./record-share.ts";
import { standOnBranch } from "./record-branch.ts";

/** The dataset's records beside a workspace, or null; the checkout stands on the branch of the workstream the running command names, so a record is looked for where it is. */
export function recordsHere(root: string): string | null {
  const records = recordsOf(root);
  if (records !== null) standOnBranch(records, currentPerson(root) ?? "");
  return records;
}

/** The workspace, the dataset's records and the signed-in person (the GitHub handle) a writing command needs, or a usage fault saying which is missing; the checkout stands on the branch of the workstream the command names. */
export function writer(): { root: string; records: string; login: string } {
  const root = workspaceOf();
  if (!root) throw new UsageFault("runs inside a workspace.");
  const records = recordsOf(root);
  if (!records) throw new UsageFault("finds no `spn-workstreams` dataset in the devex repository beside the workspace.");
  const login = currentPerson(root);
  if (!login) throw new UsageFault("needs a person: sign the GitHub CLI in (`gh auth login`), or set `git config user.email`, and the workspace's `usage.recordPerson`.");
  standOnBranch(records, login);
  shareWhenDone(records, login);
  return { root, records, login };
}

/** The developer's local day, by the zone `.spndevex/state.json` names, else this machine's: the day every record of a workstream holds. */
export function today(at: Date = new Date()): string {
  const root = workspaceOf();
  let zone: string | undefined;
  try { zone = root ? (JSON.parse(readFileSync(join(root, ".spndevex", "state.json"), "utf8")) as { developer?: { timezone?: string } }).developer?.timezone : undefined; } catch { zone = undefined; }
  try { return new Intl.DateTimeFormat("en-CA", { ...(zone ? { timeZone: zone } : {}), year: "numeric", month: "2-digit", day: "2-digit" }).format(at); }
  catch { return at.toISOString().slice(0, 10); }
}
export const must = <T extends object>(result: T | { fault: string }): T => {
  if ("fault" in result) throw new UsageFault(result.fault);
  return result;
};
export const oneOf = (value: string | null, set: readonly string[], what: string): string => {
  const up = (value ?? "").toUpperCase();
  if (!set.includes(up)) throw new UsageFault(`${what} is one of ${set.join(", ")}.`);
  return up;
};
export const listFrom = (value: string | null): string[] => (value ?? "").split(",").map((one) => one.trim()).filter(Boolean);

/** THE ONE FORM A DECISION'S NUMBER IS SHOWN IN, `Q<n>` or `S<n>`: the letter is drawn from its kind and never stored. */
export const decisionName = (one: { id: string; kind?: string | null }): string => `${String(one.kind ?? "QUESTION")[0]}${one.id}`;
/** The shown number of a decision held only by its id, read from its record. */
export const nameOfDecision = (records: string, id: string): string => decisionName({ id, kind: read<any>(records, "decision", id)?.kind });
/** A decision as a person may type it, `Q<n>`, `S<n>` or the number alone, as the id its record holds. */
export const decisionId = (ref: string): string => ref.trim().replace(/^[QqSs](?=\d+$)/, "");
/** The ids of a comma-separated list of decisions, each in any of the forms. */
export const decisionIdsFrom = (value: string | null): string[] => listFrom(value).map(decisionId);

/** The Support release this plugin pins (the root `package.json`'s `@saasplane/support-ts`); the lead repins it after a Support release. A test holds the two equal. */
export const SUPPORT_PIN = "30.0.1";

/** Whether the pinned Support is at least `major.minor.patch`; a pre-release of a version holds that version's fields (the dev build of 30.0.1 is at 30.0.1) and counts as below the next one. */
export function supportAtLeast(major: number, minor: number, patch: number, pin: string = SUPPORT_PIN): boolean {
  const [core] = pin.split("-", 2);
  const [a = 0, b = 0, c = 0] = core.split(".").map(Number);
  if (a !== major) return a > major;
  if (b !== minor) return b > minor;
  return c >= patch;
}

/**
 * Lines of a LOG type, appended through the dataset command to the parts their partition names (a workstream's facts and corrections, a login's usage), each with the
 * next id of the type: one past the highest any part holds, here or on any branch, as a digit string. Returns the ids.
 */
export function appendLog(records: string, type: "fact" | "correction" | "usage", lines: readonly object[]): string[] {
  if (!lines.length) return [];
  const folder = join(records, folderOf(type));
  let top = topLineOnBranches(records, folderOf(type));
  try {
    for (const name of readdirSync(folder).filter((one) => one.endsWith(".jsonl") && one !== "files.jsonl"))
      for (const held of readFileSync(join(folder, name), "utf8").split("\n")) top = Math.max(top, Number(/"id": ?"(\d+)"/.exec(held)?.[1] ?? 0));
  } catch { /* none yet */ }
  const made = lines.map((line, at) => ({ id: String(top + at + 1), isActive: true, ...line }));
  const batch = mkdtempSync(join(tmpdir(), "spn-log-"));
  try {
    writeFileSync(join(batch, "lines.jsonl"), made.map((one) => `${JSON.stringify(one)}\n`).join(""));
    runDataset(records, ["data", "record", "append", datasetCodeOf(records), CODES[type], "--file", join(batch, "lines.jsonl")], CODES[type]);
  } finally { rmSync(batch, { recursive: true, force: true }); }
  ensureUnion(records);
  return made.map((one) => one.id);
}
