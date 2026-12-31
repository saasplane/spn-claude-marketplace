// What the hooks read of the workstreams dataset: 001 closed on its own branch and merged, never the older copy of it that 002's checkout holds, where it is open, runs an order and asks.
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { midRunReminder, sessionName } from "../../../../src/scripts/events/prompt.ts";
import { checkConfirmed } from "../../../../src/scripts/checks/confirmed.ts";
import { checkWholeSuite } from "../../../../src/scripts/checks/test-run.ts";
import { heldRecords } from "../../../../src/scripts/lib/held-records.ts";
import { recordsOf } from "../../../../src/scripts/lib/order-records.ts";
import { currentPerson } from "../../../../src/scripts/lib/person.ts";
import { checkOpenDecisionsPut, orderRuns } from "../../../../src/scripts/lib/record-reply.ts";

let failed = 0, total = 0;
const ok = (label, condition, detail = "") => { total += 1; if (condition) console.log(`  PASS  ${label}`); else { failed += 1; console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`); } };
const base = mkdtempSync(join(tmpdir(), "held-"));
process.once("exit", () => rmSync(base, { recursive: true, force: true }));

/** Who runs the order: the person this machine is signed in as, whom the write gate asks for, or a name where it knows none. */
const me = (root) => currentPerson(root) ?? "ana";

/** A workspace whose devex checkout is on 002's branch; `closed` also closes 001 on its own branch and merges it into develop. */
function workspace(name, closed) {
  const root = join(base, name), devex = join(root, "acme-devex");
  const git = (...args) => execFileSync("git", ["-C", devex, "-c", "user.email=a@example.com", "-c", "user.name=ana", ...args], { stdio: ["ignore", "pipe", "pipe"] });
  const put = (file, value) => { const path = join(devex, "data/datasets/acme-workstreams", file); mkdirSync(dirname(path), { recursive: true }); writeFileSync(path, JSON.stringify(value)); };
  const keep = (what) => { git("add", "."); git("commit", "-qm", what); };
  const first = (status, order, decision) => {
    put("records/workstreams-change/1.json", { id: "1", workstreamId: "1", releaseId: "1", status: "RUNNING", isActive: true });
    put("records/workstreams-release/1.json", { id: "1", workstreamId: "1", status: status === "CLOSED" ? "SHIPPED" : "APPROVED", isActive: true });
    put("records/workstreams-workstream/1.json", { id: "1", number: 1, subject: "organization", status, owner: "ana", isActive: true });
    put("records/workstreams-order/1-O1.json", { id: "1-O1", workstreamId: "1", changeId: "1", repo: "acme-first-ts", status: order, runner: me(root), claimedUntil: "2999-01-01T00:00:00.000Z", dependsOn: [], steps: [], isActive: true });
    for (const id of ["1", "2", "3", "4"]) put(`records/workstreams-decision/${id}.json`, { id, workstreamId: "1", kind: "QUESTION", status: decision, isActive: true });
  };
  mkdirSync(join(root, ".spndevex"), { recursive: true }); mkdirSync(devex, { recursive: true });
  mkdirSync(join(root, "acme-first-ts", "src"), { recursive: true }); writeFileSync(join(root, "acme-first-ts", "spn.devex.repo.json"), JSON.stringify({ mtype: "APPS", stack: "TS" }));
  writeFileSync(join(devex, "spn.devex.repo.json"), JSON.stringify({ mtype: "DEVEX" }));
  git("init", "-q", "-b", "develop"); put("dataset.json", {}); keep("start");
  git("checkout", "-q", "-b", "feat/001-organization"); first("OPEN", "RUNNING", "OPEN"); keep("001");
  git("checkout", "-q", "-b", "feat/002-first-build");
  put("records/workstreams-workstream/2.json", { id: "2", number: 2, subject: "first-build", status: "OPEN", owner: "ana", isActive: true }); keep("002");
  if (closed) {
    git("checkout", "-q", "feat/001-organization"); first("CLOSED", "LANDED", "ANSWERED"); keep("001 closed");
    git("checkout", "-q", "develop"); git("merge", "-q", "--no-ff", "-m", "merge", "feat/001-organization"); git("checkout", "-q", "feat/002-first-build");
  }
  return root;
}
const open = workspace("open", false), closed = workspace("closed", true);
const none = new Set();
const write = (root, file) => checkConfirmed({ tool_name: "Write", cwd: root, session_id: "s", tool_input: { file_path: join(root, file), content: "x" } });
const suite = (root) => checkWholeSuite({ tool_name: "Bash", cwd: join(root, "acme-first-ts"), session_id: "s", tool_input: { command: "npx nx run-many -t test" } });
const reply = "Q1, Q2, Q3 and Q4 are yours.";

console.log("\n=== 001 is open: the hooks say so");
ok("the fixture is one the hooks read", recordsOf(open) !== null && heldRecords(open) !== null);
ok("[MKT.HOOKS.667] red: the prompt binds it, its running order is told, and its open decisions are counted",
  /organization/.test(sessionName("carry on with workstream 1", open)?.name ?? "") && /^A go is running: 1 \(1 running/.test(midRunReminder(open, none)) && orderRuns(heldRecords(open), me(open)) && checkOpenDecisionsPut(heldRecords(open), reply).length === 1,
  JSON.stringify([sessionName("carry on with workstream 1", open), midRunReminder(open, none).slice(0, 120), orderRuns(heldRecords(open), me(open))]));
ok("[MKT.HOOKS.668] red: its claimed order opens the repository to a write, and its approved release admits the full run", write(open, "acme-first-ts/src/a.ts") === null && suite(open) === null, JSON.stringify([write(open, "acme-first-ts/src/a.ts"), suite(open)]));

console.log("\n=== 001 is closed on develop, and 002's checkout holds its older copy");
ok("the older copy still reads open", checkOpenDecisionsPut(recordsOf(closed), reply).length === 1);
ok("[MKT.HOOKS.667] green: the prompt binds no window to 001, and still binds one to 002", sessionName("carry on with workstream 1", closed) === null && /first-build/.test(sessionName("carry on with workstream 2", closed)?.name ?? ""));
ok("[MKT.HOOKS.667] green: the prompt tells of no go of 001", midRunReminder(closed, none) === "", midRunReminder(closed, none));
ok("[MKT.HOOKS.667] green: at the turn's end no order of 001 runs, and none of its decisions is open", !orderRuns(heldRecords(closed), me(closed)) && orderRuns(recordsOf(closed), me(closed)) && checkOpenDecisionsPut(heldRecords(closed), reply).length === 0);
ok("[MKT.HOOKS.668] green: a write into the repository is refused, for no open order runs there", Boolean(write(closed, "acme-first-ts/src/a.ts")?.deny), JSON.stringify(write(closed, "acme-first-ts/src/a.ts")));
ok("[MKT.HOOKS.668] green: the full run is refused, for no open release is approved", Boolean(suite(closed)?.deny), JSON.stringify(suite(closed)));
ok("[MKT.HOOKS.668] green: a write into the dataset itself still passes, which is how a go is earned", write(closed, "acme-devex/data/datasets/acme-workstreams/records/workstreams-page/1.json") === null);

console.log(failed ? `\n${failed} FAILED` : `\nall ${total} passed`);
process.exit(failed ? 1 : 0);
