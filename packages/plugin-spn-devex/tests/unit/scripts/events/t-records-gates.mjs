// The gates that read a workstream of records, which has no folder, no arc and no go plan: the go before a repository write (RULE.DEVEX.WORKSPACE.782), the binding
// and the session name (.236, .222), and the whole suite after the last review (.777). Each old-shape reading keeps its own spec.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { workspace } from "../../../helpers/fixture.mjs";

const { checkConfirmed } = await import("../../../../src/scripts/checks/confirmed.ts");
const { checkWholeSuite } = await import("../../../../src/scripts/checks/test-run.ts");
const { bindRecordCommand, windowWorkstreams } = await import("../../../../src/scripts/lib/window.ts");
const { bindingsOf, sessionName } = await import("../../../../src/scripts/events/prompt.ts");

let failed = 0;
let total = 0;
const ok = (label, condition, detail = "") => { total += 1; if (condition) console.log(`  PASS  ${label}`); else { failed += 1; console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`); } };

const soon = new Date(Date.now() + 864e5).toISOString();
const fixture = (name, order = {}, extra = () => {}) => {
  const root = workspace(name, { "devex/spn.devex.repo.json": JSON.stringify({ mtype: "DEVEX" }), "spn-web/spn.devex.repo.json": JSON.stringify({ mtype: "APPS" }) });
  const records = join(root, "devex", "data", "datasets", "spn-workstreams", "records");
  const record = (type, id, body) => { mkdirSync(join(records, `workstreams-${type}`), { recursive: true }); writeFileSync(join(records, `workstreams-${type}`, `${id}.json`), JSON.stringify({ id, isActive: true, ...body })); };
  record("workstream", "51", { subject: "new-thing", owner: "ana", status: "OPEN" });
  record("order", "51-O1", { workstreamId: "51", changeId: "1", order: 1, title: "o", repo: "spn-web", runner: null, claimedUntil: null, status: "PLANNED", dependsOn: [], steps: [], entries: [], ...order });
  extra(record);
  return root;
};
const git = join(fixture("gates-git"), "gitconfig-ana");
writeFileSync(git, "[user]\n\temail = ana@example.com\n");
Object.assign(process.env, { GIT_CONFIG_GLOBAL: git, GH_CONFIG_DIR: join(git, "..", ".no-gh") });
const claimed = { status: "RUNNING", runner: "ana", claimedUntil: soon };
const write = (root, file = "spn-web/src/a.ts", session = "s1") => checkConfirmed({ tool_name: "Write", session_id: session, cwd: root, tool_input: { file_path: join(root, file) } });

console.log("\n=== the go before a write");
let root = fixture("gate-planned");
ok("[RULE.DEVEX.WORKSPACE.782] red: a repository write with no claimed order is refused, naming the claim", /order claim/.test(write(root)?.deny ?? ""), JSON.stringify(write(root)));
ok("[RULE.DEVEX.WORKSPACE.782] red: a shell write is refused alike", /order claim/.test(checkConfirmed({ tool_name: "Bash", session_id: "s1", cwd: root, tool_input: { command: "echo x > spn-web/src/a.ts" } })?.deny ?? ""));
ok("[RULE.DEVEX.WORKSPACE.782] green: a write into the dataset passes, since that is how the go is earned", write(root, "devex/data/datasets/spn-workstreams/records/x.json") === null);
ok("[RULE.DEVEX.WORKSPACE.782] green: a claimed order in the repository passes the write", write(fixture("gate-claimed", claimed)) === null);
ok("[RULE.DEVEX.WORKSPACE.782] red: another person's claim covers no write", /order claim/.test(write(fixture("gate-other", { ...claimed, runner: "bo" }))?.deny ?? ""));
root = fixture("gate-patch", { patch: [{ path: "src/a.ts" }] });
ok("[RULE.DEVEX.WORKSPACE.782] green: a worktree file an order's entry names takes its patch before the claim", write(root, ".worktrees/051-new-thing/spn-web/src/a.ts") === null);
ok("[RULE.DEVEX.WORKSPACE.782] red: a worktree file no entry names waits for the claim", /order claim/.test(write(root, ".worktrees/051-new-thing/spn-web/src/b.ts")?.deny ?? ""));

console.log("\n=== binding and the session's name");
root = fixture("gate-bind");
bindRecordCommand(root, "s2", "spn-devex workstream decision list 51");
ok("[RULE.DEVEX.WORKSPACE.236] red: a read binds nothing", windowWorkstreams(root, "s2").length === 0);
bindRecordCommand(root, "s2", "spn-devex workstream order claim 51-O1");
ok("[RULE.DEVEX.WORKSPACE.236] a records command that writes binds its workstream", windowWorkstreams(root, "s2").join() === "51", windowWorkstreams(root, "s2").join());
const handover = "```text\nhandover · 51 new-thing\nopen orders: none\ncontinue: the page\ndo not touch: nothing\n```";
ok("[RULE.DEVEX.WORKSPACE.236] a pasted handover of a records workstream binds it", JSON.stringify(bindingsOf(handover, root, "s3")) === JSON.stringify([{ name: "51", by: "handover" }]), JSON.stringify(bindingsOf(handover, root, "s3")));
ok("[RULE.DEVEX.WORKSPACE.236] the developer's words bind it too, and a number the records do not hold binds nothing", bindingsOf("continue workstream 51", root, "s3")[0]?.name === "51" && bindingsOf("workstream 77 please", root, "s3").length === 0);
ok("[RULE.DEVEX.WORKSPACE.222] the session is named by the number and the subject", sessionName(handover, root)?.name === "051-new-thing" && sessionName("open workstream 51", root)?.name === "051-new-thing", JSON.stringify(sessionName(handover, root)));

console.log("\n=== the whole suite");
const suite = (name, order, extra, command = "cd spn-web && npx nx run-many -t test") => { const at = fixture(name, order, extra); return checkWholeSuite({ tool_name: "Bash", session_id: "s1", cwd: at, tool_input: { command } }); };
const approved = (record) => { record("release", "1", { workstreamId: "51", status: "APPROVED" }); record("change", "1", { workstreamId: "51", status: "LANDED", releaseId: "1" }); };
ok("[RULE.DEVEX.WORKSPACE.777] red: before a release is approved the whole suite is refused", /release approve/.test(suite("suite-early", claimed)?.deny ?? ""), JSON.stringify(suite("suite-early2", claimed)));
ok("[RULE.DEVEX.WORKSPACE.777] green: once the release is approved it runs", suite("suite-final", claimed, approved) === null);

console.log(`\n${failed ? `${failed} of ${total} FAILED` : `all ${total} passed`}`);
process.exit(failed ? 1 : 0);
