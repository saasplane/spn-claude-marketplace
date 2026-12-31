// Two open workstreams in one checkout of the devex repository: a command stands on the branch of the workstream it names, or changes nothing and says where the records are.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { everyWorkstream, isBranchFault, landClosed, namedBy, placeOf, standOnBranch, standOnDevelop } from "../../../../../src/scripts/lib/record-branch.ts";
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
put(devex, "workstreams-change/9.json", { id: "9", workstreamId: "1", isFix: true, status: "RUNNING" }); git(devex, "add", "data"); git(devex, "commit", "-qm", "a fix under way");
standOnBranch(records, "ana", words("layout show 1"));
ok("a fix under way is its workstream's branch, so a command of it stays there", on(devex) === "fix/001-organization");

console.log("\n=== a close with no remote");
const fresh = (name) => {
  const root = join(mkdtempSync(join(tmpdir(), `${name}-`)), "org-devex");
  mkdirSync(root); git(root, "init", "-q", "-b", "develop"); git(root, "config", "user.email", "a@example.com"); git(root, "config", "user.name", "ana");
  put(root, "../dataset.json", {}); git(root, "add", "data"); git(root, "commit", "-qm", "start");
  return { root, records: join(root, "data/datasets/org-workstreams/records") };
};
const write = (one, number, subject, status) => { put(one.root, `workstreams-workstream/${number}.json`, { id: `${number}`, number, subject, owner: "ana", status }); shareRecords(one.records, "ana", "write"); };
const statusOf = (folder, id) => JSON.parse(readFileSync(join(folder, "workstreams-workstream", `${id}.json`), "utf8")).status;
const alone = fresh("close");
write(alone, 1, "organization", "OPEN");
write(alone, 2, "first-build", "OPEN");
ok("the second branch holds an older copy of the first", on(alone.root) === SECOND && statusOf(alone.records, 1) === "OPEN");
git(alone.root, "checkout", "-q", FIRST);
write(alone, 1, "organization", "CLOSED");
git(alone.root, "checkout", "-q", SECOND);
let read = everyWorkstream(alone.records, "ana");
ok("[MKT.SCRIPTS.829] green: from 002, a listing reads 001 from its own branch, and moves nothing", read !== alone.records && statusOf(read, 1) === "CLOSED" && statusOf(read, 2) === "OPEN" && statusOf(alone.records, 1) === "OPEN" && on(alone.root) === SECOND && git(alone.root, "status", "--porcelain") === "");
ok("[MKT.SCRIPTS.831] green: with nothing changed the next listing reads the same copy, and makes none", everyWorkstream(alone.records, "ana") === read);
put(alone.root, "workstreams-workstream/2.json", { id: "2", number: 2, subject: "first-build", owner: "ana", status: "HELD" });
ok("[MKT.SCRIPTS.831] red: an uncommitted record of the checkout is read, not the copy made before it", statusOf(everyWorkstream(alone.records, "ana"), 2) === "HELD");
git(alone.root, "checkout", "-q", "--", ".");
git(alone.root, "checkout", "-q", FIRST);
write(alone, 1, "organization", "BLOCKED"); git(alone.root, "checkout", "-q", SECOND);
ok("[MKT.SCRIPTS.831] red: a commit on another branch is read, not the copy made before it", statusOf(everyWorkstream(alone.records, "ana"), 1) === "BLOCKED");
git(alone.root, "checkout", "-q", FIRST);
write(alone, 1, "organization", "CLOSED");
writeFileSync(join(alone.root, "note.txt"), "mine");
const waits = landClosed(alone.records, "ana", "1");
ok("[MKT.SCRIPTS.829] red: with an uncommitted file nothing is merged, and the line gives the command", waits.includes("not merged") && waits.includes("note.txt") && waits.includes(`merge --no-ff ${FIRST}`) && on(alone.root) === FIRST, waits);
rmSync(join(alone.root, "note.txt"));
const landed = landClosed(alone.records, "ana", "1");
ok("[MKT.SCRIPTS.829] green: a close merges the branch into develop with a merge commit, says so in one line, and keeps the branch",
  landed.includes("merged here") && !landed.includes("\n") && on(alone.root) === "develop" && statusOf(alone.records, 1) === "CLOSED" && git(alone.root, "rev-list", "--merges", "--count", "develop") === "1" && git(alone.root, "branch", "--list", FIRST) !== "", landed);
git(alone.root, "checkout", "-q", SECOND);
git(alone.root, "branch", "-D", FIRST);
read = everyWorkstream(alone.records, "ana");
ok("[MKT.SCRIPTS.829] green: once merged it is read from develop, with its branch gone", statusOf(read, 1) === "CLOSED" && statusOf(read, 2) === "OPEN");

console.log("\n=== a new workstream's branch");
writeFileSync(join(alone.root, "note.txt"), "mine");
const waiting = fault(() => standOnDevelop(alone.records));
ok("[MKT.SCRIPTS.829] red: an open with uncommitted files on another branch changes nothing and names develop", isBranchFault(waiting) && waiting.message.includes("changed nothing") && waiting.message.includes("develop") && on(alone.root) === SECOND, waiting?.message);
rmSync(join(alone.root, "note.txt"));
standOnDevelop(alone.records);
write(alone, 3, "next", "OPEN");
ok("[MKT.SCRIPTS.829] green: the next workstream's branch starts from develop, without the open second one", on(alone.root) === "feat/003-next" && git(alone.root, "merge-base", "develop", "feat/003-next") === git(alone.root, "rev-parse", "develop") && !existsSync(join(alone.records, "workstreams-workstream/2.json")));

console.log("\n=== a conflict");
const clash = fresh("clash");
write(clash, 1, "organization", "OPEN");
git(clash.root, "checkout", "-q", "develop"); writeFileSync(join(clash.root, "README.md"), "one\n"); git(clash.root, "add", "README.md"); git(clash.root, "commit", "-qm", "here");
const before = git(clash.root, "rev-parse", "develop");
git(clash.root, "checkout", "-q", FIRST); writeFileSync(join(clash.root, "README.md"), "two\n"); git(clash.root, "add", "README.md"); git(clash.root, "commit", "-qm", "there");
write(clash, 1, "organization", "CLOSED");
const undone = landClosed(clash.records, "ana", "1");
ok("[MKT.SCRIPTS.829] red: a conflict undoes only its own merge, names the file, and the workstream stays closed on its branch",
  undone.includes("not merged") && undone.includes("README.md") && !undone.includes("\n") && on(clash.root) === FIRST && statusOf(clash.records, 1) === "CLOSED" && git(clash.root, "rev-parse", "develop") === before && git(clash.root, "status", "--porcelain") === "", undone);

console.log("\n=== a close with a remote, and in a set");
const shared = fresh("shared");
const origin = join(dirname(shared.root), "origin.git");
execFileSync("git", ["init", "-q", "--bare", origin]);
git(shared.root, "remote", "add", "origin", origin); git(shared.root, "push", "-q", "-u", "origin", "develop");
write(shared, 1, "organization", "CLOSED");
const start = git(shared.root, "rev-parse", "develop");
const next = landClosed(shared.records, "ana", "1");
ok("[MKT.SCRIPTS.829] green: with a remote nothing is merged, and the next step names the pull request", next.startsWith("next") && next.includes("spnutils repo pr open") && next.includes(FIRST) && on(shared.root) === FIRST && git(shared.root, "rev-parse", "develop") === start && git(shared.root, "rev-parse", "origin/develop") === start, next);
const own = join(dirname(shared.root), ".worktrees", "001-organization", "org-devex");
execFileSync("git", ["clone", "-q", "--branch", FIRST, shared.root, own], { stdio: "ignore" }); git(own, "remote", "remove", "origin"); git(own, "branch", "develop");
const kept = landClosed(join(own, "data/datasets/org-workstreams/records"), "ana", "1");
ok("[MKT.SCRIPTS.829] red: a set's checkout stays on its branch, and the line says where to merge", kept.includes("not merged") && on(own) === FIRST, kept);

console.log("\n=== a fix change");
const fixing = fresh("fixing");
const FIX = "fix/001-organization";
const HOME = FIRST;
const fixed = (status) => put(fixing.root, "workstreams-change/9.json", { id: "9", workstreamId: "1", isFix: true, status });
write(fixing, 1, "organization", "OPEN");
put(fixing.root, "workstreams-page/1.json", { id: "1", workstreamId: "1", title: "a" }); shareRecords(fixing.records, "ana", "page");
fixed("RUNNING"); put(fixing.root, "workstreams-order/1-O1.json", { id: "1-O1", status: "PLANNED" });
shareRecords(fixing.records, "ana", "change fix", "fix");
ok("a fix change's records are on the fix branch", on(fixing.root) === FIX);
put(fixing.root, "workstreams-order/1-O1.json", { id: "1-O1", status: "RUNNING" });
const claimed = shareRecords(fixing.records, "ana", "order claim");
ok("[MKT.SCRIPTS.830] green: the claim of the fix's order is committed on the fix branch", claimed.length === 1 && claimed[0].branch === FIX && !/not committed/.test(claimed[0].note ?? "") && git(fixing.root, "status", "--porcelain") === "", JSON.stringify(claimed));
standOnBranch(fixing.records, "ana", words("page write 1 --file x"));
put(fixing.root, "workstreams-page/1.json", { id: "1", workstreamId: "1", title: "b" }); shareRecords(fixing.records, "ana", "page");
ok("[MKT.SCRIPTS.830] green: a page written while the fix is under way goes there too, so nothing is split", on(fixing.root) === FIX && git(fixing.root, "status", "--porcelain") === "" && git(fixing.root, "merge-base", HOME, FIX) === git(fixing.root, "rev-parse", HOME));
git(fixing.root, "checkout", "-q", HOME);
ok("[MKT.SCRIPTS.830] green: a listing from the workstream's own branch shows the fix", existsSync(join(everyWorkstream(fixing.records, "ana"), "workstreams-change/9.json")));
standOnBranch(fixing.records, "ana", words("todo 1"));
ok("[MKT.SCRIPTS.830] green: a command from the workstream's own branch moves to the fix branch", on(fixing.root) === FIX);
fixed("SHIPPED"); shareRecords(fixing.records, "ana", "release ship");
ok("the ship itself is written on the fix branch", on(fixing.root) === FIX && git(fixing.root, "status", "--porcelain") === "");
standOnBranch(fixing.records, "ana", words("page write 1 --file x"));
ok("[MKT.SCRIPTS.830] green: once the fix has shipped, the workstream's own branch moves up to it and is the one again", on(fixing.root) === HOME && git(fixing.root, "rev-parse", HOME) === git(fixing.root, "rev-parse", FIX));
put(fixing.root, "workstreams-page/1.json", { id: "1", workstreamId: "1", title: "c" }); shareRecords(fixing.records, "ana", "page");
ok("and the next write is there", on(fixing.root) === HOME && git(fixing.root, "log", "-1", "--format=%s", HOME).includes("page"));
put(fixing.root, "workstreams-change/10.json", { id: "10", workstreamId: "1", isFix: true, status: "RUNNING" });
const again = shareRecords(fixing.records, "ana", "change fix", "fix");
ok("[MKT.SCRIPTS.830] green: a second fix takes the old fix branch forward, with what was written since", on(fixing.root) === FIX && !/not committed/.test(again[0].note ?? "") && git(fixing.root, "merge-base", HOME, FIX) === git(fixing.root, "rev-parse", HOME), JSON.stringify(again));

console.error = print;
console.log(failed ? `\n${failed} FAILED` : `\nall ${total} passed`);
process.exit(failed ? 1 : 0);
