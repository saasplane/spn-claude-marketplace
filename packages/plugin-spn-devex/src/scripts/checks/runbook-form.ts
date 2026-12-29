#!/usr/bin/env node
// RESTATES: spn-foundation docs/04-capabilities/01-devex/01-lifecycle/05-deliver.md § Runbooks (RULE.DEVEX.WORKSPACE.776), and
// docs/04-capabilities/01-devex/04-utils/01-spnutils/02-delivery.md § A merge is written in one form (RULE.DEVEX.WORKSPACE.775).
// The chapters are the source of truth; a rule change is edited there first, then here.
//
// Refuses an act that leaves the machine, written in a form no runbook step writes, and names the step's form, its runbook and the allow
// rule for the same command. The forms are read from the runbook pages the plugins carry; it matches text and runs nothing.
//
//   called by: events/pretooluse.ts, on a Bash call

import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { segments } from "../lib/command-reader.ts";
import { emit, readPayload, runAlone, workspaceRoot, type Payload, type Verdict } from "../lib/payload.ts";
import { loadRunbooks, runbookRoots, type Runbook } from "../lib/runbooks.ts";
import { readFloor, type Floor } from "./command-shape.ts";

/** The acts the hook holds to their written form: the ones that leave the machine. A release is not among them yet. */
export const HELD = ["gh pr create", "gh pr merge", "git push", "spnutils repo promote"] as const;

/** One written form: the runbook and step it comes from, its text, and what its words match. */
export type Form = { runbook: string; step: string; rule: string | null; text: string; held: string; items: Item[] };
type Item = { kind: "word"; test: (word: string) => boolean } | { kind: "optional"; items: Item[] };

const ASSIGNMENT = /^[A-Za-z_][A-Za-z0-9_]*=/;
const escapeRegex = (text: string): string => text.replace(/[.+?^${}()|[\]\\*]/g, "\\$&");

/** A form's text split into words, a double-quoted part kept as one word. */
function formWords(text: string): string[] {
  return text.match(/"[^"]*"|\S+/g) ?? [];
}

/** What one written word matches: a literal itself, `"…"` any one word, `<x>` one word that is no flag, `<a>/<b>` that shape. */
function wordTest(word: string): (typed: string) => boolean {
  if (/^".*"$/.test(word)) return () => true;
  if (/^<[^>]+>$/.test(word)) return (typed) => typed.length > 0 && !typed.startsWith("-");
  if (!word.includes("<")) return (typed) => typed === word;
  const body = word.split(/(<[^>]+>)/).map((part) => (/^<[^>]+>$/.test(part) ? "[^\\s/]+" : escapeRegex(part))).join("");
  // nosemgrep: javascript.lang.security.audit.detect-non-literal-regexp.detect-non-literal-regexp -- built from a runbook's own form, escaped
  const pattern = new RegExp(`^${body}$`);
  return (typed) => pattern.test(typed) && !typed.startsWith("-");
}

/** A form's words read into items: a word, or a `[ … ]` part that may be left out. */
function itemsOf(words: string[]): Item[] {
  const out: Item[] = [];
  for (let at = 0; at < words.length; at += 1) {
    const word = words[at];
    if (!word.startsWith("[")) { out.push({ kind: "word", test: wordTest(word) }); continue; }
    const inner: string[] = [];
    let end = at;
    for (; end < words.length; end += 1) {
      inner.push(words[end]);
      if (words[end].endsWith("]")) break;
    }
    inner[0] = inner[0].slice(1);
    inner[inner.length - 1] = inner[inner.length - 1].replace(/\]$/, "");
    out.push({ kind: "optional", items: itemsOf(inner.filter(Boolean)) });
    at = end;
  }
  return out;
}

/** Whether typed words match a form's items, whole. */
function matches(items: Item[], words: string[]): boolean {
  if (!items.length) return !words.length;
  const [first, ...rest] = items;
  if (first.kind === "optional") return matches([...first.items, ...rest], words) || matches(rest, words);
  return words.length > 0 && first.test(words[0]) && matches(rest, words.slice(1));
}

/** The words of a command past its `NAME=value` words. */
const program = (words: string[]): string[] => words.slice(words.findIndex((word) => !ASSIGNMENT.test(word)) >>> 0);

/** The held act a command's words begin with, or null. */
export function heldOf(words: string[]): string | null {
  const text = program(words).join(" ");
  return HELD.find((held) => text === held || text.startsWith(`${held} `)) ?? null;
}

/** Every written form of a held act, from the runbooks' steps. */
export function formsOf(runbooks: readonly Runbook[]): Form[] {
  const out: Form[] = [];
  for (const book of runbooks) for (const step of book.steps) {
    if (!step.command) continue;
    const words = program(formWords(step.command));
    const held = heldOf(words);
    if (held) out.push({ runbook: book.id, step: step.id, rule: step.rule, text: step.command, held, items: itemsOf(words) });
  }
  return out;
}

/** The allow rules that name a held act, as the workspace's settings write them. */
function allowedFor(floor: Floor, held: string): string[] {
  return floor.allow.filter((rule) => rule === held || rule.startsWith(`${held} `) || rule.startsWith(`${held}:`));
}

/** The refusal for a command, or null: a held act, typed in no form a runbook writes for it, where some runbook writes one. */
export function formRefusal(command: string, forms: readonly Form[], floor: Floor): string | null {
  for (const typed of segments(command)) {
    const words = program(typed);
    const held = heldOf(words);
    if (!held || words.slice(held.split(" ").length).some((word) => word === "--help" || word === "-h")) continue;
    const own = forms.filter((form) => form.held === held);
    if (!own.length || own.some((form) => matches(form.items, words))) continue;
    const written = own.map((form) => `\`${form.text}\` (runbook \`${form.runbook}\`, step \`${form.step}\`${form.rule ? `, ${form.rule}` : ""})`);
    const allowed = allowedFor(floor, held);
    return `Denied: \`${words.join(" ")}\` is a runbook step written in another form, so no grant may match it (RULE.DEVEX.WORKSPACE.776). ` +
      `Write it as the runbook does — ${[...new Set(written)].join(", or ")}: each placeholder filled, the flags long and in that order, nothing added. ` +
      (allowed.length ? `The allow list names it as ${allowed.map((rule) => `\`${rule}\``).join(", ")}. ` : "") +
      "Never a variant: where the written form cannot run, raise it with the developer.";
  }
  return null;
}

/** Whether a command could be a held act: a regular expression over the text, so every other call stops here. */
export function applies(_path: string, command: string): boolean {
  return /\bgh\s+pr\s+(?:create|merge)\b|\bgit\s+push\b|\bspnutils\s+repo\s+promote\b/.test(command);
}

/** The folder of runbooks this plugin carries, found up from this file in the source and in the bundle alike. */
function ownRunbooks(): string[] {
  let dir = dirname(fileURLToPath(import.meta.url));
  for (let up = 0; up < 5; up += 1, dir = dirname(dir))
    if (existsSync(join(dir, "refs", "runbooks"))) return [join(dir, "refs", "runbooks")];
  return [];
}

export function checkRunbookForm(payload: Payload): Verdict {
  if (payload.tool_name !== "Bash") return null;
  const command = payload.tool_input?.command;
  if (!command || !applies("", command)) return null;
  const forms = formsOf(loadRunbooks([...ownRunbooks(), ...runbookRoots()]));
  if (!forms.length) return null;
  const root = workspaceRoot(payload.cwd ?? process.cwd());
  const why = formRefusal(command, forms, root ? readFloor(root) : { allow: [], ask: [], deny: [] });
  return why ? { deny: why } : null;
}

if (runAlone("runbook-form.ts")) {
  try { emit(checkRunbookForm(readPayload())); } catch { /* never take the chain down */ }
  process.exit(0);
}
