// RESTATES: spn-foundation docs/04-capabilities/01-devex/03-agent/01-agent/02-review-gates.md § Read enough: sources before a claim · § Prove properly: a review and a proof on record before ready
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// Two checks the stop hook runs on a reply, both read in milliseconds and neither calling a model.
//
//   checkProposalMarks   gate 0: a reply that proposes a shape carries the marks Today, Decided or New, and a source on each Today line.
//                        A FORM CHECK: it cannot tell whether a source is true, which stays with the review panel.
//   checkChangeReviewed  gate 2: a claim of "done" or "ready", while a commit of this window has no change review started after it,
//                        read from the window's patch ledger.
//
// IT EXTENDS `checkProposalRecorded` AND `checkInFlight`. The trigger is the proposal check's own lettered-options test plus four strict
// phrases, never the bare words "recommended" or "the proposal", which a status reply uses. The commit read is the write hook's: it
// reads the patch ledger in the window note, never the transcript (transcripts here reach hundreds of megabytes).
//
// A HELPER'S COMMITS COUNT. A helper's calls carry its window's session id, so its commits land on the same ledger as the window's own.
// A commit that then fails is counted too, which the stop message says how to clear. A refused claim is refused once, by the stop hook's
// own once-only rule, so this nudges and cannot trap a window.
//
// BUDGET: the ledger read is one small JSON file, and only when the reply claims done or ready; median 1 ms, p99 10 ms.
//
//   called by: events/stop.ts

import { isBuilderWorkspace } from "./builder.ts";

type Warning = { check: string; message: string };

/** Phrases that say a reply proposes a shape; the bare words `recommended` and `the proposal` are left out on purpose. */
const PROPOSES_STRICT = /\b(?:I propose|my recommendation|I recommend|the proposal below|proposed shape)\b/i;
const MARK = /\b(?:Today|Decided|New)\b/;
/** A source: a path with a line, a record id, a rule id, a decided-line reference, or a command. */
const SOURCE = /(?:[\w./-]+\.\w+:\d+|\bRULE\.[A-Z]+\.[A-Z]+\.\d+|\bDEC\.[A-Z]+\.[A-Z]+\.\d+|\b[QSf]\d+\b|`spn-devex [^`]+`|`spnutils [^`]+`)/;

/** Whether a reply sets out a proposal in prose that the marks are owed on. A card is not one; the lettered-options test is kept for the signature and no longer triggers it. */
export function proposes(reply: string, _options: boolean): boolean {
  // LETTERED OPTIONS ALONE ARE A CARD, and a card's parts and citations are the card command's (RULE.DEVEX.WORKSPACE.492); the marks are owed by a proposal in prose.
  return PROPOSES_STRICT.test(reply) && !/\bQ\d+\b[^\n]*\n[\s\S]*\bOptions?\b/i.test(reply);
}

/** The parts of a proposal reply: table rows or list lines that start with a mark. */
const MARKED = /^\s*(?:[|*-]\s*)+\**\s*(Today|Decided|New)\b(.*)$/gim;

export function checkProposalMarks(reply: string, options: boolean): Warning[] {
  if (!proposes(reply, options)) return [];
  const marked = [...reply.matchAll(MARKED)];
  if (!marked.length)
    return [{ check: "proposal-marks", message:
      "This reply proposes a shape and marks none of its parts. Mark each part Today (what exists, with the file and line, the record or the rule it was read from), Decided (what was settled, with the line), or New (what you add, and why). " +
      "A part with no mark cannot be told from a guess (RULE.DEVEX.AGENT.202)." }];
  // A DECIDED PART MUST CITE AN ANCHOR: a card number, a decided line, or a quoted word of the developer's. Form only.
  const unanchored = marked.filter((one) => one[1].toLowerCase() === "decided" && !(SOURCE.test(one[2]) || /"[^"]{8,}"|\u201c[^\u201d]{8,}\u201d|\b(?:decided|answered|settled)\b/i.test(one[2])));
  if (unanchored.length)
    return [{ check: "proposal-marks", message:
      `${unanchored.length} Decided line${unanchored.length > 1 ? "s" : ""} of this proposal cite no anchor. A Decided part cites the card that settled it, the decided line, or the developer's own words in quotes; a part that has none is New (RULE.DEVEX.AGENT.202).` }];
  const bare = marked.filter((one) => one[1].toLowerCase() === "today" && !SOURCE.test(one[2]));
  if (bare.length)
    return [{ check: "proposal-marks", message:
      `${bare.length} Today line${bare.length > 1 ? "s" : ""} of this proposal name${bare.length > 1 ? "" : "s"} no source. Add the file and line, the record, or the rule each was read from, or mark the part New (RULE.DEVEX.AGENT.202).` }];
  return [];
}

/** A claim that the work is done or ready, said about the work: not "rows ready to run". */
const CLAIMS = /\b(?:all done|is done|are done|work is done|that(?:'s| is) done|ready for (?:your )?review|is ready for|are ready for|is ready\b|are all ready|PRs? (?:is|are) (?:up|open))\b/i;
/** The narrower claim of ready, which the trigger floor leaves checked even for a small patch. */
const READY = /\b(?:ready for (?:your )?review|is ready\b|are all ready|PRs? (?:is|are) (?:up|open))\b/i;
export const claimsDone = (reply: string): boolean => CLAIMS.test(reply);
export const claimsReady = (reply: string): boolean => READY.test(reply);

/** The agent type of the change reviewer, as a launch names it. */
export const REVIEWER_TYPE = "spn-change-reviewer";

/** The paths of a patch that are published surface or docs: a contract, a doc, a ref, an agent, a book chapter. */
const PUBLISHED = /(?:\/|^)(?:contract|docs|refs|agents|specs)\/|\.(?:md|html)$/;
/** The floor under which a small patch is checked only at a claim of ready: three changed files, or published surface. The floor also holds a hundred changed lines. */
export const FILE_FLOOR = 3;
/** And one hundred changed lines, read from the commit's `numstat` at PostToolUse. */
export const LINE_FLOOR = 100;

/** Whether a patch is past the trigger floor: more than three files, a commit naming no path, or any published-surface path. */
export function pastFloor(commits: ReadonlyArray<{ paths: string[]; lines?: number }>): boolean {
  const files = new Set(commits.flatMap((one) => one.paths));
  const lines = commits.reduce((sum, one) => sum + (one.lines ?? 0), 0);
  return files.size > FILE_FLOOR || lines > LINE_FLOOR || commits.some((one) => !one.paths.length) || [...files].some((path) => PUBLISHED.test(path));
}

/** Whether the refusal applies: the builders' workspace, or a window that turned it on with `SPN_REVIEW_GATES=on`; never where it was turned off. */
export function gatesOn(root: string, env: NodeJS.ProcessEnv = process.env): boolean {
  if (env.SPN_REVIEW_GATES === "off") return false;
  return env.SPN_REVIEW_GATES === "on" || isBuilderWorkspace(root);
}

type Commit = { at: number; paths: string[]; project?: string; lines?: number };
type Proof = { at: number; kind: string; project: string; ok: boolean };
export type Ledger = {
  commits: ReadonlyArray<Commit>; reviewAt?: number; proofs?: ReadonlyArray<Proof>;
  /** The work context's steps, and when each was gained. Absent where none was set, which reads as all four. */
  work?: { steps?: ReadonlyArray<string>; stepAt?: Partial<Record<string, number>> };
};

/**
 * The commits the review and the proof are owed on: none where the work does not reach Write or Prove (a read-only answer is never refused for a
 * missing review), and only those made from the moment Write was gained (a step gained late is checked from there and never backdated).
 */
export function owedCommits(ledger: Ledger): Commit[] {
  const steps = ledger.work?.steps;
  if (steps && !steps.includes("write") && !steps.includes("prove")) return [];
  const since = Math.min(ledger.work?.stepAt?.write ?? Infinity, ledger.work?.stepAt?.prove ?? Infinity);
  return ledger.commits.filter((one) => (Number.isFinite(since) ? one.at >= since : true));
}

/** The commits no review was started after: the patch. */
export const patchCommits = (ledger: Ledger): Commit[] => owedCommits(ledger).filter((one) => one.at > (ledger.reviewAt ?? 0));

/** The proof kinds that answer for code, for a book page, and for data. */
const PROOF_FOR = { code: ["tsc", "vitest", "apps-test", "plugin-suites", "storybook-build"], docs: ["book-check", "artifacts-check"], data: ["dataset-check", "artifacts-check"], estate: ["infra-validate", "infra-test"] } as const;
/** The repositories that hold an estate. */
const ESTATE_PROJECT = /^spn-(?:support-)?infra$/;
const CODE_PATH = /\.(?:ts|tsx|mjs|js)$/;
const DATA_PATH = /(?:^|\/)data\//;
const DOCS_PATH = /(?:^|\/)docs\/.*\.md$/;

/**
 * The proof each project of a patch owes, by the kinds its paths are: a code path owes a type check or a test run, a book page its book check,
 * a data path its dataset check. A commit that names no path owes none, since the owed proof is read from paths.
 */
export function proofsOwed(commits: ReadonlyArray<Commit>): Array<{ project: string; group: keyof typeof PROOF_FOR; since: number }> {
  const owed = new Map<string, { project: string; group: keyof typeof PROOF_FOR; since: number }>();
  for (const commit of commits)
    for (const path of commit.paths) {
      // ESTATE WORK owes `spnutils infra validate` and `infra test`, and then the plan read back against the spn-infra review skill; the repositories are the estate's.
      const group = ESTATE_PROJECT.test(commit.project ?? "") ? "estate" : DATA_PATH.test(path) ? "data" : DOCS_PATH.test(path) ? "docs" : CODE_PATH.test(path) ? "code" : null;
      if (!group) continue;
      const key = `${commit.project ?? ""}|${group}`;
      owed.set(key, { project: commit.project ?? "", group, since: Math.max(owed.get(key)?.since ?? 0, commit.at) });
    }
  return [...owed.values()];
}

/** Whether a passing run of one of these proof kinds answers a commit of this project after its last commit. */
const answered = (ledger: Ledger, kinds: readonly string[], one: { project: string; since: number }): boolean =>
  (ledger.proofs ?? []).some((run) => run.ok && run.at >= one.since && kinds.includes(run.kind) && (!one.project || !run.project || run.project === one.project));

/**
 * The proof owed, over every commit the ledger keeps, that no passing run answers after the project's last commit, each as words. A code, book or
 * data group is answered by any one of its kinds; the estate's is answered only by both `infra validate` and `infra test`.
 */
export function proofsMissing(ledger: Ledger): string[] {
  const missing: string[] = [];
  for (const one of proofsOwed(owedCommits(ledger))) {
    const where = one.project ? ` in ${one.project}` : "";
    if (one.group === "estate") {
      for (const kind of PROOF_FOR.estate) if (!answered(ledger, [kind], one)) missing.push(`\`${kind.replace("-", " ")}\`${where}`);
    } else if (!answered(ledger, PROOF_FOR[one.group], one))
      missing.push(`${one.group === "code" ? "a type check or a test run" : one.group === "docs" ? "the book check" : "the dataset check"}${where}`);
  }
  return missing;
}

/**
 * Gate 2 and the proof, at the stop: a claim of done or ready while the window's ledger holds a patch with no review started after it, or
 * a proof the work owes that no passing run answers. It reads the ledger the hooks keep in the window note, never the transcript, and only
 * when the reply makes the claim. A small patch (the floor) is checked only at a claim of ready.
 */
export function checkChangeReviewed(reply: string, ledger: Ledger, on: boolean): Warning[] {
  if (!on || !claimsDone(reply)) return [];
  const unreviewed = patchCommits(ledger);
  const missing = proofsMissing(ledger);
  const trigger = unreviewed.length ? unreviewed : missing.length ? owedCommits(ledger) : [];
  if (!trigger.length) return [];
  if (!pastFloor(trigger) && !claimsReady(reply)) return [];
  const parts = [
    ...(unreviewed.length ? [`started no change review after ${unreviewed.length > 1 ? `its ${unreviewed.length} commits` : "its commit"}`] : []),
    ...(missing.length ? [`has no passing run of ${missing.join(" and ")}`] : []),
  ];
  return [{ check: "change-review", message:
    `This window committed work and ${parts.join(", and ")}. ` +
    "Start the change reviewer in the background on the patch, run the proof the work owes, and say ready once both are on record. " +
    "If a commit or a run failed, say so. Gate 2 reads each file whole for what a machine cannot check (RULE.DEVEX.AGENT.205, .206)." }];
}
