// `workstream decision` — one command for a card of either kind, whatever the workstream's age (RULE.DEVEX.WORKSPACE.791, .792, .790):
// raised from a template with one refusal naming every missing part, a told decision recorded already answered, `drop --words` the one
// verb that removes, `state set` the one way to move a suggestion, and `list` reading both kinds.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { CARD, cli, dataWorkspace, put } from "../../../../helpers/workstream-fixture.mjs";

let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`);
};

const { root, ws } = await dataWorkspace("decision-cards");
const stateOf = (one) => String(one.state ?? one.status).toLowerCase();
const lines = (file) => { try { return readFileSync(join(ws, file), "utf8").trim().split("\n").filter(Boolean).map((one) => JSON.parse(one)); } catch { return []; } };

console.log("=== a card is raised from a template, and one refusal names every missing part");
{
  const template = cli(root, ["workstream", "decision", "raise", "--template"]);
  const card = JSON.parse(template.out);
  ok("[MKT.SCRIPTS.805] `raise --template` prints a whole card: every part and the closed sets", template.code === 0 && ["title", "why", "what", "viewsLead", "views", "options", "recommended", "nearest", "signs", "others", "settled"].every((part) => part in card) && /SETS_PATTERN/.test(template.out) && /TRADE_OFF/.test(template.out), template.out.slice(0, 200));
  put(root, "bare.json", JSON.stringify({ title: "A bare card" }));
  const refused = cli(root, ["workstream", "decision", "raise", "031/N001", "--kind", "QUESTION", "--file", join(root, "bare.json")]);
  ok("[MKT.SCRIPTS.805] red: an incomplete card is refused once, naming its why, what, views, options, recommendation and citation together", refused.code === 2 && ["`why`", "`what`", "`views`", "`options`", "`recommended`", "cites nothing"].every((part) => refused.out.includes(part)) && /with \d+ parts missing/.test(refused.out), refused.out.slice(0, 300));
  ok("[MKT.SCRIPTS.805] and writes nothing", !lines("questions.jsonl").some((one) => one.title === "A bare card"));
}

console.log("\n=== what the developer told is recorded as a question already answered");
{
  const told = cli(root, ["workstream", "decision", "add", "031/N001", "--kind", "QUESTION", "--answered", "--words", "keep one copy and iterate on it", "--binds", "Q1"]);
  const record = lines("questions.jsonl").map((one) => ({ ...one, state: String(one.state ?? one.status).toLowerCase() })).find((one) => one.title.startsWith("keep one copy"));
  ok("[MKT.SCRIPTS.804] --answered records the developer's words, answered, with what they bind", told.code === 0 && record?.state === "answered" && record.answer.words === "keep one copy and iterate on it" && record.answer.binds === "Q1" && record.told === true, told.out + JSON.stringify(record));
  ok("[MKT.SCRIPTS.804] red: a card to be answered is raised, never added", cli(root, ["workstream", "decision", "add", "031/N001", "--kind", "QUESTION", "--words", "x y z"]).code !== 0);
  const listed = cli(root, ["workstream", "decision", "list", "031", "--state", "answered"]);
  ok("[MKT.SCRIPTS.803] it is listed among the answered questions", listed.code === 0 && listed.out.includes("keep one copy"), listed.out);
}

console.log("\n=== drop --words is the one verb that removes, and state set moves a suggestion");
{
  put(root, ".spndevex/workstreams/open/031-probe/suggestions.jsonl", `${JSON.stringify({ v: 1, id: "s1", title: "an idea", state: "raised", preview: null, words: null, arc: "N001" })}\n`);
  ok("[MKT.SCRIPTS.806] red: a suggestion is dropped with its words, and without them refused", cli(root, ["workstream", "decision", "drop", "031/S1"]).code !== 0 && stateOf(lines("suggestions.jsonl")[0]) === "raised");
  const dropped = cli(root, ["workstream", "decision", "drop", "031/S1", "--words", "not wanted now"]);
  ok("[MKT.SCRIPTS.806] green: drop --words records the suggestion dropped, with the words", dropped.code === 0 && stateOf(lines("suggestions.jsonl")[0]) === "dropped" && lines("suggestions.jsonl")[0].words === "not wanted now", dropped.out);
  const all = cli(root, ["workstream", "decision", "list", "031", "--state", "all"]);
  ok("[MKT.SCRIPTS.803] `list --state all` lists both kinds of the workstream", /question\(s\)/.test(all.out) && /suggestion\(s\)/.test(all.out) && all.out.includes("an idea"), all.out);
  ok("[MKT.SCRIPTS.806] red: the retired families answer nothing", cli(root, ["workstream", "question", "list", "031"]).code === 2 && cli(root, ["workstream", "suggestion", "add", "031", "x"]).code === 2 && cli(root, ["workstream", "state", "show"]).code === 2);
}

console.log(failed ? `\n  ${failed} of ${total} FAILED — workstream decision cards` : `\n  all ${total} passed — workstream decision cards`);
process.exit(failed ? 1 : 0);
