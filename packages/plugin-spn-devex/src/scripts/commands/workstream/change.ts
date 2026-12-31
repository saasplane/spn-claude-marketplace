// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § An order's `patch/` holds entries (RULE.DEVEX.WORKSPACE.326)
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
//   spn-devex workstream change open <workstream> --words "…" --impact ADDITIVE|BREAKING --reach PRODUCT|EVERYONE --decision <id>[,<id>] [--deliverable <id>,…] [--kpis <code>,…]
//   spn-devex workstream change add <workstream> --words "…" --impact ADDITIVE|BREAKING --reach PRODUCT|EVERYONE [--deliverable <id>,…]      an ask, before its decisions are answered
//   spn-devex workstream change state set <change-id> PLANNED --decision <id>[,<id>] [--deliverable <id>,…] [--kpis <code>,…]
//   spn-devex workstream change state set <change-id> PLANNED --kpis <code>,… --words "…"      the KPIs of an opened change, in the developer's words; its status stays
//   spn-devex workstream change batch <workstream> <file> [--dry-run]    lines `words | impact | decision ids | deliverable ids | KPI codes`, the last two optional; every line opens one change
//   spn-devex workstream change fix <workstream> --deliverable <id> --words "…" --impact ADDITIVE|BREAKING [--found-in <release-id>] [--repo <repo>]
//   spn-devex workstream change drop <change-id> --reason "…"
//   spn-devex workstream change pr <change-id> --repo <repo> --url <url>
//
// A change (`WORKSTREAMS_CHANGE`) is what answered decisions ask for, in the person's words, and says whether it is additive or breaking; an order carries it out, and
// every change is written through the dataset command. `change open` takes only ANSWERED decisions, and KPIs only among the workstream's Measures. `change fix` writes a fix change and its one order with the
// steps every committing order carries (commit-and-push's WRITE, REVIEW, TEST and LAND); a landed change is never reopened, so a fix is always a new change. The orders of
// any other change are made by `order add`.

import { existsSync, readFileSync } from "node:fs";
import { type Action, FLAG, VALUE, UsageFault, readWords } from "../../../../../plugin-support-lib/src/lib/command.ts";
import { type Order, newOrder, ordersOf, readOrder, writeOrder } from "../../lib/order-records.ts";
import { CHANGE_IMPACTS, all, datasetFault, listFrom, nextId, oneOf, outsideFault, read, save, writer, decisionIdsFrom, decisionName } from "../../lib/workstream-records.ts";
import { nextOrder } from "./order.ts";
import { REVIEW_ONLY, opensToReview } from "./_shared.ts";

export const describe = "a change a workstream's answered decisions ask for, and the fix change with its order, written to the workstreams dataset";

/** Who a change is for (RULE.DEVEX.AGENT.223): one product only, or everyone. */
export const REACHES = ["PRODUCT", "EVERYONE"] as const;

/** `--reach`, which a change must say: where it is unclear the narrower reading is taken, so the refusal names it. */
function reachOf(typed: string | null): string {
  if (!typed?.trim()) throw new UsageFault("needs `--reach`: PRODUCT for one product only, or EVERYONE for how everyone works. Where it is unclear, take the narrower reading, PRODUCT, say so in one line, and offer the wider one (rule 223).");
  return oneOf(typed, REACHES, "`--reach`");
}

/** A change record as the contract holds it: the proof, the release and the pull requests come later, from `release approve` and `release ship`. */
export function changeRecord(id: string, workstream: string, over: { words: string; impact: string; reach: string; decisionIds: string[]; deliverableIds: string[]; kpis: string[]; status: string; isFix?: boolean; foundIn?: string | null }) {
  return { id, isActive: true, workstreamId: workstream, words: over.words, status: over.status, impact: over.impact, reach: over.reach, decisionIds: over.decisionIds, deliverableIds: over.deliverableIds,
    isFix: over.isFix ?? false, foundIn: over.foundIn ?? null, releaseId: null, kpiIds: over.kpis, proof: null, pullRequests: [] };
}

const bare = (text: unknown): string => String(text ?? "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
/** Words that agree and say nothing: an answer made of these alone could have been written by anyone. */
const ASSENT = new Set("ok okay yes y yep sure fine good great agreed agree approved approve accepted done go ahead please proceed lgtm sounds it that do".split(" "));
/** Whether a decision's answer says something of its decider's own: more than assent, and not the raised words given back. */
const ownWords = (one: any): boolean => { const said = bare(one.answer); return said.split(" ").some((word) => word && !ASSENT.has(word)) && said !== bare(one.words) && said !== bare(one.title); };

/**
 * A FEATURE IS BUILT ONLY WHEN IT WAS ASKED FOR IN A PERSON'S OWN WORDS (RULE.DEVEX.WORKSPACE.824). A change that rests only on decisions the agent raised is
 * refused unless one of them is answered in its decider's own words.
 */
export function agentOnlyFault(decisions: readonly any[]): string | null {
  if (!decisions.length || decisions.some((one) => one.raisedBy !== "agent" || ownWords(one))) return null;
  return `${decisions.map(decisionName).join(", ")} ${decisions.length === 1 ? "was" : "were"} raised by the agent, and no answer holds the decider's own words; record what they said with \`decision answer <n> --words "…"\`, quoting them (rule 824).`;
}

/** A fault, or null: the dataset holds the workstream, each id names an ANSWERED decision of it, each deliverable is on a page of it, and each KPI is one of the workstream's Measures. */
export function changeFault(records: string, workstream: string, decisions: string[], deliverables: string[], kpis: string[]): string | null {
  const missing = datasetFault(records, workstream);
  if (missing) return missing;
  const outside = outsideFault(records, workstream, "decision", decisions) ?? outsideFault(records, workstream, "deliverable", deliverables);
  if (outside) return outside;
  for (const id of decisions) {
    const one = read<any>(records, "decision", id);
    if (one.status !== "ANSWERED") return `${decisionName(one)} is ${one.status}; a change is opened only from an ANSWERED decision.`;
  }
  const fault = agentOnlyFault(decisions.map((id) => read<any>(records, "decision", id)));
  if (fault) return fault;
  const added = opensToReview(records, workstream) ? deliverables.filter((id) => read<any>(records, "deliverable", id)?.isNew) : [];
  if (added.length) return `deliverable ${added.join(", ")} is new; ${REVIEW_ONLY}.`;
  const measured = all<any>(records, "measure").filter((one) => one.workstreamId === workstream && one.isActive !== false).map((one) => one.kpiId);
  const unmeasured = kpis.filter((kpi) => !measured.includes(kpi));
  if (unmeasured.length) return `${unmeasured.join(", ")} ${unmeasured.length === 1 ? "is" : "are"} no Measure of ${workstream}; a change's KPIs are among its workstream's (\`overview write --kpis\`).`;
  return null;
}

function open(args: string[]): number {
  const words = readWords(args, { words: VALUE, decision: VALUE, deliverable: VALUE, kpis: VALUE, impact: VALUE, reach: VALUE });
  const [workstream] = words.paths;
  if (!workstream) throw new UsageFault("needs a workstream, as its dataset id.");
  if (!words.value("words")?.trim()) throw new UsageFault("needs `--words`: what the change asks for.");
  const { records, login } = writer();
  const ids = decisionIdsFrom(words.value("decision"));
  if (!ids.length) throw new UsageFault("needs `--decision`: a change is opened from answered decisions.");
  const impact = oneOf(words.value("impact"), CHANGE_IMPACTS, "`--impact`"), reach = reachOf(words.value("reach"));
  const deliverables = listFrom(words.value("deliverable")), kpis = listFrom(words.value("kpis"));
  const fault = changeFault(records, workstream, ids, deliverables, kpis);
  if (fault) throw new UsageFault(fault);
  const change = changeRecord(nextId(records, "change"), workstream, { words: words.value("words")!.trim(), impact, reach, decisionIds: ids, deliverableIds: deliverables, kpis, status: "PLANNED" });
  save(records, "change", change, login, "open", { workstream, kpis: change.kpiIds });
  console.log(`ok · change ${change.id} · PLANNED · ${impact} · for ${reach} · ${ids.length} decision(s)`);
  return 0;
}

/** `change add`: the person's ask in their words, ASKED, before the decisions it rests on are answered; `state set` then plans it. */
function add(args: string[]): number {
  const words = readWords(args, { words: VALUE, decision: VALUE, deliverable: VALUE, impact: VALUE, reach: VALUE });
  const [workstream] = words.paths;
  if (!workstream) throw new UsageFault("needs a workstream, as its dataset id.");
  if (!words.value("words")?.trim()) throw new UsageFault("needs `--words`: the ask, in the person's words.");
  const { records, login } = writer();
  const impact = oneOf(words.value("impact"), CHANGE_IMPACTS, "`--impact`"), deliverables = listFrom(words.value("deliverable")), reach = reachOf(words.value("reach"));
  const ids = decisionIdsFrom(words.value("decision"));
  const fault = changeFault(records, workstream, ids, deliverables, []);
  if (fault) throw new UsageFault(fault);
  // ON A REVIEW WORKSTREAM AN ASK NAMES THE FINDING IT COMES FROM: the answered decision that quotes it.
  if (!ids.length && opensToReview(records, workstream)) throw new UsageFault(`needs \`--decision\`, the review finding the ask comes from: ${REVIEW_ONLY}.`);
  const change = changeRecord(nextId(records, "change"), workstream, { words: words.value("words")!.trim(), impact, reach, decisionIds: ids, deliverableIds: deliverables, kpis: [], status: "ASKED" });
  save(records, "change", change, login, "add", { workstream });
  console.log(`ok · change ${change.id} · ASKED · ${impact} · for ${reach}`);
  return 0;
}

/** The KPIs of an opened change, altered with the developer's words; the event holds both, which the close gate reads. */
function alterKpis(records: string, login: string, change: any, kpis: string[], said: string | null): number {
  if (!said?.trim()) throw new UsageFault("needs `--words`: a change's KPIs are altered after it opened only with the developer's words.");
  const fault = changeFault(records, change.workstreamId, [], [], kpis);
  if (fault) throw new UsageFault(fault);
  save(records, "change", { ...change, kpiIds: kpis }, login, "kpis", { kpis, words: said.trim() });
  console.log(`ok · change ${change.id} · KPIs ${kpis.join(", ") || "none"}`);
  return 0;
}

/** `change state set <id> PLANNED`: an ask whose decisions are answered is planned on them. Every later state follows its orders and its release. */
function stateSet(args: string[]): number {
  const words = readWords(args, { decision: VALUE, deliverable: VALUE, kpis: VALUE, words: VALUE });
  const [id, to] = words.paths;
  const { records, login } = writer();
  const change = read<any>(records, "change", id ?? "");
  if (!change) throw new UsageFault("needs the id of a change of the dataset.");
  if (to?.toUpperCase() !== "PLANNED") throw new UsageFault("moves an ask to PLANNED; its orders move it to RUNNING and LANDED, and its release to SHIPPED.");
  // A CHANGE OF THE KPIS OF AN OPENED CHANGE IS THE DEVELOPER'S TO SAY (RULE.DEVEX.WORKSPACE.624): `--kpis` with their `--words` writes them, and its status stays.
  if (change.status !== "ASKED" && words.given("kpis")) return alterKpis(records, login, change, listFrom(words.value("kpis")), words.value("words"));
  if (change.status !== "ASKED") throw new UsageFault(`change ${change.id} is ${change.status}, no longer an ask.`);
  const decisionIds = decisionIdsFrom(words.value("decision"));
  if (!decisionIds.length) throw new UsageFault("needs `--decision`: a change is planned on answered decisions.");
  const deliverableIds = words.given("deliverable") ? listFrom(words.value("deliverable")) : change.deliverableIds, kpis = listFrom(words.value("kpis"));
  const fault = changeFault(records, change.workstreamId, decisionIds, deliverableIds, kpis);
  if (fault) throw new UsageFault(fault);
  save(records, "change", { ...change, status: "PLANNED", decisionIds, deliverableIds, kpiIds: kpis }, login, "planned", { kpis });
  console.log(`ok · change ${change.id} · PLANNED · ${decisionIds.length} decision(s)`);
  return 0;
}

/** One line of a batch: `words | impact | decisions | deliverables | kpis | reach`, or a fault naming the line. A line that names no reach takes the narrower one, PRODUCT. */
function batchLines(text: string): { words: string; impact: string; decisions: string[]; deliverables: string[]; kpis: string[]; reach: string }[] | { fault: string } {
  const out: { words: string; impact: string; decisions: string[]; deliverables: string[]; kpis: string[]; reach: string }[] = [];
  for (const [i, raw] of text.split("\n").entries()) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const [words, impact = "", decisions = "", deliverables = "", kpis = "", reach = ""] = line.split("|").map((one) => one.trim());
    if (reach && !(REACHES as readonly string[]).includes(reach.toUpperCase())) return { fault: `line ${i + 1}: the sixth column is PRODUCT or EVERYONE.` };
    if (!words || !(CHANGE_IMPACTS as readonly string[]).includes(impact.toUpperCase()) || !listFrom(decisions).length)
      return { fault: `line ${i + 1}: needs \`words | ADDITIVE or BREAKING | decision ids\`, and the decisions ANSWERED.` };
    out.push({ words, impact: impact.toUpperCase(), decisions: listFrom(decisions), deliverables: listFrom(deliverables), kpis: listFrom(kpis), reach: reach.toUpperCase() || "PRODUCT" });
  }
  return out.length ? out : { fault: "the batch holds no line." };
}

function batch(args: string[]): number {
  const words = readWords(args, { "dry-run": FLAG });
  const [workstream, file] = words.paths;
  if (!workstream || !file || !existsSync(file)) throw new UsageFault("needs a workstream and a batch file: `change batch <workstream> <file>`.");
  const { records, login } = writer();
  const lines = batchLines(readFileSync(file, "utf8"));
  if ("fault" in lines) throw new UsageFault(lines.fault);
  // Every line is read before any is written: one bad line writes nothing.
  for (const [i, one] of lines.entries()) {
    const fault = changeFault(records, workstream, one.decisions, one.deliverables, one.kpis);
    if (fault) throw new UsageFault(`line ${i + 1}: ${fault}`);
  }
  if (words.given("dry-run")) { console.log(`dry run · ${lines.length} change(s) would open`); return 0; }
  const made: string[] = [];
  for (const one of lines) {
    const change = changeRecord(nextId(records, "change"), workstream, { words: one.words, impact: one.impact, reach: one.reach, decisionIds: one.decisions, deliverableIds: one.deliverables, kpis: one.kpis, status: "PLANNED" });
    save(records, "change", change, login, "open in batch", { workstream, kpis: change.kpiIds });
    made.push(change.id);
  }
  console.log(`ok · ${made.length} change(s) · ${made.join(", ")}`);
  return 0;
}

function fix(args: string[]): number {
  const words = readWords(args, { deliverable: VALUE, words: VALUE, "found-in": VALUE, repo: VALUE, impact: VALUE, reach: VALUE });
  const [workstream] = words.paths;
  if (!workstream) throw new UsageFault("needs a workstream, as its dataset id.");
  const { records, login } = writer();
  const reach = oneOf(words.value("reach") ?? "PRODUCT", REACHES, "`--reach`");
  const missing = datasetFault(records, workstream);
  if (missing) throw new UsageFault(missing);
  const deliverableId = words.value("deliverable");
  if (!deliverableId) throw new UsageFault("needs `--deliverable`, the id of the deliverable that does not meet its page.");
  if (!words.value("words")?.trim()) throw new UsageFault("needs `--words`: what the deliverable must do.");
  const impact = oneOf(words.value("impact"), CHANGE_IMPACTS, "`--impact`");
  const foundIn = words.value("found-in");
  const outside = outsideFault(records, workstream, "deliverable", [deliverableId]) ?? outsideFault(records, workstream, "release", foundIn ? [foundIn] : []);
  if (outside) throw new UsageFault(outside);
  const change = changeRecord(nextId(records, "change"), workstream, { words: words.value("words")!.trim(), impact, reach, decisionIds: [], deliverableIds: [deliverableId], kpis: [], status: "RUNNING", isFix: true, foundIn });
  const order = newOrder(workstream, change.id, nextOrder(records, workstream), { title: change.words, repo: words.value("repo") ?? "" });
  save(records, "change", change, login, "fix", { workstream, deliverable: deliverableId, kpis: change.kpiIds });
  writeOrder(records, order, login, "created", { change: change.id });
  console.log(`ok · fix change ${change.id} · order ${order.id} · ${order.steps.length} steps`);
  return 0;
}

const changeNamed = (records: string, id: string | undefined): any => {
  const one = read<any>(records, "change", id ?? "");
  if (!one || one.isActive === false) throw new UsageFault("needs the id of a change of the dataset.");
  return one;
};

/** `change drop`: the person drops it, with the reason. Its orders not yet started stop; a running one is stopped first, and a landed change is never dropped. */
function drop(args: string[]): number {
  const words = readWords(args, { reason: VALUE });
  const { records, login } = writer();
  const one = changeNamed(records, words.paths[0]);
  const reason = words.value("reason")?.trim();
  if (!reason) throw new UsageFault("needs `--reason`: why it is dropped, in the person's words.");
  if (one.status === "LANDED" || one.status === "SHIPPED" || one.status === "DROPPED") throw new UsageFault(`change ${one.id} is ${one.status}.`);
  const orders = ordersOf(records, one.workstreamId).map((id) => readOrder(records, id)).filter((order) => order?.changeId === one.id && order.status !== "LANDED" && order.status !== "STOPPED") as Order[];
  const running = orders.filter((order) => order.status === "RUNNING");
  if (running.length) throw new UsageFault(`${running.map((order) => order.id).join(", ")} ${running.length === 1 ? "is" : "are"} running; stop ${running.length === 1 ? "it" : "them"} first (\`order stop\`).`);
  for (const order of orders) writeOrder(records, { ...order, status: "STOPPED", claimedUntil: null }, login, "stop", { reason });
  save(records, "change", { ...one, status: "DROPPED", reason, releaseId: null }, login, "drop", { reason });
  console.log(`ok · change ${one.id} · DROPPED${orders.length ? ` · ${orders.map((order) => order.id).join(", ")} stopped` : ""}`);
  return 0;
}

/** `change pr`: the pull request a change's order opened, written on the change when it opens. */
function pullRequest(args: string[]): number {
  const words = readWords(args, { repo: VALUE, url: VALUE });
  const { records, login } = writer();
  const one = changeNamed(records, words.paths[0]);
  const repo = words.value("repo")?.trim(), url = words.value("url")?.trim();
  if (!repo || !url) throw new UsageFault("needs `--repo <repo>` and `--url <url>`.");
  if (!/^https:\/\//.test(url)) throw new UsageFault("`--url` is the pull request's `https://` address.");
  const held: { repo: string; url: string }[] = one.pullRequests ?? [];
  if (!held.some((each) => each.repo === repo && each.url === url)) save(records, "change", { ...one, pullRequests: [...held, { repo, url }] }, login, "pull request", { repo, url });
  console.log(`ok · change ${one.id} · pull request ${url}`);
  return 0;
}

export const actions: Record<string, Action> = {
  drop: { describe: "drop a change with the reason; its orders not yet started stop", usage: "<change-id> --reason <text>", run: drop },
  pr: { describe: "write the pull request a change opened", usage: "<change-id> --repo <repo> --url <url>", run: pullRequest },
  open: { describe: "open a change from ANSWERED decisions, additive or breaking", usage: "<workstream> --words <text> --impact ADDITIVE|BREAKING --reach PRODUCT|EVERYONE --decision <id>[,<id>] [--deliverable <id>,…] [--kpis <code>,…]", run: open },
  add: { describe: "write an ask in the person's words, before its decisions are answered (ASKED)", usage: "<workstream> --words <text> --impact ADDITIVE|BREAKING --reach PRODUCT|EVERYONE [--decision <id>,…] [--deliverable <id>,…]", run: add },
  "state set": { describe: "plan an ask on its ANSWERED decisions", usage: "<change-id> PLANNED --decision <id>[,<id>] [--deliverable <id>,…] [--kpis <code>,…]", run: stateSet },
  batch: { describe: "open one change for each line of a file, in one write", usage: "<workstream> <file> [--dry-run]", run: batch },
  fix: { describe: "write a fix change for a deliverable that does not meet its page, with its order", usage: "<workstream> --deliverable <id> --words <text> --impact ADDITIVE|BREAKING [--found-in <release-id>] [--repo <repo>] [--reach PRODUCT|EVERYONE]", run: fix },
};
