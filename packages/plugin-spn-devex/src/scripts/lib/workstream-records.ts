// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § An order's `patch/` holds entries (RULE.DEVEX.WORKSPACE.326)
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// The pages, parts, decisions, changes and releases of a DOMAINS workstream, as one file each of the `saasplane-workstreams` dataset (`workstreams-<type>/<id>.json`), beside
// the orders of `order-records.ts`. A record's id is `<type><day>-<login>-<n>` (F4.20), so two people's ids never meet; every write appends a line of `by` and `at` to the
// record's `events.jsonl`, and there is no other way to change a record (RULE.DEVEX.WORKSPACE.732). The pure parts take and return values and touch no file.

import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { writeWhole } from "./workstream.ts";
import { LENSES, ensureUnion } from "./order-records.ts";

export type RecordType = "page" | "part" | "decision" | "change" | "release" | "fact" | "correction";
/** The id letter of each record type. */
export const LETTER: Record<RecordType, string> = { page: "P", part: "T", decision: "D", change: "C", release: "R", fact: "F", correction: "K" };

export const DOMAINS = ["PRODUCT", "APPS", "INFRA", "SURFACE", "ANALYTICS"] as const;
export const PART_KINDS = ["PURPOSE", "DOMAIN", "CONSTRUCT", "JOURNEY", "GOALS", "MODULE", "APP", "PACKAGE", "NODE", "SCREEN", "FLOW", "UNIT", "LANGUAGE", "DASHBOARD", "REPORT", "SOURCE"] as const;
export const PART_STATUS = ["DRAFT", "READY", "DECIDED", "LANDED"] as const;
export const DECISION_KINDS = ["DIRECTION", "QUESTION", "SUGGESTION"] as const;

/** The lenses whose findings a part of a domain needs before it is DECIDED (F4.16): the page's domain decides which. */
export const DOMAIN_LENSES: Record<string, readonly string[]> = {
  PRODUCT: ["product", "voice"], SURFACE: ["ux", "ui", "voice"], APPS: ["architect", "server-dev", "web-dev"], INFRA: ["infra", "trust"], ANALYTICS: ["data", "product"],
};

export const folderOf = (type: RecordType | "workstream"): string => `workstreams-${type}`;
export const recordFile = (records: string, type: RecordType, id: string): string => join(records, folderOf(type), `${id}.json`);

/** The next id of a person's day for a type: `<letter><yyyymmdd>-<login>-<n>`, counting what the dataset already holds. */
export function nextId(records: string, type: RecordType, login: string, day: string): string {
  const stem = `${LETTER[type]}${day.replaceAll("-", "")}-${login}-`;
  let held = 0;
  try { held = readdirSync(join(records, folderOf(type))).filter((name) => name.endsWith(".json") && name.startsWith(stem)).length; } catch { /* none yet */ }
  return `${stem}${held + 1}`;
}

export function read<T = any>(records: string, type: RecordType, id: string): T | null {
  try { return JSON.parse(readFileSync(recordFile(records, type, id), "utf8")) as T; } catch { return null; }
}

/** Every record of a type, in id order. */
export function all<T = any>(records: string, type: RecordType | "workstream"): T[] {
  let names: string[] = [];
  try { names = readdirSync(join(records, folderOf(type))).filter((name) => name.endsWith(".json")).sort(); } catch { return []; }
  return names.flatMap((name) => { try { return [JSON.parse(readFileSync(join(records, folderOf(type), name), "utf8")) as T]; } catch { return []; } });
}

/** Writes a record whole and appends the event line: who did what, when. */
export function save(records: string, type: RecordType, record: { id: string }, by: string, what: string, detail: Record<string, unknown> = {}): void {
  writeWhole(recordFile(records, type, record.id), `${JSON.stringify(record, null, 2)}\n`);
  const log = join(records, folderOf(type), record.id, "events.jsonl");
  mkdirSync(dirname(log), { recursive: true });
  appendFileSync(log, `${JSON.stringify({ at: new Date().toISOString(), by, what, ...detail })}\n`);
}

/** A text kept by reference (`<id>/today.md`), written whole. */
export function saveText(records: string, type: RecordType, id: string, name: string, text: string): string {
  const file = join(records, folderOf(type), id, name);
  writeWhole(file, text.endsWith("\n") ? text : `${text}\n`);
  return `${id}/${name}`;
}

const text = (value: unknown): value is string => typeof value === "string" && value.trim() !== "";

/** A fault, or null: the workstream record names `login` as its owner. */
export function ownerFault(records: string, workstream: string, login: string, what: string): string | null {
  const one = (() => { try { return JSON.parse(readFileSync(join(records, "workstreams-workstream", `${workstream}.json`), "utf8")); } catch { return null; } })();
  if (one === null) return `finds no workstream \`${workstream}\` in the dataset.`;
  if (one.owner && one.owner !== login) return `${what} is the workstream owner's (${one.owner}); ${login} asks them.`;
  return null;
}

// ---------------------------------------------------------------------------- parts

/** The lens findings of a part, from its `findings.jsonl`. */
export function findingsOf(records: string, partId: string): { lens: string; by: string; at: string; result: string }[] {
  const file = join(records, folderOf("part"), partId, "findings.jsonl");
  if (!existsSync(file)) return [];
  return readFileSync(file, "utf8").split("\n").filter(Boolean).flatMap((line) => { try { return [JSON.parse(line)]; } catch { return []; } });
}

export function addFinding(records: string, partId: string, lens: string, by: string, result: string): string | null {
  if (!(LENSES as readonly string[]).includes(lens)) return `a lens is one of ${LENSES.join(", ")}.`;
  if (!text(result)) return "a finding needs `--result`: what the lens found.";
  const file = join(records, folderOf("part"), partId, "findings.jsonl");
  mkdirSync(dirname(file), { recursive: true });
  appendFileSync(file, `${JSON.stringify({ lens, by, at: new Date().toISOString(), result })}\n`);
  return null;
}

/**
 * A part's status moves one step forward (DRAFT, READY, DECIDED, LANDED). READY → DECIDED needs the findings of the lenses of the page's domain (F4.16); a part with no
 * domain (a custom page) needs none. A fault, or null where the move stands.
 */
export function partMoveFault(part: { status: string }, domain: string | null, to: string, found: readonly string[]): string | null {
  const from = PART_STATUS.indexOf(part.status as never), next = PART_STATUS.indexOf(to as never);
  if (next < 0) return `a status is one of ${PART_STATUS.join(", ")}.`;
  if (next !== from + 1) return `a part moves one step at a time: ${part.status} → ${PART_STATUS[from + 1] ?? "nothing"}.`;
  if (to === "DECIDED") {
    const need = domain === null ? [] : DOMAIN_LENSES[domain] ?? [];
    const missing = need.filter((lens) => !found.includes(lens));
    if (missing.length) return `cannot be DECIDED with no finding from ${missing.join(", ")} (a ${domain} part needs ${need.join(", ")}); record each with \`part finding\`.`;
  }
  return null;
}

// ---------------------------------------------------------------------------- decisions

/** Who may decide: the decision's named decider, else the workstream owner. */
export function deciderFault(decision: { decider: string | null; status: string; id: string }, ownerOfWorkstream: string | null, login: string): string | null {
  const who = decision.decider ?? ownerOfWorkstream;
  if (who !== null && who !== login) return `${decision.id} is ${who}'s to decide, not ${login}'s.`;
  if (decision.status === "DECIDED" || decision.status === "DROPPED") return `${decision.id} is already ${decision.status}.`;
  return null;
}

/**
 * The next question number of a workstream, `Q<n>`: one past the highest number a QUESTION decision holds (Support 30.0.1 stores it in `number`), and never below the count of its
 * QUESTION decisions, which is where a question written before the field existed counts.
 */
export function nextQuestion(decisions: readonly { workstreamId: string; kind: string; number?: number | null }[], workstream: string): number {
  const asked = decisions.filter((one) => one.workstreamId === workstream && one.kind === "QUESTION");
  return Math.max(asked.length, ...asked.map((one) => one.number ?? 0)) + 1;
}

/** `decision batch` lines: `quote | decided | …` — the developer's quoted words, then what was decided. Blank and `#` lines are skipped. */
export function parseBatch(textOf: string): { words: string; decided: string }[] | { fault: string } {
  const out: { words: string; decided: string }[] = [];
  for (const [i, raw] of textOf.split("\n").entries()) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const [words, decided] = line.split("|").map((one) => one.trim());
    if (!text(words) || !text(decided)) return { fault: `line ${i + 1}: needs \`quote | decided\`.` };
    out.push({ words, decided });
  }
  return out.length ? out : { fault: "the batch holds no line." };
}

// ---------------------------------------------------------------------------- where a command writes

import { UsageFault } from "../../../../plugin-support-lib/src/lib/command.ts";
import { currentPerson } from "./person.ts";
import { workspaceOf } from "./workstream.ts";
import { recordsOf } from "./order-records.ts";
import { shareWhenDone } from "./record-share.ts";

/** The workspace, the dataset's records and the signed-in login a writing command needs, or a usage fault saying which is missing. */
export function writer(): { root: string; records: string; login: string } {
  const root = workspaceOf();
  if (!root) throw new UsageFault("runs inside a workspace.");
  const records = recordsOf(root);
  if (!records) throw new UsageFault("finds no `saasplane-workstreams` dataset in the devex repository beside the workspace.");
  const login = currentPerson(root);
  if (!login) throw new UsageFault("needs a login: set `git config user.email` and the workspace's `usage.recordPerson`.");
  shareWhenDone(records, login);
  return { root, records, login };
}

export const today = (): string => new Date().toISOString().slice(0, 10);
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

/** The LOG record types: a part for each workstream, `workstreams-<type>/<workstreamId>.jsonl`, listed in `files.jsonl`, appended and merged by union. */
const LOGS = {
  fact: { code: "WORKSTREAMS_FACT", name: "Facts", description: "A fact read while ideating, pinned to its commit; one part for each workstream.", contract: "SPDSTWorkstreamsFact", title: "fact" },
  correction: { code: "WORKSTREAMS_CORRECTION", name: "Corrections", description: "A correction the developer made on something already answered; one part for each workstream.", contract: "SPDSTWorkstreamsCorrection", title: "said" },
} as const;

/** One line of a LOG type's part for a workstream: its id (`<letter><day>-<login>-<n>`, counted over every part), the line, the definition and the part listed. Returns the id. */
export function appendLog(records: string, type: "fact" | "correction", workstream: string, login: string, day: string, line: Record<string, unknown>): string {
  const folder = join(records, folderOf(type));
  const stem = `${LETTER[type]}${day.replaceAll("-", "")}-${login}-`;
  let held = 0;
  try {
    for (const name of readdirSync(folder).filter((one) => one.endsWith(".jsonl") && one !== "files.jsonl"))
      held += readFileSync(join(folder, name), "utf8").split("\n").filter((one) => one.startsWith(`{"id":"${stem}`)).length;
  } catch { /* none yet */ }
  const id = `${stem}${held + 1}`;
  mkdirSync(folder, { recursive: true });
  appendFileSync(join(folder, `${workstream}.jsonl`), `${JSON.stringify({ id, isActive: true, ...line })}\n`);
  const index = join(folder, "files.jsonl");
  const listed = existsSync(index) ? readFileSync(index, "utf8").split("\n").filter(Boolean) : [];
  const name = JSON.stringify(`${workstream}.jsonl`);
  if (!listed.includes(name)) writeWhole(index, `${[...listed, name].sort().join("\n")}\n`);
  const definitions = join(dirname(records), "definitions.json");
  const log = LOGS[type];
  if (existsSync(definitions)) {
    const list = JSON.parse(readFileSync(definitions, "utf8")) as { code: string }[];
    if (!list.some((one) => one.code === log.code)) {
      list.push({ code: log.code, name: log.name, description: log.description, isActive: true, mtype: "CONTRACT", contract: log.contract, layout: "LOG", partitionBy: "workstreamId",
        item: { titleFieldCode: log.title, descriptionFieldCode: null, factFieldCodes: [], mediaFieldCode: null, sortFieldCode: null }, fields: [] } as never);
      writeWhole(definitions, `${JSON.stringify(list, null, 2)}\n`);
    }
  }
  ensureUnion(records);
  return id;
}
