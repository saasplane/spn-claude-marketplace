// `lib/review-gates.ts` and the window ledger — gate 0 (the marks on a proposal, a form check) and gate 2 (a claim of done or ready
// while the patch ledger holds commits no review followed). Each case is one a check could get wrong.
import { join } from "node:path";
import { LIB } from "../../../helpers/harness.mjs";

const { checkProposalMarks, checkChangeReviewed, pastFloor, claimsDone, proposes, gatesOn, proofsMissing, patchCommits } = await import(join(LIB, "review-gates.ts"));

let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`);
};

console.log("=== gate 0: the marks on a proposal");
ok("[RULE.DEVEX.AGENT.202] a proposal with no marks is sent back", checkProposalMarks("I propose a new table.\n| Part | Why |\n| a | b |", false).length === 1);
ok("a proposal whose parts are marked and sourced passes", checkProposalMarks("I propose this.\n| Today | The hook reads pages | checks/page-template.ts:5 |\n| New | A card | follows RULE.DEVEX.AGENT.190 |", false).length === 0);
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

console.log("=== the loop stream");
const L = await import(join(LIB, "loop-log.ts"));
ok("a work's name is read from an order's path", L.workName("/w/.spndevex/workstreams/open/042-restructure/notes/N031/orders/review-gates-158.md") === "042-restructure/N031#review-gates-158");
ok("a path that is no order has no work name", L.workName("/x/y.md") === "");

console.log(`\n${total - failed}/${total} passed`);
process.exit(failed ? 1 : 0);
