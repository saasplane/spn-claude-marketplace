// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § Closing a workstream
//           RULE.DEVEX.WORKSPACE.819, a close sweeps what the workstream left on the machine, and what is in doubt stays
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// What a closed workstream left on this machine beside its local builds (`lib/local-builds.ts`): its folders under
// `~/.saasplane/cache/` and its worktrees that are clean and merged. It never removes a shared cache, a folder a running
// program stands in, or anything it cannot tell is this workstream's, and it says in one line what it left and why.

import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, realpathSync, rmSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { basename, join, sep } from "node:path";
import { spnutils, type StoreCall } from "./local-builds.ts";

/** The caches every workstream shares: no close removes one. */
export const SHARED_CACHES: ReadonlySet<string> = new Set(["design-system", "opentofu-providers", "plugins", "verdicts", "site-refresh", "surface-owners"]);

/** The machine home: `SPN_MACHINE_HOME`, else `~/.saasplane`. */
export const machineHome = (): string => process.env.SPN_MACHINE_HOME || join(homedir(), ".saasplane");

const real = (path: string): string => { try { return realpathSync(path); } catch { return path; } };
const within = (path: string, folder: string): boolean => path === folder || path.startsWith(folder + sep);

/** Every running program's working folder and command line, or null where they cannot be read. */
export function runningPrograms(): string[] | null {
  try {
    const read = (program: string, args: string[]): string => execFileSync(program, args, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], maxBuffer: 64 * 1024 * 1024 });
    const commands = read("ps", ["-axo", "command="]).split("\n");
    // `lsof` exits non-zero when one process cannot be read, with the rest of its answer on stdout.
    let folders: string;
    try { folders = read("lsof", ["-w", "-d", "cwd", "-Fn"]); } catch (error) { folders = String((error as { stdout?: string }).stdout ?? ""); }
    if (!folders) return null;
    return [...commands, ...folders.split("\n").filter((line) => line.startsWith("n")).map((line) => line.slice(1))].filter(Boolean);
  } catch { return null; }
}

/** True where a program stands in the folder or names it; true also where the programs cannot be read. */
export function inUse(folder: string, programs: readonly string[] | null): boolean {
  if (programs === null) return true;
  const paths = [...new Set([folder, real(folder)])];
  return programs.some((line) => paths.some((path) => within(line, path) || line.includes(path + sep) || line.endsWith(path) || line.includes(`${path} `)));
}

/** Whether a cache folder's name says it is this workstream's: the workstream's folder name, or `<nnn>-review…`. */
export function ownsCache(name: string, workstream: string): boolean {
  const number = workstream.split("-")[0];
  return name === workstream || name.startsWith(`${workstream}-`) || name === `${number}-review` || name.startsWith(`${number}-review-`);
}

export type Sweep = { removed: string[]; left: Array<{ path: string; why: string }> };

/** Removes this workstream's folders under the machine's cache, and names what it left that no workstream claims. */
export function sweepCache(root: string, workstream: string, home: string = machineHome(), programs: () => string[] | null = runningPrograms): Sweep {
  const out: Sweep = { removed: [], left: [] };
  const cache = join(home, "cache");
  if (!existsSync(cache)) return out;
  // A workspace made in the system's temporary folder is a test's or a trial's, and never cleans the machine's own home.
  if (within(real(root), real(tmpdir())) && !within(real(home), real(tmpdir()))) return out;
  let running: string[] | null | undefined;
  for (const entry of readdirSync(cache, { withFileTypes: true })) {
    if (!entry.isDirectory() || SHARED_CACHES.has(entry.name)) continue;
    const path = join(cache, entry.name);
    if (!ownsCache(entry.name, workstream)) {
      // A folder that leads with another workstream's number is that one's; a folder that leads with none is in doubt.
      if (!/^\d{3}-/.test(entry.name)) out.left.push({ path, why: "its name says no workstream" });
      continue;
    }
    running ??= programs();
    if (inUse(path, running)) { out.left.push({ path, why: running === null ? "the running programs cannot be read" : "a running program uses it" }); continue; }
    try { rmSync(path, { recursive: true, force: true }); out.removed.push(path); }
    catch (error) { out.left.push({ path, why: (error as Error).message }); }
  }
  return out;
}

/** Removes the workstream's set of worktrees by the command that owns them, unless a running program uses it. */
export function sweepWorktrees(root: string, workstream: string, call: StoreCall = spnutils, programs: () => string[] | null = runningPrograms): Sweep {
  const set = join(root, ".worktrees", workstream);
  if (!existsSync(set)) return { removed: [], left: [] };
  const running = programs();
  if (inUse(set, running)) return { removed: [], left: [{ path: set, why: running === null ? "the running programs cannot be read" : "a running program uses it" }] };
  const done = call(["workspace", "worktree", "remove", workstream.split("-")[0]], root);
  return done.ok ? { removed: [set], left: [] } : { removed: [], left: [{ path: set, why: done.out.split("\n")[0] || "spnutils did not remove it" }] };
}

/** The lines a close prints for a sweep: what went, and one line naming what stayed and why. */
export function sweepLines(sweep: Sweep): string[] {
  const lines = sweep.removed.map((path) => `removed ${path}`);
  if (sweep.left.length) lines.push(`not cleaned: ${sweep.left.map((one) => `${basename(one.path)} (${one.why})`).join(" · ")}`);
  return lines;
}
