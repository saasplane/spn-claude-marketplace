// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § An order's `patch/` holds entries (RULE.DEVEX.WORKSPACE.326)
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// The next workstream number is read from the shared devex dataset, never from a counter on the machine (F4.1, F4.20; the developer, 12-28): the highest number any
// workstream record holds, in the checkout and on every branch of origin after a fetch, and any pre-043 `.spndevex/` folder, plus one. Two people on two machines read
// the same origin, so they take different numbers.

import { execFileSync } from "node:child_process";
import { basename, dirname, join, relative } from "node:path";
import { realpathSync } from "node:fs";
import { fetchRecords } from "./record-share.ts";

const attempt = (repo: string, args: string[]): string => { try { return execFileSync("git", ["-C", repo, ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], timeout: 60000 }); } catch { return ""; } };

/** The records folder as a path under the repository root, resolved from the dataset's own folder: a dataset just made has no `records/` until its first record. */
const recordsUnder = (root: string, records: string): string => join(relative(root, realpathSync(dirname(records))), basename(records));

/** The numbers of the workstream records a branch (or any ref) holds: `workstreams-workstream/<number>.json`, the id a digit string under the records folder. */
export function numbersOnRef(root: string, ref: string, recordsRel: string): number[] {
  return attempt(root, ["ls-tree", "--name-only", ref, `${recordsRel}/workstreams-workstream/`]).split("\n")
    .flatMap((line) => { const made = /\/(\d+)\.json$/.exec(line); return made ? [Number(made[1])] : []; });
}

/** Every number taken in the dataset on every local and origin branch, the pull of origin first; a checkout that is no git repository answers from its files alone. */
export function numbersTaken(records: string, working: readonly number[]): number[] {
  const root = attempt(dirname(records), ["rev-parse", "--show-toplevel"]).trim();
  if (root === "") return [...working];
  fetchRecords(records);
  const rel = recordsUnder(root, records);
  const refs = attempt(root, ["for-each-ref", "--format=%(refname)", "refs/heads", "refs/remotes/origin"]).split("\n").filter(Boolean);
  return [...working, ...refs.flatMap((ref) => numbersOnRef(root, ref, rel))];
}

/** The refs whose records count as taken: every local branch and every branch of origin, origin fetched once for each process. */
const refsSeen = new Map<string, { root: string; refs: string[] } | null>();
function refsOf(records: string): { root: string; refs: string[] } | null {
  const held = refsSeen.get(records);
  if (held !== undefined) return held;
  const root = attempt(dirname(records), ["rev-parse", "--show-toplevel"]).trim();
  if (root !== "" && process.env.SPN_DEVEX_NO_SHARE !== "1") attempt(root, ["fetch", "--quiet", "origin"]);
  const made = root === "" ? null : { root, refs: attempt(root, ["for-each-ref", "--format=%(refname)", "refs/heads", "refs/remotes/origin"]).split("\n").filter(Boolean) };
  refsSeen.set(records, made);
  return made;
}

/** The highest number the ids of a record type's folder carry on any branch, so two branches never give one id to two records: `7` in `7.json`, `2` in `55-O2.json`. */
export function topOnBranches(records: string, folder: string, idOf: RegExp): number {
  const at = refsOf(records);
  if (at === null) return 0;
  const rel = `${recordsUnder(at.root, records)}/${folder}/`;
  let top = 0;
  for (const ref of at.refs) for (const line of attempt(at.root, ["ls-tree", "--name-only", ref, rel]).split("\n")) top = Math.max(top, Number(idOf.exec(line.slice(rel.length))?.[1] ?? 0));
  return top;
}

/** The highest line id a LOG record type's parts carry on any branch. */
export function topLineOnBranches(records: string, folder: string): number {
  const at = refsOf(records);
  if (at === null || !at.refs.length) return 0;
  const found = attempt(at.root, ["grep", "-h", "-o", "-E", '"id": ?"[0-9]+"', ...at.refs, "--", `${recordsUnder(at.root, records)}/${folder}/`]);
  return found.split("\n").reduce((top, line) => Math.max(top, Number(/(\d+)"$/.exec(line)?.[1] ?? 0)), 0);
}

/** The next free number: one past the highest taken. */
export const nextNumber = (taken: readonly number[]): number => Math.max(0, ...taken) + 1;
