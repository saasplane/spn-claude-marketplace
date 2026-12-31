// Two open workstreams in one checkout of the devex repository: a command stands on the branch of the workstream it names, or changes nothing and says where the records are.
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { namedBy, placeOf, standOnBranch, isBranchFault } from "../../../../../src/scripts/lib/record-branch.ts";
import { shareRecords } from "../../../../../src/scripts/lib/record-share.ts";

let failed = 0, total = 0;
const ok = (label, condition, detail = "") => { total += 1; if (condition) console.log(`  PASS  ${label}`); else { failed += 1; console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`); } };
const git = (cwd, ...args) => execFileSync("git", ["-C", cwd, ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
const on = (cwd) => git(cwd, "rev-parse", "--abbrev-ref", "HEAD");
const fault = (run) => { try { run(); return null; } catch (thrown) { return thrown; } };
const words = (text) => ["workstream", ...text.split(" ")];
const said = [];
const print = console.error;
console.error = (line) => { said.push(line); };

console.log("\n=== what a command names");
const names = (text, folder, id) => { const one = namedBy(words(text)); return one?.folder === `workstreams-${folder}` && one.id === id; };
ok("[MKT.SCRIPTS.828] green: a workstream, a page, a change, a release, an order and a decision are each read by their type",
  names("page add 2 --title x", "workstream", "2") && names("page write 7 --file b.md", "page", "7") && names("deliverable add 7 --kind x", "page", "7") && names("change state set 3 PLANNED", "change", "3")
  && names("release move 3 --to 1", "change", "3") && names("release ship 4", "release", "4") && names("order entry add 2-O1 --kind x", "order", "2-O1") && names("decision answer Q5 --key a", "decision", "5")
  && names("decision list 2", "workstream", "2") && names("close 2", "workstream", "2"));
ok("[MKT.SCRIPTS.828] red: an address of the old shape, an option's value and another group's command name no record",
  namedBy(words("arc edit 042-restructure/N031")) === null && namedBy(words("page add --title 7")) === null && namedBy(["report", "write", "7"]) === null);

console.log("\n=== two workstreams, one checkout, no remote");
const devex = join(mkdtempSync(join(tmpdir(), "two-")), "org-devex");
const records = join(devex, "data/datasets/org-workstreams/records");
const put = (root, file, value) => { const path = join(root, "data/datasets/org-workstreams/records", file); mkdirSync(dirname(path), { recursive: true }); writeFileSync(path, JSON.stringify(value)); };
mkdirSync(devex); git(devex, "init", "-q", "-b", "develop"); git(devex, "config", "user.email", "a@example.com"); git(devex, "config", "user.name", "ana");
put(devex, "../dataset.json", {}); git(devex, "add", "data/datasets/org-workstreams/dataset.json"); git(devex, "commit", "-qm", "start");
const open = (number, subject, page) => {
  put(devex, `workstreams-workstream/${number}.json`, { id: `${number}`, number, subject, owner: "ana", status: "OPEN" });
  put(devex, `workstreams-page/${page}.json`, { id: `${page}`, workstreamId: `${number}` });
  shareRecords(records, "ana", "open");
};
open(1, "organization", 1);
git(devex, "checkout", "-q", "develop");
open(2, "first-build", 2);
const FIRST = "feat/001-organization", SECOND = "feat/002-first-build";
ok("each workstream has its own branch", on(devex) === SECOND && git(devex, "branch", "--list", FIRST) !== "");

standOnBranch(records, "ana", words("page write 1 --file x"));
ok("[MKT.SCRIPTS.828] green: from 002, a page of 001 moves a clean checkout to 001's branch, said in one line", on(devex) === FIRST && said.length === 1 && said[0].includes(SECOND) && said[0].includes(FIRST) && said[0].includes("workstream 1"), said.join("|"));
standOnBranch(records, "ana", words("close 2"));
ok("[MKT.SCRIPTS.828] green: and from 001 a command of 002 moves back", on(devex) === SECOND && said.length === 2, said.join("|"));
standOnBranch(records, "ana", words("page show 2"));
ok("a workstream already here moves nothing and prints nothing", on(devex) === SECOND && said.length === 2);

console.log("\n=== uncommitted files");
writeFileSync(join(devex, "note.txt"), "mine");
const held = fault(() => standOnBranch(records, "ana", words("overview write 1 --goal x")));
ok("[MKT.SCRIPTS.828] red: with an uncommitted file it changes nothing, names the branch and gives the command",
  isBranchFault(held) && held.message.includes("changed nothing") && held.message.includes("note.txt") && held.message.includes(`checkout ${FIRST}`) && on(devex) === SECOND && !/finds no/.test(held.message), held?.message);
rmSync(join(devex, "note.txt"));
ok("a record no branch holds is left to the command, which says it finds none", placeOf(records, { folder: "workstreams-page", id: "9" }, "ana").stay === true);

console.log("\n=== an older copy of the first beside the second");
git(devex, "checkout", "-q", FIRST);
open(3, "next", 3);
writeFileSync(join(devex, "note.txt"), "mine");
ok("a reading command answers from the copy that is here, where the checkout cannot move", fault(() => standOnBranch(records, "ana", words("todo 1"))) === null && on(devex) === "feat/003-next");
ok("[MKT.SCRIPTS.828] red: a write never goes to that copy: it is refused", isBranchFault(fault(() => standOnBranch(records, "ana", words("deliverable add 1 --kind DOMAIN")))) && on(devex) === "feat/003-next");
rmSync(join(devex, "note.txt"));

console.log("\n=== a worktree set's checkout, and a fix");
const set = join(dirname(devex), ".worktrees", "003-next", "org-devex");
execFileSync("git", ["clone", "-q", "--branch", "feat/003-next", devex, set], { stdio: "ignore" });
const setRecords = join(set, "data/datasets/org-workstreams/records");
const stays = fault(() => standOnBranch(setRecords, "ana", words("page add 2 --title x")));
ok("[MKT.SCRIPTS.828] red: a set's checkout never moves: a workstream only another branch holds is named with its branch", isBranchFault(stays) && stays.message.includes(SECOND) && on(set) === "feat/003-next", stays?.message);
ok("a workstream whose records the set's branch holds is written there", fault(() => standOnBranch(setRecords, "ana", words("page add 1 --title x"))) === null && on(set) === "feat/003-next");
git(devex, "checkout", "-q", FIRST); git(devex, "checkout", "-q", "-b", "fix/001-organization");
standOnBranch(records, "ana", words("layout show 1"));
ok("a fix branch is its own workstream's, so a command of it stays there", on(devex) === "fix/001-organization");

console.error = print;
console.log(failed ? `\n${failed} FAILED` : `\nall ${total} passed`);
process.exit(failed ? 1 : 0);
