// The workstream commands against the real `spnutils data record`, on a dataset made new in a scratch checkout: a workstream from open to shipped, its records checked by
// Support's own contracts. The other suites run a stand-in that checks no contract, so what only the contract refuses is proved here. Skipped where `spnutils` is not installed.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { workspace } from "../../../../helpers/fixture.mjs";
import { cli, writeCatalogue } from "../../../../helpers/workstream-fixture.mjs";

let failed = 0;
let total = 0;
const ok = (label, condition, detail = "") => { total += 1; if (condition) console.log(`  PASS  ${label}`); else { failed += 1; console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`); } };

const PATH = process.env.PATH ?? "";
try { execFileSync("spnutils", ["data", "record", "append", "--help"], { stdio: "ignore" }); }
catch { console.log("  SKIP 1 no `spnutils` with `data record append` on the path\nall 0 passed"); process.exit(0); }

const root = workspace("records-dataset", { "devex/spn.devex.repo.json": JSON.stringify({ mtype: "DEVEX", name: "Scratch devex" }) });
writeCatalogue(root, [{ code: "SRC.LATENCY" }]);
const devex = join(root, "devex");
const git = (cwd, ...args) => execFileSync("git", ["-C", cwd, "-c", "user.email=ana@example.com", "-c", "user.name=ana", ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
mkdirSync(join(devex, "data", "datasets"), { recursive: true });
git(devex, "init", "-q", "-b", "develop");
execFileSync("spnutils", ["data", "dataset", "add", "spn-workstreams", "--known", "workstreams", "--name", "Workstreams", "--description", "Scratch workstreams."], { cwd: devex, stdio: "ignore" });
git(devex, "add", "."); git(devex, "commit", "-q", "-m", "the dataset");
const origin = join(root, "origin.git");
execFileSync("git", ["init", "-q", "--bare", origin]);
git(devex, "remote", "add", "origin", origin); git(devex, "push", "-q", "origin", "develop");
const records = join(devex, "data", "datasets", "spn-workstreams", "records");
mkdirSync(join(records, "workstreams-workstream"), { recursive: true });

const as = (login) => { const file = join(root, `gitconfig-${login}`); writeFileSync(file, `[user]\n\temail = ${login}@example.com\n\tname = ${login}\n`); return (...args) => cli(root, ["workstream", ...args], { GIT_CONFIG_GLOBAL: file, PATH }); };
const ana = as("ana");
as("bo");
const rec = (folder, id) => JSON.parse(readFileSync(join(records, folder, `${id}.json`), "utf8"));
const file = (name, text) => { const at = join(root, name); writeFileSync(at, text); return at; };
const idOf = (out, what) => new RegExp(`${what} (\\d+)`).exec(out)?.[1];
const good = (label, result, more = () => true) => ok(label, result.code === 0 && more(), result.out);

console.log("\n=== a workstream, its pages and its decisions");
const six = file("six.json", JSON.stringify({ subject: "search", goal: "Find a record fast", whyNow: "People scroll", reaches: "every list", seeFirst: "one search box", limits: "no new vendor" }));
good("[MKT.SCRIPTS.760] green: a workstream opens as a record the contract takes", ana("open", "--file", six, "--note", "open search", "--no-kpi", "a sample", "--description", "One search box.", "--keywords", "search,index"));
const ws = "1";
ok("[MKT.SCRIPTS.760] green: its description and keywords are written with it", rec("workstreams-workstream", ws).description === "One search box." && rec("workstreams-workstream", ws).keywords.length === 2);
good("[MKT.SCRIPTS.760] green: it pauses and opens again by its owner's words", ana("state", "set", ws, "PAUSED", "--words", "wait for the review"), () => rec("workstreams-workstream", ws).status === "PAUSED");
ana("state", "set", ws, "OPEN", "--words", "go on");
const page = idOf(ana("page", "add", ws, "--domain", "APPS", "--title", "Module").out, "page");
good("[MKT.SCRIPTS.760] green: a domain holds more than one page", ana("page", "add", ws, "--domain", "APPS", "--title", "Client"));
const made = ana("deliverable", "add", page, "--kind", "MODULE", "--title", "Search module", "--new");
const deliverable = idOf(made.out, "deliverable");
const branch = "feat/001-search";
ok("[MKT.SCRIPTS.774] green: a deliverable is committed on its workstream's branch and pushed", made.code === 0 && git(devex, "ls-tree", "-r", "--name-only", `origin/${branch}`).includes(`workstreams-deliverable/${deliverable}.json`), made.out);
const told = ana("decision", "add", ws, "--kind", "QUESTION", "--answered", "--words", "one index for each record type");
const decision = /Q(\d+)/.exec(told.out)?.[1];
good("[MKT.SCRIPTS.761] green: a told decision is a record", told);
ok("[MKT.SCRIPTS.761] red: a decision on a workstream the dataset lacks is refused", ana("decision", "add", "99", "--kind", "QUESTION", "--answered", "--words", "nowhere at all").code !== 0
  && ana("decision", "raise", "99", "--kind", "QUESTION", "--title", "t", "--words", "w").code !== 0);

console.log("\n=== a planned change, its order and its steps");
const asked = ana("change", "add", ws, "--reach", "PRODUCT", "--words", "add the search module", "--impact", "BREAKING", "--deliverable", deliverable);
const change = idOf(asked.out, "change");
good("[MKT.SCRIPTS.762] green: an ask is a change before its decisions are answered", asked, () => rec("workstreams-change", change).status === "ASKED");
good("[MKT.SCRIPTS.762] green: it is planned on the answered decision", ana("change", "state", "set", change, "PLANNED", "--decision", decision), () => rec("workstreams-change", change).status === "PLANNED");
const added = ana("order", "add", change, "--repo", "spn-x", "--summary", "The module and its index.");
const order = `${ws}-O1`;
good("[MKT.SCRIPTS.757] green: an order opens for a change that is no fix", added, () => rec("workstreams-order", order).changeId === change && rec("workstreams-order", order).summary === "The module and its index.");
good("[RULE.DEVEX.WORKSPACE.811] green: the approved line is its step", ana("order", "step", "add", order, "--words", "one index for each record type", "--decision", decision));
good("[MKT.SCRIPTS.756] green: go starts before any release is approved", ana("go", "start", ws));
good("[RULE.DEVEX.FUNCTION.149] green: the thinking is checked before anyone holds the order", ana("order", "step", "done", order, "1", "--proof", "read the ask against the six questions", "--found", "nothing to change"));
good("[MKT.SCRIPTS.756] green: the order is claimed", ana("order", "claim", order), () => rec("workstreams-change", change).status === "RUNNING");
good("[MKT.SCRIPTS.764] green: its brief is a text of the record", ana("order", "brief", order, "--model", "sonnet", "--limits", "spn-x only"), () => /one index for each record type/.test(readFileSync(join(records, "workstreams-order", order, "brief.md"), "utf8")));
good("[RULE.DEVEX.WORKSPACE.262] green: `report write` takes the id an order of the dataset has", ana("report", "write", order, file("report.md", `---\npart: "${order}"\noutcome: "landed"\nproof: "unit green"\n---\n`)), () => rec("workstreams-order", order).report === "file:report.md");
good("[MKT.SCRIPTS.755] green: a patch entry is one the contract takes", ana("order", "entry", "add", order, "--kind", "GENERATE", "--command", "build", "--form-reason", "generated"));
for (const n of ["2", "3"]) good(`[MKT.SCRIPTS.757] green: step ${n} is done`, ana("order", "step", "done", order, n, "--proof", "ran it, exit 0", "--found", "nothing wrong"));

console.log("\n=== a review by someone who did not do the work");
// The merge commit stands in the workstream's worktree set, `.worktrees/001-search/`, and in no other checkout.
const set = join(root, ".worktrees", "001-search", "spn-x");
mkdirSync(set, { recursive: true });
git(set, "init", "-q", "-b", "develop"); git(set, "commit", "-q", "--allow-empty", "-m", "base");
const base = git(set, "rev-parse", "HEAD");
git(set, "checkout", "-q", "-b", branch); writeFileSync(join(set, "notes.txt"), "index\n"); git(set, "add", "."); git(set, "commit", "-q", "-m", `index\n\nChange: ${change}\nOrder: ${order}`);
const commits = ["--branch", branch, "--base", base, "--head", git(set, "rev-parse", "HEAD")];
const own = ana("order", "step", "done", order, "4", "--proof", "read it whole", "--found", "nothing wrong", "--lens", "architect", "--result", "nothing found");
ok("[RULE.DEVEX.WORKSPACE.812] red: the order's holder does not review it", own.code !== 0 && /did not do the work/.test(own.out), own.out);
good("[RULE.DEVEX.WORKSPACE.812] green: another person's review is recorded by their name, its lens as the contract names it", ana("order", "step", "done", order, "4", "--proof", "read it whole", "--found", "nothing wrong", "--by", "bo", "--lens", "server-dev", "--result", "nothing found", ...commits),
  () => rec("workstreams-order", order).steps[3].by === "bo" && rec("workstreams-order", order).steps[3].lens === "SERVER_DEV");
good("[MKT.SCRIPTS.757] green: the reviewed order takes its next write", ana("order", "step", "done", order, "5", "--proof", "ran the specs", "--found", "12 passed"));

console.log("\n=== land, release, ship");
git(set, "checkout", "-q", "develop"); git(set, "merge", "-q", "--no-ff", "-m", `merge\n\nChange: ${change}\nOrder: ${order}`, branch);
const merge = git(set, "rev-parse", "HEAD");
good("[MKT.SCRIPTS.757] green: LAND reads the merge commit from the workstream's own set, and the last step lands the change", ana("order", "step", "done", order, "6", "--proof", "merged the branch", "--found", "trailers both there", "--merge", merge, "--commit", `spn-x=${merge}`),
  () => rec("workstreams-order", order).status === "LANDED" && rec("workstreams-change", change).status === "LANDED");
good("[MKT.SCRIPTS.779] green: a fact is pinned to the set's commit", ana("fact", "add", ws, "--source", "spn-x/src/a.ts:1", "--fact", "the module has no index", "--deliverable", deliverable),
  () => { const line = JSON.parse(readFileSync(join(records, "workstreams-fact", `${ws}.jsonl`), "utf8").trim()); return merge.startsWith(line.commit) && line.id === "1"; });
good("[MKT.SCRIPTS.779] green: a second fact takes the next id", ana("fact", "add", ws, "--source", "spn-x/src/b.ts", "--fact", "it has one now"), () => readFileSync(join(records, "workstreams-fact", `${ws}.jsonl`), "utf8").trim().split("\n").length === 2);
good("[MKT.SCRIPTS.779] green: a correction is a line of the log", ana("correction", "add", ws, "--said", "keep it plain", "--answered-by", "book", "--ref", "a.md:1", "--work", "doc-page"), () => existsSync(join(records, "workstreams-correction", `${ws}.jsonl`)));
ok("[MKT.SCRIPTS.774] green: the facts, the corrections and the part lists are on the branch too", ["workstreams-fact/1.jsonl", "workstreams-fact/files.jsonl", "workstreams-correction/1.jsonl"].every((one) => git(devex, "ls-tree", "-r", "--name-only", `origin/${branch}`).includes(one))
  && git(devex, "status", "--porcelain") === "", git(devex, "status", "--porcelain"));
const planned = ana("release", "plan", ws, "--change", change);
const release = idOf(planned.out, "release");
good("[MKT.SCRIPTS.763] green: a release is planned", planned);
const bare = ana("release", "approve", release, "--proof", `${change}=12/12`);
ok("[MKT.SCRIPTS.763] red: a breaking release with no note is not approved", bare.code !== 0 && /has no note/.test(bare.out), bare.out);
good("[MKT.SCRIPTS.763] green: its note is written", ana("release", "write", release, "--note", file("note.md", "Move `find` to `search`.\n")), () => rec("workstreams-release", release).note === "file:note.md");
good("[MKT.SCRIPTS.763] green: the owner approves it on the change's proof", ana("release", "approve", release, "--proof", `${change}=12/12`), () => rec("workstreams-release", release).status === "APPROVED" && rec("workstreams-change", change).proof.passed === 12);
// `ship` runs `spnutils apps …` in the repository: those words are only recorded here, and every record write still reaches the real command.
const real = execFileSync("sh", ["-c", "command -v spnutils"], { encoding: "utf8" }).trim();
const bin = join(root, "bin"); mkdirSync(bin, { recursive: true }); mkdirSync(join(root, "spn-x"), { recursive: true });
writeFileSync(join(bin, "spnutils"), `#!/bin/sh\nif [ "$1" = data ]; then exec "${real}" "$@"; fi\necho "$*" >> "${join(root, "ran.log")}"\n`, { mode: 0o755 });
const shipped = cli(root, ["workstream", "release", "ship", release, "--version", "spn-x=1.0.0"], { GIT_CONFIG_GLOBAL: join(root, "gitconfig-ana"), PATH: `${bin}:${PATH}` });
good("[MKT.SCRIPTS.763] green: it ships, and its change with it", shipped, () => rec("workstreams-release", release).status === "SHIPPED" && rec("workstreams-change", change).status === "SHIPPED");
good("[MKT.SCRIPTS.760] green: a sample stands under its deliverable", ana("sample", "add", deliverable, "--group", "screens", "--title", "Results", "--site-type", "SURFACE", "--page-type", "SCREEN", "--decision", decision, "--file", file("s.md", "The page.\n")));

// One measured turn of an earlier day, tagged with the window's workstream folder, as the hooks write it.
mkdirSync(join(root, ".spndevex", "workstreams", "open", "001-search"), { recursive: true });
mkdirSync(join(root, ".spndevex", ".debug", "telemetry"), { recursive: true });
writeFileSync(join(root, ".spndevex", ".debug", "telemetry", "usage.jsonl"), `${JSON.stringify({ v: 1, mtype: "TURN", id: "t1", at: "2026-12-20T10:00:00Z", session: "s1", workstream: "001-search", deliverable: order, stage: "BUILD", model: "claude-sonnet-5-6", ms: 60000, tokens: { in: 100, cacheRead: 10, cacheWrite: 5, out: 50 } })}\n`);
good("[MKT.SCRIPTS.758] green: the day's usage is a line of the record's own workstream", ana("order", "usage"), () => JSON.parse(readFileSync(join(records, "workstreams-usage", "ana.jsonl"), "utf8").trim().split("\n")[0]).workstreamId === ws);

console.log("\n=== an idea is asked once, and a review workstream holds a review only");
const idea = ana("decision", "raise", ws, "--kind", "SUGGESTION", "--title", "Search by voice", "--words", "search by voice too");
const ideaId = /S(\d+)/.exec(idea.out)?.[1];
ana("decision", "drop", ideaId, "--words", "no");
const again = ana("decision", "raise", ws, "--kind", "SUGGESTION", "--title", "search by voice", "--words", "a voice box");
ok("[RULE.DEVEX.WORKSPACE.824] red: an idea of the agent's that was dropped is not raised again", idea.code === 0 && again.code !== 0 && /asked once/.test(again.out), again.out);
const reviewing = file("review.json", JSON.stringify({ subject: "apps-review", goal: "Read the apps", whyNow: "Before a partner does", reaches: "every app", seeFirst: "the list of faults", limits: "no features" }));
good("[RULE.DEVEX.WORKSPACE.825] green: a review workstream opens", ana("open", "--file", reviewing, "--note", "review the apps", "--no-kpi", "a review", "--description", "The apps read.", "--keywords", "review"));
const two = "2";
const screen = idOf(ana("page", "add", two, "--domain", "APPS", "--title", "Module").out, "page");
const feature = ana("deliverable", "add", screen, "--kind", "MODULE", "--title", "A new filter", "--new");
ok("[RULE.DEVEX.WORKSPACE.825] red: it takes no new deliverable", feature.code !== 0 && /review only/.test(feature.out), feature.out);
const unfounded = ana("change", "add", two, "--reach", "PRODUCT", "--words", "add a filter", "--impact", "ADDITIVE");
ok("[RULE.DEVEX.WORKSPACE.825] red: an ask that names no review finding is refused", unfounded.code !== 0 && /review finding/.test(unfounded.out), unfounded.out);
const finding = /Q(\d+)/.exec(ana("decision", "add", two, "--kind", "QUESTION", "--answered", "--words", "the list loses its page on back").out)?.[1];
good("[RULE.DEVEX.WORKSPACE.825] green: an ask that names its finding is written", ana("change", "add", two, "--reach", "PRODUCT", "--words", "keep the page on back", "--impact", "ADDITIVE", "--decision", finding));

console.log("\n=== the close, and the whole dataset");
// The second workstream left the checkout on its own branch; this command moves it back to the first one's.
const late = ana("change", "open", ws, "--reach", "PRODUCT", "--words", "rank by date", "--impact", "ADDITIVE", "--decision", decision);
// The other person closes from the same checkout, so nothing of theirs is shared: their branch is their own.
const foreign = cli(root, ["workstream", "close", ws], { GIT_CONFIG_GLOBAL: join(root, "gitconfig-bo"), PATH, SPN_DEVEX_NO_SHARE: "1" });
ok("[MKT.SCRIPTS.772] red: only the owner closes", foreign.code !== 0 && /owner/.test(foreign.out), foreign.out);
const early = ana("close", ws);
ok("[MKT.SCRIPTS.772] red: a planned change, and the worktree set still standing, hold the close", late.code === 0 && early.code !== 0 && /still PLANNED/.test(early.out) && /001-search/.test(early.out), early.out);
let read = "", code = 0;
try { read = execFileSync("spnutils", ["data", "validate", "spn-workstreams"], { cwd: devex, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }); } catch (thrown) { code = thrown.status ?? 1; read = `${thrown.stdout ?? ""}${thrown.stderr ?? ""}`; }
ok("[MKT.SCRIPTS.760] green: the dataset the commands wrote validates against the contracts", code === 0, read.slice(0, 2000));

console.log(failed ? `\n${failed} failed` : `\nall ${total} passed`);
process.exit(failed ? 1 : 0);
