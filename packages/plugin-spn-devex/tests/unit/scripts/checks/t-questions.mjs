// `checks/questions.ts` — every card on a page is its record rendered. The three checks each fail
// once on a page that breaks them, and pass once the page is what the record renders.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { CARD, cli, dataWorkspace, put, writeRolePageParts } from "../../../helpers/workstream-fixture.mjs";

const { cardsOn, cardsDiffer, checkQuestions, handMadeCards, openWithoutCard } = await import("../../../../src/scripts/checks/questions.ts");
const { cardHtml, readQuestions, writePreviewStatus } = await import("../../../../src/scripts/lib/workstream.ts");

let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`);
};

const { root, ws } = await dataWorkspace("questions");
const page = join(ws, "approach.html");
const preview = join(ws, "notes", "N001", "preview.html");
put(root, "card.json", JSON.stringify(CARD));
const raised = cli(root, ["workstream", "decision", "raise", "--kind", "QUESTION", "031/N001", "--file", "card.json"]);
ok("a card is raised through its command", raised.code === 0 && /^Q1 · open · approach.html Open — Q1/.test(raised.out), raised.out);
const shown = cli(root, ["workstream", "decision", "show", "031/q1", "--in", "notes/N001/preview.html"]);
ok("and shown on its arc's preview", shown.code === 0 && /Q1 · shown in 1 preview/.test(shown.out), shown.out);
const records = readQuestions(ws);

console.log("\n=== list — a window lists its own workstreams' cards, and every one only when told");
{
  const { bindNamed } = await import("../../../../src/scripts/lib/window.ts");
  const unbound = cli(root, ["workstream", "decision", "list"], { CLAUDE_CODE_SESSION_ID: "lists-none" });
  ok("a window that owns no workstream lists none, and says so in one line", unbound.code === 0 && unbound.out.trim().split("\n").length === 1
    && /owns no open workstream.*--every/.test(unbound.out), unbound.out);
  bindNamed(root, "lists-own", "031-probe", "prompt");
  const own = cli(root, ["workstream", "decision", "list"], { CLAUDE_CODE_SESSION_ID: "lists-own" });
  ok("a window that owns a workstream lists its open cards: id, arc, title and the day raised", own.code === 0
    && /^031-probe · 1 open question\(s\)\n {2}Q1 · N001 · .+ · raised \d{4}-\d{2}-\d{2}$/m.test(own.out), own.out);
  const every = cli(root, ["workstream", "decision", "list", "--every"], { CLAUDE_CODE_SESSION_ID: "lists-none" });
  ok("--every reads every open and backlog workstream", every.code === 0 && /031-probe · 1 open/.test(every.out), every.out);
  const named = cli(root, ["workstream", "decision", "list", "031", "--state", "answered"], { CLAUDE_CODE_SESSION_ID: "lists-none" });
  ok("a workstream named is read in the state asked for", named.code === 0 && /031-probe · 0 answered question\(s\)/.test(named.out), named.out);
  const both = cli(root, ["workstream", "decision", "list", "031", "--every"]);
  ok("a workstream and --every together are refused", both.code !== 0 && /never both/.test(both.out), both.out);
}

console.log("\n=== a card is the markup, not the anchor");
{
  const text = readFileSync(page, "utf8");
  const cards = cardsOn(text);
  ok("the rendered card is read, inside the open block", cards.length === 1 && cards[0].id === "q1" && cards[0].inBlock, JSON.stringify(cards.map((c) => [c.id, c.inBlock])));
  ok("an answered card's anchor on a statement is no card", cardsOn('<li id="q76">the page follows the template</li>').length === 0);
}

console.log("\n=== hand-made — no card on a page that is not in the record (the PreToolUse hook)");
{
  const before = readFileSync(page, "utf8");
  const forged = cardHtml({ id: "q99", title: "a card typed by hand", card: records[0].card }, "");
  const after = before.replace("</section>\n<section id=\"s3\"", `${forged}\n</section>\n<section id="s3"`);
  const red = handMadeCards(before, after, records);
  ok("[MKT.SCRIPTS.395] red: a card with no record fails, in the hook's words, naming it with a capital", red.some((line) => line === "Q99 has no record: raise it with `workstream decision raise`"), red.join(" | "));
  const copied = before.replace("</section>\n<section id=\"s3\"", `${cardHtml(records[0], "")}\n</section>\n<section id="s3"`);
  ok("red: a recorded card copied outside the block fails", handMadeCards(before, copied, records).some((line) => /Q1's card stands outside the open block/.test(line)));
  ok("green: a write that adds no card passes", handMadeCards(before, before.replace("<p>the probe</p>", "<p>the probe, said better</p>"), records).length === 0);
  const verdict = checkQuestions({ tool_name: "Write", cwd: root, tool_input: { file_path: page, content: after } });
  ok("red: the hook's check refuses that write", verdict?.deny?.includes("Q99 has no record"), JSON.stringify(verdict));
  const edit = checkQuestions({ tool_name: "Edit", cwd: root, tool_input: { file_path: page, old_string: "<h4 id=\"c1\">The probe</h4>", new_string: "<h4 id=\"c1\">The probe, renamed</h4>" } });
  ok("green: an edit elsewhere on the page passes", edit === null, JSON.stringify(edit));
}

console.log("\n=== on-page — no open record without its card on the approach page (state check)");
{
  const good = readFileSync(page, "utf8");
  ok("green: the raised card stands on the approach page", openWithoutCard(ws, records).length === 0);
  writeFileSync(page, good.replace(/<div class="sds-open">[\s\S]*?<div class="sds-recommended">[\s\S]*?<\/div>\n\s*<\/div>\n/, ""));
  const red = openWithoutCard(ws, records);
  ok("red: an open record whose card was taken off fails", red.includes("Q1 is open and its card is not on approach.html"), red.join(" | "));
  writeFileSync(page, good);
  ok("green: the card back, it passes", openWithoutCard(ws, records).length === 0);
}

console.log("\n=== same — each page's card equal to its record's (state check)");
{
  ok("green: the preview's card is its record's", cardsDiffer(ws, records).length === 0, cardsDiffer(ws, records).join(" | "));
  const good = readFileSync(preview, "utf8");
  writeFileSync(preview, good.replace("It costs less.", "It costs less, and reads better."));
  const red = cardsDiffer(ws, records);
  ok("red: a preview's card drifting from its record fails", red.includes("notes/N001/preview.html's Q1 differs from its record"), red.join(" | "));
  writeFileSync(preview, good);
  ok("green: the card rendered again, it passes", cardsDiffer(ws, records).length === 0);
  const answered = cli(root, ["workstream", "decision", "answer", "031/q1", "--key", "A", "--words", "Q1 - A"]);
  ok("an answer takes the card off both pages", answered.code === 0 && /Q1 · answered A · off 2 pages · owed: N001's construct in What, its Log line/.test(answered.out), answered.out);
  const after = readQuestions(ws);
  ok("green: nothing differs once the card is off every page", cardsDiffer(ws, after).length === 0 && openWithoutCard(ws, after).length === 0, cardsDiffer(ws, after).join(" | "));
  writeFileSync(page, readFileSync(page, "utf8").replace("<!-- /spn:region -->\n</section>\n</div>", `${cardHtml(after[0], "  ")}\n  <!-- /spn:region -->\n</section>\n</div>`));
  ok("red: an answered card left in Open fails", cardsDiffer(ws, after).includes("Q1 is answered and its card still stands on approach.html"), cardsDiffer(ws, after).join(" | "));
}

console.log("\n=== shownIn is read for open cards only (state check)");
{
  const gone = "notes/N001/removed-preview.html";
  const clean = readQuestions(ws);
  const answeredNaming = [{ ...clean[0], state: "answered", shownIn: [gone] }];
  ok("green: an answered card naming a page that is gone leaves no finding",
    !cardsDiffer(ws, answeredNaming).some((line) => line.includes(gone)), cardsDiffer(ws, answeredNaming).join(" | "));
  const openNaming = [{ ...clean[0], state: "open", shownIn: [gone] }];
  ok("red: an open card naming a page that is gone is still a finding",
    cardsDiffer(ws, openNaming).includes(`${gone} is named by a card's \`shownIn\` and is not there`), cardsDiffer(ws, openNaming).join(" | "));
}

console.log("\n=== a preview's Open follows the records on every write");
{
  // The template's Open, as `arc edit` copies it into a new preview: the block's markers around slots.
  const templateOpen = [
    `<section id="s5" data-block="reasons">`,
    `  <!-- spn:region {"type":"GENERATED","kind":"open","by":"workstream question show"} -->`,
    `  <div class="sds-section-head"><h2>Open &mdash; Q{{n}} &middot; Q{{n}}</h2></div>`,
    `  <div class="sds-open"><h4 id="q{{n}}">Q{{n}} &middot; {{The question}}</h4></div>`,
    `  <!-- /spn:region -->`,
    `</section>`,
  ].join("\n");
  const bare = readFileSync(preview, "utf8");
  ok("the preview holds no Open once its last card is answered", !bare.includes('"kind":"open"'));
  writeFileSync(preview, bare.replace(/<\/div>\s*$/, `${templateOpen}\n</div>\n`));
  writePreviewStatus(ws);
  const cleared = readFileSync(preview, "utf8");
  ok("[MKT.HOOKS.83] red first: a workstream write drops the template's empty Open from a preview no card is shown on",
    !cleared.includes('"kind":"open"') && !cleared.includes("{{"), cleared.slice(-400));
  put(root, "card2.json", JSON.stringify({ ...CARD, title: "a second probe" }));
  cli(root, ["workstream", "decision", "raise", "--kind", "QUESTION", "031/N001", "--file", "card2.json"]);
  cli(root, ["workstream", "decision", "show", "031/q2", "--in", "notes/N001/preview.html"]);
  writePreviewStatus(ws);
  const kept = readFileSync(preview, "utf8");
  ok("[MKT.HOOKS.83] green: a preview showing an open card keeps its Open through the same write",
    kept.includes('"kind":"open"') && cardsOn(kept).some((card) => card.id === "q2"), JSON.stringify(cardsOn(kept).map((card) => card.id)));
}

console.log("\n=== a card that asks how the work runs is refused at raise, unless the workstream changes the agent");
{
  const RUNS = { ...CARD, title: "Discard the develop baseline?", options: [{ key: "A", does: "Keep the baseline", costs: "little", leaveIt: true }, { key: "B", does: "Take the baseline again", costs: "more" }] };
  // A workstream like 035: its arc reaches spn-x only, even in the builder's workspace.
  const plain = await dataWorkspace("questions-baseline");
  put(plain.root, "runs.json", JSON.stringify(RUNS));
  const refused = cli(plain.root, ["workstream", "decision", "raise", "--kind", "QUESTION", "031/N001", "--file", "runs.json"], { SPN_DEVEX_AGENT_WORKSPACE: plain.root });
  ok("[MKT.HOOKS.311] the baseline card is refused at raise in a workstream whose arc does not reach the marketplace",
    refused.code !== 0 && refused.out.includes("it asks how the work runs") && readQuestions(plain.ws).length === 0, refused.out);
  put(plain.root, "card.json", JSON.stringify(CARD));
  const goalAgain = cli(plain.root, ["workstream", "decision", "raise", "--kind", "QUESTION", "031/N001", "--file", "card.json"], { SPN_DEVEX_AGENT_WORKSPACE: plain.root });
  ok("[MKT.HOOKS.311] a card about a goal is raised in the same workstream", goalAgain.code === 0 && /^Q1 · open/.test(goalAgain.out), goalAgain.out);

  // A design card in a builder workstream with an arc in spn-claude-marketplace.
  const row = (id, repo) => ({ id, parent: "N001", title: `row ${id}`, kind: "change", repo, work: "CODE", blockedBy: [], touches: [`marketplace:${id}`], state: "waiting" });
  const builder = await dataWorkspace("questions-builder", { rows: [row("1", "spn-claude-marketplace")] });
  put(builder.root, "runs.json", JSON.stringify(RUNS));
  const design = cli(builder.root, ["workstream", "decision", "raise", "--kind", "QUESTION", "031/N001", "--file", "runs.json"], { SPN_DEVEX_AGENT_WORKSPACE: builder.root });
  ok("[MKT.HOOKS.312] a design card is raised in a builder workstream with an arc in spn-claude-marketplace", design.code === 0 && /^Q1 · open/.test(design.out), design.out);
  const outside = await dataWorkspace("questions-outside", { rows: [row("1", "spn-claude-marketplace")] });
  put(outside.root, "runs.json", JSON.stringify(RUNS));
  const away = cli(outside.root, ["workstream", "decision", "raise", "--kind", "QUESTION", "031/N001", "--file", "runs.json"], { SPN_DEVEX_AGENT_WORKSPACE: "" });
  ok("[MKT.HOOKS.312] the same arc outside the builder's workspace is still refused", away.code !== 0 && away.out.includes("it asks how the work runs"), away.out);
}

console.log("\n=== MKT.SCRIPTS.485 — the ideate arc's preview and work folder are read as a numbered arc's are");
{
  const role = await dataWorkspace("questions-ideate");
  const { arcData, PREVIEW } = await import("../../../helpers/workstream-fixture.mjs");
  const base = join(role.ws, "notes", "ideate");
  mkdirSync(join(role.ws, "arcs", "ideate"), { recursive: true });
  mkdirSync(join(base, "work"), { recursive: true });
  writeFileSync(join(role.ws, "arcs", "ideate", "state.json"), JSON.stringify({ ...arcData(), arc: "ideate", subject: "ideate", title: "the ideate arc", status: "PROPOSED", rows: [] }, null, 2));
  writeFileSync(join(base, "preview.html"), PREVIEW);
  writeFileSync(join(base, "work", "architect.md"), "The architect's whole words.\n");
  const forged = cardHtml({ id: "q99", title: "a card typed by hand", card: records[0].card }, "");
  const content = `${PREVIEW}${forged}\n`;
  const verdict = checkQuestions({ tool_name: "Write", cwd: role.root, tool_input: { file_path: join(base, "preview.html"), content } });
  ok("red: [MKT.SCRIPTS.485] a card typed by hand into `notes/ideate/preview.html` is judged as an arc preview and refused", verdict?.deny?.includes("Q99 has no record"), JSON.stringify(verdict));
  await writeRolePageParts(role.ws, ["ideate"]);
  cli(role.root, ["docs", "cycles", "write", "031"]);
  const fresh = { ...CARD, views: [{ lens: "Architect", text: "Keep it in one place.", made: "FRESH", words: "notes/ideate/work/architect.md" }] };
  put(role.root, "fresh.json", JSON.stringify(fresh));
  const raisedFresh = cli(role.root, ["workstream", "decision", "raise", "--kind", "QUESTION", "031/ideate", "--file", "fresh.json"]);
  ok("green: [MKT.SCRIPTS.485] a FRESH view's words file under `notes/ideate/work/` resolves", raisedFresh.code === 0 && /^Q1 · open/m.test(raisedFresh.out) && !/has no words file|words file .*(not found|resolves to nothing)/.test(raisedFresh.out), raisedFresh.out);
}

console.log(failed ? `\n  ${failed} of ${total} FAILED — questions` : `\n  all ${total} passed — questions`);
process.exit(failed ? 1 : 0);
