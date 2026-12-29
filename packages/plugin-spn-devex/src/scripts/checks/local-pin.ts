#!/usr/bin/env node
// RESTATES: spn-foundation docs/04-capabilities/01-devex/01-lifecycle/05-deliver.md § Local releases (RULE.DEVEX.FUNCTION.143, the
// `local-pin` row of RULE.DEVEX.FUNCTION.134's guards). The chapter is the source of truth; a rule change is edited there first, then here.
//
// Refuses an act that leaves the machine while the commits it carries pin a local build. Nobody else has this machine's store, so a
// `-local` version or a machine-store path that reaches a branch others build on, a pull request, a merge, a promotion, a merge down or
// a cloud command breaks every build but this one.
//
// WHAT IS LEAVING, NEVER THE WORKING TREE. A local switch (`spnutils apps pins switch --to local`) is an uncommitted change to the
// manifests while a workstream iterates, and the feature branch's own commits are still pushed for safety; so the check reads the
// manifests as `HEAD` holds them, which is what a push, a pull request or a merge carries, and never the working tree. An uncommitted
// switch passes; a committed one is refused. A repository with no manifest passes, and so does any call git cannot answer.
//
//   called by: events/pretooluse.ts, on a Bash call

import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
import { segments } from "../lib/command-reader.ts";
import { emit, readPayload, runAlone, type Payload, type Verdict } from "../lib/payload.ts";

const RULE = "RULE.DEVEX.FUNCTION.143";

/** A local build as a manifest names it: a `<x.y.z>-local.<n>` version, or a path into the machine store. */
// POSIX classes only: `git grep -E` reads the source, and has no `\d`.
export const LOCAL_BUILD = /[0-9]+\.[0-9]+\.[0-9]+-local\.[0-9]+|\.saasplane\/state\/store\//;

/** The manifests a package manager reads: every `package.json`, the workspace file and the lockfile. */
const MANIFESTS = ["package.json", "**/package.json", "pnpm-workspace.yaml", "pnpm-lock.yaml"];

/** A folder whose manifests are a test's fixtures, never what the repository installs. */
const FIXTURE = /(?:^|\/)(?:node_modules|tests?|fixtures|__fixtures__)\//;

/** Options of `git` itself, before the subcommand, that take the next word. */
const GIT_VALUED = new Set(["-C", "-c", "--git-dir", "--work-tree", "--namespace"]);

/** One act that leaves the machine, with the folder it runs in and the words it was typed as. */
export type Leaving = { dir: string; act: string };

/** Whether a command could be an act that leaves the machine: a regular expression over the text, so every other call stops here. */
export function applies(_path: string, command: string): boolean {
  return /\bgit\b[^|;&\n]*\bpush\b|\bgh\b[^;&|\n]*\bpr\s+(?:create|merge)\b|\bspnutils\s+repo\s+(?:pr\s+(?:open|merge)|promote|backmerge)\b|--cloud\b/.test(command);
}

/** Every act of a command that leaves the machine, each with its folder, which a `cd` or a `git -C` moves. A dry run leaves nothing. */
export function leavingOf(command: string, cwd: string): Leaving[] {
  const out: Leaving[] = [];
  let dir = cwd;
  for (const words of segments(command)) {
    let at = 0;
    while (at < words.length && /^[A-Za-z_][A-Za-z0-9_]*=/.test(words[at])) at += 1;
    const rest = words.slice(at);
    if (rest[0] === "cd" && rest[1]) { dir = resolve(dir, rest[1]); continue; }
    if (rest.includes("--dry-run") || rest.includes("--help")) continue;
    if (rest[0] === "git") {
      let next = 1;
      let where = dir;
      while (next < rest.length && rest[next].startsWith("-")) {
        if (rest[next] === "-C" && rest[next + 1]) where = resolve(where, rest[next + 1]);
        next += GIT_VALUED.has(rest[next]) ? 2 : 1;
      }
      if (rest[next] === "push" && !rest.includes("-n")) out.push({ dir: where, act: "push" });
      continue;
    }
    const text = rest.join(" ");
    if (/^gh\b.*\bpr\s+create\b|^spnutils\s+repo\s+pr\s+open\b/.test(text)) out.push({ dir, act: "pull request" });
    else if (/^gh\b.*\bpr\s+merge\b|^spnutils\s+repo\s+pr\s+merge\b/.test(text)) out.push({ dir, act: "merge" });
    else if (/^spnutils\s+repo\s+promote\b/.test(text)) out.push({ dir, act: "promotion" });
    else if (/^spnutils\s+repo\s+backmerge\b/.test(text)) out.push({ dir, act: "merge down" });
    else if (rest.includes("--cloud")) out.push({ dir, act: "cloud command" });
  }
  return out;
}

/** Runs git in a folder and returns its output; a failure throws, and the check then lets the call through. */
function git(dir: string, args: string[]): string {
  return execFileSync("git", ["-C", dir, ...args], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024, stdio: ["ignore", "pipe", "ignore"] });
}

/** Each manifest `HEAD` holds that names a local build, with the first such line, or none. Null where git cannot read the folder. */
export function localPinsAt(dir: string): Array<{ file: string; line: string }> | null {
  let top: string;
  try { top = git(dir, ["rev-parse", "--show-toplevel"]).trim(); } catch { return null; }
  if (!top) return null;
  let found: string;
  // `git grep` over the committed tree: what a push or a merge carries, and nothing staged or in the working tree.
  try { found = git(top, ["grep", "-n", "-I", "-E", LOCAL_BUILD.source, "HEAD", "--", ...MANIFESTS]); } catch { return []; }
  const out = new Map<string, string>();
  for (const raw of found.split("\n").filter(Boolean)) {
    // `HEAD:<file>:<line>:<text>`
    const match = /^HEAD:(.+?):\d+:(.*)$/.exec(raw);
    if (!match || FIXTURE.test(match[1]) || out.has(match[1])) continue;
    out.set(match[1], match[2].trim().slice(0, 160));
  }
  return [...out].map(([file, line]) => ({ file, line }));
}

/** The refusal for an act whose commits pin a local build, naming the files and the switch-back. */
export function refusalOf(act: string, pins: ReadonlyArray<{ file: string; line: string }>): string {
  const named = pins.map((pin) => `${pin.file} (\`${pin.line}\`)`).join(", ");
  return `Denied: the commits this ${act} carries pin a local build: ${named}. Nobody else has this machine's store. ` +
    "Release each producer to the registry in chain order, then run `spnutils apps pins switch --to registry` here and commit the pins by path " +
    `(${RULE}; the runbook local-release-loop). A local switch is never committed.`;
}

export function checkLocalPin(payload: Payload): Verdict {
  if (payload.tool_name !== "Bash") return null;
  const command = payload.tool_input?.command;
  if (!command || !applies("", command)) return null;
  for (const leaving of leavingOf(command, payload.cwd ?? process.cwd())) {
    const pins = localPinsAt(leaving.dir);
    if (pins?.length) return { deny: refusalOf(leaving.act, pins) };
  }
  return null;
}

if (runAlone("local-pin.ts")) {
  try { emit(checkLocalPin(readPayload())); } catch { /* never take the chain down */ }
  process.exit(0);
}
