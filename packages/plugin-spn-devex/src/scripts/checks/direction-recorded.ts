// RESTATES: spn-foundation docs/04-capabilities/01-devex/03-agent/01-agent/02-review-gates.md § A proposal marks each of its parts Today, Decided
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// A direction the developer gives is recorded as a question already answered in the reply that quotes it (F4.19, RULE.DEVEX.WORKSPACE.791): short form, no options, one command for a batch. This check reads a reply
// in a workspace whose workstreams dataset holds DOMAINS workstreams, finds the developer's words it quotes as a direction, and looks each one up in the decisions' `words`.
// A quote no decision holds is sent back once; the reply that follows is let through, so a window that cannot record is never held. Study basis 12-26 E33: of 28 quoted
// directions on 12-26, at least 23 left no record.
//
//   called by: events/stop.ts, on a main window's reply

import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

/** A sentence that gives the quote as the developer's: they said it, asked it, directed it, or it is their direction or their words. */
const CUE = /\b(?:you|the developer|developer|they)\s+(?:said|asked|wrote|told|directed|answered|replied|decided|wants?)\b|\b(?:your|their)\s+(?:direction|words|answer|correction)\b|\bdirection\b|\bcorrection\b/i;
const QUOTE = /"([^"\n]{15,})"|\u201c([^\u201d\n]{15,})\u201d/g;

const plain = (text: string): string => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();

/** The quoted directions of a reply: quotes of three words or more, in a sentence that gives them as the developer's. */
export function quotedDirections(reply: string): string[] {
  const prose = reply.replace(/```[\s\S]*?```/g, "");
  const out: string[] = [];
  for (const sentence of prose.split(/(?<=[.!?])\s+|\n+/)) {
    if (!CUE.test(sentence)) continue;
    for (const match of sentence.matchAll(QUOTE)) {
      const said = (match[1] ?? match[2]).trim();
      if (said.split(/\s+/).length >= 3) out.push(said);
    }
  }
  return out;
}

/** The words of every active decision the dataset holds; empty where it holds none. */
export function decisionWords(records: string): string[] {
  let names: string[] = [];
  try { names = readdirSync(join(records, "workstreams-decision")).filter((name) => name.endsWith(".json")); } catch { return []; }
  return names.flatMap((name) => { try { const one = JSON.parse(readFileSync(join(records, "workstreams-decision", name), "utf8")); return one.isActive === false ? [] : [plain(String(one.words ?? ""))]; } catch { return []; } });
}

/** Whether the dataset holds a workstream that is open (every workstream of the dataset is one of records): the only workspaces this check reads. */
export function hasOpenRecordWorkstream(records: string): boolean {
  try {
    return readdirSync(join(records, "workstreams-workstream")).filter((name) => name.endsWith(".json")).some((name) => {
      try { const one = JSON.parse(readFileSync(join(records, "workstreams-workstream", name), "utf8")); return one.status === "OPEN"; } catch { return false; }
    });
  } catch { return false; }
}

/** The quoted directions no decision holds: a decision holds a quote when its words and the quote contain one another. */
export function unrecordedDirections(reply: string, held: readonly string[]): string[] {
  return quotedDirections(reply).filter((said) => { const one = plain(said); return !held.some((words) => words !== "" && (words.includes(one) || one.includes(words))); });
}

/** The finding, in the stop hook's shape, or none. */
export function checkDirectionRecorded(reply: string, records: string | null): Array<{ check: string; message: string }> {
  if (records === null || !hasOpenRecordWorkstream(records)) return [];
  const missing = unrecordedDirections(reply, decisionWords(records));
  if (!missing.length) return [];
  return [{ check: "direction-recorded", message:
    `This reply quotes ${missing.length === 1 ? "a direction" : `${missing.length} directions`} no decision holds: "${missing[0].slice(0, 120)}". Every direction, answer or correction is a decision in the reply that quotes it: ` +
    "record each as a question already answered: `spn-devex workstream decision add <workstream> --kind QUESTION --answered --words \"…\" --binds Q<n>`, or `decision add <workstream> --file <file>` for several (lines `quote | binds`; no options, `landedIn` null until the release it rides), then say so." }];
}
