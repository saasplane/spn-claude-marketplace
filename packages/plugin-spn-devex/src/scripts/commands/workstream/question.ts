// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § Questions are records, and every card is one rendered
//           RULE.DEVEX.WORKSPACE.486, a question is named Q<n> and a suggestion S<n>, with a capital letter, wherever a person reads it
//           RULE.DEVEX.WORKSPACE.491 and .492, a proposal starts from the construct that exists, and its views are fresh and on record; RULE.DEVEX.AGENT.168
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
// Input takes either case (`q28`, `Q28`, `036/Q28`); a stored id stays lowercase and everything printed or logged names the card with the capital.
//
//   spn-devex workstream question list [<workstream>] [--state open|answered|withdrawn|all] [--every]
//   spn-devex workstream question raise <workstream>/<arc> --file card.json
//   spn-devex workstream question show Q<n> --in <notes/<arc>/arc.html>
//   spn-devex workstream question brief <workstream>/Q<n>
//   spn-devex workstream question answer Q<n> --key A --words "…" [--entries E7,E9]
//   spn-devex workstream question cite Q<n> --entries E7,E9|none
//   spn-devex workstream question land Q<n> --in <doc>[#line]      the line of the docs that took the answer (RULE.DEVEX.WORKSPACE.676)
//   spn-devex workstream question withdraw Q<n> --words "…"
//
// The only writers of `questions.jsonl`. Each write renders every page's `open` block from the
// records, so a card is the same wherever it stands and leaves every page in the same write.
// An answer given `--entries` is settled in the one call: the answer folded into the arc's What, the card cited in
// those entries of the sheet, and each go plan that holds the arc written again. It refuses only entries the sheet
// does not hold, and names all of them at once. `--entries none` records that the answer changes no repository file, and
// `cite` does the same for a card answered earlier: the sheet check accepts a card cited in an entry or recorded as none.
//
// `list` reads and never writes. A window is bound to its own workstreams (RULE.DEVEX.WORKSPACE.236), so with no workstream named it
// lists the ones this window owns, the same set the hooks mark `(owned)` (`windowWorkstreams`), and scans every workstream only when
// told to with `--every`.

import { readFileSync, writeFileSync } from "node:fs";
import { basename, resolve } from "node:path";
import { type Action, FLAG, VALUE, UsageFault, readAddress, readWords } from "../../../../../plugin-support-lib/src/lib/command.ts";
import {
  approachOf, arcIdsOf, findWorkstream, fromWorkstream, inline, logEvent, now, questionsFileOf, readArc, readQuestions, readSheet, resolveRef, sheetFileOf, whatEntryOf,
  workspaceOf, workstreamsOf, writeJsonl, writeOpenBlocks, writeWhole,
} from "../../lib/workstream.ts";
import { readGo } from "../../lib/go-plan.ts";
import { isFile } from "../../lib/payload.ts";
import { PANELS_BLIND, raiseFaults, runningWorkFault } from "../../checks/questions.ts";
import { panelsVisible } from "../../checks/split-plan.ts";
import { QUESTION_ID, RECORD_VERSION, cardFaults, cardId, cardName, type Card, type Question } from "../../lib/workstream-schema.ts";
import { precedentLines } from "../../lib/precedent.ts";
import { windowWorkstreams } from "../../lib/window.ts";
import { loopEvent } from "../../lib/loop-log.ts";
import { workspaceRoot } from "../../../../../plugin-support-lib/src/lib/timing.ts";
import { afterWrite, arcNamed, arcSignatures, listOf, refreshIfMoved, typed } from "./_shared.ts";
import { actions as goActions } from "./go.ts";

export const describe = "a question card, from raised to answered or withdrawn: the record and every page's Open";

/** The next question number: one past the highest the records hold or the approach page carries as an anchor. */
export function nextQuestionId(records: readonly Question[], page: string): string {
  const numbers = [...records.map((one) => Number(one.id.slice(1))),
    ...[...page.matchAll(/\bid="q(\d+)"/g)].map((found) => Number(found[1]))];
  return `q${Math.max(0, ...numbers) + 1}`;
}

/** The record a reference names, and its workstream. */
function recordNamed(ref: string | undefined): { ws: string; records: Question[]; record: Question } {
  if (!ref) throw new UsageFault("needs a question, as `Q<n>` or `<workstream>/Q<n>`.");
  const address = readAddress(cardId(ref));
  const { ws, id } = typed(() => resolveRef(address.workstream ? `${address.workstream}/${address.id}` : address.id, (folder, question) => readQuestions(folder).some((one) => one.id === question)));
  if (!QUESTION_ID.test(id)) throw new UsageFault(`reads \`${id}\` as no question — a question is \`Q<n>\`.`);
  const records = readQuestions(ws);
  const record = records.find((one) => one.id === id);
  if (!record) throw new UsageFault(`finds no ${cardName(id)} in ${basename(ws)}'s questions.jsonl.`);
  return { ws, records, record };
}

/** The pages a card stands on: the approach page, and each preview it is shown in. */
const pagesOf = (record: Question): number => 1 + record.shownIn.length;

function finish(ws: string, records: Question[]): string[] {
  writeJsonl(questionsFileOf(ws), records);
  const { skipped } = writeOpenBlocks(ws, records);
  return [...skipped.map((line) => `! ${line}`), ...afterWrite(ws)];
}

/** What a card's What may cite: a file and line (`scripts/commands/workstream/question.ts:68`) or a fact id (`f9`). */
const CITATION = /[\w./-]+\.\w+:\d+|(?<![\w`])f\d+\b/;

/** The refusal of a What that cites nothing: the rule in plain words, one example, and the plugin's own reference. */
const UNCITED = "refuses a card whose What cites nothing it read. Add the file and line, or a fact id, for what the card says about today, " +
  "for example `scripts/commands/workstream/question.ts:68` or `f9`. " +
  "The rule: refs/devex/workspace/docs/decision-cards.md, A card is only for what the rules leave open.";

function raise(args: string[]): number {
  const words = readWords(args, { file: VALUE });
  const [ref, ...more] = words.paths;
  if (more.length) throw new UsageFault("takes one arc.");
  const { ws, arc } = arcNamed(ref);
  const file = words.value("file");
  if (!file) throw new UsageFault("needs `--file card.json`: the card with its title.");
  let card: Card & { title?: string };
  try { card = JSON.parse(readFileSync(resolve(file), "utf8")); } catch { throw new UsageFault(`reads no JSON at \`${file}\`.`); }
  const faults = [...(typeof card.title === "string" && card.title.trim() ? [] : ["the card has no `title`"]), ...cardFaults(card)];
  if (faults.length) throw new UsageFault(`refuses a card with a part missing: ${faults.join("; ")}.`);
  if (!CITATION.test(card.what ?? "")) throw new UsageFault(UNCITED);
  // A CARD RAISED NOW CARRIES THE FIELDS OF RULES 491 AND 492; a record read never needs them.
  const root = workspaceOf();
  // THE LOOKUP RUNS HERE, so what is already answered is the command's finding and never a line the agent types.
  const found = precedentLines(root, [card.title, card.what].filter(Boolean).join(" "), 5, true);
  const raised = raiseFaults(ws, arc, card, root);
  if (raised.faults.length) for (const line of found) console.log(line);
  if (raised.faults.length) throw new UsageFault(`refuses a card that leaves out what a proposal starts from: ${raised.faults.join("; ")}.`);
  card.signs = raised.signs;
  if (root && !panelsVisible(root) && card.views.some((view) => view.made === "FRESH")) console.log(PANELS_BLIND);
  const running = runningWorkFault(ws, card.title ?? "", (card.options ?? []).map((option) => option.does));
  if (running) throw new UsageFault(running);
  const records = readQuestions(ws);
  const page = approachOf(ws);
  const id = nextQuestionId(records, page ? readFileSync(page, "utf8") : "");
  const { title, ...rest } = card;
  // THE WINDOW THAT RAISES A CARD IS RECORDED, so the Stop hook puts the card to that window and no other.
  // Claude Code gives every command its window's session id; run by hand, there is none and nothing is recorded.
  const raiser = (process.env.CLAUDE_CODE_SESSION_ID ?? "").trim();
  const record: Question = { v: RECORD_VERSION, id, arc, title: title!, state: "open", raised: now(), ...(raiser ? { raisedBy: raiser } : {}), shownIn: [],
    card: { why: rest.why, what: rest.what, viewsLead: rest.viewsLead, views: rest.views, options: rest.options, recommended: rest.recommended,
      nearest: rest.nearest, signs: rest.signs, others: rest.others, ...(rest.noLeaveIt ? { noLeaveIt: rest.noLeaveIt } : {}),
      ...(rest.about ? { about: rest.about } : {}), ...(rest.preview ? { preview: rest.preview } : {}), ...(rest.settled ? { settled: rest.settled } : {}) }, answer: null };
  records.push(record);
  const lines = finish(ws, records);
  if (readArc(ws, arc)) logEvent(ws, arc, "question", null, `${cardName(id)} raised · ${title}`);
  // A CARD RAISED IS ON THE LOOP STREAM (discuss): its name and the arc, never its words.
  loopEvent(workspaceRoot(process.cwd()), raiser || undefined, `${ws.split("/").pop() ?? ws}/${arc}`, { step: "discuss", event: "card-raised", kind: cardName(id) });
  const open = records.filter((one) => one.state === "open").map((one) => cardName(one.id)).join(" · ");
  console.log(`${cardName(id)} · open · ${page ? basename(page) : "approach.html"} Open — ${open}`);
  for (const line of lines) console.log(line);
  return 0;
}

/**
 * A fresh view's brief, written from the card's why, what, nearest construct and signs (RULE.DEVEX.WORKSPACE.492): the problem and the
 * constraints first, no options, and the line that says the proposals come after the view has answered.
 */
export function briefOf(workstream: string, record: Question): string {
  const card = record.card;
  const signs = Array.isArray(card.signs) && card.signs.length ? card.signs.join(", ") : "none declared";
  return [
    `You are one fresh view on ${workstream}/${record.arc}, ${cardName(record.id)}: ${record.title}`,
    "",
    "The problem",
    card.why,
    "",
    "What is true today, and the constraints",
    card.what,
    "",
    `The nearest existing construct: ${card.nearest ?? "none named"}`,
    `Signs of complexity: ${signs}`,
    "",
    "Answer first, before anything else: is the premise true, and what would make the question unnecessary? Say where you checked in the code or the book.",
    "",
    "Say from your lens and the construct above what you would build and where it would live. Write your whole words, then keep them in " +
      `${workstream}/notes/${record.arc}/work/.`,
    "The proposals are not in this brief. They come by message after your first answer; read them then and say where they differ from yours.",
  ].join("\n");
}

function brief(args: string[]): number {
  const words = readWords(args, {});
  const [ref, ...more] = words.paths;
  if (more.length) throw new UsageFault("takes one question.");
  const { ws, record } = recordNamed(ref);
  console.log(briefOf(basename(ws), record));
  return 0;
}

function show(args: string[]): number {
  const words = readWords(args, { in: VALUE });
  const [ref, ...more] = words.paths;
  if (more.length) throw new UsageFault("takes one question.");
  const { ws, records, record } = recordNamed(ref);
  const target = words.value("in");
  if (!target) throw new UsageFault("needs `--in <notes/<arc>/arc.html>`.");
  const path = isFile(resolve(target)) ? resolve(target) : resolve(ws, target);
  const rel = fromWorkstream(ws, path);
  if (!/^notes\/(?:N\d+[a-z]?|ideate|follow-ups)\/(?:arc|preview)\.html$/.test(rel) || !isFile(path)) throw new UsageFault(`shows a card on an arc's page, \`notes/<arc>/arc.html\`, and \`${target}\` is none.`);
  if (record.state !== "open") throw new UsageFault(`shows an open card, and ${cardName(record.id)} is ${record.state}.`);
  if (!record.shownIn.includes(rel)) record.shownIn.push(rel);
  const lines = finish(ws, records);
  console.log(`${cardName(record.id)} · shown in ${record.shownIn.length} preview${record.shownIn.length === 1 ? "" : "s"}`);
  for (const line of lines) console.log(line);
  return 0;
}

/** The answer written into the arc's What entry, as a paragraph before the entry ends; false where What holds no entry for the arc. */
function foldIntoWhat(ws: string, record: Question, key: string | null, said: string): boolean {
  const page = approachOf(ws);
  if (!page) return false;
  const text = readFileSync(page, "utf8");
  const entry = whatEntryOf(text, record.arc);
  if (!entry) return false;
  let cut = entry.to;
  while (cut > entry.from && /\s/.test(text[cut - 1])) cut -= 1;
  writeWhole(page, `${text.slice(0, cut)}\n  <p>${cardName(record.id)}${key ? ` ${key}` : ""}: ${inline(said)}</p>${text.slice(cut)}`);
  return true;
}

/** The sheet's entries the card is cited in. */
function citeInEntries(ws: string, arc: string, id: string, key: string | null, entries: string[]): void {
  const sheet = readSheet(ws, arc);
  if (!sheet) return;
  for (const entry of sheet.entries) {
    if (!entries.includes(entry.id) || entry.decidedBy.some((text) => new RegExp(`\\b${id}\\b`, "i").test(text))) continue;
    entry.decidedBy.push(`${cardName(id)}${key ? ` ${key}` : ""}`);
  }
  writeWhole(sheetFileOf(ws, arc), `${JSON.stringify(sheet, null, 2)}\n`);
}

/** Every go plan whose scope holds the arc, written again from the sheets as the answer left them. */
function writeGoAgain(ws: string, arc: string): string[] {
  const said: string[] = [];
  for (const lead of arcIdsOf(ws)) {
    let plan;
    try { plan = readGo(ws, lead); } catch { continue; }
    if (!plan || !plan.scope.includes(arc)) continue;
    const before = console.log;
    const held: string[] = [];
    console.log = (...parts: unknown[]) => { held.push(parts.join(" ")); };
    try { goActions.write.run([`${basename(ws)}/${lead}`, "--scope", plan.scope.join(",")]); } finally { console.log = before; }
    said.push(...held.map((line) => `go ${lead}: ${line}`));
  }
  return said;
}

/** Refuses every entry the arc's sheet does not hold, naming all of them at once. */
function heldEntries(ws: string, arc: string, cited: string[]): void {
  const held = new Set((readSheet(ws, arc)?.entries ?? []).map((entry) => entry.id));
  const absent = cited.filter((id) => !held.has(id));
  if (absent.length) throw new UsageFault(`finds no ${absent.join(", ")} in ${arc}'s sheet: ${held.size ? `it holds ${[...held].join(" · ")}` : "it holds no entry"}. Nothing was recorded.`);
}

const citedLine = (cited: string[]): string => (cited.length ? `cited in ${cited.join(", ")}` : "changes no repository file");

/** An answered card cited in entries of its arc's sheet, or recorded as changing no repository file; the go written again. */
function cite(args: string[]): number {
  const words = readWords(args, { entries: VALUE });
  const [ref, ...more] = words.paths;
  if (more.length) throw new UsageFault("takes one question.");
  const { ws, records, record } = recordNamed(ref);
  if (record.state !== "answered" || !record.answer) throw new UsageFault(`cites an answered card, and ${cardName(record.id)} is ${record.state}.`);
  const cited = listOf(words, "entries");
  if (!cited) throw new UsageFault("needs `--entries E7,E9`, or `--entries none` for an answer that changes no repository file.");
  heldEntries(ws, record.arc, cited);
  record.answer.entries = [...new Set([...(record.answer.entries ?? []), ...cited])];
  const lines = finish(ws, records);
  if (cited.length) citeInEntries(ws, record.arc, record.id, record.answer.key ?? null, cited);
  if (readArc(ws, record.arc)) logEvent(ws, record.arc, "cited", null, `${cardName(record.id)} · ${citedLine(cited)}`);
  console.log([`${cardName(record.id)} · ${citedLine(cited)}`, ...writeGoAgain(ws, record.arc)].join(" · "));
  for (const line of lines) console.log(line);
  return 0;
}

/** `question land Q<n> --in <doc>[#line]`: record the document and line that took an answered card. */
function land(args: string[]): number {
  const words = readWords(args, { in: VALUE });
  const [ref, ...more] = words.paths;
  if (more.length) throw new UsageFault("takes one question.");
  const { ws, records, record } = recordNamed(ref);
  if (record.state !== "answered" || !record.answer) throw new UsageFault(`records where an answered card landed, and ${cardName(record.id)} is ${record.state}.`);
  const where = words.value("in");
  if (!where || !where.trim()) throw new UsageFault("needs `--in <doc>[#line]`: the document, and the line, that states the answer.");
  record.answer.landedIn = where.trim();
  finish(ws, records);
  console.log(`${cardName(record.id)} · landed in ${record.answer.landedIn}`);
  return 0;
}

function settle(args: string[], state: "answered" | "withdrawn"): number {
  const words = readWords(args, state === "answered" ? { key: VALUE, words: VALUE, entries: VALUE, "landed-in": VALUE } : { words: VALUE });
  const [ref, ...more] = words.paths;
  if (more.length) throw new UsageFault("takes one question.");
  const { ws, records, record } = recordNamed(ref);
  if (record.state !== "open") throw new UsageFault(`settles an open card, and ${cardName(record.id)} is ${record.state}.`);
  const said = words.value("words");
  if (!said) throw new UsageFault("needs `--words \"…\"`: your words, as you gave them.");
  const key = state === "answered" ? words.value("key") : null;
  if (state === "answered" && (!key || !record.card.options.some((option) => option.key === key)))
    throw new UsageFault(`needs \`--key\`, one of ${record.card.options.map((option) => option.key).join(" · ")}.`);
  const cited = state === "answered" ? listOf(words, "entries") : null;
  if (cited) heldEntries(ws, record.arc, cited);
  const off = pagesOf(record);
  const before = arcSignatures(ws);
  record.state = state;
  const landed = state === "answered" ? words.value("landed-in") : null;
  record.answer = { key, words: said, at: now(), ...(cited ? { entries: cited } : {}), ...(landed ? { landedIn: landed } : {}) };
  const lines = finish(ws, records);
  if (readArc(ws, record.arc)) logEvent(ws, record.arc, state, null, `${cardName(record.id)}${key ? ` ${key}` : ""} · ${said}`);
  const refreshed = refreshIfMoved(ws, before);
  const settled: string[] = [];
  if (cited) {
    const folded = foldIntoWhat(ws, record, key, said);
    citeInEntries(ws, record.arc, record.id, key, cited);
    settled.push(folded ? `folded into ${record.arc}'s What` : `! ${record.arc} has no What entry to fold into — fold the answer into the construct of What that tells it`, citedLine(cited));
    settled.push(...writeGoAgain(ws, record.arc));
  }
  const owed = state === "answered" ? (cited ? "" : `owed: ${record.arc}'s construct in What, its Log line`) : "owed: its Log line";
  console.log(`${[`${cardName(record.id)} · ${state}${key ? ` ${key}` : ""} · off ${off} page${off === 1 ? "" : "s"}`, ...refreshed.said, ...settled, ...(owed ? [owed] : [])].join(" · ")}`);
  for (const line of [...refreshed.lines, ...lines]) console.log(line);
  return 0;
}

/** The states `list` reads, and `all`. Open is the default. */
const LIST_STATES = ["open", "answered", "withdrawn", "all"] as const;

/**
 * The cards of the window's own workstreams, or of the one named, in one state: one line each, its id, its arc, its title and the
 * day it was raised. With no workstream named and no `--every`, it reads only the workstreams this window owns, and where it owns
 * none it says so in one line rather than scanning the others.
 */
function list(args: string[]): number {
  const words = readWords(args, { state: [...LIST_STATES], every: FLAG });
  if (words.paths.length > 1) throw new UsageFault("takes one workstream at most.");
  const every = words.given("every");
  if (every && words.paths.length) throw new UsageFault("takes a workstream or `--every`, never both.");
  const state = words.value("state") ?? "open";
  const root = workspaceOf();
  let folders: string[];
  if (words.paths.length) {
    const ws = findWorkstream(words.paths[0], root);
    if (!ws) throw new UsageFault(`finds no workstream \`${words.paths[0]}\`.`);
    folders = [ws];
  } else {
    if (!root) throw new UsageFault("finds no workspace here, so it has no workstream to read — name one.");
    if (every) folders = workstreamsOf(root);
    else {
      const session = (process.env.CLAUDE_CODE_SESSION_ID ?? "").trim() || undefined;
      folders = windowWorkstreams(root, session).map((name) => findWorkstream(name, root)).filter((ws): ws is string => ws !== null);
      if (!folders.length) {
        console.log("this window owns no open workstream, so no questions are listed: name a workstream, or pass --every to read every open and backlog one");
        return 0;
      }
    }
  }
  for (const ws of folders) {
    const cards = readQuestions(ws).filter((one) => state === "all" || one.state === state);
    console.log(`${basename(ws)} · ${cards.length} ${state === "all" ? "" : `${state} `}question(s)`);
    for (const card of cards)
      console.log(`  ${cardName(card.id)} · ${card.arc} · ${card.title} · raised ${(card.raised ?? "").slice(0, 10)}${state === "all" ? ` · ${card.state}` : ""}`);
  }
  return 0;
}

export const actions: Record<string, Action> = {
  list: { describe: "list the cards of this window's own workstreams, or of the one named, in one state; --every reads every open and backlog workstream", usage: "[<workstream>] [--state open|answered|withdrawn|all] [--every]", run: list },
  raise: { describe: "raise a card: the next number, the record, the card in the approach page's Open", usage: "<workstream>/<arc> --file card.json (the card holds why, what, viewsLead, views, options, recommended, nearest, signs, others, about, preview and settled)", run: raise },
  brief: { describe: "print a fresh view's brief from the card: the problem and the constraints first, no options, the proposals to follow", usage: "<workstream>/Q<n>", run: brief },
  show: { describe: "show an open card on an arc's page, in its Open", usage: "Q<n> --in <notes/<arc>/arc.html>", run: show },
  answer: { describe: "answer a card in your words; it leaves every Open; with --entries, folded into the What, cited, and the go written again", usage: "Q<n> --key <option> --words \"…\" [--entries E7,E9]", run: (args) => settle(args, "answered") },
  land: { describe: "record the document and line that took an answered card (RULE.DEVEX.WORKSPACE.676)", usage: "Q<n> --in <doc>[#line]", run: land },
  cite: { describe: "cite an answered card in entries of its arc's sheet, or record with none that it changes no repository file; the go written again", usage: "Q<n> --entries E7,E9|none", run: cite },
  withdraw: { describe: "withdraw a card in your words; it leaves every Open", usage: "Q<n> --words \"…\"", run: (args) => settle(args, "withdrawn") },
};
