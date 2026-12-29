#!/usr/bin/env node
// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § Every commit and pull request
// carries the session's signature, and a commit is made by path (RULE.DEVEX.WORKSPACE.756). The chapter is the source of truth;
// a rule change is edited there first, then here, in the same change.
//
// Refuses two calls that leave the machine unsigned or unaddressed:
//   - a `git commit` whose message does not end with the session's trailer, `Co-Authored-By: Claude <model> <noreply@anthropic.com>`;
//   - a `gh pr create` that names no repository (`--repo`, or its short `-R`) or no branch (`--head`), or whose body does not end with the line
//     `🤖 Generated with [Claude Code]`. A pull request made without them lands on the wrong repository or the wrong branch.
//
// The message is read from the call's own words: `-m "…"` (a heredoc inside it is part of the word) or the file `-F` names. A
// commit that takes its message from elsewhere (`--amend --no-edit`, `-C`, the editor) has none to read and passes.
//
//   called by: events/pretooluse.ts, on a Bash call

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { segments } from "../lib/command-reader.ts";
import { emit, readPayload, runAlone, type Payload, type Verdict } from "../lib/payload.ts";

/** Whether a command could be one of these: a regular expression over the text, so every other call stops here. */
export function applies(_path: string, command: string): boolean {
  return /\bgit\b[^\n]*\bcommit\b|\bgh\b[^\n]*\bpr\b[^\n]*\bcreate\b/.test(command);
}

/** The session's trailer as one line of a commit message. */
const TRAILER = /^Co-Authored-By:[ \t]*Claude\b[^\n<]*<noreply@anthropic\.com>[ \t]*$/i;

/** Whether a message ends with the trailer: its last line, past blank lines and the closing words of a heredoc (`EOF`, quotes, brackets). */
export function endsWithTrailer(message: string): boolean {
  const lines = message.split("\n");
  while (lines.length && /^[\s"')]*(?:EOF)?[\s"')]*$/.test(lines[lines.length - 1])) lines.pop();
  return lines.length > 0 && TRAILER.test(lines[lines.length - 1].trim());
}

/** The line a pull request body ends with, its link target allowed after it. */
const PR_LINE = /🤖 Generated with \[Claude Code\](?:\([^)\n]*\))?/u;

/** The words of a segment past any `NAME=value` words. */
function program(words: string[]): string[] {
  let at = 0;
  while (at < words.length && /^[A-Za-z_][A-Za-z0-9_]*=/.test(words[at])) at += 1;
  return words.slice(at);
}

/** The words after `git commit`, or null where the segment is not a commit. */
function commitWords(words: string[]): string[] | null {
  if (words[0] !== "git") return null;
  let at = 1;
  while (at < words.length && words[at].startsWith("-")) at += /^-[Cc]$/.test(words[at]) ? 2 : 1;
  return words[at] === "commit" ? words.slice(at + 1) : null;
}

/** The text of a file a flag names, or null where it cannot be read (a pipe, a missing file). */
function fileText(path: string | undefined, cwd: string): string | null {
  if (!path || path === "-") return null;
  try { return readFileSync(resolve(cwd || process.cwd(), path), "utf8"); } catch { return null; }
}

/** The value of the first of `flags` in `words`, as `--flag value`, `--flag=value` or a short flag followed by its value; undefined where absent. */
function valueOf(words: string[], flags: string[]): string | undefined {
  for (let at = 0; at < words.length; at += 1) {
    for (const flag of flags) {
      if (words[at] === flag) return words[at + 1] ?? "";
      if (flag.startsWith("--") && words[at].startsWith(`${flag}=`)) return words[at].slice(flag.length + 1);
    }
  }
  return undefined;
}

/** The message of a commit, from `-m`, `-F` or `--file`; null where it takes none from the call or cannot be read. */
function messageOf(rest: string[], cwd: string): string | null {
  const messages: string[] = [];
  for (let at = 0; at < rest.length; at += 1) {
    const word = rest[at];
    if (word === "-m" || word === "--message") messages.push(rest[at + 1] ?? "");
    else if (word.startsWith("--message=")) messages.push(word.slice("--message=".length));
    else if (/^-[a-zA-Z]*m$/.test(word) && word !== "-m") messages.push(rest[at + 1] ?? "");
  }
  if (messages.length) return messages.join("\n\n");
  const file = valueOf(rest, ["-F", "--file"]);
  return file === undefined ? null : fileText(file, cwd);
}

/** Whether a body ends with the pull request line: nothing after it but a link target, closing quotes and brackets, or a heredoc's end. */
export function endsWithPrLine(text: string): boolean {
  const at = text.search(PR_LINE);
  if (at < 0) return false;
  const after = text.slice(at).replace(PR_LINE, "");
  return /^[\s"')]*(?:EOF)?[\s"')]*$/.test(after);
}

/** The refusal for a commit's words, or null. */
function commitRefusal(rest: string[], cwd: string): string | null {
  if (rest.includes("--amend") && messageOf(rest, cwd) === null) return null;
  const message = messageOf(rest, cwd);
  if (message === null) return null;
  if (endsWithTrailer(message)) return null;
  return "A commit message ends with the session's trailer, `Co-Authored-By: Claude <model> <noreply@anthropic.com>`, the one the session's attribution gives " +
    "(RULE.DEVEX.WORKSPACE.756). Write the message to a file, end it with that line, and commit with `git commit -F <file> -- <paths>`.";
}

/** The refusal for a `gh pr create`'s words, or null. */
function prRefusal(rest: string[], cwd: string): string | null {
  if (valueOf(rest, ["-R", "--repo"]) === undefined)
    return "`gh pr create` without `--repo <org>/<repo>` opens the pull request on whatever repository the folder resolves to. Write `gh pr create --repo <org>/<repo> --head <branch>`, the repository long as `--repo`, the same spelling a merge takes (RULE.DEVEX.WORKSPACE.756, .775).";
  if (valueOf(rest, ["--head", "-H"]) === undefined)
    return "`gh pr create` without `--head <branch>` takes the branch the folder happens to be on. Name it with `--head` (RULE.DEVEX.WORKSPACE.756).";
  const file = valueOf(rest, ["--body-file", "-F"]);
  const inline = valueOf(rest, ["--body", "-b"]);
  const body = file !== undefined ? fileText(file, cwd) : inline ?? "";
  if (body === null) return null;
  if (endsWithPrLine(body)) return null;
  return "A pull request body ends with the line `🤖 Generated with [Claude Code]`, the one the session's attribution gives (RULE.DEVEX.WORKSPACE.756). " +
    "Write the body to a file that ends with it and pass `--body-file`.";
}

/** The refusal for a command, or null. */
export function refusal(command: string, cwd: string): string | null {
  for (const raw of segments(command)) {
    const words = program(raw);
    const rest = commitWords(words);
    if (rest) { const why = commitRefusal(rest, cwd); if (why) return why; continue; }
    if (words[0] === "gh" && words[1] === "pr" && words[2] === "create") { const why = prRefusal(words.slice(3), cwd); if (why) return why; }
  }
  return null;
}

export function checkSignature(payload: Payload): Verdict {
  if (payload.tool_name !== "Bash") return null;
  const command = payload.tool_input?.command;
  if (!command || !applies("", command)) return null;
  const why = refusal(command, payload.cwd ?? "");
  return why ? { deny: `Denied: ${why}` } : null;
}

if (runAlone("signature.ts")) {
  try { emit(checkSignature(readPayload())); } catch { /* never take the chain down */ }
  process.exit(0);
}
