// `lib/review-gates.ts` and the window ledger — gate 0 (the marks on a proposal, a form check) and gate 2 (a claim of done or ready
// while the patch ledger holds commits no review followed). Each case is one a check could get wrong.
import { join } from "node:path";
import { LIB } from "../../../helpers/harness.mjs";

const { checkAuditLine, checkSymbolsAfterBuild, checkShownStep, checkServeClaims, reviewOwed, checkActClaims, actsClaimed, proposalMarkStats, checkLiveNow, checkSurfaceReviewed, checkTemplateReviewed, checkShownFile, checkFileChangeTable, checkProposalMarks, checkChangeReviewed, pastFloor, claimsDone, proposes, gatesOn, proofsMissing, patchCommits } = await import(join(LIB, "review-gates.ts"));

let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`);
};

console.log("=== gate 0: the marks on a proposal");
ok("[RULE.DEVEX.AGENT.202] a proposal with no marks is sent back", checkProposalMarks("I propose a new table.\n| Part | Why |\n| a | b |", false).length === 1);
ok("a proposal whose parts are marked and sourced passes", checkProposalMarks("I propose this.\n| Today | The hook reads pages | checks/page-template.ts:5 |\n| New | A card, which adds the first-write rule | extends checks/page-template.ts:5 |", false).length === 0);
ok("a Today line with no source is sent back", checkProposalMarks("I propose this.\n| Today | The hook reads pages | nowhere |\n| New | A card | why |", false)[0]?.message.includes("no source"));
ok("a status reply that says `recommended` or `the proposal` is left alone", checkProposalMarks("The recommended build ran; the proposal page is in the notes.", false).length === 0);
ok("lettered options alone are a card, and a card carries no marks", !proposes("A or B?", true) && checkProposalMarks("A or B?", true).length === 0);
ok("a reply that carries a card is not asked for marks even when it says I recommend", checkProposalMarks("Q14 Title\nI recommend A.\n**Options**\nA. x\nB. y", false).length === 0);

console.log("=== gate 2 and the proof, read from the ledger");
const c = (at, ...paths) => ({ at, paths, project: "p" });
const BIG = { commits: [c(10, "a.ts", "b.ts"), c(11, "c.ts", "d.ts")] };
const passed = (at, kind = "vitest", project = "p") => ({ at, kind, project, ok: true });
const word = (ledger) => checkChangeReviewed("All done.", ledger, true);
ok("[RULE.DEVEX.AGENT.206] a patch past the file floor is checked at a claim of done", word(BIG).length === 1);
ok("a claim of ready is sent back for a big patch", checkChangeReviewed("The PR is ready for review.", BIG, true).length === 1);
ok("a small code patch is checked only at a claim of ready", word({ commits: [c(10, "src/a.ts")] }).length === 0 && checkChangeReviewed("The PR is ready for review.", { commits: [c(10, "src/a.ts")] }, true).length === 1);
ok("a review started after the last commit, and a passing proof, clear the claim", word({ ...BIG, reviewAt: 12, proofs: [passed(13)] }).length === 0);
ok("a commit made after the review is a new patch that owes one", word({ commits: [c(10, "a.ts", "b.ts", "c.ts", "d.ts"), c(20, "e.ts", "f.ts", "g.ts", "h.ts")], reviewAt: 12, proofs: [passed(21)] }).length === 1);
ok("a reviewed patch whose code has no passing proof is still sent back", word({ commits: [c(10, "a.ts", "b.ts", "c.ts", "d.ts")], reviewAt: 12 }).length === 1);
ok("the claim with no proof is told what proof is owed", checkChangeReviewed("All done.", { commits: [c(10, "a.ts", "b.ts", "c.ts", "d.ts")], reviewAt: 20 }, true)[0].message.includes("a type check or a test run in p"));
ok("a proof run before the last commit does not answer it", proofsMissing({ commits: [c(10, "a.ts")], proofs: [passed(5)] }).length === 1);
ok("a failed proof does not answer", proofsMissing({ commits: [c(10, "a.ts")], proofs: [{ ...passed(11), ok: false }] }).length === 1);
ok("a passing proof of the project answers", proofsMissing({ commits: [c(10, "a.ts")], proofs: [passed(11)] }).length === 0);
ok("a proof in another project does not answer", proofsMissing({ commits: [c(10, "a.ts")], proofs: [passed(11, "vitest", "other")] }).length === 1);
const estate = (...proofs) => ({ commits: [{ at: 10, paths: ["manifest.json"], project: "spn-infra" }], proofs });
ok("estate work with only a validate run still owes the test run", proofsMissing(estate(passed(11, "infra-validate", "spn-infra"))).length === 1 && proofsMissing(estate(passed(11, "infra-validate", "spn-infra"))).join().includes("infra test"));
ok("estate work with both runs passing owes nothing", proofsMissing(estate(passed(11, "infra-validate", "spn-infra"), passed(12, "infra-test", "spn-infra"))).length === 0);
ok("a read-only answer that claims something is never refused for a missing review", checkChangeReviewed("All done.", { commits: BIG.commits, work: { steps: ["read"], stepAt: { read: 1 } } }, true).length === 0);
ok("a discussion (read and discuss) is never refused for a missing review either", checkChangeReviewed("All done.", { commits: BIG.commits, work: { steps: ["read", "discuss"], stepAt: { read: 1, discuss: 1 } } }, true).length === 0);
ok("a window that began as a question and then wrote is checked from its first write", checkChangeReviewed("All done.", { commits: BIG.commits, work: { steps: ["read", "write", "prove"], stepAt: { read: 1, write: 5, prove: 5 } } }, true).length === 1);
ok("a step gained late is never backdated: a commit before it is not owed", checkChangeReviewed("All done.", { commits: BIG.commits, work: { steps: ["read", "write", "prove"], stepAt: { read: 1, write: 50, prove: 50 } } }, true).length === 0);
ok("a book page owes the book check", proofsMissing({ commits: [c(10, "docs/x/y.md")], proofs: [passed(11)] })[0]?.includes("book check"));
ok("a patch that touches a doc or a contract is past the floor", pastFloor([c(1, "docs/x/y.md")]) && pastFloor([c(1, "pkg/src/contract/states/a.ts")]));
ok("a patch of more than a hundred changed lines is past the floor, one of fewer is not", pastFloor([{ at: 1, paths: ["a.ts"], lines: 101 }]) && !pastFloor([{ at: 1, paths: ["a.ts"], lines: 100 }]));
ok("a commit that names no path counts as past the floor", pastFloor([c(1)]));
ok("an empty ledger owes nothing", checkChangeReviewed("The PR is ready for review.", { commits: [] }, true).length === 0);
ok("a reply that claims nothing passes", checkChangeReviewed("Working on the next row.", BIG, true).length === 0);
ok("`rows ready to run` is not a claim", !claimsDone("Three rows ready to run next."));
ok("the check is silent where the gates are off", checkChangeReviewed("All done.", BIG, false).length === 0);
ok("a window off the builders' workspace has the refusal off", gatesOn("/no/such/workspace", {}) === false);
ok("SPN_REVIEW_GATES=on turns it on, and off turns it off", gatesOn("/no/such/workspace", { SPN_REVIEW_GATES: "on" }) && !gatesOn("/no/such/workspace", { SPN_REVIEW_GATES: "off" }));
ok("a Decided line with no anchor is sent back", checkProposalMarks("I propose this.\n| Decided | Notes only | nothing |\n", false).length === 1);
ok("a Decided line that quotes the developer passes", checkProposalMarks("I propose this.\n| Decided | Notes only | \"never a refusal\" |\n", false).length === 0);

console.log("=== the ledger the hooks keep");
const { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } = await import("node:fs");
const { tmpdir } = await import("node:os");
const W = await import(join(LIB, "window.ts"));
const BASE = realpathSync(mkdtempSync(join(tmpdir(), "spn-devex-ledger-")));
process.on("exit", () => rmSync(BASE, { recursive: true, force: true }));
mkdirSync(join(BASE, ".spndevex", ".debug", "sessions", "s1"), { recursive: true });
writeFileSync(join(BASE, ".spndevex", ".debug", "sessions", "s1", "window.json"), JSON.stringify({ workstreams: {}, wrote: {}, told: {}, repos: {}, goes: {} }));
ok("the paths a commit names after `--` are read", W.commitPaths("git -C r commit -m 'x y' -- a.ts docs/b.md").join() === "a.ts,docs/b.md");
ok("a commit naming no path reads as none", W.commitPaths("git commit -m x").length === 0);
W.noteCommit(BASE, "s1", "git commit -m x -- a.ts", "1a2b3c4", BASE);
W.noteCommit(BASE, "s1", "git commit -m y -- b.ts", "5d6e7f8", BASE);
ok("[RULE.DEVEX.AGENT.205] two commits are on the ledger, each with its sha", W.patchOf(BASE, "s1").commits.length === 2 && W.patchOf(BASE, "s1").commits[0].sha === "1a2b3c4");
await new Promise((done) => setTimeout(done, 5));
W.noteReview(BASE, "s1");
ok("a review launch covers them and counts itself", patchCommits(W.patchOf(BASE, "s1")).length === 0 && W.patchOf(BASE, "s1").reviews === 1);
W.noteRead(BASE, "s1", "/r/a.md"); W.noteProof(BASE, "s1", "vitest", "p", true);
ok("reads and proofs are kept on the ledger beside the commits", W.patchOf(BASE, "s1").read.includes("/r/a.md") && W.patchOf(BASE, "s1").proofs[0].ok === true && W.patchOf(BASE, "s1").commits.length === 2);
ok("an infra command is recognised as a proof run", W.proofKind("spnutils infra validate") === "infra-validate" && W.proofKind("spnutils infra test run-1") === "infra-test");
ok("a proof command is told by its kind", W.proofKind("npx vitest run") === "vitest" && W.proofKind("spn-devex docs book check") === "book-check" && W.proofKind("ls") === null);
ok("an order's purpose, anchors and scope are read from its text", (() => { const w = W.workOfOrder("# Order 162: x\n\n| Field | Value |\n| --- | --- |\n| Repositories | `spn-foundation` |\n| Asked by | the developer: \"every touched file updated\" |\n", "/p/o.md"); return w.purpose.startsWith("Order 162") && w.anchors.includes("every touched file updated") && w.scope[0] === "spn-foundation"; })());
W.setWork(BASE, "s1", { purpose: "from an order", anchors: ["/p/o.md"], scope: [], source: "order" });
W.setWork(BASE, "s1", { purpose: "a later request", anchors: [], scope: [], source: "request" });
ok("[RULE.DEVEX.AGENT.213] the last request does not replace the work an order set", W.patchOf(BASE, "s1").work.purpose === "from an order");
const began = performance.now();
for (let i = 0; i < 200; i += 1) checkChangeReviewed("All done.", W.patchOf(BASE, "s1"), true);
const each = (performance.now() - began) / 200;
ok(`the stop check reads the ledger in under 1 ms (measured ${each.toFixed(2)} ms)`, each < 1);

const { linesOf } = await import(join(LIB, "..", "events", "closed.ts"));
ok("a commit's changed lines are read from its numstat", await (async () => {
  const { execFileSync } = await import("node:child_process");
  const repo = join(BASE, "repo");
  mkdirSync(repo, { recursive: true });
  const git = (...args) => execFileSync("git", ["-C", repo, ...args], { encoding: "utf8", env: { ...process.env, GIT_AUTHOR_NAME: "t", GIT_AUTHOR_EMAIL: "t@t", GIT_COMMITTER_NAME: "t", GIT_COMMITTER_EMAIL: "t@t" } });
  git("init", "-q"); writeFileSync(join(repo, "a.txt"), "1\n2\n3\n"); git("add", "a.txt"); git("commit", "-q", "-m", "x");
  return linesOf(repo, git("rev-parse", "HEAD").trim()) === 3;
})());
ok("a sha that is not there leaves the count out", linesOf(join(BASE, "repo"), "deadbeef") === undefined);

console.log("=== a New part names its neighbour, and a shown file cites a real one");
const GOOD = "I propose this.\n| Today | The settings stand | contract/states/site.ts:40 |\n";
ok("[RULE.DEVEX.AGENT.221] a New part with no neighbour and no search is sent back", checkProposalMarks(`${GOOD}| New | A settings shape | it is simpler |\n`, false)[0]?.message.includes("nearest existing"));
ok("a New part that cites the nearest file and lines passes", checkProposalMarks(`${GOOD}| New | One more slot | extends contract/states/site.ts:40-52, adds the guard |\n`, false).length === 0);
ok("a New part that says the search found none passes", checkProposalMarks(`${GOOD}| New | A queue | searched the contract and found none |\n`, false).length === 0);
ok("a rule id alone is not a neighbour", checkProposalMarks(`${GOOD}| New | A card | follows RULE.DEVEX.AGENT.190 |\n`, false).length === 1);
const SETTINGS = '```json\n{ "identity": {}, "look": {}, "serving": {}, "guard": {} }\n```';
ok("a settings-shaped block with no real file cited gets the note", checkShownFile(`The settings would be:\n${SETTINGS}\n`)[0]?.message.includes("rules show --path"));
ok("the same block passes beside the real file it follows", checkShownFile(`Following packages/support-ts/src/contract/states/site/site-settings.ts:12:\n${SETTINGS}\n`).length === 0);
ok("a node manifest, a repository manifest and a contract state are known shapes", checkShownFile('```json\n{ "mtype": "MODULE_SERVER", "name": "Orders" }\n```').length === 1 && checkShownFile('```json\n{ "mtype": "APPS" }\n```').length === 1 && checkShownFile("```ts\nexport interface SPOrderState { id: string }\n```").length === 1);
ok("a block of no known kind says nothing, and a path inside the fence alone is no citation", checkShownFile('```json\n{ "a": 1 }\n```').length === 0 && checkShownFile('```json\n{ "identity": 1, "look": 1, "serving": 1, "note": "packages/x/y.json" }\n```').length === 1);
ok("a reply with no block says nothing", checkShownFile("Plain words about identity and look.").length === 0);

console.log("=== file changes are a tree, never a table");
const TABLE3 = "Files:\n| File | Change |\n| --- | --- |\n| packages/a/src/x.ts | new |\n| packages/a/src/y.ts | changed |\n| docs/z/README.md | removed |\n";
ok("[RULE.DEVEX.AGENT.224] three file paths with new, changed or removed marks in a table are told to be a tree", checkFileChangeTable(TABLE3)[0]?.message.includes("tree of real paths"));
ok("two paths in a table are not told", checkFileChangeTable("| packages/a/x.ts | new |\n| packages/a/y.ts | changed |\n").length === 0);
ok("a table of paths with no change marks (a reading list) is not told", checkFileChangeTable("| packages/a/x.ts | holds the check |\n| packages/a/y.ts | holds the lib |\n| docs/z/README.md | the chapter |\n").length === 0);
ok("a tree of marked paths is not told", checkFileChangeTable("```\n+ packages/a/src/x.ts   the new check\n~ packages/a/src/y.ts   the card\n\u2212 docs/z/README.md   gone\n```\n").length === 0);
ok("a table in a fence is left alone", checkFileChangeTable("```\n" + TABLE3 + "```").length === 0);

console.log("=== the acts: push, pull request, merge, release");
const PUSHED = "To github.com:o/r.git\n   1a2b3c4..5d6e7f8  feat/x -> feat/x\n";
ok("[RULE.DEVEX.AGENT.218] a push is an act only on its success line", W.actOf("git push origin feat/x", PUSHED)?.kind === "push" && W.actOf("git push origin feat/x", PUSHED).ref === "feat/x");
ok("a new branch push is an act, and an up-to-date push is too", W.actOf("git -C r push -u origin b", " * [new branch]      b -> b\n")?.kind === "push" && W.actOf("git push", "Everything up-to-date\n")?.kind === "push");
ok("a rejected push is no act", W.actOf("git push", " ! [rejected]        b -> b (non-fast-forward)\nerror: failed to push some refs\n") === null);
ok("a push command with no success line is no act", W.actOf("git push", "") === null);
ok("a dry run is no act", W.actOf("git push --dry-run", PUSHED) === null);
ok("a pull request is opened when its address is printed", W.actOf("gh pr create --title x", "https://github.com/o/r/pull/440\n")?.ref === "https://github.com/o/r/pull/440" && W.actOf("gh pr create", "") === null);
ok("a merge says it merged", W.actOf("gh pr merge 440 --merge", "✓ Merged pull request o/r#440\n")?.kind === "merge" && W.actOf("gh pr merge 440", "X Pull request is not mergeable\n") === null);
ok("a spnutils pull request is opened when its line names its number, and merged when the merge step's ledger line says so",
  W.actOf("spnutils repo pr open --base develop", "✓ pull request #441 o/r feat/x → develop opened\n")?.ref === "#441"
    && W.actOf("spnutils repo pr open", "✓ pull request #441 o/r feat/x → develop is already open\n")?.kind === "pr-open"
    && W.actOf("spnutils repo pr merge 441", "✓ merged pull request #441 o/r feat/x → develop by rebase 0123456789ab; develop holds exactly the files of the tested commit 0123456789ab\n")?.ref === "#441"
    && W.actOf("spnutils repo promote main", "✓ merged pull request #442 o/r develop → main by merge 0123456789ab; main holds exactly the files of the tested commit 0123456789ab\n")?.kind === "merge"
    && W.actOf("spnutils repo pr merge 441 --dry-run", "✓ merged pull request #441\n") === null && W.actOf("spnutils repo pr merge 441", "error: checks failed\n") === null);
ok("a git merge is an act on its success line, a conflict is none", W.actOf("git merge develop", "Merge made by the 'ort' strategy.\n")?.kind === "merge" && W.actOf("git merge develop", "CONFLICT (content): Merge conflict in a.ts\n") === null);
ok("a release is an act when the command says it published, and a preview is none", W.actOf("spnutils apps release", "published 1.2.0\n")?.kind === "release" && W.actOf("spnutils apps release --dry-run", "published 1.2.0\n") === null && W.actOf("spnutils apps release", "nothing to publish\n") === null);
ok("an ordinary command is no act", W.actOf("ls -la", "x") === null && W.actOf("git status", "On branch x") === null);
W.noteAct(BASE, "s1", "push", "p", "feat/x");
ok("an act is kept on the ledger with its project and reference", W.patchOf(BASE, "s1").acts[0].kind === "push" && W.patchOf(BASE, "s1").acts[0].ref === "feat/x");
const none = { commits: [], acts: [] };
ok("a claim of pushed with no push on the ledger is sent back once, naming the true words", checkActClaims("I pushed the branch.", none, true)[0]?.message.includes("committed, not pushed"));
ok("a claim of merged and released is held to each kind", checkActClaims("The PR was merged and I released it.", { commits: [], acts: [{ kind: "merge" }] }, true).length === 1);
ok("a claim a ledger act backs passes", checkActClaims("I pushed the branch.", { commits: [], acts: [{ kind: "push" }] }, true).length === 0);
ok("a plan, a negation and a condition are not claims", ["Nothing is merged or released.", "I will push it after the review.", "It is not pushed yet.", "Once the PR is merged, release it.", "The PR must be merged first."].every((t) => actsClaimed(t).length === 0));
ok("somebody else's act and a past reading are not claims", actsClaimed("PR 438 merged on 12-25 by the developer.").length === 0 && actsClaimed("Plugins 0.183.0 released earlier.").length === 0);
ok("a read-only ask is never held to the ledger", checkActClaims("I pushed it.", { commits: [], acts: [], work: { steps: ["read"], stepAt: { read: 1 } } }, true).length === 0);
ok("the check is silent where the gates are off", checkActClaims("I pushed it.", none, false).length === 0);
ok("a code block's words are not a claim", actsClaimed("```\nI pushed it\n```").length === 0);

console.log("=== the enough checks: proven properly (Q282 A)");
{
  const four = { commits: [c(10, "a.ts", "b.ts", "c.ts", "d.ts")] };
  const long = { commits: [{ at: 10, paths: ["a.ts"], lines: 140 }] };
  const small = { commits: [c(10, "a.ts")] };
  ok("[MKT.HOOKS.623] [RULE.DEVEX.AGENT.206] a claim of done for a patch past three files is sent back once, naming the change reviewer and the proof", checkChangeReviewed("All done.", four, true).length === 1 && checkChangeReviewed("All done.", four, true)[0].message.includes("change reviewer"));
  ok("[MKT.HOOKS.623] a claim of done for a patch past a hundred changed lines is sent back too", checkChangeReviewed("All done.", long, true).length === 1);
  ok("[MKT.HOOKS.623] a small patch is held only at the claim of ready, and a reviewed patch passes", checkChangeReviewed("All done.", small, true).length === 0 && checkChangeReviewed("All done.", { ...four, reviewAt: 20 }, true).filter((one) => one.message.includes("started no change review")).length === 0);
  ok("[MKT.HOOKS.623] the gate is on in the builders' workspace and opt-in for a partner, and off when turned off", gatesOn("/nowhere", { SPN_REVIEW_GATES: "on" }) === true && gatesOn("/nowhere", { SPN_REVIEW_GATES: "off" }) === false && gatesOn("/nowhere", {}) === false);
}

console.log("=== the ledger's serves and installs, and what a handover lists");
ok("[MKT.HOOKS.613] [RULE.DEVEX.AGENT.218] a serve started is an act, named by its app", W.actOf("spnutils apps dev platform", "listening on http://127.0.0.1:9448\n")?.kind === "serve-start" && W.actOf("spnutils apps dev platform", "listening\n").ref === "platform");
ok("[MKT.HOOKS.613] a serve that printed an error is no act, and a stop is one", W.actOf("spnutils apps dev platform", "Error: EADDRINUSE\n") === null && W.actOf("spnutils apps stop platform", "stopped\n")?.kind === "serve-stop");
ok("[MKT.HOOKS.613] an install is an act on its output", W.actOf("claude plugin install spn-devex", "installed\n")?.kind === "install" && W.actOf("claude plugin install spn-devex", "") === null);
ok("[MKT.HOOKS.613] what runs is each serve started and not stopped since", JSON.stringify(W.runningNow([{ kind: "serve-start", project: "p", ref: "platform" }, { kind: "serve-start", project: "p", ref: "docs" }, { kind: "serve-stop", project: "p", ref: "docs" }])) === JSON.stringify(["platform"]));
const RUNNING = ["platform"];
ok("[MKT.HOOKS.613] [RULE.DEVEX.AGENT.218] known-bad: a handover that says nothing is live while a serve runs is sent back, naming it", checkLiveNow("live now: none\n", RUNNING)[0]?.message.includes("platform"));
ok("[MKT.HOOKS.613] a handover that names what runs, one with nothing running and a reply with no such line pass", checkLiveNow("live now: platform on :9448\n", RUNNING).length === 0 && checkLiveNow("live now: none\n", []).length === 0 && checkLiveNow("Done.", RUNNING).length === 0);
{
  const stats = proposalMarkStats("I propose this.\n| Today | The hook reads pages | checks/page-template.ts:5 |\n| Today | nothing cited | nowhere |\n| New | A card | none found |");
  ok("[MKT.HOOKS.612] a reply's marks and cited Today lines are counted for the loop stream", stats.marked === 3 && stats.cited === 1, JSON.stringify(stats));
}
{
  W.alreadyTold(BASE, "s26", "refused|ready", "1");
  ok("[MKT.HOOKS.612] a refusal said and then no longer earned is taken once, which is what `fixed` records", W.takeTold(BASE, "s26", "refused|ready") === true && W.takeTold(BASE, "s26", "refused|ready") === false);
}

console.log("=== a page is not called ready before it was looked at against its template");
{
  const looked = { commits: [], templateReviews: [{ at: 5, page: "docs page check" }] };
  const bare = { commits: [], templateReviews: [] };
  const refused = checkTemplateReviewed("The showcase is ready for your review.", bare, true);
  ok("[MKT.HOOKS.615] [RULE.DEVEX.AGENT.239] known-bad: a reply that calls a showcase ready with no template review on the ledger is sent back, with the Ready table named", refused.length === 1 && refused[0].message.includes("Ready table") && refused[0].message.includes("1440 and 390"), JSON.stringify(refused));
  ok("[MKT.HOOKS.615] [RULE.DEVEX.AGENT.239] the same reply passes once a template review is on the ledger", checkTemplateReviewed("The showcase is ready for your review.", looked, true).length === 0);
  ok("[MKT.HOOKS.615] a site page called ready is held to it as well", checkTemplateReviewed("The pricing page is ready.", bare, true).length === 1);
  ok("[MKT.HOOKS.615] a plan, a wait and a reply about no page are not held", ["The page will be ready after the review.", "The showcase is not ready.", "Tests are green; the arc is ready to run."].every((text) => checkTemplateReviewed(text, bare, true).length === 0));
  ok("[MKT.HOOKS.615] a read-only window is not held, and nor is a window whose gates are off", checkTemplateReviewed("The page is ready.", { ...bare, work: { steps: ["read"] } }, true).length === 0 && checkTemplateReviewed("The page is ready.", bare, false).length === 0);
}
console.log("=== a surface change is ready only after a passing review run newer than its last commit");
{
  const R = "[MKT.HOOKS.653] [RULE.SUPPORT.SURFACE.720]";
  const P = "[MKT.HOOKS.654] [RULE.SUPPORT.SURFACE.720]";
  const surface = { commits: [{ at: 100, paths: ["data/sites/acme-docs/records/site-page/home.json"] }] };
  const runs = { "/r/pass.json": { verdict: "PASS", pages: ["http://127.0.0.1:9421/"] }, "/r/fail.json": { verdict: "FAIL", pages: ["http://127.0.0.1:9421/"] }, "/r/empty.json": { verdict: "PASS", pages: [] } };
  const read = (file) => runs[file] ?? null;
  const say = "The docs site is ready for your review.";
  const none = checkSurfaceReviewed(say, surface, true, read);
  ok(`${R} known-bad: a site called ready after a surface commit with no review run is sent back, naming the command`, none.length === 1 && none[0].message.includes("spnutils apps surface review"), JSON.stringify(none));
  const failing = checkSurfaceReviewed(say, { ...surface, surfaceRuns: [{ at: 200, file: "/r/fail.json" }] }, true, read);
  ok(`${R} a run after the commit that reads FAIL is named with its file`, failing.length === 1 && failing[0].message.includes("reads FAIL: /r/fail.json"), JSON.stringify(failing));
  ok(`${R} a passing run made before the last surface commit does not answer it`, checkSurfaceReviewed(say, { ...surface, surfaceRuns: [{ at: 50, file: "/r/pass.json" }] }, true, read).length === 1);
  ok(`${R} a passing run that names no page does not answer it`, checkSurfaceReviewed(say, { ...surface, surfaceRuns: [{ at: 200, file: "/r/empty.json" }] }, true, read).length === 1);
  ok(`${P} the newest run after the commit reading PASS with its pages lets the reply through`, checkSurfaceReviewed(say, { ...surface, surfaceRuns: [{ at: 150, file: "/r/fail.json" }, { at: 200, file: "/r/pass.json" }] }, true, read).length === 0);
  ok(`${P} a window that committed no surface file, a reply that claims nothing, and gates off are not held`,
    checkSurfaceReviewed(say, { commits: [{ at: 100, paths: ["packages/x/src/a.ts"] }] }, true, read).length === 0
      && checkSurfaceReviewed("I changed the hero's gap.", surface, true, read).length === 0
      && checkSurfaceReviewed(say, surface, false, read).length === 0);
  const { surfaceRunFileOf } = await import(join(LIB, "window.ts"));
  ok(`${P} the run file is read from a review's \`run:\` line, and from the path a FAIL names`,
    surfaceRunFileOf("spnutils apps surface review http://x/", "PASS: 1 pages, templates t\nrun: /h/review/1/run.json\n") === "/h/review/1/run.json"
      && surfaceRunFileOf("spnutils apps surface review --site d", "surface review: FAIL — 2 rules failed; the run is /h/review/2/run.json.") === "/h/review/2/run.json"
      && surfaceRunFileOf("spnutils apps test", "run: /h/x/run.json") === null);
}
console.log("=== the commands a window ran, and the pages it looked at");
{
  ok("[MKT.HOOKS.616] the words of a command are read after its program", W.commandWordsOf("cd x && spn-devex workstream review open 042 --surface :9449") === "workstream review open" && W.commandWordsOf("ls") === null);
  W.noteCommandRun(BASE, "s29", "workstream review open");
  W.noteTemplateReview(BASE, "s29", "spn-surface:review");
  const held = W.patchOf(BASE, "s29");
  ok("[MKT.HOOKS.616] a run and a template review are kept on the ledger", held.commandRuns?.[0]?.words === "workstream review open" && held.templateReviews?.[0]?.page === "spn-surface:review", JSON.stringify(held));
}

console.log("=== the loop stream");
const L = await import(join(LIB, "loop-log.ts"));
ok("a work's name is read from an order's path", L.workName("/w/.spndevex/workstreams/open/042-restructure/notes/N031/orders/review-gates-158.md") === "042-restructure/N031#review-gates-158");
ok("a work's name is read from an order's brief in the dataset", L.workName("/w/devex/data/datasets/spn-workstreams/records/workstreams-order/51-x-O1/brief.md") === "51#51-x-O1");
ok("a path that is no order has no work name", L.workName("/x/y.md") === "");

console.log("\n=== the whole work is done after its audit, a showcase after its symbol index, a proposal in its file");
ok("[RULE.DEVEX.WORKSPACE.808] refused: a workstream called done with no audit line", checkAuditLine("The workstream is done and every site is up.").length === 1 && checkAuditLine("Everything is ready.").length === 1);
ok("[RULE.DEVEX.WORKSPACE.808] passed: the audit's line stands beside the claim", checkAuditLine("The workstream is done.\n\nAudit: 41 landed · 0 partial · 0 not landed · 3 superseded").length === 0);
ok("[RULE.DEVEX.WORKSPACE.808] passed: one file or one step called done owes no audit", checkAuditLine("The hook is done and its suite is green.").length === 0);
const ran = (...words) => ({ commandRuns: words.map((one, at) => ({ at: at + 1, words: one })) });
ok("[RULE.DEVEX.WORKSPACE.807] refused: a showcase ready after a build with no symbols step since", checkSymbolsAfterBuild("The showcase is ready on :9449.", ran("apps gen symbols a", "apps build a")).length === 1);
ok("[RULE.DEVEX.WORKSPACE.807] passed: the symbols were written after the build, or nothing was built", checkSymbolsAfterBuild("The showcase is ready.", ran("apps build a", "apps gen symbols a")).length === 0 && checkSymbolsAfterBuild("The showcase is ready.", ran()).length === 0);
ok("[RULE.DEVEX.AGENT.248] refused: a proposal shown in a turn that wrote no proposal file", checkShownStep(true, { turnAt: 10, proposalAt: 5 }).length === 1 && checkShownStep(true, { turnAt: 10 }).length === 1);
ok("[RULE.DEVEX.AGENT.248] passed: its file was written in the turn, or the reply shows none", checkShownStep(true, { turnAt: 10, proposalAt: 11 }).length === 0 && checkShownStep(false, { turnAt: 10 }).length === 0);

console.log("\n=== servers by their process ids");
const serve = (at, ref, more = {}) => ({ at, kind: "serve-start", project: "p", ref, ...more });
const records = [{ pid: 100, started: new Date(1_000_000).toISOString(), checkout: "/x/p" }, { pid: 200, started: new Date(9_000_000).toISOString(), checkout: "/x/p" }];
ok("[RULE.DEVEX.AGENT.218] a serve with no process id takes it from the server record written beside it in time", W.runningNow([serve(1_000_500, "web")], records, () => true)[0] === "web (pid 100)");
ok("[RULE.DEVEX.AGENT.218] a server whose process is gone is not running, whoever stopped it", W.runningNow([serve(1_000_500, "web")], records, () => false).length === 0);
ok("[RULE.DEVEX.AGENT.218] a stop by process id takes that server alone", W.runningNow([serve(1, "a", { pid: 5 }), serve(2, "b", { pid: 6 }), { at: 3, kind: "serve-stop", project: "p", pid: 5 }], [], () => true).join() === "b (pid 6)");
ok("[RULE.DEVEX.AGENT.218] a kill names a server only where the ledger holds its process id", JSON.stringify(W.killedServes("cd x && kill -TERM 5 77", [serve(1, "a", { pid: 5 })])) === "[5]" && W.killedServes("echo kill 5", [serve(1, "a", { pid: 5 })]).length === 0);
ok("[RULE.DEVEX.AGENT.218] a detached server is on the ledger where the command printed its process id", W.actOf('nohup vite preview > log 2>&1 & disown; echo "pid $!"', "pid 4321\n")?.pid === 4321 && W.actOf("nohup vite preview > log 2>&1 & disown", "") === null);
const up = [{ name: "web", pid: 5, running: true }], down = [{ name: "web", pid: 5, running: false }];
ok("[RULE.DEVEX.AGENT.218] refused: all stopped while a server this window started runs, and left running while it is gone", checkServeClaims("I stopped all of them.", up).length === 1 && checkServeClaims("I left the demo running on :9448.", down).length === 1);
ok("[RULE.DEVEX.AGENT.218] passed: a true claim, a reply with no claim, and a server with no process id", checkServeClaims("I stopped all of them.", down).length === 0 && checkServeClaims("I left the demo running.", up).length === 0 && checkServeClaims("Done.", up).length === 0 && checkServeClaims("I stopped all of them.", [{ name: "x", running: true }]).length === 0);

console.log("\n=== the review a commit owes");
const patch = (paths) => [{ at: 1, paths, lines: 400 }];
ok("[RULE.DEVEX.AGENT.205] the agent is told to launch the reviewer on sonnet, the generated and lock files left out", /`sonnet`/.test(reviewOwed(patch(["src/a.ts", "pnpm-lock.yaml", "src/dist/a.mjs"]), false, () => 100)) && !/pnpm-lock|dist/.test(reviewOwed(patch(["src/a.ts", "pnpm-lock.yaml", "src/dist/a.mjs"]), false, () => 100)));
ok("[RULE.DEVEX.AGENT.205] a patch of docs alone takes the smaller model", /`haiku`/.test(reviewOwed(patch(["docs/a.md", "docs/b.md"]), false, () => 100)));
ok("[RULE.DEVEX.AGENT.205] a patch past 60,000 tokens is split", /2 parts/.test(reviewOwed(patch(["src/a.ts", "src/b.ts"]), false, () => 200_000)));
ok("[RULE.DEVEX.AGENT.205] none is owed while one runs, under the floor, or for generated files alone", reviewOwed(patch(["src/a.ts"]), true, () => 1) === null && reviewOwed([{ at: 1, paths: ["src/a.ts"], lines: 3 }], false, () => 1) === null && reviewOwed(patch(["pnpm-lock.yaml"]), false, () => 1) === null);

console.log(`\n${total - failed}/${total} passed`);
process.exit(failed ? 1 : 0);
