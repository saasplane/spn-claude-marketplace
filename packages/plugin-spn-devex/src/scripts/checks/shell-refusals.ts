#!/usr/bin/env node
// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § A helper does the work it is given,
// and nothing around it (RULE.DEVEX.WORKSPACE.758), § Some files are never committed (RULE.DEVEX.WORKSPACE.757), and
// docs/04-capabilities/01-devex/01-lifecycle/runbooks/commit-and-push.md. The chapters are the source of truth; a rule change is edited
// there first, then here.
//
// Refuses what the harness's own settings refuse only on one machine, so every window is held to it:
//   - `rm -rf` (any order of the two flags) and `git reset --hard`: remove files one by one or with `git mv`;
//   - `sed -i`: edit with the editor tools;
//   - Prettier on a Markdown file: the docs tooling owns Markdown;
//   - a `git push` or `git commit` inside a script, which no hook reads (a shell script written, or run with `bash`/`sh`/`zsh`).
// And notes, never refuses, a program run with a `NAME=value` in front of it.
//
//   called by: events/pretooluse.ts, on a Bash call, and on a Write or Edit of a script

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { segments } from "../lib/command-reader.ts";
import { emit, readPayload, runAlone, type Payload, type Verdict } from "../lib/payload.ts";

const ASSIGNMENT = /^[A-Za-z_][A-Za-z0-9_]*=/;
/** A script that carries a push or a commit: the git word, its options, then the verb. */
const GIT_ACT = /(?:^|[\s;&|(\'"`])git(?:\s+-[Cc]\s+\S+)*\s+(?:push|commit)\b/;
/** The script files a write is read for: shell scripts, and anything in a workstream's notes `scripts/` folder. */
const SCRIPT_PATH = /\.(?:sh|bash|zsh)$|\/notes\/[^/]+\/scripts\//;
const SHELLS = new Set(["bash", "sh", "zsh"]);

/** Whether a command could be one of these: a regular expression over the text, so every other call stops here. */
export function applies(path: string, command: string): boolean {
  if (path) return SCRIPT_PATH.test(path);
  return /\brm\b|\bgit\b|\bsed\b|\bprettier\b|\b(?:ba|z)?sh\b|^\s*[A-Za-z_][A-Za-z0-9_]*=\S*\s+\S/m.test(command);
}

/** The words of a segment past its `NAME=value` words, and `sudo`. */
function program(words: string[]): string[] {
  let at = 0;
  while (at < words.length && (ASSIGNMENT.test(words[at]) || words[at] === "sudo")) at += 1;
  return words.slice(at);
}

/** Whether the short and long flags of a word list hold a recursive and a forced remove. */
function removesRecursivelyAndForced(flags: string[]): boolean {
  const shorts = flags.filter((flag) => /^-[A-Za-z]+$/.test(flag)).join("");
  const recursive = /[rR]/.test(shorts) || flags.includes("--recursive");
  const forced = /f/.test(shorts) || flags.includes("--force");
  return recursive && forced;
}

/** Whether a script's text carries a line that pushes or commits, comments set aside. */
export function scriptActs(text: string): boolean {
  return text.split("\n").some((line) => !/^\s*#/.test(line) && GIT_ACT.test(line));
}

/** The text of a script a shell is asked to run, or null where it cannot be read. */
function scriptText(file: string, cwd: string): string | null {
  try { return readFileSync(resolve(cwd || process.cwd(), file), "utf8"); } catch { return null; }
}

const IN_SCRIPT = "a push or a commit inside a script is read by no hook, which is how a push once skipped the gate. Run the command from the call instead (RULE.DEVEX.WORKSPACE.318).";

/** The refusal for one segment's words, or null. */
function wordsRefusal(raw: string[], cwd: string): string | null {
  const words = program(raw);
  const name = (words[0] ?? "").split("/").pop() ?? "";
  const rest = words.slice(1);
  if (name === "rm" && removesRecursivelyAndForced(rest.filter((word) => word.startsWith("-"))))
    return "`rm -rf` is denied: remove files one by one, or with `git mv` (RULE.DEVEX.WORKSPACE.758).";
  if (name === "git") {
    let at = 1;
    while (at < words.length && words[at].startsWith("-")) at += /^-[Cc]$/.test(words[at]) ? 2 : 1;
    if (words[at] === "reset" && words.slice(at + 1).includes("--hard"))
      return "`git reset --hard` throws away a peer window's unfinished work with your own. Name the files to restore: `git restore <path>` (RULE.DEVEX.WORKSPACE.758).";
  }
  if (name === "sed" && rest.some((word) => /^-[A-Za-z]*i/.test(word) || word.startsWith("--in-place")))
    return "`sed -i` rewrites a file where no review sees it. Edit with the editor tools (RULE.DEVEX.WORKSPACE.758).";
  if (name === "prettier" || (rest.length && rest.some((word) => word.split("/").pop() === "prettier"))) {
    if (rest.some((word) => /\.(?:md|mdx|markdown)$/i.test(word)))
      return "Prettier is not run on a Markdown file: the docs tooling owns Markdown, and Prettier reflows prose it should not touch (runbook commit-and-push).";
  }
  if (SHELLS.has(name)) {
    const inline = rest.indexOf("-c");
    if (inline >= 0 && scriptActs(rest[inline + 1] ?? "")) return `\`${name} -c\` holds a push or a commit: ${IN_SCRIPT}`;
    const file = rest.find((word) => !word.startsWith("-"));
    if (inline < 0 && file) {
      const text = scriptText(file, cwd);
      if (text !== null && scriptActs(text)) return `\`${file}\` runs a push or a commit: ${IN_SCRIPT}`;
    }
  }
  return null;
}

/** The refusal for a command, or null. */
export function refusal(command: string, cwd: string): string | null {
  for (const words of segments(command)) { const why = wordsRefusal(words, cwd); if (why) return why; }
  return null;
}

/** The note for a program run with an environment variable in front of it, or null. */
export function envPrefixNote(command: string): string | null {
  for (const words of segments(command)) {
    if (words.length > 1 && ASSIGNMENT.test(words[0]) && !ASSIGNMENT.test(words[1]))
      return "No environment variable is put in front of a program (RULE.DEVEX.WORKSPACE.757): set it where the program reads its settings, or run the program that sets it for you.";
  }
  return null;
}

export function checkShellRefusals(payload: Payload): Verdict {
  const input = (payload.tool_input ?? {}) as { command?: string; file_path?: string; content?: string; new_string?: string };
  if (payload.tool_name === "Bash") {
    const command = input.command;
    if (!command || !applies("", command)) return null;
    const why = refusal(command, payload.cwd ?? "");
    if (why) return { deny: `Denied: ${why}` };
    const note = envPrefixNote(command);
    return note ? { note } : null;
  }
  if (payload.tool_name === "Write" || payload.tool_name === "Edit") {
    const path = input.file_path ?? "";
    if (!path || !applies(path, "")) return null;
    return scriptActs(input.content ?? input.new_string ?? "") ? { deny: `Denied: this script holds ${IN_SCRIPT}` } : null;
  }
  return null;
}

if (runAlone("shell-refusals.ts")) {
  try { emit(checkShellRefusals(readPayload())); } catch { /* never take the chain down */ }
  process.exit(0);
}
