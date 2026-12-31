// `workstream layout` — a workstream written whole from bootstrap's layout data: every section Pending with what it needs and
// waits on, each answer kept once and cited, a changed answer reopening its sections, and the go refused while one is Pending
// or out of date (MKT.SCRIPTS.622 – MKT.SCRIPTS.626).
//
// The layout data is the short bootstrap's (RULE.DEVEX.FUNCTION.108): a part for each short workstream of a new platform, the organization,
// one product's shape and its first build, and a workstream reads only its own. The cases that walked the one six-round foundation
// (its sections 1.4, 3.1 and 4.3 and its six arcs) now walk the organization part, and the other two parts are read in their own case.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { cli, dataWorkspace, writeRoleArcs } from "../../../../helpers/workstream-fixture.mjs";

let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`);
};

const { root, ws } = await dataWorkspace("layout");
writeRoleArcs(ws);
const layoutOf = () => JSON.parse(readFileSync(join(ws, "arcs", "ideate", "layout.json"), "utf8"));
const section = (id) => layoutOf().sections.find((one) => one.id === id);

console.log("=== the workstream is written whole, every section Pending");
{
  const wrote = cli(root, ["workstream", "layout", "write", "031", "--known", "1.1=customers outside the company (retail investors)"]);
  const layout = layoutOf();
  const pending = layout.sections.filter((one) => one.state === "PENDING");
  ok("[MKT.SCRIPTS.622] layout write writes every section of the layout data, Pending but for what the chat told", wrote.code === 0 && layout.part === "organization" && layout.sections.length === 17 && pending.length === layout.sections.length - 1, wrote.out);
  ok("[MKT.SCRIPTS.622] each Pending section carries what it needs and what it waits on", section("1.3").needed.length > 0 && section("1.3").waitsOn.includes("1.2") && section("R.1").waitsOn.length === 7);
  ok("[MKT.SCRIPTS.622] what the chat questions told is Known, as a decision the section cites", section("1.1").state === "PROPOSED" && section("1.1").known.includes("retail investors") && layout.decisions.length === 1 && "D001" in section("1.1").cites);
  ok("[MKT.SCRIPTS.622] and it prints the page add line for each page, on its own domain", (wrote.out.match(/workstream page add 031 --domain (PRODUCT|SURFACE|INFRA) /g) ?? []).length === 5 && wrote.out.includes('--domain SURFACE --title "Design language"'), wrote.out);
  const again = cli(root, ["workstream", "layout", "write", "031"]);
  ok("[MKT.SCRIPTS.622] red: a second write is refused, because the sections hold answers", again.code !== 0 && again.out.includes("already written"), again.out);
}

console.log("\n=== the go waits while a section is Pending");
{
  const checked = cli(root, ["workstream", "layout", "check", "031"]);
  ok("[MKT.SCRIPTS.625] red: layout check refuses the go and names a Pending section with what it needs", checked.code === 1 && checked.out.includes("Refused") && checked.out.includes("1.2 The product, in one sentence, and the long-term vision is Pending"), checked.out);
  const go = cli(root, ["workstream", "go", "write", "031/N001"]);
  ok("[MKT.SCRIPTS.625] red: go write refuses while a layout section is Pending, and writes nothing", go.code === 1 && go.out.includes("waits on") && go.out.includes("Nothing was written"), go.out);
}

console.log("\n=== an answer is kept once and cited where it lands");
{
  const said = "advisors join the team in the second year";
  const answered = cli(root, ["workstream", "layout", "answer", "031", "1.3,3.3", "--said", said]);
  ok("[MKT.SCRIPTS.623] layout answer records the founder's words once, as a decision both sections cite", answered.code === 0 && layoutOf().decisions.filter((one) => one.said === said).length === 1 && "D002" in section("1.3").cites && "D002" in section("3.3").cites, answered.out);
  ok("[MKT.SCRIPTS.623] each section it names reads Proposed with the words as Known", section("1.3").state === "PROPOSED" && section("3.3").known === said);
  const log = readFileSync(join(ws, "arcs", "ideate", "log.jsonl"), "utf8").trim().split("\n").map((one) => JSON.parse(one));
  ok("[MKT.SCRIPTS.623] and the ideate arc's log carries the answer with its decision and sections", log.some((one) => one.kind === "answered" && one.decision === "D002" && one.sections.join() === "1.3,3.3"));
  const none = cli(root, ["workstream", "layout", "answer", "031", "9.9", "--said", "x"]);
  ok("[MKT.SCRIPTS.623] red: a section the layout does not hold is refused by name", none.code !== 0 && none.out.includes("9.9"), none.out);
}

console.log("\n=== a part that does not apply is dropped by the founder's words");
{
  const early = cli(root, ["workstream", "layout", "decide", "031", "1.2"]);
  ok("[MKT.SCRIPTS.626] red: layout decide refuses a section still Pending", early.code !== 0 && early.out.includes("still Pending"), early.out);
  const dropped = cli(root, ["workstream", "layout", "drop", "031", "4.1", "--words", "no estate of its own: the organization is hosted by its parent"]);
  ok("[MKT.SCRIPTS.626] layout drop marks the section Dropped by a recorded decision", dropped.code === 0 && section("4.1").state === "DROPPED" && Object.keys(section("4.1").cites).length === 1, dropped.out);
}

console.log("\n=== every section decided, the go may run; a changed answer stops it again");
{
  const layout = layoutOf();
  const open = layout.sections.filter((one) => one.state === "PENDING").map((one) => one.id);
  cli(root, ["workstream", "layout", "answer", "031", open.join(","), "--said", "agreed in the founder's words"]);
  const ids = layoutOf().sections.filter((one) => one.state !== "DROPPED").map((one) => one.id);
  const decided = cli(root, ["workstream", "layout", "decide", "031", ids.join(",")]);
  const checked = cli(root, ["workstream", "layout", "check", "031"]);
  ok("[MKT.SCRIPTS.625] once every section is decided or dropped, layout check lets the go run", decided.code === 0 && checked.code === 0 && checked.out.includes("the go may run") && !checked.out.includes("4.1"), `${decided.out}\n${checked.out}`);

  const changed = cli(root, ["workstream", "layout", "change", "031", "D002", "--said", "advisors join the team in the first year"]);
  ok("[MKT.SCRIPTS.624] layout change moves the decision to a new revision and reopens every section citing it", changed.code === 0 && layoutOf().decisions.find((one) => one.id === "D002").rev === 2 && section("1.3").state === "PROPOSED" && section("3.3").state === "PROPOSED" && changed.out.includes("1.3, 3.3"), changed.out);
  ok("[MKT.SCRIPTS.624] each reopened section carries the new words, and a section citing another decision stays decided", section("1.3").known === "advisors join the team in the first year" && section("1.2").state === "DECIDED");
  const stale = cli(root, ["workstream", "layout", "check", "031"]);
  ok("[MKT.SCRIPTS.625] red: a section citing a decision newer than itself refuses the go", stale.code === 1 && stale.out.includes("1.3 The map of products cites D002, which changed since") && stale.out.includes("3.3"), stale.out);
  cli(root, ["workstream", "layout", "decide", "031", "1.3,3.3"]);
  const again = cli(root, ["workstream", "layout", "check", "031"]);
  ok("[MKT.SCRIPTS.625] decided again on the new words, the go may run", again.code === 0, again.out);
}

console.log("\n=== a workstream reads only its own part of the layout data (RULE.DEVEX.FUNCTION.108)");
{
  const data = JSON.parse(readFileSync(new URL("../../../../../src/refs/devex/workspace/foundation-layout.json", import.meta.url), "utf8"));
  ok("[MKT.SCRIPTS.622] the data holds the two short workstreams, 001 the organization and its first product, then 002 the first build", data.parts.map((one) => one.id).join() === "organization,first-build", data.parts.map((one) => one.id).join());
  ok("[MKT.SCRIPTS.622] every page of a part is filled by a section of it, and every section lands on a page of it, so none is empty (RULE.DEVEX.WORKSPACE.539)",
    data.parts.every((part) => part.pages.every((page) => part.rounds.some((round) => round.sections.some((one) => one.lands.includes(page.id)))) && part.rounds.every((round) => round.sections.every((one) => one.lands.length && one.lands.every((id) => part.pages.some((page) => page.id === id))))));
  ok("[MKT.SCRIPTS.622] a page stands under the domain it belongs to, 001 under Product, Surface and Infra and 002 under Apps, Surface and Infra", data.parts.map((part) => [...new Set(part.pages.map((page) => page.domain))].sort().join("+")).join() === "INFRA+PRODUCT+SURFACE,APPS+INFRA+SURFACE");
  for (const [part, sections, pages] of [["organization", 17, 5], ["first-build", 12, 3]]) {
    const made = await dataWorkspace(`layout-${part}`);
    writeRoleArcs(made.ws);
    const wrote = cli(made.root, ["workstream", "layout", "write", "031", "--part", part]);
    const layout = JSON.parse(readFileSync(join(made.ws, "arcs", "ideate", "layout.json"), "utf8"));
    ok(`[MKT.SCRIPTS.622] layout write --part ${part} writes that part alone, every section Pending, and its ${pages} pages to add`,
      wrote.code === 0 && layout.part === part && layout.sections.length === sections && layout.sections.every((one) => one.state === "PENDING") && (wrote.out.match(/workstream page add 031 --domain [A-Z]+ /g) ?? []).length === pages, wrote.out);
  }
  const fresh = await dataWorkspace("layout-unknown");
  writeRoleArcs(fresh.ws);
  const unknown = cli(fresh.root, ["workstream", "layout", "write", "031", "--part", "everything"]);
  ok("[MKT.SCRIPTS.622] red: a part the data does not hold is refused, naming the ones it holds", unknown.code !== 0 && unknown.out.includes("organization, first-build"), unknown.out);
}

console.log("\n=== each app's design language row names its surface category (RULE.DEVEX.FUNCTION.109)");
{
  const data = readFileSync(new URL("../../../../../src/refs/devex/workspace/foundation-layout.json", import.meta.url), "utf8");
  const categories = ["MARKETING", "RESOURCES", "MARKETPLACE", "DASHBOARD", "PORTAL"];
  const kinds = JSON.parse(data).parts.find((one) => one.id === "first-build").rounds.flatMap((round) => round.sections).find((one) => one.id === "C.1").needed;
  ok("[MKT.SCRIPTS.622] the first build's section C.1 names every surface category", categories.every((one) => kinds.includes(one)), kinds);
  ok("[MKT.SCRIPTS.622] the layout data says the design language row names its category", data.includes("a row per app, each row naming its surface category") && !data.includes('"its theme setting, written from its row"'));
}

{
  const sections = JSON.parse(readFileSync(new URL("../../../../../src/refs/devex/workspace/foundation-layout.json", import.meta.url), "utf8")).parts.find((one) => one.id === "first-build").rounds.flatMap((round) => round.sections);
  const waits = (id) => sections.find((one) => one.id === id)?.waitsOn.join();
  ok("[MKT.SCRIPTS.815] the service waits on the gate, and the gate on the units and the checked dataset", waits("F.1") === "C.4" && waits("C.4") === "B.5,C.1", `F.1 ${waits("F.1")} · C.4 ${waits("C.4")}`);
}

console.log(failed ? `\n  ${failed} of ${total} FAILED — workstream layout` : `\n  all ${total} passed — workstream layout`);
process.exit(failed ? 1 : 0);
