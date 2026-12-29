// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § An order's `patch/` holds entries (RULE.DEVEX.WORKSPACE.326)
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
//   spn-devex workstream worktree owner <workstream>
//   spn-devex workstream worktree sweep <workstream>
//
// `owner` records the signed-in login as the owner of the workstream's worktree set; `sweep` hands a merged set to `spnutils workspace worktree sweep`, and only its owner's.

import { execFileSync } from "node:child_process";
import { type Action, UsageFault, readWords } from "../../../../../plugin-support-lib/src/lib/command.ts";
import { ownerOfSet, recordOwner, setOf, sweepFault } from "../../lib/worktree-owner.ts";
import { writer } from "../../lib/workstream-records.ts";

export const describe = "the owner of a workstream's worktree set, and its sweep";

function setFor(args: string[]): { set: string; login: string } {
  const [workstream] = readWords(args).paths;
  if (!workstream) throw new UsageFault("needs a workstream, as its dataset id.");
  const { root, login } = writer();
  const set = setOf(root, workstream);
  if (set === null) throw new UsageFault(`\`${workstream}\` is not \`<number>-<subject>\`.`);
  return { set, login };
}

function owner(args: string[]): number {
  const { set, login } = setFor(args);
  const fault = recordOwner(set, login, new Date());
  if (fault) throw new UsageFault(fault);
  console.log(`ok · ${set} is ${ownerOfSet(set)}'s`);
  return 0;
}

function sweep(args: string[]): number {
  const { set, login } = setFor(args);
  const fault = sweepFault(set, login);
  if (fault) throw new UsageFault(fault);
  console.log(execFileSync("spnutils", ["workspace", "worktree", "sweep"], { encoding: "utf8" }).trimEnd());
  return 0;
}

export const actions: Record<string, Action> = {
  owner: { describe: "record you as the owner of the workstream's worktree set", usage: "<workstream>", run: owner },
  sweep: { describe: "sweep the merged worktree sets, if the workstream's set is yours", usage: "<workstream>", run: sweep },
};
