// `checks/helper-template.ts` — an order's brief names its template (RULE.DEVEX.WORKSPACE.554).
import { join } from "node:path";
import { CHECKS } from "../../../helpers/harness.mjs";

const { applies, checkHelperTemplate } = await import(join(CHECKS, "helper-template.ts"));

let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`);
};
const write = (file_path, content) => ({ tool_name: "Write", tool_input: { file_path, content } });
const BRIEF = "/w/.spndevex/workstreams/open/042-x/notes/N031/orders/code-1.md";
const kind = (verdict) => (verdict?.deny ? "deny" : "silent");

ok("[MKT.HOOKS.607] [RULE.DEVEX.WORKSPACE.554] known-bad: an order's brief that names no template is refused", kind(checkHelperTemplate(write(BRIEF, "# Order\n\nWrite the page.\n"))) === "deny");
ok("[MKT.HOOKS.607] [RULE.DEVEX.WORKSPACE.554] an order's brief that names the order template passes", kind(checkHelperTemplate(write(BRIEF, "# Order\n\nFrom order-template.md. Write the page from page-template.md.\n"))) === "silent");
ok("[MKT.HOOKS.607] a template line passes", kind(checkHelperTemplate(write(BRIEF, "template: WORKSTREAMS_ORDER\n# Order\n"))) === "silent");
ok("[MKT.HOOKS.607] an order's report is not a brief", applies(BRIEF.replace("code-1.md", "code-1.report.md")) === false);
ok("[MKT.HOOKS.607] a file elsewhere is not read", kind(checkHelperTemplate(write("/w/notes/N031/work/a.md", "no template"))) === "silent");

console.log(`\n${failed ? `${failed} of ${total} FAILED` : `all ${total} passed`}`);
process.exit(failed ? 1 : 0);
