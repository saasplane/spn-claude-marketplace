#!/usr/bin/env node
// RESTATES: spn-foundation docs/04-capabilities/01-devex/01-lifecycle/05-deliver.md § Runbooks (RULE.DEVEX.WORKSPACE.776), and
// docs/04-capabilities/01-devex/04-utils/01-spnutils/02-delivery.md § the floor's git and GitHub rules (RULE.DEVEX.WORKSPACE.775), and
// docs/04-capabilities/01-devex/01-lifecycle/05-deliver.md (RULE.DEVEX.FUNCTION.146: a flow with rules runs through spnutils, gh is for reading).
// The chapters are the source of truth; a rule change is edited there first, then here.
//
// Refuses a raw `gh pr create`, `gh pr merge` or `aws`, naming the `spnutils` form that runs the flow in its place, and a held act whose
// form's named parts are not written as written — a part missing, the parts out of order — naming the form, its runbook and step, and the
// allow rule. Every other option passes; the forms come from the runbook pages.
//
//   called by: events/pretooluse.ts, on a Bash call

import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { segments } from "../lib/command-reader.ts";
import { emit, readPayload, runAlone, workspaceRoot, type Payload, type Verdict } from "../lib/payload.ts";
import { loadRunbooks, runbookRoots, type Runbook } from "../lib/runbooks.ts";
import { readFloor, ruleMatches, type Floor } from "./command-shape.ts";

/**
 * The acts the hook holds: the pull request's two steps, whose form a runbook writes. `spnutils repo promote` and `repo backmerge` are
 * not held, since their branch is any permanent one; `git push` is not held, because its grant is a wildcard and its force is denied by
 * the settings; a release is not held yet.
 */
export const HELD = ["spnutils repo pr open", "spnutils repo pr merge"] as const;

/**
 * The raw calls a flow never runs as (RULE.DEVEX.FUNCTION.146), each with the `spnutils` form that runs it in its place. A call of one is
 * refused whatever its options, so no form of it runs; its help passes.
 */
export const RAW: Record<string, string> = {
  "gh pr create": "`spnutils repo pr open [--base <branch>] [--title \"…\"] [--body \"…\"]`, which pushes the branch checked out and names the repository from origin and the head explicitly (runbook `pr-and-merge`, step `open`); a promotion is `spnutils repo promote <to> [--from <branch>]` and a merge down `spnutils repo backmerge <branch>`",
  "gh pr merge": "`spnutils repo pr merge <n>`, which waits for the required checks and a review, merges by the base branch's method and says whether the base holds exactly the files of the tested commit (runbook `pr-and-merge`, step `merge`)",
  aws: "`spnutils infra`, the one way AWS is touched: a layer by `spnutils infra <layer> up|down|status`, a key by `spnutils infra config`",
};

/** The short spellings of the flags a form may name, each with the long one the form writes; one typed short is refused. */
const SHORT: Record<string, string> = { "-R": "--repo", "-H": "--head", "-m": "--merge", "-r": "--rebase", "-B": "--base" };

/** A written flag a form also takes in another word: a merge commit or a rebase. */
const EITHER: Record<string, string[]> = { "--merge": ["--merge", "--rebase"] };

/** A named part of a form: a flag with the value it takes, if any, or a positional value. */
type Part = { flag: string | null; value: ((word: string) => boolean) | null; text: string };

/** One written form: where it comes from, its text, the held act and its named parts; `valued` lists every flag of it that takes a value. */
export type Form = { runbook: string; step: string; rule: string | null; text: string; held: string; parts: Part[]; valued: Set<string> };

const ASSIGNMENT = /^[A-Za-z_][A-Za-z0-9_]*=/;
const escapeRegex = (text: string): string => text.replace(/[.+?^${}()|[\]\\*]/g, "\\$&");
const isFlag = (word: string): boolean => word.startsWith("-");
const isValue = (word: string): boolean => /^".*"$/.test(word) || word.includes("<");

/** A form's text split into words, a double-quoted part kept as one word with the `]` that may close it. */
const formWords = (text: string): string[] => text.match(/"[^"]*"\]?|\S+/g) ?? [];

/** What a written value matches: `"…"` any word, `<x>` any word that is no flag, `<a>/<b>` that shape. */
function valueTest(word: string): (typed: string) => boolean {
  if (/^".*"$/.test(word)) return () => true;
  if (/^<[^>]+>$/.test(word)) return (typed) => typed.length > 0 && !isFlag(typed);
  const body = word.split(/(<[^>]+>)/).map((part) => (/^<[^>]+>$/.test(part) ? "[^\\s/]+" : escapeRegex(part))).join("");
  // nosemgrep: javascript.lang.security.audit.detect-non-literal-regexp.detect-non-literal-regexp -- built from a runbook's own form, escaped
  const pattern = new RegExp(`^${body}$`);
  return (typed) => pattern.test(typed);
}

/**
 * The words of a command past its `NAME=value` words, with the options that come before a program's verb moved after it: `git -C <dir>`
 * and `-c <k=v>`, and a `gh -R <repo>` or `gh --repo <repo>` before `pr`. So the act is found however it is spelled.
 */
export function program(words: string[]): string[] {
  const at = words.findIndex((word) => !ASSIGNMENT.test(word));
  const rest = at < 0 ? [] : words.slice(at);
  const global = rest[0] === "git" ? /^-[Cc]$/ : rest[0] === "gh" ? /^(?:-R|--repo)$/ : null;
  if (!global) return rest;
  const moved: string[] = [];
  let next = 1;
  while (next < rest.length && global.test(rest[next])) { moved.push(rest[next], rest[next + 1] ?? ""); next += 2; }
  if (!moved.length) return rest;
  const verbs = rest[0] === "gh" ? 2 : 1;
  return [rest[0], ...rest.slice(next, next + verbs), ...moved, ...rest.slice(next + verbs)];
}

/** The held act a command's words begin with, or null. */
export function heldOf(words: string[]): string | null {
  const text = program(words).join(" ");
  return HELD.find((held) => text === held || text.startsWith(`${held} `)) ?? null;
}

/** A form's named parts: every written word outside a `[ … ]` part, a flag taking the value written after it. */
function formOf(book: Runbook, step: { id: string; rule: string | null; command: string }, held: string): Form {
  const words = program(formWords(step.command)).slice(held.split(" ").length);
  const parts: Part[] = [];
  const valued = new Set<string>();
  let depth = 0;
  for (let at = 0; at < words.length; at += 1) {
    const raw = words[at];
    const opens = raw.startsWith("[");
    const word = raw.replace(/^\[/, "").replace(/\]$/, "");
    const next = (words[at + 1] ?? "").replace(/\]$/, "");
    if (opens) depth += 1;
    if (isFlag(word) && next && isValue(next) && !words[at + 1].startsWith("[")) {
      valued.add(word);
      if (!depth) parts.push({ flag: word, value: valueTest(next), text: `${word} ${next}` });
      if (words[at + 1].endsWith("]")) depth = Math.max(0, depth - 1);
      at += 1;
    } else if (!depth) parts.push(isFlag(word) ? { flag: word, value: null, text: word } : { flag: null, value: valueTest(word), text: word });
    if (raw.endsWith("]") && depth) depth -= 1;
  }
  return { runbook: book.id, step: step.id, rule: step.rule, text: step.command, held, parts, valued };
}

/** Every written form of a held act, from the runbooks' steps. */
export function formsOf(runbooks: readonly Runbook[]): Form[] {
  const out: Form[] = [];
  for (const book of runbooks) for (const step of book.steps) {
    if (!step.command) continue;
    const held = heldOf(formWords(step.command));
    if (held) out.push(formOf(book, { id: step.id, rule: step.rule, command: step.command }, held));
  }
  return out;
}

/** What a typed command leaves out or misspells of a form's named parts, as one clause, or null where every part is written as written. */
export function departure(form: Form, typed: string[]): string | null {
  const rest = typed.slice(form.held.split(" ").length);
  const short = rest.find((word) => SHORT[word] && form.parts.some((part) => part.flag === SHORT[word] || EITHER[part.flag ?? ""]?.includes(SHORT[word])));
  if (short) return `\`${short}\` is written \`${SHORT[short]}\``;
  // The positional words: none that is a flag, or the value of a flag the form says takes one.
  const positional: string[] = [];
  for (let at = 0; at < rest.length; at += 1) {
    if (isFlag(rest[at])) { if (form.valued.has(rest[at])) at += 1; continue; }
    positional.push(rest[at]);
  }
  let place = -1;
  let nth = 0;
  for (const part of form.parts) {
    if (part.flag === null) {
      const word = positional[nth];
      nth += 1;
      if (word === undefined || !part.value!(word)) return `\`${part.text}\` is missing`;
      continue;
    }
    const names = EITHER[part.flag] ?? [part.flag];
    const at = rest.findIndex((word, index) => index > place && names.includes(word));
    if (at < 0) return rest.some((word) => names.includes(word) || word.startsWith(`${part.flag}=`))
      ? `\`${part.text}\` is out of the written order, or written with \`=\`` : `\`${part.text}\` is missing`;
    if (part.value && !part.value(rest[at + 1] ?? "")) return `\`${part.text}\` has no value of that shape`;
    place = part.value ? at + 1 : at;
  }
  return null;
}

/** The allow rules that name a held act, as the workspace's settings write them. */
function allowedFor(floor: Floor, held: string): string[] {
  return floor.allow.filter((rule) => rule === held || rule.startsWith(`${held} `) || rule.startsWith(`${held}:`));
}

/**
 * The verdict for a command: a refusal where a held act departs from every form its runbooks write, a note where it keeps a form
 * but matches no allow rule the settings write for it, else null.
 */
export function formVerdict(command: string, forms: readonly Form[], floor: Floor): Verdict {
  for (const words of segments(command)) {
    const typed = program(words);
    const text = typed.join(" ");
    const raw = Object.keys(RAW).find((name) => text === name || text.startsWith(`${name} `));
    if (raw && !typed.includes("--help") && !typed.includes("-h"))
      return { deny: `Denied: \`${raw}\` is not run raw: a flow with rules runs through \`spnutils\`, and \`gh\` is for reading (RULE.DEVEX.FUNCTION.146). In its place, run ${RAW[raw]}.` };
    const held = heldOf(typed);
    if (!held || typed.includes("--help") || typed.includes("-h")) continue;
    const own = forms.filter((form) => form.held === held);
    if (!own.length) continue;
    const allowed = allowedFor(floor, held);
    const named = allowed.length ? ` The allow list names it as ${allowed.map((rule) => `\`${rule}\``).join(", ")}.` : "";
    const faults = own.map((form) => departure(form, typed));
    if (faults.some((fault) => fault === null)) {
      if (allowed.length && !allowed.some((rule) => ruleMatches(rule, typed.join(" "))))
        return { note: `\`${typed.join(" ")}\` keeps its runbook's form but matches no allow rule, so it will be asked about.${named}` };
      continue;
    }
    const written = own.map((form, at) => `\`${form.text}\` (runbook \`${form.runbook}\`, step \`${form.step}\`${form.rule ? `, ${form.rule}` : ""}: ${faults[at]})`);
    return { deny: `Denied: \`${typed.join(" ")}\` is not the form the runbook writes (RULE.DEVEX.WORKSPACE.776). ` +
      `Write it as ${[...new Set(written)].join(", or ")}. The form's named parts are written as written; other options the command accepts may follow.${named} ` +
      "Never a variant: where the written form cannot run, raise it with the developer." };
  }
  return null;
}

/** Whether a command could be a raw call or a held act: a regular expression over the text, so every other call stops here. */
export function applies(_path: string, command: string): boolean {
  return /\bgh\b[^;&|\n]*\bpr\s+(?:create|merge)\b|\bspnutils\s+repo\s+pr\s+(?:open|merge)\b|(?:^|[\s;&|(])aws(?:\s|$)/.test(command);
}

/** The folder of runbooks this plugin carries, found up from this file in the source and in the bundle alike; a warning where none is found. */
export function ownRunbooks(from: string = dirname(fileURLToPath(import.meta.url))): string[] {
  let dir = from;
  for (let up = 0; up < 5; up += 1, dir = dirname(dir))
    if (existsSync(join(dir, "refs", "runbooks"))) return [join(dir, "refs", "runbooks")];
  process.stderr.write(`runbook-form: no refs/runbooks above ${from}, so the plugin's own runbook forms are not read\n`);
  return [];
}

export function checkRunbookForm(payload: Payload): Verdict {
  if (payload.tool_name !== "Bash") return null;
  const command = payload.tool_input?.command;
  if (!command || !applies("", command)) return null;
  // A raw call is refused with no runbook read; a held act with no form read passes.
  const forms = formsOf(loadRunbooks([...ownRunbooks(), ...runbookRoots()]));
  const root = workspaceRoot(payload.cwd ?? process.cwd());
  return formVerdict(command, forms, root ? readFloor(root) : { allow: [], ask: [], deny: [] });
}

if (runAlone("runbook-form.ts")) {
  try { emit(checkRunbookForm(readPayload())); } catch { /* never take the chain down */ }
  process.exit(0);
}
