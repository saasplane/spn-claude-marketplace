#!/usr/bin/env node
// Every PreToolUse check, in one process.
//
// WHY THIS EXISTS. Five hooks matched a single `Edit`, and each one paid an interpreter's start-up
// before it read a byte. Measured 2026-09-08: the chain cost 117.7 ms per edit, and 60 ms of that was
// five interpreters starting. A hundred edits is nearly twelve seconds spent launching processes that
// then agree there is nothing to say. The checks were never the cost; running them apart was.
//
// WHAT IT DOES NOT CHANGE. Each check keeps its own file, its own logic and its own words. This
// imports them and calls them, so a verdict here is the same verdict they gave alone — and a check
// can still be run by hand exactly as before.
//
// HOW A COMBINED VERDICT IS FORMED. The first deny wins and stops the chain, because a refusal is an
// answer and running further checks would only add noise to it. Warnings accumulate: they are advice,
// and two pieces of advice are better than one. Order is cheapest first, so an ordinary edit pays as
// little as possible before something decides.
//
// IT NEVER TAKES THE CHAIN DOWN. A check that throws is skipped, not fatal. A gate that crashes the
// PreToolUse chain removes every other gate with it, which is worse than any single miss.
//
// PORTED FROM `hooks/scripts/pretooluse.py`, AND THE PORT REMOVES A WHOLE CLASS OF FAULT. The Python
// ran each check with a redirected stdout and a swapped `sys.argv`, then parsed the last line of what
// it printed. Anything that did not parse as JSON was discarded as though the check had said nothing
// — which is exactly what happened to `confirmed` on every one of its 147 fires (finding F9), and to
// `saasplane-env`'s refusal once before that, when only `Exception` was caught and not `SystemExit`.
//
// A check now RETURNS a `Verdict`. There is no round trip for a verdict to be lost in.

import { readFileSync, statSync } from "node:fs";
import { basename, resolve } from "node:path";
import { emit, eventWorkspace, readPayload, type Payload, type Verdict } from "../lib/payload.ts";
import { arcIdsOf, logEvent, readArc, readSheet, writeWhole } from "../lib/workstream.ts";
import { changedEntries, goFileOf, readGo, type ScopeSheet } from "../lib/go-plan.ts";
import { runbookNote } from "../lib/runbooks.ts";
import { alreadyTold, commandWrites, fromWorkspace, addSteps, noteRead, noteReview, noteTemplateReview, patchOf, bindRecordCommand, recordGoes, recordWrites, setWork, workOfOrder, noteProposal, PROPOSAL_FILE, PROPOSAL_COMMAND } from "../lib/window.ts";
import { checkSaasplaneEnv } from "../checks/saasplane-env.ts";
import { checkDoc, bashWrites } from "../checks/doc-check.ts";
import { gateDocumentsFirst, gateClose, moves } from "../checks/split-plan.ts";
import { checkConfirmed } from "../checks/confirmed.ts";
import { checkReleaseGo, applies as releaseApplies } from "../checks/release-go.ts";
import { applies as commentsApply, checkComments } from "../checks/comment-check.ts";
import { applies as mirrorApplies, checkMirror } from "../checks/mirror.ts";
import { PUBLISHER, checkPublish } from "../checks/publish.ts";
import { applies as testRunApplies, checkTestRun } from "../checks/test-run.ts";
import { applies as permanentBranchApplies, checkPermanentBranch } from "../checks/permanent-branch.ts";
import { applies as pushTiersApplies, checkPushTiers } from "../checks/push-tiers.ts";
import { applies as passWholeApplies, checkPassWhole } from "../checks/pass-whole.ts";
import { applies as longRunApplies, checkLongRun } from "../checks/long-run.ts";
import { applies as cloudFlagApplies, checkCloudFlag } from "../checks/cloud-flag.ts";
import { applies as commandShapeApplies, checkCommandShape } from "../checks/command-shape.ts";
import { applies as ownerApplies, checkOwner } from "../checks/workstream-owner.ts";
import { applies as questionsApply, checkQuestions } from "../checks/questions.ts";
import { begin, carry, end, record, span, tagsOf, callOf, type SpanName } from "../../../../plugin-support-lib/src/lib/timing.ts";
import { skillValue } from "../../../../plugin-support-lib/src/lib/telemetry-values.ts";
import { startCommand } from "../lib/bash-timing.ts";
import { ARC_ID } from "../lib/workstream-schema.ts";
import { mapRows, resolvedRow, rowsFor, type MapRow, type Trigger } from "../lib/work-map.ts";
/** An arc's address as a pattern part, read from `ARC_ID`: `N<nnn>`, `ideate` or `follow-ups`. */
const ARC_PART = ARC_ID.source.slice(1, -1);
import { checkChildSize } from "../checks/child-size.ts";
import { briefRefusal } from "../checks/decided-anchor.ts";
import { checkReadSize } from "../checks/read-size.ts";
import { checkArcStatus } from "../checks/arc-status.ts";
import { checkProofRun } from "../checks/proof-run.ts";
import { checkPluginSync } from "../checks/plugin-sync.ts";
import { applies as whereItRunsApplies, checkRepoSync, checkWorkspaceCwd } from "../checks/where-it-runs.ts";
import { checkBrowserProfile } from "../checks/browser-profile.ts";
import { applies as noHistoryApplies, checkNoHistory } from "../checks/no-history.ts";
import { checkFigureSpacing } from "../checks/figure-spacing.ts";
import { applies as guideCommandsApply, checkGuideCommands } from "../checks/guide-commands.ts";
import { applies as pageTitleApplies, checkPageTitle } from "../checks/page-title.ts";
import { applies as pageTemplateApplies, checkPageTemplate } from "../checks/page-template.ts";
import { applies as fileKindApplies, checkFileKind } from "../checks/file-kind.ts";
import { loopEvent, workName } from "../lib/loop-log.ts";
import { currentFactFor } from "../lib/facts-current.ts";
import { applies as shellPageApplies, checkShellPage } from "../checks/shell-page.ts";
import { applies as sqlSampleApplies, checkSqlSample } from "../checks/sql-sample.ts";
import { applies as datasetCapApplies, checkDatasetCap } from "../checks/dataset-cap.ts";
import { checkRestatesFirst } from "../checks/restates-first.ts";
import { checkReportAsked } from "../checks/report-asked.ts";
import { applies as keptPathsApplies, checkKeptPaths } from "../checks/kept-paths.ts";
import { applies as commitByPathApplies, checkCommitByPath } from "../checks/commit-by-path.ts";
import { applies as signatureApplies, checkSignature } from "../checks/signature.ts";
import { applies as shellRefusalsApplies, checkShellRefusals } from "../checks/shell-refusals.ts";
import { applies as helperTemplateApplies, checkHelperTemplate } from "../checks/helper-template.ts";
import { applies as commitStagedApplies, checkCommitStaged } from "../checks/commit-staged.ts";
import { applies as commitVerifyApplies, checkCommitVerify } from "../checks/commit-verify.ts";
import { checkAgentModel, launchDefaultModel, launchOrderModel } from "../checks/agent-model.ts";
import { applies as workstreamOpenApplies, checkWorkstreamOpen } from "../checks/workstream-open.ts";
import { applies as memoryLessonApplies, checkMemoryLesson } from "../checks/memory-lesson.ts";
import { applies as publishLockstepApplies, checkPublishLockstep } from "../checks/publish-lockstep.ts";
import { applies as processListApplies, checkProcessList } from "../checks/process-list.ts";
import { applies as worktreeAddApplies, checkWorktreeAdd } from "../checks/worktree-add.ts";
import { applies as runbookFormApplies, checkRunbookForm } from "../checks/runbook-form.ts";
import { applies as localPinApplies, checkLocalPin } from "../checks/local-pin.ts";
import { applies as envKeysApplies, checkEnvKeys } from "../checks/env-keys.ts";
import { applies as estateCardFirstApplies, checkEstateCardFirst } from "../checks/estate-card-first.ts";
import { applies as recordWriteApplies, checkRecordWrite } from "../checks/record-write.ts";
import { applies as seatPrintApplies, checkSeatPrint } from "../checks/seat-print.ts";
import { applies as serviceOutlivesApplies, checkServiceOutlives } from "../checks/service-outlives.ts";
import { applies as alterMigrationApplies, checkAlterMigration } from "../checks/alter-migration.ts";
import { applies as heavyRunApplies, checkHeavyRun } from "../checks/heavy-run.ts";
import { checkHelperCost } from "../checks/helper-cost.ts";

type Check = {
  /** The check file, and the check inside it: `split-plan` › `close`. A file with one check names it twice. */
  name: SpanName;
  run: (payload: Payload) => Verdict;
  /** What this check could possibly have an opinion about, decided from the path or command alone. */
  applies: (path: string, command: string) => boolean;
  /** Which fields it needs. A check reading neither has nothing to read; `any` is for a check that judges the call whatever it is. */
  needs: Array<"command" | "file_path" | "any">;
};

const PROSE_SUFFIXES = [".md", ".html"];

// Cheapest first: a path check before a file read, a file read before a workspace walk.
//
// `applies` NO LONGER SAVES AN IMPORT, and it is kept anyway. In Python it decided whether to pay
// ~8 ms loading a module; here every check is imported once when the process starts. What it still
// saves is the check's own work, which is the same saving by a shorter route.
const CHECKS: Check[] = [
  { name: { group: "saasplane-env", action: "saasplane-env" }, run: checkSaasplaneEnv, needs: ["command", "file_path"], applies: () => true },
  // The token levers (RULE.DEVEX.AGENT.111): refusals, so they run before the checks that only advise. A call
  // from the main window pays one test of `agent_id`; a `Read` pays one `stat`.
  { name: { group: "child-size", action: "child-size" }, run: checkChildSize, needs: ["any"], applies: () => true },
  { name: { group: "read-size", action: "read-size" }, run: checkReadSize, needs: ["file_path"], applies: (path) => Boolean(path) },
  // ONE OWNER PER FILE, BY FORCE: a file the `workstream` commands own, a generated block, an arc's
  // stamp. Its fast path is one pattern over the path or the command.
  { name: { group: "workstream-owner", action: "workstream-owner" }, run: checkOwner, needs: ["command", "file_path"],
    applies: (path, command) => ownerApplies(path, command) },
  // A card is its record rendered: a page in a workstream kept as data is read only where it is HTML.
  { name: { group: "questions", action: "hand-made" }, run: checkQuestions, needs: ["file_path"], applies: (path) => questionsApply(path) },
  // A refusal, so it runs before the checks that only advise. Its fast path is one pattern over the
  // path or the command, so a call that names no `src`, no `tests` and no test runner pays that and stops.
  // A write that names one lists the start files; a whole suite reads the open workstreams' go plans.
  { name: { group: "test-run", action: "test-run" }, run: checkTestRun, needs: ["command", "file_path"],
    applies: (path, command) => testRunApplies(path, command) },
  // A `note`, never a `deny`, so its cost is one regular expression over the command — cheaper than
  // any refusal above it, and it still runs this early because a Bash call pays no other check here.
  // A cloud command is asked on, wherever its flag sits; a permission pattern matches a prefix and cannot.
  { name: { group: "cloud-flag", action: "cloud-flag" }, run: checkCloudFlag, needs: ["command"],
    applies: (path, command) => cloudFlagApplies(path, command) },
  { name: { group: "long-run", action: "long-run" }, run: checkLongRun, needs: ["command"],
    applies: (path, command) => longRunApplies(path, command) },
  // Three refusals whose whole cost is a regular expression or two over the command, and no file read.
  { name: { group: "plugin-sync", action: "plugin-sync" }, run: checkPluginSync, needs: ["command"], applies: () => true },
  { name: { group: "where-it-runs", action: "workspace-cwd" }, run: checkWorkspaceCwd, needs: ["command"], applies: (path, command) => whereItRunsApplies(path, command) },
  { name: { group: "where-it-runs", action: "repo-sync" }, run: checkRepoSync, needs: ["command"], applies: (_path, command) => /\bagent-sync\b/.test(command) },
  { name: { group: "browser-profile", action: "browser-profile" }, run: checkBrowserProfile, needs: ["command"], applies: () => true },
  { name: { group: "proof-run", action: "proof-run" }, run: checkProofRun, needs: ["command"], applies: () => true },
  // The round-1 refusals on a command, each by a substring or one regular expression over it before any read, and each
  // naming the form that works. A call that names none of their words pays those tests and stops.
  { name: { group: "process-list", action: "process-list" }, run: checkProcessList, needs: ["command"],
    applies: (path, command) => processListApplies(path, command) },
  { name: { group: "service-outlives", action: "service-outlives" }, run: checkServiceOutlives, needs: ["command"],
    applies: (path, command) => serviceOutlivesApplies(path, command) },
  { name: { group: "alter-migration", action: "alter-migration" }, run: checkAlterMigration, needs: ["file_path"], applies: (path) => alterMigrationApplies(path) },
  // One regular expression over the command, then one read of the machine's processes for a command that is a heavy run.
  { name: { group: "heavy-run", action: "heavy-run" }, run: (payload) => checkHeavyRun(payload), needs: ["command"],
    applies: (path, command) => heavyRunApplies(path, command) },
  { name: { group: "worktree-add", action: "worktree-add" }, run: checkWorktreeAdd, needs: ["command"],
    applies: (path, command) => worktreeAddApplies(path, command) },
  { name: { group: "seat-print", action: "seat-print" }, run: checkSeatPrint, needs: ["command"],
    applies: (_path, command) => seatPrintApplies(command) },
  { name: { group: "commit-by-path", action: "commit-by-path" }, run: checkCommitByPath, needs: ["command"],
    applies: (path, command) => commitByPathApplies(path, command) },
  { name: { group: "signature", action: "signature" }, run: checkSignature, needs: ["command"],
    applies: (path, command) => signatureApplies(path, command) },
  { name: { group: "shell-refusals", action: "shell-refusals" }, run: checkShellRefusals, needs: ["command", "file_path"],
    applies: (path, command) => shellRefusalsApplies(path, command) },
  { name: { group: "helper-template", action: "helper-template" }, run: checkHelperTemplate, needs: ["file_path"],
    applies: (path) => helperTemplateApplies(path) },
  { name: { group: "commit-staged", action: "commit-staged" }, run: checkCommitStaged, needs: ["command"],
    applies: (path, command) => commitStagedApplies(path, command) },
  { name: { group: "publish-lockstep", action: "publish-lockstep" }, run: checkPublishLockstep, needs: ["command"],
    applies: (path, command) => publishLockstepApplies(path, command) },
  { name: { group: "workstream-open", action: "workstream-open" }, run: checkWorkstreamOpen, needs: ["command"],
    applies: (path, command) => workstreamOpenApplies(path, command) },
  // A refusal with the plain form: a call the floor would send for approval only by its shape is told
  // the plain form. Its fast path is one regular expression over the command; past it, one settings read.
  { name: { group: "command-shape", action: "command-shape" }, run: checkCommandShape, needs: ["command"],
    applies: (path, command) => commandShapeApplies(path, command) },
  // It reads the transcript, so its fast path is two words a move to DECIDED or LANDED always carries.
  { name: { group: "arc-status", action: "arc-status" }, run: checkArcStatus, needs: ["command"],
    applies: (_path, command) => command.includes("workstream") && (command.includes("DECIDED") || command.includes("LANDED")) },
  // A refusal, so it runs before the advice below: a page a shell writes gets none of the page checks.
  { name: { group: "shell-page", action: "shell-page" }, run: checkShellPage, needs: ["command"],
    applies: (path, command) => shellPageApplies(path, command) },
  { name: { group: "doc-check", action: "doc-check" }, run: checkDoc, needs: ["command", "file_path"],
    applies: (path, command) => PROSE_SUFFIXES.some((s) => path.endsWith(s) || command.includes(s)) },
  // Round-1 writes: a closed workstream, a cache or a card-less estate edit is refused; a memory write is told once. Each
  // tests the path first, so an ordinary edit pays one comparison.
  { name: { group: "kept-paths", action: "kept-paths" }, run: checkKeptPaths, needs: ["file_path"],
    applies: (path, command) => keptPathsApplies(path, command) },
  { name: { group: "estate-card-first", action: "estate-card-first" }, run: checkEstateCardFirst, needs: ["file_path"],
    applies: (path) => estateCardFirstApplies(path) },
  // A dataset record's JSON has one writer, the commands: a hand edit is refused and the refusal names `spnutils data record …`.
  { name: { group: "record-write", action: "record-write" }, run: checkRecordWrite, needs: ["file_path"],
    applies: (path) => recordWriteApplies(path) },
  { name: { group: "memory-lesson", action: "memory-lesson" }, run: checkMemoryLesson, needs: ["file_path"],
    applies: (path, command) => memoryLessonApplies(path, command) },
  // The writes a page or a plugin file is judged for, each by a test of the path first. The two that read
  // a file after the path, the transcript and the drawings, come last.
  { name: { group: "restates-first", action: "restates-first" }, run: checkRestatesFirst, needs: ["file_path"], applies: () => true },
  { name: { group: "no-history", action: "no-history" }, run: checkNoHistory, needs: ["file_path"], applies: (path) => noHistoryApplies(path) },
  { name: { group: "guide-commands", action: "guide-commands" }, run: checkGuideCommands, needs: ["file_path"], applies: (path) => guideCommandsApply(path) },
  { name: { group: "page-template", action: "page-template" }, run: checkPageTemplate, needs: ["file_path"], applies: (path) => pageTemplateApplies(path) },
  // The standard of a kind of file, told once for a window, and three checks a machine can answer; a note, never a refusal. Its fast
  // path is the kind lookup over the path, which a path no kind names fails at once.
  { name: { group: "file-kind", action: "file-kind" }, run: checkFileKind, needs: ["file_path"], applies: (path) => fileKindApplies(path) },
  { name: { group: "page-title", action: "page-title" }, run: checkPageTitle, needs: ["file_path"], applies: (path) => pageTitleApplies(path) },
  { name: { group: "sql-sample", action: "sql-sample" }, run: checkSqlSample, needs: ["file_path"], applies: (path) => sqlSampleApplies(path) },
  { name: { group: "dataset-cap", action: "dataset-cap" }, run: checkDatasetCap, needs: ["file_path"], applies: (path) => datasetCapApplies(path) },
  { name: { group: "report-asked", action: "report-asked" }, run: checkReportAsked, needs: ["file_path"], applies: () => true },
  { name: { group: "figure-spacing", action: "figure-spacing" }, run: checkFigureSpacing, needs: ["file_path"],
    applies: (path) => PROSE_SUFFIXES.some((s) => path.endsWith(s)) },
  // Its workspace sweep is the point: an answered card must be caught on ANY write. What it cannot
  // matter to is a call that writes nothing at all. Both gates carry their own fast path as well.
  { name: { group: "split-plan", action: "documents-first" }, run: gateDocumentsFirst, needs: ["command", "file_path"],
    applies: (path, command) => Boolean(path || command) },
  { name: { group: "split-plan", action: "close" }, run: gateClose, needs: ["command"],
    applies: (path, command) => Boolean(path || command) },
  { name: { group: "confirmed", action: "confirmed" }, run: checkConfirmed, needs: ["file_path", "command"], applies: () => true },
  // BEFORE the workspace walks below it, because a release is the one call in this list that cannot
  // be taken back. Its fast path is a regular expression over the command, so every edit pays that
  // and stops.
  { name: { group: "release-go", action: "release-go" }, run: checkReleaseGo, needs: ["command"],
    applies: (path, command) => releaseApplies(path, command) },
  // Two refusals that ask git, so each fast path is one regular expression over the command: every
  // call that is not a `git commit` or a `git push` pays that and stops.
  { name: { group: "permanent-branch", action: "permanent-branch" }, run: checkPermanentBranch, needs: ["command"],
    applies: (path, command) => permanentBranchApplies(path, command) },
  { name: { group: "push-tiers", action: "push-tiers" }, run: checkPushTiers, needs: ["command"],
    applies: (path, command) => pushTiersApplies(path, command) },
  // A pass is whole: source that changes with no docs seat or no test beside it is told once for each head.
  { name: { group: "pass-whole", action: "pass-whole" }, run: checkPassWhole, needs: ["command"],
    applies: (path, command) => passWholeApplies(path, command) },
  // An act that leaves the machine is run in the form its runbook step writes (RULE.DEVEX.WORKSPACE.776); after the refusals above,
  // so a push they refuse is told their reason first. Its fast path is one regular expression; past it, the runbook pages are read.
  { name: { group: "runbook-form", action: "runbook-form" }, run: checkRunbookForm, needs: ["command"],
    applies: (path, command) => runbookFormApplies(path, command) },
  // Nothing that names a local build leaves the machine (RULE.DEVEX.FUNCTION.143): one regular expression, then `git grep` over HEAD's manifests.
  { name: { group: "local-pin", action: "local-pin" }, run: checkLocalPin, needs: ["command"],
    applies: (path, command) => localPinApplies(path, command) },
  // A required key an app's env file gains is provisioned in the same change (RULE.DEVEX.UTILS.548): one regular expression, then the staged diff.
  { name: { group: "env-keys", action: "env-keys" }, run: (payload) => checkEnvKeys(payload), needs: ["command"],
    applies: (path, command) => envKeysApplies(path, command) },
  // It reads the fragment it was handed and opens no file, so its whole cost is the path test above
  // it and a pass over the text being written.
  { name: { group: "comment-check", action: "comment-check" }, run: checkComments, needs: ["file_path"], applies: (path) => commentsApply(path) },
  // IT READS A DOCS TREE, so it is asked after the checks that read only what they were handed. Its fast path is a substring of the
  // path, so an edit outside any `src/` pays that and stops; an edit inside one reads a single face.
  { name: { group: "mirror", action: "mirror" }, run: checkMirror, needs: ["file_path"], applies: (path) => mirrorApplies(path) },
  // THE VERIFY STEP RUNS LAST: it reads the files a commit carries in a process of its own, so a commit another check refuses never pays for it.
  { name: { group: "commit-verify", action: "commit-verify" }, run: checkCommitVerify, needs: ["command"],
    applies: (path, command) => commitVerifyApplies(path, command) },
];

const REGEN_HINT =
  "This file is generated — hand edits are lost on the next generator run. Edit the source instead " +
  "and regenerate: contract validators come from contract/states/** via 'spnutils apps gen validators " +
  "<package>'; package barrels via 'spnutils apps gen barrel <package>'; client SDKs regenerate from the " +
  "document 'spnutils apps openapi emit' writes. Never hand-edit generated output.";

/**
 * Why this path may not be hand-edited, or null.
 *
 * Folded in from `deny-generated-edits.sh` so the dispatcher carries every check rather than most of
 * them. A GUARD LEFT OUT OF A DISPATCHER IS A GUARD REMOVED, and this one refuses edits to files a
 * generator owns — the failure it prevents is silent, because a hand edit survives until the next
 * generation and then vanishes.
 */
export function generatedRefusal(path: string): string | null {
  if (!path) return null;
  if (path.includes("/src/contract/validators/") && path.endsWith(".ts"))
    return `Denied: ${path} is a generated Zod validator (spnutils apps gen validators). ${REGEN_HINT}`;
  if (path.includes("/dist/generated/"))
    return `Denied: ${path} is generated build output. ${REGEN_HINT}`;
  // THE ROUTE LOCK IS WRITTEN FROM THE ROUTERS, like a barrel from its exports. A hand edit here is
  // the one that matters most: the lock exists so a deleted route cannot delete its own obligation,
  // and typing a row by hand is exactly how somebody makes a missing screen look accounted for.
  if (path.endsWith("/tests/.routes.lock.json"))
    return `Denied: ${path} is the generated route lock, written from the routers. ` +
      `Regenerate it and read the diff — every removed line is a screen that stopped existing. ${REGEN_HINT}`;
  try {
    const head = readFileSync(path, "utf8").split("\n", 3).join("\n");
    if (head.includes("Generated by spnutils"))
      return `Denied: ${path} declares 'Generated by spnutils' in its header. ${REGEN_HINT}`;
  } catch { /* an unreadable file is not a generated one */ }
  return null;
}

// The two lines that open and close the block `spnutils` writes. Their source is `MANAGED_BLOCK` in
// `spn-support-ts`, `apps/utility-ts/src/app/support/workspace/managed-keys.ts`. A plugin imports
// nothing from `spnutils`, so a change there is made here too.
const AGENT_BLOCK_BEGIN = "<!-- spnutils:agent:begin -->";
const AGENT_BLOCK_END = "<!-- spnutils:agent:end -->";

/**
 * Where the block `spnutils` writes sits in a text, from the start of its begin marker to the end of
 * its end marker, or null where the text holds none. A marker counts only as a whole line, so a file
 * that quotes one inside a line holds no block.
 */
function agentBlock(text: string): { from: number; to: number } | null {
  let offset = 0;
  let from = -1;
  for (const line of text.split("\n")) {
    const whole = line.replace(/\s+$/, "");
    if (from < 0 && whole === AGENT_BLOCK_BEGIN) from = offset;
    else if (from >= 0 && whole === AGENT_BLOCK_END) return { from, to: offset + line.length };
    offset += line.length + 1;
  }
  return null;
}

/**
 * Why this `Edit` or `Write` may not be made, or null. The text between the `spnutils:agent` markers
 * is written by a command, so a hand edit there is lost at the next sync. An `Edit` is refused where
 * the text it replaces reaches into the block, and a `Write` where it leaves the block different
 * from the one on disk. A Bash command is not judged: the command that writes the block is one.
 */
export function agentBlockRefusal(payload: Payload): string | null {
  const supplied = payload.tool_input ?? {};
  if (!supplied.file_path || (supplied.content === undefined && !supplied.old_string)) return null;
  const path = resolve(payload.cwd ?? process.cwd(), supplied.file_path);
  let current: string;
  try { current = readFileSync(path, "utf8"); } catch { return null; }   // a file not on disk holds no block
  const block = agentBlock(current);
  if (!block) return null;

  let touched = false;
  if (supplied.content !== undefined) {
    const written = agentBlock(supplied.content);
    touched = !written || supplied.content.slice(written.from, written.to) !== current.slice(block.from, block.to);
  } else {
    const replaced = supplied.old_string!;
    for (let at = current.indexOf(replaced); at >= 0 && !touched; at = current.indexOf(replaced, at + 1)) {
      touched = at < block.to && at + replaced.length > block.from;
      if (!supplied.replace_all) break;
    }
  }
  if (!touched) return null;
  return `Denied: ${path} holds a block that \`spnutils\` writes, between \`${AGENT_BLOCK_BEGIN}\` and ` +
    `\`${AGENT_BLOCK_END}\`, and this ${supplied.content !== undefined ? "write" : "edit"} changes it. A hand ` +
    `edit there is lost at the next sync. Run \`spnutils workspace agent-sync\` for the workspace's files, or ` +
    `\`spnutils repo agent-sync\` for a repository's, and change what the block is written from. The text ` +
    `below the end marker is yours to edit.`;
}

/**
 * Every path this tool call would write — the `file_path` form, and the shell write routes.
 *
 * The routes are parsed by `doc-check`'s `bashWrites`, which is the one place that knows them, so a
 * newly learned route serves this guard too.
 */
function writtenPaths(payload: Payload): string[] {
  const supplied = payload.tool_input ?? {};
  if (supplied.file_path) return [supplied.file_path];
  if (!supplied.command) return [];
  try { return bashWrites(supplied.command).map(([path]) => path); } catch { return []; }
}

// A folder made, or a folder moved into a state, is a write that opens a workstream, but `bashWrites`
// reads redirects, `tee`, `sed -i` and copies, and a `mkdir` is none of them.
// The tools whose `file_path` names a file they change.
const FILE_WRITERS = new Set(["Edit", "Write", "MultiEdit", "NotebookEdit"]);

const MKDIR = /(?:^|[;&|\n])\s*mkdir\s+((?:-\S+\s+)*)([^;&|\n]+)/g;

/** The folders a command makes. */
function madeFolders(command: string): string[] {
  const out: string[] = [];
  for (const found of command.matchAll(MKDIR))
    for (const word of found[2].trim().split(/\s+/)) if (!word.startsWith("-")) out.push(word.replace(/^['"]|['"]$/g, ""));
  return out;
}

/** Where a move lands: the destination, or the destination holding the source's name where it is a folder. */
function landings(command: string, cwd: string): string[] {
  const out: string[] = [];
  for (const [source, destination] of moves(command)) {
    out.push(destination);
    try { if (statSync(resolve(cwd, destination)).isDirectory()) out.push(`${destination.replace(/\/+$/, "")}/${basename(source)}`); } catch { /* not there yet */ }
  }
  return out;
}

/**
 * EVERY PATH A CALL PUTS A WRITE INSIDE, for the one question of which workstream a window works on:
 * the paths a call writes, the folders it makes and the places a move lands. Never text inside a write.
 */
export function bindingPaths(payload: Payload): string[] {
  const supplied = payload.tool_input ?? {};
  const cwd = payload.cwd ?? process.cwd();
  // A `Read` carries a `file_path` too, and reading a file binds nothing.
  const writes = !payload.tool_name || FILE_WRITERS.has(payload.tool_name) || payload.tool_name === "Bash";
  const paths = writes ? writtenPaths(payload) : [];
  if (writes && supplied.command) {
    try { paths.push(...madeFolders(supplied.command), ...landings(supplied.command, cwd)); } catch { /* the binding is best effort */ }
    // A `workstream` command writes an arc's data through the library, never through a path the call names.
    try { const root = eventWorkspace(cwd); if (root) paths.push(...commandWrites(root, cwd, supplied.command)); } catch { /* best effort */ }
  }
  const notebook = (supplied as { notebook_path?: string }).notebook_path;
  if (notebook && writes) paths.push(notebook);
  return paths;
}

/**
 * Whether this window has already heard this doc-standard finding about this file
 * (RULE.DEVEX.AGENT.092). The same finding about one file is said once; a changed finding is said again.
 * A call that names no file, or a window with no session id, is never silenced.
 */
function docFindingHeard(payload: Payload, path: string, finding: string, source = "doc-check"): boolean {
  if (!path || !payload.session_id) return false;
  try {
    const cwd = payload.cwd ?? process.cwd();
    const root = eventWorkspace(cwd);
    if (!root) return false;
    return alreadyTold(root, payload.session_id, `${source}|${fromWorkspace(root, resolve(cwd, path))}`, finding);
  } catch { return false; }
}

/**
 * THE ORDER-ENTRIES CHECK: a launch of an order is read through the order's row to the row's entries in the arc's sheet.
 * It is refused where the row names an entry the sheet does not hold, and where a CODE row of an arc that keeps a sheet names
 * none. An arc with no sheet, an order with no `row:`, and an order that cannot be read are not judged.
 */
export function checkOrderEntries(payload: Payload): Verdict {
  const input = (payload.tool_input ?? {}) as { prompt?: string };
  const cwd = payload.cwd ?? process.cwd();
  for (const named of (input.prompt ?? "").matchAll(new RegExp(`[^\\s'"\`()]*notes\\/(?:${ARC_PART})\\/orders\\/[^\\s'"\`()]+\\.md`, "g"))) {
    try {
      const path = resolve(cwd, named[0]);
      const placed = new RegExp(`^(.*)\\/notes\\/(${ARC_PART})\\/orders\\/([^/]+)$`).exec(path.split("\\").join("/"));
      if (!placed || path.endsWith(".report.md")) continue;
      const [, ws, arc, file] = placed;
      const front = /^---\n([\s\S]*?)\n---/.exec(readFileSync(path, "utf8"))?.[1] ?? "";
      const rowId = /^row:\s*"?([^"\s]+)"?/m.exec(front)?.[1];
      if (!rowId) continue;
      const sheet = readSheet(ws, arc);
      const row = readArc(ws, arc)?.rows.find((one) => one.id === rowId);
      if (!sheet || !row) continue;
      const held = new Set((Array.isArray(sheet.entries) ? sheet.entries : []).map((one) => one.id));
      const missing = (row.entries ?? []).filter((id) => !held.has(id));
      if (missing.length)
        return { deny: `order ${file} carries row ${rowId}, and row ${rowId} names ${missing.join(", ")}, which arcs/${arc}/sheet.json does not hold.\n`
          + `Add ${missing.join(", ")} with \`workstream sheet write\`, or take ${missing.length === 1 ? "it" : "them"} off the row, then launch again.` };
      if (row.work === "CODE" && !(row.entries ?? []).length)
        return { deny: `order ${file} carries row ${rowId}, a CODE row of an arc that keeps a sheet, and row ${rowId} names no entry.\n`
          + `Name them with \`workstream row edit ${arc} ${rowId} --entries E1,E2\`, then launch again.` };
    } catch { /* an order that cannot be read is not judged */ }
  }
  return null;
}

/**
 * THE LAUNCH CHECK: a helper starts only from a part of the go's plan. An order whose front matter names no `go:` or
 * `part:` is read through its `entries:` line to the part of the covering plan that holds them (allowed with a note, the part marked
 * running), and is refused only where no part holds them (an arc no go covers yet is let through); so is a part the plan does not hold, a held part, and a part whose
 * entries changed since the plan was written. A ready part that passes is marked running in the plan. A workstream with no
 * plan, and an order that cannot be read, are not judged.
 */
export function checkLaunch(payload: Payload): Verdict {
  const input = (payload.tool_input ?? {}) as { prompt?: string };
  const cwd = payload.cwd ?? process.cwd();
  const notes: string[] = [];
  for (const named of (input.prompt ?? "").matchAll(new RegExp(`[^\\s'"\`()]*notes\\/(?:${ARC_PART})\\/orders\\/[^\\s'"\`()]+\\.md`, "g"))) {
    try {
      const path = resolve(cwd, named[0]);
      const placed = new RegExp(`^(.*)\\/notes\\/(${ARC_PART})\\/orders\\/([^/]+)$`).exec(path.split("\\").join("/"));
      if (!placed || path.endsWith(".report.md")) continue;
      const [, ws, orderArc, file] = placed;
      const plans = arcIdsOf(ws).map((arc) => readGo(ws, arc)).filter((plan) => plan !== null);
      // AN ORDER OF AN ARC NO GO COVERS YET (A SHEET OR A PREVIEW ORDER) IS NOT HELD TO A PART, though another arc keeps a go.json.
      const covering = plans.filter((plan) => plan.lead === orderArc || plan.scope.includes(orderArc));
      if (!covering.length) continue;
      const number = /^\d+/.exec(basename(ws))?.[0] ?? basename(ws);
      const front = /^---\n([\s\S]*?)\n---/.exec(readFileSync(path, "utf8"))?.[1] ?? "";
      let lead = /^go:\s*"?([^"\s]+)"?/m.exec(front)?.[1];
      let id = /^part:\s*"?([^"\s]+)"?/m.exec(front)?.[1];
      const shown = `\`workstream go show ${number}/${covering[0].lead}\``;
      let note = "";
      if (!lead && !id) {
        // AN ORDER THAT NAMES NO PART is read through its `entries:` line to the part of the covering plan that holds them.
        const refs = (/^entries:\s*\[([^\]]*)\]/m.exec(front)?.[1] ?? "").split(",").map((ref) => ref.trim().replace(/^["']|["']$/g, "")).filter(Boolean);
        const holder = refs.length
          ? covering.flatMap((one) => one.parts.filter((part) => refs.every((ref) => part.entries.includes(ref))).map((part) => ({ one, part })))[0]
          : undefined;
        if (!holder) {
          if (!refs.length)
            return { deny: `Refused: orders/${file} belongs to ${orderArc}, and ${number}'s go for ${orderArc} (lead ${covering[0].lead}) has a plan.\n`
              + `A helper is briefed from a part: run ${shown} and launch the part's own brief.` };
          return { deny: `Refused: orders/${file} carries entries no part of ${number}'s go holds (${refs.join(", ")}): the plan has no part for this pass.\n`
            + `Derive it again with workstream go write ${number}/${covering[0].lead} --scope ${covering[0].scope.join(",")}, then launch the part's brief.` };
        }
        lead = holder.one.lead; id = holder.part.id;
        note = `Launched from part ${id} of ${lead} (the order named none).`;
      }
      if (!lead || !id)
        return { deny: `Refused: orders/${file} belongs to ${orderArc}, and ${number}'s go for ${orderArc} (lead ${covering[0].lead}) has a plan.\n`
          + `A helper is briefed from a part: run ${shown} and launch the part's own brief.` };
      const plan = plans.find((one) => one.lead === lead);
      const part = plan?.parts.find((one) => one.id === id);
      if (!plan || !part)
        return { deny: `Refused: orders/${file} names part ${id} of ${lead}, and ${number}'s go holds no part ${id}.\n`
          + `Run ${shown} and launch a part's own brief.` };
      const scope: ScopeSheet[] = plan.scope.flatMap((arc) => { const sheet = readSheet(ws, arc); return sheet ? [{ arc, sheet }] : []; });
      const moved = changedEntries(part, scope);
      if (part.state === "held" || moved.length)
        return { deny: `Refused: part ${id} is held${moved.length ? `: entries ${moved.join(" and ")} changed after ${number}'s plan was written` : ""}.\n`
          + `Derive the plan again with \`workstream go write ${number}/${lead} --scope ${plan.scope.join(",")}\`, then launch the part's new brief.` };
      if (note) notes.push(note);
      if (part.state !== "ready") continue;
      const next = { ...plan, parts: plan.parts.map((one) => (one.id === id ? { ...one, state: "running" as const } : one)) };
      writeWhole(goFileOf(ws, lead), `${JSON.stringify(next, null, 2)}\n`);
      logEvent(ws, lead, "go", null, `${id} launched`);
    } catch { /* an order that cannot be read is not judged */ }
  }
  return notes.length ? { note: notes.join("\n") } : null;
}

/**
 * A step that asks for a picture: shot, screenshot, "take a picture", `page.screenshot`, or a `.png` the
 * step takes, captures, renders or saves. A `.png` named alone is a file the step uses, such as an
 * image imported as media, and asks for no picture.
 */
const PICTURE =
  /\bscreen-?shots?\b|\bshots?\b|take a picture|page\.screenshot|\b(?:take|capture|grab|snap|render|save|write)\b[^\n]{0,80}?\.png\b/i;
/** A line that says no picture is taken, or a section that forbids one, asks for none. */
const NO_PICTURE = /\b(never|no|not|don't|without|nothing)\b/i;
/** The developer's ask, cited: the words, or a quoted ask with a time. */
const CITED_ASK = /the developer asked to see|["“][^"”\n]+["”][^\n]*\b\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}/i;

/** Whether a path is an order's brief: `notes/<arc>/orders/*.md`, and not its `.report.md`. */
export function isOrderBrief(path: string): boolean {
  return new RegExp(`\\/notes\\/(?:${ARC_PART})\\/orders\\/[^/]+\\.md$`).test(path) && !path.endsWith(".report.md");
}

/**
 * THE ORDER-PICTURE CHECK: an order checks a page by its computed values, with `spn-devex browser probe`.
 * A step asking for a screenshot is refused unless the order cites the developer's ask to see a look.
 * Returns null where the write is fine.
 */
export function checkOrderPicture(payload: Payload): Verdict {
  const input = (payload.tool_input ?? {}) as { file_path?: string; content?: string; new_string?: string };
  const path = input.file_path ?? "";
  if (!isOrderBrief(path)) return null;
  const written = input.content ?? input.new_string ?? "";
  let whole = written;
  if (input.content === undefined) {
    // An edit's fragment may sit beside a citation the file already holds.
    try { whole = `${readFileSync(resolve(payload.cwd ?? process.cwd(), path), "utf8")}\n${written}`; } catch { /* a new file */ }
  }
  if (CITED_ASK.test(whole)) return null;
  let forbidden = false;
  for (const line of written.split("\n")) {
    if (/^#{1,6}\s/.test(line)) forbidden = /\b(do not|never|no)\b/i.test(line);
    if (!forbidden && PICTURE.test(line) && !NO_PICTURE.test(line)) {
      return { deny: `A step of ${basename(path)} asks for a screenshot ("${line.trim().slice(0, 60)}"). An order checks a page by its computed values: use \`spn-devex browser probe <url> --select <css> --props …\`. A picture is taken only where the developer asked to see a look, and the order cites it with a line containing "the developer asked to see" (RULE.DEVEX.WORKSPACE.277).` };
    }
  }
  return null;
}

/**
 * The verdict a refusal gives. A refusal is a send-back, and a send-back is the check's `DENY` row: a check run through
 * `span` has written its own, and `unspanned` names one that was not, so it gets a row of its own.
 */
function refusedBy(check: string, verdict: Verdict, unspanned = false): Verdict {
  if (unspanned && verdict?.deny) record({ group: check, action: check }, 0, null, "deny", Buffer.byteLength(verdict.deny));
  return verdict;
}

/** The most a work note says, in bytes: it is read once for each kind of work, so it stays short. */
export const NOTE_BYTES = 1500;
/** A write that can open a row: a path in a workstream's notes or under a layer folder of a repository. Past it the map is not read. */
const LAYER_PATH = /\/(?:notes|src|contract|migrations|entry|app|ui|config)\//;
const GIT_WORK = /(?:^|[\s;&|(])(?:git(?:\s+-C\s+\S+)?\s+commit|gh\s+pr\s+create|spnutils\s+repo\s+pr\s+open)\b/;

/** A page of a workstream of records is written by command, so the command is what opens its row: the words name which. */
const PAGE_COMMAND = /\bspn-devex\s+workstream\s+(overview|page)\s+(write|add)\b/;

/** What a call opens in the map: a skill opening, a file written (with the layers a preview names), a page written by command, or a commit or pull request. */
export function triggersOf(payload: Payload): Trigger[] {
  const supplied = (payload.tool_input ?? {}) as { skill?: unknown; file_path?: string; command?: string; content?: string; new_string?: string };
  if (payload.tool_name === "Skill") return typeof supplied.skill === "string" ? [{ skill: supplied.skill }] : [];
  if (supplied.command) {
    const page = PAGE_COMMAND.exec(supplied.command);
    const written: Trigger[] = page ? [{ command: `spn-devex workstream ${page[1]} ${page[2]}` }] : [];
    return GIT_WORK.test(supplied.command) ? [...written, { command: /gh\s+pr\s+create|spnutils\s+repo\s+pr\s+open/.test(supplied.command) ? "spnutils repo pr open" : "git commit" }] : written;
  }
  const path = supplied.file_path ? resolve(payload.cwd ?? process.cwd(), supplied.file_path) : "";
  if (!path || !LAYER_PATH.test(path)) return [];
  const triggers: Trigger[] = [{ write: path }];
  const text = `${supplied.content ?? ""}\n${supplied.new_string ?? ""}`;
  for (const layer of new Set([...text.matchAll(/\bdata-layer="([a-z][a-z-]*)"/g)].map((found) => found[1]))) triggers.push({ layer });
  return triggers;
}

/**
 * The work note: the map's row for what this call starts, once for each kind of work in a window and again when the layers a preview
 * draws change. It names what to read (each reference resolved to a path, a row that resolves to nothing dropped), where to search,
 * and what past corrections taught. IT NEVER DENIES, and a call it has nothing to say about gets null.
 */
export function workNote(payload: Payload, budget: number = NOTE_BYTES): string | null {
  const triggers = triggersOf(payload);
  if (!triggers.length) return null;
  const rows = mapRows();
  const opened: MapRow[] = [];
  for (const trigger of triggers) for (const row of rowsFor(rows, trigger)) if (!opened.includes(row)) opened.push(row);
  if (!opened.length) return null;
  const cwd = payload.cwd ?? process.cwd();
  const root = eventWorkspace(cwd);
  const layers = triggers.map((trigger) => trigger.layer).filter(Boolean).sort().join(",");
  const fresh = opened.filter((row) => !(root && payload.session_id && alreadyTold(root, payload.session_id, `work|${row.work}`, row.work === "preview" ? layers : "")));
  if (!fresh.length) return null;
  const lines = [`Work: ${fresh.map((row) => row.work).join(", ")}. Read before the next edit; this is said once for each kind of work in a window.`];
  for (const row of fresh) {
    for (const ref of resolvedRow(row, { checkout: root }).found.slice(0, 4)) lines.push(`  read ${ref.file}`);
    if (row.lookIn) lines.push(`  look in (${row.work}): ${row.lookIn.slice(0, 140)}`);
    if (row.learned) lines.push(`  learned (${row.work}): ${row.learned.slice(0, 140)}`);
  }
  const subject = fresh.find((row) => row.work !== "preview") ?? fresh[0];
  const tail = [`Search first: spn-devex precedent find "<the nouns you use>" --work ${subject.work}${/^server-/.test(subject.work) ? " --code" : ""}`];
  // The note stays under its budget: the middle lines go first, from the end; the first line and the tail stay.
  while (Buffer.byteLength([...lines, ...tail].join("\n")) > budget && lines.length > 1) lines.pop();
  lines.push(...tail);
  return lines.join("\n");
}

export function dispatch(payload: Payload): Verdict {
  // A SKILL CALL RUNS NO CHECK, so it writes no CHECK row (a CHECK row is one hook check's run): it only carries the skill onto the
  // window's later rows, and its arguments are written nowhere.
  if (payload.tool_name === "Skill") {
    carry();
    // THE SURFACE REVIEW SKILL IS A REVIEW OF A PAGE AGAINST ITS TEMPLATE, and goes on the ledger so the window may call a page ready (RULE.DEVEX.AGENT.239).
    try {
      const root = eventWorkspace(payload.cwd ?? process.cwd());
      if (root && payload.session_id && (payload.tool_input as { skill?: unknown } | undefined)?.skill === "spn-surface:review") noteTemplateReview(root, payload.session_id, "spn-surface:review");
    } catch { /* a ledger that cannot be written is a window that is nudged less */ }
    try { const note = workNote(payload); return note ? { note } : null; } catch { return null; }
  }
  // A LAUNCH OF A HELPER AGENT has no path or command, so nothing below has anything to read in it.
  if (payload.tool_name === "Agent" || payload.tool_name === "Task") {
    // A launch of the change reviewer covers the commits so far: the next patch begins empty (RULE.DEVEX.AGENT.206).
    try {
      const root = eventWorkspace(payload.cwd ?? process.cwd());
      if (root && payload.session_id && String((payload.tool_input as { subagent_type?: unknown } | undefined)?.subagent_type ?? "").endsWith("spn-change-reviewer")) {
        noteReview(root, payload.session_id);
        loopEvent(root, payload.session_id, workName(patchOf(root, payload.session_id).work?.anchors[0]), { step: "write", event: "review", outcome: "started" });
      }
    } catch { /* a ledger that cannot be written is a window that is nudged less */ }
    let refused: Verdict = null;
    // A HELPER'S BRIEF THAT SAYS "DECIDED WITH THE DEVELOPER" CITES WHAT HOLDS IT (RULE.DEVEX.AGENT.100): a decision is looked up and never invented.
    try {
      const why = briefRefusal(String((payload.tool_input as { prompt?: unknown } | undefined)?.prompt ?? ""));
      if (why) return refusedBy("decided-anchor", { deny: `Denied: ${why}` }, true);
    } catch { /* a brief that cannot be read is let through */ }
    try { refused = span({ group: "agent-model", action: "agent-model" }, () => checkAgentModel(payload)); } catch { refused = null; }
    if (refused) return refusedBy("agent-model", refused);
    try { refused = span({ group: "launch", action: "launch" }, () => checkLaunch(payload)); } catch { refused = null; }
    if (refused) return refusedBy("launch", refused);
    // A FAN-OUT SAYS ITS COST FIRST: from the third helper of a turn, once for each turn.
    try {
      const root = eventWorkspace(payload.cwd ?? process.cwd());
      if (root && payload.session_id) {
        const turn = String(patchOf(root, payload.session_id).turnAt ?? 0);
        refused = span({ group: "helper-cost", action: "helper-cost" }, () => checkHelperCost(payload, (key) => alreadyTold(root, payload.session_id, key, turn)));
      }
    } catch { refused = null; }
    if (refused) return refusedBy("helper-cost", refused);
    try { return refusedBy("order-entries", span({ group: "order-entries", action: "order-entries" }, () => checkOrderEntries(payload))); } catch { return null; }
  }

  const supplied = payload.tool_input ?? {};

  // AN ORDER'S BRIEF is judged for the pictures it asks for.
  if (payload.tool_name && FILE_WRITERS.has(payload.tool_name)) {
    let refused: Verdict = null;
    try { refused = span({ group: "order-picture", action: "order-picture" }, () => checkOrderPicture(payload)); } catch { refused = null; }
    if (refused) return refusedBy("order-picture", refused);
    try {
      const written = (supplied as { content?: unknown; new_string?: unknown }).content ?? (supplied as { new_string?: unknown }).new_string;
      const why = isOrderBrief(String((supplied as { file_path?: unknown }).file_path ?? "")) && typeof written === "string" ? briefRefusal(written) : null;
      if (why) return refusedBy("decided-anchor", { deny: `Denied: ${why}` }, true);
    } catch { /* a brief that cannot be read is let through */ }
  }

  // A PUBLISH WRITES NO FILE HERE, so no other check has anything to read in it. It gets the one
  // reminder (RULE.DEVEX.WORKSPACE.117), and a refusal where the page it names loads its styles from
  // outside (RULE.DEVEX.WORKSPACE.215). The refusal leaves here as any other check's does.
  if (payload.tool_name === PUBLISHER) {
    try { return refusedBy("publish", span({ group: "publish", action: "publish" }, () => checkPublish(payload))); } catch { return null; }
  }

  // The generated-file guard runs first: it is the cheapest refusal there is, and it needs no
  // workspace walk to decide.
  for (const path of writtenPaths(payload)) {
    const reason = generatedRefusal(path);
    if (reason) return refusedBy("generated-file", { deny: reason }, true);
  }
  // The block `spnutils` writes is refused beside it: the same kind of text, inside a file that also
  // holds a person's own.
  let blocked: string | null = null;
  try { blocked = agentBlockRefusal(payload); } catch { blocked = null; }
  if (blocked) return refusedBy("agent-block", { deny: blocked }, true);

  // THE WINDOW'S BINDING IS WRITTEN HERE, from the paths this call writes (RULE.DEVEX.WORKSPACE.236), and
  // before the checks read it: the first write into a workstream makes it this window's. A child's call
  // carries its window's session id, so its writes bind the window that dispatched it.
  try {
    const cwd = payload.cwd ?? process.cwd();
    const root = eventWorkspace(cwd);
    if (root && payload.session_id) {
      recordWrites(root, payload.session_id, cwd, bindingPaths(payload));
      if (supplied.command) recordGoes(root, payload.session_id, cwd, supplied.command);
      if (supplied.command) bindRecordCommand(root, payload.session_id, supplied.command);
      // THE READ LEDGER AND THE WORK CONTEXT (RULE.DEVEX.AGENT.213): a path read is a cheap append to the window note, and an order file read or
      // written sets what the work is for. A commit is put on the patch ledger after it succeeds, at PostToolUse, in `events/closed.ts`.
      if (payload.tool_name === "Read" && supplied.file_path) {
        // A READ OF A FILE WHOSE FACT STILL HOLDS IS A REREAD (RULE.DEVEX.AGENT.228): counted on the loop stream, so the tokens spent reading again show.
        try {
          const held = currentFactFor(root, payload.session_id, supplied.file_path);
          if (held) loopEvent(root, payload.session_id, workName(patchOf(root, payload.session_id).work?.anchors[0]), { step: "read", event: "reread", kind: held.id, path: supplied.file_path });
        } catch { /* a count that cannot be made is a count missing */ }
        noteRead(root, payload.session_id, supplied.file_path);
      }
      // THE PROPOSAL FILE'S LAST WRITE, so a reply that shows a step of the proposal is held to the file (RULE.DEVEX.AGENT.248).
      if (writtenPaths(payload).some((one) => PROPOSAL_FILE.test(one)) || (supplied.command && PROPOSAL_COMMAND.test(supplied.command))) noteProposal(root, payload.session_id);
      // A WINDOW THAT WRITES A FILE GAINS WRITE AND PROVE FROM THAT WRITE ON (never backdated); its own debug folder is no work.
      if (supplied.file_path && FILE_WRITERS.has(payload.tool_name ?? "") && !/\/\.spndevex\/\.debug\//.test(supplied.file_path)) addSteps(root, payload.session_id, ["write", "prove"]);
      if (supplied.file_path && /\/notes\/[^/]+\/orders\/[^/]+\.md$/.test(supplied.file_path) && !/\.report\.md$/.test(supplied.file_path)) {
        try {
          const text = payload.tool_name === "Write" && typeof supplied.content === "string" ? supplied.content : readFileSync(supplied.file_path, "utf8");
          const work = workOfOrder(text, supplied.file_path);
          if (work) setWork(root, payload.session_id, work);
        } catch { /* an order that cannot be read sets no context */ }
      }
    }
  } catch { /* a binding that cannot be written is a window that hears less */ }

  const path = supplied.file_path ?? "";
  const command = supplied.command ?? "";
  const notes: string[] = [];
  let asked = "";
  for (const check of CHECKS) {
    if (!check.applies(path, command)) continue;
    if (!check.needs.some((key) => key === "any" || supplied[key])) continue;
    // Named file › check so the two `split-plan` gates are told apart — one sweeps the workspace and
    // one reads a path, and an optimisation needs to know which is costing.
    let verdict: Verdict = null;
    try { verdict = span(check.name, () => check.run(payload)); }
    catch { continue; }                             // a check that throws is skipped, never fatal
    if (!verdict) continue;
    if (verdict.deny) return refusedBy(check.name, verdict);   // the first refusal is the answer
    if (verdict.ask && !asked) asked = verdict.ask;            // the first ask is kept; a later refusal still wins
    if (verdict.note && check.run === checkDoc && docFindingHeard(payload, path, verdict.note)) continue;
    // The template advice on a page is said once for a file in a window, as a doc finding is.
    if (verdict.note && check.run === checkPageTemplate && docFindingHeard(payload, path, verdict.note, "page-template")) continue;
    if (verdict.note) notes.push(verdict.note);
  }
  // THE WORK NOTE only advises: it is added after every check has passed and never refuses.
  // THE KIND'S CARD AND THE WORK NOTE SHARE ONE CAP (RULE.DEVEX.AGENT.203): the work note takes what the card left of 1,800 bytes, never less than 600.
  const kindBytes = Buffer.byteLength(notes.filter((note) => note.startsWith("File kind")).join("\n"));
  try { const work = workNote(payload, kindBytes ? Math.max(600, 1800 - kindBytes) : NOTE_BYTES); if (work) notes.push(work); } catch { /* a note that cannot be made is a window that hears less */ }
  try { const book = runbookNote(payload); if (book) notes.push(book); } catch { /* a note that cannot be made is a window that hears less */ }
  if (asked) return { ask: asked, ...(notes.length ? { note: notes.join("\n\n") } : {}) };
  return notes.length ? { note: notes.join("\n\n") } : null;
}

const payload = readPayload();
const root = eventWorkspace(payload.cwd ?? process.cwd());
// MEASURING IS FREE; WRITING IS THE COST. `begin` touches no filesystem, so the loop above always
// times and always reports. What the window decides is whether any of it is ever written down —
// which is the only part anybody pays for.
// A Skill call writes the skill's value of SPDevExAgentSkillType alone, or null for a skill the copy does not know.
const skill = payload.tool_name === "Skill" ? skillValue((payload.tool_input as { skill?: unknown } | undefined)?.skill) : null;
begin({ script: "spn-devex", event: "PreToolUse", tool: payload.tool_name ?? null, session: payload.session_id ?? null,
        ...tagsOf(payload), ...(skill ? { skill } : {}), ...callOf(payload),
        process: { group: "events", action: "pretooluse" } },
      root ?? payload.cwd ?? process.cwd());
let verdict: Verdict = null;
try { verdict = dispatch(payload); } catch { verdict = null; }   // never take the chain down
// A BASH COMMAND THIS HOOK LETS THROUGH IS TIMED: the start file its `PostToolUse` pairs with. A
// refused call never runs, so it gets none.
if (!verdict?.deny) startCommand(payload);
end();
const launched = payload.tool_name === "Agent" || payload.tool_name === "Task";
const launchedModel = (payload.tool_input as { model?: string } | undefined)?.model?.trim() ?? "";
// A launch with no model and no order that names one takes its agent kind's model, else sonnet (`launchDefaultModel`), and runs rather than being refused.
const orderTakes = !verdict?.deny && launched ? (launchOrderModel(payload) ?? (launchedModel ? null : launchDefaultModel(payload))) : null;
// A launch with no model, or one of another family than its order's `model:` line, takes the order's model.
const taken = orderTakes && (!launchedModel || !launchedModel.toLowerCase().includes(orderTakes)) ? orderTakes : null;
if (taken) {
  // The call runs on the order's model, so it is not refused and retried; a launch that named another model is told.
  const specific: Record<string, unknown> = { hookEventName: "PreToolUse", permissionDecision: "allow",
    updatedInput: { ...payload.tool_input, model: taken } };
  const told = launchedModel ? `This launch named \`${launchedModel}\` and its order names \`model: ${taken}\`; it runs on \`${taken}\` (RULE.DEVEX.AGENT.104).` : "";
  const note = [verdict?.note, told].filter(Boolean).join("\n\n");
  if (note) specific.additionalContext = note;
  console.log(JSON.stringify({ hookSpecificOutput: specific }));
} else emit(verdict);
process.exit(0);
