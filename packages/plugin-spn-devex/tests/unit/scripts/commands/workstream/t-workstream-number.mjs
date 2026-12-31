// The next workstream number comes from the shared dataset: two clones of one remote take two numbers, and no counter is kept in `.spndevex/`.
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync, existsSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { nextNumber, numbersTaken } from "../../../../../src/scripts/lib/workstream-number.ts";
import { shareRecords } from "../../../../../src/scripts/lib/record-share.ts";

let failed = 0;
let total = 0;
const ok = (label, condition, detail = "") => { total += 1; if (condition) console.log(`  PASS  ${label}`); else { failed += 1; console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`); } };
const git = (cwd, ...args) => execFileSync("git", ["-C", cwd, ...args], { encoding: "utf8" }).trim();

ok("[MKT.SCRIPTS.777] green: one past the highest taken", nextNumber([3, 51, 12]) === 52 && nextNumber([]) === 1);

const base = mkdtempSync(join(tmpdir(), "num-"));
const remote = join(base, "remote.git");
execFileSync("git", ["init", "--bare", "-q", remote]);
const clone = (name) => { const dir = join(base, name); execFileSync("git", ["clone", "-q", remote, dir], { stdio: "ignore" }); git(dir, "config", "user.email", `${name}@example.com`); git(dir, "config", "user.name", name); return dir; };
const ana = clone("ana");
mkdirSync(join(ana, "data/records/workstreams-workstream"), { recursive: true });
writeFileSync(join(ana, "data/records/workstreams-workstream/51.json"), JSON.stringify({ id: "51", subject: "old", owner: "ana", number: 51 }));
git(ana, "add", "."); git(ana, "commit", "-qm", "init"); git(ana, "push", "-q", "origin", "HEAD:develop");
const bo = clone("bo");
git(bo, "checkout", "-q", "develop");

console.log("\n=== two clones");
const recordsA = join(ana, "data/records"), recordsB = join(bo, "data/records");
const numberA = nextNumber(numbersTaken(recordsA, [51]));
writeFileSync(join(recordsA, `workstreams-workstream/${numberA}.json`), JSON.stringify({ id: String(numberA), subject: "first", owner: "ana", number: numberA }));
shareRecords(recordsA, "ana", "workstream open");
const numberB = nextNumber(numbersTaken(recordsB, [51]));
ok("[MKT.SCRIPTS.777] green: ana takes 52, and bo, who has not pulled, reads origin and takes 53", numberA === 52 && numberB === 53, `${numberA} ${numberB}`);
ok("[MKT.SCRIPTS.777] green: no counter file is written", !existsSync(join(ana, ".spndevex/state.json")));
console.log("\n=== a push whose number was taken renumbers (P67)");
// bo opened 52 before ana's push reached them: the same number, another subject, an Overview under the same id and an events folder beside it
mkdirSync(join(recordsB, "workstreams-workstream/52"), { recursive: true });
mkdirSync(join(recordsB, "workstreams-overview"), { recursive: true });
writeFileSync(join(recordsB, "workstreams-workstream/52.json"), JSON.stringify({ id: "52", subject: "second", owner: "bo", number: 52, order: 52 }));
writeFileSync(join(recordsB, "workstreams-workstream/52/events.jsonl"), `${JSON.stringify({ what: "open", ws: "52" })}\n`);
writeFileSync(join(recordsB, "workstreams-overview/52.json"), JSON.stringify({ id: "52", goal: "g" }));
const shared = shareRecords(recordsB, "bo", "workstream open");
ok("[MKT.SCRIPTS.777] green: the record moved to the next free number and its branch was renamed and pushed", shared.length === 1 && shared[0].renumbered?.from === "52" && shared[0].renumbered?.to === "53" && shared[0].branch === "feat/053-second" && shared[0].pushed, JSON.stringify(shared));
ok("[MKT.SCRIPTS.777] green: files and ids inside carry the new number, none the old", existsSync(join(recordsB, "workstreams-workstream/53.json")) && existsSync(join(recordsB, "workstreams-workstream/53/events.jsonl")) && !existsSync(join(recordsB, "workstreams-workstream/52.json")) && /"number":53/.test(readFileSync(join(recordsB, "workstreams-workstream/53.json"), "utf8").replace(/\s/g, "")) && JSON.parse(readFileSync(join(recordsB, "workstreams-workstream/53.json"), "utf8")).order === 52 && JSON.parse(readFileSync(join(recordsB, "workstreams-overview/53.json"), "utf8")).id === "53");
ok("[MKT.SCRIPTS.777] green: origin holds feat/053-second and no feat/052-second", git(recordsB, "ls-remote", "--heads", "origin", "feat/053-second") !== "" && git(recordsB, "ls-remote", "--heads", "origin", "feat/052-second") === "");
const again = shareRecords(recordsB, "bo", "workstream open");
ok("[MKT.SCRIPTS.777] green: nothing taken, nothing renumbered on the next write", again.length === 0);
console.log("\n=== the first workstream of an organization");
// `workspace init` makes the dataset with no record, so `records/` is not there until the first `workstream open` writes one.
const fresh = join(base, "fresh");
mkdirSync(join(fresh, "data/datasets/acme-workstreams"), { recursive: true });
execFileSync("git", ["init", "-q", fresh]); git(fresh, "config", "user.email", "ana@example.com"); git(fresh, "config", "user.name", "ana");
writeFileSync(join(fresh, "data/datasets/acme-workstreams/dataset.json"), "{}\n");
git(fresh, "add", "."); git(fresh, "commit", "-qm", "init");
const freshRecords = join(fresh, "data/datasets/acme-workstreams/records");
let first = null, why = "";
try { first = nextNumber(numbersTaken(freshRecords, [])); shareRecords(freshRecords, "ana", "workstream open"); } catch (error) { why = String(error); }
ok("[MKT.SCRIPTS.777] green: a dataset with no records folder yet gives number 1, and sharing it does not stop", first === 1 && why === "", why);
console.log(failed ? `\n${failed} FAILED` : `\nall ${total} passed`);
process.exit(failed ? 1 : 0);
