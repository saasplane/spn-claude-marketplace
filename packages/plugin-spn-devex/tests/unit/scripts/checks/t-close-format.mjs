// `checks/close-format.ts` — a reply that retires the window takes a closing moment's shape (RULE.DEVEX.AGENT.170).
import { join } from "node:path";
import { CHECKS } from "../../../helpers/harness.mjs";

const { checkCloseFormat } = await import(join(CHECKS, "close-format.ts"));

let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`);
};

ok("[MKT.HOOKS.608] [RULE.DEVEX.AGENT.170] known-bad: a plain reply that says to retire the window is sent back", checkCloseFormat("All done. You can retire this window now.").length === 1);
ok("[MKT.HOOKS.608] [RULE.DEVEX.AGENT.170] known-bad: 'retiring you' in an ordinary reply is sent back", checkCloseFormat("Okay, retiring you.").length === 1);
ok("[MKT.HOOKS.608] [RULE.DEVEX.AGENT.170] a window's handover done, in its shape, passes", checkCloseFormat("## 🛬 This window's handover is done\n\nThank you 👍\n\nThis window can be retired.").length === 0);
ok("[MKT.HOOKS.608] a handover that asks for the window to be retired passes", checkCloseFormat("## ✈️ Handing over N031 (x)\n\nPlease retire this window.").length === 0);
ok("[MKT.HOOKS.608] a reply that never mentions retiring passes", checkCloseFormat("The tests are green.").length === 0);
ok("[MKT.HOOKS.608] a retire line inside a fenced sample passes", checkCloseFormat("A sample:\n\n```text\nretire this window\n```").length === 0);

console.log(`\n${failed ? `${failed} of ${total} FAILED` : `all ${total} passed`}`);
process.exit(failed ? 1 : 0);
