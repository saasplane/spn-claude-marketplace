// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § An order's `patch/` holds entries (RULE.DEVEX.WORKSPACE.326)
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
//   spn-devex workstream release plan <workstream> --change <id>[,<id>] [--note <file.md>]
//   spn-devex workstream release write <release-id> --note <file.md>
//   spn-devex workstream release approve <release-id> --proof <change-id>=<passed>/<total>… [--pr <repo>=<url>…]
//   spn-devex workstream release ship <release-id> --version <repo>=<version>… [--package <package>=<version>…] [--deploy <code>[,<code>]] [--pr <repo>=<url>] [--proof …] [--dry-run]
//
// A release carries changes through pr-and-merge and the milestone. One is open at a time for a workstream (a release of fix changes alone may stand beside it); the workstream's
// owner approves it once every change carries its proof, the cases that passed of all, which `--proof` gives, every decision it covers is built, parked or dropped, and a
// breaking one has its note; `ship` needs the approval and every change LANDED,
// runs `spnutils` in chain order (`apps version bump`, `apps release`, `infra release`, `infra artifacts deploy`; RULE.DEVEX.WORKSPACE.794), and then stamps the
// changes SHIPPED. Each `--pr` is the release's, and a change's own are those of the repositories its orders run in. Every record is written through the dataset command.

import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { type Action, FLAG, VALUE, UsageFault, readWords } from "../../../../../plugin-support-lib/src/lib/command.ts";
import { all, datasetFault, listFrom, nextId, outsideFault, ownerFault, read, save, writer, decisionName } from "../../lib/workstream-records.ts";
import { decisionOfStep, ordersOf, readOrder } from "../../lib/order-records.ts";
import { WORKSTREAM_TEMPLATES, keptNote } from "../../lib/page-template.ts";

export const describe = "a release of a workstream's landed changes: planned, approved by the owner and shipped, written to the workstreams dataset";

const pairs = (values: string[], what: string): { repo: string; value: string }[] =>
  values.flatMap((one) => one.split(",")).map((one) => { const [repo, value] = one.split("="); if (!repo || !value) throw new UsageFault(`${what} is \`<repo>=<value>\`.`); return { repo, value }; });

/** Each `--proof <change-id>=<passed>/<total>`, by the change's id; a count that does not read, or more passed than total, is refused. */
export function proofsOf(values: string[]): Map<string, { passed: number; total: number }> {
  const out = new Map<string, { passed: number; total: number }>();
  for (const one of values.flatMap((value) => value.split(",")).map((value) => value.trim()).filter(Boolean)) {
    const made = /^([^=]+)=(\d+)\/(\d+)$/.exec(one);
    if (!made || Number(made[2]) > Number(made[3]) || Number(made[3]) === 0) throw new UsageFault(`a proof is \`<change-id>=<passed>/<total>\`, passed no more than total, not \`${one}\`.`);
    out.set(made[1].trim(), { passed: Number(made[2]), total: Number(made[3]) });
  }
  return out;
}

/**
 * The release's audit gate, run again at its approval (the 12-30 amendment, a review after done at each level): every decision the release covers, those its changes
 * rest on and those that name a deliverable its changes build, is built, or dropped or parked by its decider's word. An OPEN one is undecided; an ANSWERED one is built
 * where a change rests on it and a step of that change's orders carries it, done or dropped with its reason. A fix rests on the deliverable's page and names no decision.
 * Returns each fault; [] where the audit holds. Its result is written on the release's event line, since the contract holds no member for it.
 */
export function auditFaults(changes: any[], decisions: any[], every: { changes: any[]; orders: any[] }): string[] {
  const rests = new Set(changes.flatMap((one) => one.decisionIds ?? []));
  const builds = new Set(changes.flatMap((one) => one.deliverableIds ?? []));
  const covered = decisions.filter((one) => one.isActive !== false && (rests.has(one.id) || (one.deliverableIds ?? []).some((id: string) => builds.has(id))));
  return covered.flatMap((one) => {
    const name = `${decisionName(one)} (${one.title || one.words})`;
    if (one.status === "OPEN") return [`${name} is still OPEN`];
    if (one.status !== "ANSWERED") return [];
    const carriers = every.changes.filter((change) => change.isActive !== false && (change.decisionIds ?? []).includes(one.id)).map((change) => change.id);
    if (!carriers.length) return [`${name} is answered, and no change rests on it`];
    // Carried by a change of another release: that release's audit reads it.
    const here = carriers.filter((id) => changes.some((change) => change.id === id));
    if (!here.length) return [];
    const steps = every.orders.filter((order) => here.includes(order.changeId)).flatMap((order) => (order.steps ?? []).map((step: any, at: number) => ({ step, at: at + 1, order: order.id })))
      .filter(({ step }) => decisionOfStep(step) === one.id);
    if (!steps.length) return [`${name} is answered, and no step of an order carries it (\`order step add --decision ${decisionName(one)}\`)`];
    const open = steps.filter(({ step }) => step.status === "TODO");
    return open.length ? [`${name} is not built: ${open.map(({ order, at }) => `step ${at} of ${order}`).join(", ")} still open`] : [];
  });
}

/** The changes that ride a release: each change holds the release it rides, and no release lists them. */
const changesOf = (records: string, release: string): any[] => all<any>(records, "change").filter((one) => one.releaseId === release && one.isActive !== false);

/** `release move`: a change that has not shipped moves to another release that has not shipped, or out of any with `none`. */
function move(args: string[]): number {
  const words = readWords(args, { to: VALUE });
  const { records, login } = writer();
  const change = read<any>(records, "change", words.paths[0] ?? "");
  if (!change) throw new UsageFault("needs the id of a change of the dataset.");
  if (change.status === "SHIPPED") throw new UsageFault(`change ${change.id} has shipped.`);
  const to = words.value("to")?.trim();
  if (!to) throw new UsageFault("needs `--to <release-id>|none`.");
  if (to !== "none") {
    const target = read<any>(records, "release", to);
    if (!target || target.workstreamId !== change.workstreamId) throw new UsageFault(`finds no release \`${to}\` of workstream ${change.workstreamId}.`);
    if (target.status !== "PLANNED") throw new UsageFault(`${target.id} is ${target.status}; a change joins a release before it is approved.`);
  }
  const from = change.releaseId ? read<any>(records, "release", change.releaseId) : null;
  if (from && from.status !== "PLANNED") throw new UsageFault(`${from.id} is ${from.status}; its changes are what was approved.`);
  save(records, "change", { ...change, releaseId: to === "none" ? null : to }, login, "moved", { from: change.releaseId, to });
  console.log(`ok · change ${change.id} · ${to === "none" ? "rides no release" : `rides ${to}`}`);
  return 0;
}

/** Refuses a breaking release with no note: the note holds the move its consumers make. */
const noteFault = (changes: any[], hasNote: boolean): string | null =>
  !hasNote && changes.some((one) => one.impact === "BREAKING") ? "it breaks, and has no note: `release write <release-id> --note <file.md>` says the move its consumers make" : null;

/** The notes a release's written note earns, which refuse nothing: a breaking release whose note has no `## The move`, which its card draws as the migration path, and what was kept of the template. */
export const noteNotes = (changes: any[], text: string): string =>
  `${changes.some((one) => one.impact === "BREAKING") && !/^## The move\s*$/m.test(text) ? "\nnote · it breaks, and its note has no `## The move`: put the steps under that heading, so the release's card shows them as its migration path" : ""}${keptNote(WORKSTREAM_TEMPLATES.DELIVERY, text)}`;
const readNote = (words: ReturnType<typeof readWords>): string => (words.value("note") ? readFileSync(words.value("note")!, "utf8") : "");

/** The note file given, as the dataset command takes it, or none. */
const noteOf = (words: ReturnType<typeof readWords>): Record<string, string> => {
  const file = words.value("note");
  if (file === null) return {};
  if (!existsSync(file) || !readFileSync(file, "utf8").trim()) throw new UsageFault(`finds no text in \`${file}\` for \`--note\`.`);
  return { note: resolve(file) };
};

/** The pull requests held once each, the held ones first. */
const mergePullRequests = (held: { repo: string; url: string }[], given: { repo: string; url: string }[]) =>
  [...held, ...given.filter((one) => !held.some((was) => was.repo === one.repo && was.url === one.url))];

/** A change's own pull requests: the release's of the repositories its orders run in. */
function changePullRequests(records: string, change: any, release: { repo: string; url: string }[]): { repo: string; url: string }[] {
  const repos = new Set(ordersOf(records, change.workstreamId).map((id) => readOrder(records, id)).filter((one) => one?.changeId === change.id).map((one) => one!.repo));
  return mergePullRequests(change.pullRequests ?? [], release.filter((one) => repos.has(one.repo)));
}

/** The changes of a release with `--proof` and the release's pull requests written on them; refused where a change ends with no proof and `needProof` holds. */
function stampChanges(records: string, login: string, changes: any[], proofs: Map<string, { passed: number; total: number }>, pullRequests: { repo: string; url: string }[], needProof: boolean, what: string, over: Record<string, unknown> = {}): void {
  const foreign = [...proofs.keys()].filter((id) => !changes.some((one) => one.id === id));
  if (foreign.length) throw new UsageFault(`${foreign.join(", ")} ${foreign.length === 1 ? "is" : "are"} not carried by this release.`);
  const unproved = changes.filter((one) => !proofs.has(one.id) && !one.proof).map((one) => one.id);
  if (needProof && unproved.length) throw new UsageFault(`needs \`--proof <change-id>=<passed>/<total>\` for ${unproved.join(", ")}: a release waits for you with each change's proof.`);
  for (const one of changes) save(records, "change", { ...one, proof: proofs.get(one.id) ?? one.proof ?? null, pullRequests: changePullRequests(records, one, pullRequests), ...over }, login, what);
}

function plan(args: string[]): number {
  const words = readWords(args, { change: VALUE, note: VALUE });
  const [workstream] = words.paths;
  if (!workstream) throw new UsageFault("needs a workstream, as its dataset id.");
  const { records, login } = writer();
  const missing = datasetFault(records, workstream);
  if (missing) throw new UsageFault(missing);
  const ids = listFrom(words.value("change"));
  if (!ids.length) throw new UsageFault("needs `--change`: the changes the release carries.");
  const outside = outsideFault(records, workstream, "change", ids);
  if (outside) throw new UsageFault(outside);
  const changes = ids.map((id) => read<any>(records, "change", id));
  const taken = changes.find((one) => one.releaseId !== null);
  if (taken) throw new UsageFault(`${taken.id} already rides ${taken.releaseId}.`);
  const open = all<any>(records, "release").filter((one) => one.workstreamId === workstream && one.status !== "SHIPPED" && one.isActive);
  if (open.length && !(changes.every((one) => one.isFix) && open.every((one) => changesOf(records, one.id).every((each) => each.isFix))))
    throw new UsageFault(`${open[0].id} is still ${open[0].status}; one release is open at a time (a release of fix changes alone may ship beside it).`);
  const number = all<any>(records, "release").filter((one) => one.workstreamId === workstream).length + 1;
  const release = { id: nextId(records, "release"), isActive: true, workstreamId: workstream, number, status: "PLANNED", versions: [], packages: [], pullRequests: [], approvedBy: null, approvedAt: null,
    shippedAt: null };
  save(records, "release", release, login, "plan", { workstream }, noteOf(words));
  for (const one of changes) save(records, "change", { ...one, releaseId: release.id }, login, "rides", { release: release.id });
  console.log(`ok · release ${release.id} · number ${number} · PLANNED · ${ids.length} change(s)${words.value("note") ? noteNotes(changes, readNote(words)) : ""}`);
  return 0;
}

function approve(args: string[]): number {
  const words = readWords(args, { proof: VALUE, pr: VALUE });
  const { records, login } = writer();
  const one = read<any>(records, "release", words.paths[0] ?? "");
  if (!one) throw new UsageFault("needs the id of a release.");
  const fault = ownerFault(records, one.workstreamId, login, "a release's approval");
  if (fault) throw new UsageFault(fault);
  if (one.status !== "PLANNED") throw new UsageFault(`${one.id} is ${one.status}.`);
  const pullRequests = mergePullRequests(one.pullRequests ?? [], pairs(words.values("pr"), "a pull request").map(({ repo, value }) => ({ repo, url: value })));
  const changes = changesOf(records, one.id);
  if (!changes.length) throw new UsageFault(`refuses the approval: no change rides ${one.id}.`);
  const audit = auditFaults(changes, all<any>(records, "decision").filter((d) => d.workstreamId === one.workstreamId),
    { changes: all<any>(records, "change").filter((c) => c.workstreamId === one.workstreamId), orders: ordersOf(records, one.workstreamId).map((id) => readOrder(records, id)).filter(Boolean) });
  if (audit.length) throw new UsageFault(`refuses the approval: the audit of the decisions ${one.id} covers finds ${audit.length} unexplained — ${audit.join("; ")}. Build, answer, park or drop each first.`);
  // A RELEASE IS APPROVED ONLY AFTER ITS CHANGES' REVIEWS (RULE.DEVEX.WORKSPACE.485): no REVIEW step of an order of its changes is still open.
  const rides = new Set(changes.map((change: any) => change.id));
  const unread = ordersOf(records, one.workstreamId).map((id) => readOrder(records, id)).filter((order): order is NonNullable<typeof order> => !!order && order.isActive !== false && order.status !== "STOPPED" && rides.has(order.changeId))
    .flatMap((order) => order.steps.flatMap((step, at) => (step.kind === "REVIEW" && step.status === "TODO" ? [`step ${at + 1} of ${order.id}`] : [])));
  if (unread.length) throw new UsageFault(`refuses the approval of ${one.id}: a review is still open — ${unread.join(", ")}.`);
  const unnoted = noteFault(changes, one.note != null);
  if (unnoted) throw new UsageFault(`refuses the approval of ${one.id}: ${unnoted}.`);
  stampChanges(records, login, changes, proofsOf(words.values("proof")), pullRequests, true, "proved");
  const { note: _note, ...release } = one;
  save(records, "release", { ...release, status: "APPROVED", pullRequests, approvedBy: login, approvedAt: new Date().toISOString() }, login, "approve", { audit: "every decision it covers built, parked or dropped" });
  console.log(`ok · ${one.id} is APPROVED by ${login}`);
  return 0;
}

/** `release write`: the release's note, in Markdown; a breaking one says the move. */
function write(args: string[]): number {
  const words = readWords(args, { note: VALUE });
  const { records, login } = writer();
  const one = read<any>(records, "release", words.paths[0] ?? "");
  if (!one) throw new UsageFault("needs the id of a release.");
  if (!words.value("note")) throw new UsageFault("needs `--note <file.md>`.");
  save(records, "release", one, login, "write", {}, noteOf(words));
  console.log(`ok · release ${one.id} has its note${noteNotes(changesOf(records, one.id), readNote(words))}`);
  return 0;
}

/** One step of a ship: the repository it runs in (or the workspace), and the `spnutils` words. */
type Step = { cwd: string | null; words: string[] };

/**
 * The `spnutils` commands a release runs, in chain order (RULE.DEVEX.WORKSPACE.794): for each repository, in the order its `--version` is typed, `apps version bump`
 * then `apps release`; then each `--package`'s `infra release`, and each `--deploy`'s `infra artifacts deploy`. The plugin decides and `spnutils` does.
 */
export function stepsOf(versions: { repo: string; version: string }[], packages: { repo: string; value: string }[], deploys: string[]): Step[] {
  return [
    ...versions.flatMap(({ repo, version }): Step[] => [{ cwd: repo, words: ["apps", "version", "bump", version] }, { cwd: repo, words: ["apps", "release"] }]),
    ...packages.map(({ repo, value }): Step => ({ cwd: null, words: ["infra", "release", repo, value] })),
    ...deploys.map((code): Step => ({ cwd: null, words: [..."infra artifacts deploy".split(" "), "--code", code] })),
  ];
}

function ship(args: string[]): number {
  const words = readWords(args, { version: VALUE, pr: VALUE, proof: VALUE, package: VALUE, deploy: VALUE, "dry-run": FLAG });
  const { root, records, login } = writer();
  const one = read<any>(records, "release", words.paths[0] ?? "");
  if (!one) throw new UsageFault("needs the id of a release.");
  if (one.status !== "APPROVED") throw new UsageFault(`${one.id} is ${one.status}; the owner approves it first.`);
  const changes = changesOf(records, one.id);
  if (!changes.length) throw new UsageFault(`${one.id} carries no change.`);
  const open = changes.filter((c: any) => c.status !== "LANDED");
  if (open.length) throw new UsageFault(`${open.map((c: any) => c.id).join(", ")} ${open.length === 1 ? "is" : "are"} not LANDED; a release ships landed changes.`);
  const versions = pairs(words.values("version"), "a version").map(({ repo, value }) => ({ repo, version: value }));
  const packages = pairs(words.values("package"), "a package");
  if (!versions.length && !packages.length) throw new UsageFault("needs `--version <repo>=<version>`, one for each repository the release versions, or `--package <package>=<version>` for an estate package.");
  const deploys = words.values("deploy").flatMap((one) => one.split(",")).map((one) => one.trim()).filter(Boolean);
  const pullRequests = mergePullRequests(one.pullRequests ?? [], pairs(words.values("pr"), "a pull request").map(({ repo, value }) => ({ repo, url: value })));
  const proofs = proofsOf(words.values("proof"));
  const steps = stepsOf(versions, packages, deploys);
  const shown = (step: Step): string => `${step.cwd ? `(in ${step.cwd}) ` : ""}spnutils ${step.words.join(" ")}`;
  if (words.given("dry-run")) {
    for (const step of steps) console.log(`would run · ${shown(step)}`);
    return 0;
  }
  // THE COMMANDS RUN IN CHAIN ORDER AND STOP AT THE FIRST THAT FAILS: the release is recorded SHIPPED only once every one has run.
  for (const step of steps) {
    console.log(`run · ${shown(step)}`);
    try { execFileSync("spnutils", step.words, { cwd: step.cwd ? join(root, step.cwd) : root, stdio: "inherit" }); }
    catch { throw new UsageFault(`stopped at \`${shown(step)}\`: it failed, and ${one.id} stays APPROVED. Fix it and ship again.`); }
  }
  const { note: _note, ...release } = one;
  save(records, "release", { ...release, status: "SHIPPED", shippedAt: new Date().toISOString(), versions, packages: packages.map(({ repo, value }) => ({ package: repo, version: value })), pullRequests }, login, "ship");
  stampChanges(records, login, changes, proofs, pullRequests, false, "shipped", { status: "SHIPPED", releaseId: one.id });
  console.log(`ok · ${one.id} is SHIPPED · ${versions.map((v) => `${v.repo} ${v.version}`).join(", ")}`);
  return 0;
}

export const actions: Record<string, Action> = {
  move: { describe: "move a change to another release not yet approved, or out of any", usage: "<change-id> --to <release-id>|none", run: move },
  plan: { describe: "plan a release of changes", usage: "<workstream> --change <id>[,<id>] [--note <file.md>]", run: plan },
  write: { describe: "write a release's note; one that breaks says the move its consumers make", usage: "<release-id> --note <file.md>", run: write },
  approve: { describe: "approve a planned release (the workstream's owner), with each change's proof and the release's pull requests", usage: "<release-id> --proof <change-id>=<passed>/<total>… [--pr <repo>=<url>…]", run: approve },
  ship: { describe: "ship an approved release whose changes have landed: run spnutils in chain order for each version, package and deploy, then record it SHIPPED", usage: "<release-id> --version <repo>=<version>… [--package <package>=<version>…] [--deploy <code>[,<code>]] [--pr <repo>=<url>] [--proof <change-id>=<passed>/<total>] [--dry-run]", run: ship },
};
