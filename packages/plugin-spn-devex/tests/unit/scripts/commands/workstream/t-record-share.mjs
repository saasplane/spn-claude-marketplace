// How a workstream's records are shared: the branch names (all lowercase, no `ws/*`), a commit and push by each command, a second claimant's branch and `status` fetching.
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { SHARED, branchFor, workstreamOfRecord, shareRecords, fetchRecords } from "../../../../../src/scripts/lib/record-share.ts";

let failed = 0;
let total = 0;
const ok = (label, condition, detail = "") => { total += 1; if (condition) console.log(`  PASS  ${label}`); else { failed += 1; console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`); } };
const git = (cwd, ...args) => execFileSync("git", ["-C", cwd, ...args], { encoding: "utf8" }).trim();

console.log("\n=== the branch names");
ok("[MKT.SCRIPTS.774] green: the owner's records go on feat/<nnn>-<subject>, padded and lowercase", branchFor("43-Search-Module", "ana", "ana") === "feat/043-search-module");
ok("[MKT.SCRIPTS.774] green: a second claimant works on feat/<nnn>-<subject>-<login>", branchFor("43-search", "Bo", "ana") === "feat/043-search-bo");
ok("[MKT.SCRIPTS.774] green: a fix runs on fix/<nnn>-<subject>, never a second-claimant name", branchFor("43-search", "bo", "ana", "fix") === "fix/043-search");
ok("[MKT.SCRIPTS.774] green: a digit id takes its branch from its number and its record's subject", branchFor("43", "ana", "ana", "feat", "search") === "feat/043-search" && branchFor("43", "ana", "ana") === null);
ok("[MKT.SCRIPTS.774] red: an id that is not <number>-<subject> has no branch, and none is ws/*", branchFor("search", "ana", "ana") === null);

console.log("\n=== a record belongs to a workstream");
ok("[MKT.SCRIPTS.774] green: a workstream record, an order and a decision name their workstream", workstreamOfRecord("/r/records/workstreams-workstream/43.json") === "43" && workstreamOfRecord("/r/records/workstreams-order/43-O2.json") === "43"
  && workstreamOfRecord("/r/records/workstreams-overview/43.json") === "43" && workstreamOfRecord("/r/records/workstreams-decision/1.json", () => ({ workstreamId: "43" })) === "43");
const chain = (path) => path.endsWith("workstreams-deliverable/3.json") ? { pageId: "2" } : path.endsWith("workstreams-page/2.json") ? { workstreamId: "43" } : path.endsWith("workstreams-sample/1.json") ? { deliverableId: "3" } : null;
ok("[MKT.SCRIPTS.774] green: a deliverable and a sample name their workstream through their page, a fact and a correction by their part, and a part list is shared",
  workstreamOfRecord("/r/records/workstreams-deliverable/3.json", chain) === "43" && workstreamOfRecord("/r/records/workstreams-sample/1/body.md", chain) === "43"
  && workstreamOfRecord("/r/records/workstreams-fact/43.jsonl") === "43" && workstreamOfRecord("/r/records/workstreams-correction/43.jsonl") === "43" && workstreamOfRecord("/r/records/workstreams-fact/files.jsonl") === SHARED);
ok("[MKT.SCRIPTS.774] red: a file outside the dataset belongs to none", workstreamOfRecord("/r/other/x.json") === null);

console.log("\n=== commit and push, two clones");
const base = mkdtempSync(join(tmpdir(), "share-"));
const remote = join(base, "remote.git");
execFileSync("git", ["init", "--bare", "-q", remote]);
const clone = (name) => { const dir = join(base, name); execFileSync("git", ["clone", "-q", remote, dir], { stdio: "ignore" }); git(dir, "config", "user.email", `${name}@example.com`); git(dir, "config", "user.name", name); return dir; };
const ana = clone("ana");
mkdirSync(join(ana, "data/records/workstreams-workstream"), { recursive: true });
writeFileSync(join(ana, "README.md"), "x\n");
git(ana, "add", "."); git(ana, "commit", "-qm", "init"); git(ana, "push", "-q", "origin", "HEAD:develop");
const records = join(ana, "data/records");
writeFileSync(join(records, "workstreams-workstream/43.json"), JSON.stringify({ id: "43", subject: "search", owner: "ana" }));
let shared = shareRecords(records, "ana", "workstream open");
ok("[MKT.SCRIPTS.774] green: the owner's write is committed and pushed on feat/043-search", shared.length === 1 && shared[0].branch === "feat/043-search" && shared[0].pushed, JSON.stringify(shared));
ok("[MKT.SCRIPTS.774] green: the branch is on the remote", git(remote, "branch", "--list", "feat/043-search").includes("feat/043-search"));
writeFileSync(join(records, "workstreams-workstream/43.json"), JSON.stringify({ id: "43", subject: "search", owner: "ana", summary: "s" }));
writeFileSync(join(ana, "scratch.txt"), "mine");
shared = shareRecords(records, "ana", "workstream value set");
ok("[MKT.SCRIPTS.774] green: only the records go in the commit, not a neighbouring file", shared[0]?.pushed && git(ana, "status", "--porcelain").includes("scratch.txt") && !git(ana, "show", "--stat", "--format=", "HEAD").includes("scratch"));
ok("[MKT.SCRIPTS.774] green: nothing changed is no commit", shareRecords(records, "ana", "x").length === 0);

const bo = clone("bo");
git(bo, "checkout", "-q", "feat/043-search");
ok("[MKT.SCRIPTS.774] green: a second clone reads what the first pushed", readFileSync(join(bo, "data/records/workstreams-workstream/43.json"), "utf8").includes("summary"));
mkdirSync(join(bo, "data/records/workstreams-decision"), { recursive: true });
writeFileSync(join(bo, "data/records/workstreams-decision/1.json"), JSON.stringify({ id: "1", workstreamId: "43" }));
shared = shareRecords(join(bo, "data/records"), "bo", "workstream decision add");
ok("[MKT.SCRIPTS.774] green: the second claimant commits on feat/043-search-bo and pushes it", shared[0]?.branch === "feat/043-search-bo" && shared[0].pushed, JSON.stringify(shared));

const set = join(base, ".worktrees", "042-restructure", "devex");
execFileSync("git", ["clone", "-q", "--branch", "feat/043-search", remote, set], { stdio: "ignore" });
git(set, "config", "user.email", "ana@example.com"); git(set, "config", "user.name", "ana"); git(set, "checkout", "-q", "-b", "feat/042-restructure");
for (const [id, subject] of [["55", "one"], ["56", "two"]]) writeFileSync(join(set, "data/records/workstreams-workstream", `${id}.json`), JSON.stringify({ id, subject, owner: "ana" }));
shared = shareRecords(join(set, "data/records"), "ana", "workstream open");
ok("[MKT.SCRIPTS.774] green: a checkout of a worktree set stays on its branch, whichever workstreams its records name", shared.length === 2 && shared.every((one) => one.branch === "feat/042-restructure" && one.pushed)
  && git(set, "rev-parse", "--abbrev-ref", "HEAD") === "feat/042-restructure" && git(set, "status", "--porcelain") === "", JSON.stringify(shared));

console.log("\n=== status fetches");
git(ana, "checkout", "-q", "feat/043-search");
git(ana, "branch", "-q", "--set-upstream-to=origin/feat/043-search");
ok("[MKT.SCRIPTS.774] green: a fetch with nothing new says nothing", fetchRecords(records) === null);
ok("[MKT.SCRIPTS.774] red: a checkout with no origin fetches nothing and says nothing", fetchRecords(join(mkdtempSync(join(tmpdir(), "nogit-")), "r")) === null);

console.log(failed ? `\n${failed} FAILED` : `\nall ${total} passed`);
process.exit(failed ? 1 : 0);
