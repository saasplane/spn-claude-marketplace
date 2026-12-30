// RESTATES: spn-foundation docs/04-capabilities/01-devex/03-agent/01-agent/02-review-gates.md § Prove properly: after every batch of work a review pass runs
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// The eight parts of the review pass that follows every batch (RULE.DEVEX.AGENT.240), read from what the window has on record. A part is
// DONE where the record shows it, NOT OWED where the batch holds nothing it reads, and OPEN otherwise. Three parts are the agent's own
// judgment, so no record shows them: it states each with a flag, and the statement is printed beside the part. A pass with a part open
// is no pass, so the batch is not closed.
//
//   called by: commands/workstream/review.ts

import { ESTATE_PROJECT, SURFACE_PATH, patchCommits, proofsMissing, proofsOwed, type Ledger } from "./review-gates.ts";
import { changedCommands, ranAfter } from "../checks/changed-command.ts";

/** What the agent states for the three parts no record shows. */
export type PassSaid = { agreed?: string | null; walked?: string | null; corrections?: string | null };

export type PassPart = { part: number; name: string; state: "done" | "not owed" | "open"; why: string };

/** A surface path, a page of the book and a data path, by which lenses a batch calls for and what the pass adds. */
const DOCS_PATH = /(?:^|\/)docs\/.*\.md$/;
const CODE_PATH = /\.(?:ts|tsx|mjs|js)$/;
const DATA_PATH = /(?:^|\/)data\//;
const COMMAND_PATH = /(?:^|\/)commands\//;

/** The kinds of work a batch holds, in the order the chapter's table gives them. */
export function kindsOf(commits: Ledger["commits"]): Array<"Doc" | "Code" | "Command" | "Data" | "Infra"> {
  const found = new Set<"Doc" | "Code" | "Command" | "Data" | "Infra">();
  for (const commit of commits)
    for (const path of commit.paths) {
      if (ESTATE_PROJECT.test(commit.project ?? "")) { found.add("Infra"); continue; }
      if (DOCS_PATH.test(path)) found.add("Doc");
      if (CODE_PATH.test(path)) found.add(COMMAND_PATH.test(path) ? "Command" : "Code");
      if (DATA_PATH.test(path)) found.add("Data");
    }
  return (["Doc", "Code", "Command", "Data", "Infra"] as const).filter((one) => found.has(one));
}

/** What the pass adds for each kind of work, as the chapter's table states it. */
export const KIND_ADDS: Record<string, string> = {
  Doc: "every touched file brought up to date for its purpose; the voice lens and the prose reviewer; every link resolved; the site regenerated and walked",
  Code: "the contract first; generated files regenerated; comments, docs and tests brought up to date; the unit tests of the touched projects; the showcase case of any changed unit; the change reviewer",
  Command: "one run from a real checkout; the help text, the guide and the plugin's restate brought up to date; the plugin rebuilt and installed",
  Data: "the dataset check; every site and screen that reads it drawn and looked at",
  Infra: "`spnutils infra validate` and `infra test`; the plan read back before any apply",
};

/** The lenses a batch's paths call for (RULE.DEVEX.AGENT.242's table, read by path). */
export function lensesOwed(commits: Ledger["commits"]): string[] {
  const owed = new Set<string>();
  for (const commit of commits)
    for (const path of commit.paths) {
      if (ESTATE_PROJECT.test(commit.project ?? "")) { owed.add("infra"); owed.add("trust"); continue; }
      if (DOCS_PATH.test(path)) owed.add("voice");
      if (SURFACE_PATH.test(path)) { owed.add("ux"); owed.add("ui"); owed.add("voice"); }
      else if (CODE_PATH.test(path)) owed.add("architect");
    }
  return [...owed].sort();
}

const part = (number: number, name: string, state: PassPart["state"], why: string): PassPart => ({ part: number, name, state, why });

/**
 * The eight parts for one batch: the commits of the ledger made after the last whole pass, what the ledger holds of them, the lenses
 * whose verdicts the window recorded since the batch began, and what the agent stated.
 */
export function readPass(ledger: Ledger, batch: Ledger["commits"], lenses: ReadonlyArray<string>, said: PassSaid): PassPart[] {
  const held: Ledger = { ...ledger, commits: batch };
  const stated = (number: number, name: string, value: string | null | undefined, flag: string, what: string): PassPart =>
    value?.trim() ? part(number, name, "done", value.trim()) : part(number, name, "open", `${what}: state it with \`${flag}\``);

  const unread = patchCommits(held).length;
  const owedLenses = lensesOwed(batch);
  const missingLenses = owedLenses.filter((one) => !lenses.includes(one));
  const proofs = proofsMissing(held);
  const surface = batch.filter((one) => one.paths.some((path) => SURFACE_PATH.test(path)));
  const surfaceAt = Math.max(0, ...surface.map((one) => one.at));
  const looked = [...(ledger.templateReviews ?? []), ...(ledger.surfaceRuns ?? [])].some((one) => one.at >= surfaceAt);
  const commands = changedCommands(batch);
  const unrun = commands.filter((one) => !ranAfter(held, one.command, one.since)).map((one) => one.command);

  return [
    stated(1, "each result against the agreed item", said.agreed, "--agreed \"<the item and where it is written>\"", "the results are checked against what was agreed, never against the helper's brief"),
    !batch.length ? part(2, "every changed file read", "not owed", "no commit in this batch")
      : unread ? part(2, "every changed file read", "open", `${unread} commit(s) with no change review started after them`)
        : part(2, "every changed file read", "done", "a change review was started after the last commit"),
    !owedLenses.length ? part(3, "the lenses the work calls for", "not owed", "no path of this batch calls for a lens")
      : missingLenses.length ? part(3, "the lenses the work calls for", "open", `no verdict from: ${missingLenses.join(", ")}`)
        : part(3, "the lenses the work calls for", "done", `verdicts from ${owedLenses.join(", ")}`),
    !proofsOwed(batch).length ? part(4, "the tests of what changed", "not owed", "no path of this batch owes a proof")
      : proofs.length ? part(4, "the tests of what changed", "open", `no passing run of ${proofs.join(", ")}`)
        : part(4, "the tests of what changed", "done", "each proof owed has a passing run"),
    said.walked?.trim() ? part(5, "every site and page walked", "done", said.walked.trim())
      : !surface.length ? part(5, "every site and page walked", "not owed", "no surface path in this batch")
        : looked ? part(5, "every site and page walked", "done", "a page was read against its template after the last surface commit")
          : part(5, "every site and page walked", "open", "no page was looked at after the last surface commit: walk it, or state the walk with `--walked \"<addresses>\"`"),
    !commands.length ? part(6, "every changed command run once", "not owed", "no command file changed")
      : unrun.length ? part(6, "every changed command run once", "open", `not run since its change: ${unrun.join(", ")}`)
        : part(6, "every changed command run once", "done", commands.map((one) => one.command).join(", ")),
    stated(7, "every correction has a rule, a check and a pass", said.corrections, "--corrections \"<rule, check and pass, or none>\"", "each correction of this batch gets a rule, a check and a pass over every place it applies"),
    part(8, "the batch's outcome is logged", "done", "this command writes it on the loop stream"),
  ];
}
