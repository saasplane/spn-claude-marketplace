// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § An arc is cut by what is reviewed and released together, and named for its domain · § The formats · § An arc's status is one of six, stored or worked out · § Questions are records, and every card is one rendered · § A suggestion is recorded the moment it is raised · § Ideation is kept as it happens
//           RULE.DEVEX.WORKSPACE.491 and .492, a proposal starts from the construct that exists, and its views are fresh and on record; RULE.DEVEX.AGENT.168
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// The one schema for every file a script owns in a workstream. `workstream state check` runs it, and
// every `workstream` write runs it first, so a file that fails it is never written.
//
// A FIELD IS ADDED AND NEVER REPURPOSED, so a field this schema does not know is left alone.

import { STORED_STATUSES } from "../checks/arc-status.ts";
import { arcFromWire } from "./workstream-wire.ts";
import { TELEMETRY_VALUES } from "../../../../plugin-support-lib/src/lib/telemetry-values.ts";

/** The version this plugin reads and writes. Migration 006 brings a version 1 file to 2. */
export const SCHEMA_VERSION = 2;

/** A row's state. A row with rows under it takes its state from them and never has one written. */
export const ROW_STATES = ["waiting", "ready", "running", "stopped", "replaced", "landed", "carried", "deferred"] as const;
export type RowState = (typeof ROW_STATES)[number];
/** The row states that say what became of a row: landed, replaced by later steps, carried or deferred. */
export const DONE_STATES: ReadonlySet<string> = new Set(["landed", "replaced", "carried", "deferred"]);
/**
 * What kind of build step a row is: a small correction, a change, or a wait on a card. Reading and drafting are
 * planning jobs and are never recorded, so every row is a build step (RULE.DEVEX.WORKSPACE.278).
 */
export const ROW_KINDS = ["fix", "change", "question"] as const;
/** The kinds of work, the contract's `SPDevExWorkstreamWorkType` as the copy holds it (§ A step row says where, what work, and how). */
export const WORK = Object.values(TELEMETRY_VALUES.SPDevExWorkstreamWorkType) as readonly string[];
export type Work = string;
/** The stored statuses that carry a reason. */
export const REASONED: ReadonlySet<string> = new Set(["CARRIED", "DROPPED"]);
export const SUGGESTION_STATES = ["raised", "shaped", "decided", "parked", "dropped"] as const;
export const QUESTION_STATES = ["open", "answered", "dropped"] as const;
/** The outcomes a child's report may carry. */
export const OUTCOMES = ["landed", "stopped", "needs-you"] as const;

/** An arc's address: `N007` with an optional letter for a build arc, and `ideate` and `follow-ups` for the two role arcs every workstream has (Q33). */
export const ARC_ID = /^(?:N\d+[a-z]?|ideate|follow-ups)$/;
/** The longest an arc's subject may be (RULE.DEVEX.WORKSPACE.265). */
export const SUBJECT_MAX = 24;
/** An arc's subject: one to three words in kebab-case, lower case letters and digits. */
const SUBJECT_FORM = /^[a-z0-9]+(?:-[a-z0-9]+){0,2}$/;

/**
 * What is wrong with an arc's subject, as the words a refusal or a finding ends with, or null where it
 * is short: one to three words of at most 24 characters, in kebab-case (RULE.DEVEX.WORKSPACE.265).
 */
export function subjectFault(subject: string): string | null {
  if (!SUBJECT_FORM.test(subject)) {
    const words = subject.split(/[-\s]+/).filter(Boolean).length;
    return words > 3 ? `is ${words} words, and a subject is one to three` : "is not one to three words in kebab-case, such as `layout-model`";
  }
  if (subject.length > SUBJECT_MAX) return `is ${subject.length} characters, and a subject is at most ${SUBJECT_MAX}`;
  return null;
}
/** A row's id: a number, an optional letter, and optional dotted parts — `57`, `57b`, `3e.1`. */
export const ROW_ID = /^\d+[a-z]?(?:\.\d+[a-z]?)*$/i;
export const FACT_ID = /^f\d+$/;
/** The version of `sheet.json` this plugin reads and writes. */
export const SHEET_SCHEMA_VERSION = 1;
/** A change-sheet entry's id, `E3`. */
export const ENTRY_ID = /^E\d+$/;
/** What an entry does to its file. */
export const ENTRY_OPS = ["create", "edit", "drop", "rename"] as const;
/** The tiers an entry's tests are named at. */
export const TIERS = ["unit", "component", "contract", "integration", "journey"] as const;
/** A STORED id stays lowercase (`s3`, `q28`); a person reads and types the capital (RULE.DEVEX.WORKSPACE.486). */
export const SUGGESTION_ID = /^s\d+$/;
export const QUESTION_ID = /^q\d+$/;
/** A card's stored id as a person reads it: `q28` is Q28 and `s3` is S3. Anything else is left as it is. */
export const cardName = (id: string): string => id.replace(/^([qs])(\d+)$/, (_, kind: string, number: string) => `${kind.toUpperCase()}${number}`);
/** A card's id as typed, in either case, as it is stored: `Q28` and `q28` both read `q28`; a leading `<workstream>/` is kept. */
export const cardId = (typed: string): string => typed.replace(/(^|\/)([QSqs])(\d+)$/, (_, lead: string, kind: string, number: string) => `${lead}${kind.toLowerCase()}${number}`);
/** A build arc's address, the only kind of arc a row's `provedBy` names: `N007`, with an optional letter. */
export const BUILD_ARC_ID = /^N\d+[a-z]?$/;
/** What a row may wait on: a row of its arc, a card, or an arc or a row of another arc (`N011`, `N011/3`). */
export const BLOCKER = /^(?:\d+[a-z]?(?:\.\d+[a-z]?)*|q\d+|N\d+[a-z]?(?:\/\d+[a-z]?(?:\.\d+[a-z]?)*)?)$/i;

export type Cost = { tokens: number; minutes: number };
export type ArcRow = {
  id: string; parent: string; title: string; kind: string;
  repo?: string | null; work?: string | null; mechanism?: string | null; acceptance?: string | null; model?: string | null;
  blockedBy?: string[]; touches?: string[]; decisions?: string[]; facts?: string[]; entries?: string[];
  state?: RowState | null; proof?: string | null; cost?: Cost | null; commits?: Record<string, string[]> | null; order?: string | null;
  /** What a `waiting` row waits on outside the window, in plain words: a release, a sign-in, another window's hold. */
  waitingOn?: string | null;
  /** The later build arc of the workstream whose proof run lands a CODE or PROOF row (RULE.DEVEX.WORKSPACE.328); absent, the row is proved at its own go. */
  provedBy?: string | null;
  [field: string]: unknown;
};
/** What an arc is for (RULE.DEVEX.WORKSPACE.494): a `build` arc has steps; an `ideate` arc holds the read, the fresh views and the one preview, and proposes the build arcs. */
export const ARC_KINDS = ["build", "ideate"] as const;
export type ArcData = {
  schemaVersion: number; arc: string; subject: string; title: string; goal?: string | null; status: string; reason: string | null;
  /** An arc's kind is its address: `N<nnn>` a build arc, `ideate` the ideate arc, `follow-ups` the follow-up arc; no writer stores `kind`, and a header that carries one is read as written. */
  kind?: string;
  /** The build arcs an ideate arc proposes. Its status is worked out from them (`arcStatus`). */
  proposes?: string[];
  wait?: string | null; reviewFixes?: boolean;
  carries?: string[]; decides?: string | null; repos?: string[]; cycle?: string | null; follows?: string | null; model?: string | null;
  preview: string; rows: ArcRow[];
  [field: string]: unknown;
};
export type LogLine = { at: string; kind: string; row?: string | null; note?: string | null; [field: string]: unknown };
export type Fact = { v?: number; id: string; fact: string; source: string; commit: string; readAt: string; usedBy: string[]; [field: string]: unknown };
export type Suggestion = {
  v?: number; id: string; title: string; state: string; preview: string | null; words: string | null;
  about?: About; settled?: Settled; [field: string]: unknown;
};
/** What a choice is about (§ Questions are records): code, a flow, or anything else. A record that names none reads as `OTHER`. */
export const ABOUT = ["CODE", "FLOW", "OTHER"] as const;
export type About = (typeof ABOUT)[number];
/** What the answer to a choice changes, the third answer of `settled`. */
export const CHANGES = ["PRODUCT", "BOUNDARY", "PROMISE", "TRADE_OFF"] as const;
/** The three answers held before a card or a suggestion is raised: what the lookup found, why the premise stands, and what the answer changes. */
export type Settled = { answered: string; premise: string; changes: (typeof CHANGES)[number] };
/** A card's preview: the Today block where real code exists and an option changes it, and why the options are shown as they are. */
export type CardPreview = { today?: string | null; reason: string };
/** `made` and `words` are written on a card raised after RULE.DEVEX.WORKSPACE.492; a FRESH view's `words` is a file under the arc's `notes/N<nnn>/work/`. */
export type View = { lens: string; text: string; made?: string; words?: string };
export type Option = { key: string; does: string; costs: string; leaveIt?: boolean; code?: string };
/** The fields a card carries from RULE.DEVEX.WORKSPACE.491: all optional on read, all required when a card is raised or added (`raisedCardFaults`). */
export type Card = {
  why: string; what: string; viewsLead: string; views: View[]; options: Option[]; recommended: { key: string; reason: string; scope?: string };
  nearest?: string; signs?: string[]; others?: string; noLeaveIt?: string;
  about?: About; preview?: CardPreview; settled?: Settled;
};
/** The signs of complexity a card may declare (RULE.DEVEX.WORKSPACE.491), and how a view was made (RULE.DEVEX.WORKSPACE.492). */
export const SIGNS = ["CROSSES_REPO", "CHANGES_PARTNER_SURFACE", "SETS_PATTERN"] as const;
export const VIEW_MADE = ["FRESH", "SPOKEN"] as const;
export const SCOPES = ["CORE", "PERIPHERY"] as const;
/** `entries` is what the card is cited in, and `[]` records that the answer changes no repository file. */
export type Answer = { key?: string | null; words: string; at: string; entries?: string[]; landedIn?: string };
/** `raisedBy` is the session id of the window that raised the card; a card raised before it was recorded has none. */
export type Question = { v?: number; id: string; arc: string; title: string; state: string; raised: string; raisedBy?: string; shownIn: string[]; card: Card; answer: Answer | null; [field: string]: unknown };

/** A saved review's finding, answered by a sheet entry, a card or a drop with a reason (`finding decide`). */
export const FINDING_STATES = ["open", "carried", "decided", "dropped"] as const;
export const FINDING_ID = /^F\d+$/;
export type Finding = {
  v?: number; id: string; view: string; number: number; text: string; state: (typeof FINDING_STATES)[number];
  carried?: string[]; decided?: string | null; reason?: string | null; [field: string]: unknown;
};
/** What answered a correction: the book, the code, a saved review, or nothing (which does not count). */
export const ANSWERED_BY = ["book", "code", "review", "none"] as const;
/** What settled an engineering call the agent decided. */
export const BECAUSE = ["rule", "book", "code", "purpose"] as const;
/** The log kinds the work-loading arc adds: a correction the developer made, and a call the agent decided. */
export const CORRECTION_KIND = "correction";
export const DECIDED_KIND = "decided";

// ---------------------------------------------------------------------------- the field rules

type Rule =
  | { kind: "string"; required: boolean; pattern?: RegExp }
  | { kind: "text"; required: boolean }                         // a string or null
  | { kind: "enum"; required: boolean; values: readonly string[]; nullable?: boolean }
  | { kind: "strings"; required: boolean; pattern?: RegExp }
  | { kind: "number"; required: boolean; nullable?: boolean }
  | { kind: "boolean"; required: boolean };

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Each fault one field has against its rule, named by `where`. */
function fieldFaults(where: string, record: Record<string, unknown>, fields: Record<string, Rule>): string[] {
  const out: string[] = [];
  for (const [name, rule] of Object.entries(fields)) {
    const value = record[name];
    const absent = value === undefined;
    if (absent) { if (rule.required) out.push(`${where} has no \`${name}\``); continue; }
    switch (rule.kind) {
      case "string":
        if (typeof value !== "string" || !value.trim()) out.push(`${where}'s \`${name}\` is not a text`);
        else if (rule.pattern && !rule.pattern.test(value)) out.push(`${where}'s \`${name}\` \`${value}\` is not of the form ${rule.pattern}`);
        break;
      case "text":
        if (value !== null && typeof value !== "string") out.push(`${where}'s \`${name}\` is neither a text nor null`);
        break;
      case "enum":
        if (value === null && rule.nullable) break;
        if (typeof value !== "string" || !rule.values.includes(value))
          out.push(`${where}'s \`${name}\` is \`${String(value)}\`, and it is one of ${rule.values.join(" · ")}`);
        break;
      case "strings":
        if (!Array.isArray(value) || value.some((item) => typeof item !== "string")) out.push(`${where}'s \`${name}\` is not a list of texts`);
        else if (rule.pattern) for (const item of value) if (!rule.pattern.test(item)) out.push(`${where}'s \`${name}\` holds \`${item}\`, which is not of the form ${rule.pattern}`);
        break;
      case "number":
        if (value === null && rule.nullable) break;
        if (typeof value !== "number" || !Number.isFinite(value)) out.push(`${where}'s \`${name}\` is not a number`);
        break;
      case "boolean":
        if (typeof value !== "boolean") out.push(`${where}'s \`${name}\` is neither true nor false`);
        break;
    }
  }
  return out;
}

const ARC_FIELDS: Record<string, Rule> = {
  arc: { kind: "string", required: true, pattern: ARC_ID },
  subject: { kind: "string", required: true },
  title: { kind: "string", required: true },
  goal: { kind: "text", required: false },
  status: { kind: "enum", required: true, values: STORED_STATUSES },
  reason: { kind: "text", required: true },
  wait: { kind: "text", required: false },
  reviewFixes: { kind: "boolean", required: false },
  decides: { kind: "text", required: false },
  repos: { kind: "strings", required: false },
  cycle: { kind: "text", required: false },
  follows: { kind: "text", required: false },
  carries: { kind: "strings", required: false, pattern: SUGGESTION_ID },
  model: { kind: "text", required: false },
  preview: { kind: "string", required: true },
  kind: { kind: "enum", required: false, values: ARC_KINDS },
  proposes: { kind: "strings", required: false, pattern: ARC_ID },
};

const ROW_FIELDS: Record<string, Rule> = {
  id: { kind: "string", required: true, pattern: ROW_ID },
  parent: { kind: "string", required: true },
  title: { kind: "string", required: true },
  kind: { kind: "enum", required: true, values: ROW_KINDS },
  repo: { kind: "text", required: false },
  work: { kind: "enum", required: false, values: WORK, nullable: true },
  mechanism: { kind: "text", required: false },
  acceptance: { kind: "text", required: false },
  model: { kind: "text", required: false },
  blockedBy: { kind: "strings", required: false, pattern: BLOCKER },
  touches: { kind: "strings", required: false, pattern: /^[^:\s]+:\S/ },
  decisions: { kind: "strings", required: false },
  facts: { kind: "strings", required: false, pattern: FACT_ID },
  entries: { kind: "strings", required: false, pattern: ENTRY_ID },
  state: { kind: "enum", required: false, values: ROW_STATES, nullable: true },
  proof: { kind: "text", required: false },
  order: { kind: "text", required: false },
  waitingOn: { kind: "text", required: false },
  provedBy: { kind: "text", required: false },
};

/** The row ids that have rows under them. */
export function parentIds(rows: readonly ArcRow[]): Set<string> {
  return new Set(rows.map((row) => row.parent).filter((parent): parent is string => typeof parent === "string"));
}

/**
 * Why a `schemaVersion` this plugin does not read is refused, naming what to do: a newer file asks for a newer
 * plugin, and an older one for the migration that brings it to this version.
 */
export function versionFault(version: unknown, where = "state.json"): string {
  if (typeof version === "number" && version > SCHEMA_VERSION)
    return `${where}'s \`schemaVersion\` is ${version}, and this spn-devex reads ${SCHEMA_VERSION}: update the plugin, and it reads the file`;
  return `${where}'s \`schemaVersion\` is \`${String(version)}\`, and this spn-devex reads ${SCHEMA_VERSION}: \`spn-devex plugin migration write 006\` brings it to ${SCHEMA_VERSION}`;
}

/** The version a card, suggestion, log or fact line is written at. A line with no `v` is version 1, so old lines are never rewritten. */
export const RECORD_VERSION = 1;
/** The files whose lines carry `v`. */
export const VERSIONED_RECORDS: readonly string[] = ["questions.jsonl", "suggestions.jsonl", "log.jsonl", "facts.jsonl"];
/** A new line of a versioned file: `v` first, then the record. */
export const versioned = <T extends object>(record: T): { v: number } & T => ({ v: RECORD_VERSION, ...record });
/**
 * The fault of a line written at a version this plugin does not read, naming what to do, or null where it reads. A line without
 * `v` is version 1.
 */
export function recordVersionFault(line: unknown, where: string): string | null {
  const v = isObject(line) ? line.v : undefined;
  if (v === undefined || (typeof v === "number" && v <= RECORD_VERSION)) return null;
  return `${where} holds a line of version ${String(v)}, and this spn-devex reads ${RECORD_VERSION}: update the plugin, because the release that writes version ${String(v)} carries the migration that reads it`;
}

/** Every fault of an arc's `state.json`, read as JSON already. Empty where it holds to the schema. */
export function arcFaults(given: unknown, where = "state.json"): string[] {
  // EITHER FORM IS HELD TO THE SAME SCHEMA: a file written in the contract's form is read back to the shape the scripts work on first.
  const data = arcFromWire(given);
  if (!isObject(data)) return [`${where} is not a JSON object`];
  const out: string[] = [];
  if (data.schemaVersion !== SCHEMA_VERSION) out.push(versionFault(data.schemaVersion, where));
  out.push(...fieldFaults(where, data, ARC_FIELDS));
  if (typeof data.status === "string" && REASONED.has(data.status) && !(typeof data.reason === "string" && data.reason.trim()))
    out.push(`${where} is ${data.status} and carries no \`reason\``);
  if (!Array.isArray(data.rows)) { out.push(`${where}'s \`rows\` is not a list`); return out; }
  const rows = data.rows as unknown[];
  const ids = new Set<string>();
  for (const [at, row] of rows.entries()) {
    if (!isObject(row)) { out.push(`${where}'s row ${at + 1} is not an object`); continue; }
    const label = `row ${typeof row.id === "string" ? row.id : at + 1}`;
    out.push(...fieldFaults(label, row, ROW_FIELDS));
    if (typeof row.id === "string") {
      if (ids.has(row.id)) out.push(`${label} is written twice`);
      ids.add(row.id);
    }
    if (row.cost !== undefined && row.cost !== null &&
        !(isObject(row.cost) && typeof row.cost.tokens === "number" && typeof row.cost.minutes === "number"))
      out.push(`${label}'s \`cost\` is not { tokens, minutes }`);
    if (row.commits !== undefined && row.commits !== null &&
        !(isObject(row.commits) && Object.values(row.commits).every((list) => Array.isArray(list) && list.every((sha) => typeof sha === "string"))))
      out.push(`${label}'s \`commits\` is not { repository: [commit, …] }`);
  }
  const typed = rows.filter(isObject) as ArcRow[];
  const parents = parentIds(typed);
  for (const row of typed) {
    if (typeof row.parent === "string" && row.parent !== data.arc && !ids.has(row.parent))
      out.push(`row ${row.id}'s \`parent\` \`${row.parent}\` is neither the arc nor one of its rows`);
    if (parents.has(row.id) && row.state !== undefined && row.state !== null)
      out.push(`row ${row.id} has rows under it, so its state is theirs and is never written`);
    if (!parents.has(row.id) && (row.state === undefined || row.state === null))
      out.push(`row ${row.id} has no \`state\``);
    for (const blocker of Array.isArray(row.blockedBy) ? row.blockedBy : [])
      if (ROW_ID.test(blocker) && !ids.has(blocker)) out.push(`row ${row.id} waits on row ${blocker}, which the arc does not hold`);
  }
  return out;
}

const LOG_FIELDS: Record<string, Rule> = {
  at: { kind: "string", required: true }, kind: { kind: "string", required: true },
  row: { kind: "text", required: false }, note: { kind: "text", required: false },
};
/** A word that stands where a value was not filled in, matched on a whole item and never on a longer text. */
export const PLACEHOLDER = /^(?:TBD|TODO|XXX|\?{1,3}|\.{3}|…|n\/a|none|unknown|<\.\.\.>|\{\{\.\.\.\}\})$/i;
const FACT_FIELDS: Record<string, Rule> = {
  id: { kind: "string", required: true, pattern: FACT_ID }, fact: { kind: "string", required: true },
  source: { kind: "string", required: true }, commit: { kind: "string", required: true },
  readAt: { kind: "string", required: true }, usedBy: { kind: "strings", required: true },
};
const SUGGESTION_FIELDS: Record<string, Rule> = {
  id: { kind: "string", required: true, pattern: SUGGESTION_ID }, title: { kind: "string", required: true },
  state: { kind: "enum", required: true, values: SUGGESTION_STATES },
  preview: { kind: "text", required: true }, words: { kind: "text", required: true },
  // The arc a suggestion belongs to (RULE.DEVEX.WORKSPACE.488); a record raised before it has none, read as null.
  arc: { kind: "text", required: false },
  about: { kind: "enum", required: false, values: ABOUT },
};
const QUESTION_FIELDS: Record<string, Rule> = {
  id: { kind: "string", required: true, pattern: QUESTION_ID }, arc: { kind: "string", required: true, pattern: ARC_ID },
  title: { kind: "string", required: true }, state: { kind: "enum", required: true, values: QUESTION_STATES },
  raised: { kind: "string", required: true }, raisedBy: { kind: "string", required: false }, shownIn: { kind: "strings", required: true },
};

export const logFaults = (line: unknown, where: string): string[] =>
  isObject(line) ? fieldFaults(where, line, LOG_FIELDS) : [`${where} is not a JSON object`];
export const factFaults = (line: unknown, where: string): string[] => {
  if (!isObject(line)) return [`${where} is not a JSON object`];
  const out = fieldFaults(where, line, FACT_FIELDS);
  // A READ IS NEVER BLANK: a fact or its source that is empty or a placeholder says nothing was read.
  for (const field of ["fact", "source"] as const) {
    const value = line[field];
    if (typeof value === "string" && (!value.trim() || PLACEHOLDER.test(value.trim()))) out.push(`${where} has a blank or placeholder ${field}`);
  }
  return out;
};
export function suggestionFaults(line: unknown, where: string): string[] {
  if (!isObject(line)) return [`${where} is not a JSON object`];
  const out = fieldFaults(where, line, SUGGESTION_FIELDS);
  // A suggestion about code holds the fragment, or a link to the page that shows it: an empty preview is refused (RULE.DEVEX.WORKSPACE.491).
  if (line.about === "CODE" && !(typeof line.preview === "string" && line.preview.trim().length > 0))
    out.push(`${where} is about CODE and its preview is empty: put the fragment in the preview, a few lines for each option, or a link to the page that shows it`);
  return out;
}

/** The `settled` block a card or suggestion raised now must hold: each answer filled, and `changes` one of the four. NEVER RUN ON A RECORD READ. */
export function settledFaults(settled: unknown, where = "the card"): string[] {
  const text = (value: unknown) => typeof value === "string" && value.trim().length > 0;
  if (!isObject(settled)) return [`${where} has no \`settled\` block: say what the lookup found and why it does not settle the question (\`answered\`), what would make it unnecessary and where in the code you checked (\`premise\`), and what your answer changes (\`changes\`: ${CHANGES.join(", ")}). An engineering call with a clear recommendation is yours: \`spn-devex workstream decision write\``];
  const out: string[] = [];
  if (!text(settled.answered)) out.push(`${where}'s \`settled.answered\` is empty: say what the lookup found and why it does not settle the question`);
  if (!text(settled.premise)) out.push(`${where}'s \`settled.premise\` is empty: say what would make the question unnecessary and where in the code you checked`);
  if (!(CHANGES as readonly unknown[]).includes(settled.changes)) out.push(`${where}'s \`settled.changes\` is not one of ${CHANGES.join(" · ")}`);
  return out;
}

/**
 * A card or suggestion about CODE or FLOW that shows names in its options' code cites the chapter that was read: `settled.answered`
 * holds a path ending `.md` under `docs/` or a `RULE.` id. NEVER RUN ON A RECORD READ.
 */
export function namesCitedFaults(card: unknown, where = "the card"): string[] {
  if (!isObject(card)) return [];
  const about = cardAbout(card);
  if (about !== "CODE" && about !== "FLOW") return [];
  const shows = (Array.isArray(card.options) ? card.options : []).some((option) => isObject(option) && typeof option.code === "string" && option.code.trim().length > 0);
  if (!shows) return [];
  const answered = isObject(card.settled) && typeof card.settled.answered === "string" ? card.settled.answered : "";
  if (/docs\/\S*\.md\b/.test(answered) || /\bRULE\.[A-Z0-9]+(?:\.[A-Z0-9]+)+/.test(answered)) return [];
  return [`${where} shows names in its options' code, and settled.answered cites no chapter or rule: read the book's chapter for each field, column, route or doc and cite it beside the name`];
}

/** What a suggestion added now must hold beyond its shape: the `settled` block. */
export const suggestionRaisedFaults = (record: unknown, where = "the suggestion"): string[] =>
  isObject(record) ? [...settledFaults(record.settled, where), ...namesCitedFaults(record, where)] : [`${where} is not a JSON object`];

/** Whether a nearest construct is code: a `.ts`, `.tsx` or `.sql` file, or a path under `/src/`. */
export const nearestIsCode = (nearest: unknown): boolean =>
  typeof nearest === "string" && /(?:\.(?:ts|tsx|sql)(?::\d+)?$|(?:^|\/)src\/)/.test(nearest.trim());

/** What a card is about: `CODE` where its nearest construct is code, whatever it says, else what it says, else `OTHER`. */
export const cardAbout = (card: { about?: unknown; nearest?: unknown }): About =>
  nearestIsCode(card.nearest) ? "CODE" : (ABOUT as readonly unknown[]).includes(card.about) ? (card.about as About) : "OTHER";

/** The faults of one finding record, for `finding write` and the state check. */
export function findingFaults(line: unknown, where: string): string[] {
  if (!isObject(line)) return [`${where} is not a JSON object`];
  const out: string[] = [];
  if (typeof line.id !== "string" || !FINDING_ID.test(line.id)) out.push(`${where} has no id \`F<n>\``);
  if (typeof line.view !== "string" || !line.view.trim()) out.push(`${where} names no view`);
  if (typeof line.text !== "string" || !line.text.trim()) out.push(`${where} has no text`);
  if (!(FINDING_STATES as readonly unknown[]).includes(line.state)) out.push(`${where}'s state is not one of ${FINDING_STATES.join(" · ")}`);
  if (line.state === "carried" && !(Array.isArray(line.carried) && line.carried.length)) out.push(`${where} is carried and names no entry`);
  if (line.state === "decided" && !(typeof line.decided === "string" && line.decided)) out.push(`${where} is decided and names no card`);
  if (line.state === "dropped" && !(typeof line.reason === "string" && line.reason.trim())) out.push(`${where} is dropped and gives no reason`);
  return out;
}

/**
 * Each part a card is missing: why, what, the views' lead and the views, at least two options each
 * with what it does and costs, and a recommendation naming one of them. A card is whole from the
 * moment it is raised, so `decision raise` refuses one that is not.
 */
export function cardFaults(card: unknown, where = "the card"): string[] {
  if (!isObject(card)) return [`${where} is not a JSON object`];
  const out: string[] = [];
  const text = (value: unknown) => typeof value === "string" && value.trim().length > 0;
  for (const part of ["why", "what", "viewsLead"]) if (!text(card[part])) out.push(`${where} has no \`${part}\``);
  const views = Array.isArray(card.views) ? card.views : [];
  if (!views.length) out.push(`${where} has no \`views\``);
  for (const [at, view] of views.entries())
    if (!isObject(view) || !text(view.lens) || !text(view.text)) out.push(`${where}'s view ${at + 1} has no lens or no text`);
  const options = Array.isArray(card.options) ? card.options : [];
  if (options.length < 2) out.push(`${where} has fewer than two \`options\``);
  for (const [at, option] of options.entries())
    if (!isObject(option) || !text(option.key) || !text(option.does) || !text(option.costs))
      out.push(`${where}'s option ${at + 1} has no key, no \`does\` or no \`costs\``);
  const recommended = card.recommended;
  if (!isObject(recommended) || !text(recommended.key) || !text(recommended.reason)) out.push(`${where} has no \`recommended\` key and reason`);
  else if (!options.some((option) => isObject(option) && option.key === recommended.key))
    out.push(`${where} recommends \`${String(recommended.key)}\`, which is none of its options`);
  return out;
}

/**
 * What a card raised now must carry on top of `cardFaults` (RULE.DEVEX.WORKSPACE.491 and .492): its nearest construct, its signs, its
 * others, a leave-it option or the reason for none, core or periphery, and how each view was made. APPLIED ONLY WHEN A CARD IS RAISED OR
 * ADDED, never to a record read, so a card raised before it reads clean. The checks that need the workspace are `raiseFaults`.
 */
export function raisedCardFaults(card: unknown, where = "the card"): string[] {
  if (!isObject(card)) return [`${where} is not a JSON object`];
  const out: string[] = [];
  const text = (value: unknown) => typeof value === "string" && value.trim().length > 0;
  if (!text(card.nearest)) out.push(`${where} has no \`nearest\`: the path of the nearest existing construct of its kind, or \`"none"\``);
  if (!Array.isArray(card.signs) || card.signs.some((sign) => !(SIGNS as readonly unknown[]).includes(sign)))
    out.push(`${where}'s \`signs\` is not a list drawn from ${SIGNS.join(" · ")} (an empty list is whole)`);
  if (!text(card.others)) out.push(`${where} has no \`others\`: the options considered and set aside`);
  const options = Array.isArray(card.options) ? card.options : [];
  if (!options.some((option) => isObject(option) && option.leaveIt === true) && !text(card.noLeaveIt))
    out.push(`${where} has no option marked \`leaveIt: true\` and no \`noLeaveIt\` saying why leaving it does not apply`);
  const recommended = card.recommended;
  if (!isObject(recommended) || !(SCOPES as readonly unknown[]).includes(recommended.scope))
    out.push(`${where}'s \`recommended.scope\` is not one of ${SCOPES.join(" · ")}`);
  if (card.about !== undefined && !(ABOUT as readonly unknown[]).includes(card.about)) out.push(`${where}'s \`about\` is not one of ${ABOUT.join(" · ")}`);
  if (cardAbout(card) === "CODE") {
    const bare = options.filter((option) => isObject(option) && !text(option.code));
    if (bare.length)
      out.push(`${where} is about CODE${nearestIsCode(card.nearest) ? ` (its nearest names ${String(card.nearest)})` : ""} and ${bare.length === options.length ? "none" : "not every one"} of its options carries code: show each option as a few lines of code, only what differs, and add a Today block (\`preview.today\`) only if real code exists today and an option changes it`);
    if (!isObject(card.preview) || !text(card.preview.reason)) out.push(`${where} is about CODE and has no \`preview.reason\`: say why the options are shown as they are`);
  }
  out.push(...settledFaults(card.settled, where), ...namesCitedFaults(card, where));
  for (const [at, view] of (Array.isArray(card.views) ? card.views : []).entries()) {
    if (!isObject(view)) continue;
    if (!(VIEW_MADE as readonly unknown[]).includes(view.made)) out.push(`${where}'s view ${at + 1} has no \`made\`, and it is one of ${VIEW_MADE.join(" · ")}`);
    else if (view.made === "FRESH" && !text(view.words)) out.push(`${where}'s view ${at + 1} is FRESH and names no \`words\` file under the arc's notes work folder`);
  }
  return out;
}

/** Every fault of one question record. */
export function questionFaults(line: unknown, where: string): string[] {
  if (!isObject(line)) return [`${where} is not a JSON object`];
  // A QUESTION THE DEVELOPER TOLD, recorded already answered (`decision add --answered`), holds their words and no card of options: `told` marks it.
  const out = [...fieldFaults(where, line, QUESTION_FIELDS), ...(line.told === true ? [] : cardFaults(line.card, `${where}'s card`))];
  if (line.state === "open" && line.answer !== null && line.answer !== undefined) out.push(`${where} is open and carries an answer`);
  if ((line.state === "answered" || line.state === "dropped") &&
      !(isObject(line.answer) && typeof line.answer.words === "string" && typeof line.answer.at === "string"))
    out.push(`${where} is ${String(line.state)} and carries no answer with your words and when`);
  if (isObject(line.answer) && line.answer.entries !== undefined &&
      !(Array.isArray(line.answer.entries) && line.answer.entries.every((id) => typeof id === "string" && /^E\d+$/.test(id))))
    out.push(`${where}'s answer carries entries that are not a list of entry ids`);
  return out;
}

// ---------------------------------------------------------------------------- the change sheet

export type SheetStack = { folder: string; dmo: string; reset: string; ports?: string };
export type SheetEntry = {
  id: string; op: string; file: string; what: string; decidedBy: string[]; facts: string[]; then: string[];
  rules: string[]; callers: string[]; tiers: Record<string, string[]>; docs: string[]; book: string[];
  /** The kind of work the entry is; a sheet written before it was added has none, and `entryWork` reads the file's kind. */
  work?: string | null;
  /** The entry's change kept as a diff (`sheet patch`): the file under `patches/` and the commit it was diffed against. */
  patch?: { file: string; base: string } | null;
  /**
   * The commits that already carry the change on the arc's branch (`sheet edit --landed`): the entry stands in place of a patch, the go
   * plans no part for it and applies nothing, and the repository's full run proves it (041 Q72).
   */
  landed?: { commits: string[] } | null;
  /** The thinking behind the change, kept with its diff; required on a new entry, and read as "" on a sheet written before it. */
  trace?: string;
  /** Whether the change is a judgment (true) or mechanical (false); required on a new entry, and read as false on a sheet written before it. */
  judged?: boolean;
  /** The behaviour ids its runner credits, as the case titles of the run carry them. A landing accepts one where a tier id is not in the run; it changes no plan. */
  credits?: string[];
  [field: string]: unknown;
};
export type Sheet = { schemaVersion: number; releaseChain: string[]; dependsOn: string[]; stack: SheetStack | null; entries: SheetEntry[]; [field: string]: unknown };

const STACK_FIELDS: Record<string, Rule> = {
  folder: { kind: "string", required: true }, dmo: { kind: "string", required: true },
  reset: { kind: "string", required: true }, ports: { kind: "text", required: false },
};
const SHEET_FIELDS: Record<string, Rule> = {
  releaseChain: { kind: "strings", required: true }, dependsOn: { kind: "strings", required: true },
};
const ENTRY_FIELDS: Record<string, Rule> = {
  id: { kind: "string", required: true, pattern: ENTRY_ID },
  op: { kind: "enum", required: true, values: ENTRY_OPS },
  file: { kind: "string", required: true, pattern: /^[^:\s]+:\S/ },
  what: { kind: "string", required: true },
  decidedBy: { kind: "strings", required: true }, facts: { kind: "strings", required: true, pattern: FACT_ID },
  then: { kind: "strings", required: true }, rules: { kind: "strings", required: true }, callers: { kind: "strings", required: true },
  docs: { kind: "strings", required: true }, book: { kind: "strings", required: true },
  work: { kind: "enum", required: false, values: WORK, nullable: true },
  // Required on a new entry only: `sheet write` demands them of an entry the stored sheet lacks, so an older sheet reads whole.
  trace: { kind: "text", required: false }, judged: { kind: "boolean", required: false },
  // The case ids the entry's runner credits, which its `tiers` do not name: optional, and never part of the work the entry plans.
  credits: { kind: "strings", required: false },
};

/**
 * An entry's kind of change, from which an arc's steps are derived: the one it names, else the kind of its file's path —
 * a dist bundle or a generated ref is GENERATED, a file under the repository's own docs/ (or a plugin's refs/) or a .md file DOCS, and any other source or test file CODE.
 */
export function entryWork(entry: Pick<SheetEntry, "file" | "work">): Work {
  if (typeof entry.work === "string" && WORK.includes(entry.work)) return entry.work;
  const path = entry.file.slice(entry.file.indexOf(":") + 1);
  if (/(^|\/)dist\//.test(path) || /generated/i.test(path)) return "GENERATED";
  if (/^(docs|refs)\//.test(path) || /^packages\/[^/]+\/refs\//.test(path) || /\.md$/.test(path)) return "DOCS";
  return "CODE";
}

/**
 * Every fault of a change sheet, read as JSON already. The header's faults are named by `where`; an entry's by its id, so a
 * refusal reads `E3 has no \`tiers\``. A null stack is whole here (the opening write); `sheet write` refuses it.
 */
export function sheetFaults(data: unknown, where = "sheet.json"): string[] {
  if (!isObject(data)) return [`${where} is not a JSON object`];
  const out: string[] = [];
  if (data.schemaVersion !== SHEET_SCHEMA_VERSION) out.push(`${where}'s \`schemaVersion\` is \`${String(data.schemaVersion)}\`, and this spn-devex reads ${SHEET_SCHEMA_VERSION}`);
  out.push(...fieldFaults(where, data, SHEET_FIELDS));
  if (data.stack === undefined) out.push(`${where} has no \`stack\``);
  else if (data.stack !== null) out.push(...(isObject(data.stack) ? fieldFaults(`${where}'s stack`, data.stack, STACK_FIELDS) : [`${where}'s \`stack\` is neither { folder, dmo, reset } nor null`]));
  if (!Array.isArray(data.entries)) { out.push(`${where}'s \`entries\` is not a list`); return out; }
  const seen = new Set<string>();
  for (const [at, entry] of data.entries.entries()) {
    if (!isObject(entry)) { out.push(`${where}'s entry ${at + 1} is not an object`); continue; }
    const label = typeof entry.id === "string" && entry.id ? entry.id : `entry ${at + 1}`;
    out.push(...fieldFaults(label, entry, ENTRY_FIELDS));
    if (typeof entry.id === "string") { if (seen.has(entry.id)) out.push(`${label} is written twice`); seen.add(entry.id); }
    if (entry.patch !== undefined && entry.patch !== null) {
      const patch = entry.patch;
      if (!isObject(patch) || typeof patch.file !== "string" || !/^patches\/[^\s]+$/.test(patch.file) || typeof patch.base !== "string" || !/^[0-9a-f]{7,40}$/i.test(patch.base))
        out.push(`${label}'s \`patch\` is not { file under patches/, base a commit }`);
    }
    if (entry.landed !== undefined && entry.landed !== null) {
      const landed = entry.landed;
      if (!isObject(landed) || !Array.isArray(landed.commits) || !landed.commits.length || landed.commits.some((one) => typeof one !== "string" || !/^[0-9a-f]{7,40}$/i.test(one)))
        out.push(`${label}'s \`landed\` is not { commits: a list of commits }`);
    }
    if (Array.isArray(entry.facts) && !entry.facts.length) out.push(`${label} names no fact`);
    if (entry.tiers === undefined) out.push(`${label} has no \`tiers\``);
    else if (!isObject(entry.tiers)) out.push(`${label}'s \`tiers\` is not an object from a tier to its behaviour ids`);
    else for (const [tier, ids] of Object.entries(entry.tiers)) {
      if (!(TIERS as readonly string[]).includes(tier)) out.push(`${label}'s \`tiers\` holds \`${tier}\`, and a tier is one of ${TIERS.join(" · ")}`);
      else if (!Array.isArray(ids) || !ids.length || ids.some((id) => typeof id !== "string" || !id.trim())) out.push(`${label}'s \`${tier}\` is not a list of behaviour ids`);
    }
  }
  return out;
}

// ---------------------------------------------------------------------------- the go plan

/** The version of `go.json` this plugin reads and writes. */
export const GO_SCHEMA_VERSION = 1;
/**
 * Where a part of a go stands. `waiting` is a part that waits on something outside the window, named in its `waitingOn`;
 * `dropped` is a part the developer decided will not run, with their words in `droppedWords` (RULE.DEVEX.WORKSPACE.463).
 */
export const GO_PART_STATES = ["ready", "running", "held", "landed", "waiting", "dropped"] as const;
/** The part states that owe nothing more: done, or dropped on the developer's word. */
export const GO_PART_SETTLED: ReadonlySet<string> = new Set(["landed", "dropped"]);
/** A part's id: its pass in lower case, its repository and its number, `code-spn-claude-marketplace-2`; a baseline or full run has no number. */
export const GO_PART_ID = /^(baseline|docs|code|book|pins|universal|server|client|web|server-tests|web-tests|full|generated|release|proof|apply|draw|publish|red|theme|commit|docs-check|install|restates|source|tests|validate-and-tiers|module|organization|platform|support|cloud-apply)-\S+$/;
/** An entry as a go names it: its arc (`N009`, `ideate` or `follow-ups`) and its id, `N009/E14`, `follow-ups/E3026`. */
export const GO_ENTRY = /^(?:N\d+[a-z]?|ideate|follow-ups)\/E\d+$/;

/**
 * One part of a go: what one helper carries out. `signature` is the entries' hashes joined by `.`, in the order of
 * `entries`, so a changed entry is the one whose hash differs.
 */
export type GoPart = {
  id: string; repo: string; work: Work; entries: string[]; tests: string[];
  minutes: number | null; measuredFrom: string | null; waitsOn: string[]; model: string; signature: string;
  state: (typeof GO_PART_STATES)[number];
  /** The declared pass the part stands in; required on a part this plugin writes, read as "" on a plan written before it (as `trace` is on an old entry). */
  pass?: string;
  /** What a `waiting` part waits on, in plain words: a release, a sign-in, another window's hold. */
  waitingOn?: string | null;
  /** The developer's words that dropped a `dropped` part, as they typed them. */
  droppedWords?: string | null;
  /** The { tokens, minutes } a landed part measured. */
  cost?: Cost | null;
  /** The phase the part runs in (RULE.DEVEX.WORKSPACE.777); a plan written before phases reads it from the part's id, `phaseOfPart`. */
  phase?: GoPhase;
};
/** A go's three phases: build and iterate, the review rounds, and the final, which opens on the developer's last review (RULE.DEVEX.WORKSPACE.777). */
export const GO_PHASES = ["build", "review", "final"] as const;
export type GoPhase = (typeof GO_PHASES)[number];
/** The developer's last review, which opens the final phase: when, and their words as they typed them. */
export type GoFinal = { at: string; words: string };
/** The plan of a go, written only by `go write` into the lead arc's folder: the arcs it covers and its parts in build order. */
export type GoPlan = { schemaVersion: number; lead: string; scope: string[]; writtenAt: string; parts: GoPart[]; final?: GoFinal | null };

/** The parts that run in the final phase, by their id: the full runs, the releases, the switch-back pins, the install and the proof after them. */
const FINAL_PART = /^(?:full|release|pins|install|proof|publish|cloud-apply)-/;
/** The phase a part runs in: its own where the plan wrote one, else read from its id. */
export const phaseOfPart = (part: Pick<GoPart, "id" | "phase">): GoPhase => part.phase ?? (FINAL_PART.test(part.id) ? "final" : "build");
/** The phase a go is in: final once the developer's last review is recorded, review rounds while a review part is open, else build and iterate. */
export function phaseOfGo(plan: Pick<GoPlan, "final" | "parts">): GoPhase {
  if (plan.final) return "final";
  return plan.parts.some((part) => part.phase === "review" && part.state !== "landed" && part.state !== "dropped") ? "review" : "build";
}
/** A phase in the words a refusal or a line uses. */
export const PHASE_WORDS: Record<GoPhase, string> = { build: "build and iterate", review: "its review rounds", final: "the final phase" };

const GO_FIELDS: Record<string, Rule> = {
  lead: { kind: "string", required: true, pattern: ARC_ID }, scope: { kind: "strings", required: true, pattern: ARC_ID },
  writtenAt: { kind: "string", required: true },
};
const GO_PART_FIELDS: Record<string, Rule> = {
  id: { kind: "string", required: true, pattern: GO_PART_ID }, repo: { kind: "string", required: true },
  work: { kind: "enum", required: true, values: WORK },
  entries: { kind: "strings", required: true, pattern: GO_ENTRY }, tests: { kind: "strings", required: true },
  minutes: { kind: "number", required: true, nullable: true }, measuredFrom: { kind: "text", required: true },
  waitsOn: { kind: "strings", required: true }, model: { kind: "string", required: true },
  signature: { kind: "text", required: true }, state: { kind: "enum", required: true, values: GO_PART_STATES },
  pass: { kind: "text", required: false },
  waitingOn: { kind: "text", required: false }, droppedWords: { kind: "text", required: false },
  phase: { kind: "enum", required: false, values: GO_PHASES },
};

/** Every fault of a go plan, read as JSON already. Empty where it holds to the schema. */
export function goFaults(data: unknown, where = "go.json"): string[] {
  if (!isObject(data)) return [`${where} is not a JSON object`];
  const out: string[] = [];
  if (data.schemaVersion !== GO_SCHEMA_VERSION) out.push(`${where}'s \`schemaVersion\` is \`${String(data.schemaVersion)}\`, and this spn-devex reads ${GO_SCHEMA_VERSION}`);
  out.push(...fieldFaults(where, data, GO_FIELDS));
  // THE DEVELOPER'S LAST REVIEW (RULE.DEVEX.WORKSPACE.777): absent or null before the final phase, else when and the words, both texts.
  if (data.final !== undefined && data.final !== null && !(isObject(data.final) && typeof data.final.at === "string" && data.final.at.trim() !== "" && typeof data.final.words === "string" && data.final.words.trim() !== ""))
    out.push(`${where}'s \`final\` is not { at, words }, each a text`);
  if (!Array.isArray(data.parts)) { out.push(`${where}'s \`parts\` is not a list`); return out; }
  const ids = new Set<string>();
  // An entry is open in one part at most; a landed part keeps its entries when a follow-up carries one again.
  const held = new Map<string, string>();
  for (const [at, part] of data.parts.entries()) {
    if (!isObject(part)) { out.push(`${where}'s part ${at + 1} is not an object`); continue; }
    const label = typeof part.id === "string" && part.id ? `part ${part.id}` : `part ${at + 1}`;
    out.push(...fieldFaults(label, part, GO_PART_FIELDS));
    if (part.cost !== undefined && part.cost !== null && !(isObject(part.cost) && typeof part.cost.tokens === "number" && typeof part.cost.minutes === "number"))
      out.push(`${label}'s \`cost\` is not { tokens, minutes }`);
    if (typeof part.id === "string") { if (ids.has(part.id)) out.push(`${label} is written twice`); ids.add(part.id); }
    if (Array.isArray(part.entries)) {
      const hashes = typeof part.signature === "string" && part.signature ? part.signature.split(".").length : 0;
      // A pins part reading an upstream release holds no entry of its own (E2207): it moves the pins that release ships.
      if (!part.entries.length && part.work !== "TEST" && part.work !== "RELEASE" && !/^(draw|publish|pins)-/.test(String(part.id))) out.push(`${label} holds no entry`);
      if (typeof part.signature === "string" && hashes !== part.entries.length)
        out.push(`${label}'s \`signature\` holds ${hashes} hashes, and the part holds ${part.entries.length} entries`);
      for (const entry of part.entries) {
        if (typeof entry !== "string" || part.state === "landed") continue;
        const other = held.get(entry);
        if (other && other !== label) out.push(`${entry} is held by ${other} and ${label}`);
        held.set(entry, label);
      }
    }
  }
  return out;
}

// ---------------------------------------------------------------------------- altitude and pass become work

/** The old names of the work a record held: a go part's BASELINE and FULL_RUN were both TEST. */
const OLD_WORK: Record<string, string> = { BASELINE: "TEST", FULL_RUN: "TEST" };

/**
 * Rename the `altitude` of a row or entry, or the `pass` of a go part, to `work` in place, BASELINE and FULL_RUN
 * becoming TEST. Reads of a record with `work` already change nothing, so reading it again is a no-op. Returns whether
 * anything changed. The caller decides which files are read this way: a closed workstream's is never passed in.
 */
export function renameToWork(record: unknown): boolean {
  if (!isObject(record)) return false;
  let changed = false;
  for (const old of ["altitude", "pass"] as const) {
    if (!(old in record)) continue;
    const value = record[old];
    // A part's declared pass (`book`, `server-tests`) is the field it now records, never an old name of its work (`BASELINE`, `CODE`): it stays.
    if (old === "pass" && !(typeof value === "string" && /^[A-Z_]+$/.test(value))) continue;
    if (record.work === undefined) record.work = typeof value === "string" ? (OLD_WORK[value] ?? value) : value;
    delete record[old];
    changed = true;
  }
  return changed;
}

/**
 * Rename every row of an arc's `state.json`, every entry of a sheet or every part of a go plan, whichever `data` is.
 * Returns the number of records renamed; the caller writes the file and the one log line only where it is above zero.
 */
export function renameDataToWork(data: unknown): number {
  if (!isObject(data)) return 0;
  let count = 0;
  for (const list of [data.rows, data.entries, data.parts])
    if (Array.isArray(list)) for (const record of list) if (renameToWork(record)) count += 1;
  return count;
}
