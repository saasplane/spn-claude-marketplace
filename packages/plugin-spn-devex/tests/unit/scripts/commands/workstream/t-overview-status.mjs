// `workstream overview write` and `workstream status` — the Overview under Why, What, How and Risks, and the person's view read from the workstreams dataset's records alone.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { workspace } from "../../../../helpers/fixture.mjs";
import { cli } from "../../../../helpers/workstream-fixture.mjs";
import { overviewFaults } from "../../../../../src/scripts/commands/workstream/overview.ts";
import { needsYou } from "../../../../../src/scripts/commands/workstream/status.ts";

let failed = 0;
let total = 0;
const ok = (label, condition, detail = "") => { total += 1; if (condition) console.log(`  PASS  ${label}`); else { failed += 1; console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`); } };

const good = ["Why", "What", "How", "Risks"].map((h) => `## ${h}\nWords for ${h}.\n`).join("\n");

console.log("\n=== the Overview holds its four headings, in order");
ok("[MKT.SCRIPTS.765] green: the four headings in order stand", overviewFaults(good).length === 0);
ok("[MKT.SCRIPTS.765] green: a heading keeps the template's comment beside it", overviewFaults(good.replace("## Why\n", "## Why     <!-- the problem in plain words -->\n")).length === 0);
ok("[MKT.SCRIPTS.765] red: a missing heading is named", overviewFaults(good.replace("## Risks\nWords for Risks.\n", "")).some((f) => /Risks/.test(f)));
ok("[MKT.SCRIPTS.765] red: a repeated heading is refused", overviewFaults(`${good}\n## Why\nagain\n`).some((f) => /2 times/.test(f)));
ok("[MKT.SCRIPTS.765] red: headings out of order are refused", overviewFaults(good.replace("## Why", "## Zed").replace("## What\n", "## Why\n").replace("## Zed", "## What")).some((f) => /out of order/.test(f)));
ok("[MKT.SCRIPTS.765] red: a heading with no words is refused", overviewFaults(good.replace("Words for Risks.", "")).some((f) => /nothing under `## Risks`/.test(f)));

console.log("\n=== what needs a person");
const ds = [
  { id: "2", isActive: true, status: "OPEN", decider: null, workstreamId: "51", raisedAt: "2026-12-27T00:00:00Z" },
  { id: "1", isActive: true, status: "OPEN", decider: "ana", workstreamId: "52", raisedAt: "2026-12-26T00:00:00Z" },
  { id: "3", isActive: true, status: "OPEN", decider: "bo", workstreamId: "51", raisedAt: "2026-12-25T00:00:00Z" },
  { id: "4", isActive: true, status: "ANSWERED", decider: "ana", workstreamId: "51", raisedAt: "2026-12-24T00:00:00Z" },
];
const owners = { 51: "ana", 52: "bo" };
ok("[MKT.SCRIPTS.766] green: a person's asks are the open decisions they decide or own, oldest first", needsYou(ds, (id) => owners[id] ?? null, "ana").map((d) => d.id).join() === "1,2");

console.log("\n=== the commands read and write the dataset");
{
  const root = workspace("overview-cli", { "devex/spn.devex.repo.json": JSON.stringify({ mtype: "DEVEX" }) });
  const records = join(root, "devex", "data", "datasets", "spn-workstreams", "records");
  mkdirSync(join(records, "workstreams-workstream"), { recursive: true });
  mkdirSync(join(records, "workstreams-decision"), { recursive: true });
  writeFileSync(join(records, "workstreams-workstream", "51.json"), JSON.stringify({ id: "51", subject: "x", owner: "ana" }));
  for (const d of ds.slice(0, 2)) writeFileSync(join(records, "workstreams-decision", `${d.id}.json`), JSON.stringify({ ...d, kind: "QUESTION", title: `title of ${d.id}`, words: `words of ${d.id}` }));
  writeFileSync(join(records, "workstreams-decision", "5.json"), JSON.stringify({ id: "5", isActive: true, status: "ANSWERED", decidedAt: "2026-12-28T09:00:00Z", decider: "ana", kind: "DIRECTION", title: "ship", words: "ship it", answer: "ship it", workstreamId: "51" }));
  const mk = (login) => { const file = join(root, `gitconfig-${login}`); writeFileSync(file, `[user]\n\temail = ${login}@example.com\n`); return file; };
  const as = (login, ...args) => cli(root, ["workstream", ...args], { GIT_CONFIG_GLOBAL: mk(login) });
  const file = join(root, "overview.md");
  writeFileSync(file, "## Why\nonly this\n");
  const bad = as("ana", "overview", "write", "51", "--goal", "g", "--done-when", "d", "--no-kpi", "internal", "--file", file);
  ok("[MKT.SCRIPTS.765] red: an Overview that lacks headings writes nothing", bad.code !== 0 && /no `## What` heading/.test(bad.out) && !existsSync(join(records, "workstreams-overview", "51.json")), bad.out);
  writeFileSync(file, good);
  const other = as("bo", "overview", "write", "51", "--goal", "g", "--done-when", "d", "--no-kpi", "internal", "--file", file);
  ok("[MKT.SCRIPTS.765] red: a login that is not the owner is refused", other.code !== 0 && /owner's/.test(other.out), other.out);
  const done = as("ana", "overview", "write", "51", "--goal", "g", "--done-when", "d", "--no-kpi", "internal", "--file", file);
  const overview = existsSync(join(records, "workstreams-overview", "51.json")) ? JSON.parse(readFileSync(join(records, "workstreams-overview", "51.json"), "utf8")) : {};
  ok("[MKT.SCRIPTS.765] green: the owner writes it under the workstream's id, its body by reference", done.code === 0 && overview.body === "file:body.md" && overview.noKpi === "internal"
    && existsSync(join(records, "workstreams-overview", "51", "body.md")), done.out);
  const status = as("ana", "status", "--me", "--since", "2026-12-28");
  ok("[MKT.SCRIPTS.766] green: status lists what needs the person, what runs and the decisions since", status.code === 0 && /needs you, ana: 2/.test(status.out) && /decided since 2026-12-28: 1/.test(status.out) && /ship it/.test(status.out), status.out);
}
console.log(failed ? `\n${failed} failed` : `\nall ${total} passed`);
process.exit(failed ? 1 : 0);
