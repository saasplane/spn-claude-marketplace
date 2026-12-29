// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § An order is one delegated execution
// (RULE.DEVEX.WORKSPACE.779). The chapter is the source of truth; a rule change is edited there first, then here.
//
// An open order records the versions it was written against, `writtenFor: { spn-devex: <v>, spnutils: <v> }`, and an install that changes a
// runbook it cites leaves it behind. This reads each open order of an arc, one with no report beside it, and names the order that is
// unversioned, and the order written for an older spn-devex that cites a runbook changed since (`changedIn` in the runbook's head).
//
//   called by: commands/workstream/go.ts (`go check`), events/orientation.ts (the session start)

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { Runbook } from "./runbooks.ts";

/** One open order behind the installed tools: unversioned, or written for an older spn-devex and citing a runbook changed since. */
export type BehindOrder = { order: string; unversioned: boolean; writtenFor: string | null; changed: Array<{ runbook: string; changedIn: string; steps: string[] }> };

/** The versions an order's front matter records, or null where it records none. */
export function writtenForOf(text: string): Record<string, string> | null {
  const head = /^---\n([\s\S]*?)\n---/.exec(text)?.[1];
  const line = head?.split("\n").find((one) => one.startsWith("writtenFor:"));
  if (!line) return null;
  const out: Record<string, string> = {};
  for (const match of line.matchAll(/([A-Za-z][\w-]*)\s*:\s*"?([0-9][\w.+-]*)"?/g)) if (match[1] !== "writtenFor") out[match[1]] = match[2];
  return Object.keys(out).length ? out : null;
}

/** `a` is older than `b`, by the numbers of `X.Y.Z` (a prerelease suffix is read as its base). */
export function olderThan(a: string, b: string): boolean {
  const parts = (v: string): number[] => v.split(/[-+]/)[0].split(".").map((n) => Number(n) || 0);
  const [x, y] = [parts(a), parts(b)];
  for (let at = 0; at < 3; at += 1) if ((x[at] ?? 0) !== (y[at] ?? 0)) return (x[at] ?? 0) < (y[at] ?? 0);
  return false;
}

/** Every open order of the given orders folders that is behind `installed`, the spn-devex version on the machine. */
export function behindOrders(folders: readonly string[], installed: string | null, runbooks: readonly (Runbook & { changedIn?: string })[]): BehindOrder[] {
  const out: BehindOrder[] = [];
  for (const folder of folders) {
    let names: string[] = [];
    try { names = readdirSync(folder).filter((name) => name.endsWith(".md") && !name.endsWith(".report.md")).sort(); } catch { continue; }
    for (const name of names) {
      if (existsSync(join(folder, name.replace(/\.md$/, ".report.md")))) continue;
      const text = readFileSync(join(folder, name), "utf8");
      // An order with no front matter records no `writtenFor` either, so it is unversioned.
      const versions = /^---\n/.test(text) ? writtenForOf(text) : null;
      const order = join(folder, name);
      if (!versions?.["spn-devex"]) { out.push({ order, unversioned: true, writtenFor: null, changed: [] }); continue; }
      const written = versions["spn-devex"];
      if (!installed || !olderThan(written, installed)) continue;
      const changed = runbooks
        .filter((book) => book.changedIn && olderThan(written, book.changedIn) && new RegExp(`\\b${book.id}\\b`).test(text))
        .map((book) => ({ runbook: book.id, changedIn: book.changedIn!, steps: book.steps.map((step) => (step.command ? `${step.id}: \`${step.command}\`` : step.id)) }));
      if (changed.length) out.push({ order, unversioned: false, writtenFor: written, changed });
    }
  }
  return out;
}

/** One line for each order behind the installed tools, naming the runbook, the version it changed in and its steps now. */
export function behindLines(behind: readonly BehindOrder[], installed: string | null): string[] {
  return behind.map((one) => one.unversioned
    ? `note · ${one.order} records no writtenFor: bring its steps up to date with the installed runbooks, then write \`writtenFor: { spn-devex: "${installed ?? "<v>"}" }\` (RULE.DEVEX.WORKSPACE.779)`
    : `note · ${one.order} was written for spn-devex ${one.writtenFor}, and ${one.changed.map((c) => `runbook ${c.runbook} changed in ${c.changedIn}; its steps now: ${c.steps.join(" · ")}`).join("; ")} ` +
      `— bring the order up to date before its next step runs (RULE.DEVEX.WORKSPACE.779)`);
}
