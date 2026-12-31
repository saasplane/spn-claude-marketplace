// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § An order's `patch/` holds entries (RULE.DEVEX.WORKSPACE.326)
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// How a workstream's records are shared (F4.20, amended 12-28): each writing command commits its records by path and pushes them to the branch every repository uses for the
// workstream, `feat/<nnn>-<subject>`, or to the branch a worktree set's checkout is on; there is no `ws/*` branch. Git runs inside the devex repository and never throws: a refused push is a line, and the commit stays.

import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, realpathSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";

/** `feat` carries a workstream's records; `fix` carries a fix change's. */
export type BranchKind = "feat" | "fix";

/**
 * The branch a workstream's records live on, all lowercase: `feat/<nnn>-<subject>`, `feat/<nnn>-<subject>-<login>` for a second claimant (a login that is not the
 * workstream's owner), `fix/<nnn>-<subject>` for a fix. Null where the id is not `<number>-<subject>`.
 */
export function branchFor(workstream: string, login: string, owner: string | null, kind: BranchKind = "feat", subject: string | null = null): string | null {
  // A workstream of the dataset is named by its digit id, and its branch by that number and its record's subject: `55` and `search` are `feat/055-search`.
  const made = /^(\d+)-(.+)$/.exec(/^\d+$/.test(workstream) && subject ? `${workstream}-${subject}` : workstream);
  if (!made) return null;
  const stem = `${made[1].padStart(3, "0")}-${made[2]}`.toLowerCase();
  const second = kind === "feat" && owner !== null && owner !== login;
  return `${kind}/${stem}${second ? `-${login.toLowerCase()}` : ""}`;
}

/** What a file under the dataset is shared as: a workstream's own, or SHARED for one every workstream's records stand beside, or null for a file no command wrote. */
export const SHARED = "SHARED";

const jsonOf = (path: string): any => { try { return JSON.parse(readFileSync(path, "utf8")); } catch { return null; } };
const linesOf = (path: string): any[] => { try { return readFileSync(path, "utf8").split("\n").filter(Boolean).flatMap((line) => { try { return [JSON.parse(line)]; } catch { return []; } }); } catch { return []; } };

/**
 * The workstream a file of the dataset belongs to: a workstream's record and its Overview by their own id, an order by its id's prefix (`<ws>-O<n>`), any other record by
 * its `workstreamId`, or by its page's or its deliverable's where it names only those (a deliverable, a sample), a part of the facts or corrections by its name, and a
 * login's usage by the newest workstream it names. SHARED is a file every workstream's records stand beside: a part list, `definitions.json`, `dataset.json`, the union
 * lines. Null where the file is none of these.
 */
export function workstreamOfRecord(file: string, read: (path: string) => any = jsonOf): string | null {
  const parts = file.split("/");
  const name = parts.at(-1) as string;
  if (["files.jsonl", "definitions.json", "dataset.json", "assets.json", ".gitattributes"].includes(name)) return SHARED;
  const at = parts.findIndex((one, n) => one.startsWith("workstreams-") && parts[n - 1] === "records");
  if (at < 0) return null;
  const folder = parts[at], records = parts.slice(0, at).join("/");
  const top = (parts[at + 1] ?? "").replace(/\.jsonl?$/, "");
  if (["workstreams-workstream", "workstreams-overview", "workstreams-fact", "workstreams-correction"].includes(folder)) return top || null;
  if (folder === "workstreams-order") return /^(.+)-O\d+$/.exec(top)?.[1] ?? null;
  if (folder === "workstreams-usage") return linesOf(file).filter((one) => typeof one.workstreamId === "string").at(-1)?.workstreamId ?? null;
  const of = (type: string, id: string): string | null => {
    const record = read(join(records, type, `${id}.json`));
    if (typeof record?.workstreamId === "string") return record.workstreamId;
    if (typeof record?.pageId === "string") return of("workstreams-page", record.pageId);
    return typeof record?.deliverableId === "string" ? of("workstreams-deliverable", record.deliverableId) : null;
  };
  return of(folder, top);
}

const git = (repo: string, args: string[]): string => execFileSync("git", ["-C", repo, ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], timeout: 60000 }).trimEnd();
const attempt = (repo: string, args: string[]): string | null => { try { return git(repo, args); } catch { return null; } };

const refOf = (root: string, branch: string): string | null =>
  [`refs/heads/${branch}`, `refs/remotes/origin/${branch}`].find((ref) => attempt(root, ["rev-parse", "--verify", "--quiet", ref]) !== null) ?? null;
const within = (root: string, older: string, newer: string): boolean => attempt(root, ["merge-base", "--is-ancestor", older, newer]) !== null;

/** A fix change that has neither shipped nor been dropped, on a ref: until then the workstream's records are written on its fix branch. */
function fixUnderWay(root: string, ref: string, under: string, workstream: string): boolean {
  const files = (attempt(root, ["grep", "-l", "-E", '"isFix": *true', ref, "--", `${under}/workstreams-change/*.json`]) ?? "").split("\n").filter(Boolean);
  return files.some((file) => { try { const one = JSON.parse(git(root, ["show", file])); return one.workstreamId === workstream && one.isActive !== false && one.status !== "SHIPPED" && one.status !== "DROPPED"; } catch { return false; } });
}

/**
 * The branch a workstream's records are written on now. A fix change cuts `fix/<nnn>-<subject>` from the workstream's own branch, so it holds everything that one does:
 * while the fix is under way every record of the workstream goes there, and none is split between the two. Once it has shipped or been dropped the workstream's own
 * branch is the one again, and `forward` names the fix branch it first moves up to. Where its own branch has gone on without the fix, that one is the branch.
 */
export function workBranch(root: string, under: string, workstream: string, login: string, owner: string | null, subject: string | null): { branch: string | null; forward: string | null } {
  const home = branchFor(workstream, login, owner, "feat", subject), fix = branchFor(workstream, login, owner, "fix", subject);
  const homeRef = home && refOf(root, home), fixRef = fix && refOf(root, fix);
  if (!fixRef || (homeRef && !within(root, homeRef, fixRef))) return { branch: home, forward: null };
  if (fixUnderWay(root, fixRef, under, workstream)) return { branch: fix, forward: null };
  return { branch: home, forward: homeRef && !within(root, fixRef, homeRef) ? fix : null };
}

/** Whether a checkout is one of a worktree set, `.worktrees/<nnn>-<subject>/<repository>`. */
const inSet = (root: string): boolean => /\/\.worktrees\//.test(root);

/** The git root holding the records, or null where the devex repository is not a git checkout. */
const rootOf = (records: string): string | null => attempt(dirname(records), ["rev-parse", "--show-toplevel"]);

/** Every file of the dataset, and the union lines beside it, that is changed or new and not yet committed, as paths under the repository root. */
function changed(root: string, records: string): string[] {
  // The dataset's own folder is resolved, never `records/`: a dataset just made has no `records/` until its first record.
  const dataset = realpathSync(dirname(records));
  const out = attempt(root, ["status", "--porcelain", "--untracked-files=all", "--", relative(root, dataset), ...[join(root, ".gitattributes"), join(dirname(dataset), ".gitattributes")].map((one) => relative(root, one))]);
  return (out ?? "").split("\n").filter(Boolean).map((line) => line.slice(3).replace(/^"|"$/g, ""));
}

/** One branch committed: how many files, and whether the push went (`note` says why not). */
export type Shared = { branch: string; files: number; pushed: boolean; note: string | null; renumbered?: { from: string; to: string } };

/** The numbers of the workstream records a ref holds, for the renumbering below. */
function numbersOn(root: string, ref: string, recordsRel: string): { number: number; file: string }[] {
  return (attempt(root, ["ls-tree", "--name-only", ref, `${recordsRel}/workstreams-workstream/`]) ?? "").split("\n")
    .flatMap((line) => { const made = /\/(\d+)\.json$/.exec(line); return made ? [{ number: Number(made[1]), file: line }] : []; });
}

/**
 * A push of a NEW workstream record refused because its number was taken (F4.1 (5), P67): after a fetch, origin holds a record with this number. Returns the number
 * the record can move to (one past the highest on every local and origin branch), or null where the commit did not add the record or nobody holds its number.
 */
function takenNumber(root: string, recordsRel: string, ws: string): number | null {
  const added = attempt(root, ["diff-tree", "--no-commit-id", "--name-status", "-r", "HEAD"]) ?? "";
  if (!added.split("\n").some((line) => line === `A\t${recordsRel}/workstreams-workstream/${ws}.json`)) return null;
  attempt(root, ["fetch", "--quiet", "origin"]);
  const mine = Number(/^(\d+)$/.exec(ws)?.[1]);
  const refs = (attempt(root, ["for-each-ref", "--format=%(refname)", "refs/heads", "refs/remotes/origin"]) ?? "").split("\n").filter(Boolean);
  const held = refs.filter((ref) => ref.startsWith("refs/remotes/origin/")).flatMap((ref) => numbersOn(root, ref, recordsRel));
  if (!held.some((one) => one.number === mine)) return null;
  return Math.max(...refs.flatMap((ref) => numbersOn(root, ref, recordsRel).map((one) => one.number)), mine) + 1;
}

/** Moves a workstream's committed records to a new number: files and folders renamed, the id and number inside rewritten, the commit amended, the branch renamed. */
function renumber(root: string, files: string[], from: string, branchFrom: string, number: number, login: string, owner: string | null, subject: string | null): { to: string; branch: string } {
  const to = String(number);
  const escaped = from.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  // A digit id is rewritten only where it stands as a JSON string (`"55"`), so a count or an order that holds the same digits is left alone.
  const inText = new RegExp(`"${escaped}"`, "g");
  const inPath = new RegExp(`(^|/)${escaped}(?=[/.])`, "g");
  const moved: string[] = [];
  for (const file of files) {
    const target = file.replace(inPath, `$1${to}`);
    const text = readFileSync(join(root, file), "utf8").replace(inText, JSON.stringify(to));
    const body = file.includes("/workstreams-workstream/") && !file.slice(file.indexOf("/workstreams-workstream/") + "/workstreams-workstream/".length).includes("/")
      ? text.replace(/("number":\s*)\d+/, `$1${number}`) : text;
    mkdirSync(dirname(join(root, target)), { recursive: true });
    writeFileSync(join(root, target), body);
    if (target !== file) rmSync(join(root, file), { force: true });
    moved.push(file, target);
  }
  git(root, ["add", "-A", "--", ...new Set(moved)]);
  git(root, ["commit", "--amend", "--no-edit", "-m", `records(${to}): renumbered from ${from} — ${login}`]);
  const branch = inSet(root) ? branchFrom : branchFor(to, login, owner, "feat", subject) as string;
  if (branch !== branchFrom) git(root, ["branch", "-m", branchFrom, branch]);
  return { to, branch };
}

/**
 * Commits what a command changed in the dataset, one commit per workstream on its branch, and pushes each. A file that belongs to no workstream stays out. No git checkout,
 * or nothing changed, is no work and no error; `SPN_DEVEX_NO_SHARE=1` turns it off for a run.
 */
export function shareRecords(records: string, login: string, what: string, kind: BranchKind = "feat"): Shared[] {
  const root = rootOf(records);
  if (root === null || process.env.SPN_DEVEX_NO_SHARE === "1") return [];
  const byWorkstream = new Map<string, string[]>();
  const beside: string[] = [];
  for (const file of changed(root, records)) {
    const ws = workstreamOfRecord(join(root, file));
    if (ws === SHARED) beside.push(file);
    else if (ws !== null) byWorkstream.set(ws, [...(byWorkstream.get(ws) ?? []), file]);
  }
  // The files every record stands beside go with the first workstream's commit; with no record changed they wait for the next one.
  const [first] = byWorkstream.keys();
  if (first !== undefined) byWorkstream.set(first, [...byWorkstream.get(first)!, ...beside]);
  const shared: Shared[] = [];
  for (const [ws, files] of byWorkstream) {
    let owner: string | null = null, subject: string | null = null;
    try { ({ owner = null, subject = null } = JSON.parse(readFileSync(join(records, "workstreams-workstream", `${ws}.json`), "utf8"))); } catch { /* a workstream with no record yet */ }
    // A checkout in a worktree set is its workstream's own and stays on its branch: the records written there are that branch's, whichever workstream they name.
    const current = attempt(root, ["rev-parse", "--abbrev-ref", "HEAD"]);
    const work = inSet(root) || kind === "fix" ? null : workBranch(root, relative(root, realpathSync(records)), ws, login, owner, subject);
    let branch = inSet(root) ? current : work ? work.branch : branchFor(ws, login, owner, kind, subject);
    if (branch === null) continue;
    let name = ws;
    let nowFiles = files;
    try {
      if (attempt(root, ["rev-parse", "--abbrev-ref", "HEAD"]) !== branch) {
        const known = attempt(root, ["rev-parse", "--verify", "--quiet", `refs/heads/${branch}`]) !== null;
        // The branch moves up to where the checkout stands when it is behind it, so the files just written go with it: a second fix's old branch, or the workstream's own after a fix.
        const behind = known && within(root, `refs/heads/${branch}`, "HEAD") && (kind === "fix" || (work?.forward ?? null) === current);
        git(root, known && !behind ? ["checkout", branch] : ["checkout", behind ? "-B" : "-b", branch]);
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
      let renumbered: Shared["renumbered"];
      const rel = relative(root, realpathSync(records));
      for (let tries = 0; tries < 4 && !pushed; tries += 1) {
        // a NEW workstream record whose number origin already holds is refused here, before git can refuse it (a different subject is a different branch): take the next free
        // number, rename the record and its branch, and say both numbers; a push refused afterwards for the same cause goes round again
        const free = kind === "feat" ? takenNumber(root, rel, name) : null;
        if (free !== null) {
          try {
            const moved = renumber(root, nowFiles, name, branch, free, login, owner, subject);
            renumbered = { from: renumbered?.from ?? name, to: moved.to };
            nowFiles = nowFiles.map((file) => file.replace(new RegExp(`(^|/)${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?=[/.])`, "g"), `$1${moved.to}`));
            name = moved.to; branch = moved.branch;
          } catch (second) { note = `renumbering failed, committed locally: ${String((second as Error).message).split("\n")[0]}`; break; }
          continue;
        }
        try { git(root, ["push", "--set-upstream", "origin", branch]); pushed = true; note = null; } catch (error) {
          note = `push refused, committed locally: ${String((error as Error).message).split("\n")[0]}`;
        }
      }
      shared.push({ branch, files: files.length, pushed, note, ...(renumbered ? { renumbered } : {}) });
      continue;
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
const after: (() => string | null)[] = [];

/** Runs once the command's records are committed and shared, and prints the line it returns: what a close does to the workstream's branch. */
export const afterSharing = (then: () => string | null): void => { after.push(then); };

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
      if (one.renumbered) console.log(`renumbered · number ${one.renumbered.from.split("-")[0]} was taken on origin: ${one.renumbered.from} is now ${one.renumbered.to}`);
    }
    for (const then of after) { const line = then(); if (line !== null) console.log(line); }
  });
}
