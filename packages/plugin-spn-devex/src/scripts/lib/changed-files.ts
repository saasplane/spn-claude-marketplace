// RESTATES: spn-foundation docs/04-capabilities/01-devex/03-agent/01-agent/02-review-gates.md § Verify each commit
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// The files a change carries, each with its text on both sides and the lines it adds. It asks git alone, so it never matters whether a file
// was written by the write tool, by a shell command, by a script or by a move.
//
// THREE CHANGES, ONE READER. What is staged; the working tree for the paths a commit names; and a branch against the base it left. Git is called
// a fixed number of times however many files there are. Every file is read, whatever its path, since a secret is one wherever it is written.
//
// NOTHING IS PASSED OVER IN SILENCE. A file that cannot be read is in `unread` with why, and so is a path the caller names that holds no change.
// Only a deleted file is left out: it holds nothing to check.
//
//   called by: lib/verify.ts

import { execFileSync } from "node:child_process";
import { existsSync, lstatSync, readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";
import type { ChangedFile } from "../../../../plugin-support-lib/src/lib/checker.ts";

/** Which change to read: what is staged, the working tree (every tracked change where `paths` is empty), or `head` since it left `base`. */
export type Change = { from: "staged" } | { from: "tree"; paths: string[] } | { from: "base"; base: string; head: string };

/** A changed file before its kind is known. */
export type Carried = Omit<ChangedFile, "kind" | "isNamedByExport">;

/** What a change holds: the files read, and the paths that were not, each with why. */
export type Read = { repository: string; files: Carried[]; unread: Array<{ path: string; why: string }> };

/** The most of one file the step reads, in bytes. */
export const FILE_BYTES = 1024 * 1024;
/** Git's own name for a tree that holds nothing, which a first commit is compared with. */
const EMPTY_TREE = "4b825dc642cb6eb9a060e54bf8d69288fbee4904";
const NO_BLOB = /^0+$/;

const git = (dir: string, args: string[], input?: string): Buffer =>
  execFileSync("git", ["-C", dir, "-c", "core.quotePath=false", ...args], { input, stdio: ["pipe", "pipe", "pipe"], maxBuffer: 1 << 29 });
const isIgnored = (dir: string, path: string): boolean => { try { git(dir, ["check-ignore", "-q", "--", path]); return true; } catch { return false; } };
const lineOf = (dir: string, args: string[]): string => git(dir, args).toString("utf8").trim();

/** The arguments that name a change to `git diff`. */
function spanOf(dir: string, change: Change): { span: string[]; paths: string[] } {
  if (change.from === "staged") return { span: ["--cached"], paths: [] };
  if (change.from === "base") return { span: [lineOf(dir, ["merge-base", change.base, change.head]), change.head], paths: [] };
  let head = "HEAD";
  try { lineOf(dir, ["rev-parse", "--verify", "-q", "HEAD"]); } catch { head = EMPTY_TREE; }
  return { span: [head], paths: change.paths };
}

/** The texts of many blobs from one `git cat-file`; a blob past the size is null. */
function blobs(dir: string, ids: readonly string[]): Map<string, Buffer | null> {
  const out = new Map<string, Buffer | null>();
  const unique = [...new Set(ids)];
  if (!unique.length) return out;
  const wanted = git(dir, ["cat-file", "--batch-check"], `${unique.join("\n")}\n`).toString("utf8").split("\n").filter(Boolean).filter((line) => {
    const [id, , size] = line.split(" ");
    const fits = Number(size) <= FILE_BYTES;
    if (!fits) out.set(id, null);
    return fits;
  }).map((line) => line.split(" ")[0]);
  if (!wanted.length) return out;
  const all = git(dir, ["cat-file", "--batch"], `${wanted.join("\n")}\n`);
  let at = 0;
  while (at < all.length) {
    const head = all.indexOf(10, at);
    if (head < 0) break;
    const [id, , size] = all.toString("utf8", at, head).split(" ");
    out.set(id, all.subarray(head + 1, head + 1 + Number(size)));
    at = head + 1 + Number(size) + 1;
  }
  return out;
}

/** The numbers of the lines each file gains, read from a patch with no context. */
function addedLines(patch: string): Map<string, Set<number>> {
  const out = new Map<string, Set<number>>();
  let current = new Set<number>();
  let left = 0; // the lines of the current hunk still to come, so a line that only looks like a header is never read as one
  for (const line of patch.split("\n")) {
    if (left > 0) { if (line[0] !== "\\") left -= 1; continue; }
    if (line.startsWith("+++ ")) { current = new Set(); out.set(line.slice(4).replace(/^b\//, "").replace(/\t$/, ""), current); continue; }
    const hunk = /^@@ -\d+(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/.exec(line);
    if (!hunk) continue;
    const count = hunk[3] === undefined ? 1 : Number(hunk[3]);
    for (let one = 0; one < count; one += 1) current.add(Number(hunk[2]) + one);
    left = count + (hunk[1] === undefined ? 1 : Number(hunk[1]));
  }
  return out;
}

/** The added lines as text, each run of them parted from the next by an empty line. */
function textOf(after: string, lines: ReadonlySet<number>): string {
  const all = after.split("\n");
  const out: string[] = [];
  let last = 0;
  for (const at of [...lines].sort((a, b) => a - b)) {
    if (last && at !== last + 1) out.push("");
    out.push(all[at - 1] ?? "");
    last = at;
  }
  return out.join("\n");
}

const isText = (bytes: Buffer): boolean => !bytes.subarray(0, 8000).includes(0);

/** Whether a pathspec names one path or folder, and no pattern. */
const isPlain = (spec: string): boolean => !/[*?[]|^:/.test(spec);

/** Reads a change. */
export function readChange(dir: string, change: Change): Read {
  const repository = lineOf(dir, ["rev-parse", "--show-toplevel"]);
  const { span, paths } = spanOf(dir, change);
  const limit = paths.length ? ["--", ...paths] : [];
  const read: Read = { repository, files: [], unread: [] };
  const seen: string[] = []; // every path git names, a deleted one and the old name of a moved one with them
  // Each entry: `:<mode> <mode> <blob> <blob> <status>`, then its path, then its new path where it was moved.
  const fields = git(dir, ["diff", "--raw", "-z", "-M", "--no-abbrev", "--no-ext-diff", ...span, ...limit]).toString("utf8").split("\0");
  const entries: Array<{ path: string; was: string; now: string; isNewPath: boolean }> = [];
  for (let at = 0; at < fields.length && fields[at].startsWith(":"); ) {
    const [, mode, was, now, status] = fields[at].slice(1).split(" ");
    const moved = /^[RC]/.test(status);
    const path = resolve(repository, fields[at + (moved ? 2 : 1)]);
    seen.push(path, resolve(repository, fields[at + 1]));
    at += moved ? 3 : 2;
    if (status === "D") continue;
    if (!mode.startsWith("100")) { read.unread.push({ path, why: mode === "160000" ? "a nested repository" : "a link" }); continue; }
    entries.push({ path, was, now, isNewPath: moved || status === "A" });
  }
  const tree = change.from === "tree";
  const texts = blobs(dir, entries.flatMap((one) => [one.was, tree ? "" : one.now]).filter((id) => id && !NO_BLOB.test(id)));
  const gained = entries.length
    ? addedLines(git(dir, ["diff", "-U0", "-M", "--no-color", "--no-ext-diff", "--no-textconv", "--src-prefix=a/", "--dst-prefix=b/", ...span, ...limit]).toString("utf8"))
    : new Map<string, Set<number>>();
  const fromDisk = (path: string): Buffer | null => (statSync(path).size <= FILE_BYTES ? readFileSync(path) : null);
  const take = (path: string, before: Buffer | null | undefined, after: Buffer | null, lines: Set<number> | null, isNewPath: boolean): void => {
    if (after === null || before === null) { read.unread.push({ path, why: `past ${FILE_BYTES / 1024} KB` }); return; }
    if (!isText(after)) { read.unread.push({ path, why: "no text" }); return; }
    const text = after.toString("utf8");
    const added = lines ?? new Set(text.split("\n").map((_, at) => at + 1));
    read.files.push({ path, repository, before: before?.toString("utf8") ?? null, after: text, added: lines ? textOf(text, lines) : text, addedLines: added, isNewPath });
  };
  for (const one of entries) {
    const isNew = NO_BLOB.test(one.was);
    const after = tree ? fromDisk(one.path) : texts.get(one.now) ?? null;
    take(one.path, isNew ? undefined : texts.get(one.was) ?? null, after, isNew ? null : gained.get(one.path.slice(repository.length + 1)) ?? new Set(), one.isNewPath);
  }
  // A PATH A COMMIT NAMES MAY STILL BE OUTSIDE THE INDEX: `git add <path> && git commit -- <path>` is read before either has run.
  if (tree && paths.length)
    for (const name of git(dir, ["ls-files", "-z", "--others", "--exclude-standard", "--full-name", "--", ...paths]).toString("utf8").split("\0").filter(Boolean)) {
      const path = resolve(repository, name);
      seen.push(path);
      if (lstatSync(path).isSymbolicLink()) { read.unread.push({ path, why: "a link" }); continue; }
      take(path, undefined, fromDisk(path), null, true);
    }
  for (const spec of paths.filter(isPlain)) {
    const path = resolve(dir, spec);
    if (seen.some((one) => one === path || one.startsWith(`${path}/`)) || path === repository) continue;
    read.unread.push({ path, why: !existsSync(path) ? "not there yet" : isIgnored(dir, path) ? "ignored by git" : "no change in it" });
  }
  return read;
}
