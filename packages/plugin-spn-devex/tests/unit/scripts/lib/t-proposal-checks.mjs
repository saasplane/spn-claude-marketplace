// `lib/proposal-checks.ts` — a proposal reply is read as a file is: names, labels, paths and diffs, as notes.
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { LIB } from "../../../helpers/harness.mjs";

const { checkProposalCode, treePaths } = await import(join(LIB, "proposal-checks.ts"));

let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`);
};

const ROOT = realpathSync(mkdtempSync(join(tmpdir(), "spn-devex-proposal-")));
process.on("exit", () => rmSync(ROOT, { recursive: true, force: true }));
const put = (rel, text = "{}") => { mkdirSync(join(ROOT, rel, ".."), { recursive: true }); writeFileSync(join(ROOT, rel), text); };
put("spn-apps-ts/spn.devex.repo.json", JSON.stringify({ type: "APPS", config: { stack: "TS" } }));
put("spn-apps-ts/package.json");
put("spn-apps-ts/packages/support-contract-ts/package.json");
put("spn-apps-ts/packages/support-contract-ts/spn.apps.kind.json", JSON.stringify({ kind: "CONTRACT" }));
put("spn-apps-ts/packages/support-contract-ts/contract/states/models/site.ts", "export interface SPSite {}\\n");
const fence = (lang, body) => "```" + lang + "\n" + body + "\n```";
const note = (reply, where = { root: ROOT }) => checkProposalCode(reply, where)[0]?.message ?? "";

console.log("=== names");
ok("[RULE.DEVEX.AGENT.226] a new contract state that does not start SP is noted", note(fence("diff", "  // support-contract-ts · contract/states/models/site.ts\n\n+ export interface SiteSlotData {}")).includes("SiteSlotData in contract/states/models/site.ts is a contract state and starts SP"));
ok("a new contract state that starts SP passes", note(fence("diff", "  // support-contract-ts · contract/states/models/site.ts\n\n+ export interface SPSiteSlotData {}")) === "");
ok("a new design-system unit that does not start DS is noted, and one that does passes", note(fence("diff", "  spn-apps-ts/packages/support-web-ds-data-ts/\n  └── src/ui/components/records/\n+     ├── RecordTable.tsx   a table\n+     └── DSDataRecordView.tsx   a view"), {}).includes("RecordTable.tsx is a design-system unit and starts DS") && !note(fence("diff", "  spn-apps-ts/packages/support-web-ds-data-ts/\n  └── src/ui/components/records/\n+     └── DSDataRecordView.tsx   a view"), {}).includes("DSDataRecordView"));

console.log("=== labels");
const preview = (text) => `**Previews**\n${fence("", text)}\n\n**What doesn't change**\nBase.`;
ok("a preview label with a modelling word is noted", note(preview("Search…  Kind ▾  Item type"), {}).includes('"kind", "item", "type"'));
ok("a preview in a person's words passes", note(preview("Search courses…  Format ▾  Level ▾"), {}) === "");

console.log("=== paths");
ok("a path shown as changed that does not exist is noted", note(fence("diff", "  spn-apps-ts/packages/support-contract-ts/\n  └── contract/states/models/\n!     └── nope.ts   x")).includes("no such file stands today"));
ok("a path shown as changed that exists passes", note(fence("diff", "  spn-apps-ts/packages/support-contract-ts/\n  └── contract/states/models/\n!     └── site.ts   x")) === "");
ok("a new file under a folder that exists passes", note(fence("diff", "  spn-apps-ts/packages/support-contract-ts/\n  └── contract/states/models/\n+     └── new.ts   x")) === "");
ok("a new file under no folder and no kind is noted, naming rules place", note(fence("diff", "  spn-apps-ts/\n  └── nowhere/at/all/\n+     └── thing.ext   x")).includes("rules place"));
ok("a tree's paths are joined to the folders above them, by the column a name starts at", treePaths(fence("diff", "  a/b/\n  ├── c/\n+ │   └── d.ts   x\n  └── e/\n!     └── f.ts   y")).map((one) => one.path).join() === "a/b/c/d.ts,a/b/e/f.ts");

console.log("=== code");
ok("a changed file that exists, shown whole with no diff marks, gets the note to show a diff", note(fence("ts", "// support-contract-ts · contract/states/models/site.ts\n\nexport interface SPSite { a: string }")).includes("show a change as a diff"));
ok("the same file as a diff passes", note(fence("diff", "  // support-contract-ts · contract/states/models/site.ts\n\n+ export interface SPSiteB {}")) === "");
ok("a wholly new file shown whole passes", note(fence("ts", "// support-contract-ts · contract/states/models/new.ts\n\nexport interface SPNew {}")) === "");

console.log(`\n${total - failed}/${total} passed`);
process.exit(failed ? 1 : 0);
