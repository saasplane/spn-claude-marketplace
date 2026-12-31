// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § Workstream branches (RULE.DEVEX.WORKSPACE.314, RULE.DEVEX.WORKSPACE.475)
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// A workstream's records live on its own branch of the devex repository, so two open workstreams in one checkout are never both in the files at once. A `workstream`
// command that names one therefore starts by standing on that workstream's branch: with a clean checkout it switches and says so in one line, and with uncommitted files it
// changes nothing, names the branch and gives the command. A checkout of a worktree set stays on its branch, whichever workstream is named.
// A new workstream's branch starts from `develop`; a close with no remote merges the workstream's branch into `develop` here, and with one names the pull request that
// does it; and a listing of every workstream reads each from the branch that holds it, or from `develop` once that branch is merged.

import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, renameSync, rmSync, statSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join, relative, resolve } from "node:path";
import { UsageFault } from "../../../../plugin-support-lib/src/lib/command.ts";
import { branchFor, workBranch, workstreamOfRecord } from "./record-share.ts";

const git = (repo: string, args: string[]): string => execFileSync("git", ["-C", repo, ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], timeout: 60000 }).trimEnd();
const attempt = (repo: string, args: string[]): string | null => { try { return git(repo, args); } catch { return null; } };

/** The refusal to change branch. It is a usage fault, read by its own mark where a command reads another fault as "no such record". */
class BranchFault extends UsageFault { readonly isBranch = true; }
export const isBranchFault = (thrown: unknown): boolean => (thrown as { isBranch?: boolean } | null)?.isBranch === true;

const DEVELOP = "develop";

/** The record a command's first address names: its type's folder and its id. */
export type Named = { folder: string; id: string };

/** The commands whose address is the id of a record under the workstream; every other `workstream` command names the workstream itself. */
const NAMED: ReadonlyArray<{ words: RegExp; folder: string }> = [
  { words: /^(?:page write|deliverable (?:add|show))$/, folder: "workstreams-page" },
  { words: /^(?:deliverable write|sample (?:add|show))$/, folder: "workstreams-deliverable" },
  { words: /^sample write$/, folder: "workstreams-sample" },
  { words: /^(?:decision (?!add$|list$|raise$|write$).+|finding add)$/, folder: "workstreams-decision" },
  { words: /^(?:change (?:drop|pr|state set)|order add|release move)$/, folder: "workstreams-change" },
  { words: /^release (?:write|approve|ship)$/, folder: "workstreams-release" },
];

/** The commands that only read: they answer from the files as they stand where the checkout cannot move. */
const READS = /^(?:status|todo|(?:page|deliverable|sample|layout|decision|review) (?:show|list|check)|go (?:plan|show|check)|state check)$/;

/** What the words after `workstream` name, or null: the action, and the first address before any option. A `<nnn>-<subject>` or `<nnn>/N<nnn>` address is the old shape's. */
export function namedBy(argv: readonly string[]): (Named & { action: string }) | null {
  if (argv[0] !== "workstream") return null;
  const stop = argv.findIndex((word) => word.startsWith("-"));
  const lead = argv.slice(1, stop < 0 ? undefined : stop);
  const at = lead.findIndex((word) => /^(?:[1-9]\d*(?:-O[1-9]\d*)?|(?:[1-9]\d*\/)?[QqSs][1-9]\d*)$/.test(word));
  if (at < 1) return null;
  const action = lead.slice(0, at).join(" ");
  const address = lead[at];
  if (/-O\d+$/.test(address)) return { action, folder: "workstreams-order", id: address };
  if (/[QqSs]\d+$/.test(address)) return { action, folder: "workstreams-decision", id: address.replace(/^.*[QqSs]/, "") };
  return { action, folder: NAMED.find((one) => one.words.test(action))?.folder ?? "workstreams-workstream", id: address };
}

/** The local branches and origin's, the local ones first, each with the ref to read it by. */
const branchesOf = (root: string): { name: string; ref: string }[] =>
  (attempt(root, ["for-each-ref", "--format=%(refname)", "refs/heads", "refs/remotes/origin"]) ?? "").split("\n").filter((ref) => ref && !ref.endsWith("/HEAD"))
    .map((ref) => ({ ref, name: ref.replace(/^refs\/(?:heads|remotes\/origin)\//, "") }));

const parse = (text: string | null): any => { try { return JSON.parse(text ?? ""); } catch { return null; } };

/** Where a named record is, against the branch the checkout is on: `stay`, or the branch to stand on, the workstream it is for, and the finished fix's branch it first moves up to. */
export type Place = { stay: true } | { stay: false; branch: string; current: string; workstream: string; here: boolean; inSet: boolean; forward?: string };

/** What a caller that asks for many records has read already, so git is not asked for it once for each: the checkout, its branches, and whether a branch holds the record. */
type Known = { root: string; under: string; current: string; branches: { name: string; ref: string }[]; holds: (branch: { ref: string }) => boolean };

/**
 * Reads where a record's workstream lives. A record already here on a branch of its own workstream stays; one whose workstream has a branch that holds it, or that only
 * another branch holds, names that branch. A record no branch holds stays, so the command says itself that it finds none.
 */
export function placeOf(records: string, named: Named, login: string, known?: Known): Place {
  const stay: Place = { stay: true };
  const root = known?.root ?? attempt(dirname(records), ["rev-parse", "--show-toplevel"]);
  if (root === null) return stay;
  const under = known?.under ?? join(relative(root, realpathSync(dirname(records))), basename(records));
  const file = `${named.folder}/${named.id}.json`;
  const current = known?.current ?? attempt(root, ["rev-parse", "--abbrev-ref", "HEAD"]) ?? "HEAD";
  const inSet = /\/\.worktrees\//.test(root);
  const here = existsSync(join(records, file));
  if (here && inSet) return stay;
  const branches = known?.branches ?? branchesOf(root);
  const holds = known?.holds ?? ((branch: { ref: string }): boolean => attempt(root, ["cat-file", "-e", `${branch.ref}:${under}/${file}`]) !== null);
  const holder = here ? null : branches.find(holds) ?? null;
  if (!here && holder === null) return stay;
  const from = here ? "HEAD" : holder!.ref;
  const readAt = (path: string): any => parse(attempt(root, ["show", `${from}:${path}`]));
  const workstream = workstreamOfRecord(`${under}/${file}`, readAt);
  const record = workstream === null ? null : readAt(`${under}/workstreams-workstream/${workstream}.json`);
  if (workstream === null || !record?.subject) return here ? stay : { stay: false, branch: holder!.name, current, workstream: workstream ?? "?", here, inSet };
  const home = branchFor(workstream, login, record.owner ?? null, "feat", record.subject) as string;
  const stem = branchFor(workstream, login, null, "feat", record.subject) as string;
  const fix = branchFor(workstream, login, null, "fix", record.subject) as string;
  // While a fix is under way the workstream's records are on its fix branch, and on its own again once the fix has shipped or been dropped.
  const work = workBranch(root, under, workstream, login, record.owner ?? null, record.subject);
  const moves = work.branch === fix ? current !== fix : current === fix && work.branch !== null && branches.some((one) => one.name === work.branch);
  if (work.forward !== null) return { stay: false, branch: work.branch as string, current, workstream, here, inSet, forward: work.forward };
  if (here && !moves && (current === fix || current === stem || current.startsWith(`${stem}-`))) return stay;
  // A merged branch may be gone: `develop` holds the workstream then.
  const target = [...(work.branch === fix ? [fix] : []), home, stem, fix, DEVELOP].map((name) => branches.find((one) => one.name === name)).find((one) => one !== undefined && holds(one)) ?? holder;
  return target === null || target.name === current ? stay : { stay: false, branch: target.name, current, workstream, here, inSet };
}

/**
 * Stands the devex checkout on the branch of the workstream the running command names, before the command reads or writes a record. It switches a clean checkout and prints
 * one line; it refuses, changing nothing, where files are uncommitted or the checkout is a worktree set's own. `SPN_DEVEX_NO_SHARE=1` turns it off with the sharing.
 */
export function standOnBranch(records: string, login: string, argv: readonly string[] = process.argv.slice(2)): void {
  if (process.env.SPN_DEVEX_NO_SHARE === "1") return;
  const named = namedBy(argv);
  if (named === null) return;
  const place = placeOf(records, named, login);
  if (!place.stay) {
    const root = git(dirname(records), ["rev-parse", "--show-toplevel"]);
    const where = `workstream ${place.workstream} is on \`${place.branch}\``;
    if (place.inSet) throw new BranchFault(`${where}, and this checkout is a worktree set's own, which stays on \`${place.current}\`. Run it in the devex repository of the workspace, or in that workstream's own set.`);
    const dirty = (attempt(root, ["status", "--porcelain", "--untracked-files=all"]) ?? "").split("\n").filter(Boolean).map((line) => line.slice(3));
    if (dirty.length || place.current === "HEAD") {
      if (place.here && READS.test(named.action)) {
        console.error(`branch · read from the copy on \`${place.current}\`, which may be older: ${where}, and uncommitted files keep the checkout here`);
        return;
      }
      const why = dirty.length ? `${dirty.length} uncommitted file${dirty.length === 1 ? "" : "s"} (${dirty.slice(0, 3).join(", ")}${dirty.length > 3 ? ", …" : ""})` : "a commit no branch names";
      throw new BranchFault(`changed nothing: ${where}, and the devex repository is on \`${place.current === "HEAD" ? "no branch" : place.current}\` with ${why}. Commit ${dirty.length === 1 ? "it" : "them"} there, then run \`git -C ${root} checkout ${place.branch}\` and this command again.`);
    }
    try {
      if (place.branch !== place.current) git(root, ["checkout", "--quiet", place.branch]);
      if (place.forward) git(root, ["merge", "--ff-only", "--quiet", attempt(root, ["rev-parse", "--verify", "--quiet", `refs/heads/${place.forward}`]) === null ? `origin/${place.forward}` : place.forward]);
    }
    catch (error) { throw new BranchFault(`changed nothing: ${where}, and git did not switch to it: ${String((error as { stderr?: string }).stderr ?? (error as Error).message).trim().split("\n")[0]}`); }
    if (place.forward) console.error(`branch · \`${place.branch}\` moved up to \`${place.forward}\`, whose fix is finished`);
    if (place.branch !== place.current) console.error(`branch · the devex repository moved from \`${place.current}\` to \`${place.branch}\`, where the records of workstream ${place.workstream} are`);
  }
}

/** The repository the records stand in, the records' path under it, the branch checked out, and whether the checkout is a worktree set's own; null where it is no git checkout. */
function checkoutOf(records: string): { root: string; under: string; current: string; inSet: boolean } | null {
  const root = attempt(dirname(records), ["rev-parse", "--show-toplevel"]);
  if (root === null || process.env.SPN_DEVEX_NO_SHARE === "1") return null;
  return { root, under: join(relative(root, realpathSync(dirname(records))), basename(records)), current: attempt(root, ["rev-parse", "--abbrev-ref", "HEAD"]) ?? "HEAD", inSet: /\/\.worktrees\//.test(root) };
}

const uncommitted = (root: string): string[] => (attempt(root, ["status", "--porcelain", "--untracked-files=all"]) ?? "").split("\n").filter(Boolean).map((line) => line.slice(3));
const firstLine = (error: unknown): string => String((error as { stderr?: string }).stderr || (error as Error).message).trim().split("\n")[0];

/**
 * Stands the checkout on `develop` before a workstream is opened, so its branch starts there and not from another open workstream's. It refuses, changing nothing, where
 * files are uncommitted on another branch. A set's checkout, and a repository whose `develop` holds no workstreams dataset yet, stay where they are.
 */
export function standOnDevelop(records: string): void {
  const at = checkoutOf(records);
  if (at === null || at.inSet) return;
  attempt(at.root, ["fetch", "--quiet", "origin"]);
  const from = branchesOf(at.root).find((one) => one.name === DEVELOP);
  if (from === undefined || attempt(at.root, ["cat-file", "-e", `${from.ref}:${dirname(at.under)}/dataset.json`]) === null) return;
  if (at.current !== DEVELOP) {
    const files = uncommitted(at.root);
    if (files.length) throw new BranchFault(`changed nothing: a new workstream's branch starts from \`${DEVELOP}\`, and the devex repository is on \`${at.current}\` with ${files.length} uncommitted file${files.length === 1 ? "" : "s"} (${files.slice(0, 3).join(", ")}${files.length > 3 ? ", …" : ""}). Commit there, then run \`git -C ${at.root} checkout ${DEVELOP}\` and this command again.`);
    try { git(at.root, ["checkout", "--quiet", DEVELOP]); } catch (error) { throw new BranchFault(`changed nothing: a new workstream's branch starts from \`${DEVELOP}\`, and git did not switch to it: ${firstLine(error)}`); }
    console.error(`branch · the devex repository moved from \`${at.current}\` to \`${DEVELOP}\`, where a new workstream's branch starts`);
  }
  if (attempt(at.root, ["rev-parse", "--verify", "--quiet", `refs/remotes/origin/${DEVELOP}`]) !== null) attempt(at.root, ["merge", "--ff-only", "--quiet", `origin/${DEVELOP}`]);
}

/**
 * What a close does to the workstream's branch, as one line, once the close is committed there. With no remote it merges the branch into `develop` with a merge commit and
 * keeps the branch; a conflict undoes only that merge and names the files. With a remote it merges, pushes and opens nothing, and names the pull request as the next step.
 */
export function landClosed(records: string, login: string, workstream: string): string | null {
  const at = checkoutOf(records);
  if (at === null) return null;
  const branch = at.current;
  if (branch === DEVELOP || branch === "HEAD") return null;
  if (attempt(at.root, ["remote", "get-url", "origin"]) !== null)
    return `next · \`${branch}\` goes into \`${DEVELOP}\` by a pull request: run \`spnutils repo pr open\` in ${at.root}`;
  const byHand = `\`git -C ${at.root} checkout ${DEVELOP}\`, then \`git -C ${at.root} merge --no-ff ${branch}\``;
  if (at.inSet) return `${DEVELOP} · not merged: this checkout is a worktree set's own and stays on \`${branch}\`. Merge that branch in the devex repository of the workspace`;
  if (attempt(at.root, ["rev-parse", "--verify", "--quiet", `refs/heads/${DEVELOP}`]) === null) return `${DEVELOP} · not merged: the devex repository has no \`${DEVELOP}\` branch, and the records stay on \`${branch}\``;
  const files = uncommitted(at.root);
  if (files.length) return `${DEVELOP} · not merged: ${files.length} uncommitted file${files.length === 1 ? "" : "s"} (${files.slice(0, 3).join(", ")}${files.length > 3 ? ", …" : ""}). Commit there, then run ${byHand}`;
  try { git(at.root, ["checkout", "--quiet", DEVELOP]); } catch (error) { return `${DEVELOP} · not merged: git did not switch to it: ${firstLine(error)}`; }
  try { git(at.root, ["merge", "--no-ff", "--quiet", "-m", `records(${workstream}): merge ${branch} into ${DEVELOP} — ${login}`, branch]); }
  catch (error) {
    const clash = (attempt(at.root, ["diff", "--name-only", "--diff-filter=U"]) ?? "").split("\n").filter(Boolean);
    if (attempt(at.root, ["rev-parse", "--verify", "--quiet", "MERGE_HEAD"]) !== null) attempt(at.root, ["merge", "--abort"]);
    attempt(at.root, ["checkout", "--quiet", branch]);
    return `${DEVELOP} · not merged, and nothing changed there: ${clash.length ? `both sides changed ${clash.join(", ")}` : firstLine(error)}. ${workstream} stays closed on \`${branch}\``;
  }
  return `${DEVELOP} · \`${branch}\` merged here, and the branch stays; the devex repository is on \`${DEVELOP}\``;
}

/**
 * A records folder that holds each workstream as the branch that carries it says, for a command that lists them all: the checkout's own files where they are that
 * workstream's, else its branch, or `develop` once the branch is merged. It is the folder itself where every workstream is read from the files; else a copy, for reading
 * only. Nothing is switched, and no index is touched.
 *
 * Hooks ask this before each tool call, so the copy is made once for each state of the branches and of the checkout's uncommitted records, and kept in the git directory
 * (`keptFor`); a call that finds it asks git three things.
 */
export function everyWorkstream(records: string, login: string): string {
  if (process.env.SPN_DEVEX_NO_SHARE === "1") return records;
  const near = dirname(records);
  const [root, gitDir, current = "HEAD"] = (attempt(near, ["rev-parse", "--show-toplevel", "--git-common-dir", "--abbrev-ref", "HEAD"]) ?? "").split("\n");
  if (!root || !gitDir || /\/\.worktrees\//.test(root)) return records;
  const at = { root, under: join(relative(root, realpathSync(near)), basename(records)), current };
  const refs = attempt(root, ["for-each-ref", "--format=%(refname) %(objectname)", "refs/heads", "refs/remotes/origin"]) ?? "";
  // The commit too, for a checkout that no branch names.
  const head = current === "HEAD" ? attempt(root, ["rev-parse", "HEAD"]) : null;
  const changed = (attempt(root, ["--no-optional-locks", "status", "--porcelain", "-z", "--no-renames", "--untracked-files=all", "--", at.under]) ?? "").split("\0").filter(Boolean)
    .map((line) => { try { const one = statSync(join(root, line.slice(3))); return [line, one.mtimeMs, one.size]; } catch { return [line]; } });
  const key = createHash("sha256").update(JSON.stringify([KEPT, at, login, head, refs, changed])).digest("hex").slice(0, 32);
  const kept = keptFor(join(resolve(near, gitDir), "spn-workstreams"), key, (into) => fromBranches(records, login, at, into));
  if (kept.own) process.once("exit", () => rmSync(kept.folder, { recursive: true, force: true }));
  return kept.copied ? join(kept.folder, basename(near), "records") : records;
}

const TYPE = "workstreams-workstream";
/** The shape of what is kept: raised when `fromBranches` answers differently for the same branches, so an older plugin's answer is never read. */
const KEPT = 1;
const UNUSED = 600_000;

type Kept = { folder: string; copied: boolean; own: boolean };

/**
 * What `make` writes into a folder, kept under `store` by `key` and found there by the next call with the same key; `make` answers whether it copied anything. The folder
 * is made beside its place and renamed into it, so no call reads half of one, and one unused for ten minutes is removed. Where it cannot be kept it is this call's own.
 */
function keptFor(store: string, key: string, make: (into: string) => boolean): Kept {
  const place = join(store, key);
  const mark = join(place, "kept.json");
  try {
    const { copied } = JSON.parse(readFileSync(mark, "utf8"));
    try { utimesSync(place, new Date(), new Date()); } catch { /* read all the same */ }
    return { folder: place, copied, own: false };
  } catch { /* not made yet */ }
  let made: string;
  try { mkdirSync(store, { recursive: true }); made = mkdtempSync(join(store, "new-")); } catch { made = mkdtempSync(join(tmpdir(), "spn-workstreams-")); }
  let copied: boolean;
  try { copied = make(made); writeFileSync(join(made, "kept.json"), JSON.stringify({ copied })); } catch (error) { rmSync(made, { recursive: true, force: true }); throw error; }
  try { renameSync(made, place); } catch { return { folder: made, copied, own: true }; }
  try { for (const name of readdirSync(store)) if (name !== key && Date.now() - statSync(join(store, name)).mtimeMs > UNUSED) rmSync(join(store, name), { recursive: true, force: true }); } catch { /* another call is at it */ }
  return { folder: place, copied, own: false };
}

/** Writes `<into>/<dataset>/records` with each workstream from the ref that holds it, or from the checkout's own files; false, with nothing written, where they all are read from the files. */
function fromBranches(records: string, login: string, at: { root: string; under: string; current: string }, into: string): boolean {
  const branches = branchesOf(at.root);
  const here = new Set<string>(existsSync(join(records, TYPE)) ? readdirSync(join(records, TYPE)).flatMap((name) => /^(\d+)\.json$/.exec(name)?.[1] ?? []) : []);
  const inRef = new Map<string, Set<string>>();
  const ids = new Set<string>(here);
  const landed: { name: string; ref: string; holds: Set<string> }[] = [];
  for (const one of branches) {
    const holds = new Set((attempt(at.root, ["ls-tree", "--name-only", one.ref, `${at.under}/${TYPE}/`]) ?? "").split("\n").flatMap((line) => /\/(\d+)\.json$/.exec(line)?.[1] ?? []));
    for (const id of holds) ids.add(id);
    inRef.set(one.ref, holds);
    if (one.name === DEVELOP) landed.push({ ...one, holds });
  }
  const merged = (ref: string, id: string): { name: string; ref: string } | undefined => landed.find((one) => one.holds.has(id) && attempt(at.root, ["merge-base", "--is-ancestor", ref, one.ref]) !== null);
  // A workstream with no branch of its own left is `develop`'s, told without asking git once more, so a long list of closed ones costs a session start nothing.
  const branched = new Set(branches.flatMap((one) => /^(?:feat|fix)\/0*(\d+)-/.exec(one.name)?.[1] ?? []));
  // The ref each workstream is read by; an empty one is the checkout's own files.
  const from = new Map<string, string>();
  for (const id of ids) {
    if (!branched.has(id) && (here.has(id) || landed.some((one) => one.holds.has(id)))) {
      const held = at.current === DEVELOP ? undefined : landed.find((one) => one.holds.has(id));
      from.set(id, held?.ref ?? "");
      continue;
    }
    const place = placeOf(records, { folder: TYPE, id }, login, { ...at, branches, holds: ({ ref }) => inRef.get(ref)?.has(id) ?? false });
    const held = place.stay ? undefined : branches.find((one) => one.name === (place.forward ?? place.branch));
    const chosen = held && (merged(held.ref, id) ?? held);
    from.set(id, chosen === undefined || chosen.name === at.current ? "" : chosen.ref);
  }
  const read = [...new Set(from.values())];
  if (read.every((ref) => ref === "")) return false;
  const whole = join(into, basename(dirname(records)), "records");
  for (const [n, ref] of read.entries()) {
    const source = ref === "" ? records : join(into, `${n}`, "records");
    if (ref !== "") {
      mkdirSync(source, { recursive: true });
      const env = { ...process.env, GIT_INDEX_FILE: join(into, `${n}`, "index") };
      for (const args of [["read-tree", `${ref}:${at.under}`], ["checkout-index", "--all", `--prefix=${source}/`]]) execFileSync("git", ["-C", at.root, ...args], { env, stdio: "ignore", timeout: 60000 });
    }
    for (const folder of existsSync(source) ? readdirSync(source) : []) {
      for (const name of folder.startsWith("workstreams-") ? readdirSync(join(source, folder)) : []) {
        const file = join(source, folder, name);
        const owner = workstreamOfRecord(/\.jsonl?$/.test(name) ? file : `${file}.json`);
        if (owner !== null && from.get(owner) === ref) cpSync(file, join(whole, folder, name), { recursive: true });
      }
    }
    if (ref !== "") rmSync(join(into, `${n}`), { recursive: true, force: true });
  }
  return true;
}
