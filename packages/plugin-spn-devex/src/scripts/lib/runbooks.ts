// RESTATES: spn-foundation docs/02-constructs/01-devex/01-lifecycle/07-operate.md § Runbooks — one construct for every recurring moment
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// The runbooks the installed plugins carry, read from the heads of their pages. A runbook is a page of the book, copied byte for byte into the
// plugin that owns it under `refs/runbooks/`; this reads those copies and authors nothing. `spn-devex runbook list|show` print them, and the hooks
// name one at its moment through `momentOf` and `runbookLine`.

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { resolve } from "node:path";
import { closing, moves } from "../checks/split-plan.ts";
import { eventWorkspace, type Payload } from "./payload.ts";
import { alreadyTold } from "./window.ts";
import { type Places, refRoots } from "./work-map.ts";

export type RunbookStep = { id: string; do: string; command: string | null; rule: string | null };
export type Runbook = {
  id: string; title: string; stage: string; owner: string; version?: number;
  triggers: string[]; steps: RunbookStep[];
  doneWhen: { check: string | null; artifact: string | null };
  blocking: boolean; trust: boolean;
  /** The page the head came from. */
  file: string;
};

/** The plugins whose references a runbook may sit in (`PLUGIN_OF` in work-map.ts names the same four, and this plugin). */
const PLUGINS = ["devex", "apps", "surface", "infra"];

/** The head of a runbook page, or null where it has none that reads. */
export function parseRunbook(text: string, file: string): Runbook | null {
  const found = /^<!-- spn:runbook\s*\n([\s\S]*?)\n-->/.exec(text);
  if (!found) return null;
  try {
    const head = JSON.parse(found[1]) as Partial<Runbook>;
    if (typeof head.id !== "string" || typeof head.title !== "string" || !Array.isArray(head.triggers) || !Array.isArray(head.steps)) return null;
    return {
      id: head.id, title: head.title, stage: String(head.stage ?? ""), owner: String(head.owner ?? ""), version: head.version,
      triggers: head.triggers.map(String), steps: head.steps as RunbookStep[],
      doneWhen: { check: head.doneWhen?.check ?? null, artifact: head.doneWhen?.artifact ?? null },
      blocking: head.blocking === true, trust: head.trust === true, file,
    };
  } catch { return null; }
}

/** The folders that hold runbook pages: every installed plugin's `refs/runbooks`, and the checkout's, where `places` names one. */
export function runbookRoots(places: Places = {}): string[] {
  const out: string[] = [];
  for (const plugin of PLUGINS) for (const dir of refRoots(plugin, places)) {
    const at = join(dir, "runbooks");
    if (existsSync(at) && !out.includes(at)) out.push(at);
  }
  return out;
}

/** Every runbook the roots hold, once for each id (the first root wins), sorted by id. */
export function loadRunbooks(roots: readonly string[] = runbookRoots()): Runbook[] {
  const byId = new Map<string, Runbook>();
  for (const root of roots) {
    let names: string[] = [];
    try { names = readdirSync(root).filter((name) => name.endsWith(".md")).sort(); } catch { continue; }
    for (const name of names) {
      const one = parseRunbook(readFileSync(join(root, name), "utf8"), join(root, name));
      if (one && !byId.has(one.id)) byId.set(one.id, one);
    }
  }
  return [...byId.values()].sort((a, b) => a.id.localeCompare(b.id));
}

/** A runbook by its id, else by the one trigger a word or phrase names (case aside, a phrase that is part of a trigger). Null where none or several fit. */
export function findRunbook(all: readonly Runbook[], key: string): Runbook | null {
  const wanted = key.trim().toLowerCase();
  const byId = all.find((one) => one.id === wanted);
  if (byId) return byId;
  const exact = all.filter((one) => one.triggers.some((trigger) => trigger.toLowerCase() === wanted));
  if (exact.length === 1) return exact[0];
  const part = all.filter((one) => one.triggers.some((trigger) => trigger.toLowerCase().includes(wanted)));
  return part.length === 1 ? part[0] : null;
}

/**
 * The runbook a shell command is the moment of, or null. A commit or a push, a pull request opened or merged, a release, a handover and a
 * close each have one; the command is read, never run. The id is the runbook's, so a plugin that does not carry it says nothing.
 */
export function momentOf(command: string): string | null {
  const at = "(?:^|[\\s;&|(])";
  if (new RegExp(`${at}gh\\s+pr\\s+(?:create|merge)\\b`).test(command)) return "pr-and-merge";
  if (new RegExp(`${at}git(?:\\s+-C\\s+\\S+)?\\s+(?:commit|push)\\b`).test(command)) return "commit-and-push";
  if (new RegExp(`${at}(?:spnutils\\s+apps\\s+release|release-plugins\\.mjs)\\b`).test(command)) return "candidate-and-release";
  if (new RegExp(`${at}spn-devex\\s+workstream\\s+handover\\b`).test(command)) return "handover";
  if (new RegExp(`${at}spn-devex\\s+workstream\\s+close\\b`).test(command)) return "close-and-retire";
  return null;
}

/** The one line that names a runbook at its moment: what it is, and the command that shows its steps. */
export function runbookLine(one: Runbook): string {
  return `Runbook \`${one.id}\` is this moment (${one.title}): read its steps with \`spn-devex runbook show ${one.id}\` and follow them; ` +
    `${one.blocking ? "a step marked blocking is not skipped" : "none of its steps is blocking"}.`;
}

/** The runbook a prompt gives the go for a release to, or null: the words of a go beside the word release. */
export function releaseGoOf(prompt: string): string | null {
  return /\b(?:go|approved?|ship it|cut)\b/i.test(prompt) && /\breleas(?:e|es|ed|ing)\b/i.test(prompt) ? "candidate-and-release" : null;
}

/** The runbook for a moment, from the installed ones, or null where no plugin carries it. */
export function runbookFor(id: string | null, roots?: readonly string[]): Runbook | null {
  if (!id) return null;
  try { return loadRunbooks(roots).find((one) => one.id === id) ?? null; } catch { return null; }
}

/**
 * The runbook note: a shell command that is the moment of a runbook (a commit or push, a pull request opened or merged, a release, a handover, a
 * close) is told which runbook to follow, once for each runbook in a window. It reads the command and never runs it, and it never refuses.
 */
export function runbookNote(payload: Payload): string | null {
  const command = (payload.tool_input as { command?: string } | undefined)?.command;
  if (payload.tool_name !== "Bash" || !command) return null;
  const closes = (() => { try { return moves(command).some(([, to]) => closing(resolve(payload.cwd ?? process.cwd(), to))); } catch { return false; } })();
  const found = runbookFor(closes ? "close-and-retire" : momentOf(command));
  if (!found) return null;
  const root = eventWorkspace(payload.cwd ?? process.cwd());
  if (root && payload.session_id && alreadyTold(root, payload.session_id, `runbook|${found.id}`, found.id)) return null;
  return runbookLine(found);
}

