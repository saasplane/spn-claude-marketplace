#!/usr/bin/env node
// RESTATES: spn-foundation RULE.DEVEX.WORKSPACE.314, .756, .757 and .213, which say a window commits its own files by path
// and never touches a peer's work, that a commit limited to paths during a merge names `-i`, that workflows, code owners, the
// deploy file and the debug folders are never committed, and that the workspace's `.spndevex` is committed locally and never
// pushed. The chapters are the source of truth; a rule change is edited there first, then here.
//
// THE COMMAND IS READ WITH ITS QUOTED STRINGS, `$( ... )` BODIES AND HEREDOC BODIES TAKEN OUT, and only a `git` that is the first word of
// a part counts: a `-m` message of several lines, or one holding `;`, `|` or `&`, cuts nothing before the `--` that names the paths, and
// the words `git commit` inside a `grep` or `echo` argument are not a commit.
//
// Refuses what commits or carries more than the window's own files: `git add -A` and `git add .`, a `git commit` with no path after it
// (unless the command names every deletion the index holds), `git stash`, and `--pathspec-from-file`, whose paths sit in a file nobody
// reads back. It refuses a path of a file that is never committed (a workflow, the code owners, `deploy.yml`, a `.debug/` folder),
// a commit limited to paths while a merge is under way, and `git push` or `git remote add` when the command runs inside `.spndevex`,
// which has no remote.
//
// A REFUSAL, BECAUSE EACH OF THESE CANNOT BE TAKEN BACK BY THE WINDOW THAT RUNS IT. A peer window's files
// swept into a commit, or its work stashed away, are lost to that window without a word. Its fast path is
// one regular expression over the command, so every call that is not one of these pays that and stops.
//
//   called by: events/pretooluse.ts, on a Bash call

import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { emit, readPayload, runAlone, type Payload, type Verdict } from "../lib/payload.ts";

/** A `git` word and the subcommand that follows it, past the options git takes before it. */
const GIT = String.raw`\bgit\b(?:\s+-C\s+(?:"[^"]*"|'[^']*'|\S+))?`;

/** A `git` that is the first word of a part, past any `NAME=value` words before it. */
const FIRST = String.raw`^(?:\w+=\S*\s+)*`;
const ADD_ALL = new RegExp(`${FIRST}${GIT}\\s+add\\s+(?:\\S+\\s+)*?(?:-A|--all|\\.)(?=\\s|$)`);
const STASH = new RegExp(`${FIRST}${GIT}\\s+stash\\b`);
const COMMIT = new RegExp(`${FIRST}${GIT}\\s+commit\\b(.*)$`);
const ANY = new RegExp(`${GIT}\\s+(?:add|stash|commit|push|remote|checkout|switch|branch)\\b`);
/** A branch a command makes or pushes: `git checkout -b|-B`, `git switch -c|-C`, `git branch <name>` or `git push <remote> <name>`; the name is its last word that holds a `/`. */
const BRANCH_MAKE = new RegExp(`${FIRST}${GIT}\\s+(?:checkout\\s+-[bB]|switch\\s+-[cC]|branch|push)\\b(.*)$`);
const REMOTE_OUT = new RegExp(`${FIRST}${GIT}\\s+(?:push|remote\\s+add)\\b`);

/**
 * The command with what is not a command taken out: each quoted string becomes an empty pair of quotes, each `$( ... )` body becomes
 * `$()`, each backtick body becomes an empty pair, and each heredoc body is dropped. What is left is the command's own words, so a
 * `;`, `|` or `&` inside a message cuts nothing, and a path after `--` stays a word.
 *
 * @param inBody  scanning inside a `$( ... )`: stop at the `)` that closes it
 */
function scan(text: string, from: number, inBody: boolean): { out: string; end: number } {
  let out = "";
  let depth = 0;
  const pending: string[] = [];
  let at = from;
  while (at < text.length) {
    const c = text[at];
    if (c === "\\") { out += text.slice(at, at + 2); at += 2; continue; }
    if (c === "'") { const close = text.indexOf("'", at + 1); out += "''"; at = close < 0 ? text.length : close + 1; continue; }
    if (c === '"') {
      at += 1;
      while (at < text.length && text[at] !== '"') {
        if (text[at] === "\\") at += 2;
        else if (text[at] === "$" && text[at + 1] === "(") at = scan(text, at + 2, true).end;
        else at += 1;
      }
      out += '""'; at += 1; continue;
    }
    if (c === "`") { const close = text.indexOf("`", at + 1); out += "``"; at = close < 0 ? text.length : close + 1; continue; }
    if (c === "$" && text[at + 1] === "(") { out += "$()"; at = scan(text, at + 2, true).end; continue; }
    if (c === "<" && text[at + 1] === "<" && text[at + 2] !== "<") {
      const word = /^<<-?\s*(?:'([^']+)'|"([^"]+)"|\\?([A-Za-z0-9_]+))/.exec(text.slice(at));
      if (word) { pending.push(word[1] ?? word[2] ?? word[3]); out += "<<"; at += word[0].length; continue; }
    }
    if (c === "\n" && pending.length) {
      out += "\n"; at += 1;
      for (const delimiter of pending.splice(0)) {
        while (at < text.length) {
          const stop = text.indexOf("\n", at);
          const line = text.slice(at, stop < 0 ? text.length : stop);
          at = stop < 0 ? text.length : stop + 1;
          if (line.trim() === delimiter) break;
        }
      }
      continue;
    }
    if (inBody) {
      if (c === "(") depth += 1;
      else if (c === ")") { if (depth === 0) return { out, end: at + 1 }; depth -= 1; }
    }
    out += c; at += 1;
  }
  return { out, end: text.length };
}

/** The parts of a command, each with its quoted strings, bodies and heredocs taken out, cut at `;`, `|`, `&` and line breaks. */
function partsOf(command: string): string[] {
  return scan(command, 0, false).out.split(/[;|&\n]/).map((part) => part.trim()).filter(Boolean);
}

/** Whether a command could be one of these: a regular expression over the text, so every other call pays that and stops. */
export function applies(_path: string, command: string): boolean {
  return ANY.test(command);
}

/** Whether a `git commit` names its files after `--`, or takes the index it is given. `-m "…"` alone commits what is staged. */
function commitNamesPaths(rest: string): boolean {
  return /\s--\s+\S/.test(rest) || /(?:^|\s)-\w*o\b/.test(rest);
}

/** The paths the index deletes against HEAD, when it holds deletions only; null where it holds any other change, none, or cannot be read. */
function stagedDeletions(cwd: string): string[] | null {
  try {
    const rows = execFileSync("git", ["diff", "--cached", "--name-status", "--no-renames", "-z", "HEAD"], { cwd: cwd || undefined, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], timeout: 5000 }).split("\0").filter(Boolean);
    const paths: string[] = [];
    for (let i = 0; i + 1 < rows.length; i += 2) { if (rows[i] !== "D") return null; paths.push(rows[i + 1]); }
    return paths.length ? paths : null;
  } catch { return null; }
}

/** Whether a pathless commit takes only staged deletions and the command names every one of them: the case-only rename of a file on a case-insensitive disk, where `git commit -- Old.ts` finds `OLD.ts` and skips the staged deletion. */
function namesEveryDeletion(command: string, cwd: string): boolean {
  const deleted = stagedDeletions(cwd);
  if (!deleted) return false;
  const words = new Set(command.split(/\s+/).map((word) => word.replace(/^["']|["']$/g, "")));
  return deleted.every((path) => words.has(path));
}

const IN_SPNDEVEX = /(?:^|[\s"'\\/])\.spndevex(?:[\s"'\\/]|$)/;

/**
 * Whether a push or remote add runs inside `.spndevex`, judged by the folder the command runs in: the session's folder moved by each `cd` before it,
 * and a `git -C <folder>` on the command itself. The folder the session started in does not decide: a helper started from the workstream notes
 * pushes from a repository worktree. A `-C` folder in quotes cannot be read from the parts, so the words of the whole command decide there.
 */
function remoteOutInSpndevex(parts: string[], command: string, cwd: string): boolean {
  let dir = cwd || process.cwd();
  for (const part of parts) {
    const cd = /^(?:\w+=\S*\s+)*cd\s+(\S+)/.exec(part);
    if (cd && cd[1] !== '""') { dir = resolve(dir, cd[1]); continue; }
    if (!REMOTE_OUT.test(part)) continue;
    const named = /\bgit\s+-C\s+(?:"([^"]*)"|'([^']*)'|(\S+))/.exec(part);
    const given = named ? (named[3] ?? "") : "";
    if (named && !given) { if (IN_SPNDEVEX.test(command)) return true; continue; }
    if (IN_SPNDEVEX.test(given ? resolve(dir, given) : dir)) return true;
  }
  return false;
}

/** Files never committed (RULE.DEVEX.WORKSPACE.757): workflows, code owners, the deploy file and the debug folders. */
const NEVER_COMMITTED: ReadonlyArray<{ found: RegExp; name: string }> = [
  { found: /(?:^|\/)\.github\/workflows\//, name: ".github/workflows/*" },
  { found: /(?:^|\/)\.github\/CODEOWNERS$/, name: ".github/CODEOWNERS" },
  { found: /(?:^|\/)deploy\.yml$/, name: "deploy.yml" },
  { found: /(?:^|\/)apps\/service-platform-ts\/\.debug(?:\/|$)/, name: "apps/service-platform-ts/.debug/" },
  { found: /(?:^|\/)\.debug(?:\/|$)/, name: ".debug/" },
];
const ADD_PART = new RegExp(`${FIRST}${GIT}\\s+add\\b(.*)$`);

/** The paths a part names: after `add`, or after the `--` of a commit; flags are not paths. */
function pathsOf(part: string): string[] {
  const add = ADD_PART.exec(part);
  if (add) return add[1].split(/\s+/).filter((word) => word && !word.startsWith("-"));
  const commit = COMMIT.exec(part);
  if (!commit) return [];
  const at = commit[1].search(/\s--(?:\s|$)/);
  return at < 0 ? [] : commit[1].slice(at + 3).split(/\s+/).filter(Boolean);
}

/** Whether a merge is under way in the folder: `MERGE_HEAD` exists in its git folder. */
function mergeUnderWay(cwd: string): boolean {
  try {
    const where = execFileSync("git", ["rev-parse", "--git-path", "MERGE_HEAD"], { cwd: cwd || undefined, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], timeout: 5000 }).trim();
    return where !== "" && existsSync(resolve(cwd || process.cwd(), where));
  } catch { return false; }
}

/** The refusal for a command, or null. */
export function refusal(command: string, cwd: string): string | null {
  const parts = partsOf(command);
  for (const part of parts) {
    const name = BRANCH_MAKE.exec(part)?.[1].split(/\s+/).map((word) => word.replace(/^["']|["']$/g, "").replace(/^\+/, "").replace(/^[^:]*:/, "")).filter((word) => /^[\w.-]+\/[\w./-]+$/.test(word)).pop();
    if (name !== undefined && /^ws\//.test(name))
      return `\`${name}\`: a workstream's records live on \`feat/<nnn>-<subject>\`, the branch every repository uses for it; there is no \`ws/*\` branch (RULE.DEVEX.WORKSPACE.314).`;
    if (name !== undefined && /^(?:feat|fix|hotfix)\//i.test(name) && /[A-Z]/.test(name))
      return `\`${name}\`: a branch name is all lowercase, \`feat/<nnn>-<subject>\`, \`feat/<nnn>-<subject>-<login>\`, \`fix/<nnn>-<subject>\` or \`hotfix/<subject>\` (RULE.DEVEX.WORKSPACE.314).`;
  }
  if (parts.some((part) => ADD_ALL.test(part)))
    return "`git add -A` and `git add .` stage every file in the checkout, including a peer window's. Name your own files: `git add <path> …`, or commit them with `git commit -m \"…\" -- <path> …` (RULE.DEVEX.WORKSPACE.314).";
  if (parts.some((part) => STASH.test(part)))
    return "`git stash` sets aside the whole checkout, including a peer window's unfinished work. Commit your own files by path instead (RULE.DEVEX.WORKSPACE.314).";
  const commits = parts.map((part) => COMMIT.exec(part)).filter((found): found is RegExpExecArray => found !== null);
  if (commits.some((found) => !commitNamesPaths(found[1])) && !namesEveryDeletion(command, cwd))
    return "A `git commit` with no path commits whatever is staged, and a peer window may have staged it. Name your files on the commit itself: `git commit -m \"…\" -- <path> …` (RULE.DEVEX.WORKSPACE.314).";
  if (parts.some((part) => /\s--pathspec-from-file\b/.test(part)))
    return "`--pathspec-from-file` names its paths in a file nobody reads back. Name each path on the command: `git add <path> …`, `git commit -F <file> -- <path> …` (RULE.DEVEX.WORKSPACE.314).";
  for (const part of parts)
    for (const path of pathsOf(part)) {
      const never = NEVER_COMMITTED.find((one) => one.found.test(path));
      if (never) return `\`${path}\` is never committed: ${never.name} stays out of every commit (RULE.DEVEX.WORKSPACE.757).`;
    }
  if (commits.some((found) => /\s--(?:\s|$)/.test(found[1]) && !/(?:^|\s)(?:-\w*i\w*|--include)(?=\s|$)/.test(found[1])) && mergeUnderWay(cwd))
    return "A merge is under way, and git refuses a commit limited to paths during one. Finish it with `git commit -i -F <file> -- <paths>` (RULE.DEVEX.WORKSPACE.756).";
  if (remoteOutInSpndevex(parts, command, cwd))
    return "`.spndevex` is local git: commit there by path, and never add a remote to it or push it (RULE.DEVEX.WORKSPACE.213).";
  return null;
}

export function checkCommitByPath(payload: Payload): Verdict {
  if (payload.tool_name !== "Bash") return null;
  const command = payload.tool_input?.command;
  if (!command || !applies("", command)) return null;
  const why = refusal(command, payload.cwd ?? "");
  return why ? { deny: `Denied: ${why}` } : null;
}

if (runAlone("commit-by-path.ts")) {
  try { emit(checkCommitByPath(readPayload())); } catch { /* never take the chain down */ }
  process.exit(0);
}
