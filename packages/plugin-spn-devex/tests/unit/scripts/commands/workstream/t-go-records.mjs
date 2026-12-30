// `workstream go write|start|hold|resume` on a DOMAINS workstream: briefs for the waiting orders, a start that needs an approved release, a mid-run hold and resume by the owner.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { workspace } from "../../../../helpers/fixture.mjs";
import { cli } from "../../../../helpers/workstream-fixture.mjs";

let failed = 0;
let total = 0;
const ok = (label, condition, detail = "") => { total += 1; if (condition) console.log(`  PASS  ${label}`); else { failed += 1; console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`); } };

const root = workspace("go-records", { "devex/spn.devex.repo.json": JSON.stringify({ type: "DEVEX" }) });
const records = join(root, "devex", "data", "datasets", "spn-workstreams", "records");
// Each record type's folder is its code in lowercase with dashes; the workstream's own is `workstream`.
const folderOf = (type) => (type === "workstream" ? "workstream" : `workstream-${type}`);
for (const folder of ["workstream", "page", "deliverable", "change", "order", "release"]) mkdirSync(join(records, folderOf(folder)), { recursive: true });
const put = (folder, id, body) => writeFileSync(join(records, folderOf(folder), `${id}.json`), JSON.stringify({ id, isActive: true, ...body }));
const WS = "52";
put("workstream", WS, { subject: "y", owner: "ana", status: "OPEN" });
put("change", "1", { workstreamId: WS, deliverableIds: [], status: "PLANNED" });
const order = (n, extra = {}) => put("order", `${WS}-O${n}`, { changeId: "1", order: n, title: `o${n}`, repo: "spn-x", runner: null, claimedUntil: null, status: "PLANNED", dependsOn: [], steps: [{ kind: "WRITE", text: "w", status: "TODO", by: null, at: null, proof: null }], ledger: [], brief: null, report: null, ...extra });
order(1);
const configFor = (login) => { const file = join(root, `gitconfig-${login}`); writeFileSync(file, `[user]\n\temail = ${login}@example.com\n`); return { GIT_CONFIG_GLOBAL: file }; };
const run = (login, ...args) => cli(root, ["workstream", ...args], configFor(login));
const status = (n) => JSON.parse(readFileSync(join(records, "workstream-order", `${WS}-O${n}.json`), "utf8")).status;

console.log("\n=== go write");
let r = run("ana", "go", "write", WS);
ok("[MKT.SCRIPTS.776] red: no model or limits is refused and writes nothing", r.code !== 0 && /--model/.test(r.out) && !existsSync(join(records, "workstream-order", `${WS}-O1`, "brief.md")), r.out);
r = run("ana", "go", "write", WS, "--model", "sonnet", "--limits", "only the plugin");
ok("[MKT.SCRIPTS.776] green: each waiting order with no brief gets one", r.code === 0 && existsSync(join(records, "workstream-order", `${WS}-O1`, "brief.md")), r.out);
r = run("ana", "go", "write", WS, "--model", "sonnet", "--limits", "only the plugin");
ok("[MKT.SCRIPTS.776] green: run again it writes none", /nothing to write/.test(r.out), r.out);

console.log("\n=== go start");
put("release", "1", { workstreamId: WS, number: 1, changeIds: ["1"], status: "PLANNED", versions: [], pullRequests: [] });
r = run("ana", "go", "start", WS);
ok("[MKT.SCRIPTS.776] red: a release not approved does not start", r.code !== 0 && /approves it/.test(r.out), r.out);
put("release", "1", { workstreamId: WS, number: 1, changeIds: ["1"], status: "APPROVED", versions: [], pullRequests: [] });
r = run("ana", "go", "start", WS);
ok("[MKT.SCRIPTS.776] green: an approved release starts, naming the first wave and the claim command", r.code === 0 && /wave 1/.test(r.out) && /order claim/.test(r.out), r.out);

console.log("\n=== go hold and resume");
order(1, { status: "RUNNING", runner: "ana", brief: "x" });
r = run("bo", "go", "hold", WS, "--reason", "api change");
ok("[MKT.SCRIPTS.776] red: only the owner holds", r.code !== 0 && /ana/.test(r.out) && status(1) === "RUNNING", r.out);
r = run("ana", "go", "hold", WS);
ok("[MKT.SCRIPTS.776] red: a hold names its reason", r.code !== 0 && /--reason/.test(r.out), r.out);
r = run("ana", "go", "hold", WS, "--reason", "api change");
ok("[MKT.SCRIPTS.776] green: the owner holds every running order", r.code === 0 && status(1) === "HELD", r.out);
r = run("ana", "go", "resume", WS);
ok("[MKT.SCRIPTS.776] green: resume runs the held orders again", r.code === 0 && status(1) === "RUNNING", r.out);
console.log(failed ? `\n${failed} FAILED` : `\nall ${total} passed`);
process.exit(failed ? 1 : 0);
