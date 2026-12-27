// The runbooks the plugin carries name the checks of the loop their moment needs: a pull request and a merge name the developer's approval and the ledger,
// a milestone names the change reviewer, a handover names the short welcome and the facts, a correction names its owner and scope, and so on.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PLUGIN } from "../../helpers/harness.mjs";

let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`);
};
const read = (rel) => readFileSync(join(PLUGIN, "src", "refs", rel), "utf8");
const needs = {
  "runbooks/challenge-round.md": [/Today/, /nearest existing construct/, /panel's verdict/],
  "runbooks/helper-order.md": [/workstream fact write/, /owner/, /diff tree/, /fresh review/],
  "runbooks/commit-and-push.md": [/ledger/, /changed lines/, /claim of pushed/],
  "runbooks/milestone.md": [/change reviewer/, /passing proof/],
  "runbooks/pr-and-merge.md": [/approval/, /ledger/, /claim of merged/],
  "runbooks/handover.md": [/short welcome/, /facts/, /ask mark/],
  "runbooks/new-window-offer.md": [/welcomed short/],
  "runbooks/close-and-retire.md": [/closing moments/, /ask mark/],
  "runbooks/correction.md": [/owner/, /scope/, /backwards pass/],
  "runbooks/read-and-record.md": [/reused/, /workstream fact write/, /reread/i],
};
for (const [file, patterns] of Object.entries(needs)) {
  let text = "";
  try { text = read(file); } catch { /* a missing runbook fails below */ }
  ok(`[RULE.DEVEX.AGENT.228] ${file} names what its moment needs`, text.length > 0 && patterns.every((pattern) => pattern.test(text)), patterns.filter((pattern) => !pattern.test(text)).join(" "));
}
const release = readFileSync(join(PLUGIN, "..", "plugin-spn-apps", "src", "refs", "runbooks", "candidate-and-release.md"), "utf8");
ok("the apps release runbook names approval, the ledger and the claim of released", /approval/.test(release) && /ledger/.test(release) && /claim of released/.test(release));

console.log(`\n${total - failed}/${total} passed`);
process.exit(failed ? 1 : 0);
