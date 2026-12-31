// The end-of-turn checks on a workstream of records, which has no folder, no arc and no row: a RUNNING order is work under way (RULE.DEVEX.WORKSPACE.189), and an
// order landing, a change landing and a close owe their closing messages, which hold what the construct's § Closing moments refuses (RULE.DEVEX.AGENT.170).
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { workspace } from "../../../helpers/fixture.mjs";
import { CHECKS } from "../../../helpers/harness.mjs";

const { checkCloseMessage, workRuns } = await import("../../../../src/scripts/events/stop.ts");
const { checkCloseFormat } = await import(join(CHECKS, "close-format.ts"));

let failed = 0;
let total = 0;
const ok = (label, condition, detail = "") => { total += 1; if (condition) console.log(`  PASS  ${label}`); else { failed += 1; console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`); } };

const soon = new Date(Date.now() + 864e5).toISOString();
const past = new Date(Date.now() - 864e5).toISOString();
const fixture = (name, order, workstream = {}) => {
  const root = workspace(name, { "devex/spn.devex.repo.json": JSON.stringify({ mtype: "DEVEX" }) });
  const records = join(root, "devex", "data", "datasets", "spn-workstreams", "records");
  const record = (type, id, body) => { mkdirSync(join(records, `workstreams-${type}`), { recursive: true }); writeFileSync(join(records, `workstreams-${type}`, `${id}.json`), JSON.stringify({ id, isActive: true, ...body })); };
  record("workstream", "51", { subject: "x", owner: "ana", status: "OPEN", ...workstream });
  record("order", "51-O1", { workstreamId: "51", changeId: "1", order: 1, title: "o", repo: "spn-web", runner: "ana", claimedUntil: soon, status: "RUNNING", dependsOn: [], steps: [], entries: [], ...order });
  return root;
};
const git = join(fixture("stop-git", {}), "gitconfig-ana");
writeFileSync(git, "[user]\n\temail = ana@example.com\n");
Object.assign(process.env, { GIT_CONFIG_GLOBAL: git, GH_CONFIG_DIR: join(git, "..", ".no-gh") });

console.log("\n=== work under way");
const runs = (name, order, workstream) => workRuns(fixture(name, order, workstream), new Set());
ok("[MKT.SCRIPTS.512] a RUNNING order of a records workstream is work that runs, though the window holds no folder for it", runs("run-yes", {}));
ok("[MKT.SCRIPTS.512] red: a PLANNED, HELD or LANDED order is no work that runs", !runs("run-planned", { status: "PLANNED", runner: null, claimedUntil: null }) && !runs("run-held", { status: "HELD" }) && !runs("run-landed", { status: "LANDED" }));
ok("[MKT.SCRIPTS.512] red: a RUNNING order whose claim has lapsed is left over, and runs nothing", !runs("run-lapsed", { claimedUntil: past }));
ok("[MKT.SCRIPTS.512] red: an order of a workstream that is not open runs nothing", !runs("run-closed", {}, { status: "CLOSED" }));
ok("[MKT.SCRIPTS.512] red: another person's running order is not this person's work", !runs("run-other", { runner: "bo" }));

console.log("\n=== closing moments");
const NB = "&nbsp;";
const sections = (mark, names) => names.map((one) => `${NB}\n\n${mark} ${one}\n\n- it is in\n`).join("\n");
const order = `### ✅ The probe is in\n\n${NB}\n\nIt works.\n\n${sections("####", ["📦 What landed"])}`;
const change = `## 🏁 Change 2 (The probe) has landed\n\n${NB}\n\nIt works.\n\n${sections("###", ["📦 What we delivered", "🧠 What we learned"])}`;
const closed = `# 🚀 51 (The probe) is closed\n\n${NB}\n\nIt works.\n\n${sections("###", ["📦 What we delivered", "🧠 What we learned"])}\n${NB}\n\nThank you 👍\n\nThis window can be retired.`;
const ORDER = ["ok · 51-O1 step 4 DONE · the order is LANDED"];
const CHANGE = ["ok · 51-O1 step 4 DONE · the order is LANDED · its change 2 is LANDED"];
const CLOSE = ["ok · 51 closed"];
const say = (reply, results) => checkCloseMessage(reply, results);
const refused = (reply, results, word) => { const found = say(reply, results); return found.length === 1 && found[0].message.includes(word); };

ok("[MKT.HOOKS.475] an order landing owes its message, and it passes in its shape", refused("Done.", ORDER, "✅") && say(order, ORDER).length === 0, JSON.stringify(say(order, ORDER)));
ok("[MKT.HOOKS.475] a change landing owes its message over the order's, and it passes in its shape", refused("Done.", CHANGE, "🏁") && say(change, CHANGE).length === 0, JSON.stringify(say(change, CHANGE)));
ok("[MKT.HOOKS.475] a records close owes the 🚀 message, and it passes in its shape", refused("Closed.", CLOSE, "🚀") && say(closed, CLOSE).length === 0, JSON.stringify(say(closed, CLOSE)));
ok("[MKT.HOOKS.475] red: a helper whose step lands an order is never asked for the closing message", checkCloseMessage("Done.", ORDER, true).length === 0 && checkCloseMessage("Done.", CLOSE, true).length === 0);
ok("[MKT.HOOKS.475] red: a step that lands nothing owes no message", say("Done.", ["ok · 51-O1 step 3 DONE"]).length === 0);
for (const [what, line, word] of [["an order id", "- 51-O1 is in", "never by number"], ["an order number", "- order 3 is in", "never by number"], ["a step number", "- step 2 is in", "never by number"],
  ["a change number with no title", "- change 2 is in", "in parentheses"], ["a table", "| it | landed |", "no table"], ["a commit hash", "- in 4f3a9c1", "no commit hash"]])
  ok(`[MKT.HOOKS.474] red: ${what} is refused`, refused(order.replace("- it is in", line), ORDER, word), JSON.stringify(say(order.replace("- it is in", line), ORDER)));
ok("[MKT.HOOKS.474] red: an order and a change landing take no thanks and no retire line", refused(`${order}\nThank you 👍`, ORDER, "Thank you") && refused(`${change}\nThis window can be retired.`, CHANGE, "retire"));
ok("[MKT.HOOKS.473] a change beside its title passes", say(order.replace("- it is in", "- change 2 (The probe) is in"), ORDER).length === 0);
ok("[MKT.HOOKS.475] red: a release and a window's handover done are never demanded, and are held when a reply opens with them",
  refused("### 🚢 1.2.0\n\nShipped.", [], "📦 What landed") && refused("## 🛬 This window's handover is done\n\nBye.", [], "What we delivered") && say("Shipped.", []).length === 0 && say("## 🏁 Notes on landing", []).length === 0);
for (const title of ["### ✅ The probe is in", "### 🚢 1.2.0 shipped", "## 🏁 Change 2 (x) has landed"])
  ok(`[MKT.HOOKS.608] red: \`${title}\` retires no window`, checkCloseFormat(`${title}\n\nYou can retire this window now.`).length === 1);
ok("[MKT.HOOKS.608] a close asks for the window to be retired", checkCloseFormat(closed).length === 0);

console.log(`\n${failed ? `${failed} of ${total} FAILED` : `all ${total} passed`}`);
process.exit(failed ? 1 : 0);
