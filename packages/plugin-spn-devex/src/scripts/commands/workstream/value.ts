// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § A workstream says what it is for (RULE.DEVEX.WORKSPACE.623)
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
//   spn-devex workstream value set <workstream> --stream BUILD|RUN|LEVERAGE --product <code>,… --bet <bet>,… --why "<one line>" [--note "<words>"]
//
// The one writer of a workstream's `value.json`. A list says `none` where it is empty.

import { type Action, VALUE, UsageFault, readWords } from "../../../../../plugin-support-lib/src/lib/command.ts";
import { STREAMS, readValue, valueFaults, writeValue, type Stream } from "../../lib/workstream-value.ts";
import { afterWrite, listOf, workstreamNamed } from "./_shared.ts";
import { basename } from "node:path";

export const describe = "a workstream's value file: its stream, products, bets and one line of why";

function set(args: string[]): number {
  const words = readWords(args, { stream: STREAMS, product: VALUE, bet: VALUE, why: VALUE, note: VALUE });
  const [ref, ...more] = words.paths;
  if (more.length) throw new UsageFault("takes one workstream.");
  const ws = workstreamNamed(ref);
  const stream = words.value("stream");
  const products = listOf(words, "product");
  const bets = listOf(words, "bet");
  const why = words.value("why")?.trim() ?? "";
  if (!stream || !products || !bets || !why)
    throw new UsageFault("needs `--stream BUILD|RUN|LEVERAGE`, `--product <code>,…`, `--bet <bet>,…` and `--why \"<one line>\"`, each list saying `none` where it is empty.");
  const held = readValue(ws);
  const value = { stream: stream as Stream, products, bets, why, arcs: held?.arcs ?? {} };
  const faults = valueFaults(value);
  if (faults.length) throw new UsageFault(`writes no value: it ${faults.join("; ")}.`);
  try { writeValue(ws, value, words.value("note")); } catch (thrown) { throw new UsageFault(`${(thrown as Error).message}.`); }
  console.log(`ok · ${basename(ws)} · value written · ${stream} · ${products.length} product(s) · ${bets.length} bet(s)`);
  for (const line of afterWrite(ws)) console.log(line);
  return 0;
}

export const actions: Record<string, Action> = {
  set: { describe: "write the workstream's stream, products, bets and one line of why", usage: "<workstream> --stream BUILD|RUN|LEVERAGE --product <code>,… --bet <bet>,… --why \"…\" [--note \"…\"]", run: set },
};
