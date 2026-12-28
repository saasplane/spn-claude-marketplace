// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § An order's `patch/` holds entries (RULE.DEVEX.WORKSPACE.326)
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// How a workstream's records are shared (F4.20, amended 12-28): each writing command commits its records by path and pushes them to the branch every repository uses for the
// workstream, `feat/<nnn>-<subject>`; there is no `ws/*` branch. Git runs inside the devex repository and never throws: a refused push is a line, and the commit stays.

import { execFileSync } from "node:child_process";
import { readFileSync, realpathSync } from "node:fs";
import { dirname, join, relative } from "node:path";

/** `feat` carries a workstream's records; `fix` carries a fix change's. */
export type BranchKind = "feat" | "fix";

/**
 * The branch a workstream's records live on, all lowercase: `feat/<nnn>-<subject>`, `feat/<nnn>-<subject>-<login>` for a second claimant (a login that is not the
 * workstream's owner), `fix/<nnn>-<subject>` for a fix. Null where the id is not `<number>-<subject>`.
 */
export function branchFor(workstream: string, login: string, owner: string | null, kind: BranchKind = "feat"): string | null {
  const made = /^(\d+)-(.+)$/.exec(workstream);
  if (!made) return null;
  const stem = `${made[1].padStart(3, "0")}-${made[2]}`.toLowerCase();
  const second = kind === "feat" && owner !== null && owner !== login;
  return `${kind}/${stem}${second ? `-${login.toLowerCase()}` : ""}`;
}

/**
 * The workstream a record file of the dataset belongs to: a workstream record's own id, an order's id prefix (`<ws>-O<n>`), or the `workstreamId` of any other record.
 * Null where the file is none of these.
 */
export function workstreamOfRecord(file: string, read: (path: string) => any = (path) => { try { return JSON.parse(readFileSync(path, "utf8")); } catch { return null; } }): string | null {
  const parts = file.split("/");
  const at = parts.findIndex((one) => one.startsWith("workstreams-"));
  if (at < 0) return null;
  const folder = parts[at];
  const top = (parts[at + 1] ?? "").replace(/\.json$/, "");
  if (folder === "workstreams-workstream") return top || null;
  if (folder === "workstreams-order") return /^(.+)-O\d+$/.exec(top)?.[1] ?? null;
  const record = read(join(parts.slice(0, at).join("/"), folder, `${top}.json`));
  return typeof record?.workstreamId === "string" ? record.workstreamId : null;
}

const git = (repo: string, args: string[]): string => execFileSync("git", ["-C", repo, ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], timeout: 60000 }).trimEnd();
const attempt = (repo: string, args: string[]): string | null => { try { return git(repo, args); } catch { return null; } };

/** The git root holding the records, or null where the devex repository is not a git checkout. */
const rootOf = (records: string): string | null => attempt(dirname(records), ["rev-parse", "--show-toplevel"]);

/** Every file under the records that is changed or new and not yet committed, as paths under the repository root. */
function changed(root: string, records: string): string[] {
  const out = attempt(root, ["status", "--porcelain", "--untracked-files=all", "--", relative(root, realpathSync(records))]);
  return (out ?? "").split("\n").filter(Boolean).map((line) => line.slice(3).replace(/^"|"$/g, ""));
}

/** One branch committed: how many files, and whether the push went (`note` says why not). */
export type Shared = { branch: string; files: number; pushed: boolean; note: string | null };

/**
 * Commits what a command changed in the dataset, one commit per workstream on its branch, and pushes each. A file that belongs to no workstream stays out. No git checkout,
 * or nothing changed, is no work and no error; `SPN_DEVEX_NO_SHARE=1` turns it off for a run.
 */
export function shareRecords(records: string, login: string, what: string, kind: BranchKind = "feat"): Shared[] {
  const root = rootOf(records);
  if (root === null || process.env.SPN_DEVEX_NO_SHARE === "1") return [];
  const byWorkstream = new Map<string, string[]>();
  for (const file of changed(root, records)) {
    const ws = workstreamOfRecord(join(root, file));
    if (ws !== null) byWorkstream.set(ws, [...(byWorkstream.get(ws) ?? []), file]);
  }
  const shared: Shared[] = [];
  for (const [ws, files] of byWorkstream) {
    let owner: string | null = null;
    try { owner = JSON.parse(readFileSync(join(records, "workstreams-workstream", `${ws}.json`), "utf8")).owner ?? null; } catch { /* a workstream with no record yet */ }
    const branch = branchFor(ws, login, owner, kind);
    if (branch === null) continue;
    try {
      if (attempt(root, ["rev-parse", "--abbrev-ref", "HEAD"]) !== branch) {
        const known = attempt(root, ["rev-parse", "--verify", "--quiet", `refs/heads/${branch}`]) !== null;
        git(root, known ? ["checkout", branch] : ["checkout", "-b", branch]);
      }
      git(root, ["add", "--", ...files]);
      git(root, ["commit", "-m", `records(${ws}): ${what} — ${login}`, "--", ...files]);
    } catch (error) {
      shared.push({ branch, files: files.length, pushed: false, note: `not committed: ${String((error as Error).message).split("\n")[0]}` });
      continue;
    }
    const remote = attempt(root, ["remote", "get-url", "origin"]) !== null;
    let pushed = false;
    let note: string | null = remote ? null : "no origin: committed locally";
    if (remote) {
      try { git(root, ["push", "--set-upstream", "origin", branch]); pushed = true; } catch (error) { note = `push refused, committed locally: ${String((error as Error).message).split("\n")[0]}`; }
    }
    shared.push({ branch, files: files.length, pushed, note });
  }
  return shared;
}

/**
 * Fetches origin and fast-forwards the checked-out branch where it has an upstream, so `status` reads what teammates pushed. Returns a line to print where it could not
 * bring the records up to date, else null.
 */
export function fetchRecords(records: string): string | null {
  const root = rootOf(records);
  if (root === null || process.env.SPN_DEVEX_NO_SHARE === "1" || attempt(root, ["remote", "get-url", "origin"]) === null) return null;
  if (attempt(root, ["fetch", "--quiet", "origin"]) === null) return "fetch failed: the records are read as they stand here";
  if (attempt(root, ["rev-parse", "--abbrev-ref", "@{u}"]) !== null && attempt(root, ["merge", "--ff-only", "--quiet", "@{u}"]) === null) return "teammates' records are on origin but this branch has moved on; merge it before reading";
  return null;
}

let registered = false;

/** Arranges for the records a command writes to be committed and pushed when the process ends well; once per process, one printed line per branch. */
export function shareWhenDone(records: string, login: string, what?: string): void {
  if (registered) return;
  registered = true;
  const argv = process.argv.slice(2);
  const kind: BranchKind = argv.includes("change") && argv.includes("fix") ? "fix" : "feat";
  process.once("exit", (code) => {
    if (code !== 0) return;
    for (const one of shareRecords(records, login, what ?? argv.filter((word) => !word.startsWith("-")).slice(0, 3).join(" "), kind)) {
      console.log(`records · ${one.files} file(s) on ${one.branch}${one.pushed ? ", pushed" : ""}${one.note ? ` · ${one.note}` : ""}`);
    }
  });
}
