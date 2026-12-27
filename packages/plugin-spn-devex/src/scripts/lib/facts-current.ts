// RESTATES: spn-foundation docs/04-capabilities/01-devex/03-agent/01-agent/02-review-gates.md § Read enough: sources before a claim
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// A fact read once is read once (RULE.DEVEX.AGENT.228). `workstream fact write` pins each fact to the commit its source was read at, so a later window
// that meets the same file can tell whether the fact still holds: the file is unchanged since the commit. A read of such a file is a REREAD, counted
// on the loop stream and shown by `debug loop show`, and the fact is reused instead of the file read again.
//
// IT READS ONLY THE WORKSTREAMS THIS WINDOW WORKS ON, the facts file of each of their arcs (small JSON lines), and one `git diff --quiet` of the one
// file, so a read costs a few milliseconds. A failure finds no fact, and no check ever refuses.
//
//   called by: events/pretooluse.ts, on a Read call

import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join, relative } from "node:path";
import { arcIdsOf, factsFileOf, findWorkstream, readJsonl } from "./workstream.ts";
import { windowSet } from "./window.ts";
import type { Fact } from "./workstream-schema.ts";

/**
 * The fact of this window's workstreams that names `path` and still holds: its source is a file of a repository of the workspace at `root`, and the file
 * is unchanged since the commit the fact was pinned to. Null where no fact names the path or the file has changed.
 */
export function currentFactFor(root: string, session: string | undefined, path: string): Fact | null {
  const rel = relative(root, path);
  if (!rel || rel.startsWith("..")) return null;
  const [repo, ...rest] = rel.split("/");
  const inside = rest.join("/");
  if (!inside) return null;
  for (const name of windowSet(root, session)) {
    const ws = findWorkstream(name, root, root);
    if (!ws) continue;
    let arcs: string[] = [];
    try { arcs = arcIdsOf(ws); } catch { continue; }
    for (const arc of arcs) {
      const file = factsFileOf(ws, arc);
      if (!existsSync(file)) continue;
      for (const fact of readJsonl(file) as Fact[]) {
        const source = String(fact.source ?? "").replace(/:\d+(?:-\d+)?$/, "");
        if (source !== `${repo}/${inside}` || !fact.commit) continue;
        try {
          execFileSync("git", ["-C", join(root, repo), "diff", "--quiet", fact.commit, "--", inside], { stdio: "ignore", timeout: 2000 });
          return fact;
        } catch { /* changed since its commit, or no checkout: the fact does not stand */ }
      }
    }
  }
  return null;
}
