// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § A workstream says what it is for
//           RULE.DEVEX.WORKSPACE.623, each workstream carries a value file, written only by `workstream value set`, naming the KPIs it expects to move (or why it moves none) and one line of why
//           RULE.DEVEX.WORKSPACE.624, the close gate refuses a workstream with no KPI and no `noKpi`, a KPI the catalogue no longer has, an arc KPI the workstream does not hold, and a KPI change after DECIDED with no words
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// A workstream's value file and the reads of it. The file is
//
//   { "kpis": ["KPI.ACTIVATION"], "noKpi": null, "why": "…", "arcs": { "N003": { "kpis": ["KPI.ACTIVATION"] } } }
//
// A workstream names its KPIs, or `noKpi` says in words why it moves none; never both. An arc's KPIs are a subset of the workstream's. The codes come from the
// workspace's KPI catalogue (`lib/kpis.ts`).
//
// WHO WROTE IT IS READ BACK FROM THE LOG, NOT FROM THE FILE. Each write of the file logs a `value` line on the workstream's first arc, holding
// the hash of the file as written; a file whose hash no `value` line holds was edited by hand (RULE.DEVEX.WORKSPACE.623). A change of one arc's KPIs
// also logs a `kpis` line on that arc, with the developer's words where the arc had been decided (RULE.DEVEX.WORKSPACE.624).

import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { codeFaults, kpiCatalogue } from "./kpis.ts";
import { arcIdsOf, everDecided, logEvent, logFileOf, readArc, readJsonl, writeWhole } from "./workstream.ts";

export const VALUE_FILE = "value.json";
export type ArcKpis = { kpis: string[] };
export type Value = { kpis: string[]; noKpi: string | null; why: string; arcs: Record<string, ArcKpis> };

export const valueFileOf = (ws: string): string => join(ws, VALUE_FILE);
const hashOf = (text: string): string => createHash("sha256").update(text).digest("hex");
const isObject = (value: unknown): value is Record<string, unknown> => !!value && typeof value === "object" && !Array.isArray(value);
const words = (value: unknown): value is string => typeof value === "string" && value.trim() !== "";
const listOfWords = (value: unknown): value is string[] => Array.isArray(value) && value.every(words);

/** The file's text, or null where the workstream has none. */
export const valueText = (ws: string): string | null => {
  try { return readFileSync(valueFileOf(ws), "utf8"); } catch { return null; }
};

/** What is wrong with a value, each fault as a line; none where it names its KPIs or a `noKpi`, and its why. */
export function valueFaults(value: unknown): string[] {
  if (!isObject(value)) return ["is not a JSON object"];
  const out: string[] = [];
  if (!listOfWords(value.kpis)) out.push("names no `kpis` list (a list of KPI codes, empty where `noKpi` says why none)");
  const noKpi = value.noKpi === undefined ? null : value.noKpi;
  if (noKpi !== null && !words(noKpi)) out.push("has a `noKpi` that is not words or null");
  else if (listOfWords(value.kpis) && !value.kpis.length && noKpi === null) out.push("names no KPI and has no `noKpi`: a workstream moves a KPI, or says in words why it moves none");
  else if (listOfWords(value.kpis) && value.kpis.length && noKpi !== null) out.push("names KPIs and a `noKpi` both: it is one or the other");
  if (!words(value.why)) out.push("carries no one line of `why`");
  if (value.arcs !== undefined) {
    if (!isObject(value.arcs)) out.push("has `arcs` that is not a map of an arc to its KPIs");
    else for (const [arc, held] of Object.entries(value.arcs)) {
      if (!isObject(held) || !listOfWords(held.kpis)) out.push(`has an entry for ${arc} that names no \`kpis\` list`);
      else if (listOfWords(value.kpis)) {
        const outside = held.kpis.filter((code) => !(value.kpis as string[]).includes(code));
        if (outside.length) out.push(`has ${arc} naming ${outside.join(", ")}, which the workstream's \`kpis\` does not hold`);
      }
    }
  }
  return out;
}

/** The value as the file holds it, or null where the file is absent or does not read. */
export function readValue(ws: string): Value | null {
  const text = valueText(ws);
  if (text === null) return null;
  try {
    const read = JSON.parse(text) as unknown;
    return isObject(read) ? ({ arcs: {}, noKpi: null, ...read } as unknown as Value) : null;
  } catch { return null; }
}

/** The arc a workstream's value lines are logged on: its ideate arc, else its first. Null where it holds no arc. */
const logArcOf = (ws: string): string | null => {
  const arcs = arcIdsOf(ws);
  return arcs.includes("ideate") ? "ideate" : arcs[0] ?? null;
};

/** Every hash the workstream's logs say a command wrote the file with. */
function writtenHashes(ws: string): Set<string> {
  const out = new Set<string>();
  for (const arc of arcIdsOf(ws))
    for (const raw of readJsonl(logFileOf(ws, arc))) {
      const line = raw as { kind?: unknown; sha?: unknown } | null;
      if (line && line.kind === "value" && typeof line.sha === "string") out.add(line.sha);
    }
  return out;
}

/**
 * Writes the value file and logs it, so a later read can tell a command wrote it. Throws where the workstream holds no arc to log on, or the value does not read.
 * `note` is the words the log line carries.
 */
export function writeValue(ws: string, value: Value, note: string | null): void {
  const faults = valueFaults(value);
  if (faults.length) throw new Error(`the value ${faults.join("; ")}`);
  const arc = logArcOf(ws);
  if (!arc) throw new Error("the workstream holds no arc to log the value on");
  const ordered = { kpis: value.kpis, noKpi: value.noKpi ?? null, why: value.why, arcs: value.arcs ?? {} };
  const text = `${JSON.stringify(ordered, null, 2)}\n`;
  writeWhole(valueFileOf(ws), text);
  logEvent(ws, arc, "value", null, note, { sha: hashOf(text) });
}

/** The refusals of rule 623: no value file, one that does not read, one that names nothing, and one written by hand. Empty where the workstream says what it is for. */
export function valueFindings(ws: string): string[] {
  // A workstream with no arc yet has nowhere to log the value: `workstream open` makes its two arcs first.
  if (!arcIdsOf(ws).length) return [];
  const text = valueText(ws);
  if (text === null) return ["has no `value.json`: `spn-devex workstream value set <workstream> --kpis <CODE>,… --why \"…\"` or `--no-kpi \"…\"` in place of `--kpis`, writes it (RULE.DEVEX.WORKSPACE.623)"];
  let read: unknown;
  try { read = JSON.parse(text); } catch { return ["has a `value.json` that does not read as JSON: `workstream value set` writes it (RULE.DEVEX.WORKSPACE.623)"]; }
  const faults = valueFaults(read);
  if (faults.length) return faults.map((fault) => `has a \`value.json\` that ${fault} (RULE.DEVEX.WORKSPACE.623)`);
  if (!writtenHashes(ws).has(hashOf(text)))
    return ["has a `value.json` that no `workstream value set` wrote: it was edited by hand, and the command writes it again (RULE.DEVEX.WORKSPACE.623)"];
  return [];
}

/** The workspace a workstream folder sits in: `<root>/.spndevex/workstreams/<state>/<folder>`. */
const rootOfWs = (ws: string): string => dirname(dirname(dirname(dirname(ws))));

/** The refusals of rule 624, as the close gate reads them. */
export function closeValueFindings(ws: string): string[] {
  const value = readValue(ws);
  if (!value) return ["names no KPI: it has no readable `value.json`, and the close gate refuses a workstream with no KPI and no `noKpi` (RULE.DEVEX.WORKSPACE.624)"];
  const out: string[] = [];
  const kpis = Array.isArray(value.kpis) ? value.kpis : [];
  const noKpi = value.noKpi ?? null;
  if (!kpis.length && !words(noKpi)) out.push("names no KPI and has no `noKpi` (RULE.DEVEX.WORKSPACE.624)");
  const catalogue = kpiCatalogue(rootOfWs(ws));
  if (catalogue) for (const fault of codeFaults(kpis, catalogue)) out.push(`${fault}, and the close gate refuses a code the catalogue no longer has (RULE.DEVEX.WORKSPACE.624)`);
  for (const [arc, held] of Object.entries(value.arcs ?? {})) {
    const own = Array.isArray(held?.kpis) ? held.kpis : [];
    const outside = own.filter((code) => !kpis.includes(code));
    if (outside.length) out.push(`${arc} names ${outside.join(", ")}, which the workstream does not (RULE.DEVEX.WORKSPACE.624)`);
    const lines = readJsonl(logFileOf(ws, arc)) as Array<{ kind?: string; note?: unknown; afterDecided?: unknown } | null>;
    const changes = lines.filter((line) => line?.kind === "kpis");
    if (own.length && !changes.length) { out.push(`${arc} names KPIs with no \`kpis\` line on its log: \`workstream arc edit ${arc} --kpis <CODE,CODE>\` writes it (RULE.DEVEX.WORKSPACE.624)`); continue; }
    if (changes.some((line) => line?.afterDecided === true && !words(line.note)) && !changes.some((line) => words(line?.note)))
      out.push(`${arc} had its KPIs changed after DECIDED with no words from the developer (RULE.DEVEX.WORKSPACE.624)`);
  }
  return out;
}

/** Throws where a code is unknown or retired, naming it and the nearest live code. With no catalogue in the workspace it throws too: a KPI can be named only from one. */
export function assertKpis(root: string, codes: readonly string[]): void {
  const catalogue = kpiCatalogue(root);
  if (!catalogue) throw new Error("finds no KPI catalogue in the workspace (`data/company/catalogue.data.json` of the workspace repository)");
  const faults = codeFaults(codes, catalogue);
  if (faults.length) throw new Error(faults.join("; "));
}

/**
 * Sets one arc's KPIs, in the value file and on the arc's log. `add` also adds them to the workstream's own list (and clears its `noKpi`). Throws a message where it
 * cannot: no value file, no such arc, a code the catalogue lacks or has retired, a code outside the workstream's list without `add`, or a change to an arc
 * that was decided (or, with `add`, to a workstream any arc of which was decided) with no words from the developer.
 */
export function setArcKpis(ws: string, arc: string, kpis: string[], add: boolean, wordsGiven: string | null): void {
  const data = readArc(ws, arc);
  if (!data) throw new Error(`finds no arc ${arc}`);
  const value = readValue(ws);
  if (!value) throw new Error("finds no `value.json` to name KPIs against: `workstream value set` writes the workstream's KPIs first");
  assertKpis(rootOfWs(ws), kpis);
  const held = Array.isArray(value.kpis) ? value.kpis : [];
  const outside = kpis.filter((code) => !held.includes(code));
  if (outside.length && !add) throw new Error(`keeps ${arc}: ${outside.join(", ")} ${outside.length > 1 ? "are" : "is"} not among the workstream's KPIs, so an arc's KPIs are a subset of them — add \`--add\` to put ${outside.length > 1 ? "them" : "it"} on the workstream too`);
  const decided = everDecided(data, readJsonl(logFileOf(ws, arc)));
  const anyDecided = arcIdsOf(ws).some((one) => { const other = readArc(ws, one); return other ? everDecided(other, readJsonl(logFileOf(ws, one))) : false; });
  if ((decided || (outside.length > 0 && anyDecided)) && !words(wordsGiven))
    throw new Error(`keeps ${arc}: its KPIs change after DECIDED, so the change carries the developer's words — add \`--words "<the developer's words>"\` (RULE.DEVEX.WORKSPACE.624)`);
  const was = value.arcs?.[arc]?.kpis ?? [];
  writeValue(ws, { ...value, kpis: outside.length ? [...held, ...outside] : held, noKpi: outside.length ? null : value.noKpi ?? null,
    arcs: { ...(value.arcs ?? {}), [arc]: { kpis } } }, wordsGiven);
  logEvent(ws, arc, "kpis", null, wordsGiven, { from: was, to: kpis, added: outside, afterDecided: decided });
}

export const hasValueFile = (ws: string): boolean => existsSync(valueFileOf(ws));
