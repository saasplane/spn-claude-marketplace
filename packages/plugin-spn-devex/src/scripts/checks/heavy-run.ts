#!/usr/bin/env node
// RESTATES: spn-foundation docs/04-capabilities/01-devex/01-lifecycle/04-test.md (RULE.DEVEX.FUNCTION.082)
//           and docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md (RULE.DEVEX.WORKSPACE.805)
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// Refuses a second heavy run on one machine, whatever repository each is in: a full proof, a release, a whole test run or a showcase build starves the one that runs, and two
// against one repository read each other's result files. The running processes are read, so nothing has to be written down or cleaned up. A run narrowed to a suite or a
// node, a plan and a dry run are not heavy, and a command that waits for the machine's lock first (`until mkdir … lock`) is let through: it waits.
// While the developer has said the machine is free (`lib/machine-free.ts`), a run in another repository is let through too, and never a second one in the same.
//
//   called by: events/pretooluse.ts, on a Bash call

import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { machineIsFree } from "../lib/machine-free.ts";
import { emit, eventWorkspace, readPayload, runAlone, type Payload, type Verdict } from "../lib/payload.ts";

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

/** The checkout a folder stands in, or null where it stands in none. */
function checkoutOf(folder: string | null): string | null {
  for (let at = folder; at; at = dirname(at)) { if (existsSync(join(at, ".git"))) return at; if (at === dirname(at)) return null; }
  return null;
}

/** The folder a running process works in, or null where the machine does not say. */
function folderOf(pid: string): string | null {
  try { return /^n(\/.*)$/m.exec(execFileSync("lsof", ["-a", "-d", "cwd", "-p", pid, "-Fn"], { encoding: "utf8", timeout: 1500, stdio: ["ignore", "pipe", "ignore"] }))?.[1] ?? null; } catch { return null; }
}

/** The folder a command runs in: the one its leading `cd` names, else the call's own. */
function commandFolder(command: string, cwd: string): string {
  const moved = /^\s*cd\s+(?:"([^"]+)"|'([^']+)'|([^\s;&|]+))\s*(?:&&|;|\n)/.exec(command);
  return moved ? resolve(cwd, moved[1] ?? moved[2] ?? moved[3]) : cwd;
}

/** The refusal for a heavy run while another runs, naming it. A machine whose processes cannot be read is let through. */
export function checkHeavyRun(payload: Payload, list: () => string = () => execFileSync("ps", ["-axo", "pid=,command="], { encoding: "utf8", timeout: 1500, maxBuffer: 32 * 1024 * 1024 }),
  free: (cwd: string) => boolean = (cwd) => machineIsFree(eventWorkspace(cwd)), folder: (pid: string) => string | null = folderOf): Verdict {
  const command = (payload.tool_input as { command?: string } | undefined)?.command ?? "";
  if (payload.tool_name !== "Bash" || !applies("", command)) return null;
  let running: { pid: string; command: string }[] = [];
  try { running = heavyRuns(list().split("\n")); } catch { return null; }
  if (!running.length) return null;
  const cwd = typeof payload.cwd === "string" && payload.cwd ? payload.cwd : process.cwd();
  if (free(cwd)) {
    // Side by side only where each run is known to stand in a checkout of its own: two against one repository read each other's result files.
    const own = checkoutOf(commandFolder(command, cwd));
    const others = running.map((one) => checkoutOf(folder(one.pid)));
    if (own !== null && others.every((one) => one !== null && one !== own)) return null;
  }
  const shown = running[0].command.replace(/^\S*\/(?=[^/\s]+\s)/, "").replace(/\S*\/([^/\s]+)/g, "$1").slice(0, 120);
  return { deny: `Denied: another heavy run is going on this machine, process ${running[0].pid}: \`${shown}\`. One runs at a time, across every repository, unless the developer has said the machine is free, and never two in one repository (RULE.DEVEX.WORKSPACE.805). Wait for it to end, then run this again; work that is no run goes on meanwhile.` };
}

if (runAlone("heavy-run.ts")) {
  try { emit(checkHeavyRun(readPayload())); } catch { /* never take the chain down */ }
  process.exit(0);
}
