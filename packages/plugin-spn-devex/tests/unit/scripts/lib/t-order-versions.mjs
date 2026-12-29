// `lib/order-versions.ts` — an open order behind the installed spn-devex is named: unversioned, or written for an older version and citing
// a runbook changed since; a current order, an older one citing nothing that changed and an order with its report are clean
// (RULE.DEVEX.WORKSPACE.779).
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { LIB } from "../../../helpers/harness.mjs";

const { behindLines, behindOrders, olderThan, writtenForOf } = await import(join(LIB, "order-versions.ts"));

let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`);
};
const R = "RULE.DEVEX.WORKSPACE.779";
const orders = mkdtempSync(join(tmpdir(), "spn-ordv-"));
const order = (name, head, body = "") => writeFileSync(join(orders, name), `---\ngo: "042/N031"\n${head}---\n# Order\n\n${body}\n`);
const runbooks = [
  { id: "pr-and-merge", changedIn: "0.186.0", steps: [{ id: "switch-back", command: "spnutils apps pins switch --to registry" }, { id: "merge", command: "gh pr merge <n> --repo <org>/<repo> --merge --admin" }] },
  { id: "commit-and-push", steps: [{ id: "commit", command: "git commit -F <file> -- <paths>" }] },
];
order("current.md", 'writtenFor: { spn-devex: "0.186.0", spnutils: "31.0.0" }\n', "Merge by the pr-and-merge runbook.");
order("older-cites.md", 'writtenFor: { spn-devex: "0.185.0", spnutils: "31.0.0" }\n', "Open the pull request by pr-and-merge, then merge.");
order("older-clean.md", 'writtenFor: { spn-devex: "0.185.0" }\n', "Commit by commit-and-push.");
order("bare.md", "");
writeFileSync(join(orders, "plain.md"), "# An order written with no front matter\n\nMerge by pr-and-merge.\n");
order("done.md", "", "pr-and-merge");
writeFileSync(join(orders, "done.report.md"), "---\nrow: x\n---\n");

console.log("=== the versions are read");
ok(`[MKT.SCRIPTS.791] [${R}] writtenFor is read from the front matter`, JSON.stringify(writtenForOf('---\nwrittenFor: { spn-devex: "0.185.0", spnutils: "31.0.0" }\n---\n')) === JSON.stringify({ "spn-devex": "0.185.0", spnutils: "31.0.0" }));
ok(`[MKT.SCRIPTS.791] [${R}] an order with no writtenFor reads none`, writtenForOf("---\ngo: x\n---\n") === null);
ok(`[MKT.SCRIPTS.791] [${R}] versions compare by number`, olderThan("0.185.0", "0.186.0") && olderThan("0.99.0", "0.186.0") && !olderThan("0.186.0", "0.186.0") && !olderThan("1.0.0", "0.186.0"));

console.log("\n=== the orders behind");
const behind = behindOrders([orders], "0.186.0", runbooks);
const named = (file) => behind.find((one) => one.order.endsWith(file));
ok(`[MKT.SCRIPTS.791] [${R}] an older order citing a changed runbook is listed, with the runbook, its version and its steps now`,
  named("older-cites.md")?.changed[0]?.runbook === "pr-and-merge" && named("older-cites.md")?.changed[0]?.steps.some((step) => step.includes("pins switch --to registry")), JSON.stringify(behind));
ok(`[MKT.SCRIPTS.791] [${R}] an order with no writtenFor is listed as unversioned`, named("bare.md")?.unversioned === true);
ok(`[MKT.SCRIPTS.791] [${R}] an order with no front matter at all is listed as unversioned too`, named("plain.md")?.unversioned === true);
ok(`[MKT.SCRIPTS.792] [${R}] a current order is clean`, !named("current.md"));
ok(`[MKT.SCRIPTS.792] [${R}] an older order citing nothing that changed is clean`, !named("older-clean.md"));
ok(`[MKT.SCRIPTS.792] [${R}] an order whose report is written is not open, and is clean`, !named("done.md") && !named("done.report.md"));
const lines = behindLines(behind, "0.186.0");
ok(`[MKT.SCRIPTS.791] [${R}] each line names the order, the runbook and the rule`,
  lines.length === 3 && lines.some((line) => line.includes("older-cites.md") && line.includes("pr-and-merge changed in 0.186.0") && line.includes(R)), lines.join("\n"));

console.log(`\n${total - failed}/${total} passed`);
if (failed) process.exit(1);
