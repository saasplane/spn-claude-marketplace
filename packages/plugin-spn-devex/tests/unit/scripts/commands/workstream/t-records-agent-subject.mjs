// The builder's workspace exception (RULE.DEVEX.WORKSPACE.468) on a workstream of records: the agent is the subject when an order of the workstream is in
// `spn-claude-marketplace`, so `decision raise` passes a card about how the work runs there, and refuses it everywhere else.
import { mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { workspace } from "../../../../helpers/fixture.mjs";
import { cli, put } from "../../../../helpers/workstream-fixture.mjs";

let failed = 0;
let total = 0;
const ok = (label, condition, detail = "") => { total += 1; if (condition) console.log(`  PASS  ${label}`); else { failed += 1; console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`); } };

const RUNS = {
  title: "Delete the merged branches now?", why: "Three merged branches are still listed.", what: "When the merged branches go.",
  viewsLead: "One role was asked", views: [{ lens: "INFRA", text: "A merged branch holds nothing the main one lacks." }],
  options: [{ key: "A", title: "Now", does: "Delete the branches now.", costs: "None can be looked at again by its name" }, { key: "B", title: "Later", does: "Delete the branches after the release.", costs: "The list stays long until then" }],
  recommended: { key: "A", reason: "nothing is lost", scope: "CORE" },
};

const fixture = (name, repo) => {
  const root = workspace(name, { "devex/spn.devex.repo.json": JSON.stringify({ mtype: "DEVEX" }) });
  const records = join(root, "devex", "data", "datasets", "spn-workstreams", "records");
  const record = (type, id, body) => { mkdirSync(join(records, `workstreams-${type}`), { recursive: true }); writeFileSync(join(records, `workstreams-${type}`, `${id}.json`), JSON.stringify({ id, isActive: true, ...body })); };
  mkdirSync(join(records, "workstreams-decision"), { recursive: true });
  record("workstream", "51", { subject: "x", owner: "ana", status: "OPEN" });
  record("order", "51-O1", { workstreamId: "51", changeId: "1", order: 1, title: "o", repo, runner: null, claimedUntil: null, status: "PLANNED", dependsOn: [], steps: [], entries: [] });
  const git = join(root, "gitconfig-ana");
  writeFileSync(git, "[user]\n\temail = ana@example.com\n");
  put(root, "runs.json", JSON.stringify(RUNS));
  const raise = (subject) => cli(root, ["workstream", "decision", "raise", "51", "--kind", "QUESTION", "--file", "runs.json"], { GIT_CONFIG_GLOBAL: git, SPN_DEVEX_NO_SHARE: "1", SPN_DEVEX_AGENT_WORKSPACE: subject ? root : "" });
  return { raise, decisions: () => readdirSync(join(records, "workstreams-decision")).filter((name) => name.endsWith(".json")).length };
};

const builder = fixture("records-subject", "spn-claude-marketplace");
let r = builder.raise(true);
ok("[MKT.HOOKS.312] green: a card about the work is raised where an order of the records workstream is in spn-claude-marketplace", r.code === 0 && builder.decisions() === 1, r.out);

const other = fixture("records-not-subject", "spn-web");
r = other.raise(true);
ok("[MKT.HOOKS.311] red: the same card is refused where no order reaches the marketplace", r.code !== 0 && r.out.includes("it asks how the work runs") && other.decisions() === 0, r.out);

const partner = fixture("records-partner", "spn-claude-marketplace");
r = partner.raise(false);
ok("[MKT.HOOKS.312] red: the same card is refused outside the builder's workspace", r.code !== 0 && r.out.includes("it asks how the work runs") && partner.decisions() === 0, r.out);

console.log(`\n${failed ? `${failed} of ${total} FAILED` : `all ${total} passed`}`);
process.exit(failed ? 1 : 0);
