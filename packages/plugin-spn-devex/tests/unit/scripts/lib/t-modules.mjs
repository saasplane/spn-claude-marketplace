// `lib/modules.ts` — the modules `precedent find --modules` lists: a repository's own module folders, and the installed packages
// its symbol index names, each once, with no index of its own.
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { modulesAt, moduleLine, ownsIn } from "../../../../src/scripts/lib/modules.ts";

let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`);
};
const put = (file, text) => { mkdirSync(join(file, ".."), { recursive: true }); writeFileSync(file, text); };
const manifest = (name, code, kind = "MODULE_SERVER") => JSON.stringify({ kind, name, config: { code } });

const root = mkdtempSync(join(tmpdir(), "spn-modules-"));
const repo = join(root, "shop");
const own = join(repo, "apps", "service-ts", "src", "modules", "billing");
put(join(own, "spn.apps.kind.json"), manifest("Invoices", "INV"));
put(join(own, "README.md"), "# Invoices\n\nInvoices holds what an account owes. It never takes money.\n");
put(join(repo, "apps", "web-ts", "src", "modules", "boot", "spn.apps.kind.json"), manifest("Boot", "BOT", "MODULE_WEB"));
const installed = join(repo, "node_modules", "@saasplane", "module-server-iam-ts");
put(join(installed, "spn.apps.kind.json"), manifest("Identity", "IAM"));
put(join(repo, ".claude", "saasplane", "spn-symbols.json"), JSON.stringify({ capabilities: [
  { name: "@saasplane/module-server-iam-ts", kind: "MODULE_SERVER", intent: null },
  { name: "@saasplane/support-ts", kind: "SUPPORT_UNIVERSAL" },
] }));

console.log("=== the modules a workspace can see");
const found = modulesAt(root);
ok("[MKT.SCRIPTS.316] a repository's own module and an installed one are listed, once each, and a web module is not", found.map((one) => one.code).join(",") === "IAM,INV", found.map(moduleLine).join(" | "));
ok("[MKT.SCRIPTS.316] a line says code, name, what it owns and where it is", moduleLine(found[1]) === "INV · Invoices · Invoices holds what an account owes. · shop/apps/service-ts/src/modules/billing", moduleLine(found[1]));
ok("[MKT.SCRIPTS.316] an installed module is named by its package", found[0].where === "installed @saasplane/module-server-iam-ts", found[0].where);
ok("[MKT.SCRIPTS.316] a sentence that only repeats the package's name is passed over", ownsIn("# x\n\nThis package is **IAM**, a module package. It carries `identities`.\n") === "It carries identities.");

console.log(`\n${total - failed}/${total} passed`);
process.exit(failed ? 1 : 0);
