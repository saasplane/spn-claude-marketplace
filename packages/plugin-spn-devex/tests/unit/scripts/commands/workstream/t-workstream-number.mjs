// The next workstream number comes from the shared dataset: two clones of one remote take two numbers, and no counter is kept in `.spndevex/`.
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { nextNumber, numbersTaken } from "../../../../../src/scripts/lib/workstream-number.ts";
import { shareRecords } from "../../../../../src/scripts/lib/record-share.ts";

let failed = 0;
const ok = (label, condition, detail = "") => { if (condition) console.log(`  PASS  ${label}`); else { failed += 1; console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`); } };
const git = (cwd, ...args) => execFileSync("git", ["-C", cwd, ...args], { encoding: "utf8" }).trim();

ok("[MKT.SCRIPTS.777] green: one past the highest taken", nextNumber([3, 51, 12]) === 52 && nextNumber([]) === 1);

const base = mkdtempSync(join(tmpdir(), "num-"));
const remote = join(base, "remote.git");
execFileSync("git", ["init", "--bare", "-q", remote]);
const clone = (name) => { const dir = join(base, name); execFileSync("git", ["clone", "-q", remote, dir], { stdio: "ignore" }); git(dir, "config", "user.email", `${name}@example.com`); git(dir, "config", "user.name", name); return dir; };
const ana = clone("ana");
mkdirSync(join(ana, "data/records/workstreams-workstream"), { recursive: true });
writeFileSync(join(ana, "data/records/workstreams-workstream/51-old.json"), JSON.stringify({ id: "51-old", owner: "ana", number: 51 }));
git(ana, "add", "."); git(ana, "commit", "-qm", "init"); git(ana, "push", "-q", "origin", "HEAD:develop");
const bo = clone("bo");
git(bo, "checkout", "-q", "develop");

console.log("\n=== two clones");
const recordsA = join(ana, "data/records"), recordsB = join(bo, "data/records");
const numberA = nextNumber(numbersTaken(recordsA, [51]));
writeFileSync(join(recordsA, `workstreams-workstream/${numberA}-first.json`), JSON.stringify({ id: `${numberA}-first`, owner: "ana", number: numberA }));
shareRecords(recordsA, "ana", "workstream open");
const numberB = nextNumber(numbersTaken(recordsB, [51]));
ok("[MKT.SCRIPTS.777] green: ana takes 52, and bo, who has not pulled, reads origin and takes 53", numberA === 52 && numberB === 53, `${numberA} ${numberB}`);
ok("[MKT.SCRIPTS.777] green: no counter file is written", !existsSync(join(ana, ".spndevex/state.json")));
console.log(failed ? `\n${failed} FAILED` : "\nall passed");
process.exit(failed ? 1 : 0);
