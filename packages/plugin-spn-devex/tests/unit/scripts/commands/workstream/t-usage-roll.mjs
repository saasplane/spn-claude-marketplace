// `commands/workstream/usage.ts` — this machine's usage rolled up into the devex repository's day rows: a workstream's under
// `workstreams/<folder>/usage.json`, the lines of no workstream under `usage/<person>.json`; the person is the Git user, mapped by the workspace dataset's `WORKSPACE_PERSON` records,
// and `usage.recordPerson: false` writes `person: null` and `usage/workspace.json`. The local log holds no person.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { cli, dataWorkspace, writeCatalogue } from "../../../../helpers/workstream-fixture.mjs";
import { personForEmail, currentPerson } from "../../../../../src/scripts/lib/person.ts";

let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`);
};
const read = (path) => { try { return JSON.parse(readFileSync(path, "utf8")); } catch { return null; } };
const gitConfig = (email) => { const file = join(tmpdir(), `gitcfg-${process.pid}-${email ?? "none"}`); writeFileSync(file, email ? `[user]\n\temail = ${email}\n` : ""); return { GIT_CONFIG_GLOBAL: file, GIT_CONFIG_NOSYSTEM: "1" }; };
const turn = (id, at, extra) => JSON.stringify({ v: 1, mtype: "TURN", id, at, ms: 1800000, event: "STOP", session: "s1", agent: null, workstream: 31, arcType: "BUILD", arc: 1,
  part: null, skill: null, stage: "BUILD", work: null, retryOf: null, model: "claude-opus-5-5", tokens: { in: 10, out: 5, cacheRead: 100000, cacheWrite: 7 }, ...extra });

const { root, ws } = await dataWorkspace("usage-roll");
// THE PEOPLE ARE `WORKSPACE_PERSON` RECORDS of the workspace's dataset, which the reader gets through Support's file provider; the record holds a login and a name, no email.
const dataset = writeCatalogue(root, [], { org: "usageroll" });
writeFileSync(join(dataset, "records", "workspace-person.json"), JSON.stringify([{ id: "asha", isActive: true, login: "asha", name: "Asha" }, { id: "gone", isActive: false, login: "Gone-Ben", name: "Gone" }], null, 2));
mkdirSync(join(root, "spn-devex"), { recursive: true });
writeFileSync(join(root, "spn-devex", "spn.devex.repo.json"), JSON.stringify({ mtype: "DEVEX" }));
mkdirSync(join(root, ".spndevex", ".debug", "telemetry"), { recursive: true });
writeFileSync(join(root, ".spndevex", ".debug", "telemetry", "usage.jsonl"), [
  turn("a", "2026-12-17T05:00:00Z"), turn("b", "2026-12-17T06:00:00Z", { stage: "IDEATE" }), turn("c", "2026-12-17T07:00:00Z", { workstream: null, arcType: null, arc: null, stage: null }),
].join("\n") + "\n");
const rows = join(root, "spn-devex", "workstreams", "031-probe", "usage.json");

console.log("=== the person is the Git user, mapped by the workspace dataset's `WORKSPACE_PERSON` records");
ok("a GitHub no-reply email reads as the login of the `WORKSPACE_PERSON` record it names", personForEmail(root, "4521+Asha@users.noreply.github.com") === "asha");
ok("an email whose local part is a record's login reads as that login", personForEmail(root, "ASHA@example.com") === "asha");
ok("an email no record names reads as its local part", personForEmail(root, "dev@example.com") === "dev");
ok("a record out of use is no person: its login is read as the local part", personForEmail(root, "gone-ben@example.com") === "gone-ben");
ok("no email reads as no person", personForEmail(root, null) === null);
// The GitHub CLI is pointed at an empty folder, so the machine's own sign-in never decides the person here.
{ Object.assign(process.env, gitConfig("4521+asha@users.noreply.github.com"), { GH_CONFIG_DIR: join(root, ".no-gh") }); ok("the current person is read from `git config user.email`", currentPerson(root) === "asha"); }

console.log("\n=== the roll");
const first = cli(root, ["workstream", "usage", "roll", "031"], gitConfig("4521+asha@users.noreply.github.com"));
const one = read(rows);
ok("the workstream's rows are written in the devex repo, keyed by day, person and arc, with no workstream field", first.code === 0 && one?.rows?.length === 1 && one.rows[0].person === "asha" && one.rows[0].arc === "N001" && one.rows[0].on === "2026-12-17" && !("workstream" in one.rows[0]), `${first.out} ${JSON.stringify(one)}`);
ok("the stages hold hours of model time and the tokens are input + output + cache writes, never cache reads", one?.rows?.[0]?.stages?.BUILD === 0.5 && one.rows[0].stages.IDEATE === 0.5 && one.rows[0].tokens === 44, JSON.stringify(one));
ok("the costInr is null where no `usage.inrPerUsd` is set", one?.rows?.[0]?.costInr === null, JSON.stringify(one));
const loose = read(join(root, "spn-devex", "usage", "asha.json"));
ok("a line of no workstream goes in `usage/<person>.json`, all in NONE, with no person and no arc", loose?.rows?.length === 1 && loose.rows[0].stages.NONE === 0.5 && !("person" in loose.rows[0]) && !("arc" in loose.rows[0]), JSON.stringify(loose));
ok("the local log gained no person", !readFileSync(join(root, ".spndevex", ".debug", "telemetry", "usage.jsonl"), "utf8").includes("person"));

console.log("\n=== another person's rows are never touched");
writeFileSync(rows, JSON.stringify({ rows: [...one.rows, { on: "2026-12-16", person: "ben", arc: "N001", stages: { IDEATE: 0, BUILD: 9, TEST: 0, DELIVER: 0, NONE: 0 }, tokens: 1, costInr: null }] }));
cli(root, ["workstream", "usage", "roll", "031"], gitConfig("4521+asha@users.noreply.github.com"));
const merged = read(rows);
ok("a rolled again keeps ben's row and holds asha's once", merged.rows.filter((r) => r.person === "ben").length === 1 && merged.rows.filter((r) => r.person === "asha").length === 1, JSON.stringify(merged));

console.log("\n=== `usage.recordPerson: false` records no person");
const state = read(join(root, ".spndevex", "state.json")) ?? {};
writeFileSync(join(root, ".spndevex", "state.json"), JSON.stringify({ ...state, usage: { recordPerson: false } }));
const off = cli(root, ["workstream", "usage", "roll", "031"], gitConfig("4521+asha@users.noreply.github.com"));
const after = read(rows);
ok("workstream rows are stamped `person: null` and the unattributed hours go in `usage/workspace.json`", off.code === 0 && after.rows.some((r) => r.person === null) && read(join(root, "spn-devex", "usage", "workspace.json"))?.rows?.length === 1, `${off.out} ${JSON.stringify(after)}`);
ok("and the person is not read at all", currentPerson(root) === null);

console.log("\n=== no Git email says so, once, in the command");
writeFileSync(join(root, ".spndevex", "state.json"), JSON.stringify(state));
const none = cli(root, ["workstream", "usage", "roll", "031"], gitConfig(null));
ok("with no email the command says no person is set and writes the rows without one", /No person is set/.test(none.out) && read(join(root, "spn-devex", "usage", "workspace.json")) !== null, none.out);

console.log(`\n${failed ? `${failed} of ${total} FAILED` : `all ${total} passed`}`);
process.exit(failed ? 1 : 0);
