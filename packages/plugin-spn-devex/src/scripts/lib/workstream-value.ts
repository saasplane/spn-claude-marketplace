// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § A workstream says what it is for
//           RULE.DEVEX.WORKSPACE.623, each workstream carries a `value.json`, written only by `workstream value set`, naming its stream, its products, its bets and one line of why
//           RULE.DEVEX.WORKSPACE.624, the close gate refuses a workstream with no stream, a BUILD with no product or bet, and a retag after DECIDED with no note
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// A workstream's value file and the reads of it. The file is
//
//   { "stream": "BUILD", "products": ["platform"], "bets": ["platform/activation-first-week"], "why": "…",
//     "arcs": { "N003": { "stream": "LEVERAGE", "reason": "…" } } }
//
// WHO WROTE IT IS READ BACK FROM THE LOG, NOT FROM THE FILE. Each write of the file logs a `value` line on the workstream's first arc, holding
// the hash of the file as written; a file whose hash no `value` line holds was edited by hand (RULE.DEVEX.WORKSPACE.623). A retag of one arc
// also logs a `retag` line on that arc, with the developer's words where the arc had been decided (RULE.DEVEX.WORKSPACE.624).

import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { arcIdsOf, everDecided, logEvent, logFileOf, readArc, readJsonl, writeWhole } from "./workstream.ts";

export const VALUE_FILE = "value.json";
/** The one list of streams: BUILD a customer can experience, RUN keeps it running, LEVERAGE makes the work faster or cheaper. No other bucket. */
export const STREAMS = ["BUILD", "RUN", "LEVERAGE"] as const;
export type Stream = (typeof STREAMS)[number];
export type ArcStream = { stream: Stream; reason: string };
export type Value = { stream: Stream; products: string[]; bets: string[]; why: string; arcs: Record<string, ArcStream> };

export const valueFileOf = (ws: string): string => join(ws, VALUE_FILE);
const hashOf = (text: string): string => createHash("sha256").update(text).digest("hex");
const isObject = (value: unknown): value is Record<string, unknown> => !!value && typeof value === "object" && !Array.isArray(value);
const words = (value: unknown): value is string => typeof value === "string" && value.trim() !== "";
const listOfWords = (value: unknown): value is string[] => Array.isArray(value) && value.every(words);

/** The file's text, or null where the workstream has none. */
export const valueText = (ws: string): string | null => {
  try { return readFileSync(valueFileOf(ws), "utf8"); } catch { return null; }
};

/** What is wrong with a value, each fault as a line; none where it names its stream, products, bets and why. */
export function valueFaults(value: unknown): string[] {
  if (!isObject(value)) return ["is not a JSON object"];
  const out: string[] = [];
  if (!(STREAMS as readonly string[]).includes(String(value.stream))) out.push(`names no stream: \`stream\` is ${STREAMS.join(", ")}, and no other bucket`);
  if (!listOfWords(value.products)) out.push("names no `products` list (a list of product codes, empty where none)");
  if (!listOfWords(value.bets)) out.push("names no `bets` list (a list of bets from a product's Goals page, empty where none)");
  if (!words(value.why)) out.push("carries no one line of `why`");
  if (value.arcs !== undefined) {
    if (!isObject(value.arcs)) out.push("has `arcs` that is not a map of an arc to its stream and reason");
    else for (const [arc, held] of Object.entries(value.arcs)) {
      if (!isObject(held) || !(STREAMS as readonly string[]).includes(String(held.stream)) || !words(held.reason))
        out.push(`has an override for ${arc} that names no stream or no reason`);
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
    return isObject(read) ? ({ arcs: {}, ...read } as unknown as Value) : null;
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
  const ordered = { stream: value.stream, products: value.products, bets: value.bets, why: value.why, arcs: value.arcs ?? {} };
  const text = `${JSON.stringify(ordered, null, 2)}\n`;
  writeWhole(valueFileOf(ws), text);
  logEvent(ws, arc, "value", null, note, { sha: hashOf(text) });
}

/** The refusals of rule 623: no value file, one that does not read, one that names nothing, and one written by hand. Empty where the workstream says what it is for. */
export function valueFindings(ws: string): string[] {
  // A workstream with no arc yet has nowhere to log the value: `workstream open` makes its two arcs first.
  if (!arcIdsOf(ws).length) return [];
  const text = valueText(ws);
  if (text === null) return ["has no `value.json`: `spn-devex workstream value set <workstream> --stream BUILD|RUN|LEVERAGE --product … --bet … --why \"…\"` writes it (RULE.DEVEX.WORKSPACE.623)"];
  let read: unknown;
  try { read = JSON.parse(text); } catch { return ["has a `value.json` that does not read as JSON: `workstream value set` writes it (RULE.DEVEX.WORKSPACE.623)"]; }
  const faults = valueFaults(read);
  if (faults.length) return faults.map((fault) => `has a \`value.json\` that ${fault} (RULE.DEVEX.WORKSPACE.623)`);
  if (!writtenHashes(ws).has(hashOf(text)))
    return ["has a `value.json` that no `workstream value set` wrote: it was edited by hand, and the command writes it again (RULE.DEVEX.WORKSPACE.623)"];
  return [];
}

/** The refusals of rule 624, as the close gate reads them: no stream, a BUILD with no product or bet, and a retag after DECIDED with no note in the developer's words. */
export function closeValueFindings(ws: string): string[] {
  const value = readValue(ws);
  if (!value) return ["carries no stream: it has no readable `value.json`, and the close gate refuses a workstream with no stream (RULE.DEVEX.WORKSPACE.624)"];
  const out: string[] = [];
  if (!(STREAMS as readonly string[]).includes(String(value.stream))) out.push("carries no stream (BUILD, RUN or LEVERAGE) (RULE.DEVEX.WORKSPACE.624)");
  if (value.stream === "BUILD" && (!Array.isArray(value.products) || !value.products.length || !Array.isArray(value.bets) || !value.bets.length))
    out.push("is BUILD and names no product or no bet: a BUILD workstream says which product it serves and which bet it moves (RULE.DEVEX.WORKSPACE.624)");
  for (const [arc, held] of Object.entries(value.arcs ?? {})) {
    const lines = readJsonl(logFileOf(ws, arc)) as Array<{ kind?: string; note?: unknown; to?: unknown; afterDecided?: unknown } | null>;
    const retags = lines.filter((line) => line?.kind === "retag" && line.to === held.stream);
    if (!retags.length) { out.push(`${arc} is tagged ${held.stream} with no retag on its log: \`workstream arc edit ${arc} --stream ${held.stream} --reason "…"\` writes it (RULE.DEVEX.WORKSPACE.624)`); continue; }
    if (retags.some((line) => line?.afterDecided === true && !words(line.note)) && !retags.some((line) => words(line?.note)))
      out.push(`${arc} was retagged after DECIDED with no note in the developer's words (RULE.DEVEX.WORKSPACE.624)`);
  }
  return out;
}

/**
 * Retags one arc: its stream and the one line of why, in the value file and on the arc's log. Throws a message where it cannot: no value file yet, no such arc,
 * a stream that is none of the three, no reason, or an arc already decided with no note in the developer's words.
 */
export function retagArc(ws: string, arc: string, stream: string, reason: string, note: string | null): void {
  if (!(STREAMS as readonly string[]).includes(stream)) throw new Error(`takes \`--stream\` from ${STREAMS.join(" · ")}, and \`${stream}\` is none of them`);
  if (!reason.trim()) throw new Error("takes the one line of reason for the retag: `--reason \"…\"`");
  const data = readArc(ws, arc);
  if (!data) throw new Error(`finds no arc ${arc}`);
  const value = readValue(ws);
  if (!value) throw new Error("finds no `value.json` to retag against: `workstream value set` writes the workstream's stream first");
  const decided = everDecided(data, readJsonl(logFileOf(ws, arc)));
  if (decided && !words(note)) throw new Error(`keeps ${arc}: it was decided, so a retag carries the developer's words — add \`--note "<the developer's words>"\` (RULE.DEVEX.WORKSPACE.624)`);
  const was = value.arcs?.[arc]?.stream ?? value.stream;
  writeValue(ws, { ...value, arcs: { ...(value.arcs ?? {}), [arc]: { stream: stream as Stream, reason: reason.trim() } } }, note);
  logEvent(ws, arc, "retag", null, note, { from: was, to: stream, reason: reason.trim(), afterDecided: decided });
}

export const hasValueFile = (ws: string): boolean => existsSync(valueFileOf(ws));
