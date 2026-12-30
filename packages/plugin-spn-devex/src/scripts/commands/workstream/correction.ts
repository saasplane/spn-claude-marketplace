// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § A review's findings and the developer's corrections are records
//           docs/04-capabilities/01-devex/03-agent/01-agent/01-agent.md § The agent loads what the work needs
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
//   spn-devex workstream correction write <workstream>/<arc> --said "…" --answered-by book|code|review|none --ref <file[:line]> --work <kind>
//       [--owner <path> --reason "…" --scope NONE|PRODUCT|STACK|BOOK --strength RULE|GUIDANCE --breaks <owners>]
//
//   spn-devex workstream correction add <workstream> …     (a DOMAINS workstream: one line of its part of the `workstreams-correction` log)
//
// A correction the developer makes on something the book, the code or a saved review already answered is one line on the arc's log.
// The command prints the work map's row, or the reference, that should have held the answer, so the agent amends it in the same work.
// `none` records a decision nothing had answered, and does not count.
//
// A CORRECTION IS RECORDED IN TWO PARTS (RULE.DEVEX.AGENT.223). (1) The specific change and its OWNER: the app, site or repository it lands in,
// and nowhere else; a partner never inherits SaaS Plane's own words or layout. (2) The REASON, with three answers: does it hold beyond
// this owner (no is scope NONE: stop, a decision of that owner, and nothing is suggested for the book or the plugins); if yes its SCOPE, at the
// highest node that owns it (BOOK for every builder, STACK for a stack repository's apps, PRODUCT for a product's docs and apps); and its
// STRENGTH (a RULE with a check when it can fail, GUIDANCE when it is judgment). A backwards pass runs only over the owners the reason
// breaks today (`--breaks`). The five flags are optional: a correction written without them reads as it did, a book rule, a plugin check and
// a backwards pass; that line now holds on its own only where the scope is BOOK and the strength is RULE.

import { type Action, VALUE, UsageFault, readWords } from "../../../../../plugin-support-lib/src/lib/command.ts";
import { arcIdsOf, logEvent, logLinesOf } from "../../lib/workstream.ts";
import { ANSWERED_BY, CORRECTION_KIND, RECORD_VERSION, type LogLine } from "../../lib/workstream-schema.ts";
import { mapRows, rowOf } from "../../lib/work-map.ts";
import { arcNamed } from "./_shared.ts";
import { SUPPORT_PIN, all, appendLog, supportAtLeast, writer } from "../../lib/workstream-records.ts";
import { loopEvent } from "../../lib/loop-log.ts";
import { THINGS } from "../../lib/loop-things.ts";
import { workspaceRoot } from "../../../../../plugin-support-lib/src/lib/timing.ts";

/** Where a correction's reason holds: nowhere past its owner, a product, a stack, or the whole book. */
export const SCOPES = ["NONE", "PRODUCT", "STACK", "BOOK"] as const;
/** How firmly it holds: a rule with a check when it can fail, guidance when it is judgment. */
export const STRENGTHS = ["RULE", "GUIDANCE"] as const;
/** Where each scope is written, at the highest node that owns it. */
const WHERE: Record<string, string> = {
  PRODUCT: "the product's own docs, for its apps, at the highest node of the product that owns it; never the book",
  STACK: "the stack repository's docs, for the apps of that stack; never the book's general rules",
  BOOK: "the book chapter that owns it, for every builder",
};

export const describe = "a correction the developer made on something already answered, logged and counted";

/** The corrections an arc's log holds, counted by what answered each; `none` is listed and does not count. */
export type Corrections = { total: number; book: number; code: number; review: number; none: number };

/** The corrections of every arc of a workstream. */
export function correctionsOf(ws: string): Corrections {
  const out: Corrections = { total: 0, book: 0, code: 0, review: 0, none: 0 };
  for (const arc of arcIdsOf(ws))
    for (const line of logLinesOf(ws, arc) as LogLine[]) {
      if (line?.kind !== CORRECTION_KIND) continue;
      const by = String(line.answeredBy) as keyof Omit<Corrections, "total">;
      if (!(by in out)) continue;
      out[by] += 1;
      if (by !== "none") out.total += 1;
    }
  return out;
}

function write(args: string[]): number {
  const words = readWords(args, { said: VALUE, "answered-by": ANSWERED_BY, ref: VALUE, work: VALUE, step: VALUE, thing: THINGS, owner: VALUE, reason: VALUE, scope: SCOPES, strength: STRENGTHS, breaks: VALUE, "reply-kind": VALUE });
  if (words.paths.length !== 1) throw new UsageFault("takes one arc: `correction write <workstream>/<arc> --said \"…\" --answered-by book|code|review|none --ref <file[:line]> --work <kind>`.");
  const { ws, arc } = arcNamed(words.paths[0]);
  const said = words.value("said");
  const by = words.value("answered-by");
  const ref = words.value("ref");
  const work = words.value("work");
  if (!said?.trim() || !by || !ref?.trim() || !work?.trim()) throw new UsageFault("needs `--said`, `--answered-by`, `--ref` and `--work`: what you said, what answered it, the file and line, and the kind of work.");
  const rows = mapRows();
  const row = rowOf(rows, work);
  if (!row) throw new UsageFault(`finds no kind of work \`${work}\` in the work map: ${rows.map((one) => one.work).join(", ")}.`);
  const scope = words.value("scope") as (typeof SCOPES)[number] | null;
  const strength = words.value("strength") as (typeof STRENGTHS)[number] | null;
  const owner = words.value("owner");
  const reason = words.value("reason");
  const breaks = words.value("breaks");
  // THE TWO PARTS: a scope needs its owner and its reason, and a scope past NONE needs its strength.
  if (scope && (!owner?.trim() || !reason?.trim())) throw new UsageFault("a `--scope` needs `--owner <path>` (where the change lands, and nowhere else) and `--reason \"…\"` (does it hold beyond this owner, and why).");
  if (scope && scope !== "NONE" && !strength) throw new UsageFault("a `--scope` past NONE needs `--strength RULE|GUIDANCE`: a rule with a check when it can fail, guidance when it is judgment.");
  if (!scope && (owner || reason || strength || breaks)) throw new UsageFault("`--owner`, `--reason`, `--strength` and `--breaks` go with a `--scope NONE|PRODUCT|STACK|BOOK`.");
  logEvent(ws, arc, CORRECTION_KIND, null, said, { answeredBy: by, ref, work, ...(words.value("reply-kind") ? { replyKind: words.value("reply-kind") } : {}), ...(scope ? { owner, reason, scope, ...(strength ? { strength } : {}), ...(breaks ? { breaks } : {}) } : {}) });
  // A CORRECTION COUNTS AGAINST THE KIND OF REPLY IT CORRECTED (`--reply-kind answer|proposal|…`), so the loop log shows which kind slips.
  if (words.value("reply-kind")) loopEvent(workspaceRoot(process.cwd()), undefined, `${ws.split("/").pop() ?? ws}/${arc}`, { step: "escape", event: "correction-reply", kind: words.value("reply-kind") ?? "", path: ref });
  // THE SCOPE IS ON THE LOOP STREAM, so the escape rate can be read by how far a correction reaches.
  if (scope) loopEvent(workspaceRoot(process.cwd()), undefined, `${ws.split("/").pop() ?? ws}/${arc}`, { step: "escape", event: "correction-scope", kind: scope, path: owner ?? ref, ...(strength ? { outcome: strength } : {}) });
  // AN ESCAPE IS RECORDED ONLY HERE, from the step the developer's correction says should have caught it, and never guessed (RULE.DEVEX.AGENT.213).
  const step = words.value("step");
  const thing = words.value("thing");
  // WITH `--thing` IT IS ALSO A SLIP OF THAT THING: an act on it that passed its gate and its proof and was still wrong (RULE.DEVEX.AGENT.217).
  if (step === "read" || step === "discuss" || step === "write" || step === "prove" || thing)
    loopEvent(workspaceRoot(process.cwd()), undefined, `${ws.split("/").pop() ?? ws}/${arc}`, { step: "escape", event: "correction", kind: step ?? "", path: ref, ...(thing ? { thing } : {}) });
  const counts = correctionsOf(ws);
  if (by === "none") console.log("logged · decided by nothing written · does not count");
  else {
    console.log(`logged · answered by the ${by} · counts as 1 (${counts.total} for the workstream)`);
    if (scope === "NONE") {
      // It does not hold beyond its owner: a decision of that owner, so nothing is suggested for the book or the plugins.
      console.log(`scope NONE · a decision of ${owner} · no book or plugin change is suggested, and no backwards pass runs`);
    } else {
      console.log(`amend now: refs/devex/agent/work-map.md row ${row.work} (Learned), or the reference that restates ${ref}`);
      if (!scope) console.log(`then: the book rule, the plugin check, and a backwards pass over every file of this kind of work that already holds what you corrected (${row.work})`);
      else {
        console.log(`scope ${scope} · write it in ${WHERE[scope]} · landed in ${owner}, and nowhere else`);
        console.log(scope === "BOOK" && strength === "RULE"
          ? `then: the book rule, the plugin check, and a backwards pass ${breaks ? `over ${breaks}` : "over the owners the reason breaks today (name them with --breaks)"}`
          : `then: ${strength === "RULE" ? "a rule with a check where it can fail, at that scope" : "guidance, with no check, at that scope"}, and a backwards pass ${breaks ? `over ${breaks} only` : "only over the owners the reason breaks today (name them with --breaks)"}`);
      }
    }
  }
  return 0;
}

/**
 * A correction on a DOMAINS workstream: one line of the workstream's part of the corrections log (`workstreams-correction/<workstream>.jsonl`), the contract's members and no
 * other. Support 30.0.1 adds the `WORKSTREAMS_CORRECTION` type, so the verb writes it once the plugin pins that release or its dev build (`SUPPORT_PIN`, 30.0.1). The arc shape's `write` above keeps a correction of an old arc-shaped workstream.
 */
function add(args: string[]): number {
  const words = readWords(args, { said: VALUE, "answered-by": ANSWERED_BY, ref: VALUE, work: VALUE, decision: VALUE, owner: VALUE, reason: VALUE, scope: SCOPES, strength: STRENGTHS, breaks: VALUE });
  const [workstream, ...more] = words.paths;
  if (!workstream || more.length) throw new UsageFault("takes one workstream, as its dataset id.");
  const said = words.value("said"), by = words.value("answered-by"), ref = words.value("ref"), work = words.value("work");
  if (!said?.trim() || !by || !ref?.trim() || !work?.trim()) throw new UsageFault("needs `--said`, `--answered-by`, `--ref` and `--work`: what you said, what answered it, the file and line, and the kind of work.");
  const rows = mapRows();
  if (!rowOf(rows, work)) throw new UsageFault(`finds no kind of work \`${work}\` in the work map: ${rows.map((one) => one.work).join(", ")}.`);
  const scope = words.value("scope") as (typeof SCOPES)[number] | null, strength = words.value("strength"), owner = words.value("owner"), reason = words.value("reason"), breaks = words.value("breaks");
  if (scope && (!owner?.trim() || !reason?.trim())) throw new UsageFault("a `--scope` needs `--owner <path>` and `--reason \"…\"`.");
  if (scope && scope !== "NONE" && !strength) throw new UsageFault("a `--scope` past NONE needs `--strength RULE|GUIDANCE`.");
  if (!scope && (owner || reason || strength || breaks)) throw new UsageFault("`--owner`, `--reason`, `--strength` and `--breaks` go with a `--scope NONE|PRODUCT|STACK|BOOK`.");
  if (!supportAtLeast(30, 0, 1)) throw new UsageFault(`the correction record type arrives with Support 30.0.1, and nothing is written until the plugin pins it (it pins ${SUPPORT_PIN}).`);
  const { records, login } = writer();
  if (!all(records, "workstream").some((one: { id: string }) => one.id === workstream)) throw new UsageFault(`finds no workstream \`${workstream}\` in the dataset.`);
  const [id] = appendLog(records, "correction", [{ v: RECORD_VERSION, workstreamId: workstream, said, answeredBy: by.toUpperCase(), ref, work, decisionId: words.value("decision"), owner: owner ?? null, reason: reason ?? null,
    scope: scope ?? null, strength: strength ?? null, breaks: breaks ? breaks.split(",").map((one) => one.trim()).filter(Boolean) : [], at: new Date().toISOString() }]);
  console.log(by === "none" ? `${id} · decided by nothing written · does not count` : `${id} · answered by the ${by} · counts as 1${scope === "NONE" ? ` · a decision of ${owner}, nothing suggested for the book or the plugins` : ""}`);
  return 0;
}

export const actions: Record<string, Action> = {
  write: { describe: "log a correction you made on something already answered, and print the map row or reference to amend", usage: "<workstream>/<arc> --said \"…\" --answered-by book|code|review|none --ref <file[:line]> --work <kind> [--step read|discuss|write|prove --thing <thing> --owner <path> --reason \"…\" --scope NONE|PRODUCT|STACK|BOOK --strength RULE|GUIDANCE --breaks <owners> --reply-kind <kind>]", run: write },
  add: { describe: "a correction on a DOMAINS workstream, one line of its corrections log", usage: "<workstream> --said \"…\" --answered-by book|code|review|none --ref <file[:line]> --work <kind> [--decision <id> --owner <path> --reason \"…\" --scope NONE|PRODUCT|STACK|BOOK --strength RULE|GUIDANCE --breaks <owners>]", run: add },
};
