// `checks/changed-command.ts` — a changed command is run once before the work is called done (RULE.DEVEX.AGENT.240, part 6).
import { join } from "node:path";
import { CHECKS } from "../../../helpers/harness.mjs";

const { changedCommands, checkChangedCommand } = await import(join(CHECKS, "changed-command.ts"));

let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`);
};
const REVIEW = "packages/plugin-spn-devex/src/scripts/commands/workstream/review.ts";
const changed = (runs = []) => ({ commits: [{ at: 10, paths: [REVIEW, "packages/plugin-spn-devex/tests/unit/scripts/commands/workstream/t-review.mjs"] }], commandRuns: runs });

ok("[MKT.HOOKS.617] a command file is read as the command `<group> <name>`, and a helper file and a test are not commands",
  JSON.stringify(changedCommands([{ at: 10, paths: [REVIEW, "packages/plugin-spn-devex/src/scripts/commands/workstream/_shared.ts", "packages/plugin-spn-devex/tests/unit/a.mjs"] }])) === JSON.stringify([{ command: "workstream review", since: 10 }]));
const refused = checkChangedCommand("All done.", changed(), true);
ok("[MKT.HOOKS.617] [RULE.DEVEX.AGENT.240] known-bad: a claim of done after changing a command and never running it is sent back, naming the command", refused.length === 1 && refused[0].message.includes("`workstream review`") && refused[0].message.includes("rebuilt and installed"), JSON.stringify(refused));
ok("[MKT.HOOKS.617] [RULE.DEVEX.AGENT.240] a run of the command after the change passes the claim", checkChangedCommand("All done.", changed([{ at: 11, words: "workstream review open" }]), true).length === 0);
ok("[MKT.HOOKS.617] a run from before the change does not count", checkChangedCommand("All done.", changed([{ at: 5, words: "workstream review open" }]), true).length === 1);
ok("[MKT.HOOKS.617] a run of another command does not count", checkChangedCommand("All done.", changed([{ at: 11, words: "workstream row show" }]), true).length === 1);
ok("[MKT.HOOKS.617] a reply that claims nothing, a read-only window and a window with its gates off are not held",
  checkChangedCommand("Looking at it.", changed(), true).length === 0 && checkChangedCommand("All done.", { ...changed(), work: { steps: ["read"] } }, true).length === 0 && checkChangedCommand("All done.", changed(), false).length === 0);

console.log(`\n${failed ? `${failed} of ${total} FAILED` : `all ${total} passed`}`);
process.exit(failed ? 1 : 0);
