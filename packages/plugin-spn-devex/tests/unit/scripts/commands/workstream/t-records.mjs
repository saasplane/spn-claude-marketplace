// `workstream page | part | decision | change | release` — the records of a DOMAINS workstream, each written by its command to the workstreams dataset, one file a record.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { workspace } from "../../../../helpers/fixture.mjs";
import { cli } from "../../../../helpers/workstream-fixture.mjs";
import { partMoveFault, deciderFault, parseTold, nextId, appendLog, supportAtLeast, nextQuestion, SUPPORT_PIN } from "../../../../../src/scripts/lib/workstream-records.ts";

let failed = 0;
let total = 0;
const ok = (label, condition, detail = "") => { total += 1; if (condition) console.log(`  PASS  ${label}`); else { failed += 1; console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`); } };

console.log("\n=== a part is DECIDED only with its lenses' findings");
ok("[MKT.SCRIPTS.760] red: READY to DECIDED with no finding is refused, naming the lenses", /product, voice/.test(partMoveFault({ status: "READY" }, "PRODUCT", "DECIDED", []) ?? ""));
ok("[MKT.SCRIPTS.760] red: a missing lens is named", /voice/.test(partMoveFault({ status: "READY" }, "PRODUCT", "DECIDED", ["product"]) ?? ""));
ok("[MKT.SCRIPTS.760] green: READY to DECIDED with every lens of the domain", partMoveFault({ status: "READY" }, "SURFACE", "DECIDED", ["ux", "ui", "voice"]) === null);
ok("[MKT.SCRIPTS.760] red: a part moves one step at a time", /one step/.test(partMoveFault({ status: "DRAFT" }, "PRODUCT", "DECIDED", []) ?? ""));

console.log("\n=== only the decider decides");
ok("[MKT.SCRIPTS.761] red: another login is refused", /ana's to decide/.test(deciderFault({ id: "D1", decider: null, status: "PROPOSED" }, "ana", "bo") ?? ""));
ok("[MKT.SCRIPTS.761] green: the named decider decides", deciderFault({ id: "D1", decider: "bo", status: "PROPOSED" }, "ana", "bo") === null);
ok("[MKT.SCRIPTS.761] red: a decided decision is not decided again", /already DECIDED/.test(deciderFault({ id: "D1", decider: null, status: "DECIDED" }, "ana", "ana") ?? ""));
ok("[MKT.SCRIPTS.761] green: a told line is the quote and what it binds", parseTold("# c\nRetire the arc? | Q4\nKeep it\n")[0].binds === "Q4" && parseTold("only one part")[0].binds === null && "fault" in parseTold("| no quote"));
ok("[MKT.SCRIPTS.760] green: an id is the type letter, the day, the login and a count", nextId("/nowhere", "decision", "ana", "2026-12-28") === "D20261228-ana-1");

console.log("\n=== the commands write the dataset");
{
  const root = workspace("records-cli", { "devex/sprepo.json": JSON.stringify({ type: "DEVEX" }) });
  const records = join(root, "devex", "data", "datasets", "spn-workstreams", "records");
  mkdirSync(join(records, "workstreams-workstream"), { recursive: true });
  writeFileSync(join(records, "workstreams-workstream", "51-x.json"), JSON.stringify({ id: "51-x", owner: "ana" }));
  const mk = (login) => { const file = join(root, `gitconfig-${login}`); writeFileSync(file, `[user]\n\temail = ${login}@example.com\n`); return file; };
  const as = (login, extra = {}) => (...args) => cli(root, ["workstream", ...args], { GIT_CONFIG_GLOBAL: mk(login), ...extra });
  const ana = as("ana"), bo = as("bo");
  const idOf = (out) => /\b([PTDCR]\d{8}-[a-z]+-\d+)/.exec(out)?.[1];
  const page = ana("page", "add", "51-x", "--domain", "PRODUCT", "--title", "Product");
  const pageId = idOf(page.out);
  ok("[MKT.SCRIPTS.760] green: page add writes a page record and an event line", page.code === 0 && existsSync(join(records, "workstreams-page", `${pageId}.json`)) && existsSync(join(records, "workstreams-page", pageId, "events.jsonl")), page.out);
  ok("[MKT.SCRIPTS.760] red: a second page of the same domain is refused", ana("page", "add", "51-x", "--domain", "PRODUCT", "--title", "Again").code !== 0);
  const part = ana("part", "add", pageId, "--kind", "PURPOSE", "--title", "Why");
  const partId = idOf(part.out);
  ok("[MKT.SCRIPTS.760] green: part add writes the part with its Today and Proposed by reference", part.code === 0 && existsSync(join(records, "workstreams-part", partId, "today.md")), part.out);
  ok("[MKT.SCRIPTS.760] green: part status READY", ana("part", "state", "set", partId, "READY").code === 0);
  const early = ana("part", "state", "set", partId, "DECIDED");
  ok("[MKT.SCRIPTS.760] red: part status DECIDED with no lens finding is refused", early.code !== 0 && /product, voice/.test(early.out), early.out);
  ana("part", "finding", partId, "--lens", "product", "--result", "fits");
  ana("part", "finding", partId, "--lens", "voice", "--result", "plain");
  ok("[MKT.SCRIPTS.760] green: with both findings the part is DECIDED", ana("part", "state", "set", partId, "DECIDED").code === 0 && JSON.parse(readFileSync(join(records, "workstreams-part", `${partId}.json`), "utf8")).status === "DECIDED");

  const dec = ana("decision", "raise", "51-x", "--kind", "QUESTION", "--words", "Retire the arc?");
  const decId = idOf(dec.out);
  ok("[MKT.SCRIPTS.761] green: a question is numbered Q1 for its workstream", /Q1/.test(dec.out), dec.out);
  const stranger = bo("decision", "answer", decId, "--words", "yes");
  ok("[MKT.SCRIPTS.761] red: a login that is not the owner cannot decide", stranger.code !== 0 && /ana's to decide/.test(stranger.out), stranger.out);
  ok("[MKT.SCRIPTS.761] green: the owner decides", ana("decision", "answer", decId, "--words", "yes").code === 0);
  const asked = ana("change", "open", "51-x", "--words", "retire it", "--decision", "D20990101-ana-9");
  ok("[MKT.SCRIPTS.762] red: a change from a decision that does not exist is refused", asked.code !== 0);
  const prop = idOf(ana("decision", "raise", "51-x", "--kind", "QUESTION", "--words", "something").out);
  ok("[MKT.SCRIPTS.762] red: a change from a PROPOSED decision is refused", /only from a DECIDED/.test(ana("change", "open", "51-x", "--words", "w", "--decision", prop).out));
  const opened = ana("change", "open", "51-x", "--words", "retire the arc", "--decision", decId, "--part", partId);
  const changeId = idOf(opened.out);
  ok("[MKT.SCRIPTS.762] green: a change opens from a DECIDED decision", opened.code === 0 && changeId, opened.out);
  const fixed = ana("change", "fix", "51-x", "--part", partId, "--words", "say it plainly", "--repo", "spn-x");
  ok("[MKT.SCRIPTS.762] green: a fix change writes one order with the committing steps", fixed.code === 0 && existsSync(join(records, "workstreams-order", "51-x-O1.json"))
    && JSON.parse(readFileSync(join(records, "workstreams-order", "51-x-O1.json"), "utf8")).steps.map((s) => s.kind).join() === "WRITE,REVIEW,TEST,LAND", fixed.out);

  const planned = ana("release", "plan", "51-x", "--change", changeId);
  const relId = idOf(planned.out);
  ok("[MKT.SCRIPTS.763] green: a release is planned with its number", planned.code === 0 && /number 1/.test(planned.out), planned.out);
  const other = ana("change", "open", "51-x", "--words", "another", "--decision", decId);
  ok("[MKT.SCRIPTS.763] red: a second release opens while one stands only if both are fixes", ana("release", "plan", "51-x", "--change", idOf(other.out)).code !== 0);
  ok("[MKT.SCRIPTS.763] red: only the owner approves", bo("release", "approve", relId).code !== 0);
  ok("[MKT.SCRIPTS.763] red: a release not approved does not ship", ana("release", "ship", relId, "--version", "spn-x=1.0.0").code !== 0);
  ok("[MKT.SCRIPTS.763] green: the owner approves", ana("release", "approve", relId).code === 0);
  const unlanded = ana("release", "ship", relId, "--version", "spn-x=1.0.0");
  ok("[MKT.SCRIPTS.763] red: a release with a change not LANDED does not ship", unlanded.code !== 0 && /not LANDED/.test(unlanded.out), unlanded.out);
  const file = join(records, "workstreams-change", `${changeId}.json`);
  writeFileSync(file, JSON.stringify({ ...JSON.parse(readFileSync(file, "utf8")), status: "LANDED" }));
  // `ship` runs `spnutils` in chain order (RULE.DEVEX.WORKSPACE.794): a stub on the path records what it was asked, in the repository's own folder.
  const bin = join(root, "bin"); mkdirSync(bin, { recursive: true });
  writeFileSync(join(bin, "spnutils"), `#!/bin/sh\necho "$(basename "$PWD") $*" >> "${join(root, "spnutils.log")}"\n`, { mode: 0o755 });
  mkdirSync(join(root, "spn-x"), { recursive: true });
  const dry = ana("release", "ship", relId, "--version", "spn-x=1.0.0", "--dry-run");
  ok("[MKT.SCRIPTS.808] green: --dry-run names the spnutils commands in chain order and writes nothing", dry.code === 0 && dry.out.includes("would run · (in spn-x) spnutils apps version bump 1.0.0") && dry.out.indexOf("apps version bump") < dry.out.indexOf("apps release"), dry.out);
  const shipped = as("ana", { PATH: `${bin}:${process.env.PATH}` })("release", "ship", relId, "--version", "spn-x=1.0.0", "--pr", "spn-x=https://example.test/pr/1");
  ok("[MKT.SCRIPTS.808] green: ship ran spnutils in the repository, bump then release", readFileSync(join(root, "spnutils.log"), "utf8").trim().split("\n").join(" | ") === "spn-x apps version bump 1.0.0 | spn-x apps release", readFileSync(join(root, "spnutils.log"), "utf8"));
  ok("[MKT.SCRIPTS.763] green: a landed, approved release ships, stamping its change and decision", shipped.code === 0
    && JSON.parse(readFileSync(file, "utf8")).status === "SHIPPED" && JSON.parse(readFileSync(join(records, "workstreams-decision", `${decId}.json`), "utf8")).landedIn === relId, shipped.out);

  // facts and corrections of a record workstream (the book's read-and-record and correction runbooks name `fact add` and `correction add`)
  const ghost = ana("fact", "add", "51-x", "--source", "nowhere/a.md:1", "--fact", "x");
  ok("[MKT.SCRIPTS.779] red: a fact whose source repository is no checkout is refused", ghost.code !== 0 && /no checkout/.test(ghost.out), ghost.out);
  execFileSync("git", ["-C", join(root, "devex"), "init", "-q"]);
  execFileSync("git", ["-C", join(root, "devex"), "-c", "user.email=a@b.c", "-c", "user.name=a", "commit", "-q", "--allow-empty", "-m", "i"]);
  const fact = ana("fact", "add", "51-x", "--source", "devex/a.md:1", "--fact", "the sky is blue", "--used-by", decId);
  const factLines = () => readFileSync(join(records, "workstreams-fact", "51-x.jsonl"), "utf8").trim().split("\n").map((line) => JSON.parse(line));
  const factRecord = fact.code === 0 ? factLines()[0] : null;
  ok("[MKT.SCRIPTS.779] green: fact add appends a line of the workstream's part, pinned to the source's commit, and lists the part", fact.code === 0 && /^[0-9a-f]{8}$/.test(factRecord?.commit ?? "") && factRecord.usedBy[0] === decId && /^F\d{8}-ana-1$/.test(factRecord.id)
    && readFileSync(join(records, "workstreams-fact", "files.jsonl"), "utf8").includes("51-x.jsonl"), fact.out);
  ok("[MKT.SCRIPTS.779] green: a fact line holds the contract's `v` and `partId`, and no `readBy` or `partIds`", factRecord?.v === 1 && factRecord.partId === null && !("readBy" in factRecord) && !("partIds" in factRecord), JSON.stringify(factRecord));
  const partFact = ana("fact", "add", "51-x", "--source", "devex/a.md:2", "--fact", "about a part", "--part", partId);
  ok("[MKT.SCRIPTS.779] green: a fact about one part names it as `partId`, and its id counts on", partFact.code === 0 && factLines()[1].partId === partId && factLines()[1].id.endsWith("-2"), partFact.out);
  ok("[MKT.SCRIPTS.779] red: a fact names one part, never two", ana("fact", "add", "51-x", "--source", "devex/a.md:3", "--fact", "x", "--part", `${partId},${partId}`).code !== 0);
  ok("[MKT.SCRIPTS.779] red: a fact on a workstream the dataset lacks is refused", ana("fact", "add", "99-none", "--source", "devex/a.md", "--fact", "x").code !== 0);
  const corr = ana("correction", "add", "51-x", "--said", "keep it plain", "--answered-by", "book", "--ref", "a.md:1", "--work", "doc-page", "--decision", decId, "--scope", "NONE", "--owner", "spn-x", "--reason", "only its app");
  ok("[MKT.SCRIPTS.779] green: correction add writes a line of the workstream's corrections part now that the plugin pins Support 30.0.1", corr.code === 0 && existsSync(join(records, "workstreams-correction", "51-x.jsonl")), corr.out);
  ok("[MKT.SCRIPTS.779] green: a pre-release holds its own version's fields, and is below the next", supportAtLeast(30, 0, 1) && !supportAtLeast(30, 0, 1, "30.0.0") && !supportAtLeast(30, 0, 1, "30.0.0-dev.2") && supportAtLeast(30, 0, 1, "30.0.1-dev.1") && supportAtLeast(30, 0, 1, "30.0.1") && supportAtLeast(30, 0, 1, "30.1.0"));
  ok("[MKT.SCRIPTS.779] green: the plugin's pin is the root package.json's", JSON.parse(readFileSync(new URL("../../../../../../../package.json", import.meta.url), "utf8")).dependencies?.["@saasplane/support-ts"] === SUPPORT_PIN || JSON.parse(readFileSync(new URL("../../../../../../../package.json", import.meta.url), "utf8")).devDependencies?.["@saasplane/support-ts"] === SUPPORT_PIN);
  ok("[MKT.SCRIPTS.779] green: the next question is one past the highest `number` held, and past the count where older ones hold none", nextQuestion([{ workstreamId: "w", kind: "QUESTION", number: 4 }, { workstreamId: "w", kind: "QUESTION", number: null }, { workstreamId: "v", kind: "QUESTION", number: 9 }, { workstreamId: "w", kind: "DIRECTION" }], "w") === 5 && nextQuestion([{ workstreamId: "w", kind: "QUESTION" }, { workstreamId: "w", kind: "QUESTION" }], "w") === 3 && nextQuestion([], "w") === 1);
  const line = appendLog(records, "correction", "51-x", "ana", "2026-12-28", { v: 1, workstreamId: "51-x", said: "x", answeredBy: "book", ref: "a.md:1", work: "doc-page", at: "2026-12-28T00:00:00Z" });
  ok("[MKT.SCRIPTS.779] green: a correction line lands in the workstream's part of the corrections log with its id, and is listed", /^K20261228-ana-[12]$/.test(line) && readFileSync(join(records, "workstreams-correction", "51-x.jsonl"), "utf8").includes(`"id":"${line}"`) && readFileSync(join(records, "workstreams-correction", "files.jsonl"), "utf8").includes("51-x.jsonl"));
}
console.log(failed ? `\n${failed} failed` : `\nall ${total} passed`);
process.exit(failed ? 1 : 0);
