// RESTATES: spn-foundation docs/04-capabilities/01-devex/01-lifecycle/05-deliver.md § Local releases
//           RULE.DEVEX.FUNCTION.134, a workstream does not close while a working tree still points into a build it made
//           RULE.DEVEX.FUNCTION.136, the store is cleaned at the workstream's close, and only of that workstream's builds
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// The builds a closing workstream left in the machine store. `spnutils` is the store's one writer and its one reader
// (RULE.DEVEX.UTILS.076), so this asks its commands and never opens a folder of the store.

import { execFileSync } from "node:child_process";
import { resolve } from "node:path";

/** What `spnutils store show --json` says of one build, as far as a close reads it. */
export type StoreBuild = {
  kind: string; org: string; name: string; version: string; folder: string;
  release: { workstream?: string | null; workspace?: string | null } | null;
  pinnedBy: string[];
};

/** One `spnutils` call: its exit, its output and whether the program was found at all. */
export type StoreCall = (args: string[], cwd: string) => { ok: boolean; missing: boolean; out: string };

export const spnutils: StoreCall = (args, cwd) => {
  try {
    return { ok: true, missing: false, out: execFileSync("spnutils", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], maxBuffer: 64 * 1024 * 1024 }) };
  } catch (error) {
    const fault = error as NodeJS.ErrnoException & { stderr?: string; stdout?: string };
    return { ok: false, missing: fault.code === "ENOENT", out: `${fault.stderr ?? ""}${fault.stdout ?? ""}`.trim() || fault.message };
  }
};

/**
 * The store's builds that this workstream of this workspace made. `builds` is null where the store could not be read:
 * `fault` then says why, and it is null where this machine has no `spnutils`, so it has no store either.
 */
export function workstreamBuilds(root: string, workstream: string, call: StoreCall = spnutils): { builds: StoreBuild[] | null; fault: string | null } {
  const shown = call(["store", "show", "--json"], root);
  if (!shown.ok) return { builds: null, fault: shown.missing ? null : shown.out };
  let all: StoreBuild[];
  try {
    all = (JSON.parse(shown.out.slice(shown.out.indexOf("{"))) as { builds: StoreBuild[] }).builds;
    if (!Array.isArray(all)) throw new Error("no builds");
  } catch { return { builds: null, fault: "`spnutils store show --json` answered in no form this command reads" }; }
  return { builds: all.filter((one) => one.release?.workstream === workstream && !!one.release.workspace && resolve(one.release.workspace) === resolve(root)), fault: null };
}

const nameOf = (one: StoreBuild): string => `${one.name} ${one.version}`;

/** The refusal naming each of the workstream's builds a working tree still points into, or null where none does. */
export function pinRefusal(workstream: string, builds: readonly StoreBuild[]): string | null {
  const pinned = builds.filter((one) => one.pinnedBy.length > 0);
  if (!pinned.length) return null;
  const trees = [...new Set(pinned.flatMap((one) => one.pinnedBy))].sort();
  return `a working tree still points into ${pinned.length === 1 ? "a local build" : `${pinned.length} local builds`} of ${workstream}: ` +
    `${pinned.map((one) => `${nameOf(one)} (${one.pinnedBy.join(", ")})`).join(" · ")}. Put each tree back on a registry release with ` +
    `\`spnutils apps pins switch --to registry\` run in it: ${trees.join(", ")} (RULE.DEVEX.FUNCTION.134)`;
}

/**
 * The close's own sweep: it lists the workstream's builds, then asks `spnutils` to remove those and no others. It
 * never falls back to the machine sweep, which takes other workstreams' builds. Returns the lines to print.
 */
export function sweepWorkstreamBuilds(root: string, workstream: string, builds: readonly StoreBuild[], call: StoreCall = spnutils, print: (line: string) => void = console.log): void {
  if (!builds.length) { print(`store · no local build of ${workstream} to sweep`); return; }
  print(`store · ${builds.length} local build(s) of ${workstream} to sweep:`);
  for (const one of builds) print(`  ${one.kind} ${nameOf(one)} · ${one.folder}`);
  const swept = call(["store", "sweep", "--workstream", workstream], root);
  if (swept.ok) { print(swept.out.trim() || "store · swept"); return; }
  print(`store · nothing was swept, the builds listed above stay: \`spnutils store sweep --workstream ${workstream}\` answered ${swept.out.split("\n")[0]}. ` +
    "Run that command once this machine's `spnutils` has it; `spnutils store sweep` also takes them, 14 days after their release.");
}
