// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § A workstream says what it is for (RULE.DEVEX.WORKSPACE.623)
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
//   spn-devex workstream value set <workstream> (--kpis <CODE>,… --how <CODE>="A … so …" [--expected <CODE>=<n> | --expected-text <CODE>="…"] [--basis <CODE>="…"] | --no-kpi "<why none>") --why "<one line>" [--words "<the developer's words>"]
//
// The one writer of a workstream's `value.json`. A workstream names the KPIs it expects to move, from the workspace's catalogue, or says in words why it moves none;
// never both. Once an arc has been decided, a change to the KPIs carries the developer's words.

import { basename } from "node:path";
import { type Action, VALUE, UsageFault, readWords } from "../../../../../plugin-support-lib/src/lib/command.ts";
import { arcIdsOf, everDecided, logFileOf, readArc, readJsonl, workspaceOf } from "../../lib/workstream.ts";
import { assertKpis, codesOf, readValue, valueFaults, writeValue } from "../../lib/workstream-value.ts";
import { afterWrite, kpiLinesFrom, listOf, workstreamNamed } from "./_shared.ts";

export const describe = "a workstream's value file: the KPIs it expects to move, or why it moves none, and one line of why";

function set(args: string[]): number {
  const words = readWords(args, { kpis: VALUE, how: VALUE, expected: VALUE, "expected-text": VALUE, basis: VALUE, "no-kpi": VALUE, why: VALUE, words: VALUE });
  const [ref, ...more] = words.paths;
  if (more.length) throw new UsageFault("takes one workstream.");
  const ws = workstreamNamed(ref);
  const kpis = listOf(words, "kpis");
  const noKpi = words.given("no-kpi") ? words.value("no-kpi")!.trim() : null;
  const why = words.value("why")?.trim() ?? "";
  if (kpis !== null && noKpi !== null) throw new UsageFault("takes `--kpis` or `--no-kpi`, not both: a workstream moves a KPI, or says why it moves none.");
  if ((kpis === null || !kpis.length) && !noKpi) throw new UsageFault("needs `--kpis <CODE>,…` or `--no-kpi \"<why none>\"`: a workstream moves a KPI, or says why it moves none.");
  if (!why) throw new UsageFault("needs `--why \"<one line>\"`.");
  const root = workspaceOf();
  if (!root) throw new UsageFault("runs inside a workspace.");
  try { assertKpis(root, kpis ?? []); } catch (thrown) { throw new UsageFault(`${(thrown as Error).message}.`); }
  const lines = kpiLinesFrom(words, kpis ?? []);
  const held = readValue(ws);
  const next = { kpis: lines, noKpi, why, arcs: held?.arcs ?? {} };
  const nextCodes = codesOf(next.kpis);
  const lost = Object.entries(next.arcs).flatMap(([arc, one]) => (one.kpis ?? []).filter((code) => !nextCodes.includes(code)).map((code) => `${arc} names ${code}`));
  if (lost.length) throw new UsageFault(`keeps the value: ${lost.join(", ")}, which the new KPIs drop — change the arc first with \`workstream arc edit <arc> --kpis …\`.`);
  const changed = held !== null && (JSON.stringify(held.kpis ?? []) !== JSON.stringify(next.kpis) || (held.noKpi ?? null) !== noKpi);
  const anyDecided = arcIdsOf(ws).some((arc) => { const data = readArc(ws, arc); return data ? everDecided(data, readJsonl(logFileOf(ws, arc))) : false; });
  if (changed && anyDecided && !words.value("words")?.trim())
    throw new UsageFault("keeps the value: an arc was decided, so a change to the KPIs carries the developer's words — add `--words \"<the developer's words>\"`.");
  const faults = valueFaults(next);
  if (faults.length) throw new UsageFault(`writes no value: it ${faults.join("; ")}.`);
  try { writeValue(ws, next, words.value("words")); } catch (thrown) { throw new UsageFault(`${(thrown as Error).message}.`); }
  console.log(`ok · ${basename(ws)} · value written · ${nextCodes.length ? nextCodes.join(", ") : `no KPI: ${noKpi}`}`);
  for (const line of afterWrite(ws)) console.log(line);
  return 0;
}

export const actions: Record<string, Action> = {
  set: { describe: "write the workstream's KPIs (or why none) and one line of why", usage: "<workstream> (--kpis <CODE>,… --how <CODE>=\"A … so …\" [--expected <CODE>=<n> | --expected-text <CODE>=\"…\"] [--basis <CODE>=\"…\"] | --no-kpi \"…\") --why \"…\" [--words \"…\"]", run: set },
};
