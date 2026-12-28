// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § An order's `patch/` holds entries (RULE.DEVEX.WORKSPACE.326)
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
//   spn-devex workstream release plan <workstream> --change <id>[,<id>]
//   spn-devex workstream release approve <release-id>
//   spn-devex workstream release ship <release-id> --version <repo>=<version> [--pr <repo>=<url>]
//
// A release carries changes through pr-and-merge and the milestone. One is open at a time for a workstream (a release of fix changes alone may stand beside it); the workstream's
// owner approves; `ship` needs the approval and every change LANDED, and stamps the changes SHIPPED and their decisions with the release they rode.

import { type Action, VALUE, UsageFault, readWords } from "../../../../../plugin-support-lib/src/lib/command.ts";
import { all, listFrom, nextId, ownerFault, read, save, today, writer } from "../../lib/workstream-records.ts";

export const describe = "a release of a workstream's landed changes: planned, approved by the owner and shipped, written to the workstreams dataset";

const pairs = (values: string[], what: string): { repo: string; value: string }[] =>
  values.flatMap((one) => one.split(",")).map((one) => { const [repo, value] = one.split("="); if (!repo || !value) throw new UsageFault(`${what} is \`<repo>=<value>\`.`); return { repo, value }; });

function plan(args: string[]): number {
  const words = readWords(args, { change: VALUE });
  const [workstream] = words.paths;
  if (!workstream) throw new UsageFault("needs a workstream, as its dataset id.");
  const { records, login } = writer();
  const ids = listFrom(words.value("change"));
  if (!ids.length) throw new UsageFault("needs `--change`: the changes the release carries.");
  const changes = ids.map((id) => { const one = read<any>(records, "change", id); if (!one) throw new UsageFault(`finds no change \`${id}\`.`); return one; });
  const taken = changes.find((one) => one.releaseId !== null);
  if (taken) throw new UsageFault(`${taken.id} already rides ${taken.releaseId}.`);
  const open = all<any>(records, "release").filter((one) => one.workstreamId === workstream && one.status !== "SHIPPED" && one.isActive);
  if (open.length && !(changes.every((one) => one.isFix) && open.every((one) => one.changeIds.every((id: string) => read<any>(records, "change", id)?.isFix))))
    throw new UsageFault(`${open[0].id} is still ${open[0].status}; one release is open at a time (a release of fix changes alone may ship beside it).`);
  const number = all<any>(records, "release").filter((one) => one.workstreamId === workstream).length + 1;
  const release = { id: nextId(records, "release", login, today()), isActive: true, workstreamId: workstream, number, changeIds: ids, versions: [], pullRequests: [], status: "PLANNED", approvedBy: null, approvedAt: null,
    shippedAt: null, note: null, summary: null };
  save(records, "release", release, login, "plan", { workstream });
  for (const one of changes) save(records, "change", { ...one, releaseId: release.id }, login, "rides", { release: release.id });
  console.log(`ok · release ${release.id} · number ${number} · PLANNED · ${ids.length} change(s)`);
  return 0;
}

function approve(args: string[]): number {
  const { records, login } = writer();
  const one = read<any>(records, "release", readWords(args).paths[0] ?? "");
  if (!one) throw new UsageFault("needs the id of a release.");
  const fault = ownerFault(records, one.workstreamId, login, "a release's approval");
  if (fault) throw new UsageFault(fault);
  if (one.status !== "PLANNED") throw new UsageFault(`${one.id} is ${one.status}.`);
  save(records, "release", { ...one, status: "APPROVED", approvedBy: login, approvedAt: new Date().toISOString() }, login, "approve");
  console.log(`ok · ${one.id} is APPROVED by ${login}`);
  return 0;
}

function ship(args: string[]): number {
  const words = readWords(args, { version: VALUE, pr: VALUE });
  const { records, login } = writer();
  const one = read<any>(records, "release", words.paths[0] ?? "");
  if (!one) throw new UsageFault("needs the id of a release.");
  if (one.status !== "APPROVED") throw new UsageFault(`${one.id} is ${one.status}; the owner approves it first.`);
  const changes = one.changeIds.map((id: string) => read<any>(records, "change", id));
  const open = changes.filter((c: any) => c.status !== "LANDED");
  if (open.length) throw new UsageFault(`${open.map((c: any) => c.id).join(", ")} ${open.length === 1 ? "is" : "are"} not LANDED; a release ships landed changes.`);
  const versions = pairs(words.values("version"), "a version").map(({ repo, value }) => ({ repo, version: value }));
  if (!versions.length) throw new UsageFault("needs `--version <repo>=<version>`, one for each repository the release versions.");
  const pullRequests = pairs(words.values("pr"), "a pull request").map(({ repo, value }) => ({ repo, url: value }));
  save(records, "release", { ...one, status: "SHIPPED", shippedAt: new Date().toISOString(), versions, pullRequests }, login, "ship");
  for (const c of changes) {
    save(records, "change", { ...c, status: "SHIPPED" }, login, "shipped", { release: one.id });
    for (const d of c.decisionIds) { const dec = read<any>(records, "decision", d); if (dec) save(records, "decision", { ...dec, landedIn: one.id }, login, "landed", { release: one.id }); }
  }
  console.log(`ok · ${one.id} is SHIPPED · ${versions.map((v) => `${v.repo} ${v.version}`).join(", ")}`);
  return 0;
}

export const actions: Record<string, Action> = {
  plan: { describe: "plan a release of changes", usage: "<workstream> --change <id>[,<id>]", run: plan },
  approve: { describe: "approve a planned release (the workstream's owner)", usage: "<release-id>", run: approve },
  ship: { describe: "ship an approved release whose changes have landed, with its versions and pull requests", usage: "<release-id> --version <repo>=<version> [--pr <repo>=<url>]", run: ship },
};
