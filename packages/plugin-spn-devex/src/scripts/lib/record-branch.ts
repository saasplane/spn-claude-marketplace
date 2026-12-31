// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § Workstream branches (RULE.DEVEX.WORKSPACE.314, RULE.DEVEX.WORKSPACE.475)
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// A workstream's records live on its own branch of the devex repository, so two open workstreams in one checkout are never both in the files at once. A `workstream`
// command that names one therefore starts by standing on that workstream's branch: with a clean checkout it switches and says so in one line, and with uncommitted files it
// changes nothing, names the branch and gives the command. A checkout of a worktree set stays on its branch, whichever workstream is named.

import { execFileSync } from "node:child_process";
import { existsSync, realpathSync } from "node:fs";
import { basename, dirname, join, relative } from "node:path";
import { UsageFault } from "../../../../plugin-support-lib/src/lib/command.ts";
import { branchFor, workstreamOfRecord } from "./record-share.ts";

const git = (repo: string, args: string[]): string => execFileSync("git", ["-C", repo, ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], timeout: 60000 }).trimEnd();
const attempt = (repo: string, args: string[]): string | null => { try { return git(repo, args); } catch { return null; } };

/** The refusal to change branch. It is a usage fault, read by its own mark where a command reads another fault as "no such record". */
class BranchFault extends UsageFault { readonly isBranch = true; }
export const isBranchFault = (thrown: unknown): boolean => (thrown as { isBranch?: boolean } | null)?.isBranch === true;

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

/** Where a named record is, against the branch the checkout is on: `stay`, or the branch to stand on and the workstream it is for. */
export type Place = { stay: true } | { stay: false; branch: string; current: string; workstream: string; here: boolean; inSet: boolean };

/**
 * Reads where a record's workstream lives. A record already here on a branch of its own workstream stays; one whose workstream has a branch that holds it, or that only
 * another branch holds, names that branch. A record no branch holds stays, so the command says itself that it finds none.
 */
export function placeOf(records: string, named: Named, login: string): Place {
  const stay: Place = { stay: true };
  const root = attempt(dirname(records), ["rev-parse", "--show-toplevel"]);
  if (root === null) return stay;
  const under = join(relative(root, realpathSync(dirname(records))), basename(records));
  const file = `${named.folder}/${named.id}.json`;
  const current = attempt(root, ["rev-parse", "--abbrev-ref", "HEAD"]) ?? "HEAD";
  const inSet = /\/\.worktrees\//.test(root);
  const here = existsSync(join(records, file));
  if (here && inSet) return stay;
  const branches = branchesOf(root);
  const holds = (branch: { ref: string }): boolean => attempt(root, ["cat-file", "-e", `${branch.ref}:${under}/${file}`]) !== null;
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
  if (here && (current === fix || current === stem || current.startsWith(`${stem}-`))) return stay;
  const target = [home, stem, fix].map((name) => branches.find((one) => one.name === name)).find((one) => one !== undefined && holds(one)) ?? holder;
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
    try { git(root, ["checkout", "--quiet", place.branch]); }
    catch (error) { throw new BranchFault(`changed nothing: ${where}, and git did not switch to it: ${String((error as { stderr?: string }).stderr ?? (error as Error).message).trim().split("\n")[0]}`); }
    console.error(`branch · the devex repository moved from \`${place.current}\` to \`${place.branch}\`, where the records of workstream ${place.workstream} are`);
  }
}
