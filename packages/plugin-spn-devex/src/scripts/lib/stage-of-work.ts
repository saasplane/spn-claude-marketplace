// The lifecycle stage a command and a model turn belong to (RULE.DEVEX.FUNCTION.123, RULE.DEVEX.FUNCTION.125).
//
// A COMMAND'S STAGE COMES FROM THE COMMAND ITSELF, FIRST (`stageOfCommand`):
//   TEST     a test run: `isTestCommand` (vitest, jest, playwright, `spnutils apps|infra test`, `nx test`, a `run.mjs`), `tofu test`,
//            and a shell script whose name or body runs them (`full-run.sh`, `rerun-nodes.sh`)
//   DELIVER  `git push`, `spnutils repo pr open|merge`, `spnutils repo promote|backmerge`, `spnutils apps|infra release`, and a raw
//            `gh pr create|merge`, which the runbook-form check refuses
//   BUILD    `git commit`, a build (`nx run … build`, `nx build`, `spnutils apps build`), `gen-*`, `codegen`
//   none     any other command: the row keeps the window's stage.
// A command that is several of these takes the first of TEST, DELIVER, BUILD: a test run is proving work even in a release (rule 125).
//
// A TURN'S STAGE COMES FROM WHAT THE TURN DID (`stageOfTurn`), never from the last skill loaded: the skill is a window's, and it stays
// in the window long after the work moved on, which is how almost every row came to read IDEATE. A turn that ran a test is TEST, one
// that pushed or released is DELIVER, one that edited source or docs (or ran a build or a commit) is BUILD; a turn that only read, searched or
// talked is IDEATE, or BUILD where the running part's work gives it (`arcStage`).
// The book is silent on the order between these and on a turn that edits only workstream notes; the choice here is that notes under
// `.spndevex/` are ideating, not building.

import { existsSync, readFileSync, statSync } from "node:fs";
import { basename, resolve } from "node:path";
import { SPDevExStageType } from "../../../../plugin-support-lib/src/lib/telemetry-values.ts";
import { bashWrites } from "../checks/doc-check.ts";
import { isTestCommand } from "../checks/test-run.ts";
import { DEFAULT_PROGRAMS, readCommand, segments, type Program, type Reading } from "./command-reader.ts";

const S = SPDevExStageType;
const SHELLS = new Set(["sh", "bash", "zsh", "dash", "ksh"]);
/** A script whose name says it runs tests. */
const TESTING_NAME = /(?:^|[-_.])(?:full-run|rerun|re-run|run-tests?|tests?|proof)(?:[-_.]|$)/i;
/** A script body that runs a test runner. */
const TESTING_BODY = /\b(?:vitest|jest|playwright|spnutils\s+(?:apps|infra)\s+test|tofu\s+test|nx\s+(?:test|run-many\b[^\n]*?\btest\b))/;

/** The test script a segment runs (`zsh <path>`, `bash <path>`, `./x.sh`, `<path>.sh`), as a reading with the script's name; else null. */
export function scriptReading(command: string, cwd: string): Reading | null {
  try {
    for (const words of segments(command)) {
      let at = 0;
      while (at < words.length && /^[A-Za-z_][A-Za-z0-9_]*=/.test(words[at])) at += 1;
      const head = words[at];
      if (head === undefined) continue;
      let file: string | undefined;
      if (SHELLS.has(basename(head))) file = words.slice(at + 1).find((word) => !word.startsWith("-"));
      else if (/\.(?:sh|zsh|bash)$/.test(head)) file = head;
      if (!file) continue;
      const path = resolve(cwd, file);
      const name = basename(path);
      let runs = TESTING_NAME.test(name);
      if (!runs && existsSync(path) && statSync(path).size < 256 * 1024) runs = TESTING_BODY.test(readFileSync(path, "utf8"));
      if (runs) return { script: name, group: null, subgroup: null, action: null, args: null, repo: null };
    }
  } catch { /* an unreadable script is not a test run */ }
  return null;
}

/** Whether a reading is a test run, a script run counting too. */
export function runsTests(found: Reading): boolean {
  if (isTestCommand(found)) return true;
  if (found.script === "tofu") return found.action === "test";
  return /\.(?:sh|zsh|bash)$/.test(found.script) && found.group === null && found.action === null;
}

/**
 * The `spnutils` actions that deliver and that build, by group: the action names which. A site is never built (RULE.DEVEX.UTILS.546),
 * so no site command is either. The groups are keys, as `DEFAULT_PROGRAMS` holds them.
 */
const SPNUTILS_DELIVERS: Record<string, readonly string[]> = { repo: ["pr", "promote", "backmerge"], apps: ["release"], infra: ["release"] };
const SPNUTILS_BUILDS: Record<string, readonly string[]> = { apps: ["build"] };

/** Whether `spnutils <group> <action>` is one of the actions a table names. */
const spnutilsIn = (table: Record<string, readonly string[]>, group: string | null, action: string | null): boolean =>
  group !== null && action !== null && Object.hasOwn(table, group) && table[group].includes(action);

function deliversOf(found: Reading): boolean {
  const { script, group, action } = found;
  if (script === "git") return action === "push";
  if (script === "gh") return group === "pr" && (action === "create" || action === "merge");
  if (script === "spnutils") return spnutilsIn(SPNUTILS_DELIVERS, group, action);
  return false;
}

function buildsOf(found: Reading): boolean {
  const { script, group, action, args } = found;
  if (script === "git") return action === "commit";
  if (script === "nx") return action === "build" || (action === "run" && /(?:^|[\s:])build(?:\s|$|:|=)/.test(args ?? "")) || (action === "run-many" && /(?:-t|--targets?)[= ]\S*\bbuild\b/.test(args ?? ""));
  if (script === "spnutils") {
    if (spnutilsIn(SPNUTILS_BUILDS, group, action)) return true;
    return /^(?:gen-|codegen)/.test(action ?? "") || /^(?:gen-|codegen)/.test(group ?? "");
  }
  return script === "codegen" || /^gen-/.test(script);
}

/** The stage a command's readings give: TEST, else DELIVER, else BUILD, else null (the window's stage stands). */
export function stageOfReadings(found: Reading[]): SPDevExStageType | null {
  if (found.some(runsTests)) return S.TEST;
  if (found.some(deliversOf)) return S.DELIVER;
  if (found.some(buildsOf)) return S.BUILD;
  return null;
}

/** The readings of a command: the programs the filter names, and the test script it runs, if any. */
export function readingsOf(command: string, cwd: string, programs: Program[] = DEFAULT_PROGRAMS, root: string | null = null): Reading[] {
  const found = readCommand(command, cwd, programs, root);
  const script = scriptReading(command, cwd);
  return script ? [...found, script] : found;
}

/** The stage one Bash command gives, from the command itself; null where it gives none. */
export function stageOfCommand(command: string, cwd: string, programs: Program[] = DEFAULT_PROGRAMS, root: string | null = null): SPDevExStageType | null {
  return stageOfReadings(readingsOf(command, cwd, programs, root));
}

/** One tool call of a turn: its name and, for Bash, the command; for a file tool, the file. */
export type ToolUse = { name: string; command?: string; file?: string };

const EDITS = new Set(["Edit", "Write", "MultiEdit", "NotebookEdit"]);
/** A path of workstream state and notes, which an agent writes while ideating. */
const IDEATING_PATH = /(?:^|\/)\.spndevex\//;

/** Where a shell write is scratch, a note or a stream, not source or docs. */
const SCRATCH = /^(?:&|\/dev\/|\/tmp\/|\/private\/tmp\/|\/var\/folders\/)|(?:^|\/)\.spndevex\/|\/scratchpad\//;
/** An inline interpreter body that writes a file. */
const INLINE_WRITE = /\b(?:python3?|node|perl|ruby)\b[^\n]*(?:<<|\s-[ec]\s)[\s\S]*(?:\.write\(|write_text\(|writeFileSync\(|appendFileSync\(|open\([^)]*['"][wa]['"])/;

/** Whether a Bash command writes source or docs: a redirect, `tee`, `sed -i`, `cp`, `mv` onto a real path, or an inline script that writes. */
export function writesFiles(command: string): boolean {
  try {
    if (bashWrites(command).some(([target]) => target && !SCRATCH.test(target))) return true;
    return INLINE_WRITE.test(command) && !/\.spndevex\//.test(command);
  } catch { return false; }
}

/** The stage of a turn from its tool calls, `arcStage` standing where it only read. */
export function stageOfTurn(tools: ToolUse[] | undefined, cwd: string, arcStage: SPDevExStageType | null = null): SPDevExStageType {
  let test = false, deliver = false, build = false;
  for (const tool of tools ?? []) {
    if (tool.name === "Bash" && tool.command) {
      const stage = stageOfCommand(tool.command, cwd);
      if (stage === S.TEST) test = true; else if (stage === S.DELIVER) deliver = true; else if (stage === S.BUILD || writesFiles(tool.command)) build = true;
    } else if (EDITS.has(tool.name) && !(tool.file && IDEATING_PATH.test(tool.file))) build = true;
  }
  if (test) return S.TEST;
  if (deliver) return S.DELIVER;
  if (build) return S.BUILD;
  return arcStage === S.BUILD || arcStage === S.TEST || arcStage === S.DELIVER ? arcStage : S.IDEATE;
}
