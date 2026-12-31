// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § Workstream todo list (RULE.DEVEX.WORKSPACE.822)
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// WHAT A DONE STEP SAYS. A step is marked done with a line or two: how it was checked and what was found. The agent picks how each step is checked, a command,
// a test or its own reading, so no tool is asked for. An empty or bare line is refused. Where the line names a run or a commit, that one is looked up, and one that
// cannot be read on this machine is said in the fault, never passed.
//
//   called by: commands/workstream/order.ts

import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, statSync } from "node:fs";
import { isAbsolute, join } from "node:path";
import { namedRun } from "../../../../plugin-support-lib/src/lib/runs.ts";

/** The fewest words that say how a step was checked and what was found. */
export const PROOF_WORDS = 3;

const COMMIT = /\b(?:(?:commit|merge)s?\s+([0-9a-f]{7,40})|((?=[0-9a-f]*\d)(?=[0-9a-f]*[a-f])[0-9a-f]{7,40}))\b/g;
/** A run is named as `run:<name>`, as `run <name-with-a-number>` or as the path of its `.json` file. */
const RUN = /\brun:([A-Za-z0-9][A-Za-z0-9._-]*[A-Za-z0-9])|\brun\s+([A-Za-z][A-Za-z0-9._]*-\d[A-Za-z0-9._-]*[A-Za-z0-9])/g;
const RUN_FILE = /(?:^|\s)([^\s`'"]+\.json)\b/g;

const commitsIn = (proof: string): string[] => [...proof.matchAll(COMMIT)].map((one) => one[1] ?? one[2]);
const runsIn = (proof: string): string[] => [...proof.matchAll(RUN)].map((one) => one[1] ?? one[2]);
const filesIn = (proof: string): string[] => [...proof.matchAll(RUN_FILE)].map((one) => one[1]);

const holds = (place: string, sha: string): boolean => {
  try { execFileSync("git", ["-C", place, "cat-file", "-e", `${sha}^{commit}`], { stdio: "ignore" }); return true; } catch { return false; }
};

/** A fault, or null: a run file reads `verdict: PASS`, or holds results that all passed. */
function fileFault(path: string): string | null {
  try {
    const run = JSON.parse(readFileSync(path, "utf8")) as { verdict?: unknown; results?: Array<{ status?: unknown }> };
    if (typeof run.verdict === "string") return run.verdict === "PASS" ? null : `reads ${run.verdict}`;
    if (!Array.isArray(run.results) || !run.results.length) return "holds no verdict and no result";
    return run.results.every((one) => one.status === "SUCCESS") ? null : "holds a result that did not pass";
  } catch { return "cannot be read"; }
}

/** What refuses the words of what a step found, or null: a bare word says nothing. */
export function foundFault(found: string | null | undefined): string | null {
  const said = (found ?? "").trim();
  if (said.split(/\s+/).filter(Boolean).length >= 2) return null;
  return "needs `--found`: what was found, in a line or two, such as `nothing wrong` or what was fixed; a bare `done` is refused (rule 822).";
}

/** What refuses the words a step is done on, or null. `places` are the checkouts of the order's repository on this machine. */
export function proofFault(proof: string, places: readonly string[], repo: string): string | null {
  const said = proof.trim();
  const commits = commitsIn(said), runs = runsIn(said), files = filesIn(said);
  if (said.split(/\s+/).filter(Boolean).length < PROOF_WORDS)
    return "needs `--proof` as a line or two that says how the step was checked; a bare `done` is refused (rule 822).";
  const here = places.filter((one) => existsSync(one) && statSync(one).isDirectory());
  const named = [...commits.map((one) => `commit ${one}`), ...runs.map((one) => `run ${one}`)];
  if (named.length && !here.length) return `names ${named.join(", ")}, and no checkout of \`${repo}\` is on this machine to read ${named.length > 1 ? "them" : "it"} in (rule 822).`;
  for (const sha of commits) if (!here.some((place) => holds(place, sha))) return `names commit ${sha}, which no checkout of \`${repo}\` on this machine holds (rule 822).`;
  for (const name of runs) {
    const found = here.flatMap((place) => namedRun(place, name).runs);
    if (!found.length) return `names run ${name}, and no run of that name is recorded in \`${repo}\` on this machine (rule 822).`;
    if (found.some((run) => run.results.some((one) => one.status !== "SUCCESS"))) return `names run ${name}, which did not pass (rule 822).`;
  }
  for (const file of files) {
    const paths = isAbsolute(file) ? [file] : here.map((place) => join(place, file));
    const found = paths.find((one) => existsSync(one));
    if (!found) continue; // a `.json` that is no file of the checkout is a file the words speak of, not a run
    if (!/(?:^|[\\/])runs?[\\/.]|run\.json$/.test(found)) continue;
    const why = fileFault(found);
    if (why) return `names the run file ${file}, which ${why} (rule 822).`;
  }
  return null;
}
