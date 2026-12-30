// RESTATES: spn-foundation docs/04-capabilities/01-devex/03-agent/01-agent/02-review-gates.md § After every batch of work a review pass runs,
// in the same eight parts (RULE.DEVEX.AGENT.240), part 6: every changed command is run once. The chapter is the source of truth.
//
// A reply that says work is done while a commit of this window changed a command file, and the window ran no such command after it,
// is sent back once. A command file is `commands/<group>/<name>.ts` of a plugin: `workstream/review.ts` is the command `workstream review`.
// The run is read from the window's ledger (`commandRuns`), which records each command that ran and succeeded; a unit test of the file is
// not a run of the command. A command that was changed also has its help text, its guide and the plugin's restate brought up to date, and
// the plugin rebuilt and installed, which the message names.
//
//   called by: events/stop.ts, on a claim of done

import { claimsDone, type Ledger } from "../lib/review-gates.ts";

type Warning = { check: string; message: string };

/** A command file's path: `…/commands/<group>/<name>.ts`, with neither name starting `_`. */
const COMMAND_FILE = /(?:^|\/)commands\/([a-z][\w-]*)\/([a-z][\w-]*)\.ts$/;

/** The commands whose files a window's commits changed, as `<group> <name>`, each once. */
export function changedCommands(commits: ReadonlyArray<{ at: number; paths: string[] }>): Array<{ command: string; since: number }> {
  const held = new Map<string, number>();
  for (const commit of commits)
    for (const path of commit.paths) {
      const found = COMMAND_FILE.exec(path);
      if (found) held.set(`${found[1]} ${found[2]}`, Math.max(held.get(`${found[1]} ${found[2]}`) ?? 0, commit.at));
    }
  return [...held].map(([command, since]) => ({ command, since }));
}

/** Whether a run of the command, as its words, came after the change: the words open with the group and the name. */
export function ranAfter(ledger: Ledger, command: string, since: number): boolean {
  return (ledger.commandRuns ?? []).some((run) => run.at >= since && (run.words === command || run.words.startsWith(`${command} `)));
}

/** The finding for a claim of done while a changed command was never run once, or none. Silent where `on` is false. */
export function checkChangedCommand(reply: string, ledger: Ledger, on: boolean): Warning[] {
  if (!on || !claimsDone(reply)) return [];
  const steps = ledger.work?.steps;
  if (steps && !steps.includes("write") && !steps.includes("prove")) return [];
  const unrun = changedCommands(ledger.commits).filter((one) => !ranAfter(ledger, one.command, one.since)).map((one) => `\`${one.command}\``);
  if (!unrun.length) return [];
  return [{ check: "changed-command", message:
    `This window changed the command${unrun.length > 1 ? "s" : ""} ${unrun.join(", ")} and ran ${unrun.length > 1 ? "none of them" : "it"} once after the change. ` +
    "A changed command is run once from a real checkout and its output read, before the work is called done: its help text, its guide and the plugin's restate are " +
    "brought up to date, and the plugin is rebuilt and installed so the run is the shipped one (RULE.DEVEX.AGENT.240)." }];
}
