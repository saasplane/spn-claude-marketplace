// RESTATES: spn-foundation docs/04-capabilities/01-devex/03-agent/03-lenses/01-lenses.md § Planning by domain (RULE.DEVEX.AGENT.258)
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// THE FILES AN ORDER'S BRANCH REALLY CHANGED. A patch entry says what an order means to change, and the branch holds what it did. So the code review and the
// landing read the commits, and the passes of every row found there become steps of the order. Where the commits cannot be read on this machine, the caller
// refuses and says why: an unread branch is never taken for an empty one.
//
//   called by: commands/workstream/order.ts

import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";

export type Read = { files: string[] } | { fault: string };

const git = (dir: string, ...args: string[]): string | null => {
  try { return execFileSync("git", ["-C", dir, ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], maxBuffer: 64 * 1024 * 1024 }); } catch { return null; }
};
const names = (out: string): string[] => out.split("\0").filter(Boolean);
const changed = (dir: string, from: string, to: string): string[] | null => {
  const out = git(dir, "diff", "--name-only", "--no-renames", "-z", from, to);
  return out === null ? null : names(out);
};
const holds = (dir: string, ...shas: string[]): boolean => shas.every((sha) => git(dir, "cat-file", "-e", `${sha}^{commit}`) !== null);

/** The first checkout holding the commits, or what says why none does. */
function placeOf(places: readonly string[], repo: string, shas: readonly string[]): { dir: string } | { fault: string } {
  const here = places.filter((one) => existsSync(one) && git(one, "rev-parse", "--git-dir") !== null);
  if (!here.length) return { fault: `cannot read what the branch changed: no checkout of \`${repo}\` is on this machine. Run this where the repository is (rule 258).` };
  const dir = here.find((one) => holds(one, ...shas));
  if (!dir) return { fault: `cannot read what the branch changed: no checkout of \`${repo}\` on this machine holds ${shas.join(" and ")}. Fetch the branch, then run this again (rule 258).` };
  return { dir };
}

/** The files changed from `base` to `head`, as paths of the repository. */
export function rangeFiles(places: readonly string[], repo: string, base: string, head: string): Read {
  const place = placeOf(places, repo, [base, head]);
  if ("fault" in place) return place;
  if (git(place.dir, "merge-base", "--is-ancestor", base, head) === null) return { fault: `cannot read what the branch changed: ${base} is not behind ${head}, so they are not the start and the end of one branch.` };
  const files = changed(place.dir, base, head);
  return files ? { files } : { fault: `cannot read what the branch changed: git gave no diff of ${base}..${head} in \`${repo}\`.` };
}

/**
 * The files of the order that its merge commit carried in: from `base` to the branch's tip, less what the branch had only taken from the branch it merged into,
 * so a commit made after the review is read too. A squashed merge, with one parent, is read as that commit's own change.
 */
export function mergedFiles(places: readonly string[], repo: string, base: string, merge: string): Read {
  const place = placeOf(places, repo, [base, merge]);
  if ("fault" in place) return place;
  const parents = (git(place.dir, "rev-list", "--parents", "-n", "1", merge) ?? "").trim().split(/\s+/).slice(1);
  if (parents.length < 2) {
    const files = parents.length ? changed(place.dir, parents[0], merge) : null;
    return files ? { files } : { fault: `cannot read what the merge commit ${merge} changed in \`${repo}\`.` };
  }
  const [into, tip] = parents;
  const fork = (git(place.dir, "merge-base", into, tip) ?? "").trim();
  const own = fork ? changed(place.dir, fork, tip) : null, since = changed(place.dir, base, tip);
  if (!own || !since) return { fault: `cannot read what the merge commit ${merge} brought in from its branch in \`${repo}\`.` };
  const held = new Set(since);
  return { files: own.filter((one) => held.has(one)) };
}

/** The files of the commits that carry the order's `Order:` trailer, on any branch of the checkouts. */
export function trailerFiles(places: readonly string[], orderId: string): string[] {
  const out = new Set<string>();
  for (const dir of places.filter((one) => existsSync(one))) {
    const text = git(dir, "log", "--all", "-E", `--grep=^Order: ${orderId}$`, "--name-only", "--no-renames", "--format=");
    for (const file of (text ?? "").split("\n")) if (file.trim()) out.add(file.trim());
  }
  return [...out];
}
