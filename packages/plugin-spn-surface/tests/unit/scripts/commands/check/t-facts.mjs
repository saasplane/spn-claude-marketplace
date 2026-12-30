// `check facts` — a dashboard page's facts line read against its page kind's template and the catalogue's rows (RULE.SUPPORT.SURFACE.735, .737).
//
// Against the plugin's own copied templates it proves a page whose facts line holds passes, that a departure which states why is passed, and
// that each fault is named: no facts line on a named file, an unknown page kind, a record home with no or an unknown category, an option the
// template lacks, a status in a select over tabs, panes apart in an attached frame, a fixed set with paging, a title over a table's bar,
// a harmful action in the head, and a departure with no reason.
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const CLI = join(resolve(import.meta.dirname, "..", "..", "..", "..", "..", "src"), "scripts", "cli.ts");
let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`);
};
const BASE = mkdtempSync(join(tmpdir(), "t-check-facts-"));
process.on("exit", () => rmSync(BASE, { recursive: true, force: true }));
let made = 0;
function check(source) {
  made += 1;
  const file = join(BASE, `page-${made}.tsx`);
  writeFileSync(file, source);
  try { return { out: execFileSync("node", [CLI, "check", "facts", file], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], env: { ...process.env, SPN_TELEMETRY: "off" } }), code: 0 }; }
  catch (error) { return { out: `${error.stdout ?? ""}${error.stderr ?? ""}`, code: error.status ?? 1 }; }
}
const R = "[MKT.SCRIPTS.810] [RULE.SUPPORT.SURFACE.737]";

console.log("\n=== check facts — a facts line read against its template");
{
  const held = check("// Page · RECORD_HOME · transactions · lead STATS · TABLE · states TABS · toolbar\nexport const A = () => <DSDataTable />;\n");
  ok(`${R} a page whose facts line holds, and whose code follows it, passes`, held.code === 0 && held.out.includes("OK "), held.out);
  const none = check("export const A = () => null;\n");
  ok(`${R} a named file with no facts line is refused`, none.code === 1 && none.out.includes("no facts line"), none.out);
  const kind = check("// Page · RECORD_NOPE · transactions\n");
  ok(`${R} an unknown page kind is named with the kinds`, kind.code === 1 && kind.out.includes("`RECORD_NOPE`") && kind.out.includes("RECORD_HOME"), kind.out);
  const noCategory = check("// Page · RECORD_HOME\n");
  ok(`${R} a record home with no category is refused`, noCategory.code === 1 && noCategory.out.includes("record category first"), noCategory.out);
  const badCategory = check("// Page · RECORD_HOME · gadgets · TABLE\n");
  ok(`${R} a record category outside the catalogue's is named`, badCategory.out.includes("`gadgets` is none of the catalogue's"), badCategory.out);
  const badOption = check("// Page · RECORD_HOME · transactions · lead CONFETTI\n");
  ok(`${R} an option the template lacks for a part is named with the template's`, badOption.out.includes("lead of a RECORD_HOME `CONFETTI`") && badOption.out.includes("STATS"), badOption.out);
}

console.log("\n=== check facts — the built page against the catalogue's rows");
{
  const select = check("// Page · RECORD_HOME · people · states TABS\nexport const A = () => <DSSelect name=\"status\" />;\n");
  ok(`${R} states as tabs with a status chosen in a select are refused`, select.out.includes("take `DSTabs`"), select.out);
  const apart = check("// Page · RECORD_HOME · messages · frame LIST_DETAIL\nexport const A = () => <DSPageFrameGroups isAttached={false} />;\n");
  ok(`${R} panes apart in an attached frame are refused`, apart.out.includes("attached is the default"), apart.out);
  const paged = check("// Page · RECORD_HOME · connections · LISTING_GROUPS.ALL_KINDS\nexport const A = () => <DSPagination />;\n");
  ok(`${R} a fixed set with paging is refused`, paged.out.includes("no paging"), paged.out);
  const title = check("// Page · RECORD_HOME · transactions\nexport const A = () => <DSDataTable title=\"Enrolments\" />;\n");
  ok(`${R} a title over a table's bar is refused`, title.out.includes("a title stands over the table's bar"), title.out);
  const harm = check("// Page · RECORD_VIEW\nexport const A = () => <Head actions={[{ variant: 'DESTRUCTIVE' }]} />;\n");
  ok(`${R} a harmful action beside the main one in the head is refused`, harm.out.includes("harmful action"), harm.out);
  const departs = check("// Page · RECORD_HOME · people · states TABS · departs: the language keeps selects\nexport const A = () => <DSSelect name=\"status\" />;\n");
  ok(`${R} a departure that states why is passed`, departs.code === 0, departs.out);
  const bare = check("// Page · RECORD_HOME · people · departs:\n");
  ok(`${R} a departure with no reason is refused`, bare.out.includes("gives no reason"), bare.out);
}
console.log(`\n${total - failed}/${total} passed`);
process.exit(failed ? 1 : 0);
