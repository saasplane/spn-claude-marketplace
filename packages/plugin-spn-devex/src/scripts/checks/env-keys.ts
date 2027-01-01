#!/usr/bin/env node
// RESTATES: spn-foundation docs/04-capabilities/01-devex/04-utils/01-spnutils/01-utils.md § `spnutils` provisions the shape, and the agent
// manages the keys (RULE.DEVEX.UTILS.548). The chapter is the source of truth; a rule change is edited there first, then here.
//
// The agent provisions the keys an app reads, in the change that adds them, and the developer only types values. So a `git commit`
// whose staged lines add a `# REQUIRED in shell profile` key to an app's env file is refused while the saasplane env's keep region
// lacks that key, naming the key and the `env set` that writes it. The keep region is read for key names only; no value is read out,
// and nothing here prints the file. After an `env set` or `env rename`, the PostToolUse note asks the reply for the one Needs you line.
//
//   called by: events/pretooluse.ts on a Bash call, and events/closed.ts (the note) after one

import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import { segments } from "../lib/command-reader.ts";
import { emit, readPayload, runAlone, type Payload, type Verdict } from "../lib/payload.ts";

const RULE = "RULE.DEVEX.UTILS.548";
const KEEP_BEGIN = "spnutils:keep:begin";
const KEEP_END = "spnutils:keep:end";
/** The mark an app's env file writes beside a key the developer's saasplane env must hold. */
const REQUIRED = /#\s*REQUIRED in shell profile/;
/** An app's env file: `apps/<app>/envs/*.env`, as a stack's app template lays it out and `workspace env check` reads it. */
const APP_ENV = /(?:^|\/)apps\/[^/]+\/envs\/[^/]+\.env$/;
/** A live assignment in an app's env file; the keep region's reading below also takes a commented one. */
const APP_KEY = /^\s*(?:export\s+)?([A-Z][A-Z0-9_]*)=/;
const KEY = /^\s*(?:#\s*)?(?:export\s+)?([A-Z][A-Z0-9_]*)=/;

/** The saasplane env this machine reads. */
export const seatPath = (): string => join(homedir(), ".spnenv");

/** Whether a command could be a commit: one regular expression over the text, so every other call stops here. */
export function applies(_path: string, command: string): boolean {
  return /\bgit\b[^|;&\n]*\bcommit\b/.test(command);
}

/** The key names the keep region holds, set, empty or commented out; null where the file or the region is missing. */
export function keepKeys(text: string): Set<string> | null {
  const lines = text.split("\n");
  const begin = lines.findIndex((line) => line.includes(KEEP_BEGIN));
  const end = lines.findIndex((line, at) => at > begin && line.includes(KEEP_END));
  if (begin < 0 || end < 0) return null;
  const keys = new Set<string>();
  for (const line of lines.slice(begin + 1, end)) { const match = KEY.exec(line); if (match) keys.add(match[1]); }
  return keys;
}

/** The required keys a staged diff adds to an app's env file, each with its file: `+KEY=…  # REQUIRED in shell profile` lines. */
export function requiredAdded(diff: string): Array<{ key: string; file: string }> {
  const out: Array<{ key: string; file: string }> = [];
  let file = "";
  for (const line of diff.split("\n")) {
    if (line.startsWith("+++ ")) { file = line.replace(/^\+\+\+ (?:b\/)?/, ""); continue; }
    if (!line.startsWith("+") || !APP_ENV.test(file) || !REQUIRED.test(line)) continue;
    const match = APP_KEY.exec(line.slice(1));
    if (match) out.push({ key: match[1], file });
  }
  return out;
}

/** The refusal for the lines a change adds to one file, or null: for a file that is no app's env file, and on a machine that holds no saasplane env. */
export function envFileRefusal(path: string, added: string, seat: string = seatPath()): string | null {
  if (!APP_ENV.test(path) || !existsSync(seat)) return null;
  const keep = keepKeys(readFileSync(seat, "utf8"));
  return keep ? refusalOf(requiredAdded(`+++ b/${path}\n${added.split("\n").map((line) => `+${line}`).join("\n")}`), keep) : null;
}

/** The folder each `git commit` of a command runs in, which a `cd` or a `git -C` moves, and whether it commits every tracked change (`-a`). */
function commitDirs(command: string, cwd: string): Array<{ dir: string; all: boolean }> {
  const out: Array<{ dir: string; all: boolean }> = [];
  let dir = cwd;
  for (const words of segments(command)) {
    let at = 0;
    while (at < words.length && /^[A-Za-z_][A-Za-z0-9_]*=/.test(words[at])) at += 1;
    if (words[at] === "cd" && words[at + 1]) { dir = resolve(dir, words[at + 1]); continue; }
    if (words[at] !== "git") continue;
    let where = dir;
    at += 1;
    while (at < words.length && words[at].startsWith("-")) { if (words[at] === "-C" && words[at + 1]) where = resolve(where, words[at + 1]); at += words[at] === "-C" || words[at] === "-c" ? 2 : 1; }
    if (words[at] === "commit") out.push({ dir: where, all: words.slice(at + 1).some((word) => word === "--all" || /^-[a-zA-Z]*a[a-zA-Z]*$/.test(word)) });
  }
  return out;
}

/** The refusal naming each key the keep region lacks, or null where it holds them all. */
export function refusalOf(added: ReadonlyArray<{ key: string; file: string }>, keep: ReadonlySet<string>): string | null {
  const missing = added.filter((one) => !keep.has(one.key));
  if (!missing.length) return null;
  return `Denied: this commit adds ${missing.length === 1 ? "a required key" : `${missing.length} required keys`} the saasplane env's keep region lacks: ` +
    `${missing.map((one) => `${one.key} (${one.file})`).join(", ")}. The agent provisions the key in the same change: ` +
    `${missing.map((one) => `\`spnutils workspace env set ${one.key}\``).join(", ")}, then names the keys still unset in one Needs you line (${RULE}).`;
}

export function checkEnvKeys(payload: Payload, seat: string = seatPath()): Verdict {
  if (payload.tool_name !== "Bash") return null;
  const command = payload.tool_input?.command;
  if (!command || !applies("", command) || !existsSync(seat)) return null;
  const keep = keepKeys(readFileSync(seat, "utf8"));
  if (!keep) return null;
  for (const { dir, all } of commitDirs(command, payload.cwd ?? process.cwd())) {
    let diff: string;
    // `-a` commits every tracked change as well as what is staged, so the diff is read against HEAD.
    try { diff = execFileSync("git", ["-C", dir, "diff", all ? "HEAD" : "--cached", "-U0", "--no-color"], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024, stdio: ["ignore", "pipe", "ignore"] }); } catch { continue; }
    const refusal = refusalOf(requiredAdded(diff), keep);
    if (refusal) return { deny: refusal };
  }
  return null;
}

/** The PostToolUse note after an `env set` or an `env rename`: the reply names the keys still unset, once, and hands over no list. */
export function envSetNote(payload: Payload): string | null {
  const command = payload.tool_name === "Bash" ? payload.tool_input?.command ?? "" : "";
  if (!/\bspnutils\s+workspace\s+env\s+(?:set|rename)\b/.test(command)) return null;
  return `The key is provisioned (${RULE}). In the reply, name the keys that still need a typed value, by name and app, in one **Needs you** line; ` +
    "never hand the developer a list of keys to add or a command to run.";
}

if (runAlone("env-keys.ts")) {
  try { emit(checkEnvKeys(readPayload())); } catch { /* never take the chain down */ }
  process.exit(0);
}
