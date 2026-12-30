// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § One grammar for the plugin's commands
//           RULE.DEVEX.WORKSPACE.795, one `spn-devex check [<path>]` runs every check owed for the path and prints one list
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
//   spn-devex check [<path>] [--list]
//
// THE ONE ENTRY BEFORE A COMMIT OR A REVIEW. The names of the checks stay where they are (`docs audit check`, `docs coherence check`, `docs topics check`, `docs parity check`,
// `docs page check`, `plugin paths check`, `restates check`, `workstream state check`); this command works out which of them the path owes, runs each one, and prints
// one line for each with what it found under it. The path is the folder the command is run from where none is typed. `--list` prints what would run and runs nothing.
// It exits 1 when any check found something, and 2 where the path is none of the places a check is owed for.

import { execFileSync } from "node:child_process";
import { existsSync, statSync } from "node:fs";
import { basename, dirname, extname, join, resolve } from "node:path";
import { FLAG, UsageFault, readWords, repositoryOf } from "../../../../plugin-support-lib/src/lib/command.ts";
import { DEVEX, WORKSTREAMS } from "../../../../plugin-support-lib/src/lib/docs-tree.ts";

export const describe = "run every check the path owes, and print one list: a line for each check and what it found";
export const usage = "[<path>] [--list]";

/** The workstream folder a path sits in (`…/.spndevex/workstreams/open/<NNN-subject>/…`), or null. */
function workstreamAt(path: string): string | null {
  const found = new RegExp(`/\\${DEVEX}/${WORKSTREAMS}/(?:open|backlog)/([^/]+)`).exec(path.split("\\").join("/"));
  return found ? found[1] : null;
}

/** Whether a path sits under `packages/plugin-*` of a repository that builds plugins. */
function inPlugin(path: string): boolean {
  const repository = repositoryOf(path);
  return repository !== null && existsSync(join(repository, "scripts", "build-plugins.mjs")) && /\/packages\/plugin-[^/]+\//.test(`${path.split("\\").join("/")}/`);
}

/** The checks a path owes, each as the words of the command that runs it. */
export function owedBy(path: string): string[][] {
  const owed: string[][] = [];
  const workstream = workstreamAt(path);
  if (workstream) owed.push(["workstream", "state", "check", workstream]);
  if (path.endsWith(".html")) owed.push(["docs", "page", "check", path]);
  const repository = repositoryOf(path);
  if (repository !== null && existsSync(join(repository, "docs"))) {
    for (const check of ["audit", "coherence", "topics", "parity"]) owed.push(["docs", check, "check", path]);
  }
  if (inPlugin(path)) owed.push(["plugin", "paths", "check", path], ["restates", "check"]);
  return owed;
}

/** The entry that runs a command: `cli.ts` from source, `cli.mjs` once bundled, one folder above this file. */
const entryOf = (): string => join(dirname(import.meta.dirname), `cli${extname(import.meta.filename)}`);

export function run(args: string[]): number {
  const words = readWords(args, { list: FLAG });
  if (words.paths.length > 1) throw new UsageFault("takes one path.");
  const path = resolve(words.paths[0] ?? process.cwd());
  if (!existsSync(path)) throw new UsageFault(`finds no \`${path}\`.`);
  const owed = owedBy(statSync(path).isDirectory() || path.endsWith(".html") || path.endsWith(".md") ? path : dirname(path));
  if (!owed.length) throw new UsageFault(`finds no check owed for \`${basename(path)}\`: it is in no repository with a docs tree, no plugin and no workstream.`);
  if (words.given("list")) {
    for (const check of owed) console.log(`would run · spn-devex ${check.join(" ")}`);
    return 0;
  }
  let failed = 0;
  for (const check of owed) {
    let code = 0;
    let said = "";
    try { said = execFileSync(process.execPath, [entryOf(), ...check], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], maxBuffer: 1 << 28 }); }
    catch (thrown) {
      const failure = thrown as { status?: number; stdout?: string; stderr?: string };
      code = failure.status ?? 1;
      said = `${failure.stdout ?? ""}${failure.stderr ?? ""}`;
    }
    if (code !== 0) failed += 1;
    console.log(`${code === 0 ? "ok  " : "FAIL"} · spn-devex ${check.join(" ")}`);
    for (const line of said.split("\n").filter((one) => one.trim()).slice(0, 40)) console.log(`       ${line}`);
  }
  console.log(failed ? `${failed} of ${owed.length} check(s) found something` : `ok · ${owed.length} check(s) owed, none found anything`);
  return failed ? 1 : 0;
}
