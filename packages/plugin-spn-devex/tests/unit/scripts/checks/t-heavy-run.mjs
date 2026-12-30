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

console.log(failed ? `\n${failed} failed` : `\nall ${total} passed`);
process.exit(failed ? 1 : 0);
