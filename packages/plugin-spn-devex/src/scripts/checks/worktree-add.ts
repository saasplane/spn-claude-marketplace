#!/usr/bin/env node
// RESTATES: spn-foundation docs/02-constructs/01-devex/05-workspace/01-workspace.md § A worktree has an owner
// (RULE.DEVEX.WORKSPACE.673). The chapter is the source of truth; a rule change is edited there first, then here.
//
// Refuses a raw `git worktree add`, and names `spnutils workspace worktree add`, which records the workstream as the owner and the branch `feat/<nnn>-<subject>`.
// A worktree nobody owns is one nobody sweeps. One regular expression over the command, so every other call stops there.
//
//   called by: events/pretooluse.ts, on a Bash call

import { segments } from "../lib/command-reader.ts";
import { emit, readPayload, runAlone, type Payload, type Verdict } from "../lib/payload.ts";

/** Whether a command could add a worktree: a regular expression over the text, so every other call stops here. */
export function applies(_path: string, command: string): boolean {
  return /\bworktree\b/.test(command);
}

/** Whether one command is `git [options] worktree add`; an option that takes a value (`-C <dir>`, `-c <k=v>`) is stepped over. */
export function addsWorktree(words: string[]): boolean {
  if (words[0] !== "git") return false;
  let at = 1;
  while (at < words.length && words[at].startsWith("-")) at += /^-[Cc]$/.test(words[at]) ? 2 : 1;
  return words[at] === "worktree" && words[at + 1] === "add";
}

export function checkWorktreeAdd(payload: Payload): Verdict {
  if (payload.tool_name !== "Bash") return null;
  const command = payload.tool_input?.command;
  if (!command || !applies("", command)) return null;
  if (!segments(command).some(addsWorktree)) return null;
  return { deny:
    "Denied: a raw `git worktree add` makes a worktree nobody owns (RULE.DEVEX.WORKSPACE.673). " +
    "Use `spnutils workspace worktree add`, which records the workstream as the owner and the branch `feat/<nnn>-<subject>`." };
}

if (runAlone("worktree-add.ts")) {
  try { emit(checkWorktreeAdd(readPayload())); } catch { /* never take the chain down */ }
  process.exit(0);
}
