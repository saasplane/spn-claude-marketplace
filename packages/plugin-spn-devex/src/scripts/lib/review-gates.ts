// RESTATES: spn-foundation docs/04-capabilities/01-devex/03-agent/01-agent/02-review-gates.md § Read enough · § Prove properly
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// Two checks the stop hook runs on a reply, both read in milliseconds and neither calling a model.
//
//   checkProposalMarks   gate 0: a reply that proposes a shape carries the marks Today, Decided or New, and a source on each Today line.
//                        A FORM CHECK: it cannot tell whether a source is true, which stays with the review panel.
//   checkNewNeighbour    a part marked New names its nearest existing construct: the file and lines read, or that none was found (RULE.DEVEX.AGENT.221).
//   checkFileChangeTable file changes are shown as a tree, never a table (RULE.DEVEX.AGENT.224).
//   checkShownFile       a block that shows a file or record of a known kind cites a real file of that kind (RULE.DEVEX.AGENT.222).
//   checkActClaims       a claim of "pushed", "merged" or "released" with no such act on the window's ledger (RULE.DEVEX.AGENT.218).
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

import { readFileSync } from "node:fs";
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
/** A neighbour cited: a file with a line, as `contract/states/site.ts:40`, or `file:40-60`. */
const NEIGHBOUR = /[\w./@-]+\.[A-Za-z]{1,5}:\d+/;
/** The words that say a search found nothing. */
const NONE_FOUND = /\b(?:none found|found none|found nothing|no (?:existing )?(?:neighbour|neighbor|construct|precedent)|searched (?:and|for)[^|\n]{0,60}(?:none|nothing))\b/i;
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
  // A NEW PART NAMES ITS NEAREST EXISTING CONSTRUCT (RULE.DEVEX.AGENT.221): a shape made up while a real one already stood is the error this closes.
  const unnamed = marked.filter((one) => one[1].toLowerCase() === "new" && !(NEIGHBOUR.test(one[2]) || NONE_FOUND.test(one[2])));
  if (unnamed.length)
    return [{ check: "proposal-marks", message:
      `${unnamed.length} New line${unnamed.length > 1 ? "s" : ""} of this proposal name${unnamed.length > 1 ? "" : "s"} no nearest existing construct. ` +
      "Before a part is New, search for what stands: cite the file and lines of the nearest real one (a record, a type, a page, a rule) and say what the part adds to it, " +
      "or say you searched and found none (RULE.DEVEX.AGENT.221)." }];
  return [];
}

/** How many parts a reply marks Today, Decided or New, and how many Today lines name a source: what the loop log counts as `marked` and `cited`. */
export function proposalMarkStats(reply: string): { marked: number; cited: number } {
  const marked = [...reply.matchAll(MARKED)];
  return { marked: marked.length, cited: marked.filter((one) => one[1].toLowerCase() === "today" && SOURCE.test(one[2])).length };
}

/**
 * A handover whose `live now:` line says nothing runs while the ledger holds a serve started and not stopped (RULE.DEVEX.AGENT.218): the next
 * window is told what is up. A reply with no `live now:` line, or one that names what runs, is not read.
 */
/** A claim that everything is stopped, and a claim in the window's own voice that a server it started runs. */
const ALL_STOPPED = /\b(?:I(?:'ve|\s+have)?\s+(?:now\s+)?stopped\s+(?:all|every|everything|them all)|(?:all|every)\s+(?:of\s+)?(?:the\s+|my\s+)?(?:servers?|services?)\s+(?:is|are|were|was)\s+(?:now\s+)?stopped|nothing\s+is\s+(?:still\s+)?running)\b/i;
const LEFT_RUNNING = /\bI(?:'ve|\s+have)?\s+(?:left\s+[^.\n]{0,60}\b(?:running|up|live)\b|started\s+[^.\n]{0,40}\b(?:server|service|app|demo)\b)/i;

/**
 * A claim of running or stopped, held to the process ids of the servers this window started (RULE.DEVEX.AGENT.218).
 * Only a server with a known process id is judged, and only the window's own, so a server somebody else runs holds nobody.
 */
export function checkServeClaims(reply: string, serves: ReadonlyArray<{ name: string; pid?: number; running: boolean }>): Warning[] {
  const counted = serves.filter((one) => one.pid);
  const up = counted.filter((one) => one.running);
  const say = (message: string): Warning[] => [{ check: "serve-claim", message: `${message} (RULE.DEVEX.AGENT.218).` }];
  if (up.length && ALL_STOPPED.test(reply))
    return say(`The reply says every server is stopped, and ${up.map((one) => `${one.name} (pid ${one.pid})`).join(", ")}, which this window started, still runs. Stop it by its process id, or say it runs`);
  if (counted.length && !up.length && LEFT_RUNNING.test(reply))
    return say(`The reply says a server this window started runs, and none of its process ids does: ${counted.map((one) => `${one.name} (pid ${one.pid})`).join(", ")}. Start it again, or say it stopped`);
  return [];
}

export function checkLiveNow(reply: string, running: readonly string[]): Warning[] {
  if (!running.length) return [];
  const line = /^\s*live now\s*:\s*(.*)$/im.exec(reply);
  if (!line || !/^(?:none|nothing|no\b|n\/a|—|-)/i.test(line[1].trim().replace(/[`*]/g, ""))) return [];
  return [{ check: "handover", message:
    `The handover says nothing is live, and this window's ledger holds ${running.join(", ")} started and not stopped. ` +
    "Name what runs on the `live now:` line, so the next window finds it up (RULE.DEVEX.AGENT.218)." }];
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
  templateReviews?: ReadonlyArray<{ at: number; page: string }>;
  commandRuns?: ReadonlyArray<{ at: number; words: string }>;
  surfaceRuns?: ReadonlyArray<{ at: number; file: string }>;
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
export const ESTATE_PROJECT = /^spn-(?:support-)?infra$/;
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

/** A reply that says a showcase, a site or a page is ready: the sentence names the page and the readiness. */
const PAGE_READY = /\b(?:showcase|site|sites|page|pages|screen|screens)\b[^.!?\n]{0,80}\b(?:is|are)\s+(?:now\s+|all\s+)?ready\b|\bready for (?:your )?review\b[^.!?\n]{0,60}\b(?:showcase|site|page|pages)\b|\b(?:showcase|site|page|pages)\b[^.!?\n]{0,60}\bready for (?:your )?review\b/i;
/** Words in the sentence that make it a plan or a condition, not a claim. */
const READY_NOT = /\b(?:not|never|no|until|before|once|when|if|should|must|will|would|needs?|waits?|awaiting)\b|n't\b/i;

/**
 * A showcase or site page is never called ready before it has been looked at against its template (RULE.DEVEX.AGENT.239): a reply that says
 * so while the window's ledger holds no template review of a page is sent back once, with the table the developer is told ready with. A
 * template review is the surface review skill, or a `docs page check` or `docs page look` of a page. A window that wrote nothing is not held.
 */
export function checkTemplateReviewed(reply: string, ledger: Ledger, on: boolean): Warning[] {
  if (!on) return [];
  const steps = ledger.work?.steps;
  if (steps && !steps.includes("write") && !steps.includes("prove")) return [];
  const prose = reply.replace(/```[\s\S]*?```/g, "");
  const claim = prose.split(/(?<=[.!?])\s+|\n+/).some((sentence) => PAGE_READY.test(sentence) && !READY_NOT.test(sentence));
  if (!claim || (ledger.templateReviews ?? []).length) return [];
  return [{ check: "template-review", message:
    "This reply says a showcase or site page is ready, and this window has reviewed no page against its template. " +
    "Before it is ready, read the page's template and the brief's section → present tables, look at the page itself in a browser, light and dark at 1440 and 390, " +
    "and finish only when the page matches its template; a clean check is not finished (RULE.DEVEX.AGENT.239). " +
    "Then say it once with the Ready table: build line first, a row for each page with what to look at and the full address last, and what is not ready apart." }];
}

/** A file a surface change is made in: a site's data, a design-system unit, a web app's source, or a page's styles. */
export const SURFACE_PATH = /(?:^|\/)data\/sites\/|(?:^|\/)packages\/support-web-ds[\w-]*\/src\/|(?:^|\/)apps\/web-[\w-]+\/src\/|\.(?:tsx|css)$/;

/** A run file as the gate reads it: its verdict and the pages it read; null where it cannot be read. */
export type SurfaceRun = { verdict: string; pages: string[] };
export function readSurfaceRun(file: string): SurfaceRun | null {
  try {
    const run = JSON.parse(readFileSync(file, "utf8")) as { verdict?: unknown; pages?: Array<{ url?: unknown }> };
    if (typeof run.verdict !== "string") return null;
    return { verdict: run.verdict, pages: (run.pages ?? []).map((page) => String(page?.url ?? "")).filter(Boolean) };
  } catch { return null; }
}

/**
 * A surface change is ready only after a passing review run newer than its last commit (RULE.SUPPORT.SURFACE.720): a reply that says a page, a site
 * or the showcase is ready, or claims ready, after this window committed a surface file, is sent back unless the newest `spnutils apps surface
 * review` run recorded after that commit reads PASS and names the pages it read. A failing run is named with its file, so the fix starts there.
 */
export function checkSurfaceReviewed(reply: string, ledger: Ledger, on: boolean, read: (file: string) => SurfaceRun | null = readSurfaceRun): Warning[] {
  if (!on) return [];
  const prose = reply.replace(/```[\s\S]*?```/g, "");
  const pageClaim = prose.split(/(?<=[.!?])\s+|\n+/).some((sentence) => PAGE_READY.test(sentence) && !READY_NOT.test(sentence));
  if (!pageClaim && !claimsReady(reply)) return [];
  const surface = owedCommits(ledger).filter((one) => one.paths.some((path) => SURFACE_PATH.test(path)));
  if (!surface.length) return [];
  const since = Math.max(...surface.map((one) => one.at));
  const runs = (ledger.surfaceRuns ?? []).filter((one) => one.at >= since).sort((a, b) => b.at - a.at);
  const newest = runs.length ? { file: runs[0].file, run: read(runs[0].file) } : null;
  if (newest?.run && newest.run.verdict === "PASS" && newest.run.pages.length) return [];
  const why = !newest ? "no `spnutils apps surface review` run was made after the window's last surface commit"
    : !newest.run ? `the newest review run, ${newest.file}, cannot be read`
    : newest.run.verdict !== "PASS" ? `the newest review run reads ${newest.run.verdict}: ${newest.file}`
    : `the newest review run names no page: ${newest.file}`;
  return [{ check: "surface-review", message:
    `This reply calls a surface change ready, and ${why}. ` +
    "Run `spnutils apps surface review <url…>` (or `--site <code>`) over the pages the change touched, fix what it fails, and say ready once a run reads PASS. " +
    "The run file names every page it read, and the developer is shown those pages (RULE.SUPPORT.SURFACE.720)." }];
}

/** The acts a reply can claim, and the ledger kind that backs each. */
const ACT_CLAIMS: ReadonlyArray<[RegExp, "push" | "merge" | "release", string]> = [
  [/\bpushed\b/gi, "push", "pushed"], [/\bmerged\b/gi, "merge", "merged"], [/\breleased\b/gi, "release", "released"],
];
/** The words that make a sentence a claim of the act done by this window: a first person, or the work as the subject of a passive. */
const DONE_BY = /(?:\b(?:I|we)(?:'ve|\s+have)?\s+(?:now\s+|just\s+|already\s+|both\s+)?$|\b(?:branch(?:es)?|commits?|changes?|PRs?|pull requests?|work|plugin|book|both|all|it|they)\s+(?:is|are|was|were|has been|have been)\s+(?:now\s+|just\s+|already\s+)?$)/i;
/** Words in the same sentence that make the act a thing not done: a negation, a condition, a plan or somebody else's act. */
const NOT_DONE = /\b(?:not|nothing|never|no|none|without|isn't|haven't|hasn't|aren't|wasn't|don't|doesn't|until|before|once|when|if|should|must|will|would|can|could|to be|needs?|waits?|awaiting|by (?:the )?(?:developer|you|them|someone))\b|n't\b/i;

/** The acts a reply claims this window did, as `push`, `merge` or `release`, read form only: a first person or the work as the subject, and no negation or plan in the sentence. */
export function actsClaimed(reply: string): Array<"push" | "merge" | "release"> {
  const found = new Set<"push" | "merge" | "release">();
  for (const sentence of reply.replace(/```[\s\S]*?```/g, " ").split(/(?<=[.!?:;])\s+|\n+/))
    for (const [pattern, kind] of ACT_CLAIMS) {
      for (const hit of sentence.matchAll(pattern)) {
        const before = sentence.slice(0, hit.index);
        if (DONE_BY.test(before) && !NOT_DONE.test(sentence)) found.add(kind);
      }
    }
  return [...found];
}

/**
 * A claim of "pushed", "merged" or "released" held to the ledger: a claim with no act of its kind on the window's ledger is sent back once
 * (the stop hook's once-only rule makes it a nudge), naming the command to run or the words to change. A window that only read or discussed
 * is never held to it, and the ledger is read, never the transcript. A failed command writes no act, so it backs nothing.
 */
export function checkActClaims(reply: string, ledger: Ledger & { acts?: ReadonlyArray<{ kind: string }> }, on: boolean): Warning[] {
  if (!on) return [];
  const steps = ledger.work?.steps;
  if (steps && !steps.includes("write") && !steps.includes("prove")) return [];
  const claimed = actsClaimed(reply).filter((kind) => !(ledger.acts ?? []).some((act) => act.kind === (kind === "push" ? "push" : kind)));
  if (!claimed.length) return [];
  const words = claimed.map((kind) => (kind === "push" ? "pushed" : kind === "merge" ? "merged" : "released"));
  return [{ check: "act-claim", message:
    `This reply says the work is ${words.join(" and ")}, and the window's ledger holds no ${claimed.join(" or ")} that succeeded. ` +
    "Run the command and read its success line, or say what is true: committed, not pushed; a pull request open, not merged; built, not released. " +
    "A failed or refused command is not an act (RULE.DEVEX.AGENT.218)." }];
}

/** The shapes of a known kind that a block can show: the kind it is, and the keys or words that tell it. */
const SHAPES: ReadonlyArray<{ kind: string; label: string; test: (code: string) => boolean }> = [
  { kind: "site-files", label: "a site settings record (SITE_SETTINGS)", test: (code) => ["identity", "look", "serving", "guard"].filter((key) => new RegExp(`"${key}"\\s*:`).test(code)).length >= 3 },
  { kind: "repo-manifest", label: "a node manifest (spn.apps.kind.json)", test: (code) => /"mtype"\s*:\s*"(?:TOOLCHAIN|CONTRACT|SUPPORT_[A-Z]+|MODULE_[A-Z]+|CLIENT_API|APP_[A-Z]+)"/.test(code) && /"name"\s*:/.test(code) },
  { kind: "repo-manifest", label: "a repository manifest (spn.devex.repo.json)", test: (code) => /"mtype"\s*:\s*"(?:FOUNDATION|WORKSPACE|DEVEX|APPS|INFRA|CLAUDE_MARKETPLACE|GENERAL)"/.test(code) },
  { kind: "contract-state", label: "a contract state", test: (code) => /export\s+(?:interface|type|enum|class)\s+SP[A-Z]\w+/.test(code) },
];
const FENCE = /```(json|jsonc|ts|tsx|typescript)[^\n]*\n([\s\S]*?)```/g;
/** A real file cited beside the block: a path with a folder and a file extension, outside any fence. */
const REAL_FILE = /(?:^|[\s`(])(?:[\w.@-]+\/)+[\w.@-]+\.(?:json|ts|tsx|md)(?::\d+(?:-\d+)?)?\b/;

/**
 * A block that shows a file or record of a known kind starts from the map (RULE.DEVEX.AGENT.222): the kind is resolved with `rules show --path`
 * or `rules place`, its card and a real file of it are read, and that file is cited beside the block. A form check on fenced json and ts: a
 * block whose keys match a known kind's shape and a reply that cites no real file outside the fences is noted once. It cannot tell whether the
 * cited file is the right one; the panel does.
 */
export function checkShownFile(reply: string): Warning[] {
  const shown = [...reply.matchAll(FENCE)].flatMap((one) => SHAPES.filter((shape) => shape.test(one[2])).map((shape) => shape.label));
  if (!shown.length) return [];
  const outside = reply.replace(/```[\s\S]*?```/g, " ");
  if (REAL_FILE.test(outside)) return [];
  return [{ check: "shown-file", message:
    `This reply shows ${[...new Set(shown)].join(" and ")} and cites no real file of that kind beside it. ` +
    "Resolve the kind first (`spn-devex rules show --path <file>`, or `rules place <kind>` for a new one), read its card and one real file of it, and cite that file and its lines next to the block, so the shape is the one that exists and not one made up (RULE.DEVEX.AGENT.222)." }];
}

/** A table row that lists a file path: a folder, a file name and an extension in one cell. */
const PATH_CELL = /(?:^|[\s|`(])(?:[\w.@-]+\/)+[\w.@-]+\.[A-Za-z]{1,5}\b/;
/** The words (or marks) a row uses to say what happens to the file. */
const CHANGE_WORD = /\b(?:new|added?|changed?|modified|edited|removed?|deleted?|updated?)\b|(?:\|\s*[+~\u2212-]\s*\|)/i;

/**
 * File changes are shown as a tree of real paths, never as a table (RULE.DEVEX.AGENT.224): a reply that lists three or more file paths with new, changed or
 * removed marks in a markdown table is told to show them as a tree, each line marked `+`, `~` or `−` with one short note. A note and never a refusal; it reads
 * the table rows outside any fence and nothing more.
 */
export function checkFileChangeTable(reply: string): Warning[] {
  const rows = reply.replace(/```[\s\S]*?```/g, " ").split("\n").filter((line) => /^\s*\|/.test(line) && !/^\s*\|[\s:|-]+$/.test(line));
  const listed = rows.filter((row) => PATH_CELL.test(row) && CHANGE_WORD.test(row));
  if (listed.length < 3) return [];
  return [{ check: "file-change-table", message:
    `This reply lists ${listed.length} files with what happens to each in a table. Show file changes as a tree of real paths from the repository root down, ` +
    "each line marked `+` new, `~` changed or `\u2212` removed with one short note of what changes, and an unchanged folder only where it places a changed file (RULE.DEVEX.AGENT.224)." }];
}

/** A reply that calls a whole piece of work done or ready, not one file or one step: the workstream, the arc, or everything asked. */
const WHOLE = /\b(?:the\s+)?(?:workstream|arc|\d{2,3}(?:-[a-z][\w-]*)?|everything|all\s+(?:of\s+(?:it|this)|the\s+(?:work|orders|rows|gaps|items)))\s+(?:is|are)\s+(?:now\s+|all\s+)?(?:done|ready|complete|finished|landed)\b/i;
/** The audit's one line: how many decided items landed, and how many did not, each counted once. */
const AUDIT_LINE = /\baudit\b[^\n]*\b\d+\s+landed\b[^\n]*\b\d+\s+(?:partial|not landed|superseded|moved|dropped)\b/i;

/**
 * WORK IS CALLED DONE AFTER ONE AUDIT (RULE.DEVEX.WORKSPACE.808): a reply that calls a workstream, an arc or everything done or ready carries the audit's line, each
 * decided item counted once as landed, partial, not landed or superseded. Returns the finding, or none.
 */
export function checkAuditLine(reply: string): { check: string; message: string }[] {
  const text = reply.replace(/```[\s\S]*?```/g, "");
  if (!WHOLE.test(text) || /\b(?:not|isn't|aren't|until|once|when|before)\b[^.\n]{0,40}\b(?:done|ready|complete|finished|landed)\b/i.test(WHOLE.exec(text)![0]) || AUDIT_LINE.test(text)) return [];
  return [{ check: "audit-line", message: "This reply calls the whole work done or ready and shows no audit. Read every decided item against the workstream's branches and mark each once, then say it in one line: `Audit: <n> landed · <n> partial · <n> not landed · <n> superseded`, naming each that is not landed (RULE.DEVEX.WORKSPACE.808)." }];
}

/** A reply that calls a showcase or a site ready to look at. */
const SHOWCASE_READY = /\b(?:showcase|surface site|storybook)\b[^.\n]{0,80}\b(?:ready|up|updated|live)\b/i;

/**
 * THE SYMBOL INDEX IS WRITTEN AGAIN AFTER A PACKAGE BUILD (RULE.DEVEX.WORKSPACE.807): a build empties it, so a showcase called ready after a build with no
 * `spnutils apps gen symbols` since draws its index pages empty. Read from the commands the window ran. Returns the finding, or none.
 */
export function checkSymbolsAfterBuild(reply: string, ledger: Pick<Ledger, "commandRuns">): { check: string; message: string }[] {
  if (!SHOWCASE_READY.test(reply)) return [];
  const last = (pattern: RegExp): number => Math.max(0, ...(ledger.commandRuns ?? []).filter((one) => pattern.test(one.words)).map((one) => one.at));
  const built = last(/^apps\s+build\b/);
  if (!built || last(/^apps\s+gen\s+symbols\b/) > built) return [];
  return [{ check: "symbols-after-build", message: "This reply calls the showcase ready, and a package was built after the symbol index was last written, which empties it. Run `spnutils apps gen symbols <package>` for the package built, open a page that reads the index, then say it (RULE.DEVEX.WORKSPACE.807)." }];
}

/**
 * EACH STEP A PROPOSAL SHOWS IS IN ITS ONE FILE THE SAME TURN (RULE.DEVEX.AGENT.248), since the go builds only from the file's lines: a reply that holds a Proposal block in a
 * turn that wrote no proposal file is sent back. `shows` says whether the reply holds the block. Returns the finding, or none.
 */
export function checkShownStep(shows: boolean, ledger: { turnAt?: number; proposalAt?: number }): { check: string; message: string }[] {
  if (!shows || ledger.turnAt === undefined || (ledger.proposalAt ?? 0) >= ledger.turnAt) return [];
  return [{ check: "shown-step", message: "This reply shows a proposal, and its file was not written in this turn. Write each line shown into the workstream's overview or page (`workstream overview write` · `workstream page write`), or, in a workstream of the older format, into its one proposal file, `notes/<arc>/work/<subject>-proposal.md`, marked with the decision, the quoted words, today or open; the go builds only from those lines (RULE.DEVEX.AGENT.248)." }];
}

/** A file no reviewer reads: generated, built or locked. */
const UNREAD = /(?:^|\/)(?:dist|generated|node_modules|validators)\/|(?:pnpm-lock\.yaml|package-lock\.json|yarn\.lock|openapi\.json|\.gen\.ts|\.snap)$/;
const DOCS_ONLY = /\.(?:md|mdx|txt)$/;
/** The most a reviewer reads in one patch, in tokens. */
export const REVIEW_TOKENS = 60_000;

/**
 * THE CHANGE REVIEW A COMMIT OWES (RULE.DEVEX.AGENT.205), as the line the agent is told right after it: the files to read with the generated and lock files left out, split
 * where they pass 60,000 tokens, and the smaller model for a patch that is docs alone. Null under the floor, with nothing to read, or while a review runs, whose
 * patch the commit then joins.
 */
export function reviewOwed(commits: ReadonlyArray<Commit>, running: boolean, sizeOf: (path: string) => number): string | null {
  if (running || !commits.length || !pastFloor(commits)) return null;
  const files = [...new Set(commits.flatMap((one) => one.paths))].filter((path) => !UNREAD.test(path));
  if (!files.length) return null;
  const parts: string[][] = [[]];
  let tokens = 0;
  for (const file of files) {
    const cost = Math.ceil(sizeOf(file) / 4);
    if (tokens && tokens + cost > REVIEW_TOKENS) { parts.push([]); tokens = 0; }
    parts[parts.length - 1].push(file); tokens += cost;
  }
  const model = files.every((file) => DOCS_ONLY.test(file)) ? "haiku" : "sonnet";
  return `This patch owes its change review: launch \`spn-devex:spn-change-reviewer\` in the background on \`${model}\`, one at a time, with the work's purpose and ${parts.length > 1 ? `these files in ${parts.length} parts` : "these files"}: ` +
    `${parts.map((part) => part.slice(0, 12).join(", ") + (part.length > 12 ? ` and ${part.length - 12} more` : "")).join(" | ")}. Its hand-back is at most 300 words (RULE.DEVEX.AGENT.205).`;
}
