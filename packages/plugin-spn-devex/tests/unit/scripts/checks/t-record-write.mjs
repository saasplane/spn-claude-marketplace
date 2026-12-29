// `checks/record-write.ts` — a dataset record's JSON is written by `spnutils data record …`, never by hand.
import { join } from "node:path";
import { CHECKS } from "../../../helpers/harness.mjs";

const { applies, definitionOf, checkRecordWrite } = await import(join(CHECKS, "record-write.ts"));

let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`);
};
const kind = (verdict) => (verdict?.deny ? "deny" : verdict?.note ? "note" : "silent");
const ROOT = "/w/spn-claude-marketplace";
const call = (tool, file) => ({ tool_name: tool, cwd: ROOT, tool_input: { file_path: `${ROOT}/${file}` } });

console.log("=== writes it refuses");
{
  const one = checkRecordWrite(call("Edit", "data/datasets/spn-foundation-guides/records/guide-task/01-install-the-plugins.json"));
  ok("[MKT.HOOKS.638] an Edit of a record's JSON in a dataset is refused", kind(one) === "deny", JSON.stringify(one));
  ok("[MKT.HOOKS.638] the refusal names the command with the dataset, the record type and the id",
    /spnutils data record update spn-foundation-guides GUIDE_TASK 01-install-the-plugins --set/.test(one?.deny ?? ""), one?.deny);
  ok("[MKT.HOOKS.638] the refusal cites the rule", /RULE\.SUPPORT\.APPS\.360/.test(one?.deny ?? ""), one?.deny);
  const whole = checkRecordWrite(call("Write", "data/datasets/spn-foundation-guides/records/guide-category.json"));
  ok("[MKT.HOOKS.638] a Write of a record type's one file is refused, the id left to fill", kind(whole) === "deny"
    && /data record update spn-foundation-guides GUIDE_CATEGORY <id>/.test(whole?.deny ?? ""), whole?.deny);
  ok("[MKT.HOOKS.638] a MultiEdit is read the same", kind(checkRecordWrite(call("MultiEdit", "data/datasets/spn-metrics/records/insights-test-run/r1.json"))) === "deny");
  const log = checkRecordWrite(call("Write", "data/datasets/spn-worklog/records/worklog-entry/2026-12.jsonl"));
  ok("[MKT.HOOKS.638] a log record type's part file is a record too", kind(log) === "deny", JSON.stringify(log));
  ok("[MKT.HOOKS.638] a log part's refusal names data record append, never update",
    /spnutils data record append spn-worklog WORKLOG_ENTRY --file/.test(log?.deny ?? "") && !/record update/.test(log?.deny ?? ""), log?.deny);
  const builtLog = checkRecordWrite(call("Edit", "artifacts/public/spn-worklog/records/worklog-entry/2026-12.jsonl"));
  ok("[MKT.HOOKS.638] a bundle's copy of a log part names append too", kind(builtLog) === "deny"
    && /data record append spn-worklog WORKLOG_ENTRY/.test(builtLog?.deny ?? "") && !/record update/.test(builtLog?.deny ?? ""), builtLog?.deny);
  const site = checkRecordWrite(call("Edit", "data/sites/spn-foundation-guides/records/site-menu.json"));
  ok("[MKT.HOOKS.638] a site's record under data/sites is refused, a site being a dataset of the site contract",
    kind(site) === "deny" && /data record update spn-foundation-guides SITE_MENU <id>/.test(site?.deny ?? ""), site?.deny);
  const page = checkRecordWrite(call("Write", "data/sites/spn-foundation-guides/records/site-page/home.json"));
  ok("[MKT.HOOKS.638] a site page's record names its id", kind(page) === "deny"
    && /data record update spn-foundation-guides SITE_PAGE home --set/.test(page?.deny ?? ""), page?.deny);
  const built = checkRecordWrite(call("Edit", "artifacts/public/guides/records/guide-task/01-install-the-plugins.json"));
  ok("[MKT.HOOKS.638] a built bundle's copy of a record is refused, and told to change the source and rebuild",
    kind(built) === "deny" && /rebuild the bundle/.test(built?.deny ?? "") && /data record update guides GUIDE_TASK/.test(built?.deny ?? ""), built?.deny);
  ok("[MKT.HOOKS.638] a dataset nested deeper under data/datasets is read the same", applies("/w/x/data/datasets/spn-org/part/records/arc/a.json"));
}

console.log("\n=== writes it lets through");
{
  ok("[MKT.HOOKS.639] a record's Markdown body is written by hand", kind(checkRecordWrite(call("Edit", "data/datasets/spn-foundation-guides/records/guide-task/01-install-the-plugins/body.md"))) === "silent");
  ok("[MKT.HOOKS.639] dataset.json is no record", kind(checkRecordWrite(call("Edit", "data/datasets/spn-foundation-guides/dataset.json"))) === "silent");
  ok("[MKT.HOOKS.639] definitions.json is no record", kind(checkRecordWrite(call("Write", "data/datasets/spn-foundation-guides/definitions.json"))) === "silent");
  ok("[MKT.HOOKS.639] assets.json is no record", kind(checkRecordWrite(call("Edit", "data/datasets/spn-foundation-guides/assets.json"))) === "silent");
  ok("[MKT.HOOKS.639] a site's assets.json is no record", kind(checkRecordWrite(call("Write", "data/sites/spn-foundation-guides/assets.json"))) === "silent");
  ok("[MKT.HOOKS.639] a site page's Markdown body is written by hand", kind(checkRecordWrite(call("Edit", "data/sites/spn-foundation-guides/records/site-page/home/body.md"))) === "silent");
  ok("[MKT.HOOKS.639] an ordinary source file is not read", applies(`${ROOT}/src/records/a.json`) === false);
  ok("[MKT.HOOKS.639] a call that is no Write or Edit is not read",
    kind(checkRecordWrite({ tool_name: "Read", cwd: ROOT, tool_input: { file_path: `${ROOT}/data/datasets/x/records/y.json` } })) === "silent");
}

console.log("\n=== the record type from the path");
{
  ok("a folder per record type gives its code and the file's id", JSON.stringify(definitionOf("hir-candidate/ana")) === JSON.stringify({ definition: "HIR_CANDIDATE", id: "ana" }));
  ok("one file per record type gives its code and no id", JSON.stringify(definitionOf("site-menu")) === JSON.stringify({ definition: "SITE_MENU", id: null }));
}

console.log(failed ? `\n  ${failed} of ${total} FAILED — record write` : `\n  all ${total} passed — record write`);
process.exit(failed ? 1 : 0);
