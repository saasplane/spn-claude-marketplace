#!/usr/bin/env node
// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § Retirement is close-or-graduate.
// The chapter is the source of truth. A rule change is edited there first, then here, in the same change.
//
// What gets said when a workstream closes.
//
// WHY THIS EXISTS. The developer asked for it, in these words: *"we should say some cheer up message
// when workstream is done, make devs happy on small achievements."* A scope that took days ended in a
// silent `mv`, and the only thing that ever spoke at that moment was a refusal.
//
// WHY `PostToolUse`. It is the one honest moment. The close gate runs before the move and speaks only
// to refuse, so congratulating from there would be congratulating something that has not happened and
// might still fail. This fires after the folder has actually moved.
//
// WHAT IT SAYS. What landed, counted from the workstream's own split plan — the step rows of its
// arcs, and the scope tables of a page written in the older shape — not a generic well done. The
// number is the work, and a line that names it is worth reading twice.
//
// PORTED FROM `hooks/scripts/closed.py`, WHICH HAD ALMOST NEVER SPOKEN. The Python took the subject
// from the DESTINATION's basename, so `mv <subject> closed/` — the way a close is actually typed —
// landed on `closed`, a structural name, and it skipped. It spoke only when the destination spelled
// the subject out a second time. Finding F10 in this arc.
//
// The port takes the subject from the SOURCE, which is where the subject has always been, and speaks
// only when that subject resolves to a workstream with a page or a split plan — so moving a loose
// file into `closed/` is not congratulated as a finished scope.
//
// It reads `split-plan`'s parser, as the Python did, so the count here and the count the close gate
// refused on are the same reading of the same table.
//
// IT ALSO CLOSES A TIMED BASH COMMAND. `hooks.json` runs this entry on `PostToolUse` and on
// `PostToolUseFailure` for Bash, and both write the command's telemetry line (`lib/bash-timing.ts`).
// A failed call runs no check, so it writes no hook row and no whole-run line. A move that failed
// closed nothing, so nothing is said.

import { statSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import { gatesOn, reviewOwed } from "../lib/review-gates.ts";
import { eventWorkspace, isDir, readPayload, runAlone, workspaceRoot, type Payload } from "../lib/payload.ts";
import { envSetNote } from "../checks/env-keys.ts";
import { ARCS, SESSIONS, WORKSTREAM_STATES, WORKSTREAMS } from "../../../../plugin-support-lib/src/lib/docs-tree.ts";
import { HELD_STATE, closing, moves, stateOf, subjectFolders, subjectPages, workstreamPlan } from "../checks/split-plan.ts";
import { begin, callOf, end, span, tagsOf } from "../../../../plugin-support-lib/src/lib/timing.ts";
import { execFileSync } from "node:child_process";
import { finishCommand, finishFile } from "../lib/bash-timing.ts";
import { actOf, commandWordsOf, noteAct, noteCommandRun, noteCommit, noteProof, noteSurfaceRun, noteTemplateReview, killedServes, patchOf, pinServes, proofKind, projectOf, surfaceRunFileOf } from "../lib/window.ts";
import { loopEvent, workName } from "../lib/loop-log.ts";

const STRUCTURE = new Set<string>([WORKSTREAMS, SESSIONS, ARCS, ...WORKSTREAM_STATES, ""]);

/** The line a close earns, or nothing. */
export function closingMessage(payload: Payload): string | null {
  const command = payload.tool_input?.command ?? "";
  if (!command) return null;
  const cwd = payload.cwd ?? process.cwd();

  for (const [source, rawDestination] of moves(command)) {
    const destination = resolve(cwd, rawDestination);
    if (!closing(destination)) continue;
    const root = workspaceRoot(destination) ?? eventWorkspace(payload.cwd);
    if (!root) continue;
    let subject = basename(source.replace(/\/+$/, ""));
    if (subject.startsWith("arc-") && subject.endsWith(".md"))
      subject = subject.slice("arc-".length, -".md".length);       // the shape `workstreams/` replaces
    if (!subject || STRUCTURE.has(subject)) continue;

    const from = resolve(cwd, source);
    const pages = subjectPages(root, subject, isDir(from) ? from : null);
    const rows = workstreamPlan(subjectFolders(root, subject, isDir(from) ? from : null), pages);
    // A SCOPE, NOT ANY FILE. Moving a loose note into `closed/` is not a workstream finishing, and
    // congratulating it would make the one moment that speaks mean nothing. A real close has a split
    // plan: the close gate refuses one without, so by the time this fires there is one to read.
    if (!pages.length && !rows.length) continue;

    const states = rows.map(stateOf);
    const landed = states.filter((s) => s === "landed").length;
    const carried = states.filter((s) => s === "carried").length;
    const deferred = states.filter((s) => s === "deferred").length;
    // `in progress <time>` is never landed (RULE.DEVEX.WORKSPACE.184). The close gate refuses such a
    // row before the move, so one found here was moved past the gate, and the line says so.
    const running = states.filter((s) => s === "in-progress").length;
    // `⏸ held on Q<n>` waits on a card's answer (RULE.DEVEX.WORKSPACE.188), and the gate refuses it the
    // same way, so a held row found here was moved past the gate too.
    const held = states.filter((s) => s === HELD_STATE).length;

    const tail = [
      ...(carried ? [`${carried} carried to a named successor`] : []),
      ...(deferred ? [`${deferred} deferred with its trigger`] : []),
    ];
    const rest = tail.length ? `, and ${tail.join(" and ")}` : "";
    // `1 rows landed` is what the Python said, every time a scope closed with one row. This is the
    // line the developer asked for by name, so it reads as somebody wrote it.
    const rowWord = landed === 1 ? "row" : "rows";
    const open = [
      ...(running ? [`${running} ${running === 1 ? "row" : "rows"} still marked in progress`] : []),
      ...(held ? [`${held} ${held === 1 ? "row" : "rows"} held on a card`] : []),
    ];
    if (open.length)
      return `${subject} moved to closed/ with ${open.join(" and ")}, which ${running + held === 1 ? "is" : "are"} ` +
             `not landed. ${landed} ${rowWord} landed${rest}. ` +
             `Land each one or say where it went before calling the scope finished.`;
    return `${subject} is closed. ${landed} ${rowWord} landed${rest} — that is a scope finished, ` +
           `recorded, and findable by whoever comes next. Well done.`;
  }
  return null;
}

/** The text of what a Bash call returned: a string, or its stdout and stderr. */
function outputOf(payload: Payload): string {
  const response = payload.tool_response as { stdout?: unknown; stderr?: unknown } | string | undefined;
  if (typeof response === "string") return response;
  return `${typeof response?.stdout === "string" ? response.stdout : ""}\n${typeof response?.stderr === "string" ? response.stderr : ""}`;
}

/**
 * The lines a commit changed, added and removed: one `git show --numstat` of its sha, about 10 ms, so the stop check can hold the 100-line floor.
 * A binary file counts as nothing, and a call that fails leaves the count out, so the floor then goes by files alone.
 */
export function linesOf(cwd: string, sha: string): number | undefined {
  try {
    const out = execFileSync("git", ["-C", cwd, "show", "--numstat", "--format=", sha], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], timeout: 2000 });
    return out.split("\n").reduce((sum, line) => { const [add, del] = line.split("\t"); return sum + (Number(add) || 0) + (Number(del) || 0); }, 0);
  } catch { return undefined; }
}

/** Put a successful commit or a proof run on the window's ledger, and say so on the loop stream. */
export function recordLedger(payload: Payload, failed: boolean): void {
  const command = payload.tool_input?.command ?? "";
  if (payload.tool_name !== "Bash" || !command || !payload.session_id) return;
  const root = eventWorkspace(payload.cwd ?? process.cwd());
  if (!root) return;
  const cwd = payload.cwd ?? process.cwd();
  const work = (): string => workName(patchOf(root, payload.session_id).work?.anchors[0]);
  // A SURFACE REVIEW'S RUN FILE IS KEPT, PASSING OR FAILING: the stop gate reads the newest one after a surface commit (RULE.SUPPORT.SURFACE.720).
  const runFile = surfaceRunFileOf(command, outputOf(payload));
  if (runFile) noteSurfaceRun(root, payload.session_id, runFile);
  // A COMMAND THAT RAN AND SUCCEEDED IS KEPT BY ITS WORDS, so a changed command can be checked against a run of itself (RULE.DEVEX.AGENT.240);
  // a check or a look at a page is the template review a page needs before it is called ready (RULE.DEVEX.AGENT.239).
  if (!failed) {
    const words = commandWordsOf(command);
    if (words) {
      noteCommandRun(root, payload.session_id, words);
      if (/^docs\s+(?:page\s+check|look|audit\s+check)\b/.test(words)) noteTemplateReview(root, payload.session_id, words);
    }
  }
  if (!failed && /(?:^|[\s;&|(])git(?:\s+-C\s+\S+)?\s+commit\b/.test(command)) {
    const sha = /^\[[^\]\n]+ ([0-9a-f]{7,40})\]/m.exec(outputOf(payload))?.[1];
    if (!sha) return;
    noteCommit(root, payload.session_id, command, sha, cwd, linesOf(cwd, sha));
    loopEvent(root, payload.session_id, work(), { step: "write", event: "commit", path: projectOf(cwd) });
    return;
  }
  // A SERVER IS KEPT BY ITS PROCESS ID: an id a record holds now is written to the ledger, and a `kill` of one the window started is its stop.
  pinServes(root, payload.session_id);
  for (const pid of failed ? [] : killedServes(command, patchOf(root, payload.session_id).acts)) {
    noteAct(root, payload.session_id, "serve-stop", projectOf(cwd), undefined, pid);
    loopEvent(root, payload.session_id, work(), { step: "prove", event: "serve-stop", path: projectOf(cwd) });
  }
  // THE ACTS (RULE.DEVEX.AGENT.218): a push, a pull request opened, a merge and a release go on the ledger from the command's own success output.
  const act = failed ? null : actOf(command, outputOf(payload));
  if (act) {
    noteAct(root, payload.session_id, act.kind, projectOf(cwd), act.ref, act.pid);
    pinServes(root, payload.session_id);
    loopEvent(root, payload.session_id, work(), { step: "prove", event: act.kind, path: projectOf(cwd) });
    return;
  }
  const kind = proofKind(command);
  if (kind) {
    noteProof(root, payload.session_id, kind, projectOf(cwd), !failed);
    loopEvent(root, payload.session_id, work(), { step: "prove", event: "proof", kind, outcome: failed ? "fail" : "pass", path: projectOf(cwd) });
  }
}

/** The line a commit's change review is asked for with, in a builders' main window, or null. */
function reviewNote(payload: Payload): string | null {
  const command = payload.tool_input?.command ?? "";
  const root = eventWorkspace(payload.cwd ?? process.cwd());
  if (!root || !payload.session_id || (payload as { agent_id?: string }).agent_id || !gatesOn(root)) return null;
  if (!/(?:^|[\s;&|(])git(?:\s+-C\s+\S+)?\s+commit\b/.test(command) || !/^\[[^\]\n]+ [0-9a-f]{7,40}\]/m.test(outputOf(payload))) return null;
  const ledger = patchOf(root, payload.session_id);
  const running = (ledger.reviewAt ?? 0) > (ledger.reviewed?.at(-1)?.at ?? 0);
  const cwd = payload.cwd ?? process.cwd();
  return reviewOwed(ledger.commits.filter((one) => one.at > (ledger.reviewAt ?? 0)), running, (path) => { try { return statSync(join(cwd, path)).size; } catch { return 0; } });
}

if (runAlone("closed.ts")) {
  const payload = readPayload();
  const failed = payload.hook_event_name === "PostToolUseFailure";
  // The whole run under one name, because these events fire a handful of times a session and the
  // breakdown would cost more attention than it buys. `PreToolUse` is the hot path, and it times
  // per check.
  begin({ script: "spn-devex", event: failed ? "PostToolUseFailure" : "PostToolUse", tool: payload.tool_name ?? null,
          session: payload.session_id ?? null, ...tagsOf(payload), ...callOf(payload),
          process: { group: "events", action: "closed" } },
        payload.cwd ?? process.cwd());
  let message: string | null = null;
  if (!failed) {
    try { message = span({ group: "closed", action: "closed" }, () => closingMessage(payload)); } catch { message = null; }
  }
  // THE LEDGER (RULE.DEVEX.AGENT.206, .207): a `git commit` whose result shows a success line goes on the patch ledger with its sha, and a proof
  // command goes on it with its exit; a failed commit is never counted. Each is a cheap append to the window note, and a failure writes nothing.
  try { recordLedger(payload, failed); } catch { /* a ledger that cannot be written is a window that is nudged less */ }
  const responded = finishCommand(payload, failed);
  if (!failed) finishFile(payload);
  // A failed call runs no check, so it writes no hook row and no whole-run line.
  end(null, failed, { out: responded });
  // After an `env set` or `env rename`, the agent is told to name the keys still unset in one Needs you line (RULE.DEVEX.UTILS.548).
  let context: string | null = null;
  if (!failed) { try { context = envSetNote(payload); } catch { context = null; } }
  // A COMMIT OWES ITS CHANGE REVIEW (RULE.DEVEX.AGENT.205): the agent is told right after it, with the files to read.
  if (!failed && !context) { try { context = reviewNote(payload); } catch { context = null; } }
  if (message || context) console.log(JSON.stringify({ ...(message ? { systemMessage: message } : {}),
    ...(context ? { hookSpecificOutput: { hookEventName: "PostToolUse", additionalContext: context } } : {}) }));
  process.exit(0);
}
