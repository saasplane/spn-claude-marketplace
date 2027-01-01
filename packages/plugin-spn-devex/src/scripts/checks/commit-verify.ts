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
import { type CommitCall, readCommits } from "../lib/command-reader.ts";
import { loopEvent, workName } from "../lib/loop-log.ts";
import { patchOf } from "../lib/window.ts";

/** How long the whole step may take, in milliseconds, inside the hook's own 20 seconds. */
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

/** The words that name a commit's files to `spn-devex check`. */
const wordsOf = (call: CommitCall): string[] => (call.pathspecs.length ? ["--files", "--", ...call.pathspecs] : call.all ? ["--files"] : ["--staged"]);

type Outcome = "ok" | "noted" | "refused" | "not-checked";

/** Runs the step for one commit. `cli` is the program it runs, which a case replaces. */
export function verifyCommit(call: CommitCall, cli: string = entry(), deadline: number = DEADLINE_MS): { outcome: Outcome; text: string } {
  const not = (why: string): { outcome: Outcome; text: string } => ({ outcome: "not-checked", text: `verify · nothing was checked: ${why}. The commit goes on.` });
  if (!existsSync(call.dir)) return not(`${call.dir} is no folder`);
  const ran = spawnSync(process.execPath, [cli, "check", "--brief", ...wordsOf(call)], { cwd: call.dir, encoding: "utf8", timeout: deadline, maxBuffer: 1 << 26 });
  if ((ran.error as NodeJS.ErrnoException | undefined)?.code === "ETIMEDOUT") return not(`the step ran past ${deadline / 1000} seconds`);
  const text = (ran.stdout ?? "").trimEnd();
  // THE CLOSING LINE IS THE PROOF THAT THE STEP RAN TO ITS END: an exit code alone may be a crash.
  const closing = text.split("\n").at(-1) ?? "";
  if (ran.error || !closing.startsWith("verify · ")) return not((ran.error?.message ?? ((ran.stderr ?? "").split("\n").find((line) => /\S/.test(line)) || "it gave no answer")).slice(0, 200));
  if (ran.status === 1) return { outcome: "refused", text };
  if (/nothing was checked/.test(closing)) return { outcome: "not-checked", text };
  return text === closing && !closing.includes("DID NOT RUN") ? { outcome: "ok", text: "" } : { outcome: "noted", text };
}

export function checkCommitVerify(payload: Payload): Verdict {
  if (payload.tool_name !== "Bash") return null;
  const command = payload.tool_input?.command;
  if (!command || !applies("", command)) return null;
  const cwd = payload.cwd ?? process.cwd();
  const root = eventWorkspace(cwd);
  const notes: string[] = [];
  for (const call of readCommits(command, cwd)) {
    const began = Date.now();
    const { outcome, text } = verifyCommit(call);
    const work = root && payload.session_id ? workName(patchOf(root, payload.session_id).work?.anchors[0]) : "";
    loopEvent(root, payload.session_id, work, { step: "write", event: "verify", outcome, ms: Date.now() - began });
    if (outcome === "refused") return { deny: `Denied: this commit brings in a fault the tree is clean of. Fix each one marked REFUSED and commit again (RULE.DEVEX.AGENT.261).\n${text}` };
    if (text) notes.push(text);
    // What a command stages before it commits is not in the index yet, and a commit that names no path reads the index alone.
    if (!call.pathspecs.length && !call.all && /\bgit\b[^|;&\n]*\badd\b/.test(command)) notes.push("verify · the files this command stages itself were not read: name them on the commit, after `--`.");
  }
  return notes.length ? { note: notes.join("\n") } : null;
}

if (runAlone("commit-verify.ts")) {
  try { emit(checkCommitVerify(readPayload())); } catch { /* never take the chain down */ }
  process.exit(0);
}
