#!/usr/bin/env node
// A repository's pass is judged on four parts, Docs, Source, Tests and Everything else, and none counts as done while one is open.
//
// This check reads what a `git push` carries, as `push-tiers.ts` reads it, and finds the parts a change to source leaves open: source with no docs
// seat beside it opens Docs, and source with no test file beside it opens Tests. A push that changes no source (docs, tests or generated files
// only) opens nothing. It refuses once for each head, and the identical push passes, because a part that does not apply is the author's call.
// The refusal is remembered as a file named by the head in the repository's git folder.
//
//   called by: events/pretooluse.ts, on a Bash call that could be a `git push`

import { execFileSync } from "node:child_process";
import { existsSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { emit, readPayload, runAlone, type Payload, type Verdict } from "../lib/payload.ts";
import { applies as isPush, carriedBy, readPushes } from "./push-tiers.ts";

/** Whether a command could be a push. */
export const applies = (path: string, command: string): boolean => isPush(path, command);

/** A path a build or a generator writes: never a change to judge. */
const GENERATED = /(^|\/)(dist|node_modules|generated)\/|(^|\/)(rules|file-kinds)\.json$|\.lock$|(^|\/)package-lock\.json$/;
/** A path of a test file. */
const TEST = /(^|\/)(tests?|__tests__)\/|\.(spec|test)\.[cm]?[jt]sx?$|(^|\/)t-[^/]+\.mjs$/;
/** A path of a docs seat: the docs tree, or any Markdown file. */
const DOC = /(^|\/)docs\/|\.md$/;
/** A path of source: code under a `src/` or `apps/` folder. */
const SOURCE = /(^|\/)(src|apps)\/.*\.(?:[cm]?[jt]sx?|json|sql|css)$/;

/** What a path is, for this check. */
export function kindOf(path: string): "generated" | "test" | "doc" | "source" | "other" {
  if (GENERATED.test(path)) return "generated";
  if (TEST.test(path)) return "test";
  if (DOC.test(path)) return "doc";
  if (SOURCE.test(path)) return "source";
  return "other";
}

/** The parts a change to source leaves open, from the paths a push changes; none where no source changes. */
export function openParts(changed: readonly string[]): Array<"Docs" | "Tests"> {
  const kinds = new Set(changed.map(kindOf));
  if (!kinds.has("source")) return [];
  const open: Array<"Docs" | "Tests"> = [];
  if (!kinds.has("doc")) open.push("Docs");
  if (!kinds.has("test")) open.push("Tests");
  return open;
}

/** One line of git output in a repository, or null where git fails. */
function gitLine(top: string, args: string[]): string | null {
  try { return execFileSync("git", ["-C", top, ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim(); } catch { return null; }
}

export function checkPassWhole(payload: Payload): Verdict {
  const command = payload.tool_input?.command ?? "";
  if (!applies("", command)) return null;
  const refusals: string[] = [];
  const told: string[] = [];
  for (const call of readPushes(command, payload.cwd ?? process.cwd())) {
    let carried;
    try { carried = carriedBy(call); } catch { continue; }
    if (!carried) continue;
    const open = openParts(carried.changed);
    const sha = gitLine(carried.top, ["rev-parse", "HEAD"]);
    const folder = gitLine(carried.top, ["rev-parse", "--absolute-git-dir"]);
    if (!open.length || !sha || !folder) continue;
    const marker = join(folder, `spn-pass-whole-${sha}`);
    if (existsSync(marker)) continue;
    told.push(marker);
    refusals.push(`${carried.top}: this push changes source and leaves ${open.join(" and ")} open. ` +
      (open.includes("Docs") ? "No docs seat changes beside it: a page, a behaviour row, a capability chapter, a guide or a README line. " : "") +
      (open.includes("Tests") ? "No test file changes beside it: each new or changed behaviour has a case by its behaviour id." : ""));
  }
  if (!refusals.length) return null;
  for (const marker of told) { try { writeFileSync(marker, "told\n"); } catch { /* the refusal still stands */ } }
  return { deny: [
    "A pass is whole, with docs, source, tests and the rest together, and none counts as done while one is open.",
    ...refusals,
    "Update what is open and push again. Where a part does not apply to this change, push the same commits again: this refusal comes once for a head.",
  ].join("\n\n") };
}

if (runAlone("pass-whole.ts")) {
  try { emit(checkPassWhole(readPayload())); } catch { /* when unsure, allow */ }
  process.exit(0);
}
