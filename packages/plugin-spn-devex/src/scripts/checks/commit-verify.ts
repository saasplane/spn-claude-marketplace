#!/usr/bin/env node
// RESTATES: spn-foundation docs/04-capabilities/01-devex/03-agent/01-agent/02-review-gates.md § Verify each commit
//           RULE.DEVEX.AGENT.261, every file a commit carries is verified before the commit, however it was written
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// Runs the verify step on the files a `git commit` carries: `spn-devex check` in a process of its own, with a deadline, so a fault or a slow
// file in the step can never take the hook down or hold a commit. Its fast path is one regular expression over the command.
//
// A refusal of the step refuses the commit. Anything else it has to say is a note, a commit whose files are all in order is told nothing, and a
// step that did not run says so and lets the commit go on.
//
//   called by: events/pretooluse.ts, on a Bash call

import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { emit, eventWorkspace, readPayload, runAlone, type Payload, type Verdict } from "../lib/payload.ts";
import { type CommitCall, type GitCall, readCommits } from "../lib/command-reader.ts";
import { loopEvent, workName } from "../lib/loop-log.ts";
import { patchOf } from "../lib/window.ts";

/** How long the whole step may take for one command, however many commits it makes, in milliseconds, inside the hook's own 20 seconds. */
export const DEADLINE_MS = 8000;

/** Whether a command could be a `git commit`. */
export function applies(_path: string, command: string): boolean {
  return /\bgit\b[^|;&\n]*\bcommit\b/.test(command);
}

/** This plugin's entry, from source as `cli.ts` and from a bundle as `cli.mjs`. */
function entry(): string {
  let at = import.meta.dirname;
  while (!["scripts", "dist"].includes(basename(at)) && at !== dirname(at)) at = dirname(at);
  return join(at, basename(at) === "dist" ? "cli.mjs" : "cli.ts");
}

/** The runs of `spn-devex check` a commit needs, each as the words that name its files. */
function runsOf(call: CommitCall): string[][] {
  if (!call.pathspecs.length) return [[call.all ? "--files" : "--staged"]];
  const named = ["--files", "--", ...call.pathspecs];
  return call.include ? [["--staged"], named] : [named];
}

/** The git calls that put files into the index, and those that change the working tree and the index together. */
const STAGES = new Set(["add", "stage", "reset", "update-index"]);
const CHANGES = new Set(["mv", "apply", "am", "stash", "restore", "checkout", "switch", "merge", "cherry-pick", "revert", "pull", "rebase", "read-tree"]);
/** A new branch made where the window stands moves no file. */
const makesBranch = (call: GitCall): boolean => (call.subcommand === "checkout" || call.subcommand === "switch") && call.args.some((one) => /^(?:-[bBcC]|--create|--force-create)$/.test(one));

/**
 * What a commit carries that the step cannot have read, as one sentence, or null. THE STEP READS BEFORE THE COMMAND RUNS, so whatever an
 * earlier call of the same command stages or changes is not there yet. Only the subcommands count, never a word of a message.
 */
export function unreadBy(call: CommitCall): string | null {
  if (call.isChosenElsewhere) return "the files this commit takes are not named on the command, so they were not read: name them after `--`.";
  const changer = call.before.find((one) => CHANGES.has(one.subcommand) && !makesBranch(one));
  if (changer) return `\`git ${changer.subcommand}\` runs in the same command, so what it changes was not read: run it first, then commit.`;
  const stager = call.pathspecs.length ? undefined : call.before.find((one) => STAGES.has(one.subcommand));
  if (!stager) return null;
  return call.all ? `\`git ${stager.subcommand}\` runs in the same command, so a new file it stages was not read: name it on the commit, after \`--\`.`
    : "the files this command stages itself were not read: name them on the commit, after `--`.";
}

type Outcome = "ok" | "noted" | "refused" | "not-checked";
type Said = { outcome: Outcome; text: string };

/** The least time worth starting a run for, in milliseconds, and the part of it the run may use before it must close its report. */
const LEAST_MS = 300;
const OWN_PART = 0.75;

/** Runs the step once. `cli` is the program it runs, which a case replaces; `deadline` is the time left of the hook's own. */
export function verifyOnce(dir: string, words: string[], cli: string = entry(), deadline: number = DEADLINE_MS): Said {
  const not = (why: string): Said => ({ outcome: "not-checked", text: `verify · nothing was checked: ${why}. The commit goes on.` });
  if (!existsSync(dir)) return not(`${dir} is no folder`);
  if (deadline < LEAST_MS) return not(`the step's ${DEADLINE_MS / 1000} seconds were spent on the commits before it`);
  // The commit is the one timed call: the check it starts writes no row of its own.
  const ran = spawnSync(process.execPath, [cli, "check", "--brief", "--within", String(Math.floor(deadline * OWN_PART)), ...words], { cwd: dir, encoding: "utf8", timeout: deadline, maxBuffer: 1 << 26, env: { ...process.env, SPN_TELEMETRY: "off" } });
  if ((ran.error as NodeJS.ErrnoException | undefined)?.code === "ETIMEDOUT") return not(`the step ran past ${Math.round(deadline / 100) / 10} seconds`);
  const text = (ran.stdout ?? "").trimEnd();
  // THE CLOSING LINE IS THE PROOF THAT THE STEP RAN TO ITS END: an exit code alone may be a crash.
  const closing = text.split("\n").at(-1) ?? "";
  if (ran.error || !closing.startsWith("verify · ")) return not((ran.error?.message ?? ((ran.stderr ?? "").split("\n").find((line) => /\S/.test(line)) || "it gave no answer")).slice(0, 200));
  if (ran.status === 1) return { outcome: "refused", text };
  if (/nothing was checked/.test(closing)) return { outcome: "not-checked", text };
  return text === closing && ran.status === 0 ? { outcome: "ok", text: "" } : { outcome: "noted", text };
}

/** Verifies one commit in the time left, with what the step could not read said beside what it found. */
function verifyCommit(call: CommitCall, until: number): Said {
  const all = runsOf(call).map((words) => verifyOnce(call.dir, words, undefined, until - Date.now()));
  const unread = unreadBy(call);
  if (unread) all.push({ outcome: "noted", text: `verify · ${unread}` });
  const worst = (["refused", "not-checked", "noted", "ok"] as const).find((one) => all.some(({ outcome }) => outcome === one))!;
  return { outcome: worst, text: all.map(({ text }) => text).filter(Boolean).join("\n") };
}

export function checkCommitVerify(payload: Payload): Verdict {
  if (payload.tool_name !== "Bash") return null;
  const command = payload.tool_input?.command;
  if (!command || !applies("", command)) return null;
  const cwd = payload.cwd ?? process.cwd();
  const root = eventWorkspace(cwd);
  const notes: string[] = [];
  const until = Date.now() + DEADLINE_MS; // one budget for every commit of the command
  for (const call of readCommits(command, cwd)) {
    const began = Date.now();
    const { outcome, text } = verifyCommit(call, until);
    const work = root && payload.session_id ? workName(patchOf(root, payload.session_id).work?.anchors[0]) : "";
    loopEvent(root, payload.session_id, work, { step: "write", event: "verify", outcome, ms: Date.now() - began });
    if (outcome === "refused") return { deny: `Denied: this commit brings in a fault the tree is clean of. Fix each one marked REFUSED and commit again (RULE.DEVEX.AGENT.261).\n${text}` };
    if (text) notes.push(text);
  }
  return notes.length ? { note: notes.join("\n") } : null;
}

if (runAlone("commit-verify.ts")) {
  try { emit(checkCommitVerify(readPayload())); } catch { /* never take the chain down */ }
  process.exit(0);
}
