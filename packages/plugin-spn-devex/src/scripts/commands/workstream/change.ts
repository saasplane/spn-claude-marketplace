// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § An order's `patch/` holds entries (RULE.DEVEX.WORKSPACE.326)
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
//   spn-devex workstream change open <workstream> --words "…" --decision <id>[,<id>] [--part <id>,…] [--kpis <code>,…]
//   spn-devex workstream change fix <workstream> --part <id> --words "…" [--found-in <release-id>] [--repo <repo>]
//
// A change is what decided decisions ask for; an order carries it out. `change open` takes only DECIDED decisions. `change fix` writes a fix change and its one order with the
// steps every committing order carries (commit-and-push's WRITE, REVIEW, TEST and LAND); a landed change is never reopened, so a fix is always a new change.

import { type Action, VALUE, UsageFault, readWords } from "../../../../../plugin-support-lib/src/lib/command.ts";
import { type Order, logEvent, ordersOf, writeOrder } from "../../lib/order-records.ts";
import { listFrom, nextId, read, save, today, writer } from "../../lib/workstream-records.ts";

export const describe = "a change a workstream's decided decisions ask for, and the fix change with its order, written to the workstreams dataset";

const step = (kind: string, text: string) => ({ text, kind, status: "TODO", by: null, at: null, proof: null });

/** The steps every committing order carries: the work, its review, the tests and the landing (commit-and-push, helper-order). */
export const SEEDED_STEPS = [step("WRITE", "write the change on its branch"), step("REVIEW", "the change reviewer reads it whole; its findings are the proof"), step("TEST", "run the tier the change reaches"), step("LAND", "merge with the Change and Order trailers")];

function open(args: string[]): number {
  const words = readWords(args, { words: VALUE, decision: VALUE, part: VALUE, kpis: VALUE });
  const [workstream] = words.paths;
  if (!workstream) throw new UsageFault("needs a workstream, as its dataset id.");
  if (!words.value("words")?.trim()) throw new UsageFault("needs `--words`: what the change asks for.");
  const { records, login } = writer();
  const ids = listFrom(words.value("decision"));
  if (!ids.length) throw new UsageFault("needs `--decision`: a change is opened from decided decisions.");
  for (const id of ids) {
    const one = read<any>(records, "decision", id);
    if (!one) throw new UsageFault(`finds no decision \`${id}\`.`);
    if (one.status !== "DECIDED") throw new UsageFault(`${id} is ${one.status}; a change is opened only from a DECIDED decision.`);
  }
  const change = { id: nextId(records, "change", login, today()), isActive: true, workstreamId: workstream, words: words.value("words"), decisionIds: ids, partIds: listFrom(words.value("part")),
    kpis: listFrom(words.value("kpis")), status: "PLANNED", releaseId: null, foundIn: null, isFix: false, summary: null };
  save(records, "change", change, login, "open", { workstream });
  console.log(`ok · change ${change.id} · PLANNED · ${ids.length} decision(s)`);
  return 0;
}

function fix(args: string[]): number {
  const words = readWords(args, { part: VALUE, words: VALUE, "found-in": VALUE, repo: VALUE });
  const [workstream] = words.paths;
  if (!workstream) throw new UsageFault("needs a workstream, as its dataset id.");
  const { records, login } = writer();
  const partId = words.value("part");
  if (!partId || !read(records, "part", partId)) throw new UsageFault("needs `--part`, the id of the part that does not meet its page.");
  if (!words.value("words")?.trim()) throw new UsageFault("needs `--words`: what the part must say.");
  const foundIn = words.value("found-in");
  if (foundIn && !read(records, "release", foundIn)) throw new UsageFault(`finds no release \`${foundIn}\`.`);
  const change = { id: nextId(records, "change", login, today()), isActive: true, workstreamId: workstream, words: words.value("words"), decisionIds: [], partIds: [partId],
    kpis: [], status: "RUNNING", releaseId: null, foundIn, isFix: true, summary: null };
  const orders = ordersOf(records, workstream).length;
  const order: Order = { id: `${workstream}-O${orders + 1}`, isActive: true, changeId: change.id, order: orders + 1, title: change.words as string, repo: words.value("repo") ?? "", runner: null, claimedUntil: null,
    status: "PLANNED", dependsOn: [], steps: SEEDED_STEPS.map((one) => ({ ...one })), ledger: [], brief: null, report: null };
  save(records, "change", change, login, "fix", { workstream, part: partId });
  writeOrder(records, order);
  logEvent(records, order.id, login, new Date().toISOString(), "created", { change: change.id });
  console.log(`ok · fix change ${change.id} · order ${order.id} · ${order.steps.length} steps`);
  return 0;
}

export const actions: Record<string, Action> = {
  open: { describe: "open a change from DECIDED decisions", usage: "<workstream> --words <text> --decision <id>[,<id>] [--part <id>,…] [--kpis <code>,…]", run: open },
  fix: { describe: "write a fix change for a part that does not meet its page, with its order", usage: "<workstream> --part <id> --words <text> [--found-in <release-id>] [--repo <repo>]", run: fix },
};
