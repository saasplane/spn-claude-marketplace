#!/usr/bin/env node
// RESTATES: spn-foundation docs/04-capabilities/01-devex/03-agent/01-agent/01-agent.md § Where work runs, by cost, and
//           docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § A long check runs on a static build (RULE.DEVEX.WORKSPACE.753)
// A row of the agent chapter's table 'Where work runs, by cost', and advice rather than a rule with an id: a long command
// typed in the foreground costs the window more than the same command started in the background and read when it ends.
//
// WHAT IT CATCHES. `pnpm test`, `pnpm run build`, `pnpm run build:plugins`, `spnutils workspace
// agent-sync`, `spnutils apps check`, `spnutils apps test` and `spnutils apps release` each run long
// enough that a foreground wait blocks every other call in the window until it ends. None of them
// needs to be watched live, so the fix is the same for all seven: run it in a background shell and
// carry on — the result arrives, through `PostToolUse`, when it ends.
//
// A LONG COMMAND IN THE FOREGROUND NEVER BLOCKS. Running one of these in the foreground is slower, not wrong, so it gets a `note`
// and never a `deny` — the one thing a note can do is remind, and the call still goes through.
//
// ONE THING IT DOES DENY, ONCE: a walk of many pages against the hot-reload server on `:9448` (RULE.DEVEX.WORKSPACE.753) — three
// addresses or more, a loop over pages, or the words of a sweep. The server stays the developer's review server, and a walk is
// built once and read from static files. The denial is told once for each window; the second try goes through.
//
// A LEADING `cd <dir> &&` MOVES WHERE A COMMAND RUNS, NEVER WHAT IT IS, so it is stripped before the
// first words are read against the list below — the same read `release-go.ts`'s `commandCwd` gives
// the directory half of the same prefix.

import { emit, eventWorkspace, readPayload, runAlone, type Payload, type Verdict } from "../lib/payload.ts";
import { alreadyTold } from "../lib/window.ts";

/**
 * Commands long enough that a foreground wait costs the window more than starting them in the
 * background and reading the result later.
 */
export const LONG_COMMANDS = [
  "pnpm test",
  "pnpm run build",
  "pnpm run build:plugins",
  "spnutils workspace agent-sync",
  "spnutils apps check",
  "spnutils apps test",
  "spnutils apps release",
];

// A leading `cd <dir> &&`, quoted or bare, and only before `&&` — anything more elaborate than that
// is a shape this cannot reason about, and the whole command is read as it stands.
const CD_PREFIX = /^\s*cd\s+(?:'[^']*'|"[^"]*"|[^\s;&|]+)\s*&&\s*/;

/** `command` with a leading `cd <dir> &&` removed, so the program it actually runs reads first. */
export function afterCd(command: string): string {
  return command.replace(CD_PREFIX, "");
}

/** The entry of `LONG_COMMANDS` that `command` opens with, after an optional leading `cd … &&`, or null. */
export function longCommand(command: string): string | null {
  const rest = afterCd(command).trim();
  return LONG_COMMANDS.find((one) => rest === one || rest.startsWith(`${one} `)) ?? null;
}

/** The hot-reload server of the builders' workspace, which stays the developer's review server, and the ports a dev server answers on. */
const HOT_RELOAD = /(?:localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1\]):9448\b/;
/** What makes a command a walk: several addresses, a loop over pages, or the words for a sweep. */
const WALKS = /\b(?:walk|audit|sweep|compare|comparison|every page|all pages|each page|screenshots?)\b|\bfor\s+\w+\s+in\b|\bxargs\b/i;

/**
 * Whether a command walks, audits or compares many pages against the hot-reload server (RULE.DEVEX.WORKSPACE.753): it names `:9448` with
 * three addresses or more, a loop over pages, or the words of a sweep. One page opened on it, for the change being made, is the use it is for.
 */
export function walksHotReload(command: string): boolean {
  if (!HOT_RELOAD.test(command)) return false;
  const addresses = new Set(command.match(/https?:\/\/[^\s"'`)]+/g) ?? []);
  return addresses.size >= 3 || WALKS.test(command);
}

/** Whether this check could possibly have an opinion: a `Bash` call naming one of `LONG_COMMANDS`, or a walk of the hot-reload server. */
export function applies(_path: string, command: string): boolean {
  return longCommand(command) !== null || HOT_RELOAD.test(command);
}

export function checkLongRun(payload: Payload): Verdict {
  if (payload.tool_name !== "Bash") return null;
  const command = payload.tool_input?.command;
  if (!command) return null;
  // A WALK ON THE HOT-RELOAD SERVER IS REFUSED ONCE, in whatever way it is run (RULE.DEVEX.WORKSPACE.753).
  if (walksHotReload(command)) {
    const root = eventWorkspace(payload.cwd ?? process.cwd());
    if (!root || !payload.session_id || !alreadyTold(root, payload.session_id, "long-run|hot-reload-walk", "1"))
      return { deny:
        "Denied: this walks, audits or compares many pages against the hot-reload server (RULE.DEVEX.WORKSPACE.753). Build once from develop, compare page text from the static files, " +
        "and take screenshots only where the question is visual. The hot-reload server stays the developer's review server, and serves one change at a time." };
  }
  if (payload.tool_input?.run_in_background) return null;
  const matched = longCommand(command);
  if (!matched) return null;
  return {
    note:
      `\`${matched}\` runs long enough that waiting on it here costs the window more than starting ` +
      `it does: run it in a background shell and carry on — the result arrives when it ends.`,
  };
}

if (runAlone("long-run.ts")) {
  try { emit(checkLongRun(readPayload())); } catch { /* never take the chain down */ }
  process.exit(0);
}
