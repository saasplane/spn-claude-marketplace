#!/usr/bin/env node
// RESTATES: spn-foundation docs/04-capabilities/01-devex/01-lifecycle/04-test.md (RULE.DEVEX.FUNCTION.082)
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// Refuses a second heavy run on one machine, whatever repository each is in: a full proof, a release, a whole test run or a showcase build starves the one that runs, and two
// against one repository read each other's result files. The running processes are read, so nothing has to be written down or cleaned up. A run narrowed to a suite or a
// node, a plan and a dry run are not heavy, and a command that waits for the machine's lock first (`until mkdir … lock`) is let through: it waits.
//
//   called by: events/pretooluse.ts, on a Bash call

import { execFileSync } from "node:child_process";
import { emit, readPayload, runAlone, type Payload, type Verdict } from "../lib/payload.ts";

const HEAVY = /\bspnutils(?:\.mjs|\.js)?\s+(?:repo\s+prove|apps\s+(?:release|test|verify))\b|\bnx(?:\.js)?\s+run-many\b|\btest-all\.mjs\b|\brelease-plugins\.mjs\s+prepare\b|\brelease:plugins\b.*\bprepare\b|\bstorybook\s+build\b/;
const LIGHT = /--(?:plan|suite|node|dry-run|preview|help|affected)\b/;
const WAITS = /\buntil\s+mkdir\b/;
const SHELL = /^(?:\S*\/)?-?(?:ba|z|da)?sh\b/;

/** Whether a command could be a heavy run: one regular expression, so every other call stops here. */
export function applies(_path: string, command: string): boolean { return isHeavy(command) && !WAITS.test(command); }

/** Whether one command line is a heavy run. */
export const isHeavy = (line: string): boolean => HEAVY.test(line) && !LIGHT.test(line);

/** The heavy runs among `ps` lines (`<pid> <command>`): a shell that only holds the words of one is not one, since it may still be waiting. */
export function heavyRuns(lines: readonly string[]): { pid: string; command: string }[] {
  return lines.flatMap((line) => {
    const made = /^\s*(\d+)\s+(.+)$/.exec(line);
    return made && !SHELL.test(made[2]) && isHeavy(made[2]) ? [{ pid: made[1], command: made[2] }] : [];
  });
}

/** The refusal for a heavy run while another runs, naming it. A machine whose processes cannot be read is let through. */
export function checkHeavyRun(payload: Payload, list: () => string = () => execFileSync("ps", ["-axo", "pid=,command="], { encoding: "utf8", timeout: 1500, maxBuffer: 32 * 1024 * 1024 })): Verdict {
  const command = (payload.tool_input as { command?: string } | undefined)?.command ?? "";
  if (payload.tool_name !== "Bash" || !applies("", command)) return null;
  let running: { pid: string; command: string }[] = [];
  try { running = heavyRuns(list().split("\n")); } catch { return null; }
  if (!running.length) return null;
  const shown = running[0].command.replace(/^\S*\/(?=[^/\s]+\s)/, "").replace(/\S*\/([^/\s]+)/g, "$1").slice(0, 120);
  return { deny: `Denied: another heavy run is going on this machine, process ${running[0].pid}: \`${shown}\`. One runs at a time, across every repository (RULE.DEVEX.FUNCTION.082). Wait for it to end, then run this again; work that is no run goes on meanwhile.` };
}

if (runAlone("heavy-run.ts")) {
  try { emit(checkHeavyRun(readPayload())); } catch { /* never take the chain down */ }
  process.exit(0);
}
