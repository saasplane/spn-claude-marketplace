#!/usr/bin/env node
// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § The arc · § A step row says where, what work, and how · § Announcing cards · § Mid-work handover · § Prompts during arcs
//           docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § The approach document
//           docs/04-capabilities/01-devex/03-agent/01-agent/01-agent.md § Progress replies
//           docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § When cards apply
//           RULE.DEVEX.WORKSPACE.486, a question is named Q<n> and a suggestion S<n>, with a capital letter, wherever a person reads it
//           RULE.DEVEX.WORKSPACE.206, a close is a milestone, and the agent writes its message before it asks, or right after it closes on a standing grant
//           RULE.DEVEX.WORKSPACE.499, a run in flight never ends the coordinator's turn while unlocked work is open
//           docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § New window timing
// The chapters are the source of truth. A rule change is edited there first, then here, in the same change.
//
// The Stop checks. They read what the turn is about to leave behind, and warn — never refuse, because
// the turn is already written and a refusal would only lose it.
//
//   runnable   a turn that ends while an arc THIS SESSION wrote still has rows ready to run, and no card
//              is open; a row waiting on an open card is not ready. A reply that ends on a promise of the
//              next step is sent back while a decided arc of the window has a ready row, moved or not
//   needs-you  a reply given while a card is open opens with **Needs you**: a card raised this turn in
//              full there, once, and every card still open from an earlier reply named in one line; only
//              cards this window raised, or that no window recorded, count (`raisedBy` in the card's record)
//   reply-shape a Needs you item is never a card or a suggestion by its number alone, and a reply holds no
//              working detail (`lib/working-detail.ts`)
//   notes      a note, once: an answered card a preview shows, whose arc's notes did not move
//   carried    a proposed arc never carries a review point to a later row of itself
//   handover   a reply that says a new window is needed carries the block `workstream handover` prints: the lines of
//              the records (`lib/handover-form.ts`), or for a workstream of arcs the nine labelled lines in one column,
//              once while the work stands, and names each open card in one line; a close or a handover
//              never opens with a table, a heading or a count
//   unfilled-page  a reply that links a `file:///` page still holding a `{{…}}` slot (outside `templates/`) is sent back to fill it or say it is a template (RULE.DEVEX.WORKSPACE.560)
//   how-it-runs, partner-words, page-path  the reply's last asks about running the work, the words a partner cannot open, and its page addresses, after the handover
//   close-message  a turn whose tool results hold a close's success text ends on the closing message: a 🚀 or ✈️ heading, what was
//              delivered, what was learned, Thank you 👍 and that the window can be retired (RULE.DEVEX.WORKSPACE.206)
//   proposal-record  a reply whose Question sets out lettered options names the Q<n> or S<n> that records them, and the number holds a record in the
//              window's workstream (RULE.DEVEX.WORKSPACE.493); a Proposal's own lettered parts and a closing ask to approve are no card (RULE.DEVEX.AGENT.246)
//   reply-blocks  a reply holds a Proposal, a Question and a Suggestion and nothing else: no round of a proposal, a Suggestion with no options table, a Question of
//              two or three options with a ★, no Question that asks again what *Decided here* holds, the views once (RULE.DEVEX.AGENT.185, .245, .246)
//   card-case  a reply that names a card as a lowercase q<n> or s<n> in its prose (outside code, links, URLs and paths) is sent back
//              with each one and its capital form (RULE.DEVEX.WORKSPACE.486)
//   reply-shape also carries the next step: a go of the window with a part ready and not started, or a report waiting to be folded,
//              and no card open, is told its next step on a reply-shape finding, and alone only where the reply names none
//   page-stale an arc this window wrote left its workstream's page, or its preview's status, behind the arcs
//   state      `workstream state check` fails for a workstream of this window: among its findings an arc
//              the page does not carry, a workstream with no page, and a step running on an arc not decided
//   migration  a migration the workspace's ledger lacks still finds old shapes, in any window
//   in-flight  a reply whose last paragraph waits on a run, while a background shell this window started has no completion notice
//              yet, and does not say `Nothing unlocked is left:`, is sent back with the work a run does not lock (RULE.DEVEX.WORKSPACE.499)
//   welcome    a session's first turn opens with the welcome, word for word: a first visit's heading and its three lines, a return's or a handover's heading alone; the clock line
//              under the status line (`orientation.ts`) is allowed and not required
//   hold       while the developer is AWAY (`lib/presence.ts`), a reply that ends on a question or a hold while a decided arc of the
//              window has a ready row is sent back with the row named: a hold is carried, never a stop
//   window     by the developer's presence: PRESENT hears a new window offered at 200k, 300k and 400k, once each, muted by "stay", at this
//              window's own clean point (no row of its arcs running, no helper of it out), and at 400k and past it at the next reply anyway; PRESENT and WATCHING hear the cost line at 500k and the compaction line at 850k, once each, even after "stay"; AWAY hears none
//   corpus    the docs trees still answer the questions only a whole-corpus read can ask
//
// AN ARC IS READ FROM ITS DATA: its header and rows from `arcs/N<nnn>/state.json`, its events from
// `log.jsonl`, and the cards from the workstream's `questions.jsonl`, through `lib/workstream.ts`. An
// arc is named by its data folder, `<workstream>/arcs/N<nnn>`, which is also how the window's note
// records an arc the window wrote.
//
// A CHECK SPEAKS ONCE IN A TURN, AND ONLY ABOUT THIS SESSION'S OWN WORK (RULE.DEVEX.WORKSPACE.198). The
// reply that follows a finding is the answer to it, so a check that spoke at this session's last Stop
// is not run against that answer. The checks that read a page, its arcs and its cards read the
// workstreams bound to this window by the path of its writes, its first prompt or a handover
// (RULE.DEVEX.WORKSPACE.197 and .236, `lib/window.ts`); a workstream another window is still writing is
// unfinished, and that window hears about it. A window bound to none hears nothing about them.
//
// WHILE A ROW IS IN PROGRESS, ONLY A FINDING ABOUT THE REPLY SENDS THE AGENT BACK (RULE.DEVEX.WORKSPACE.244):
// `needs-you`, `reply-shape`, `handover`, `how-it-runs`, `partner-words`, `page-path`, `unfilled-page`, `close-message`, `card-case`, `in-flight`, `proposal-record`, `reply-blocks`, `welcome`, `window` and `hold`. Every other finding is held, and the checks find
// it again at the first turn end where no row is in progress (`splitFindings`).
//
// `corpus` is the newest and the odd one out: every other check here reads what the TURN wrote, and
// that one reads the workspace. It is here because nothing else ran it — `N38` found that every
// corpus tool in this plugin was hand-run, so a defect was only ever found by somebody looking for
// something else. It keeps one verdict per docs tree, keyed by content, in `~/.saasplane/cache/plugins/spn-devex/corpus/`
// — a tree that has not moved since its verdict was written replays it rather than re-running every
// tool over it, which is what makes a per-turn hook affordable; see `checks/corpus.ts` for why that
// matters and what it costs.
//
// `runnable` is the one the developer asked for by name: *you keep getting stuck after reporting, and
// you should continue when there is no blocker.* Reporting is not stopping. A milestone line belongs
// between steps, in the same turn as the next step.

import { cardsShown, checkCardBatch, checkCardRepeat, checkShortCard, checkLinksBlock, checkReplyTitle, checkRenderable, checkSpacing, checkCardStar, checkJoinedLines, checkProseInFence, checkReplySkeleton, checkWaitingEnd, replyKindOf, replyKindsOf } from "../lib/reply-kinds.ts";
import { checkProposalCode } from "../lib/proposal-checks.ts";
import { checkActClaims, checkChangeReviewed, checkShownFile, checkFileChangeTable, checkLiveNow, checkServeClaims, checkProposalMarks, checkSurfaceReviewed, checkTemplateReviewed, claimsDone, gatesOn, proposalMarkStats, checkAuditLine, checkSymbolsAfterBuild, checkShownStep } from "../lib/review-gates.ts";
import { loopEvent, workName } from "../lib/loop-log.ts";
import { readFileSync, readdirSync, rmSync, statSync, mkdirSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { installedVersion, loadedVersion } from "../lib/plugin-version.ts";
import { createHash } from "node:crypto";
import { CORPUS_MARKER, checkCorpus } from "../checks/corpus.ts";
import { replayPanels } from "../lib/panel.ts";
import { checkHowItRuns } from "../checks/how-it-runs.ts";
import { checkPartnerWords } from "../checks/partner-words.ts";
import { checkPagePath } from "../checks/page-path.ts";
import { checkUnfilledPage } from "../checks/unfilled-page.ts";
import { checkWorkstream, heldByStop } from "../checks/workstream-state.ts";
import { ARC_FILE, PREVIEW_FILE, approachOf, arcDataDir, arcStatus, stepsMayStart, arcIdsOf, leafRows, logLinesOf, notesDirOf, previewOf, previewWouldChange, readArc, readJsonl, readQuestions, readyRows, stateFileOf,
         suggestionsFileOf, workstreamsOf } from "../lib/workstream.ts";
import { findWorkingDetail } from "../lib/working-detail.ts";
import { checkCloseFormat } from "../checks/close-format.ts";
import { checkDecidedAnchor } from "../checks/decided-anchor.ts";
import { checkDirectionRecorded } from "../checks/direction-recorded.ts";
import { heldRecords } from "../lib/held-records.ts";
import { checkDecidedInTodo } from "../lib/todo-list.ts";
import { checkOpenDecisionsPut, checkOrdersLeftReady, checkReadyNamesSteps, orderRuns } from "../lib/record-reply.ts";
import { checkChangedCommand } from "../checks/changed-command.ts";
import { checkApprovalPatches } from "../checks/split-plan.ts";
import { readDomains, type DomainViews } from "../lib/domains.ts";
import { ARC_ID, cardName, type ArcData, type LogLine, type Question } from "../lib/workstream-schema.ts";
import { applyLine, standings } from "../lib/migration.ts";
import { MIGRATIONS } from "../lib/migrations/index.ts";
import { cardsOf, holdsOwnCopy, markAge, openWorkstreams } from "../checks/split-plan.ts";
import { exemptWorkstream } from "../checks/doc-check.ts";
import { cyclesTableAt, producedPage } from "../commands/docs/cycles.ts";
import { TERMINAL } from "../checks/arc-status.ts";
import { REPLY_CHECKS, eventWorkspace, workspaceRoot } from "../lib/payload.ts";
import { DEVEX, isApproachPage, workstreamsDir } from "../../../../plugin-support-lib/src/lib/docs-tree.ts";
import { WORKSTREAM_NAME, continueRefusal } from "../lib/handover-continue.ts";
import { isRecordHandover, missingLabels, owedLines } from "../lib/handover-form.ts";
import { sessionDir } from "../../../../plugin-support-lib/src/lib/debug-store.ts";
import { cacheState, goStandings, welcome } from "./orientation.ts";
import { begin, span, end, settle, tagsOf } from "../../../../plugin-support-lib/src/lib/timing.ts";
import { recordUsage, windowSize } from "../lib/usage.ts";
import { currentPerson, outsideStageNote } from "../lib/person.ts";
import { all as allRecords } from "../lib/workstream-records.ts";
import { alreadyTold, deskReviewOf, runningNow, servesOf, takeTold, arcsWrittenSince, fromWorkspace, named, noteCompactOffered, patchOf, readWindow, reposWritten, visitedWorkstreams, windowCompactOffered, windowGoes, windowSet, windowStays } from "../lib/window.ts";
import { type PresenceState, readPresence } from "../lib/presence.ts";
import { runbookFor, runbookLine, unmetMoments } from "../lib/runbooks.ts";
import { asksApproval, blocksOf, checkReplyBlocks } from "../lib/reply-blocks.ts";
import { readTemplate } from "../lib/page-template.ts";

type Warning = { check: string; message: string };

/** A finding that is a runbook's moment (a handover, a close) also names the runbook to follow, when an installed plugin carries it. */
export function withRunbook(found: Warning[], id: string): Warning[] {
  if (!found.length) return found;
  const one = runbookFor(id);
  return one ? found.map((warning) => ({ ...warning, message: `${warning.message} ${runbookLine(one)}` })) : found;
}

// The labels the handover template carries (`templates/workstream/handover-template.md`, which the build copies from the book), in its
// order, as the chapter's table and `workstream handover` hold them (RULE.DEVEX.WORKSPACE.394) for a workstream of arcs; the block of a
// workstream of records has its own lines (`lib/handover-form.ts`). Every handover of an arc owes all nine: a line that has
// nothing to say still says so (`no reload`, `none`), because a label left out cannot be told from a label forgotten. A label counts only
// where it opens a line, lowercase, with its colon, which is the layout the chapter states; the sentence form (`Continue workstream …`,
// `Model: …`) names none of them and is refused as a block missing all nine. `state:` holds what every row reached, and in a go with a plan
// it names `workstream go show`, which prints the parts.
const HANDOVER_LABELS = ["continue", "model", "read first", "pins", "state", "live now", "done when",
  "do not touch", "open"];
const HANDOVER_LABEL_LINE = new RegExp(`^(${HANDOVER_LABELS.join("|")}):(.*)$`);
// `continue:` must carry the workstream (`008-plain-language`) and the arc (`N119`), because the next
// window finds everything else from those two. `events/prompt.ts` reads the same two patterns to
// name a session, so a workstream and an arc are spelled one way for both events.
/** A workstream folder's name, as a text writes it: kept with the other `continue:` patterns, and exported from here as before. */
export { WORKSTREAM_NAME };
/** An arc's address, as a text writes it, read from `ARC_ID`: `N<nnn>`, `ideate` or `follow-ups`. */
export const ARC_NAME = new RegExp(`\\b(?:${ARC_ID.source.slice(1, -1)})\\b`);

/**
 * The labelled lines of a handover block, each with its value. A line that starts with whitespace
 * continues the value above it; any other line that is not a label is ignored.
 */
export function handoverLines(body: string): Map<string, string> {
  const out = new Map<string, string>();
  let last: string | null = null;
  for (const line of body.split("\n")) {
    const m = line.match(HANDOVER_LABEL_LINE);
    if (m) { last = m[1]; out.set(last, m[2].trim()); continue; }
    if (last !== null && /^\s+\S/.test(line)) out.set(last, `${out.get(last)} ${line.trim()}`);
    else last = null;
  }
  return out;
}

// The column every value starts in, counted from 0: the longest label, `do not touch:`, and one space.
export const HANDOVER_COLUMN = Math.max(...HANDOVER_LABELS.map((label) => label.length)) + 2;

/**
 * The column each label's value starts in, counted from 0, in the block's order. A line that starts
 * with whitespace continues the value above it and is not read as a label. A label with no value has
 * no column.
 */
export function handoverColumns(body: string): Map<string, number> {
  const out = new Map<string, number>();
  for (const line of body.split("\n")) {
    const m = line.match(HANDOVER_LABEL_LINE);
    if (!m || !m[2].trim()) continue;
    out.set(m[1], line.length - m[2].trimStart().length);
  }
  return out;
}

/**
 * Whether a fence body is shaped as a handover: two of its labels or more, or the sentence form they
 * replace. One label alone is too little — `state:` opens many a status block that hands nothing on.
 */
function looksLikeHandover(body: string): boolean {
  return isRecordHandover(body) || handoverLines(body).size >= 2 || (/workstream/i.test(body) && /\barc\b/i.test(body));
}

/** One fenced block of a reply: its info string (`diff`, `text`, or empty) and its body. */
type Fence = { info: string; body: string; start: number; end: number };

/**
 * Every fenced block in a reply, read line by line the way markdown reads it.
 *
 * A FENCE CLOSES ONLY ON A LINE THAT IS A FENCE. A lazy ``` pairing closes a ```diff``` block at its
 * first `+```text` line, so a diff of the handover template leaks the template's lines back into the
 * prose, and the `[handover]` check reads a quotation as a direction. A block opens on a line of
 * three or more backticks or tildes (up to three spaces in), and closes on a line of the same
 * character at least as long, with nothing after it. A block never closed runs to the end.
 */
export function fencesOf(reply: string): Fence[] {
  const out: Fence[] = [];
  const lines = reply.split("\n");
  let offset = 0;
  let open: { mark: string; info: string; start: number; bodyStart: number } | null = null;
  for (const line of lines) {
    const next = offset + line.length + 1;
    if (open === null) {
      const m = line.match(/^ {0,3}(`{3,}|~{3,})\s*([^`\s]*)/);
      if (m) open = { mark: m[1], info: m[2].toLowerCase(), start: offset, bodyStart: next };
    } else {
      const m = line.match(/^ {0,3}(`{3,}|~{3,})\s*$/);
      if (m && m[1][0] === open.mark[0] && m[1].length >= open.mark.length) {
        out.push({ info: open.info, body: reply.slice(open.bodyStart, offset), start: open.start, end: Math.min(next, reply.length) });
        open = null;
      }
    }
    offset = next;
  }
  if (open) out.push({ info: open.info, body: reply.slice(open.bodyStart), start: open.start, end: reply.length });
  return out;
}

/** The reply with every fenced block replaced by a space. */
export function withoutFences(reply: string): string {
  let out = "", at = 0;
  for (const fence of fencesOf(reply)) { out += reply.slice(at, fence.start) + " \n"; at = fence.end; }
  return out + reply.slice(at);
}

/**
 * A FENCE THAT QUOTES A TEMPLATE IS NOT A HANDOVER. A `diff` block is a change being previewed, and a
 * block still holding a placeholder of the handover template (`{number}`), or the old `{{…}}`, is a template nobody filled in. Both are somebody's text
 * about a handover, so neither is taken as the block the check asks for.
 */
export function quotesTemplate(fence: Fence): boolean {
  return fence.info === "diff" || fence.body.includes("{{") || (readTemplate("workstream/handover-template.md")?.slots ?? []).some((slot) => fence.body.includes(slot));
}
function read(p: string): string {
  try { return readFileSync(p, "utf8"); } catch { return ""; }
}

function openWorkstreamFolders(root: string): string[] {
  const dir = workstreamsDir(root, "open");
  try { return readdirSync(dir).map((d) => join(dir, d)).filter((d) => statSync(d).isDirectory()); }
  catch { return []; }
}

/** Every arc of a workstream kept as data, each named by its data folder `<workstream>/arcs/N<nnn>`. */
function arcFoldersOf(ws: string): string[] {
  return arcIdsOf(ws).map((arc) => arcDataDir(ws, arc));
}

function pagesOf(ws: string): string[] {
  try { return readdirSync(ws).filter(isApproachPage).map((f) => join(ws, f)); }
  catch { return []; }
}

/** The workstream folder an arc's data folder sits in. */
const homeOf = (arc: string): string => dirname(dirname(arc));
/** An arc's number, from its data folder. */
const idOf = (arc: string): string => basename(arc);
/** An arc's data, from its `state.json`, or null where it has none. */
const dataOf = (arc: string): ArcData | null => readArc(homeOf(arc), idOf(arc));
/** An arc's status, or "" where it has no data. */
/** An arc's status as it reads, from the one owner (RULE.DEVEX.WORKSPACE.307), or "" where its data does not read. */
const statusOf = (arc: string): string => { const data = dataOf(arc); return data ? arcStatus(data) : ""; };
/** The way a command names an arc: the workstream's number and the arc, `<number>/N<nnn>`. */
const arcRef = (arc: string): string => `${basename(homeOf(arc)).slice(0, 3)}/${idOf(arc)}`;


/**
 * A short hash of an arc's rows: each row's id, *What* and state, in the order the arc keeps them. A
 * sitting working ON the arc changes it; a header write, a log line or a status alone does not.
 */
export function rowsMark(data: ArcData | null): string {
  const rows = (data?.rows ?? []).map((row) => [row.id, row.title, row.state ?? null]);
  return createHash("sha256").update(JSON.stringify(rows)).digest("hex").slice(0, 12);
}

/**
 * The rows of an arc ready to run, as the runnable check names them: `row 2 — build it`. They are the
 * rows `workstream rows show --ready` lists (`readyRows`): work rows waiting or ready whose every
 * blocker has resolved, so a row waiting on a card that is open is not one, and is one again once the
 * card is answered (RULE.DEVEX.WORKSPACE.188). A running row is not ready; `runningRows` names it.
 *
 * @param questions  the workstream's question records; read from its `questions.jsonl` when not given
 */
export function readyRowsOf(arc: string, questions?: readonly Question[]): string[] {
  const data = dataOf(arc);
  if (!data) return [];
  return readyRows(homeOf(arc), data, questions ?? readQuestions(homeOf(arc)))
    .map((row) => `row ${row.id} — ${row.title.slice(0, 70)}`);
}

/** When a row last moved to `running`, from the arc's log, or null where the log does not say. */
function runningSince(lines: readonly unknown[], row: string): Date | null {
  for (let at = lines.length - 1; at >= 0; at -= 1) {
    const line = lines[at] as LogLine | undefined;
    if (!line || typeof line !== "object" || line.row !== row || line.kind !== "running") continue;
    const since = new Date(String(line.at));
    return Number.isNaN(since.getTime()) ? null : since;
  }
  return null;
}

/**
 * The rows of an arc that are `running`, each with how long ago its log line moved it there
 * (RULE.DEVEX.WORKSPACE.184). A row whose order is out with an agent is left out: the agent is on it,
 * and its report is what ends the wait.
 *
 * @param out  the rows of this arc whose order is out; read from the arc's orders folder when not given
 */
export function runningRows(arc: string, now = Date.now(), out: Set<string> = ordersOut(arc)): string[] {
  const data = dataOf(arc);
  if (!data) return [];
  const lines = logLinesOf(homeOf(arc), idOf(arc));
  return leafRows(data)
    .filter((row) => row.state === "running" && !out.has(row.id.toLowerCase()))
    .map((row) => `row ${row.id} — ${row.title.slice(0, 70)} (running for ${markAge(runningSince(lines, row.id), now)})`);
}

/**
 * Whether work still runs: an order of a workstream of records is RUNNING (`orderRuns`), or in the old shape a row of an arc in one of this window's workstreams is
 * `running` (RULE.DEVEX.WORKSPACE.189). The Stop event says nothing about whether the agent now waits, so the
 * state is how a progress reply is told from a reply that waits.
 *
 * A row whose order is out with an agent counts here, though `runningRows` leaves it out: that agent
 * is the work that runs, and so does an order of the arc with no report beside it, whatever its row
 * reads (MKT.SCRIPTS.512). An arc whose status is terminal does not count, because a row left running in
 * a finished arc is history, and it would hide the open cards for as long as the arc stays open.
 *
 * @param mine  the workstreams this window works on; a row in any other is another window's work
 */
export function workRuns(root: string, mine: Set<string>): boolean {
  const records = heldRecords(root);
  if (records !== null && orderRuns(records, currentPerson(root))) return true;
  return openArcs(root, mine).some((arc) => {
    const data = dataOf(arc);
    if (!data || TERMINAL.has(arcStatus(data))) return false;
    // A BACKGROUND HELPER WITH NO REPORT YET IS WORK THAT RUNS: its order sits in `orders/` with no report beside it (S73).
    return ordersOut(arc).size > 0 || leafRows(data).some((row) => row.state === "running");
  });
}

// A REPORT SITS BESIDE ITS ORDER, `57.md` and `57.report.md` (01-workstream.md § The folder); `57-report.md`
// is the name older orders of an open workstream still carry. A ledger is the child's running log, not an order.
const REPORT_SUFFIXES = [".report.md", "-report.md"];
const LEDGER_SUFFIX = ".ledger.md";
// The rows an order is for, as its first heading names them: `# Order 04a — N006 row 4: …`, or for an
// order that carries several, `rows 0, 1 and 2` or `rows 0 to 2`.
const ORDER_ROWS = /\brows?\s+(\d+[a-z]?(?:\.\d+[a-z]?)*(?:(?:\s*,\s*|\s+and\s+|\s+to\s+)\d+[a-z]?(?:\.\d+[a-z]?)*)*)/i;

/** The rows a heading names. `0 to 2` is each whole number from the first to the last. */
function rowsNamed(heading: string): string[] {
  const named = ORDER_ROWS.exec(heading)?.[1];
  if (!named) return [];
  const range = /^(\d+)\s+to\s+(\d+)$/i.exec(named.trim());
  if (range) {
    const rows: string[] = [];
    for (let row = Number(range[1]); row <= Number(range[2]); row += 1) rows.push(String(row));
    return rows;
  }
  return named.split(/\s*,\s*|\s+and\s+|\s+to\s+/i).map((row) => row.trim().toLowerCase()).filter(Boolean);
}

/**
 * The rows of an arc whose order is out, by row id. An order is out where a file under the arc's
 * `notes/N<nnn>/orders/` is for that row and no report sits beside it: `03-reports.md` with no
 * `03-reports.report.md`. The rows are the ones the order's first heading names (`row 3`, or
 * `rows 0, 1 and 2`, or `rows 0 to 2` for an order that carries several). Where the heading names
 * none, it is the number that opens the file name, so `04a-…` and `04b-…` are both for row 4. A row
 * with several orders is out until every report is back.
 */
export function ordersOut(arc: string): Set<string> {
  const out = new Set<string>();
  const folder = join(notesDirOf(homeOf(arc), idOf(arc)), "orders");
  let names: string[];
  try { names = readdirSync(folder).filter((name) => name.endsWith(".md")); } catch { return out; }
  for (const name of names) {
    if (REPORT_SUFFIXES.some((suffix) => name.endsWith(suffix)) || name.endsWith(LEDGER_SUFFIX)) continue;
    const stem = name.slice(0, -".md".length);
    if (REPORT_SUFFIXES.some((suffix) => names.includes(`${stem}${suffix}`))) continue;
    const heading = read(join(folder, name)).split("\n").find((line) => /^#\s/.test(line)) ?? "";
    const rows = rowsNamed(heading);
    const numbered = /^(\d+)/.exec(name)?.[1].replace(/^0+(?=\d)/, "");
    for (const row of rows.length ? rows : numbered ? [numbered] : []) out.add(row);
  }
  return out;
}

/**
 * What one SESSION saw at its last `Stop`: when, each arc's rows mark (`rowsMark`), and which checks
 * it reported. Both maps are keyed by the arc's data folder.
 *
 * **THE BASELINE IS PER SESSION, BECAUSE THE WORKSPACE IS SHARED.** One file per workspace compared
 * this window's turn against whichever window stopped last, so an arc another session was executing
 * read as this one's work. In a headless `claude -p` window that fired on `N114`, an arc nobody in
 * that window had touched, after every reply, and forced eight "Blocked" turns.
 *
 * **IT CANNOT USE `git`.** The workstream folder lives at the workspace root, which is not a
 * repository, so `git show HEAD:./arcs/N001/state.json` fails there for every arc.
 */
export type Baseline = { at: number; steps: Record<string, string>; fired?: string[];
                         cards?: string[]; arcs?: Record<string, ArcMark>;
                         /** `stepsMark` as it read when this session wrote a whole handover block. */
                         handover?: string;
                         /** The findings said and not yet gone, by check, as the hash of their words: an identical one is not said again. */
                         told?: Record<string, string>;
                         /** The agent ids of the finished helper transcripts `replayPanels` has read, so a transcript is read once. */
                         panels?: string[] };

/**
 * What one arc looked like at a Stop, for the `notes` and `carried` checks: how many lines its
 * `log.jsonl` held, which is only ever appended to, a signature of its notes (the preview, the plan and
 * the samples under `notes/N<nnn>/`), and its status.
 */
export type ArcMark = { log: number; notes: string; status: string };

/** The window's baseline, `sessions/<id>/stop.json`; a child agent keeps its own beside it, `stop.<agent>.json`. */
const baselineFile = (root: string, session: string, agent: string | null): string =>
  join(sessionDir(root, session), agent ? `stop.${agent.replace(/[^A-Za-z0-9_-]/g, "").slice(0, 80)}.json` : "stop.json");

export function readBaseline(root: string, session: string, agent: string | null = null): Baseline | null {
  try { return JSON.parse(readFileSync(baselineFile(root, session, agent), "utf8")); }
  catch { return null; }
}

/** Every open arc's rows mark, as this Stop sees it. */
function currentSteps(root: string): Record<string, string> {
  const seen: Record<string, string> = {};
  for (const arc of snapshotArcs(root)) seen[arc] = rowsMark(dataOf(arc));
  return seen;
}

export function writeBaseline(root: string, session: string, baseline: Baseline, agent: string | null = null): void {
  try {
    const file = baselineFile(root, session, agent);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, JSON.stringify(baseline), "utf8");
  } catch { /* the check must never fail because it could not write its own note */ }
}

/** The folders a check reads: the ones this window works on, and no others (RULE.DEVEX.WORKSPACE.236). */
function scoped(folders: string[], mine: Set<string>): string[] {
  return folders.filter((folder) => mine.has(basename(folder)));
}

// ---------------------------------------------------------------------------- notes and carried

// The folder of an arc's notes the developer reviews beside its preview and its plan: real files of the
// kind the work produces.
const SAMPLES = "samples";

/**
 * The files an arc's notes hold that an answer must land in: `notes/N<nnn>/preview.html`, which is the
 * arc's spec, `plan.md`, and everything under `samples/`. Orders and scripts are not the spec, so they
 * are left out.
 */
export function notesFiles(arc: string): string[] {
  const folder = notesDirOf(homeOf(arc), idOf(arc));
  const out: string[] = [];
  for (const name of [ARC_FILE, PREVIEW_FILE, "plan.md"]) {
    try { if (statSync(join(folder, name)).isFile()) out.push(join(folder, name)); } catch { /* absent */ }
  }
  const walk = (dir: string): void => {
    let entries: string[];
    try { entries = readdirSync(dir).sort(); } catch { return; }
    for (const entry of entries) {
      const full = join(dir, entry);
      try { if (statSync(full).isDirectory()) walk(full); else out.push(full); } catch { /* next */ }
    }
  };
  walk(join(folder, SAMPLES));
  return out;
}

// A region a command writes inside a page, and the section that holds nothing else: `decision answer` rewrites a
// preview's `open` block itself, and drops its section once no card is shown, so a preview whose only change is
// that has not been brought current by the agent.
// An .html page is not moved by the doc-tags script, so a page still holding the retired `spn:generated` pair is read as it stands.
const GENERATED_SECTION = /<section\b[^>]*>\s*<!--\s*spn:(?:region|generated)\b[\s\S]*?<!--\s*\/spn:(?:region|generated)\s*-->\s*<\/section>/g;
const GENERATED_REGION = /<!--\s*spn:(?:region|generated)\b[\s\S]*?<!--\s*\/spn:(?:region|generated)\s*-->/g;

/** A preview's text as the agent wrote it: without the regions a command writes, its spaces collapsed. */
export const previewAsWritten = (text: string): string =>
  text.replace(GENERATED_SECTION, " ").replace(GENERATED_REGION, " ").replace(/\s+/g, " ").trim();

/**
 * A signature of the notes files. The preview is read for its text as the agent wrote it, so a card leaving its
 * `Open` is not the agent bringing it current; every other file costs a stat, its path, size and time.
 */
function notesSignature(files: string[]): string {
  return createHash("sha256").update(files.map((file) => {
    try {
      if (basename(file) === ARC_FILE || basename(file) === PREVIEW_FILE) return `${file}\u0000${previewAsWritten(readFileSync(file, "utf8"))}`;
      const stat = statSync(file);
      return `${file}\u0000${stat.size}\u0000${stat.mtimeMs}`;
    } catch { return file; }
  }).join("\n")).digest("hex").slice(0, 12);
}

/** Every open arc's mark at this Stop. */
export function arcMarks(root: string): Record<string, ArcMark> {
  const out: Record<string, ArcMark> = {};
  for (const arc of snapshotArcs(root))
    out[arc] = { log: logLinesOf(homeOf(arc), idOf(arc)).length, notes: notesSignature(notesFiles(arc)), status: statusOf(arc) };
  return out;
}

const CARRIED_FORWARD = /\bcarried\b[^.;]{0,40}\bto\s+(?:step|row)\s+\d/i;

/**
 * The card an `answered` line names, which `decision answer` writes as `q94 A · <the words>`; null for any other
 * line. Only an answer to a card can leave a preview behind, and only a preview that shows the card.
 */
const answeredCard = (line: LogLine): string | null =>
  line.kind === "answered" ? /^(q\d+)\b/i.exec(String(line.note ?? ""))?.[1].toLowerCase() ?? null : null;

/**
 * The `notes` and `carried` checks (RULE.DEVEX.WORKSPACE.193), over the lines an arc's `log.jsonl` gained
 * since this session's last Stop, in the arcs this window wrote.
 *
 * `notes`: a soft note, not a refusal. An `answered` line whose card a preview shows (the card's `shownIn`),
 * when the arc's notes did not change. The answer lands in the card and the arc in the same turn, and a
 * preview moves only where it shows that card; whether it changed what the preview shows is the agent's
 * judgement, so the note says so, and it is said once.
 *
 * `carried`: a line saying a point is carried to a later row, in an arc that was PROPOSED. Nothing is
 * built on its spec yet, so the point changes the spec now.
 *
 * @param before   each arc's mark at this session's last Stop; nothing is judged without one
 * @param touched  the arcs this window wrote since then, from the window's note (`lib/window.ts`)
 * @param mine     the workstreams this window owns; an arc of any other is nobody's business here
 * @param visits   the workstreams it only visits: the notes rule still holds for an arc the window itself
 *                 changed there (`touched`), and nothing else about them is read
 */
export function checkNotesLanded(root: string, before: Record<string, ArcMark> | undefined,
                                 touched: Set<string>, mine: Set<string>, visits: Set<string> = new Set()): Warning[] {
  if (!before) return [];
  const out: Warning[] = [];
  const tie = (arc: string) => (mine.has(workstreamOf(arc)) ? "owns" : "visits") as "owns" | "visits";
  for (const arc of openArcs(root, new Set([...mine, ...visits]))) {
    const was = before[arc];
    if (!was || typeof was.log !== "number") continue;
    if (!touched.has(arc)) continue;
    const added = logLinesOf(homeOf(arc), idOf(arc)).slice(was.log)
      .filter((line): line is LogLine => !!line && typeof line === "object");
    if (!added.length) continue;
    const answered = [...new Set(added.map(answeredCard).filter((card): card is string => card !== null))];
    const cards = answered.length ? readQuestions(homeOf(arc)) : [];
    const shownOn = answered.flatMap((id) => {
      const shownIn = cards.find((card) => card.id.toLowerCase() === id)?.shownIn ?? [];
      return shownIn.length ? [{ id, shownIn }] : [];
    });
    if (shownOn.length && notesSignature(notesFiles(arc)) === was.notes) {
      const where = shownOn.map((one) => `${one.id.toUpperCase()} on ${one.shownIn.map((path) => `\`${path}\``).join(", ")}`).join(" · ");
      out.push({ check: "notes", message: named(workstreamOf(arc),
        `A note, not a refusal: \`${fromWorkspace(root, arc)}\` logged an answer this turn to a card a preview shows, and its ` +
        `notes did not move — ${where}. A preview changes only where it shows the card that was answered ` +
        `(RULE.DEVEX.WORKSPACE.193). If the answer changed what that preview shows, bring the section current and name it ` +
        `in a log line: \`spn-devex workstream arc edit ${arcRef(arc)} --note "…"\`; if it did not, nothing is owed.`, tie(arc)) });
    }
    const status = statusOf(arc);
    if ((was.status === "PROPOSED" || status === "PROPOSED") && added.some((line) => CARRIED_FORWARD.test(String(line.note ?? ""))))
      out.push({ check: "carried", message: named(workstreamOf(arc),
        `\`${fromWorkspace(root, arc)}\` is PROPOSED and its log carries a review point to a later row of itself. A proposed ` +
        `arc never does: nothing is built on its spec yet, so the point changes the spec now (RULE.DEVEX.WORKSPACE.193). ` +
        `Write it into the preview and the plan this turn.`, tie(arc)) });
  }
  return out;
}

/** Every arc of the open workstreams this window works on, by its data folder. */
function openArcs(root: string, mine: Set<string>): string[] {
  return scoped(openWorkstreamFolders(root), mine).flatMap(arcFoldersOf);
}

/**
 * Every arc of every open workstream, for the baseline a Stop writes. A snapshot is state and never
 * speech: it is read only for the arcs of this window's workstreams, so a workstream the window binds
 * later already has its marks. It is the one read of every open arc in this file.
 */
function snapshotArcs(root: string): string[] {
  return openWorkstreamFolders(root).flatMap(arcFoldersOf);
}

/** The workstream an arc's data folder sits in, by the workstream folder's name. */
const workstreamOf = (arc: string): string => basename(homeOf(arc));

// A PROMISE OF THE NEXT STEP, in the reply's last paragraph: the agent says what it will do instead of doing it.
// A sentence that asks, or that waits on the developer (`if you`, `once you`), is an offer and no promise.
const PROMISE = /\b(?:I(?:'ll|\s+will|\s+am going to|'m going to|\s+am about to|'m about to)|[Nn]ext,?\s+I\b|[Nn]ext up\b|will (?:now|next)\b)/;
const WAITS_ON_YOU = /\b(?:if|once|when|after|until) you\b|\byour (?:go|answer|call|word)\b/i;

/** Whether the reply's last paragraph, fences set aside, promises the next step rather than taking it. */
export function endsOnPromise(reply: string): boolean {
  const paragraphs = withoutFences(reply).split(/\n\s*\n/).map((one) => one.trim()).filter(Boolean);
  const last = paragraphs.at(-1) ?? "";
  return last.split(/(?<=[.!?])\s+/).some((sentence) => PROMISE.test(sentence) && !sentence.trim().endsWith("?") && !WAITS_ON_YOU.test(sentence));
}

/**
 * Arcs this session wrote that still have rows ready to run, with no card open to block them.
 *
 * @param since    when THIS SESSION last stopped; 0 is its first Stop, and the check stays quiet
 * @param stepsAt  each arc's rows mark at that Stop
 * @param touched  the arcs this window's own tool calls wrote since then, from the window's note;
 *                 `null` where that is not known, and then a `state.json` time newer than `since` stands in
 * @param mine     the workstreams this window works on; the others are read by nobody here
 * @param reply    the reply that ends the turn; one that ends on a promise of the next step is sent back
 *                 while a decided arc of the window has a ready row and no card is open, its rows moved or not
 */
export function checkRunnable(root: string, since: number, stepsAt: Record<string, string>,
                              touched: Set<string> | null, mine: Set<string>, reply = ""): Warning[] {
  const out: Warning[] = [];
  const promises = endsOnPromise(reply);
  // AN ARC A GO CARRIES, WITH A PART NOT LANDED, IS GO-NEXT'S TO SPEAK FOR: the plan knows what is next, and this check
  // would name a row the plan has put in a part.
  let gos: ReturnType<typeof goStandings> = [];
  try { gos = goStandings(root, mine); } catch { gos = []; }

  for (const ws of scoped(openWorkstreamFolders(root), mine)) {
    const questions = readQuestions(ws);
    const cards = questions.filter((one) => one.state === "open");
    for (const arc of arcFoldersOf(ws)) {
      const data = dataOf(arc);
      if (!data) continue;
      if (gos.some((go) => go.workstream === basename(ws) && go.scope.includes(idOf(arc)))) continue;
      // WHICH ARC IS BEING EXECUTED IS A FACT, NOT A CLAIM, AND IT IS THIS SESSION'S FACT. A status
      // word is a claim any window can have written. What this session wrote is in its window's note,
      // and an arc it wrote whose rows moved since its own last Stop is the arc it is executing.
      if (TERMINAL.has(arcStatus(data))) continue;     // its unfinished rows are history, not work
      // AN ARC NOBODY AGREED, OR ONE HELD BY THE DEVELOPER'S WAIT, IS NOT RUNNABLE, whoever touched it: no step
      // starts until the arc is DECIDED with no wait (RULE.DEVEX.WORKSPACE.278).
      if (!stepsMayStart(data)) continue;
      // A PROMISE IS NOT A STOP. A reply that ends on what it will do next, while this arc has a row ready and
      // no card is open, is the stop the developer asked never to see; no baseline is needed to know it.
      if (promises && !cards.length) {
        const ready = readyRowsOf(arc, questions);
        if (ready.length) {
          out.push({ check: "runnable", message: named(basename(ws),
            `This reply ends on what you will do next, and ${idOf(arc)} has ${ready[0]} ready with no card open. Do it in this turn.`) });
          continue;
        }
      }
      // NO BASELINE MEANS NO INFERENCE. A session's first Stop has nothing of its own to compare
      // against, and a headless window has only a first Stop, so it stays quiet.
      if (!since) continue;
      let wrote = false;
      if (touched) wrote = touched.has(arc);
      else { try { wrote = statSync(stateFileOf(ws, idOf(arc))).mtimeMs > since; } catch { wrote = false; } }
      if (!wrote) continue;
      // WRITING ABOUT AN ARC IS NOT EXECUTING IT. A header, a status or a log line is the sitting
      // writing ABOUT the arc; its rows changing is the sitting working ON it. An arc absent from the
      // baseline was opened after it, and that is not evidence of work either.
      const now = rowsMark(data);
      if ((stepsAt[arc] ?? now) === now) continue;            // the record moved, the work did not
      // A RUNNING ROW IS NAMED WITH ITS AGE, NEVER CALLED RUNNABLE. Its state says somebody is on it;
      // whether that is this sitting or a window that has gone, only the developer can say.
      const claimed = runningRows(arc);
      if (claimed.length && !cards.length)
        out.push({
          check: "runnable",
          message: named(basename(ws), `\`${fromWorkspace(root, arc)}\` has ${claimed.length === 1 ? "a row" : `${claimed.length} rows`} running: ` +
            `${claimed.join(" · ")}. If this sitting is on it, finish it and land it with its commit ` +
            `(\`spn-devex workstream row state ${arcRef(arc)} <row> landed\`), or write it \`stopped\` with what was ` +
            `done. If another window is on it, leave it and ask the developer, saying how long it has run ` +
            `(02-workstream/01-workstream.md § A step row says where, what work, and how).`),
        });
      const steps = readyRowsOf(arc, questions);
      if (!steps.length) continue;
      if (cards.length) continue;   // a card blocks: the hold reply covers that case
      out.push({
        check: "runnable",
        message: named(basename(ws), `stopped with runnable work — this session changed the rows of \`${fromWorkspace(root, arc)}\`, and ${steps.length} row` +
          `${steps.length > 1 ? "s are" : " is"} ready to run, and no card is open. The next one is ${steps[0]}. ` +
          `Reporting is not stopping: a milestone line goes between rows, in the same turn as the next row ` +
          `(02-workstream/01-workstream.md § Announcing cards).`),
      });
    }
  }
  return out;
}

// A QUESTION TO THE DEVELOPER OR A HOLD, in the reply's last paragraph: it asks, or it says the work waits on them.
const HOLDS = /\b(?:waiting (?:for|on) (?:you|your)|on hold|holding (?:here|until|for|off)|let me know|your (?:go|call|say|answer)\b|once you (?:say|confirm|decide)|i(?:'ll| will) wait|standing by)\b/i;

/** Whether the reply's last paragraph, fences set aside, ends on a question or a hold. */
export function endsOnQuestionOrHold(reply: string): boolean {
  const paragraphs = withoutFences(reply).split(/\n\s*\n/).map((one) => one.trim()).filter(Boolean);
  const last = paragraphs.at(-1) ?? "";
  return last.endsWith("?") || last.split(/(?<=[.!?])\s+/).some((sentence) => sentence.trim().endsWith("?") || HOLDS.test(sentence));
}

/**
 * THE HOLD CHECK: while the developer is AWAY, a turn that ends on a question to them or on a hold, while a decided arc of the
 * window has a ready row, is sent back with the row named. A hold is carried, never a stop: a turn that ends with nothing
 * running gets no wake-up. While PRESENT or WATCHING nothing changes here, and a card still blocks.
 *
 * @param presence  as `readPresence` reads it
 */
export function checkHold(root: string, mine: Set<string>, reply: string, presence: PresenceState = "PRESENT"): Warning[] {
  if (presence !== "AWAY" || !endsOnQuestionOrHold(reply)) return [];
  let gos: ReturnType<typeof goStandings> = [];
  try { gos = goStandings(root, mine); } catch { gos = []; }
  for (const ws of scoped(openWorkstreamFolders(root), mine)) {
    const questions = readQuestions(ws);
    for (const arc of arcFoldersOf(ws)) {
      const data = dataOf(arc);
      if (!data || TERMINAL.has(arcStatus(data)) || !stepsMayStart(data)) continue;
      if (gos.some((go) => go.workstream === basename(ws) && go.scope.includes(idOf(arc)))) continue;
      const ready = readyRowsOf(arc, questions);
      if (ready.length)
        return [{ check: "hold", message: named(basename(ws),
          `The developer is away, and this reply ends on a question or a hold while ${idOf(arc)} has ${ready[0]} ready. ` +
          `A hold is carried, never a stop: write the question once as a card so it is waiting when they are back, and do ${ready[0]} in this turn.`) }];
    }
  }
  return [];
}

/**
 * A REPLY THAT ENDS A SITTING owes the next window the seven fields, because a session's context ends
 * with the session and the block is the only thing that crosses.
 *
 * WHAT COUNTS AS SAYING SO was the bare word `handover` anywhere in the reply, and that fired on
 * every sentence ABOUT a handover — *the handover marks it as not mine to decide*, *this reply
 * carries no handover block* — so answering a question about the open cards demanded a handover
 * block twice in a row. The check had no tests at all, which is how it survived: an unverified gate
 * is the thing this arc keeps finding. The signal is a statement that a window is needed or that the
 * work is being handed on, or a line that OPENS one, never a passing mention of the noun.
 */
/**
 * Whether this reply PASSES WORK ON, rather than merely naming a session that does not exist yet.
 *
 * THE PAYLOAD CANNOT ANSWER THIS, and saying otherwise would be the fault this whole arc is about.
 * `Stop` fires once per TURN, not once per sitting, so nothing in the event says the session is
 * ending — every turn looks identical to this hook. What the text CAN be read for is whether it
 * DIRECTS somebody to act, and that is a narrower question than whether it contains a phrase.
 *
 * WHY THE NARROWING WAS NEEDED. The first cut matched the words for a replacement session anywhere
 * in the reply, and it refused a reply that said a later build WOULD need one — nothing had changed,
 * no wiring had moved, and no work was being passed to anybody. Warning somebody what a build is
 * about to cost is the normal way to be useful about it, and a check that refuses it teaches people
 * to stop describing consequences.
 *
 * So a future or conditional mention is not a pass-on. A direction is.
 */
// A DIRECTION NAMES WHAT TO DO WITH THE SESSION; A MENTION ONLY NAMES ONE (RULE.DEVEX.WORKSPACE.198).
// The pattern was the noun phrase alone, so "another window closed the workstream" and "a release and
// a new window in each session" read as passing work on. On 2026-10-01 that fired on status replies
// in three sessions. A pass-on now needs the verb that sends the work there, or the next session as
// the one that starts, or the plain words for handing over. A handover block with no such sentence is
// the shape a stop for a question owes, and it is not read as passing work on.
const SESSION = new RegExp(
  String.raw`\b(?:open|start|launch|use|continue|resume|carry on|paste|pick (?:this|it|that|the work) up)\b[^.?!\n]{0,48}?\b(?:new|fresh|another|next)\s+(?:window|session|chat)\b` +
  String.raw`|\bthe\s+next\s+(?:window|session)\s+(?:starts|begins|continues|resumes|picks)\b` +
  String.raw`|\bhand(?:ing)?\s+(?:this |it )?over\b`, "gi");
const NOT_YET = /\b(?:will|would|'ll|once|after|before|until|when|going to|about to|then|may|might|could|if)\b[^.?!]{0,80}$/i;
// AND IT CAN FOLLOW, which the first cut missed. "a fresh window WOULD load the installed copy" is a
// description of a consequence, and every conditional word in it sits after the phrase rather than
// before. Looking only backwards refused a reply that was explaining what a build costs.
const NOT_YET_AFTER = /^[^.?!]{0,60}\b(?:will|would|'ll|may|might|could|can|cannot|can't|is going to)\b/i;
// AN ARC'S TITLE IS A NAME, NOT A DIRECTION. `N119 — the fresh window proves both repositories` is
// what 008 calls an arc, so every honest status reply names it; a hit within a few words after an
// `N<nn>` reference, on the same line and in the same table cell, is that title (N116 row 8, F3).
const IN_AN_ARC_TITLE = /\bN\d{1,3}\b[^.?!|\n]{0,40}$/;
// ANY WINDOW IS NOT A PARTICULAR ONE. "any fresh window here can read the log" says what every
// window can see; a pass-on sends the work to one.
const ANY_WINDOW = /\b(?:any|every|each)\s+$/i;
// AND A COST IS NOT A DIRECTION, which the two guards above cannot see because they look for
// conditional WORDS and a cost is a noun phrase. "one bump, the installs, one `agent-sync`, and a
// fresh window" is a list of what a plugin cycle costs; it directs nobody to do anything, and this
// check fired on it twice in one sitting. The file's own note says why that matters: *warning
// somebody what a build is about to cost is the normal way to be useful about it, and a check that
// refuses it teaches people to stop describing consequences.*
//
// A LIST IS THE TEST, not a word. Where the phrase is the last item of a run of comma-separated
// items — two or more before it, joined by `and` or `or` — it is being counted rather than asked
// for. That is narrow on purpose: one comma is an ordinary sentence, and this must not swallow a
// real pass-on such as "finish the release, then open a fresh window".
const A_COST_LIST = /(?:,[^.?!,]{1,60}){2,}(?:,)?\s*(?:and|or)\s+[^.?!,]{0,30}$/i;
// AND AN EXPLANATION IS NOT A DIRECTION. A reply saying what a check matched, or what a phrase
// means — "it fired on the words new window" — names the phrase without asking anybody to open one.
const ABOUT_THE_WORDS = /\b(?:the (?:phrase|phrases|word|words|wording)|mention(?:s|ed|ing)?|fire[sd]? on|matche[sd]|triggered by|the \[?handover\]? check)\b[^.?!]{0,60}$/i;
// A heading or a labelled line that OPENS a handover: `## Handover`, `**Handover**`, `Handover:`.
// A sentence that merely begins with the noun is prose about a handover, not one.
const OPENS_A_HANDOVER = /^[ \t]{0,3}(?:#{1,4}[ \t]*|\*\*)handover\b|^[ \t]{0,3}handover[ \t]*(?:[:\u2014\u2013-]|$)/im;

/**
 * The reply with every quotation taken out: fenced blocks, code spans, block quotes, text in double
 * quotes (straight or curly), and single-asterisk italics, which is how a reply quotes a phrase.
 *
 * A QUOTED PHRASE IS SOMEBODY ELSE'S WORDS. The check fired on a reply explaining what it had fired
 * on, because the explanation repeated the phrase inside quotation marks. Bold is left in place: it
 * wraps a direction as readily as a quotation, and taking it out would hide a real one.
 */
export function unquoted(reply: string): string {
  return withoutFences(reply)
    .replace(/`[^`\n]*`/g, " ")
    .replace(/^[ \t]{0,3}>.*$/gm, " ")
    .replace(/"[^"\n]*"/g, " ")
    .replace(/\u201c[^\u201d\n]*\u201d/g, " ")
    .replace(/(?<![*\w])\*(?![*\s])[^*\n]+?(?<![*\s])\*(?![*\w])/g, " ");
}

export function passingOn(reply: string): boolean {
  const prose = unquoted(reply);
  // A handover heading is a pass-on whatever the prose around it says.
  if (OPENS_A_HANDOVER.test(prose)) return true;
  for (const hit of prose.matchAll(SESSION)) {
    const at = hit.index ?? 0;
    const before = prose.slice(Math.max(0, at - 90), at);
    const after = prose.slice(at + hit[0].length, at + hit[0].length + 70);
    if (NOT_YET.test(before) || NOT_YET_AFTER.test(after)) continue;
    if (A_COST_LIST.test(before)) continue;      // counted as a cost, not asked for
    if (ABOUT_THE_WORDS.test(before)) continue;  // explained, not directed
    if (IN_AN_ARC_TITLE.test(before)) continue;  // an arc's name, not a direction
    if (ANY_WINDOW.test(before)) continue;       // every window, not the next one
    return true;                                 // stated plainly: this is being passed on
  }
  return false;
}

/**
 * Whether the reply puts a card to the reader: a `Q<n>` and a lettered options table, outside any
 * fence. That is the answer the handover check asks for when a card is open, so a reply carrying it
 * has already done what the check would demand.
 */
export function carriesCard(reply: string): boolean {
  const prose = withoutFences(reply);
  return NUMBERED.test(prose) && TABLE.test(prose) && LETTERED_ROW.test(prose);
}

/**
 * A card held with its workstream: the workstream's folder name and the card's number, `032-hiring-demo/Q2`.
 * A number belongs to one workstream, so the same `Q2` in two workstreams is two cards (RULE.DEVEX.WORKSPACE.197).
 */
export type CardKey = string;
const keyOf = (workstream: string, number: string): CardKey => `${workstream}/${number.toUpperCase()}`;
const keyWorkstream = (key: CardKey): string => key.includes("/") ? key.slice(0, key.indexOf("/")) : "";
const keyNumber = (key: CardKey): string => key.includes("/") ? key.slice(key.indexOf("/") + 1) : key;
/** A workstream as a text writes it for short: its three digits, or the whole folder name where it has none. */
const shortOf = (workstream: string): string => /^\d+/.exec(workstream)?.[0] ?? workstream;
const escaped = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** Whether a stretch of text mentions a workstream, by its number or its folder name. */
const mentions = (text: string, workstream: string): boolean =>
  // nosemgrep: javascript.lang.security.audit.detect-non-literal-regexp.detect-non-literal-regexp -- pattern built from a folder name and escaped
  text.includes(workstream) || new RegExp(`\\b${escaped(shortOf(workstream))}\\b`).test(text);
/** Whether a card is named with its workstream beside it: `032 Q2`, `032's Q2`, `032-hiring-demo/Q2`. */
function namedWithWorkstream(text: string, key: CardKey): boolean {
  const workstream = keyWorkstream(key);
  // nosemgrep: javascript.lang.security.audit.detect-non-literal-regexp.detect-non-literal-regexp -- pattern built from a folder name and escaped
  return new RegExp(`(?:${escaped(workstream)}|\\b${escaped(shortOf(workstream))})(?:'s)?[\\s/:\u00b7\`*_-]{0,4}${keyNumber(key)}\\b`, "i").test(text);
}
/** Whether a text names a card: by its number alone where one workstream is bound, with its workstream where several are. */
const namedIn = (text: string, key: CardKey, several: boolean): boolean =>
  several ? namedWithWorkstream(text, key) : namesCard(text, keyNumber(key));

/**
 * The cards a reply's `Q<n>` means: each of the `holders`, the bound workstreams that carry that number, or the ones
 * the reply places it at. A card is placed by the workstream named beside it (`037's Q2`, `037 Q2`), else by the
 * workstream its line is about, else the one its block is about; a number with none of those is each holder's.
 */
export function placeCard(reply: string, card: string, holders: string[]): CardKey[] {
  if (holders.length <= 1) return holders.map((one) => keyOf(one, card));
  const placed = new Set<string>();
  // nosemgrep: javascript.lang.security.audit.detect-non-literal-regexp.detect-non-literal-regexp -- pattern built from a card number of this script's own pages
  const at = new RegExp(`\\b${escaped(card)}\\b`, "gi");
  for (const found of reply.matchAll(at)) {
    const index = found.index ?? 0;
    const before = reply.slice(Math.max(0, index - 80), index);
    let here = holders.filter((one) => new RegExp(`(?:${escaped(one)}|\\b${escaped(shortOf(one))})(?:'s)?[\\s/:\u00b7\`*_-]{0,4}$`, "i").test(before));
    if (!here.length) {
      const from = reply.lastIndexOf("\n", index - 1) + 1;
      const to = reply.indexOf("\n", index);
      here = holders.filter((one) => mentions(reply.slice(from, to < 0 ? reply.length : to), one));
    }
    if (!here.length) {
      const from = reply.lastIndexOf("\n\n", index - 1) + 1;
      const to = reply.indexOf("\n\n", index);
      here = holders.filter((one) => mentions(reply.slice(from, to < 0 ? reply.length : to), one));
    }
    for (const one of here.length ? here : holders) placed.add(one);
  }
  return holders.filter((one) => placed.has(one)).map((one) => keyOf(one, card));
}

/**
 * Every card open and unanswered on the pages of this window's workstreams, as keys: the question a handover
 * has to answer. It subtracts what a workstream records as settled — a card the page still shows but
 * a record has answered is not work anybody is waiting on.
 */
function cardsWaiting(root: string, mine: Set<string>): CardKey[] {
  return [...new Set([...cardsByWorkstream(root, mine).values()].flat())].sort();
}

/**
 * The open cards of this window's workstreams that ANOTHER window raised: a card whose record names a
 * raiser that is not this session. A card with no raiser recorded is judged as it always was, as this
 * window's. Keys carry the number as a page writes it (`032-hiring-demo/Q42`), so another window's card
 * hides only that card, in its own workstream.
 */
export function raisedElsewhere(root: string, mine: Set<string>, session: string): Set<CardKey> {
  const out = new Set<CardKey>();
  for (const ws of scoped(openWorkstreamFolders(root), mine))
    for (const one of readQuestions(ws))
      if (one.state === "open" && typeof one.raisedBy === "string" && one.raisedBy && one.raisedBy !== session) out.add(keyOf(basename(ws), one.id));
  return out;
}

/** The open cards of each workstream this window works on, by the workstream's folder name, each as its key. */
export function cardsByWorkstream(root: string, mine: Set<string>): Map<string, CardKey[]> {
  const out = new Map<string, CardKey[]>();
  for (const [subject, pages] of argued(root, mine)) {
    // A card its record has answered or dropped in `questions.jsonl` is settled, whatever a page still shows.
    const answered = new Set(readQuestions(dirname(pages[0])).filter((one) => one.state !== "open").map((one) => one.id.toUpperCase()));
    const cards: CardKey[] = [];
    for (const page of pages)
      for (const card of cardsOf(page))
        if (!card.decided && !answered.has(card.number)) cards.push(keyOf(subject, card.number));
    if (cards.length) out.set(subject, [...new Set(cards)].sort());
  }
  return out;
}

/**
 * Cards as a line that says which workstream each belongs to: `021-figma-design-standard: Q10 · Q8`. Where the
 * cards come from more than one workstream, each is named with its workstream as a reply writes it, `032 Q2 · 037 Q2`.
 * A card the map does not place is listed bare, so a caller with no map still gets its numbers.
 */
export function cardList(cards: CardKey[], where: Map<string, CardKey[]> = new Map()): string {
  const spread = new Set(cards.map(keyWorkstream).filter(Boolean));
  if (spread.size > 1 || (where.size > 1 && spread.size)) return cards.map((card) => keyWorkstream(card) ? `${shortOf(keyWorkstream(card))} ${keyNumber(card)}` : card).join(" · ");
  const placed = new Set<string>();
  const parts: string[] = [];
  for (const [subject, held] of where) {
    const here = held.filter((card) => cards.includes(card));
    here.forEach((card) => placed.add(card));
    if (here.length) parts.push(`\`${subject}\`: ${here.map(keyNumber).join(" · ")}`);
  }
  const bare = cards.filter((card) => !placed.has(card));
  return [...parts, ...(bare.length ? [bare.map(keyNumber).join(" · ")] : [])].join("; ");
}

/** What a message adds where several workstreams are bound: a card is named with its workstream. */
const withWorkstream = (several: boolean, cards: CardKey[]): string =>
  several ? ` With more than one workstream bound, write each card with its workstream, as ${cards.slice(0, 2).map((card) => `${shortOf(keyWorkstream(card))} ${keyNumber(card)}`).join(" and ")}.` : "";

/** The fenced blocks of a reply that are shaped as a handover; a `diff` block never is. */
function handoverFences(reply: string): Fence[] {
  return fencesOf(reply).filter((fence) => fence.info !== "diff" && looksLikeHandover(fence.body));
}

/**
 * The fenced blocks of a reply that carry some of a handover's nine labels and not all of them: a line or two of a
 * block sent to put in place of the lines of another. The developer copies the block into the next window, so a
 * fragment leaves them merging two messages by hand (the developer, 2026-11-11).
 */
function handoverFragments(reply: string): Fence[] {
  return fencesOf(reply).filter((fence) => {
    if (fence.info === "diff" || isRecordHandover(fence.body)) return false;
    const size = handoverLines(fence.body).size;
    return size > 0 && size < HANDOVER_LABELS.length;
  });
}

// A LINE TO SWAP INTO A BLOCK, SAID IN PROSE: "replace the `open:` line with …", "add to `do not touch:` …",
// "the `state:` line now reads …". It is a fragment as much as a fenced one, and the hook never sees the block it
// would go into once the work has moved, so it is caught on its own words (the developer, 2026-11-14).
const LABEL_SPAN = `\`(?:${HANDOVER_LABELS.join("|")}):?\``;
const SWAPS_A_LINE = new RegExp(
  String.raw`\b(?:replace|swap|change|update|add|append|put|use|merge|edit|amend)\b[^.?!\n]{0,80}${LABEL_SPAN}` +
    String.raw`|${LABEL_SPAN}(?:\s+(?:line|field))?\s+(?:now\s+)?(?:reads|becomes|should\s+read|changes\s+to|is\s+now)\b`,
  "i");
const ABOUT_A_FRAGMENT = /\b(?:hook|check|checks|caught|catch(?:es)?|fragments?|such as|for example|e\.g\.|like)\b/i;

/**
 * Whether the reply's own words hand over part of a block: a line to swap in, said in prose, or two or more of the
 * block's labelled lines outside a fence. Quotations, block quotes and fenced blocks are left out, so a reply that
 * quotes the check, or explains it, is not read as one.
 */
export function swapsALine(reply: string): boolean {
  const prose = withoutFences(reply)
    .replace(/^[ \t]{0,3}>.*$/gm, " ")
    .replace(/"[^"\n]*"/g, " ")
    .replace(/“[^”\n]*”/g, " ");
  // A sentence about the check, or one giving an example of what it catches, directs nobody.
  const sentences = prose.split(/(?<=[.?!])\s+|\n/).filter((sentence) => !ABOUT_A_FRAGMENT.test(sentence));
  if (sentences.some((sentence) => SWAPS_A_LINE.test(sentence))) return true;
  return prose.split("\n").filter((line) => HANDOVER_LABEL_LINE.test(line.trim())).length >= 2;
}

/** What a finding on a block's lines asks for: the whole block again, never a line to swap in (RULE.DEVEX.WORKSPACE.393). */
const WHOLE_AGAIN =
  " Send the whole block again in the reply, corrected and ready to paste, and write it into the arc's log: never a " +
  "line or a field to put in place of another, because the developer copies the block and a fragment leaves them " +
  "merging two messages (RULE.DEVEX.WORKSPACE.393).";

/** A block's body as two blocks are compared: its labelled lines, each value with its spaces folded. */
const blockText = (body: string): string =>
  isRecordHandover(body) ? body.replace(/\s+/g, " ").trim() : [...handoverLines(body)].map(([label, value]) => `${label}: ${value.replace(/\s+/g, " ")}`).join("\n");

/**
 * Whether the reply holds a handover block that is filled in and carries every line of its form. The hook
 * keeps this, so the block is asked for once (RULE.DEVEX.WORKSPACE.189).
 */
export function givesHandover(reply: string): boolean {
  const block = handoverFences(reply).find((fence) => !quotesTemplate(fence));
  if (!block) return false;
  if (isRecordHandover(block.body)) return missingLabels(block.body).length === 0;
  const lines = handoverLines(block.body);
  return HANDOVER_LABELS.every((label) => lines.has(label));
}

/**
 * One hash of the rows of every arc in this window's workstreams. The hook keeps it when a whole
 * handover block is written. While it has not moved, the work stands where the block says, and no
 * second block is owed. Only this window's arcs are read, so another window's work never brings the
 * question back.
 */
export function stepsMark(root: string, mine: Set<string>): string {
  const rows = openArcs(root, mine).sort().map((arc) => `${arc}\n${rowsMark(dataOf(arc))}`);
  return createHash("sha256").update(rows.join("\n")).digest("hex").slice(0, 12);
}

// A REPLY THAT CLOSES A WORKSTREAM: the command that closes one, or the words that say it closed.
const CLOSES = /\bworkstream close\b|\b(?:closed|closes|closing) (?:the |this )?workstream\b|\bworkstream\s+(?:\d{3}[\w-]*\s+)?(?:is|was|now)\s+closed\b/i;

/**
 * What a reply opens with that a close or a handover may not: a table, a hash heading other than **Needs you**,
 * or a count, named for the message; null where its first line is prose.
 */
export function openingOf(reply: string): string | null {
  const first = reply.split("\n").find((line) => line.trim() !== "") ?? "";
  if (/^\s*\|/.test(first)) return "a table";
  if (shapeByTitle(reply)) return null;
  if (/^[ \t]{0,3}#{1,6}[ \t]/.test(first) && !NEEDS_YOU.test(first)) return "a heading";
  if (/^[ \t]{0,3}(?:[-*][ \t]+)?(?:\*\*)?\d[\d,]*(?:[ \t]+of[ \t]+\d+)?[ \t]+\p{L}/u.test(first)) return "a count";
  return null;
}

/**
 * The handover check: a reply that passes work on carries the block, names each open card, and is
 * not sent while the installed plugins are behind their source.
 *
 * @param given  whether this window already wrote a whole block and the step rows of its arcs have
 *               not moved since (`stepsMark`); a pass-on with no block then owes nothing
 * @param earlier  the text messages of the turn before this reply (RULE.DEVEX.WORKSPACE.393): a block in one of them
 *               counts as given, and a second block in this reply is the extra one
 */
export function checkHandover(reply: string, root: string, mine: Set<string>, given = false, earlier: string[] = []): Warning[] {
  // A FRAGMENT OF A BLOCK IS NEVER AN ANSWER, also in a reply that hands nothing over on its own words: a line or two
  // of a block sent to replace the lines of the one above leaves the developer merging two messages to paste one.
  // A few of a block's labels in one fence are a fragment whatever came before: the work may have moved since the
  // block above, so `given` is false, and that is just when a changed line is tempting to send alone. A fence with
  // most of the labels is a block missing lines, and the missing-label finding below names them.
  const blockAbove = given || earlier.some((text) => givesHandover(text));
  const few = (fence: Fence): boolean => {
    const size = handoverLines(fence.body).size;
    return size >= 2 && size <= Math.floor(HANDOVER_LABELS.length / 2);
  };
  const fragment = handoverFragments(reply).find((fence) => blockAbove || few(fence));
  if (fragment)
    return [{ check: "handover", message:
      `This reply carries part of a handover block — ${[...handoverLines(fragment.body).keys()].map((label) => `\`${label}:\``).join(" · ")} — ` +
      `and not the other lines.` + WHOLE_AGAIN }];
  if (!givesHandover(reply) && swapsALine(reply))
    return [{ check: "handover", message:
      `This reply tells the developer to change a line of a handover block in place of giving the block.` + WHOLE_AGAIN }];
  const handing = passingOn(reply) || shapeByTitle(reply, true)?.moment === "handover";
  if (!handing && !CLOSES.test(unquoted(reply))) return [];
  // A REPLY THAT PUTS A WHOLE CARD ASKS A QUESTION, AND HANDS NOTHING OVER, also when it offers the
  // next window for after the answer.
  if (carriesCard(reply)) return [];

  // A CLOSE OR A HANDOVER OPENS WITH WHAT WAS DELIVERED AND WHAT WAS LEARNED (RULE.DEVEX.WORKSPACE.206), in
  // short paragraphs. A table, a heading or a count first is a status board the developer has to decode.
  const opening = openingOf(reply);
  if (opening)
    return [{ check: "handover", message:
      (handing
        ? `This handover opens with ${opening}. Open it with \`## ✈️ Handing over <title>\`, then what was delivered and what was learned, then the block (RULE.DEVEX.WORKSPACE.206).`
        : `This close opens with ${opening}. Open with what was delivered and what was learned, in short paragraphs, then the ask (RULE.DEVEX.WORKSPACE.206).`) }];
  if (!handing) return [];

  // THE BLOCK IS OWED ONCE (RULE.DEVEX.WORKSPACE.189). A later reply names the handover in one line, and
  // so does the reply that answers a finding on the handover reply. A block printed again is still read.
  const shaped = handoverFences(reply);
  const earlierGiven = earlier.some((text) => givesHandover(text));
  // A SECOND BLOCK IS EXTRA ONLY WHEN IT SAYS THE SAME. A block that changed is given again whole, and the second one
  // is then the corrected block, checked below as the block (RULE.DEVEX.WORKSPACE.393).
  const earlierBlocks = earlier.flatMap((text) => handoverFences(text).map((fence) => blockText(fence.body)));
  if (earlierGiven && shaped.some((fence) => !quotesTemplate(fence) && earlierBlocks.includes(blockText(fence.body))))
    return [{ check: "handover", message:
      `This turn holds two handover blocks that say the same: one in an earlier message and one in this reply. The second is the extra one. ` +
      `A handover is given once, as the turn's last message, and again whole only when a line of it changes (RULE.DEVEX.WORKSPACE.393). ` +
      `Say in one line that the block above stands.` }];
  if ((given || earlierGiven) && !shaped.length) return [];

  // AN OPEN CARD IS NAMED IN ONE LINE, NEVER PUT IN FULL (RULE.DEVEX.WORKSPACE.189). The next window must
  // know the question is there, and the block's `open:` line is where it looks. This comes before the
  // wiring check because it is the cheaper truth.
  const where = cardsByWorkstream(root, mine);
  const several = scoped(openWorkstreamFolders(root), mine).length > 1;
  const unnamed = cardsWaiting(root, mine).filter((card) => !namedIn(reply, card, several));
  if (unnamed.length) {
    const many = unnamed.length > 1;
    return [{ check: "handover", message:
      `This reply passes work on while ${cardList(unnamed, where)} ${many ? "are" : "is"} open, and it does not name ` +
      `${many ? "them" : "it"}. Name each open card in one line on the block's \`open:\` line: its number and its question. ` +
      `Do not put the whole card in the reply: it is on the approach page, and the next window reads it there ` +
      `(RULE.DEVEX.WORKSPACE.189).` + withWorkstream(several, unnamed) }];
  }

  // THE SECOND HALF FIRST, because it is the one that costs a window. A reply that tells somebody to
  // open a session is only true if the wiring that session will load is actually installed. The
  // previous sitting's own note read *the release, which is the developer's* — it was committed,
  // green, and stopped. The next window then ran the release, the release changed the wiring, and
  // changed wiring costs a window: one sitting's work became three windows, every note correct.
  //
  // `RULE.DEVEX.AGENT.057` says the tool that changed the wiring owes the note. It says what the note must
  // CONTAIN and never what must be TRUE before one is offered, so a note naming un-installed wiring
  // satisfies it completely. This is that missing precondition (N39 step 4).
  // ROOT IS PASSED IN, never read from `process.cwd()`. That is the fault this file already carries
  // a note about: a check reading the process's directory went silent whenever the hook ran anywhere
  // but the workspace root, which is most of the time.
  let wiring = "";
  try { wiring = cacheState(root, ["spn-devex", "spn-surface", "spn-apps", "spn-infra"]); } catch { wiring = ""; }
  if (wiring.startsWith("cache stale")) {
    return [{ check: "handover", message:
      `This reply passes work on while the plugin source is ahead of what is installed — ${wiring}. ` +
      `The session that changed the wiring is the one session that cannot load it, and it is also the ` +
      `only one that knows what changed. So finishing is this sitting's job, not the next reader's: ` +
      `release what changed, bump the plugins, install them, run \`workspace agent-sync\`, and verify ` +
      `every location from \`installed_plugins.json\`. Passing this on first is what turns one ` +
      `sitting into three windows (N39).` }];
  }

  const labels = HANDOVER_LABELS.map((label) => `${label}:`).join(" · ");
  const block = shaped.find((fence) => !quotesTemplate(fence));
  if (!block && shaped.length)
    return [{ check: "handover", message: `the handover block still holds \`{…}\` placeholders. Fill in every one — ${labels}.` + WHOLE_AGAIN }];
  if (!block)
    return [{ check: "handover", message: `this reply passes work on to another session and carries no handover block. Run \`spn-devex workstream handover <workstream> --continue "…" --do-not-touch "…"\` and give the block it prints, whole. A workstream of arcs has the nine labels — ${labels}, one per line, each value starting in the column \`do not touch:\` sets — with no \`{…}\` left.` }];
  // THE BLOCK OF A WORKSTREAM OF RECORDS is the command's own print: every line stands, and the two the agent owes are said. It has no column and no arc.
  if (isRecordHandover(block.body)) {
    const gone = missingLabels(block.body);
    if (gone.length)
      return [{ check: "handover", message: `the handover block is missing ${gone.map((label) => `\`${label}:\``).join(" · ")}. Give the block as \`spn-devex workstream handover <workstream>\` prints it. The next window starts from that block and has nothing else.` + WHOLE_AGAIN }];
    const owed = owedLines(block.body);
    if (owed.length)
      return [{ check: "handover", message: `the handover block leaves ${owed.map((label) => `\`${label}:\``).join(" and ")} unsaid, which only you can say. Run \`workstream handover\` again with \`--continue "…"\` and \`--do-not-touch "…"\` (or \`nothing\`).` + WHOLE_AGAIN }];
    // A workstream of records has no arc, so its title is the workstream's alone.
    return handoverShape(reply, shaped, { ...shapeOf("handover"), title: "Handing over <title>", titleText: /^Handing over \S.*$/u });
  }
  const lines = handoverLines(block.body);
  const missing = HANDOVER_LABELS.filter((label) => !lines.has(label));
  if (missing.length)
    return [{ check: "handover", message: `the handover block is missing ${missing.map((label) => `\`${label}:\``).join(" · ")}. Each label opens its own line, lowercase, in this order: ${labels}. The next window starts from that block and has nothing else.` + WHOLE_AGAIN }];
  // THE LABELS FORM ONE COLUMN, so a missing line is visible and the next window can scan the block.
  // Every label is present here, so only where each value starts is left to read.
  const ragged = [...handoverColumns(block.body)].filter(([, column]) => column !== HANDOVER_COLUMN);
  if (ragged.length)
    return [{ check: "handover", message: `the handover block's values do not start in one column — ${ragged.map(([label, column]) => `\`${label}:\` starts its value in column ${column}`).join(" · ")}. Each value starts in column ${HANDOVER_COLUMN}, counted from 0, which is the column \`do not touch:\` sets with one space after it. Pad each shorter label with spaces, and indent a wrapped line to the same column.` + WHOLE_AGAIN }];
  // THE LINE OPENS WITH ITS WORKSTREAM AND ITS ARC: the next window is bound to the workstream \`continue:\` opens with
  // (RULE.DEVEX.WORKSPACE.236), so a line that opens on an arc alone binds it to whichever workstream it names first.
  const refusal = continueRefusal(lines.get("continue") ?? "");
  if (refusal)
    return [{ check: "handover", message: `the handover block's \`continue:\` line cannot start the next window: ${refusal}. Open it with the workstream folder and its arc, as \`continue:     <NNN-subject>/<arc> — <what the next window does>\`. The next window finds everything else from those two.` + WHOLE_AGAIN }];
  return handoverShape(reply, shaped, shapeOf("handover"));
}

/**
 * EVERY REPLY THAT GIVES THE BLOCK IS HELD TO THE HANDOVER'S SHAPE (S136), whatever it opens with: the title, what was delivered and learned, the block between two
 * `&nbsp;` lines, one closing paragraph.
 */
function handoverShape(reply: string, shaped: readonly Fence[], shape: ReturnType<typeof shapeOf>): Warning[] {
  // A block given alone, with no words of the reply's own around it, is a sample of the block and is read for its lines only.
  const wrapped = shaped.some((fence) => !quotesTemplate(fence)) && withoutFences(reply).trim() !== "";
  if (shapeByTitle(reply, true)?.moment !== "handover" && !wrapped) return [];
  const problems = closingProblems(reply, shape);
  if (!problems.length) return [];
  return [{ check: "handover", message:
    `This reply is the handover's message (RULE.DEVEX.WORKSPACE.206), and it leaves out or breaks: ${problems.join("; ")}. Write it as ${shapeText(shape)}.` }];
}


// ---------------------------------------------------------------------------- the arc-to-page check
//
// A ROW WAITING ON THE DEVELOPER WHILE THE PAGE'S `Open` CARRIES NO CARD. The rest of what a page owes
// its arcs is `workstream state check`'s, which the `state` check below runs: an arc with no row in
// the Plan table, a workstream with arcs and no page, and a card with no record or a record with no card.

/**
 * Whether a page names a card number anywhere — an open card, a settled row, or a deferred one.
 *
 * `\b` after the digits is what keeps `Q1` from matching inside `Q11`.
 */
function namesCard(text: string, card: string): boolean {
  // nosemgrep: javascript.lang.security.audit.detect-non-literal-regexp.detect-non-literal-regexp -- pattern built from this script's own constants and escaped text, never outside input
  return new RegExp(`\\b${card}\\b`, "i").test(text);
}

/** The open workstreams that have a page, as subject → its pages. */
function argued(root: string, mine: Set<string>): Array<[string, string[]]> {
  return [...openWorkstreams(root)].filter(([, pages]) => pages.length)
    .filter(([, pages]) => mine.has(basename(dirname(pages[0]))))
    .sort((a, b) => a[0].localeCompare(b[0]));
}

// ---------------------------------------------------------------------------- reply-shape
//
// RESTATES: 05-pages.md § The approach document → Open. The clause is the one most often missed:
// *open items put to a person in chat follow this layout exactly as a document's Open section does*
// — MUST. That covers a status reply, an answer to "what's left?", and a pending-work report.
//
// THE FAILURE IT CATCHES IS EXACT. A reply names lettered options — "say A and I will…", "my
// recommendation is B" — while showing no options table. The reader is asked to choose between
// things they were never shown, and the card grammar exists to stop precisely that.
//
// What it deliberately does NOT do: it never reads whether a recommendation is good, never counts
// words, and never fires on a reply that simply mentions a letter. Only a reply that asks for a
// choice, and does not show one.

// Every form seen in this workspace's own transcripts, and each needs a table.
//
// F18 — `option B` FIRED ON A REFERENCE. `It was option B, which F replaced` is somebody naming a
// superseded option in the past tense, not asking anybody to pick one, and the check's own contract
// says it never fires on a reply that merely mentions a letter. The discriminator is position: an
// option being PRESENTED opens a clause, an option being REFERRED TO sits inside one. So that branch
// now needs a sentence start or a clause break in front of it. Bold is NOT such a marker: emphasis
// wraps a reference as readily as an offer, and allowing it put the false positive straight back.
//
// CASE-SENSITIVE ON THE LETTER, AND THAT IS THE WHOLE OF F17. This carried an `i` flag, so `[A-D]`
// matched the English article `a` — and `pick a file`, `select a row`, `choosing with a sign-in` all
// read as somebody naming option A. It fired on a reply that asked nothing, over a behaviour row
// reading `sends an organization id of their own choosing with a sign-in`. An option is written
// upper-case, always, so the letter is upper-case here and only the leading word is either case.
const ASKS = /\b(?:[Ss]ay|[Aa]nswer|[Rr]eply|[Pp]ick|[Cc]hoose|[Cc]hoosing|[Ss]elect)\s+(?:with\s+)?[`"*]?(?:Q\d+)?[A-D]\b|\b[Rr]ecommendation\s+is\s+[`"*]?[A-D]\b|(?:^|[.:;\u2014]\s+)\**[Oo]ption\s+[`"*]?[A-D]\b|\b[A-D]\s*,\s*[A-D]\s*(?:,\s*[A-D]\s*)?(?:or|\/)\s*[A-D]\b/;

/**
 * A SENTENCE THAT REPORTS AN ANSWER IS NOT ASKING FOR ONE, and the pattern above cannot tell the
 * two apart because both name a letter. It fired on *…found it builds one file per domain — option
 * B*, which told the developer that their ALREADY ANSWERED card turned out to match option B: a
 * sentence about a decision they had made, demanded back as a decision card.
 *
 * Counting options was the wrong cure — *Two ways: option A now, or wait* is a real offer with one
 * letter in it. What separates them is the FRAME: a report says the thing was answered, decided or
 * chosen. So a sentence carrying one of those words is set aside, and whatever is left is read for
 * an ask. A reply that is genuinely putting a choice does not describe it as already made.
 */
const REPORTS = /\b(?:answered|decided|chose|chosen|settled|recorded)\b/i;
// A FENCED BLOCK IS A QUOTATION, NOT AN ASK — finding F19, and this check found it on itself.
//
// The handover block the chapter REQUIRES names the cards a session is leaving open, and naming one
// means writing its recommendation: *the recommendation is D then A*. That is a sentence about a
// card, inside a fence, in a reply whose whole purpose is to stop. This check read it as putting a
// decision and demanded the card be written out in full — in a block whose shape the book fixes.
//
// **So the gate refused the one reply shape the book makes mandatory**, on its first day, and the
// reply that tripped it was correct. The same reasoning `split-plan.ts` already applies to card
// numbers holds here: a number inside a code span is an EXAMPLE, and a card named inside a fence is
// a reference. An ask is something you write to the reader, in prose, outside the quotation.
//
// Stripping fences does not weaken the real check: a card's options are a markdown TABLE, never a
// fence, so every genuine card survives this unchanged.
//
// THE ONE LINE OF AN OLDER CARD IS A REFERENCE TOO (RULE.DEVEX.WORKSPACE.189). It may name the letter
// the agent recommends, and reading that as an ask demanded the whole card the **Needs you** check
// forbids. So a line that names a card open before this turn is set aside whole, and the rest is read.
//
// A QUESTION THE DEVELOPER ALREADY ANSWERED IN THIS EXCHANGE IS RECORDED WITH THEIR WORDS QUOTED, AND RAISES NO CARD
// (RULE.DEVEX.FUNCTION.116). The record has no shape of its own: it is the quotation. So a letter the developer
// wrote inside a quoted passage — a block quote, or a run of words in quotation marks — is their answer repeated,
// and the reply is not asking for it. The passage must be a stretch of words, not a bare letter, so `pick "A"`
// still asks. A letter the reply puts in its own voice is read as before.
const QUOTED_WORDS = /^[ \t]{0,3}>.*$|"[^"\n]{12,}"|\u201c[^\u201d\n]{12,}\u201d/gm;
const asking = (reply: string, older: string[] = []) =>
  ASKS.test(withoutFences(reply).replace(QUOTED_WORDS, " ").split("\n").filter((line) => !older.some((card) => namesCard(line, card))).join("\n")
    .split(/(?<=[.!?\n])\s+/).filter((line) => !REPORTS.test(line)).join(" "));

// A markdown options table: a header row and the `| --- |` separator the grammar requires.
const TABLE = /^\|.*\|\s*$\n^\|[\s:-]*\|[\s:|-]*$/m;
// A lettered row inside a table — `| **A** | … | … |`. The shape the grammar actually asks for.
const LETTERED_ROW = /^\|\s*\**\s*[A-D]\s*\**\s*\|/m;

// THE CARD IS SIX PARTS AND THIS USED TO CHECK ONE. `refs/decision-cards.md` states the shape:
// number and summary, what, why, options, recommendation, preview. The gate tested for an options
// table and nothing else, so a reply carrying a heading, a table and two paragraphs was green —
// which is exactly what `008` sent, twice, with no `What`, no `Why` and no recommendation line.
//
// The developer's words are the contract (`Q258` `A`, 2026-09-24): *why ur not showing open question
// in correct format* · *prose should be always simple for chat as well as pages* · *when showing
// decision cards show information in detail such that devs can understand with context and take
// decision*.
//
// PRESENCE, NEVER QUALITY. This never reads whether a recommendation is good, never counts words and
// never scores an argument. A gate that judges prose is one people learn to write around, which is
// why `N43` step 5 was dropped. A part is here or it is not.
const NUMBERED = /\bQ\d+\b/;
// `What` and `Why` may be headings, bold leads or the `**What it changes**` form the pages use. What
// they may not be is absent — a reader deciding days later has only what the card carries.
const WHAT = /(^|\n)\s*(?:#{2,4}\s*|\*\*|<b>)?\s*What\b|\bwhat (?:it |this )?(?:changes|does|is being decided|it would change)\b/i;
const WHY = /(^|\n)\s*(?:#{2,4}\s*|\*\*|<b>)?\s*Why\b|\bwhat it costs to (?:leave|wait|do nothing)\b|\bwhat it blocks\b/i;
const RECOMMENDS = /\brecommend(?:ation|ed|s)?\b|\bI would take\b|\bthe one I would pick\b/i;

/** Which parts of the card a reply that puts a decision is missing, named one by one. */
function missingParts(reply: string): string[] {
  const out: string[] = [];
  if (!NUMBERED.test(reply)) out.push("**the number** — a card is `Q<n>`, stable across the whole exchange");
  if (!(TABLE.test(reply) && LETTERED_ROW.test(reply)))
    out.push("**the options as a lettered table**, the trade-off in its own column");
  if (!WHAT.test(reply)) out.push("**What** — the change concretely: the file, the rule, the before and after");
  if (!WHY.test(reply)) out.push("**Why** — what it costs to leave it alone, and what it blocks");
  if (!RECOMMENDS.test(reply)) out.push("**the recommendation** — one option, carrying the reason it wins");
  return out;
}

// THE REPLY OPENS WITH WHAT NEEDS YOU IN TWO CASES (RULE.DEVEX.WORKSPACE.189): it raises a card, or the
// agent waits while a card is open. Its first non-blank line is then `## Needs you`, `**Needs you**`
// or a plain `Needs you:` line. A progress reply owes no such part, and neither does a reply with no
// card open.
const NEEDS_YOU = /^[ \t]{0,3}(?:#{1,6}[ \t]*)?(?:\*\*|__)?[ \t]*Needs you\b/i;
// WHERE THE NEEDS YOU PART ENDS: the progress heading, or a rule. A card's own `### Q<n>` heading sits
// inside the part, so a heading ends it only when it names the progress.
const PART_ENDS = /^[ \t]{0,3}(?:(?:#{1,6}[ \t]*|\*\*|__)[ \t]*(?:Progress|What moved)\b|(?:-{3,}|\*{3,}|_{3,})[ \t]*$)/i;

/**
 * THE CARDS A PROPOSAL CARRIES IN FULL (RULE.DEVEX.WORKSPACE.711): a reply that shows a proposal ends with an **Open questions** section
 * that holds each card the developer must answer, in full, and that section is the card's place in the reply. A card counts as in full
 * there when its own stretch of the section carries its `Q<n>`, a lettered options table and a recommendation, the fullness the
 * **Needs you** form asks for. A one-line mention, a closing line naming the number, or a card whose stretch lacks the options or the
 * recommendation covers nothing. Only the last **Open questions** heading counts, it runs to the reply's end, and fences are set aside.
 * Returns the open cards it holds in full.
 */
const OPEN_QUESTIONS = /^[ \t]{0,3}(?:#{1,6}[ \t]*|\*\*|__)[ \t]*Open questions\b/gim;
export function coveredCards(reply: string, open: CardKey[] = [], several = false): Set<CardKey> {
  const text = withoutFences(reply);
  const heads = [...text.matchAll(OPEN_QUESTIONS)];
  const out = new Set<CardKey>();
  if (!heads.length) return out;
  const lines = text.slice(heads[heads.length - 1].index!).split("\n");
  const starts = open.map((card) => ({ card, at: lines.findIndex((line) => namedIn(line, card, several)) })).filter((one) => one.at >= 0)
    .sort((x, y) => x.at - y.at);
  starts.forEach((one, i) => {
    const chunk = lines.slice(one.at, starts[i + 1]?.at ?? lines.length).join("\n");
    if (TABLE.test(chunk) && LETTERED_ROW.test(chunk) && RECOMMENDS.test(chunk)) out.add(one.card);
  });
  return out;
}

/** Whether the reply's first non-blank line is the **Needs you** heading or line. */
export function opensWithNeedsYou(reply: string): boolean {
  const first = reply.split("\n").find((line) => line.trim() !== "") ?? "";
  return NEEDS_YOU.test(first);
}

/**
 * The reply's **Needs you** part: from its opening line to the progress heading or a rule, fences
 * set aside. Empty where the reply does not open with it.
 */
export function needsYouPart(reply: string): string {
  if (!opensWithNeedsYou(reply)) return "";
  const lines = withoutFences(reply).split("\n");
  const start = lines.findIndex((line) => line.trim() !== "");
  const out: string[] = [];
  for (let at = start; at < lines.length; at += 1) {
    if (at > start && PART_ENDS.test(lines[at])) break;
    out.push(lines[at]);
  }
  return out.join("\n");
}

/**
 * The cards and suggestions a **Needs you** part names by number alone: an item whose words, its markup and
 * separators set aside, are only `Q<n>` and `S<n>`.
 */
export function numbersOnly(part: string): string[] {
  const out: string[] = [];
  for (const line of part.split("\n").slice(1)) {
    const item = line.replace(/^[ \t]*(?:[-*+]|\d+[.)])[ \t]+/, "").replace(/[*_`]/g, "").trim();
    if (!item || !/^(?:[QS]\d+)(?:[\s,;·&]+(?:and[\s]+)?[QS]\d+)*[.\s]*$/.test(item)) continue;
    out.push(...(item.match(/[QS]\d+/g) ?? []));
  }
  return [...new Set(out)];
}

/** Whether a stretch of text puts card `card` in full: its number, with its workstream where several are bound, and a lettered options table. */
function putsInFull(text: string, card: CardKey, several = false): boolean {
  return namedIn(text, card, several) && TABLE.test(text) && LETTERED_ROW.test(text);
}

/**
 * The reply's shape: a decision it puts carries the whole card, and **Needs you** opens a reply in
 * two cases only (RULE.DEVEX.WORKSPACE.189). A reply that raises a card holds it there in full, once.
 * A reply that waits names each card still open from an earlier reply in one line. A progress reply
 * owes nothing for a card already read.
 *
 * A CARD IS PUT IN FULL ONCE. This asked for every open card in full in every reply, and one card
 * was repeated five or six times; one reply carried it twice, once in its body and once at the top
 * where this check then asked for it. Only a card the turn raised is asked for whole, and only at
 * the top; an older card is a line naming it.
 *
 * AND THE ONE LINE IS OWED ONLY WHEN THE AGENT WAITS. Asked for in every reply, the same lines opened
 * reply after reply while the work ran, and a new card arrived under a heading the developer had
 * learned to pass over.
 *
 * @param open     the cards open on the approach pages; read from the workspace at `root` in the hook,
 *                 and empty when not given, so a reply is then read for the card's parts alone
 * @param raised   the open cards this turn raised — open now and not open at the session's last Stop;
 *                 empty when there is no last Stop to compare with, and then every card is an older one
 * @param running  whether a row of this window's arcs is in progress (`workRuns`); the reply is then a
 *                 progress reply, and otherwise it is a reply that waits
 * @param bound    how many workstreams the window is bound to; with more than one a card counts as named in
 *                 **Needs you** only when it is named with its workstream (`032 Q2`)
 */
export function checkReplyShape(reply: string, open: CardKey[] = [], raised: CardKey[] = [],
                                where: Map<string, CardKey[]> = new Map(), running = false, bound = where.size, next: string[] = []): Warning[] {
  const out = replyFindings(reply, open, raised, where, running, bound);
  // THE NEXT STEP RIDES ON A FINDING THE REPLY EARNED, and stands alone only where the reply ended with no next step named (RULE.DEVEX.WORKSPACE.244, .471).
  if (!next.length) return out;
  const line = next.join("\n\n");
  if (out.length) return [{ ...out[0], message: `${out[0].message}\n\n${line}` }, ...out.slice(1)];
  return namesNextStep(reply) ? out : [{ check: "reply-shape", message: line }];
}

/** Whether a reply's closing words name a next step: a `Next:` line, or the words "next step" in its last paragraph. */
function namesNextStep(reply: string): boolean {
  const last = reply.trim().split(/\n\s*\n/).pop() ?? "";
  return /(^|\n)\W*Next\W*:/i.test(last) || /\bnext step\b/i.test(last) || /(^|\n)\W*Next\W*:/i.test(reply.slice(-600));
}

/** The findings about the reply itself, before the next step is laid on. */
function replyFindings(reply: string, open: CardKey[], raised: CardKey[], where: Map<string, CardKey[]>, running: boolean, bound: number): Warning[] {
  const several = bound > 1;
  const out: Warning[] = [];
  // A card the reply's proposal carries in full under its Open questions section is shown there, and owes no place under Needs you (RULE.DEVEX.WORKSPACE.711).
  const covered = coveredCards(reply, open, several);
  if (covered.size) open = open.filter((card) => !covered.has(card));
  const fresh = open.filter((card) => raised.includes(card));
  const older = open.filter((card) => !raised.includes(card));
  // The cards a reply that waits still owes one line each; a progress reply owes none.
  const owed = running ? [] : older;
  const many = (cards: CardKey[]) => cards.length > 1;
  if (!opensWithNeedsYou(reply)) {
    if (fresh.length)
      out.push({ check: "needs-you", message:
        `${cardList(fresh, where)} ${many(fresh) ? "were" : "was"} raised in this reply, and the reply does not open with **Needs you**. ` +
        `Put ${many(fresh) ? "each" : "it"} in full under **Needs you** at the top, once, or, where the reply shows a proposal, in full under an **Open questions** section at its end` +
        (owed.length ? `, and name ${cardList(owed.slice(0, 4), where)} there in one line each` : "") +
        ` (RULE.DEVEX.WORKSPACE.189).` });
    else if (owed.length)
      out.push({ check: "needs-you", message:
        `No row of this window's arcs is in progress, so this reply waits, and it does not open with **Needs you** while ` +
        `${cardList(owed.slice(0, 4), where)} ${many(owed) ? "are" : "is"} open. Open the reply with **Needs you** and name each ` +
        `open card in one line: its number, its question, and where it is (RULE.DEVEX.WORKSPACE.189).` });
  } else if (open.length) {
    const part = needsYouPart(reply);
    const notWhole = fresh.filter((card) => !putsInFull(part, card, several));
    if (notWhole.length)
      out.push({ check: "needs-you", message:
        `${cardList(notWhole, where)} ${many(notWhole) ? "were" : "was"} raised in this reply and ${many(notWhole) ? "are" : "is"} not ` +
        `in full under **Needs you** at its top. A card goes there in full once; do not repeat it now, and from the next ` +
        `reply that waits it is one line (RULE.DEVEX.WORKSPACE.189).` + withWorkstream(several, notWhole) });
    const unnamed = owed.filter((card) => !namedIn(part, card, several));
    if (unnamed.length)
      out.push({ check: "needs-you", message:
        `${cardList(unnamed.slice(0, 4), where)} ${many(unnamed) ? "are" : "is"} still open and the **Needs you** part does not ` +
        `name ${many(unnamed) ? "them" : "it"}. Add one line for each: its number, its question, and where it is; the full ` +
        `card stays on the approach page (RULE.DEVEX.WORKSPACE.189).` + withWorkstream(several, unnamed) });
  }
  // A NEEDS YOU ITEM CARRIES ITS QUESTION OR ITS TITLE IN WORDS (RULE.DEVEX.WORKSPACE.189): a number alone is
  // the agent's handle, and the developer has to look it up.
  const bare = numbersOnly(needsYouPart(reply));
  if (bare.length)
    out.push({ check: "reply-shape", message:
      `Needs you names ${bare.join(" and ")} by number only. Write each one in words (RULE.DEVEX.WORKSPACE.189).` });
  // THE REPLY SPEAKS IN GOALS AND THE DEVELOPER'S WORDS, never the agent's working: the one list the doc check reads too.
  const detail = findWorkingDetail(withoutFences(reply));
  if (detail.length)
    out.push({ check: "reply-shape", message:
      `This reply names the agent's own working detail, which the developer does not read: ` +
      detail.slice(0, 3).map((one) => `${/^[aeiou]/.test(one.kind) ? "an" : "a"} ${one.kind} in "${one.sentence.slice(0, 160)}"`).join(" · ") +
      `. Rewrite ${detail.length > 1 ? "each sentence" : "the sentence"} in the goal's words; an arc number, and a card's number beside its words, may stay.` });
  if (!asking(reply, older.map(keyNumber))) return out;
  const missing = missingParts(reply);
  if (!missing.length) return out;
  out.push({ check: "reply-shape", message:
    "Your reply asks for a choice by its letter and the card is not whole. Missing: " + missing.join(" · ") + ". " +
    "Write the whole card once in this reply, in the layout the approach page uses, and put the same card on that page " +
    "(refs/devex/workspace/docs/decision-cards.md)." });
  return out;
}

/**
 * The next step of each go of this window's workstreams with a part ready and not started, or a report waiting to be folded,
 * while no card is open, one line for each go. It is no check of its own: `checkReplyShape` lays it on a finding, or says it
 * alone where the reply named none. A note to the agent, never a block on the developer: with a card open the agent waits on
 * the answer.
 *
 * @param cards  the cards open on this window's pages (`cardsWaiting`)
 */
export function goNextLines(root: string, mine: Set<string>, cards: string[], started: Set<string> | null = null): string[] {
  if (cards.length || !mine.size) return [];
  // A PART THAT WAITS ON SOMETHING OUTSIDE THE WINDOW IS SAID AS WAITING AND NEVER AS NEXT, and only beside a step that can be taken.
  return goStandings(root, mine, started).filter((go) => go.ready.length || go.unfolded.length).map((go) =>
    `The go of ${go.workstream}/${go.lead} has ` +
    [go.ready.length ? `${go.ready.length === 1 ? "a part" : `${go.ready.length} parts`} ready and not started (${go.ready.join(", ")})` : "",
     go.unfolded.length ? `${go.unfolded.length === 1 ? "a report" : `${go.unfolded.length} reports`} waiting to be folded (${go.unfolded.join(", ")})` : ""]
      .filter(Boolean).join(" and ") +
    `, and no card is open. ` +
    (go.waiting.length ? `${go.waiting.map((one) => `${one.id} is waiting on ${one.on}`).join("; ")}, so it is not the next step. ` : "") +
    `Next: ${go.next}`);
}

// ---------------------------------------------------------------------------- the page and the arcs

/**
 * A page left stale by an arc this session wrote (RULE.DEVEX.WORKSPACE.204). The parts of a page that
 * the arcs decide are the Plan table, the header's status and the heading of `Open`. The write-time
 * check sees them only when the whole page is written, so an arc that moves leaves the page behind
 * and this is where it is said. A page with no arcs table is left alone, because the command named
 * here has nothing to write on it. So is a page that holds its own copy of the styles, which that
 * command refuses.
 *
 * @param touched  the arcs this session's own tool calls wrote since its last Stop; `null` where that
 *                 is not known, and then nothing is compared
 */
export function checkPageCurrent(touched: Set<string> | null): Warning[] {
  if (!touched || !touched.size) return [];
  const behind: Array<{ workstream: string; parts: string[] }> = [];
  for (const folder of [...new Set([...touched].map((arc) => dirname(dirname(arc))))].sort()) {
    const parts = new Set<string>();
    for (const page of pagesOf(folder)) {
      const text = read(page);
      if (exemptWorkstream(page) || holdsOwnCopy(page) || !cyclesTableAt(text)) continue;
      // THE PAGE IS BEHIND ONLY WHERE `docs cycles write` would write it: the state the writer reads, never the doc check's rules.
      const produced = producedPage(folder, text);
      if (produced !== null && produced.text !== text) for (const part of produced.wrote) parts.add(part);
    }
    if (parts.size) behind.push({ workstream: basename(folder), parts: [...parts] });
  }
  // A PREVIEW SHOWS ITS ARC'S STATUS (RULE.DEVEX.WORKSPACE.251), and the same command writes it.
  const previews: Array<{ workstream: string; line: string }> = [];
  for (const arc of [...touched].sort()) {
    const data = dataOf(arc);
    if (!data || exemptWorkstream(arc) || !previewWouldChange(homeOf(arc), idOf(arc))) continue;
    const shows = previewStatusOf(read(previewOf(homeOf(arc), idOf(arc))));
    previews.push({ workstream: basename(homeOf(arc)), line: shows
      ? `The preview of ${idOf(arc)} reads ${shows} and its arc is ${arcStatus(data)}`
      : `The preview of ${idOf(arc)} is behind its arc, which is ${arcStatus(data)}` });
  }
  const said = previews.map((one) =>
    `${one.line}. Run \`spn-devex docs cycles write ${one.workstream}\`, which writes each preview's status from its arc ` +
    `(RULE.DEVEX.WORKSPACE.251).`).join(" ");
  if (!behind.length) return said ? [{ check: "page-stale", message: said }] : [];
  return [{ check: "page-stale", message: (said ? `${said} ` : "") +
    `An arc you wrote this turn left its page behind — ` +
    behind.map((one) => `\`${one.workstream}\`: ${one.parts.join(", ")}`).join(" · ") +
    `. The parts of a page that the arcs decide are produced, never typed (RULE.DEVEX.WORKSPACE.204). Run ` +
    behind.map((one) => `\`spn-devex docs cycles write ${one.workstream}\``).join(" and ") +
    `, which writes the header's status, the Plan table and the heading of \`Open\` from the arcs. The rest ` +
    `of the page is yours to bring current in the same turn (05-pages.md § After How comes a section of its own, Plan).` }];
}

/** The status a preview's header shows, as its status badge reads it; null where it shows none. */
export function previewStatusOf(text: string): string | null {
  return /<span class="sds-state">[\s\S]*?<(?:a|span)\b[^>]*\bsds-status\b[^>]*>(?:[^<A-Z]*?)\s*([A-Z][A-Z_]+)\s*<\/(?:a|span)>/.exec(text)?.[1] ?? null;
}

// ---------------------------------------------------------------------------- the workstream kept as data

/**
 * `workstream state check` over this window's workstreams kept as data (01-workstream.md § The commands).
 * The turn does not end while it fails, so a page behind its arcs, a missing preview or a card that
 * differs from its record is mended in the same turn, in any window. A workstream that still keeps
 * its arcs as Markdown waits for the one-time move, and is not read here.
 */
export function checkWorkstreamState(root: string, mine: Set<string>): Warning[] {
  const folders = workstreamsOf(root).filter((ws) => mine.has(basename(ws)) && heldByStop(ws));
  const findings = folders.flatMap(checkWorkstream);
  if (!findings.length) return [];
  const shown = findings.slice(0, 8).map((one) => `${one.workstream}${one.arc ? ` ${one.arc}` : ""}: ${one.message}`);
  return [{ check: "state", message:
    `\`spn-devex workstream state check\` fails — ${shown.join(" · ")}${findings.length > shown.length ? ` · and ${findings.length - shown.length} more` : ""}. ` +
    `Mend each before the turn ends: the page's parts by hand; the data through ` +
    `the \`workstream\` commands, which are its only writers.` }];
}

/**
 * A migration the workspace's ledger lacks whose check still finds old shapes is owed work, and it
 * comes before any other (01-plugins.md § A release carries its migration, and a window runs what is
 * pending first). It reads the workspace, not this window's workstreams, because a migration is the
 * workspace's: work written in the old shape has to be moved again.
 */
export function checkMigrations(root: string): Warning[] {
  let pending;
  try { pending = standings(root, MIGRATIONS).filter((one) => one.state === "pending"); } catch { return []; }
  if (!pending.length) return [];
  const said = pending.map((one) => `${one.migration.id} (${one.found.length} place(s), such as ${one.found[0]}) — ${applyLine(one.migration)}`);
  return [{ check: "migration", message:
    `a plugin migration is pending, and it runs before any other work: ${said.join(" · ")}. ` +
    "`spn-devex plugin migration show` lists each one and its steps." }];
}

// ---------------------------------------------------------------------------- welcome

/** Markdown emphasis off and white space folded, so a line compares as the words a reader sees. */
function plain(text: string): string {
  return text.replace(/\*\*|__|(?<![\w*])\*(?!\s)|(?<!\s)\*(?![\w*])/g, "").replace(/^#+\s*/gm, "")
    .replace(/\s+/g, " ").trim();
}

/**
 * How many prompts the developer has given in a transcript: the user entries that carry text of their own.
 * A tool result, a meta entry, a helper's side chain and a Stop hook's feedback are not prompts. The welcome
 * is judged only where this is exactly one, so a lost baseline can never make a later turn look like the first.
 */
export function promptCount(transcript: string): number {
  let raw = "";
  try { raw = readFileSync(transcript, "utf8"); } catch { return 0; }
  let count = 0;
  for (const line of raw.split("\n")) {
    if (!line.trim()) continue;
    let entry: { type?: string; isMeta?: boolean; isSidechain?: boolean; message?: { content?: unknown } };
    try { entry = JSON.parse(line); } catch { continue; }
    if (entry.type !== "user" || entry.isMeta || entry.isSidechain) continue;
    const content = entry.message?.content;
    const text = typeof content === "string" ? content
      : Array.isArray(content) ? content.filter((part) => (part as { type?: string }).type === "text")
          .map((part) => (part as { text?: string }).text ?? "").join("\n") : "";
    if (text.trim() && !text.startsWith("Stop hook feedback:")) count += 1;
  }
  return count;
}

/**
 * Every assistant text block of a session's first turn, joined — the transcript from its start to
 * the first Stop. `last_assistant_message` is the turn's LAST text, and the welcome is its first.
 */
export function firstTurnText(transcript: string): string {
  let raw = "";
  try { raw = readFileSync(transcript, "utf8"); } catch { return ""; }
  const texts: string[] = [];
  for (const line of raw.split("\n")) {
    if (!line.trim()) continue;
    let entry: { type?: string; message?: { content?: unknown } };
    try { entry = JSON.parse(line); } catch { continue; }
    if (entry.type !== "assistant" || !Array.isArray(entry.message?.content)) continue;
    for (const part of entry.message.content as Array<{ type?: string; text?: string }>)
      if (part.type === "text" && part.text) texts.push(part.text);
  }
  return texts.join("\n\n");
}

/** A user entry's own text: what the developer typed, with a tool result, a meta entry and a helper's side chain left out. */
function promptTextOf(entry: { type?: string; isMeta?: boolean; isSidechain?: boolean; message?: { content?: unknown } }): string {
  if (entry.type !== "user" || entry.isMeta || entry.isSidechain) return "";
  const content = entry.message?.content;
  const text = typeof content === "string" ? content
    : Array.isArray(content) ? content.filter((part) => (part as { type?: string }).type === "text")
        .map((part) => (part as { text?: string }).text ?? "").join("\n") : "";
  return text.trim() && !text.startsWith("Stop hook feedback:") ? text : "";
}

/**
 * The turn the Stop hook ends, from the transcript: the prompt that opened it and every text message the agent
 * wrote in it before this reply. The turn starts at the last prompt of the developer's own; a Stop hook's feedback
 * continues it. The reply itself, when the transcript already holds it, is left out of `earlier`.
 */
export function turnOf(transcript: string, reply: string): { prompt: string; earlier: string[] } {
  let raw = "";
  try { raw = readFileSync(transcript, "utf8"); } catch { return { prompt: "", earlier: [] }; }
  let prompt = "";
  let texts: string[] = [];
  for (const line of raw.split("\n")) {
    if (!line.trim()) continue;
    let entry: { type?: string; isMeta?: boolean; isSidechain?: boolean; message?: { content?: unknown } };
    try { entry = JSON.parse(line); } catch { continue; }
    const typed = promptTextOf(entry);
    if (typed) { prompt = typed; texts = []; continue; }
    if (entry.type !== "assistant" || entry.isSidechain || !Array.isArray(entry.message?.content)) continue;
    for (const part of entry.message.content as Array<{ type?: string; text?: string }>)
      if (part.type === "text" && part.text) texts.push(part.text);
  }
  if (texts.length && texts[texts.length - 1].trim() === reply.trim()) texts.pop();
  return { prompt, earlier: texts };
}

/** A tool result's text: a string, or the text blocks of a list. */
function resultText(content: unknown): string {
  if (typeof content === "string") return content;
  if (Array.isArray(content)) return content.map((part) => (part as { text?: string }).text ?? "").join("\n");
  return "";
}

/**
 * Every tool result of the turn the Stop hook ends that a command making a closing moment produced, from the transcript. The turn
 * starts at the last prompt of the developer's own, and also at a message of theirs that Claude Code surfaces inside the running turn
 * (a queued prompt): results from before either settle nothing for the reply after it. A helper's side chain is left out.
 */
export function toolResultsOf(transcript: string): string[] {
  let raw = "";
  try { raw = readFileSync(transcript, "utf8"); } catch { return []; }
  let results: string[] = [];
  // A RESULT COUNTS ONLY WHERE THE COMMAND THAT MAKES THE MOMENT RAN: a Read, a cat, a grep or a listing shows text that quotes a result line and settles nothing.
  const tools = new Map<string, { name?: string; command?: string }>();
  for (const line of raw.split("\n")) {
    if (!line.trim()) continue;
    let entry: { type?: string; isMeta?: boolean; isSidechain?: boolean; message?: { content?: unknown }; attachment?: { type?: string; origin?: { kind?: string } } };
    try { entry = JSON.parse(line); } catch { continue; }
    if (promptTextOf(entry) || (entry.type === "attachment" && !entry.isSidechain && entry.attachment?.type === "queued_command" && entry.attachment.origin?.kind === "human")) { results = []; tools.clear(); continue; }
    if (entry.isSidechain || !Array.isArray(entry.message?.content)) continue;
    for (const part of entry.message.content as Array<{ type?: string; id?: string; name?: string; input?: { command?: string }; tool_use_id?: string; content?: unknown }>) {
      if (entry.type === "assistant" && part.type === "tool_use" && part.id) tools.set(part.id, { name: part.name, command: part.input?.command });
      if (entry.type !== "user" || part.type !== "tool_result") continue;
      const tool = part.tool_use_id ? tools.get(part.tool_use_id) : undefined;
      if (tool?.name === "Bash" && MAKES_MOMENT.test(tool.command ?? "")) results.push(resultText(part.content));
    }
  }
  return results;
}

/**
 * A command that makes a closing moment: a row's state, a report written, a go's part, a close. It starts a shell segment, so a
 * `cat`, a `grep` or a listing that merely names it is not one; `go show`, `go propose` and `go check` only read.
 */
const MAKES_MOMENT = /(?:^|[;&|]\s*|\n\s*)(?:\S*\/)?spn-devex\s+workstream\s+(?:row\b|report\s+write\b|go\s+(?!show\b|propose\b|check\b)|close\b)/;
// ---------------------------------------------------------------------------- the card's capital letter

/**
 * The cards a reply's prose names with a lowercase letter, once each, as written (`q28`, `s3`). Read outside fenced blocks, code spans,
 * links, URLs and paths: a name after a `/` or a `#`, or inside a word, is an address and is left alone.
 */
export function lowercaseCards(reply: string): string[] {
  const prose = withoutFences(reply)
    .replace(/`[^`\n]*`/g, " ")
    .replace(/\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/https?:\/\/\S+/g, " ")
    .replace(/<[^>\n]*>/g, " ");
  return [...new Set([...prose.matchAll(/(?<![\w/#.\-@])([qs])(\d+)\b/g)].map((found) => `${found[1]}${found[2]}`))];
}

/**
 * THE CARD-CASE CHECK (RULE.DEVEX.WORKSPACE.486): a question is named Q<n> and a suggestion S<n>, with a capital letter, wherever a person
 * reads it. A reply that names one with a lowercase letter is sent back, naming each and its capital form.
 */
export function checkCardCase(reply: string): Warning[] {
  const found = lowercaseCards(reply);
  if (!found.length) return [];
  return [{ check: "card-case", message:
    `This reply names ${found.length === 1 ? "a card" : "cards"} with a lowercase letter: ${found.map((one) => `\`${one}\` is \`${one[0].toUpperCase()}${one.slice(1)}\``).join(", ")}. ` +
    "A question is named Q<n> and a suggestion S<n>, with a capital letter, wherever a person reads it (RULE.DEVEX.WORKSPACE.486). Say it again with the capital." }];
}

// ---------------------------------------------------------------------------- a run in flight never ends the turn

// A wait on a run, in the reply's last paragraph: the turn would end and idle until the run's notice.
// nosemgrep: javascript.lang.security.audit.detect-non-literal-regexp.detect-non-literal-regexp -- pattern built from this script's own constants, never outside input
const WAITS_ON_RUN = new RegExp([
  String.raw`\b(?:when|once|after|as soon as)\s+(?:it|they|that|this|the\s+(?:\w+[\s-]+){0,2}(?:run|runs|suite|suites|tests?|tiers?|journeys?|build|job))\s+(?:finish(?:es)?|ends?|completes?|is\s+done|are\s+done|lands?|comes?\s+back|returns?)`,
  String.raw`\b(?:wait(?:ing)?\s+(?:for|on)|until)\s+(?:its|the|that)\s+(?:\w+\s+){0,2}(?:completion|notification|notice|result|results|verdict)`,
].join("|"), "i");
const NOTHING_UNLOCKED = /\bNothing unlocked is left:/i;

/** Whether the reply's last paragraph, fences set aside, waits on a run that is going. */
export function waitsOnRun(reply: string): boolean {
  const paragraphs = withoutFences(reply).split(/\n\s*\n/).map((one) => one.trim()).filter(Boolean);
  const last = paragraphs[paragraphs.length - 1] ?? "";
  return WAITS_ON_RUN.test(last) && !WAITS_ON_YOU.test(last);
}

// A background shell the window started, as the harness answers it, and the notices that end one.
// A helper launched in the background is a run in flight too: on 12-22 a full run went on inside a helper for four hours, and the window
// idled on its notices because only shells were counted.
const STARTED_IN_BACKGROUND = /(?:running in background with ID|moved to the background \(ID): ([A-Za-z0-9]+)|Async agent launched successfully\.[\s\S]{0,400}?agentId: ([A-Za-z0-9]+)/g;
const STOPPED_IN_BACKGROUND = /Successfully stopped task: ([A-Za-z0-9]+)/g;
const TASK_NOTICE = /<task-id>([A-Za-z0-9]+)<\/task-id>((?:(?!<task-id>)[\s\S]){0,1200})/g;
// A helper's notice that it is still waiting on work of its own: the notice says completed, and the run is still going.
const STILL_WAITING = /waiting on its own background work|has not reported yet/i;

/**
 * The background shells and helpers a transcript started that no completion notice or stop has ended yet: the runs in flight. Read from
 * the transcript's own text, so a script run in the background counts as much as a test command or a helper does. A helper's notice that
 * it is still waiting on its own work leaves it open.
 */
export function backgroundRunsOpen(transcript: string): string[] {
  const started = [...transcript.matchAll(STARTED_IN_BACKGROUND)].map((found) => found[1] ?? found[2]);
  const ended = new Set([...transcript.matchAll(STOPPED_IN_BACKGROUND)].map((found) => found[1]));
  for (const notice of transcript.matchAll(TASK_NOTICE)) {
    const status = /<status>(\w+)<\/status>/.exec(notice[2])?.[1];
    if (!status || status === "running") continue;
    if (STILL_WAITING.test(notice[2])) ended.delete(notice[1]);
    else ended.add(notice[1]);
  }
  return [...new Set(started)].filter((id) => !ended.has(id));
}

/**
 * THE IN-FLIGHT CHECK (RULE.DEVEX.WORKSPACE.499): a run in flight never ends the coordinator's turn while unlocked work is open. A reply
 * that ends waiting on a run, while a run is in fact going, is sent back with the work a run does not lock, unless it says in one line that
 * nothing unlocked is left. With no run going, the same words are a plan, and pass.
 */
export function checkInFlight(reply: string, runsOpen: string[]): Warning[] {
  if (!runsOpen.length || !waitsOnRun(reply) || NOTHING_UNLOCKED.test(reply)) return [];
  return [{ check: "in-flight", message:
    "This reply ends waiting on a run that is going. A run in flight never ends the turn while unlocked work is open (RULE.DEVEX.WORKSPACE.499): " +
    "the repository's docs, another repository, the arc's notes, and the preparation of the next run. Take the next of these now; " +
    "only where none is left, say so in one line that opens `Nothing unlocked is left:` with the reason." }];
}

// ---------------------------------------------------------------------------- a proposal in chat ends as a record

/** A list of lettered options: two lines or more opening `A.`, `B)`, `**A**`, `- A:` and so on, with different letters. */
const LETTERED_LINE = /^[ \t]*(?:[-*+][ \t]+)?(?:\*\*|__)?([A-D])(?:\*\*|__)?(?:[.):\u2014:]|[ \t]+[-\u2014])[ \t]+\S/;

/** Whether a reply sets out lettered options, as a lettered table or a list of `A.` / `B.` / `**A**` lines. Fences are set aside. */
export function setsOutOptions(reply: string): boolean {
  const text = withoutFences(reply);
  if (TABLE.test(text) && LETTERED_ROW.test(text)) return true;
  const letters = new Set(text.split("\n").map((line) => LETTERED_LINE.exec(line)?.[1]).filter(Boolean));
  return letters.size >= 2;
}

/**
 * Whether a reply's closing paragraph asks the reader to pick between two things, as a question with an "or" in it: "keep the
 * header, or carry it in the event?". "Or not" and "or so" pick nothing. Fences are set aside.
 */
export function asksEitherOr(reply: string): boolean {
  const paragraphs = withoutFences(reply).split(/\n\s*\n/).map((one) => one.trim()).filter(Boolean);
  const last = paragraphs[paragraphs.length - 1] ?? "";
  return last.split(/(?<=[.!?])\s+/).some((sentence) =>
    sentence.endsWith("?") && !asksApproval(sentence) && /\S\s+or\s+(?!not\b|so\b)\S/i.test(sentence));
}

/**
 * A PROPOSAL IN CHAT ENDS AS A CARD OR A SUGGESTION, OR AS ITS OPEN QUESTIONS IN FULL (RULE.DEVEX.WORKSPACE.493, .711): a reply that sets out lettered options, or ends asking the
 * reader to pick one thing or another (S49), is sent back unless it names a `Q<n>` or `S<n>` that has a record in the window's workstream.
 * Seen on Q22: a table of options with no number, so no record. A suggestion may be put in chat; a question is a card on the approach page.
 */
export function checkProposalRecorded(reply: string, root: string, mine: Set<string>): Warning[] {
  // THE THREE BLOCKS (RULE.DEVEX.AGENT.245, .246): approving a Proposal is the decision, so its own lettered parts and a Suggestion's are no card and an approval ask is no
  // choice. Only a Question's options owe a record, so where the reply holds a Proposal or a Suggestion and no Question, there is nothing to record.
  const blocks = blocksOf(withoutFences(reply));
  if ((blocks.proposal !== null || blocks.suggestions.length) && !blocks.questions.some((one) => setsOutOptions(one))) return [];
  if (!setsOutOptions(reply) && !asksEitherOr(reply)) return [];
  const named = [...new Set(withoutFences(reply).match(/\b[QSqs]\d+\b/g) ?? [])].map((one) => one.toLowerCase());
  const folders = scoped(openWorkstreamFolders(root), mine);
  const held = new Set<string>();
  // A workstream of records holds its cards as decisions, each shown as its kind's letter and its digit id (`Q12`), as `decision raise` prints it.
  const dataset = heldRecords(root);
  if (dataset !== null) {
    const decisions = allRecords<{ id: string; workstreamId: string; kind: string }>(dataset, "decision");
    for (const ws of folders) {
      // The folder is padded and named (`051-x`); the workstream's id is its number alone (`51`).
      const name = String(Number(/^(\d+)/.exec(basename(ws))?.[1] ?? NaN));
      for (const one of decisions.filter((d) => d.workstreamId === name)) held.add(`${String(one.kind)[0]?.toLowerCase()}${one.id}`);
    }
  }
  for (const ws of folders) {
    for (const record of readQuestions(ws)) held.add(record.id);
    // A workstream argued before the records held its cards as anchors on the approach page.
    const page = approachOf(ws);
    if (page) { try { for (const found of readFileSync(page, "utf8").matchAll(/\bid="([qs]\d+)"/g)) held.add(found[1]); } catch { /* an unreadable page holds none */ } }
    for (const line of readJsonl(suggestionsFileOf(ws))) { const id = (line as { id?: unknown } | undefined)?.id; if (typeof id === "string") held.add(id); }
  }
  const fix = "Record the question first: `spn-devex workstream decision raise <workstream>/<arc> --kind QUESTION --file <card.json>` (`decision raise --template` prints the whole card), or `--kind SUGGESTION` for a suggestion, and name its number in this reply (RULE.DEVEX.WORKSPACE.493). A proposal puts each card in full under an **Open questions** heading at its end instead (RULE.DEVEX.WORKSPACE.711); approving a proposal is no card (RULE.DEVEX.AGENT.246).";
  if (!named.length)
    return [{ check: "proposal-record", message: `This reply sets out lettered options and names no Q<n> or S<n> that records them. ${fix}` }];
  const missing = named.filter((one) => !held.has(one));
  if (missing.length === named.length)
    return [{ check: "proposal-record", message: `This reply sets out lettered options, and ${missing.map(cardName).join(", ")} ${missing.length > 1 ? "hold" : "holds"} no record in this window's workstream. ${fix}` }];
  return [];
}

/** Whether a reply proposes a shape: it sets out options, or it recommends or proposes one. Fences are set aside. */
const PROPOSES = /\b(?:I propose|I recommend|my recommendation|recommended|the proposal|proposed shape)\b/i;

/**
 * A SHAPE PROPOSED FOR A DOMAIN NAMES THE DOMAIN'S VIEWS (S48, RULE.DEVEX.AGENT.177): where the window's last prompt touched a domain, a
 * reply that proposes a shape and names none of the views the prompt event named for it is sent back, in chat as on a card.
 */
export function checkDomainViews(reply: string, domains: DomainViews[]): Warning[] {
  if (!domains.length) return [];
  const text = withoutFences(reply);
  if (!setsOutOptions(text) && !PROPOSES.test(text)) return [];
  const views = [...new Set(domains.flatMap((one) => one.views))];
  if (views.some((view) => new RegExp(`\\b${view.replace(/_/g, "[_ ]")}\\b`, "i").test(text))) return [];
  return [{ check: "reply-shape", message:
    `This reply proposes a shape for ${domains.map((one) => one.domain).join(" and ")} and names none of its views. ` +
    `Bring ${views.join(", ")} (and ${[...new Set(domains.map((one) => one.skill))].join(", ")}), each named, before the proposal (RULE.DEVEX.AGENT.177).` }];
}

// ---------------------------------------------------------------------------- the closing message

/** The success text of `workstream close`, which a turn's tool results hold when the close landed. */
export const CLOSE_SUCCESS = "closed · approach page stamped DONE";

const NBSP = "&nbsp;";
const FENCE_MARK = "@@FENCE@@";

/**
 * One closing moment and the shape of its message, as the DevEx agent construct's § Closing moments states them. Typed here, one row
 * per moment; nothing is read from a ref at run time. `size` is the title's `#` count and `sectionSize` the sections'.
 */
export type ClosingShape = {
  moment: "row" | "release" | "arc" | "handover" | "window" | "workstream";
  icon: string;
  size: number;
  /** The title as a template, written into a finding. */
  title: string;
  /** What a title reads after its icon. */
  titleText: RegExp;
  sectionSize: number;
  sections: string[];
  /** Sections that may be left out, written after the required ones; where present they keep their place and their `&nbsp;` line. */
  optional?: string[];
  thanks: boolean;
  retire: boolean;
};

/** The six closing moments, one row each. */
export const CLOSING_SHAPES: readonly ClosingShape[] = [
  { moment: "row", icon: "✅", size: 3, title: "<what landed>", titleText: /^\S/u, sectionSize: 4,
    sections: ["📦 What landed"], optional: ["🔭 What's next"], thanks: false, retire: false },
  { moment: "release", icon: "🚢", size: 3, title: "<what shipped>", titleText: /^\S/u, sectionSize: 4,
    sections: ["📦 What landed"], optional: ["🔭 What's next"], thanks: false, retire: false },
  { moment: "arc", icon: "🏁", size: 2, title: "<change> (<title>) has landed", titleText: /^\S.* \(.+\) has landed$/u, sectionSize: 3,
    sections: ["📦 What we delivered", "🧠 What we learned"], optional: ["🔭 What's next"], thanks: false, retire: false },
  { moment: "handover", icon: "✈️", size: 2, title: "Handing over <arc> (<title>)", titleText: /^Handing over \S.* \(.+\)$/u, sectionSize: 3,
    sections: ["📦 What we delivered", "🧠 What we learned"], thanks: true, retire: true },
  { moment: "window", icon: "🛬", size: 2, title: "This window's handover is done", titleText: /^This window's handover is done$/u, sectionSize: 3,
    sections: ["📦 What we delivered", "🧠 What we learned"], thanks: true, retire: true },
  { moment: "workstream", icon: "🚀", size: 1, title: "<workstream> (<title>) is closed", titleText: /^\S.* \(.+\) is closed$/u, sectionSize: 3,
    sections: ["📦 What we delivered", "🧠 What we learned"], thanks: true, retire: true },
];

const shapeOf = (moment: ClosingShape["moment"]): ClosingShape => CLOSING_SHAPES.find((one) => one.moment === moment)!;

/** The first line of a reply that is not blank, trimmed. */
const firstLineOf = (reply: string): string => (reply.split("\n").find((line) => line.trim() !== "") ?? "").trim();

/** The shape a reply's first line is the heading of, at the size that shape states; null where it opens with none. */
function shapeByTitle(reply: string, anySize = false): ClosingShape | null {
  const first = firstLineOf(reply);
  return CLOSING_SHAPES.find((one) => new RegExp(`^#${anySize ? "{1,6}" : `{${one.size}}`}(?!#)[ \\t]+${one.icon}`, "u").test(first)) ?? null;
}

/** The shape written out, as a finding gives it. */
function shapeText(shape: ClosingShape): string {
  const head = `\`${"#".repeat(shape.size)} ${shape.icon} ${shape.title}\``;
  if (shape.moment === "handover")
    return `${head}, a line reading \`${NBSP}\`, ${shape.sections.map((one) => `\`${"#".repeat(shape.sectionSize)} ${one}\` with bullets, a line reading \`${NBSP}\``).join(", ")}, the fenced handover block, a line reading \`${NBSP}\`, then one closing paragraph that says where the next window picks up, ends on \`Thank you 👍\` and asks the developer to retire this window`;
  return [head, `a line reading \`${NBSP}\``, "one warm paragraph",
    ...shape.sections.map((one) => `a line reading \`${NBSP}\` and \`${"#".repeat(shape.sectionSize)} ${one}\``),
    ...(shape.optional ?? []).map((one) => `optionally a line reading \`${NBSP}\` and \`${"#".repeat(shape.sectionSize)} ${one}\``),
    ...(shape.thanks ? ["`Thank you 👍`", "one plain line that the window can be retired"] : ["no thanks and no retire line"])].join(", ");
}

/**
 * What a reply's text gets wrong against a shape. Fences are set aside for the numbers and are one block for the layout; a table, a
 * commit hash, a bare `N<n>`, `S<n>` or `Q<n>` with no title in parentheses, a row number and a part id are sent back in every shape.
 */
export function closingProblems(reply: string, shape: ClosingShape): string[] {
  const out: string[] = [];
  let flat = "", at = 0;
  for (const fence of fencesOf(reply)) { flat += `${reply.slice(at, fence.start)}\n${FENCE_MARK}\n`; at = fence.end; }
  flat += reply.slice(at);
  const lines = flat.split("\n").map((line) => line.trimEnd()).filter((line) => line.trim() !== "");
  const prose = withoutFences(reply);
  const heading = new RegExp(`^#{${shape.size}}(?!#)[ \\t]+${shape.icon}[ \\t]+(.*)$`, "u").exec(lines[0] ?? "");
  if (!heading || !shape.titleText.test(heading[1])) out.push(`a title \`${"#".repeat(shape.size)} ${shape.icon} ${shape.title}\``);
  const isProse = (line: string | undefined): boolean => !!line && !/^#{1,6}[ \t]/.test(line) && line !== NBSP && line !== FENCE_MARK && !/^\s*\|/.test(line);
  if (shape.moment === "handover") {
    // THE CLOSE COMES BEFORE THE BLOCK, in the same reply (the developer, 12-21: "it gave closing after i said and not before
    // giving hanover block"): what was delivered and learned, then the block, then thanks and the ask to retire the window.
    if (lines[1] !== NBSP) out.push(`a \`${NBSP}\` line under the title`);
    const block = lines.indexOf(FENCE_MARK);
    let from = 1;
    for (const section of shape.sections) {
      const want = `${"#".repeat(shape.sectionSize)} ${section}`;
      const found = lines.findIndex((line, i) => i >= from && line.trim() === want);
      if (found < 0 || (block >= 0 && found > block)) { out.push(`\`${want}\` before the block`); continue; }
      from = found + 1;
    }
    if (block < 0) out.push("the fenced handover block");
    else {
      if (lines[block - 1] !== NBSP) out.push(`a \`${NBSP}\` line before the block`);
      if (lines[block + 1] !== NBSP) out.push(`a \`${NBSP}\` line after the block`);
      const closing = lines.slice(block + 2).join(" ");
      if (!isProse(lines[block + 2]) || !/Thank you 👍/u.test(closing) || !/\bretire/i.test(closing))
        out.push("one closing paragraph after the block that says where the next window picks up, ends on `Thank you 👍` and asks the developer to retire this window");
    }
  } else {
    if (lines[1] !== NBSP) out.push(`a \`${NBSP}\` line under the title`);
    if (!isProse(lines[2])) out.push("one warm paragraph under the title");
    let from = 0;
    for (const section of [...shape.sections, ...shape.optional ?? []]) {
      const want = `${"#".repeat(shape.sectionSize)} ${section}`;
      const found = lines.findIndex((line, i) => i >= from && line.trim() === want);
      if (found < 0) { if (shape.sections.includes(section)) out.push(`\`${want}\``); continue; }
      if (lines[found - 1] !== NBSP) out.push(`a \`${NBSP}\` line before \`${want}\``);
      from = found + 1;
    }
    if (shape.thanks) {
      if (!/^Thank you 👍\s*$/mu.test(prose)) out.push("`Thank you 👍`");
      if (!/\bretired\b/i.test(prose)) out.push("the word \"retired\", in the line that says the window can be retired");
    } else {
      if (/Thank you 👍/u.test(prose)) out.push("no `Thank you 👍` in this shape");
      if (/\bretired\b/i.test(prose)) out.push("no retire line in this shape");
    }
  }
  if (/^[ \t]*\|.*\|/m.test(prose)) out.push("no table");
  if (/\b(?=[0-9a-f]*\d)(?=[0-9a-f]*[a-f])[0-9a-f]{7,40}\b/.test(prose)) out.push("no commit hash");
  const bare = [...new Set([...prose.matchAll(/\b[NSQ]\d+\b(?!\s*\()/g)].map((one) => one[0]))];
  if (bare.length) out.push(`each of ${bare.join(", ")} beside its title in parentheses, or named by what it does`);
  // AN ORDER AND A STEP ARE NAMED BY WHAT THEY DO, NEVER BY NUMBER; a change keeps its number beside its title (construct § Closing moments).
  const numbered = [...new Set([...prose.matchAll(/\b\d+-O\d+\b|\b(?:order|step)[ \t]+\d+\b/gi)].map((one) => one[0]))];
  if (numbered.length) out.push(`${numbered.join(", ")} named by what it does: an order and a step are never by number`);
  const changes = [...new Set([...prose.matchAll(/\bchange[ \t]+\d+\b(?![ \t]*\()/gi)].map((one) => one[0]))];
  if (changes.length) out.push(`each of ${changes.join(", ")} beside its title in parentheses`);
  const detail = findWorkingDetail(prose).filter((one) => one.kind === "row" || one.kind === "part");
  if (detail.length) out.push("a row and a part named by what they do, never by number or id");
  return out;
}

/** The success text of a command's result that owes a landing's message, in the old shape: an arc's (`<arc> reads LANDED`) and a row's (`<arc> <row> landed`). */
const ARC_LANDED = /\S+ reads LANDED\b/;
const ROW_LANDED = /(?:^|[\s·])\S*N\d+ \S+ landed(?:\s|·|$)/m;
/** The same of a workstream of records: what `order step done|drop` prints when it lands an order, and its change with it, and what `workstream close` prints. */
const ORDER_LANDED = /^ok · \S+-O\d+ step \d+ (?:DONE|DROPPED) · the order is LANDED\b/m;
const CHANGE_LANDED = /^ok · \S+-O\d+ step \d+ (?:DONE|DROPPED) · the order is LANDED · its change \S+ is LANDED\b/m;
const RECORD_CLOSED = /^ok · \d+ closed$/m;

/** A moment a reply owes or takes: its shape, and the word the finding names it by. */
type Moment = { shape: ClosingShape; said: string };

/**
 * Which moment's message a reply takes: the highest moment the results of the turn settled (a workstream's close, then a change or an arc landing, then an order or a
 * row), or null. A heading the reply opens with only picks the shape of a moment that is owed. A release and a window's handover done have no result to read, so
 * they are never demanded and are held when the reply opens with them (RULE.DEVEX.AGENT.170).
 */
function momentOwed(reply: string, results: readonly string[]): Moment | null {
  const has = (pattern: RegExp): boolean => results.some((one) => pattern.test(one));
  const settled: Moment | null = results.some((one) => one.includes(CLOSE_SUCCESS)) || has(RECORD_CLOSED) ? { shape: shapeOf("workstream"), said: "workstream" }
    : has(CHANGE_LANDED) ? { shape: shapeOf("arc"), said: "change" }
    : has(ARC_LANDED) ? { shape: shapeOf("arc"), said: "arc" }
    : has(ORDER_LANDED) ? { shape: shapeOf("row"), said: "order" }
    : has(ROW_LANDED) ? { shape: shapeOf("row"), said: "row" } : null;
  if (settled) {
    const opened = shapeByTitle(reply, true);
    return opened ? { shape: opened, said: opened.moment === settled.shape.moment ? settled.said : opened.moment } : settled;
  }
  const opened = shapeByTitle(reply, true);
  return opened && (opened.moment === "release" || opened.moment === "window") ? { shape: opened, said: opened.moment } : null;
}

/**
 * THE CLOSE-MESSAGE CHECK (RULE.DEVEX.WORKSPACE.206): a close is a milestone, and the agent writes its message right after the
 * moment. The moment is read from the result of the command that makes it (`toolResultsOf`); the heading the reply opens with picks its shape;
 * the reply is sent back unless it keeps that moment's shape (`CLOSING_SHAPES`). A handover's shape is held by `checkHandover`.
 *
 * @param results  the tool results of the turn (`toolResultsOf`)
 * @param helper   the reply is a helper's: the message is the main window's, so a helper whose step lands an order is never asked for it
 */
export function checkCloseMessage(reply: string, results: readonly string[], helper = false): Warning[] {
  if (helper) return [];
  const moment = momentOwed(reply, results);
  if (!moment || moment.shape.moment === "handover") return [];
  const problems = closingProblems(reply, moment.shape);
  if (!problems.length) return [];
  return [{ check: "close-message", message:
    `This reply is the ${moment.said}'s closing message (RULE.DEVEX.WORKSPACE.206), and it leaves out or breaks: ${problems.join("; ")}. ` +
    `Write it as ${shapeText(moment.shape)}. A \`${NBSP}\` line sets apart the title and each section; numbers sit inside sentences, a change and a question keep their number ` +
    `beside their title, and an order and a step are named by what they do.` }];
}

/**
 * The welcome's parts a first turn left out. The heading is matched by the words after the name,
 * because the name is optional and the heading has a first-visit form; the four lines under it are
 * matched whole, as text. A proof run (N116 row 8) met a heading alone, a line cut at its last
 * sentence, and no welcome at all, each on a prompt that carried work — so a line counts only when
 * every word of it is there.
 */
export function missingWelcome(text: string): string[] {
  const said = plain(text);
  // A return and a handover are short forms: the heading says which, and nothing under it is a fixed line.
  if (/👋 (Picking up where we left off|Welcome back)/.test(said)) return [];
  const [, , tagline, , agent, , stages, , roles] = welcome(null, true).map(plain);
  // A builder's 👥 line carries the partner sentence, so either variant is the whole line.
  const builderRoles = plain(welcome(null, true, true)[8]);
  const missing: string[] = [];
  if (!/Let's build something great\./.test(said)) missing.push("the heading");
  for (const [name, line] of [["the italic line", tagline], ["the 🤖 line", agent], ["the 🧭 line", stages]] as const)
    if (!said.includes(line)) missing.push(name);
  if (!said.includes(roles) && !said.includes(builderRoles)) missing.push("the 👥 line");
  return missing;
}

/**
 * A session's first turn that does not open with the whole welcome (04-capabilities/01-devex/02-agent/01-agent/01-agent.md § It opens on the welcome and one status line).
 *
 * @param sent  which welcome the session start sent this window (the window's note): only where it sent the whole one
 *              is the first reply held to it. A short start, or a window with no note of it, owes nothing.
 */
export function checkWelcome(firstTurn: string, sent?: "whole" | "short"): Warning[] {
  if (sent !== "whole" || !firstTurn.trim()) return [];
  const missing = missingWelcome(firstTurn);
  if (!missing.length) return [];
  return [{ check: "welcome", message:
    `This session's first reply left out ${missing.join(" · ")} of the welcome. The first reply opens with ` +
    `the welcome word for word, whatever the prompt — a question and a pasted handover included — then ` +
    `the status line, then the answer (DEC.DEVEX.WORKSPACE.045). Do not print it again: a second welcome ` +
    `shows the developer a short one and then a long one. Say once, in one line, that the first reply ` +
    `missed it, then go on.` }];
}

// ---------------------------------------------------------------------------- what is said now, and what is held

/**
 * The findings a turn end says now, and the ones it holds (RULE.DEVEX.WORKSPACE.244). While a row of this
 * window's arcs is in progress, only a finding about the reply sends the agent back. Every other one
 * is held, and the hook then leaves its baseline's marks where they were, so the checks find it again
 * at the first turn end where no row is in progress.
 *
 * @param running  whether a row of this window's arcs is in progress (`workRuns`)
 */
export function splitFindings(found: Warning[], running: boolean): { said: Warning[]; held: Warning[] } {
  if (!running) return { said: found, held: [] };
  return { said: found.filter((warning) => REPLY_CHECKS.has(warning.check)),
           held: found.filter((warning) => !REPLY_CHECKS.has(warning.check)) };
}

/**
 * A finding names only the workstreams of this window. One that names an open workstream of another window belongs to
 * that window, and nobody here can act on it. A finding about the reply is kept: it names another workstream to say it is
 * not this window's. The migration finding is the workspace's, and names the folders its ledger lacks. A workstream the
 * window visits is its own here too: the notes rule speaks for an arc the window changed there.
 *
 * @param visits  the workstreams the window only visits
 */
export function ownOnly(found: Warning[], root: string, mine: Set<string>, visits: Set<string> = new Set()): Warning[] {
  let open: string[] = [];
  try { open = readdirSync(workstreamsDir(root, "open")); } catch { /* none open */ }
  const others = open.filter((name) => !mine.has(name) && !visits.has(name));
  return found.filter((warning) => REPLY_CHECKS.has(warning.check) || warning.check === "migration" || !others.some((name) => warning.message.includes(name)));
}

/**
 * An identical finding is said once, until its state changes. `told` holds each check's finding as a hash of its words;
 * a finding whose words are the same is left out, and a check that finds nothing is forgotten, so it is said again if it
 * returns. A finding about the reply is a new reply's own and is said every time. A `corpus` finding is kept by the words above
 * its marker line, so it is said again only when a finding joins the list or leaves it.
 *
 * @param told  what the window's baseline holds from the turn ends before
 */
export function sayOnce(found: Warning[], told: Record<string, string>): { said: Warning[]; told: Record<string, string> } {
  const now: Record<string, string> = {};
  const said: Warning[] = [];
  for (const warning of found) {
    if (REPLY_CHECKS.has(warning.check)) { said.push(warning); continue; }
    // A corpus finding is kept by the words above its marker line; what is below it changes from turn to turn (RULE.DEVEX.WORKSPACE.471).
    const words = warning.check === "corpus" ? warning.message.split(CORPUS_MARKER)[0] : warning.message;
    const mark = createHash("sha1").update(words).digest("hex").slice(0, 12);
    now[warning.check] = mark;
    if (told[warning.check] !== mark) said.push(warning);
  }
  return { said, told: now };
}

// ---------------------------------------------------------------------------- the window's size

// WHEN THE WINDOW IS SPOKEN OF, by the developer's presence, in tokens of context, all in this one place (RULE.DEVEX.AGENT.103).
// While the developer is PRESENT, one line at each of OFFERS, at a clean point, said once each and muted for the rest of the
// window once the developer says "stay". The cost line at COST_POINT and the compaction line at COMPACT_POINT are said once
// each, even after "stay". WATCHING hears no offer, for someone who watches cannot open a window, and hears the other two.
// AWAY hears nothing at any size. The offers at 200k and 300k wait for this window's own clean point; at 400k and past it the offer
// is said at the next reply even while a helper is out or a row of this window runs, and its message says the handover follows.
const OFFERS = [200_000, 300_000, 400_000];
const COST_POINT = 500_000;
const COMPACT_POINT = 850_000;

/** What the person is told, in the developer's words and never this note's: no token count, no "clean point" unexplained. */
const PERSON = "Say it in the developer's words and never this note's, with no token count and no \"clean point\" unless you explain it. ";

/**
 * THE WINDOW CHECK (RULE.DEVEX.AGENT.103), by the developer's presence. PRESENT: at a clean point, one line at 200k, 300k and 400k, each
 * said once and muted by "stay"; at 500k the cost line and at 850k the compaction line, each said once and said after "stay"
 * too. WATCHING: no offer line, the other two. AWAY: nothing. Clean is this window's own and what can be computed: no row of
 * this window's arcs runs and no helper launched in the background by this window is out. Other arcs' standing findings do not
 * hold the offer back (`checkWorkstreamState` is not asked). The cost and compaction lines, and the offer at 400k and past it,
 * do not wait for a helper or a running row: the offer then says the handover follows when the helper reports or the running work finishes (RULE.DEVEX.WORKSPACE.448). That
 * every open point is written first cannot be computed, so the message asks for it. It reads the transcript and keeps no state:
 * which sizes it has said is read from the hook's own feedback in it.
 *
 * @param mine      the workstreams this window works on
 * @param running   whether a row of this window's arcs is in progress (`workRuns`): the line then waits
 * @param presence  whether the developer is here, away or watching, as `readPresence` reads it
 * @param stays     whether the developer said to stay in this window
 */
export function checkWindow(root: string, transcript: string, mine: Set<string>, running: boolean,
                            presence: PresenceState = "PRESENT", stays = false): Warning[] {
  if (presence === "AWAY") return [];
  const lines = transcript.split("\n");
  const size = Math.floor(windowSize(transcript) / 1000) * 1000;
  // THE LINE DUE is the highest size reached that this presence hears: the three offers only while PRESENT and not staying.
  const heard = [...(presence === "PRESENT" && !stays ? OFFERS : []), COST_POINT, COMPACT_POINT];
  const due = Math.max(0, ...heard.filter((point) => size >= point));
  if (!due) return [];
  // THE HIGHEST LINE SAID, from the hook's own feedback in the transcript and never from other text. A line said covers the lower ones.
  let said = 0;
  for (const line of lines) {
    if (!line.includes("Stop hook feedback:") || !line.includes("[window] This window is at ")) continue;
    try {
      const entry = JSON.parse(line) as { type?: string; message?: { content?: unknown } };
      const content = entry.message?.content;
      const text = typeof content === "string" ? content
        : Array.isArray(content) ? content.map((part) => (part as { text?: string }).text ?? "").join("\n") : "";
      const told = /^Stop hook feedback:[\s\S]*?\[window\] This window is at \d+k, past (\d+)k/.exec(text);
      if (entry.type === "user" && told) said = Math.max(said, Number(told[1]) * 1000);
    } catch { /* a torn line is skipped */ }
  }
  if (due <= said) return [];
  // THIS WINDOW'S OWN CLEAN POINT: no row of its arcs in progress, and no background helper of it that has not handed back, until
  // the last offer's size (400k): from there the offer is said at the next reply, and says the handover follows the helper's report.
  const helper = helperOut(lines);
  const late = due >= OFFERS[OFFERS.length - 1];
  if ((running || helper) && !late) return [];
  const handoverWaits = (running || helper) && due < COST_POINT
    ? `${running && helper ? "A row and a helper of this window are still running" : running ? "A row of this window is still running" : "A helper of this window is still out"}, so the handover follows when ${running ? "the running work finishes" : "it reports"} (RULE.DEVEX.WORKSPACE.448): say the offer now and write the handover after that. ` : "";
  const written = "Write every open point first: a suggestion as S<n>, a question as a card, decided work as a row. ";
  // THE OFFER IS WHERE A PERSON LEARNS HOW WINDOWS WORK (01-workstream.md § The agent offers a new window):
  // a partner holds no book, so the reply says why, what is kept and how, in the person's words.
  const offer = "Then end your reply with the handover and, in one or two plain sentences beside it, the offer of a new window: why it helps now " +
    "(each reply re-reads the whole window, so a long one makes every reply cost more); nothing is lost, for the handover and the " +
    "workstream's folder carry every open point, and a new chat at the workspace root, with the handover pasted as its first message, opens it. " +
    "The developer decides: if they say stay, say nothing more about it. ";
  const head = `This window is at ${size / 1000}k, past ${due / 1000}k`;
  const message = due >= COMPACT_POINT
    ? `${head}, and a window this long compacts soon, which drops detail. ${written}Then say in one plain sentence that this window will compact soon and what is kept, and that a new window with its handover keeps more. ${PERSON}`
    : due >= COST_POINT
    ? `${head}, and each reply now costs several times what a fresh window's does and takes longer. ${written}Then say in one plain sentence that replies are getting slow and dear${presence === "PRESENT" ? ", and that a new window would help" : ""}. ${PERSON}`
    : `${head}, and ${running || helper ? "the window is long" : "no order of this window is running and no helper of it is out"}. ${written}${handoverWaits}${offer}${PERSON}`;
  return [{ check: "window", message }];
}

/** Whether a background helper launched in this transcript has not handed back: no line may be said while one runs. */
function helperOut(lines: string[]): boolean {
  const launched = new Map<string, number>();
  lines.forEach((line, at) => {
    if (!line.includes('"Agent"') || !line.includes("run_in_background")) return;
    try {
      const entry = JSON.parse(line) as { type?: string; message?: { content?: unknown } };
      if (entry.type !== "assistant" || !Array.isArray(entry.message?.content)) return;
      for (const block of entry.message!.content as Array<Record<string, unknown>>) {
        const input = (block.input ?? {}) as Record<string, unknown>;
        if (block.type === "tool_use" && block.name === "Agent" && input.run_in_background === true) launched.set(String(block.id), at);
      }
    } catch { /* a torn line is skipped */ }
  });
  for (const [id, at] of launched) {
    const handed = `<tool-use-id>${id}</tool-use-id>`;
    if (!lines.slice(at + 1).some((line) => line.includes(handed))) return true;
  }
  return false;
}

/** Whether the transcript shows the window opened on a compaction summary: a user entry the harness marks `isCompactSummary`. */
function opensOnSummary(lines: string[]): boolean {
  return lines.some((line) => {
    if (!line.includes('"isCompactSummary"')) return false;
    try { const entry = JSON.parse(line) as { type?: string; isCompactSummary?: boolean }; return entry.type === "user" && entry.isCompactSummary === true; }
    catch { return false; }
  });
}

/**
 * THE COMPACTION OFFER (RULE.DEVEX.AGENT.182). A window that opens on a compaction summary while the developer is PRESENT offers a
 * new window in one line at its first clean point (the window check's own, this window's: no row of its arcs running,
 * no helper of it out; other arcs' standing findings do not count), whatever its size. Said once (`said`, kept in the window's note), never while WATCHING or AWAY, and muted by "stay".
 */
export function checkCompactOffer(root: string, transcript: string, mine: Set<string>, running: boolean,
                                  presence: PresenceState = "PRESENT", stays = false, said = false): Warning[] {
  if (presence !== "PRESENT" || stays || said || running) return [];
  const lines = transcript.split("\n");
  if (!opensOnSummary(lines) || helperOut(lines)) return [];
  const message = "This window opened on a compaction summary, which dropped detail, and the point is clean: no order of this window is running and no helper of it is out. " +
    "Write every open point first: a suggestion as S<n>, a question as a card, decided work as a row. " +
    "Then end your reply with the handover and, in one plain sentence beside it, the offer of a new window: it starts clean with the handover and the workstream's folder, " +
    "which carry every open point. The developer decides: if they say stay, say nothing more about it. " + PERSON;
  return [{ check: "window", message }];
}

/** The two versions the install offer compares, re-exported so the offer's cases read them beside it. */
export { installedVersion, loadedVersion };

/**
 * AN INSTALL THAT CHANGED THE PLUGINS OFFERS A NEW WINDOW, ONCE (part of RULE.DEVEX.AGENT.103). A window runs on the hooks, skills, refs and
 * runbooks it loaded, so when the installed version differs from the loaded one, and the developer is PRESENT (the same `readPresence` the
 * window-size offer reads) and has not said to stay, the next clean point offers a new window in one line naming the version, with the
 * handover first. Away, watching, told to stay, already offered for that version, or no change: nothing.
 *
 * @param loaded     the spn-devex version this window loaded, `loadedVersion()`
 * @param installed  the newest install the machine records, `installedVersion()`
 * @param presence   whether the developer is here, away or watching, as `readPresence` reads it
 * @param stays      whether the developer said to stay in this window
 * @param running    whether a row of this window's arcs is in progress: the offer waits for the clean point
 * @param helper     whether a background helper of this window is out: the offer waits for it too
 * @param offered    the installed version this window was already offered a new window for, or null
 */
export function checkInstallOffer(loaded: string | null, installed: string | null, presence: PresenceState, stays: boolean,
                                  running: boolean, helper: boolean, offered: string | null): Warning[] {
  if (!loaded || !installed || loaded === installed || offered === installed) return [];
  if (presence !== "PRESENT" || stays || running || helper) return [];
  const message = `The plugins were installed at spn-devex ${installed}, and this window still runs ${loaded}: its hooks, skills, refs and runbooks are the ones it loaded. ` +
    "Write every open point and the handover first. Then end your reply with one line offering a new window, naming the version, so the next step runs on the new ones. " +
    "The developer decides: if they say stay, say nothing more about it (RULE.DEVEX.AGENT.103). " + PERSON;
  return [{ check: "window", message }];
}

// ---------------------------------------------------------------------------- the hook

// MATCHES THE BUNDLED NAME TOO, BY EXACT BASENAME. This hook ships built as `dist/events/stop.mjs`,
// so the guard also accepts that name — but only the exact basename, never a suffix: this file's own
// test imports it from `t-stop.mjs`, which `endsWith("stop.mjs")` also matches, and a loose check
// made the test's own filename trip the guard it was never meant to fire for.
const argv1Base = process.argv[1] ? basename(process.argv[1]) : "";
if (argv1Base === "stop.ts" || argv1Base === "stop.mjs") {
  let input = "";
  try { input = readFileSync(0, "utf8"); } catch { /* no stdin: run as a check */ }
  let reply = "";
  try { reply = JSON.parse(input || "{}")?.last_assistant_message ?? ""; } catch { reply = input; }
  // THE EVENT'S OWN `cwd` FIRST, AND THEN THE WALK UP. This read `process.cwd()` and stopped there,
  // so every check was silent whenever the hook ran anywhere but the workspace root — which is most
  // of the time, because a session is usually rooted in one member. The Python it replaces took the
  // payload's `cwd` and walked up to `.spndevex/`; this now does the same.
  let start = "";
  try { start = JSON.parse(input || "{}")?.cwd ?? ""; } catch { start = ""; }
  // THE WORKSPACE OF THE EVENT, THE ONE ABOVE ITS `cwd` OR ABOVE THE PROJECT DIRECTORY (`eventWorkspace`); only where there is
  // none is the bare directory the root, and nothing is written there.
  const inWorkspace = eventWorkspace(start) ?? (start ? null : workspaceRoot(process.cwd()));
  const root = inWorkspace ?? (start || process.env.CLAUDE_PROJECT_DIR || process.cwd());

  let event: { session_id?: string; transcript_path?: string; stop_hook_active?: boolean; agent_id?: string; cwd?: string } = {};
  try { event = JSON.parse(input || "{}") ?? {}; } catch { event = {}; }
  const session = String(event.session_id ?? "");
  // A Stop payload names no path, so its rows take the workstream from the window's own binding (`lib/window.ts`, written
  // from the paths of the window's writes), where that binding is one workstream; with none or several it stays null.
  const tags = tagsOf(event);
  if (!tags.workstream) { const bound = [...windowSet(root, session)]; if (bound.length === 1) tags.workstream = bound[0]; }
  const facts = { script: "spn-devex", event: "Stop", tool: null, session: event.session_id ?? null, ...tags,
                  process: { group: "events", action: "stop" } };
  begin(facts, root);
  // WHAT THE TURNS COST, written beside the timing log while recording is on, for `debug cost show`.
  recordUsage(root, facts, event.transcript_path);
  // THIS SESSION'S OWN BASELINE, and the workstreams and arcs its own writes bound it to. Both come from
  // the window's note (`lib/window.ts`), which PreToolUse and the prompt hook write from the PATH of a
  // write, a prompt or a handover and never from text. The baseline's own old `workstreams` list is not
  // read: it was bound by names found anywhere in a write, and a log line mentioning another workstream
  // bound it for ever. A window with no binding gets the empty set and hears nothing about a card, a page,
  // an arc or a row (RULE.DEVEX.WORKSPACE.236).
  // A CHILD AGENT SHARES THE WINDOW'S session_id, so it keeps its own baseline file and never reads or
  // writes the window's: its view (no steps, no arcs) must not stand for the window's last turn.
  const baseline = readBaseline(root, session, event.agent_id ?? null);
  // THE VERDICTS NO HOOK RECORDED, replayed silently from the window's finished helper transcripts before the checks run; the agent ids
  // read are kept in the baseline so a finished transcript is read once (RULE.DEVEX.WORKSPACE.485). A child agent has none beside it.
  const panelsRead = event.agent_id || !event.transcript_path ? baseline?.panels ?? []
    : replayPanels(root, event.transcript_path, { script: "spn-devex", event: "Stop", tool: null, session: event.session_id ?? null }, baseline?.panels ?? []);
  const mine = windowSet(root, session);
  const touched = baseline ? arcsWrittenSince(root, session, baseline.at) : new Set<string>();
  // A CHECK THAT SPOKE AT THIS SESSION'S LAST STOP HAS HAD ITS ANSWER. `stop_hook_active` says this
  // turn continues because a Stop hook spoke, so the reply is the answer to what it said. Judging it
  // with the same check again is the loop that held sessions until the harness ended the turn.
  const spoken = new Set(event.stop_hook_active === true ? baseline?.fired ?? [] : []);
  // The welcome belongs to the session's first prompt, read from the transcript: exactly one prompt so far.
  // No baseline alone never makes a turn the first.
  const firstTurn = !baseline && event.transcript_path && !event.agent_id && promptCount(event.transcript_path) === 1
    ? firstTurnText(event.transcript_path) : "";
  // THE WHOLE TURN, read from the transcript: its prompt, and the text messages before this reply.
  const turn = event.transcript_path ? turnOf(event.transcript_path, reply) : { prompt: "", earlier: [] as string[] };
  const where = cardsByWorkstream(root, mine);
  const waiting = span({ group: "stop", action: "cards" }, () => cardsWaiting(root, mine));
  // THE NEEDS-YOU CHECK READS ONLY THE CARDS THIS WINDOW RAISED, or no window recorded: a card another window
  // raised is put to that window, and demanding **Needs you** here for it is a demand nobody here can answer.
  const elsewhere = raisedElsewhere(root, mine, session);
  const ownCards = waiting.filter((card) => !elsewhere.has(card));
  // THE NOTE STORES KEYS. One written before that held bare numbers, which no key matches, so it reads as no last
  // Stop for cards: the first turn after the install calls no card raised.
  const lastCards = baseline?.cards && baseline.cards.every((card) => keyWorkstream(card)) ? baseline.cards : null;
  // THE ARCS THIS WINDOW WROTE THIS TURN, IN ITS OWN WORKSTREAMS.
  const wrote = new Set([...touched].filter((arc) => mine.has(workstreamOf(arc))));
  // A VISITED WORKSTREAM IS READ FOR ONE THING: the notes rule on an arc this window itself changed there.
  const visits = visitedWorkstreams(root, session);
  const wroteAnywhere = new Set([...touched].filter((arc) => mine.has(workstreamOf(arc)) || visits.has(workstreamOf(arc))));
  // WHETHER WORK STILL RUNS, read once: it tells a progress reply from a reply that waits, and it
  // decides which findings are said now (RULE.DEVEX.WORKSPACE.189 and .244).
  const running = workRuns(root, mine);
  // WHETHER THE DEVELOPER IS HERE, AWAY OR WATCHING, read once: it decides the window lines and the hold check.
  const presence = readPresence(root);
  // A WHOLE HANDOVER BLOCK IS OWED ONCE. The baseline holds the step rows as they read when this window
  // wrote one, and while they read the same no second block is asked for.
  const rowsNow = stepsMark(root, mine);
  const given = baseline?.handover !== undefined && baseline.handover === rowsNow;
  const deskOpen = deskReviewOf(root, session) !== null;
  const found = [
    ...span({ group: "stop", action: "reply-shape" }, () => checkReplyShape(reply, ownCards,
      lastCards ? ownCards.filter((card) => !lastCards.includes(card)) : [], where, running,
      scoped(openWorkstreamFolders(root), mine).length,
      // THE NEXT STEP STAYS HELD WHILE A ROW IS IN PROGRESS (RULE.DEVEX.WORKSPACE.244).
      running ? [] : goNextLines(root, mine, waiting, windowGoes(root, session)))),
    ...span({ group: "stop", action: "notes" }, () => checkNotesLanded(root, baseline?.arcs, wroteAnywhere, mine, visits)),
    ...span({ group: "stop", action: "page-stale" }, () => checkPageCurrent(wrote)),
    ...span({ group: "stop", action: "state" }, () => checkWorkstreamState(root, mine)),
    ...span({ group: "stop", action: "migration" }, () => checkMigrations(root)),
    ...span({ group: "stop", action: "runnable" }, () => checkRunnable(root, baseline?.at ?? 0, baseline?.steps ?? {}, wrote, mine, reply)),
    ...span({ group: "stop", action: "hold" }, () => checkHold(root, mine, reply, presence.state)),
    ...span({ group: "stop", action: "close-message" }, () => withRunbook(checkCloseMessage(reply, event.transcript_path ? toolResultsOf(event.transcript_path) : [], !!event.agent_id), "close-and-retire")),
    // A RUNBOOK WHOSE MOMENT PASSED AND WHOSE DONE-WHEN IS UNMET STOPS THE REPLY AND NAMES IT. A main window only: a helper's hand-back waits on nothing.
    ...span({ group: "stop", action: "runbook-unmet" }, () => event.agent_id ? [] : unmetMoments(root, session)),
    // A REPLY THAT RETIRES THE WINDOW TAKES A CLOSING MOMENT'S SHAPE (RULE.DEVEX.AGENT.170); a main window only.
    ...span({ group: "stop", action: "close-format" }, () => event.agent_id ? [] : checkCloseFormat(reply)),
    ...span({ group: "stop", action: "card-case" }, () => checkCardCase(reply)),
    // A MAIN WINDOW ONLY: a helper's hand-back ends its run, and waits on nothing.
    ...span({ group: "stop", action: "in-flight" }, () => {
      if (event.agent_id || !event.transcript_path) return [];
      try { return checkInFlight(reply, backgroundRunsOpen(readFileSync(event.transcript_path, "utf8"))); } catch { return []; }
    }),
    // WHILE A DESK REVIEW IS OPEN a reply is a batch message: it keeps `reply-shape` and skips `proposal-record`, `how-it-runs` and `domain-views` (RULE.DEVEX.AGENT.238).
    ...span({ group: "stop", action: "proposal-record" }, () => (deskOpen ? [] : checkProposalRecorded(reply, root, mine))),
    // A REPLY HOLDS THREE BLOCKS AND NOTHING ELSE IS A BLOCK (RULE.DEVEX.AGENT.245): one proposal, a question that is a real fork, a suggestion that is light, views once.
    ...span({ group: "stop", action: "reply-blocks" }, () => (deskOpen ? [] : checkReplyBlocks(reply))),
    // A DECISION IS LOOKED UP AND NEVER INVENTED (RULE.DEVEX.AGENT.100): words that say the developer decided cite what holds it; a main window only.
    ...span({ group: "stop", action: "decided-anchor" }, () => (event.agent_id ? [] : checkDecidedAnchor(reply))),
    // EVERY DIRECTION THE DEVELOPER GIVES IS A DECISION IN THE REPLY THAT QUOTES IT (F4.19): sent back once; a main window only.
    ...span({ group: "stop", action: "direction-recorded" }, () => {
      if (event.agent_id) return [];
      const found = checkDirectionRecorded(reply, heldRecords(root));
      return found.length && alreadyTold(root, session, "direction-recorded", found[0].message) ? [] : found;
    }),
    // GATE 0, A FORM CHECK, AND GATE 2, A CLAIM OF DONE OR READY AFTER A COMMIT NO CHANGE REVIEW FOLLOWED (RULE.DEVEX.AGENT.202, .205, .206).
    // A main window only: the transcript is read only when the reply claims the work done, so an ordinary turn pays one pattern.
    ...span({ group: "stop", action: "proposal-marks" }, () => {
      if (event.agent_id) return [];
      const found = checkProposalMarks(reply, setsOutOptions(reply) || asksEitherOr(reply));
      // A REPLY'S MARKS AND SOURCES ARE COUNTED ON THE LOOP STREAM: `marked` (discuss) and `cited` (read), counts only.
      const counted = proposalMarkStats(reply);
      if (counted.marked) loopEvent(root, session, workName(patchOf(root, session).work?.anchors[0]), { step: "discuss", event: "marked", kind: String(counted.marked) });
      if (counted.cited) loopEvent(root, session, workName(patchOf(root, session).work?.anchors[0]), { step: "read", event: "cited", kind: String(counted.cited) });
      if (found.length) loopEvent(root, session, workName(patchOf(root, session).work?.anchors[0]), { step: "discuss", event: /Decided line/.test(found[0].message) ? "decided-without-anchor" : /no source/.test(found[0].message) ? "uncited-claim" : /nearest existing/.test(found[0].message) ? "new-without-neighbour" : "unmarked-part" });
      return found;
    }),
    ...span({ group: "stop", action: "change-review" }, () => {
      if (event.agent_id || !claimsDone(reply) || !gatesOn(root)) return [];
      try {
        const ledger = patchOf(root, session);
        const refused = checkChangeReviewed(reply, ledger, true);
        loopEvent(root, session, workName(ledger.work?.anchors[0]), { step: "prove", event: refused.length ? "ready-refused" : "ready-claimed" });
        // A REFUSAL THE NEXT CLAIM NO LONGER EARNS WAS FIXED: recorded once, on the write step that mended it.
        if (refused.length) alreadyTold(root, session, "refused|ready", "1");
        else if (takeTold(root, session, "refused|ready")) loopEvent(root, session, workName(ledger.work?.anchors[0]), { step: "write", event: "fixed", kind: "ready-refused" });
        return refused;
      } catch { return []; }
    }),
    // A SHOWCASE OR SITE PAGE IS NOT READY BEFORE IT WAS LOOKED AT AGAINST ITS TEMPLATE (RULE.DEVEX.AGENT.239), AND A CHANGED COMMAND WAS RUN ONCE (.240): a main window only, the ledger only.
    ...span({ group: "stop", action: "template-review" }, () => {
      if (event.agent_id || !gatesOn(root)) return [];
      try { return checkTemplateReviewed(reply, patchOf(root, session), true); } catch { return []; }
    }),
    // A SURFACE CHANGE IS READY ONLY AFTER A PASSING REVIEW RUN NEWER THAN ITS LAST COMMIT (RULE.SUPPORT.SURFACE.720): a main window only, the ledger and the run file only.
    ...span({ group: "stop", action: "surface-review" }, () => {
      // IN EVERY WORKSPACE: it restates a Support rule, and reads only the window's own commits and the run file `spnutils apps surface review` wrote.
      if (event.agent_id) return [];
      try { return checkSurfaceReviewed(reply, patchOf(root, session), true); } catch { return []; }
    }),
    ...span({ group: "stop", action: "changed-command" }, () => {
      if (event.agent_id || !gatesOn(root)) return [];
      try { return checkChangedCommand(reply, patchOf(root, session), true); } catch { return []; }
    }),
    // THE WHOLE WORK IS DONE AFTER ITS AUDIT (RULE.DEVEX.WORKSPACE.808), A SHOWCASE IS READY AFTER ITS SYMBOL INDEX (.807), AND A SHOWN PROPOSAL IS IN ITS FILE (RULE.DEVEX.AGENT.248): a main window only, each sent back once.
    ...span({ group: "stop", action: "audit-line" }, () => {
      if (event.agent_id || !gatesOn(root)) return [];
      try {
        const ledger = patchOf(root, session);
        const found = [...checkAuditLine(reply), ...checkSymbolsAfterBuild(reply, ledger), ...(deskOpen ? [] : checkShownStep(blocksOf(withoutFences(reply)).proposal !== null, ledger))];
        return found.filter((one) => !alreadyTold(root, session, `once|${one.check}`, String(ledger.turnAt ?? 0)));
      } catch { return []; }
    }),
    // WHAT THE TURN DECIDED STANDS IN THE TODO LIST (RULE.DEVEX.WORKSPACE.814): a main window only, each decision sent back once.
    ...span({ group: "stop", action: "decided-in-todo" }, () => {
      if (event.agent_id) return [];
      try {
        const records = heldRecords(root);
        if (!records) return [];
        return checkDecidedInTodo(records, patchOf(root, session).turnAt).filter((one) => !alreadyTold(root, session, `once|${one.check}`, one.message));
      } catch { return []; }
    }),
    // WHAT A REPLY SAYS OF A WORKSTREAM OF RECORDS IS CHECKED AGAINST ITS RECORDS (RULE.DEVEX.WORKSPACE.823, .544): a main window only, each sent back once.
    ...span({ group: "stop", action: "record-reply" }, () => {
      if (event.agent_id) return [];
      try {
        const records = heldRecords(root);
        if (!records) return [];
        const promises = endsOnPromise(reply);
        const login = promises ? currentPerson(root) : null;
        return [...checkOrdersLeftReady(records, login ?? "", promises && login !== null), ...checkReadyNamesSteps(records, reply, mine), ...(deskOpen ? [] : checkOpenDecisionsPut(records, reply))]
          .filter((one) => !alreadyTold(root, session, `once|${one.check}`, one.message));
      } catch { return []; }
    }),
    // AFTER AN APPROVAL THE DETAILED PATCHES ARE WRITTEN BEFORE THE WORK STARTS, as rows or sheet entries; a main window only.
    ...span({ group: "stop", action: "approval-patches" }, () => (event.agent_id ? [] : checkApprovalPatches(reply, root, mine))),
    // A CLAIM OF PUSHED, MERGED OR RELEASED NEEDS THE ACT ON THE LEDGER (RULE.DEVEX.AGENT.218); a main window only, and the ledger only, never the transcript.
    ...span({ group: "stop", action: "act-claim" }, () => {
      if (event.agent_id || !gatesOn(root)) return [];
      try {
        const ledger = patchOf(root, session);
        const refused = checkActClaims(reply, ledger, true);
        if (refused.length) { loopEvent(root, session, workName(ledger.work?.anchors[0]), { step: "prove", event: "act-refused" }); alreadyTold(root, session, "refused|act", "1"); }
        else if (takeTold(root, session, "refused|act")) loopEvent(root, session, workName(ledger.work?.anchors[0]), { step: "write", event: "fixed", kind: "act-refused" });
        return refused;
      } catch { return []; }
    }),
    // A BLOCK THAT SHOWS A FILE OF A KNOWN KIND CITES A REAL FILE OF IT (RULE.DEVEX.AGENT.222): a form check, a main window only.
    ...span({ group: "stop", action: "shown-file" }, () => {
      if (event.agent_id) return [];
      const found = checkShownFile(reply);
      if (found.length) loopEvent(root, session, workName(patchOf(root, session).work?.anchors[0]), { step: "read", event: "shown-file-uncited" });
      return found;
    }),
    // FILE CHANGES ARE A TREE, NEVER A TABLE (RULE.DEVEX.AGENT.224): a note, a main window only.
    ...span({ group: "stop", action: "file-change-table" }, () => {
      if (event.agent_id) return [];
      const found = checkFileChangeTable(reply);
      if (found.length) loopEvent(root, session, workName(patchOf(root, session).work?.anchors[0]), { step: "discuss", event: "file-change-table" });
      return found;
    }),
    // A REPLY TAKES ITS KIND'S SKELETON (RULE.DEVEX.AGENT.225): a note for a missing part, a main window only. A card is the card command's.
    ...span({ group: "stop", action: "reply-kind" }, () => {
      if (event.agent_id) return [];
      // THE LOOP LOG RECORDS EACH REPLY'S KIND, so a correction can be counted against the kind it corrected.
      const startedAt = Date.now();
      const kinds = replyKindsOf(reply);
      const found = checkReplySkeleton(reply);
      if (kinds.length) loopEvent(root, session, workName(patchOf(root, session).work?.anchors[0]), { step: "discuss", event: "reply", kind: kinds.join("+"), ms: Date.now() - startedAt });
      return found;
    }),
    // CARDS COME IN BATCHES OF AT MOST THREE, A CARD SHOWN WHOLE BEFORE IS SHOWN SHORT, AND LINKS COME AS A BLOCK (RULE.DEVEX.AGENT.229, .230): notes, a main window only.
    ...span({ group: "stop", action: "reply-cards" }, () => {
      if (event.agent_id) return [];
      // A card shown whole by an EARLIER reply is a repeat; the same reply checked again (the hook runs twice after a refusal) is not.
      const mark = String(reply.length) + ":" + reply.slice(0, 40);
      const earlier = new Set<string>();
      for (const one of cardsShown(reply)) {
        if (!one.whole) continue;
        const slot = `card-whole|${one.number}`;
        const had = readWindow(root, session).told?.[slot];
        if (had !== undefined && had !== mark) earlier.add(one.number);
        alreadyTold(root, session, slot, mark);
      }
      const repeat = checkCardRepeat(reply, (number) => earlier.has(number));
      return [...checkCardBatch(reply), ...repeat, ...checkCardStar(reply), ...checkShortCard(reply, (number) => typeof readWindow(root, session).told?.[`card-whole|${number}`] === "string"), ...checkLinksBlock(reply), ...checkRenderable(reply), ...checkSpacing(reply), ...checkJoinedLines(reply), ...checkProseInFence(reply), ...checkReplyTitle(reply, ((ledger) => ledger.commits.length === 0 || (ledger.proofs ?? []).some((run) => run.ok))(patchOf(root, session)))];
    }),
    // A REPLY THAT ENDS WAITING SAYS WHAT RUNS AND WHEN THE DEVELOPER HEARS (RULE.DEVEX.AGENT.227): a note, a main window only.
    ...span({ group: "stop", action: "waiting-end" }, () => (event.agent_id ? [] : checkWaitingEnd(reply))),
    // A PROPOSAL IS READ AS A FILE IS (RULE.DEVEX.AGENT.226): names, labels, paths and diffs, as a note; a main window only, and only for a proposal.
    ...span({ group: "stop", action: "proposal-code" }, () => (event.agent_id || replyKindOf(reply) !== "proposal" ? [] : checkProposalCode(reply, { root })))
,
    ...span({ group: "stop", action: "domain-views" }, () => (deskOpen ? [] : checkDomainViews(reply, readDomains(root, session)))),
    ...span({ group: "stop", action: "handover" }, () => withRunbook(checkHandover(reply, root, mine, given, turn.earlier), "handover")),
    // A HANDOVER LISTS WHAT RUNS: its `live now:` line against the serves the ledger holds started and not stopped (RULE.DEVEX.AGENT.218).
    ...span({ group: "stop", action: "handover-live" }, () => {
      if (event.agent_id) return [];
      try {
        const acts = patchOf(root, session).acts;
        return [...checkLiveNow(reply, runningNow(acts)), ...(gatesOn(root) ? checkServeClaims(reply, servesOf(acts)) : [])];
      } catch { return []; }
    }),
    ...span({ group: "stop", action: "how-it-runs" }, () => (deskOpen ? [] : checkHowItRuns(withoutFences(reply), root))),
    ...span({ group: "stop", action: "partner-words" }, () => checkPartnerWords(withoutFences(reply), root, turn.prompt)),
    ...span({ group: "stop", action: "page-path" }, () => checkPagePath(withoutFences(reply))),
    ...span({ group: "stop", action: "unfilled-page" }, () => checkUnfilledPage(withoutFences(reply))),
    ...span({ group: "stop", action: "welcome" }, () => checkWelcome(firstTurn, readWindow(root, session).welcome)),
    ...span({ group: "stop", action: "corpus" }, () => checkCorpus(root, reposWritten(root, session), mine)),
    // A MAIN WINDOW ONLY, AND NOT WHERE THE TURN CONTINUES BECAUSE A HOOK SPOKE: the offer is made once.
    ...span({ group: "stop", action: "window" }, () => {
      if (event.agent_id || event.stop_hook_active === true || !event.transcript_path) return [];
      try {
        const transcript = readFileSync(event.transcript_path, "utf8");
        const stays = windowStays(root, session);
        const sized = checkWindow(root, transcript, mine, running, presence.state, stays);
        if (sized.length) return withRunbook(sized, "new-window-offer");
        const offer = checkCompactOffer(root, transcript, mine, running, presence.state, stays, windowCompactOffered(root, session));
        if (offer.length) { noteCompactOffered(root, session); return offer; }
        // AN INSTALL THAT CHANGED THE PLUGINS (RULE.DEVEX.AGENT.103): offered once for each installed version, at this window's clean point.
        const installed = installedVersion();
        const fresh = checkInstallOffer(loadedVersion(), installed, presence.state, stays, running, helperOut(transcript.split("\n")),
          readWindow(root, session).told["install-offer"] ?? null);
        if (fresh.length && installed) alreadyTold(root, session, "install-offer", installed);
        return fresh.length ? withRunbook(fresh, "new-window-offer") : [];
      } catch { return []; }
    }),
  ];
  // WHILE A ROW IS IN PROGRESS, ONLY A FINDING ABOUT THE REPLY IS SAID (RULE.DEVEX.WORKSPACE.244).
  // AND A FINDING NAMES ONLY THIS WINDOW'S WORKSTREAMS, AND AN IDENTICAL ONE IS SAID ONCE UNTIL ITS STATE CHANGES.
  const split = splitFindings(ownOnly(found, root, mine, visits).filter((warning) => !spoken.has(warning.check)), running);
  const once = sayOnce(split.said, baseline?.told ?? {});
  const said = once.said, held = split.held;
  // A hook DENY row stands only for a finding said; the rest become NOTE.
  settle(said.map((w) => w.check));
  end();
  // A HELD FINDING IS NOT STORED AS TEXT. A turn end that holds one leaves the baseline's marks where
  // they were, so the next turn end finds again what is still true. An arc new since then takes its
  // marks from now.
  const kept = held.length && baseline ? baseline : null;
  // AFTER the checks, never before: they compare against this and would compare against now. `fired`
  // keeps what spoke earlier in this turn beside what spoke now, so a third reply is not judged by
  // the first reply's check either. OUTSIDE A WORKSPACE NOTHING IS WRITTEN: the note would make the
  // `.spndevex/` it sits in, and every session below that folder would take it for a workspace.
  if (inWorkspace) writeBaseline(root, session, { at: kept ? kept.at : Date.now(),
                                 steps: kept ? { ...currentSteps(root), ...kept.steps } : currentSteps(root),
                                 fired: [...new Set([...spoken, ...said.map((warning) => warning.check)])],
                                 cards: waiting,
                                 arcs: kept ? { ...arcMarks(root), ...(kept.arcs ?? {}) } : arcMarks(root),
                                 told: { ...Object.fromEntries(Object.entries(baseline?.told ?? {}).filter(([check]) => held.some((warning) => warning.check === check))), ...once.told },
                                 panels: panelsRead,
                                 handover: givesHandover(reply) ? rowsNow : given ? baseline?.handover : undefined }, event.agent_id ?? null);
  if (said.length) {
    console.error(said.map((w) => `[${w.check}] ${w.message}`).join("\n\n"));
    process.exit(2);   // a Stop hook's non-zero is how the message reaches the turn
  }
  // A WINDOW IN AN OPEN WORKSTREAM WITH NO ACTIVE ARC says once that its hours count as Outside a stage; a note, never a block.
  const outside = inWorkspace && session && !event.agent_id ? outsideStageNote(root, session) : "";
  if (outside) console.log(JSON.stringify({ systemMessage: outside }));
  process.exit(0);
}
