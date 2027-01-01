// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § Command grammar
//           RULE.DEVEX.WORKSPACE.795, one `spn-devex check [<path>]` runs every check owed for the path and prints one list
//           docs/04-capabilities/01-devex/03-agent/01-agent/02-review-gates.md § Verify each commit
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
//   spn-devex check [<path>] [--list]
//   spn-devex check --staged | --files [<path>…] | --base <ref> [--head <ref>]
//
// THE ONE ENTRY BEFORE A COMMIT OR A REVIEW. The names of the checks stay where they are (`docs audit check`, `docs coherence check`, `docs topics check`, `docs parity check`,
// `docs page check`, `plugin paths check`, `restates check`, `workstream state check`); this command works out which of them the path owes, runs each one, and prints
// one line for each with what it found under it. The path is the folder the command is run from where none is typed. `--list` prints what would run and runs nothing.
// It exits 1 when any check found something, and 2 where the path is none of the places a check is owed for.
//
// OVER CHANGED FILES it runs the verify step (`lib/verify.ts`) in the repository it is run from: on what is staged, on the working tree for the files named
// (every tracked change where none is), or on what `--head` changed since it left `--base`, which is the change a pull request holds. It prints a line for each file,
// then each fault, then a closing line. It exits 1 where a check refuses, and 2 where the step could not run, a check broke, the time ran out or no plugin
// searches for secrets, so a run that checked less than it owes is never green. `--brief` counts the files that are in order. A run has no time limit;
// `--within` gives it one, which the commit hook does.

import { execFileSync } from "node:child_process";
import { existsSync, statSync } from "node:fs";
import { basename, dirname, extname, join, resolve } from "node:path";
import { FLAG, UsageFault, VALUE, type Words, readWords, repositoryOf } from "../../../../plugin-support-lib/src/lib/command.ts";
import { DEVEX, WORKSTREAMS } from "../../../../plugin-support-lib/src/lib/docs-tree.ts";
import type { Change } from "../lib/changed-files.ts";
import { isWhole, refused, render, verify } from "../lib/verify.ts";

export const describe = "run every check the path owes, or verify the files that changed, and print one list: a line for each and what was found";
export const usage = "[<path>] [--list] | --staged | --files [<path>…] | --base <ref> [--head <ref>] [--brief] [--within <ms>]";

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

/** The change the options name, or null where the command is asked about a path. */
function changeOf(words: Words): Change | null {
  const named = ["staged", "files", "base"].filter((one) => words.given(one));
  if (named.length > 1) throw new UsageFault(`takes one of \`--staged\`, \`--files\` and \`--base\`, not ${named.length}.`);
  if (!named.length) {
    if (words.given("head") || words.given("brief") || words.given("within")) throw new UsageFault("takes `--head` with `--base`, and `--brief` and `--within` with `--staged`, `--files` or `--base`.");
    return null;
  }
  if (words.given("list")) throw new UsageFault("takes `--list` with a path alone.");
  if (named[0] !== "files" && words.paths.length) throw new UsageFault("takes paths with `--files` alone.");
  if (words.given("head") && named[0] !== "base") throw new UsageFault("takes `--head` with `--base`.");
  if (named[0] === "staged") return { from: "staged" };
  return named[0] === "files" ? { from: "tree", paths: words.paths } : { from: "base", base: words.value("base")!, head: words.value("head") ?? "HEAD" };
}

/** Verifies a change in the repository the command is run from, and prints the report. */
async function runOver(change: Change, brief: boolean, withinMs?: number): Promise<number> {
  try {
    const report = await verify(process.cwd(), change, { withinMs });
    console.log(render(report, brief));
    return refused(report) ? 1 : isWhole(report) ? 0 : 2;
  } catch (thrown) {
    const failure = thrown as { stderr?: Buffer; message?: string };
    const why = `${failure.stderr ?? ""}`.trim() || failure.message || "the step failed";
    console.log(`verify · nothing was checked: ${why.split("\n")[0].slice(0, 200)}`);
    return 2;
  }
}

export function run(args: string[]): number | Promise<number> {
  // A `--` opens the list of paths, as it does for git, so a path that starts with a dash is a path.
  const open = args.indexOf("--");
  const words = readWords(open < 0 ? args : args.slice(0, open), { list: FLAG, staged: FLAG, files: FLAG, base: VALUE, head: VALUE, brief: FLAG, within: VALUE });
  if (open >= 0) words.paths.push(...args.slice(open + 1));
  const change = changeOf(words);
  const within = words.given("within") ? Number(words.value("within")) : undefined;
  if (within !== undefined && !(within >= 0)) throw new UsageFault("takes `--within` a number of milliseconds.");
  if (change) return runOver(change, words.given("brief"), within);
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
