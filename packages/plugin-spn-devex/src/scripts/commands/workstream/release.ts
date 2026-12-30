// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § An order's `patch/` holds entries (RULE.DEVEX.WORKSPACE.326)
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
//   spn-devex workstream release plan <workstream> --change <id>[,<id>]
//   spn-devex workstream release approve <release-id> --proof <change-id>=<passed>/<total>… [--pr <repo>=<url>…]
//   spn-devex workstream release ship <release-id> --version <repo>=<version>… [--package <package>=<version>…] [--deploy <code>[,<code>]] [--pr <repo>=<url>] [--proof …] [--dry-run]
//
// A release carries changes through pr-and-merge and the milestone. One is open at a time for a workstream (a release of fix changes alone may stand beside it); the workstream's
// owner approves it once every change carries its proof, the cases that passed of all, which `--proof` gives; `ship` needs the approval and every change LANDED,
// runs `spnutils` in chain order (`apps version bump`, `apps release`, `infra release`, `infra artifacts deploy`; RULE.DEVEX.WORKSPACE.794), and then stamps the
// changes SHIPPED. Each `--pr` is the release's, and a change's own are those of the repositories its orders run in. Every record is written through the dataset command.

import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { type Action, FLAG, VALUE, UsageFault, readWords } from "../../../../../plugin-support-lib/src/lib/command.ts";
import { all, datasetFault, listFrom, nextId, ownerFault, read, save, writer } from "../../lib/workstream-records.ts";
import { ordersOf, readOrder } from "../../lib/order-records.ts";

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
 * rest on and those that name a deliverable its changes build, is answered or dropped by its decider's word, or parked for later; one still OPEN is unexplained, and
 * refuses the approval. Returns each fault; [] where the audit holds. Its result is written on the release's event line, since the contract holds no member for it.
 */
export function auditFaults(changes: any[], decisions: any[]): string[] {
  const rests = new Set(changes.flatMap((one) => one.decisionIds ?? []));
  const builds = new Set(changes.flatMap((one) => one.deliverableIds ?? []));
  const covered = decisions.filter((one) => one.isActive !== false && (rests.has(one.id) || (one.deliverableIds ?? []).some((id: string) => builds.has(id))));
  return covered.filter((one) => one.status === "OPEN").map((one) => `${String(one.kind ?? "D")[0]}${one.id} (${one.title || one.words}) is still OPEN`);
}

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
  const words = readWords(args, { change: VALUE });
  const [workstream] = words.paths;
  if (!workstream) throw new UsageFault("needs a workstream, as its dataset id.");
  const { records, login } = writer();
  const missing = datasetFault(records, workstream);
  if (missing) throw new UsageFault(missing);
  const ids = listFrom(words.value("change"));
  if (!ids.length) throw new UsageFault("needs `--change`: the changes the release carries.");
  const changes = ids.map((id) => { const one = read<any>(records, "change", id); if (!one) throw new UsageFault(`finds no change \`${id}\`.`); return one; });
  const taken = changes.find((one) => one.releaseId !== null);
  if (taken) throw new UsageFault(`${taken.id} already rides ${taken.releaseId}.`);
  const open = all<any>(records, "release").filter((one) => one.workstreamId === workstream && one.status !== "SHIPPED" && one.isActive);
  if (open.length && !(changes.every((one) => one.isFix) && open.every((one) => one.changeIds.every((id: string) => read<any>(records, "change", id)?.isFix))))
    throw new UsageFault(`${open[0].id} is still ${open[0].status}; one release is open at a time (a release of fix changes alone may ship beside it).`);
  const number = all<any>(records, "release").filter((one) => one.workstreamId === workstream).length + 1;
  const release = { id: nextId(records, "release"), isActive: true, workstreamId: workstream, number, status: "PLANNED", changeIds: ids, versions: [], pullRequests: [], approvedBy: null, approvedAt: null,
    shippedAt: null };
  save(records, "release", release, login, "plan", { workstream });
  for (const one of changes) save(records, "change", { ...one, releaseId: release.id }, login, "rides", { release: release.id });
  console.log(`ok · release ${release.id} · number ${number} · PLANNED · ${ids.length} change(s)`);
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
  const changes = one.changeIds.map((id: string) => read<any>(records, "change", id)).filter(Boolean);
  const audit = auditFaults(changes, all<any>(records, "decision").filter((d) => d.workstreamId === one.workstreamId));
  if (audit.length) throw new UsageFault(`refuses the approval: the audit of the decisions ${one.id} covers finds ${audit.length} unexplained — ${audit.join("; ")}. Answer, park or drop each first.`);
  stampChanges(records, login, changes, proofsOf(words.values("proof")), pullRequests, true, "proved");
  const { note: _note, ...release } = one;
  save(records, "release", { ...release, status: "APPROVED", pullRequests, approvedBy: login, approvedAt: new Date().toISOString() }, login, "approve", { audit: "every decision it covers answered, parked or dropped" });
  console.log(`ok · ${one.id} is APPROVED by ${login}`);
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
  const changes = one.changeIds.map((id: string) => read<any>(records, "change", id));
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
  save(records, "release", { ...release, status: "SHIPPED", shippedAt: new Date().toISOString(), versions, pullRequests }, login, "ship");
  stampChanges(records, login, changes, proofs, pullRequests, false, "shipped", { status: "SHIPPED", releaseId: one.id });
  console.log(`ok · ${one.id} is SHIPPED · ${versions.map((v) => `${v.repo} ${v.version}`).join(", ")}`);
  return 0;
}

export const actions: Record<string, Action> = {
  plan: { describe: "plan a release of changes", usage: "<workstream> --change <id>[,<id>]", run: plan },
  approve: { describe: "approve a planned release (the workstream's owner), with each change's proof and the release's pull requests", usage: "<release-id> --proof <change-id>=<passed>/<total>… [--pr <repo>=<url>…]", run: approve },
  ship: { describe: "ship an approved release whose changes have landed: run spnutils in chain order for each version, package and deploy, then record it SHIPPED", usage: "<release-id> --version <repo>=<version>… [--package <package>=<version>…] [--deploy <code>[,<code>]] [--pr <repo>=<url>] [--proof <change-id>=<passed>/<total>] [--dry-run]", run: ship },
};
