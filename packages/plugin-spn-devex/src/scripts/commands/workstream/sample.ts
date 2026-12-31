// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § Workstream dataset records (RULE.DEVEX.WORKSPACE.732)
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
//   spn-devex workstream sample add <deliverable-id> --group <set> --title "…" --site-type <type> --page-type <type> [--description "…"] [--keywords a,b] [--fields <json file>] [--decision <id>,…] [--file <body.md>]
//   spn-devex workstream sample write <sample-id> [--title "…"] [--description "…"] [--keywords a,b] [--fields <json file>] [--decision <id>,…] [--file <body.md>] [--status DRAFT|DECIDED|LANDED] [--landed-in <repo>:<path>]
//   spn-devex workstream sample show <deliverable-id>
//
// The one writer of a deliverable's samples (`WORKSTREAMS_SAMPLE`), through the dataset command: review material drawn as the page of a site type it proposes, in a set
// (`--group`) under its deliverable. It is a DRAFT until its decisions decide it, DECIDED then, and LANDED once the real thing exists, which names where.

import { existsSync, readFileSync } from "node:fs";
import { type Action, VALUE, UsageFault, readWords } from "../../../../../plugin-support-lib/src/lib/command.ts";
import { all, listFrom, nextId, oneOf, read, save, writer, decisionIdsFrom, nameOfDecision } from "../../lib/workstream-records.ts";

export const describe = "a sample of a deliverable: review material drawn as the page it proposes, written to the workstreams dataset";

export const SAMPLE_STATUS = ["DRAFT", "DECIDED", "LANDED"] as const;

type Words = ReturnType<typeof readWords>;

/** A fault, or null: a DECIDED sample shows a decision and each is ANSWERED; a LANDED one names where it landed, `<repo>:<path>`, and no other names it. */
export function sampleFault(sample: { status: string; decisionIds: string[]; landedIn: string | null }, statusOf: (decisionId: string) => string | null, nameOf: (decisionId: string) => string = (id) => id): string | null {
  const unknown = sample.decisionIds.filter((id) => statusOf(id) === null);
  if (unknown.length) return `finds no decision ${unknown.join(", ")} of the workstream.`;
  if (sample.status === "DRAFT") return sample.landedIn ? "a DRAFT sample has landed nowhere: `--landed-in` goes with `--status LANDED`." : null;
  const open = sample.decisionIds.filter((id) => statusOf(id) !== "ANSWERED");
  if (!sample.decisionIds.length || open.length) return `a ${sample.status} sample needs \`--decision\`, each ANSWERED${open.length ? `; ${open.map(nameOf).join(", ")} ${open.length === 1 ? "is" : "are"} not` : ""}.`;
  if (sample.status === "LANDED") return /^[^\s:]+:\S+$/.test(sample.landedIn ?? "") ? null : "a LANDED sample needs `--landed-in <repo>:<path>`.";
  return sample.landedIn ? "`--landed-in` goes with `--status LANDED`." : null;
}

const deliverableNamed = (records: string, id: string | undefined): any => {
  const one = id ? read<any>(records, "deliverable", id) : null;
  if (!one) throw new UsageFault("needs the id of a deliverable of the dataset.");
  return one;
};

/** The body file given, as the dataset command takes it, or none. */
const textsOf = (words: Words): Record<string, string> => {
  const file = words.value("file");
  if (file === null) return {};
  if (!existsSync(file)) throw new UsageFault(`finds no file ${file}.`);
  return { body: file };
};

/** What the page type holds beside the shared head, from a JSON file that holds one object. */
const fieldsOf = (words: Words, held: Record<string, unknown>): Record<string, unknown> => {
  const file = words.value("fields");
  if (file === null) return held;
  let made: unknown = null;
  try { made = JSON.parse(readFileSync(file, "utf8")); } catch { /* the fault below says it */ }
  if (typeof made !== "object" || made === null || Array.isArray(made)) throw new UsageFault("`--fields` is a JSON file that holds one object: the page type's own fields.");
  return made as Record<string, unknown>;
};

/** Refuses a sample its decisions do not carry; a decision is read only among the deliverable's workstream's. */
const checked = <T extends { status: string; decisionIds: string[]; landedIn: string | null }>(records: string, deliverable: any, sample: T): T => {
  const workstream = read<any>(records, "page", deliverable.pageId)?.workstreamId;
  const fault = sampleFault(sample, (id) => { const one = read<any>(records, "decision", id); return one && one.workstreamId === workstream ? one.status : null; }, (id) => nameOfDecision(records, id));
  if (fault) throw new UsageFault(fault);
  return sample;
};

const needed = (words: Words, name: string, why: string): string => {
  const value = words.value(name)?.trim();
  if (!value) throw new UsageFault(`needs \`--${name}\`: ${why}.`);
  return value;
};

function add(args: string[]): number {
  const words = readWords(args, { group: VALUE, title: VALUE, "site-type": VALUE, "page-type": VALUE, description: VALUE, keywords: VALUE, fields: VALUE, decision: VALUE, file: VALUE });
  const { records, login } = writer();
  const deliverable = deliverableNamed(records, words.paths[0]);
  const group = needed(words, "group", "the set it stands in, such as `screens`");
  const held = all<any>(records, "sample").filter((one) => one.deliverableId === deliverable.id && one.group === group);
  const sample = checked(records, deliverable, {
    id: nextId(records, "sample"), isActive: true, deliverableId: deliverable.id, decisionIds: decisionIdsFrom(words.value("decision")), status: "DRAFT", landedIn: null, group,
    order: Math.max(0, ...held.map((one) => Number(one.order) || 0)) + 1, title: needed(words, "title", "what it shows"), description: words.value("description")?.trim() || null,
    keywords: listFrom(words.value("keywords")), siteType: needed(words, "site-type", "the site type it is drawn as").toUpperCase(),
    pageType: needed(words, "page-type", "the page type it is drawn as within that site type").toUpperCase(), fields: fieldsOf(words, {}), 
  });
  save(records, "sample", sample, login, "add", { deliverable: deliverable.id }, textsOf(words));
  console.log(`ok · sample ${sample.id} · ${group} ${sample.order} · ${sample.title} · DRAFT`);
  return 0;
}

const WRITABLE = ["title", "description", "keywords", "fields", "decision", "file", "status", "landed-in"] as const;

function write(args: string[]): number {
  const words = readWords(args, Object.fromEntries(WRITABLE.map((name) => [name, VALUE])));
  const { records, login } = writer();
  const one = read<any>(records, "sample", words.paths[0] ?? "");
  if (!one) throw new UsageFault("needs the id of a sample of the dataset.");
  if (!WRITABLE.some((name) => words.given(name))) throw new UsageFault(`needs one of ${WRITABLE.map((name) => `\`--${name}\``).join(", ")}.`);
  const next = checked(records, deliverableNamed(records, one.deliverableId), {
    ...one, title: words.value("title")?.trim() || one.title, description: words.given("description") ? words.value("description")?.trim() || null : one.description,
    keywords: words.given("keywords") ? listFrom(words.value("keywords")) : one.keywords, fields: fieldsOf(words, one.fields),
    decisionIds: words.given("decision") ? decisionIdsFrom(words.value("decision")) : one.decisionIds ?? [],
    status: words.given("status") ? oneOf(words.value("status"), SAMPLE_STATUS, "`--status`") : one.status ?? "DRAFT",
    landedIn: words.given("landed-in") ? words.value("landed-in")?.trim() || null : one.landedIn ?? null,
  });
  save(records, "sample", next, login, "write", {}, textsOf(words));
  console.log(`ok · sample ${one.id} written · ${next.status}`);
  return 0;
}

function show(args: string[]): number {
  const { records } = writer();
  const deliverable = deliverableNamed(records, readWords(args).paths[0]);
  const found = all<any>(records, "sample").filter((one) => one.deliverableId === deliverable.id && one.isActive !== false)
    .sort((a, b) => String(a.group).localeCompare(String(b.group)) || a.order - b.order);
  if (!found.length) console.log("no sample");
  for (const one of found) console.log(`${one.id} · ${one.group} ${one.order} · ${one.title} · ${one.siteType} ${one.pageType} · ${one.status ?? "DRAFT"}${one.landedIn ? ` · ${one.landedIn}` : ""}`);
  return 0;
}

export const actions: Record<string, Action> = {
  add: { describe: "add a sample to a deliverable, drawn as the page of a site type it proposes", usage: "<deliverable-id> --group <set> --title <text> --site-type <type> --page-type <type> [--description <text>] [--keywords <word>,…] [--fields <json-file>] [--decision <id>,…] [--file <body.md>]", run: add },
  write: { describe: "write a sample's texts, its decisions, or its status (DECIDED once its decisions are answered, LANDED with where)", usage: "<sample-id> [--title <text>] [--description <text>] [--keywords <word>,…] [--fields <json-file>] [--decision <id>,…] [--file <body.md>] [--status DRAFT|DECIDED|LANDED] [--landed-in <repo>:<path>]", run: write },
  show: { describe: "list a deliverable's samples, set by set", usage: "<deliverable-id>", run: show },
};
