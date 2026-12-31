// `checks/heavy-run.ts` — one heavy run at a time on a machine, across repositories (RULE.DEVEX.FUNCTION.082).
import { join } from "node:path";
import { CHECKS } from "../../../helpers/harness.mjs";
const { checkHeavyRun, heavyRuns } = await import(join(CHECKS, "heavy-run.ts"));
let total = 0, failed = 0;
const ok = (label, condition, detail = "") => { total += 1; if (condition) console.log(`  PASS  ${label}`); else { failed += 1; console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`); } };

const run = (command, lines) => checkHeavyRun({ tool_name: "Bash", tool_input: { command } }, () => lines.join("\n"));
const R = "[RULE.DEVEX.FUNCTION.082]";
const proving = "  4242 node /opt/bin/spnutils repo prove full";
ok(`${R} refused: a proof while another repository's runs, naming the process`, /process 4242/.test(run("spnutils repo prove full", [proving])?.deny ?? ""));
ok(`${R} refused: the plugins' suites while an app's tests run`, run("node scripts/test-all.mjs", ["7 node /x/spnutils apps test unit nightly"])?.deny !== undefined);
ok(`${R} passed: nothing heavy runs`, run("spnutils repo prove full", ["1 /sbin/launchd", "9 node /x/spnutils repo prove --suite a.spec.ts"]) === null);
ok(`${R} passed: a narrowed run, a plan and a dry run are not heavy`, ["spnutils repo prove --suite a.spec.ts", "spnutils repo prove --plan", "spnutils apps test unit fast --affected"].every((one) => run(one, [proving]) === null));
ok(`${R} passed: a command that waits for the machine's lock`, run("until mkdir /tmp/heavy.lock; do sleep 5; done; spnutils repo prove full", [proving]) === null);
ok(`${R} passed: a shell that holds the words is still waiting and is no run`, heavyRuns(["8 /bin/zsh -c until mkdir l; do sleep 5; done; spnutils repo prove full"]).length === 0);
ok(`${R} passed: a machine whose processes cannot be read`, checkHeavyRun({ tool_name: "Bash", tool_input: { command: "spnutils repo prove full" } }, () => { throw new Error("no ps"); }) === null);

// The machine said to be free: side by side in two repositories, and never two in one (RULE.DEVEX.WORKSPACE.805).
{
  const { mkdirSync, mkdtempSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const { hearMachineFree, machineIsFree, saysMachineFree } = await import(join(CHECKS, "..", "lib", "machine-free.ts"));
  const root = mkdtempSync(join(tmpdir(), "machine-free-"));
  for (const repo of ["spn-a", "spn-b"]) mkdirSync(join(root, repo, ".git"), { recursive: true });
  const W = "[RULE.DEVEX.WORKSPACE.805]";
  const beside = (from, other, free = true, command = "spnutils repo prove full") => checkHeavyRun({ tool_name: "Bash", tool_input: { command }, cwd: join(root, from) }, () => proving, () => free, () => other && join(root, other));
  ok(`${W} passed: another repository's run beside it, once the machine is said to be free`, beside("spn-a", "spn-b") === null);
  ok(`${W} refused: the same two while nobody said so`, beside("spn-a", "spn-b", false)?.deny !== undefined);
  ok(`${W} refused: a second run in the same repository, whatever was said`, beside("spn-a", "spn-a")?.deny !== undefined);
  ok(`${W} refused: a \`cd\` into the repository that runs is read`, beside("spn-a", "spn-b", true, `cd ${join(root, "spn-b")} && spnutils repo prove full`)?.deny !== undefined);
  ok(`${W} refused: a run whose folder the machine does not say`, beside("spn-a", null)?.deny !== undefined);
  ok(`${W} words: the machine is free sets it; a question, a condition and a denial do not`, ["the machine is free, go ahead", "my mac is all yours", "I'm not using the laptop"].every(saysMachineFree)
    && ["is the machine free?", "when the machine is free, run it", "the machine is not free", "run the tests"].every((text) => !saysMachineFree(text)));
  hearMachineFree(root, "the machine is free", false);
  const said = machineIsFree(root);
  hearMachineFree(root, "looks good", true);
  const watched = machineIsFree(root);
  hearMachineFree(root, "looks good", false);
  ok(`${W} it holds while they watch from elsewhere, and their next message ends it`, said && watched && !machineIsFree(root));
}

console.log(failed ? `\n${failed} failed` : `\nall ${total} passed`);
process.exit(failed ? 1 : 0);
