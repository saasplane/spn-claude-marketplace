#!/usr/bin/env node
// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § Session names.
// The chapter is the source of truth. A rule change is edited there first, then here, in the same change.
//
// What a session is called (RULE.DEVEX.WORKSPACE.222): the hook for `UserPromptSubmit`. The design and
// its reasons are in `docs/04-capabilities/01-devex/plugin-spn-devex/02-hooks.md` § A session is
// named for the workstream and the arc it works on.
//
//   none        the prompt binds no workstream: nothing is printed, and Claude Code's own name stays
//   workstream  the prompt names exactly one workstream folder that exists, and nothing is recorded
//               for the session: the folder's name, `020-agent-workstream-improvements`
//   arc         the prompt holds a handover block whose `continue:` line names a workstream that
//               exists and an arc of it: the workstream's number, the arc's number and the subject
//               from `arcs/N<nnn>/state.json`: `020-N011 artifacts-by-domain`
//
// A handover's `also open:` names other workstreams that are open beside it, as its own line or inside
// the `continue:` value. Those are recorded as visited, never owned, so the window is not asked to carry
// another window's cards; only what `continue:` names before it is this window's own.
//
// THE AREA A PROMPT TOUCHES brings its views and its skill before the agent answers (S48, RULE.DEVEX.AGENT.177): a site
// page, docs, apps code, the estate or the direction of the work each name the lens map's views and the skill to bring
// (`domainsOf`), said to the agent with the prompt and kept for the window, so the reply check can send back a shape proposed
// without them.
//
// WHILE A GO RUNS, one prompt in every 20 minutes also carries the heartbeat (`heartbeatReminder`, RULE.DEVEX.WORKSPACE.499).
//
// WHILE A GO RUNS, every prompt also carries the mid-run reminder to the agent (`midRunReminder`): a go of the
// window's workstreams with a part running or ready.
//
// A handover's `do not touch:` line, and the lines indented under it, name no workstream for binding: what it says not to
// touch is another window's work (`withoutDoNotTouch`).
//
// THE DEVELOPER'S WORDS FOR PRESENCE are read on every prompt (`hearDeveloper`): away, watching, back, and "stay" for the
// window check; the stamp it leaves is the time of the last message (`lib/presence.ts`). It hears only the developer: a prompt the
// harness delivers (`deliveredPrompt`: a helper's report, another session's message, a compaction summary) sets nothing, stamps
// nothing and is not read for "stay". A developer message that flips AWAY back to PRESENT brings one line (`backLine`): grants
// given while away have lapsed.
//
// A handover names its workstream by the folder or by the number: `025-partner-web, N011` and
// `025 · N011` name the same workstream, because a number is never given to a second workstream. A
// prompt with no handover binds a workstream only by its folder's name, because a three-digit number
// in ordinary text is too often something else.
//
// IT NEVER FAILS A PROMPT. Every error ends in exit 0 with nothing on stdout, and it starts no other
// program.

import { openRecordWorkstreams } from "../lib/record-gates.ts";
import { HANDOVER_HEAD } from "../lib/handover-form.ts";
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { eventWorkspace, isDir, readPayload, runAlone, type Payload } from "../lib/payload.ts";
import { ARCS, DEVEX, WORKSTREAM_STATES, workstreamsDir } from "../../../../plugin-support-lib/src/lib/docs-tree.ts";
import { sessionDir } from "../../../../plugin-support-lib/src/lib/debug-store.ts";
import { begin, end, span, tagsOf } from "../../../../plugin-support-lib/src/lib/timing.ts";
import { WORKSTREAM_NAME, handoverLines } from "./stop.ts";
import { releaseGoOf, runbookFor, runbookLine } from "../lib/runbooks.ts";
import { ARC_AFTER, ARC_PART, opensWithWorkstream, workstreamFolder, workstreamOfNumber, workstreamsOfLine } from "../lib/handover-continue.ts";
import { isBuilderWorkspace } from "../lib/builder.ts";
import { askLineOf } from "../lib/reply-kinds.ts";
import { alreadyTold, bindNamed, bindVisited, deskReviewOf, heartbeatDue, noteStay, patchOf, readWindow, setWork, windowSet, noteTurn } from "../lib/window.ts";
import { clockLine, deliveredPrompt, nextState, presenceWords, readNode, stampMessage, staysInWindow, writeState } from "../lib/presence.ts";
/** An arc as a handover text writes it: `N011`, `ideate` or `follow-ups`, not inside a longer word or a folder name. */
const ARC_NAME = new RegExp(`(?<![\\w-])(?:${ARC_PART})(?![\\w-])`);
import { goStandings } from "./orientation.ts";
import { recordGos, type RecordGo } from "../lib/record-lifecycle.ts";
import { heldRecords } from "../lib/held-records.ts";
import { hearMachineFree } from "../lib/machine-free.ts";
import { domainsFile, type DomainViews } from "../lib/domains.ts";

/** What a session is called, and which of the two forms the name has. */
export type SessionName = { name: string; form: "workstream" | "arc" };

const STATE_FILE = "state.json";

const everyWorkstreamName = (): RegExp => new RegExp(WORKSTREAM_NAME.source, "g");



/** Where a handover names the other open workstreams, as a line of its own or inside `continue:`. */
const ALSO_OPEN = /\balso open\s*:/i;

/** The part of a `continue:` value that names this window's work: everything before an `also open:` in it. */
function continuedPart(next: string): string {
  const at = next.search(ALSO_OPEN);
  return at < 0 ? next : next.slice(0, at);
}

/**
 * The workstreams a handover names after `also open:`, each once, that exist: on a line of its own, with
 * the lines indented under it, or inside the `continue:` value. A prompt with no `continue:` has none.
 */
export function alsoOpenOf(prompt: string, root: string): string[] {
  const next = handoverLines(prompt).get("continue");
  if (next === undefined) return [];
  const texts: string[] = [];
  if (ALSO_OPEN.test(next)) texts.push(next.slice(next.search(ALSO_OPEN)));
  const lines = prompt.split("\n");
  lines.forEach((line, index) => {
    const at = line.search(ALSO_OPEN);
    if (at < 0) return;
    const held = [line.slice(at)];
    for (const after of lines.slice(index + 1)) { if (!/^\s+\S/.test(after)) break; held.push(after.trim()); }
    texts.push(held.join(" "));
  });
  const named = texts.flatMap((text) => workstreamsOfLine(text, root).map((found) => found.name))
    .filter((name): name is string => name !== null);
  return [...new Set(named)];
}

/**
 * The text without a handover's `do not touch:` line and the lines indented under it. What a handover says not to touch is
 * work another window owns, so the window it hands to is bound to none of what that line names.
 */
export function withoutDoNotTouch(text: string): string {
  const kept: string[] = [];
  let inside = false;
  for (const line of text.split("\n")) {
    if (/^\s*do not touch:/.test(line)) { inside = true; continue; }
    if (inside && /^\s+\S/.test(line)) continue;
    inside = false;
    kept.push(line);
  }
  return kept.join("\n");
}

/** Every workstream folder a text names that exists, each one once, in the order the text names them. A `do not touch:` line names none. */
function workstreamsNamed(text: string, root: string): string[] {
  const named: string[] = [];
  for (const found of withoutDoNotTouch(text).matchAll(everyWorkstreamName()))
    if (!named.includes(found[0]) && workstreamFolder(root, found[0])) named.push(found[0]);
  return named;
}

/**
 * The subject an arc carries: the `subject` of `arcs/<arc>/state.json` (`N011`, `ideate` or `follow-ups`), such as `artifacts-by-domain`.
 * Null where the arc has no such file or its subject is not a non-empty text.
 */
function arcSubject(folder: string, arc: string): string | null {
  try {
    const held = JSON.parse(readFileSync(join(folder, ARCS, arc, STATE_FILE), "utf8")) as { subject?: unknown } | null;
    return held && typeof held.subject === "string" && held.subject ? held.subject : null;
  } catch { return null; }
}

/**
 * The name a handover's `continue:` line gives, or null where the first workstream it names has no
 * folder.
 *
 * THE FIRST WORKSTREAM THE LINE NAMES IS THE ONE THE WINDOW WORKS ON, and the arc is read only from
 * the text before a second workstream. The reload form reads `open workstream <next>; <this> N<nnn>
 * waits on it`: its arc belongs to the workstream that waits, so the window that opens `<next>` has
 * no arc to start on and takes the workstream form. An arc with no `state.json` subject in the
 * workstream's `arcs/N<nnn>/` folder has nothing to show, and it gives the workstream form too.
 */
function handoverName(next: string, root: string): SessionName | null {
  const line = continuedPart(next);
  const named = workstreamsOfLine(line, root);
  const workstream = named[0]?.name;
  if (!workstream) return null;
  const folder = workstreamFolder(root, workstream);
  if (!folder) return null;
  const arc = line.slice(0, named.length > 1 ? named[1].index : line.length).match(ARC_NAME)?.[0];
  const subject = arc ? arcSubject(folder, arc) : null;
  if (!arc || !subject) return { name: workstream, form: "workstream" };
  return { name: `${workstream.slice(0, 3)}-${arc} ${subject}`, form: "arc" };
}

/**
 * The workstream of records a prompt names, or null: the one a handover block opens on (`handover · 51`), or, with no handover and no workstream folder named, the one
 * open record the developer's words name as `workstream 51`. The label is its number, padded as a folder's is, and its subject.
 */
function recordNamed(prompt: string, root: string): { id: string; label: string; by: "prompt" | "handover" } | null {
  const records = heldRecords(root);
  if (records === null) return null;
  const text = withoutDoNotTouch(prompt);
  const handed = HANDOVER_HEAD.exec(text)?.[1];
  if (!handed && (handoverLines(prompt).has("continue") || workstreamsNamed(prompt, root).length)) return null;
  const said = handed ? [handed] : [...new Set([...text.matchAll(/\bworkstream\s+#?0*(\d+)\b/gi)].map((one) => one[1]))];
  if (said.length !== 1) return null;
  const one = openRecordWorkstreams(records).find((ws) => String(ws.id) === String(Number(said[0])));
  return one ? { id: String(one.id), label: `${String(one.id).padStart(3, "0")}-${one.subject}`, by: handed ? "handover" : "prompt" } : null;
}

/**
 * The name a prompt gives a session in this workspace, or null where the prompt binds no workstream.
 *
 * A handover block is read first, by its `continue:` line. A prompt with no handover names the
 * session only where it names exactly one workstream folder that exists: two folders say nothing
 * about which of them the window works on, so they bind neither.
 */
export function sessionName(prompt: string, root: string): SessionName | null {
  const recorded = recordNamed(prompt, root);
  if (recorded) return { name: recorded.label, form: "workstream" };
  const next = handoverLines(prompt).get("continue");
  const handed = next === undefined ? null : handoverName(next, root);
  if (handed) return handed;
  const named = workstreamsNamed(prompt, root);
  return named.length === 1 ? { name: named[0], form: "workstream" } : null;
}

/**
 * The workstreams a prompt makes this window OWN (RULE.DEVEX.WORKSPACE.236), and how.
 *
 * A handover owns the workstream its `continue:` line opens with, and each later one joined to it by "and" or named
 * with an arc of its own, before any `also open:`. One only cited or waited on (`citedOf`) is visited, and a bare number
 * after the first, such as "waits for 035", is a mention and owns nothing. What
 * `also open:` names is visited, never owned (`alsoOpenOf`). A prompt with no handover owns
 * a workstream only where it names exactly one workstream folder that exists, and only while the window
 * owns none yet: a later prompt often names a second workstream to compare it or cite it.
 */
export function bindingsOf(prompt: string, root: string, session: string): Array<{ name: string; by: "prompt" | "handover" }> {
  const recorded = recordNamed(prompt, root);
  if (recorded && (recorded.by === "handover" || !Object.values(readWindow(root, session).workstreams).some((one) => one.tie === "owns"))) return [{ name: recorded.id, by: recorded.by }];
  const next = handoverLines(prompt).get("continue");
  if (next !== undefined) {
    const owned = ownedOf(continuedPart(next), root);
    if (owned.length) return owned.map((name) => ({ name, by: "handover" as const }));
  }
  if (Object.values(readWindow(root, session).workstreams).some((one) => one.tie === "owns")) return [];
  const named = workstreamsNamed(prompt, root);
  return named.length === 1 ? [{ name: named[0], by: "prompt" }] : [];
}


/**
 * The workstreams a `continue:` line (before `also open:`) gives work to: the first it names, and each later one that
 * is joined to the one before by "and" or named with an arc of its own. Null names (no folder) are left out.
 */
function ownedOf(line: string, root: string): string[] {
  // A handover owns the workstream its line opens with; one named later is cited, so a line that opens on no
  // workstream owns none (RULE.DEVEX.WORKSPACE.236).
  if (!opensWithWorkstream(line, root)) return [];
  const named = workstreamsOfLine(line, root);
  const owned = named.filter((found, at) => {
    if (at === 0) return true;
    const gap = line.slice(named[at - 1].end, found.index);
    return /\band\s*$/i.test(gap) || ARC_AFTER.test(line.slice(found.end));
  }).map((found) => found.name);
  return [...new Set(owned)].filter((name): name is string => name !== null);
}

/**
 * The workstreams a handover's `continue:` line only cites: a later one named by its whole folder name that the line
 * does not give work to ("raised by 032-hiring-demo", "waits for 036-agent-follows-rules"). They are visited, never
 * owned. A bare number is a mention and cites nothing. A prompt with no handover cites nothing.
 */
export function citedOf(prompt: string, root: string): string[] {
  const next = handoverLines(prompt).get("continue");
  if (next === undefined) return [];
  const line = continuedPart(next);
  const owned = new Set(ownedOf(line, root));
  const cited = workstreamsOfLine(line, root).filter((found, at) => at > 0 && found.whole).map((found) => found.name)
    .filter((name): name is string => name !== null && !owned.has(name));
  return [...new Set(cited)];
}

/**
 * The name to give the session, or null where the script stays silent.
 *
 * @param worked    the name the prompt gives, from `sessionName`
 * @param recorded  the last name this script gave the session, or null where it gave none
 */
export function nameToGive(worked: SessionName | null, recorded: SessionName | null): SessionName | null {
  if (!worked) return null;
  // The same name again is not a change, so a name the developer typed over it is left alone.
  if (recorded && recorded.name === worked.name) return null;
  // The workstream form is given once. Only a handover moves a session that already has a name.
  if (recorded && worked.form === "workstream") return null;
  return worked;
}

/** The file that holds a session's last given name, or null for a session with no usable id. */
export function recordFile(root: string, session: string): string | null {
  const key = session.replace(/[^A-Za-z0-9_-]/g, "").slice(0, 80);
  return key ? join(sessionDir(root, key), "name.json") : null;
}

/** The name a record file holds, or null where the file is absent or holds something else. */
export function readRecord(file: string): SessionName | null {
  try {
    const held = JSON.parse(readFileSync(file, "utf8")) as Partial<SessionName> | null;
    if (!held || typeof held.name !== "string" || !held.name) return null;
    return held.form === "workstream" || held.form === "arc" ? { name: held.name, form: held.form } : null;
  } catch { return null; }
}

/** What the agent is told when the developer comes back from AWAY: the grants given while away are over. */
export const BACK_LINE = "The developer is back. Any grant given while they were away (never ask, no new window, run unattended, fastest) has lapsed: " +
  "say what happened while they were away first, then ask again where a question is open.";

/**
 * The developer's words for presence and for staying, read on every prompt: AWAY or WATCHING set by their words, AWAY flipped
 * back to PRESENT by any message without them, "stay" kept in the window's note, and the message stamped for the silence read.
 * A prompt the harness delivers is not the developer's message and sets nothing. Returns the line for a return from AWAY (the
 * welcome-back clock line first where the gap was a night), or "" otherwise. Never throws: a window that cannot hear this is read by silence alone.
 */
export function hearDeveloper(root: string, session: string, prompt: string): string {
  if (deliveredPrompt(prompt)) return "";
  let back = "";
  try {
    const current = readNode(root)?.state ?? "PRESENT";
    const next = nextState(current, prompt);
    // The welcome is read before this message stamps the clock: the gap it measures is the time away.
    const welcome = current === "AWAY" && next === "PRESENT" ? clockLine(root, null) : null;
    if (next !== current) writeState(root, next, presenceWords(prompt) ? prompt.trim().slice(0, 80) : null);
    hearMachineFree(root, prompt, next === "WATCHING");
    if (current === "AWAY" && next === "PRESENT") back = `${welcome?.catchUp ? `${welcome.line} ` : ""}${BACK_LINE}`;
  } catch { /* no state file to write: the words set nothing */ }
  try { if (staysInWindow(prompt)) noteStay(root, session); } catch { /* the offer lines are muted by a note that is missing */ }
  stampMessage(root, session);
  return back;
}

/**
 * What the hook prints for one prompt: the answer that names the session, or the empty string.
 *
 * The record is written before the answer is returned. A name that cannot be recorded is not given,
 * because the next prompt would give it again and write over a name the developer typed.
 */
export function answerFor(payload: Payload, start: string): string {
  const session = typeof payload.session_id === "string" ? payload.session_id : "";
  const prompt = typeof payload.prompt === "string" ? payload.prompt : "";
  if (!session || !prompt) return "";
  const root = eventWorkspace(typeof payload.cwd === "string" && payload.cwd ? payload.cwd : start);
  if (!root) return "";
  // THE WINDOW'S BINDING, before the name: a window that asks before it writes is asked its cards.
  try {
    for (const bound of bindingsOf(prompt, root, session)) bindNamed(root, session, bound.name, bound.by);
    for (const visited of [...citedOf(prompt, root), ...alsoOpenOf(prompt, root)]) bindVisited(root, session, visited);
  } catch { /* a binding that cannot be written is a window that hears less */ }
  const back = hearDeveloper(root, session, prompt);
  const domains = domainsOf(prompt);
  const domainFile = domainsFile(root, session);
  if (domainFile) {
    try { mkdirSync(dirname(domainFile), { recursive: true }); writeFileSync(domainFile, JSON.stringify(domains), "utf8"); } catch { /* a window that cannot keep them is checked without them */ }
  }
  // The mid-run reminder leads: while a go runs, what a message changes is read first.
  // THE WORK CONTEXT (RULE.DEVEX.AGENT.213): an order or a go sets it, and a window that has none takes the last request as its purpose. One line names it.
  let workLine = "";
  try {
    noteTurn(root, session);
    setWork(root, session, { purpose: prompt.replace(/\s+/g, " ").trim().slice(0, 160), anchors: [], scope: [], source: "request" });
    const work = patchOf(root, session).work;
    // ONE LINE, ONLY WHEN AN ORDER OR A GO SET IT AND THE WINDOW HAS NOT BEEN TOLD: no standing bytes, and the last request is kept silently.
    if (work && work.source !== "request" && !alreadyTold(root, session, "work-context", work.purpose)) workLine = `Work context: ${work.purpose}${work.anchors.length ? ` — rests on ${work.anchors.slice(0, 2).map((one) => (one.startsWith("/") ? one.slice(one.lastIndexOf("/") + 1) : `"${one}"`)).join(", ")}` : ""}.`;
  } catch { /* a window that cannot keep it hears no line */ }
  // WHILE A DESK REVIEW IS OPEN every short message is a review item, so the change-mid-run and views texts that a message would bring are left out (RULE.DEVEX.AGENT.238).
  const desk = deskReviewOf(root, session);
  const reminder = (desk
    ? [back, deskReviewReminder(desk), releaseGoReminder(prompt), workLine]
    : [back, midRunReminder(root, windowSet(root, session)), heartbeatReminder(root, session, windowSet(root, session)), handbackReminder(root, windowSet(root, session), prompt), domainReminder(domains), releaseGoReminder(prompt), workLine, isBuilderWorkspace(root) ? askLineOf(prompt) : ""]
  ).filter(Boolean).join("\n\n");
  const file = recordFile(root, session);
  let give = file ? nameToGive(sessionName(prompt, root), readRecord(file)) : null;
  if (file && give) {
    try { mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, JSON.stringify(give), "utf8"); } catch { give = null; }
  }
  if (!give && !reminder) return "";
  return JSON.stringify({ hookSpecificOutput: { hookEventName: "UserPromptSubmit",
    ...(give ? { sessionTitle: give.name } : {}), ...(reminder ? { additionalContext: reminder } : {}) } });
}

/** The runbook line for a prompt that gives the go for a release, or an empty string: the moment is the developer's go, so it is named when the go is heard. */
export function releaseGoReminder(prompt: string): string {
  const one = runbookFor(releaseGoOf(prompt));
  return one ? runbookLine(one) : "";
}

const DOMAINS: Array<DomainViews & { pattern: RegExp }> = [
  { domain: "Support · Surface (a site page)", views: ["UX", "UI", "VOICE", "MARKETING"], skill: "spn-surface:design",
    pattern: /\b(?:site|website|web ?page|landing|home ?page|topic page|www)\b/i },
  { domain: "DevEx (docs)", views: ["VOICE"], skill: "spn-devex:spn-prose-rewriter or spn-devex:spn-block-rewriter",
    pattern: /\b(?:docs?|chapter|the book|guide|readme|wording|words)\b/i },
  { domain: "Support · Apps (code)", views: ["ARCHITECT", "SERVER_DEV", "WEB_DEV"], skill: "spn-apps:implement",
    pattern: /\b(?:service|endpoint|contract|module|screen|component|header|queue|listener|migration|api)\b/i },
  { domain: "Support · Infra (an estate)", views: ["INFRA", "TRUST"], skill: "spn-infra:implement",
    pattern: /\b(?:infra|estate|cloud|deploy(?:ment)?|environment|terraform|tofu)\b/i },
  { domain: "DevEx (the direction of the work)", views: ["LEAD", "PRODUCT", "PARTNER"], skill: "spn-devex:ideate",
    pattern: /\b(?:should we|scope|priorit(?:y|ise|ize)|roadmap|strategy|pricing|what to build)\b/i },
];

/** The domains a prompt touches, in the map's order, each once. A prompt that touches none brings none. */
export function domainsOf(prompt: string): DomainViews[] {
  return DOMAINS.filter((one) => one.pattern.test(prompt)).map(({ domain, views, skill }) => ({ domain, views, skill }));
}

/** What the agent is told: each domain with its views and its skill, to bring before it answers. Empty for none. */
export function domainReminder(domains: DomainViews[]): string {
  if (!domains.length) return "";
  return `This prompt touches ${domains.map((one) => `${one.domain} (bring ${one.views.join(", ")} and ${one.skill})`).join("; ")}. ` +
    "Bring those views, each named, and the skill before you answer, in chat as on a card (RULE.DEVEX.AGENT.177). Say who it is for, one product or everyone, and where that is unclear take the narrower (RULE.DEVEX.AGENT.223).";
}

/**
 * The mid-run reminder: while a go of this window's workstreams has a part running or ready, the developer's
 * message is read for what it changes before anything else. Empty while no go runs.
 */
export function midRunReminder(root: string, mine: Set<string>): string {
  let gos: ReturnType<typeof goStandings> = [];
  let recorded: RecordGo[] = [];
  try { const records = heldRecords(root); recorded = records ? recordGos(records) : []; } catch { recorded = []; }
  try { if (mine.size) gos = goStandings(root, mine).filter((go) => go.running.length || go.ready.length); } catch { gos = []; }
  if (!gos.length) return recorded.length ? recordMidRun(recorded) : "";
  return `A go is running: ${gos.map((go) => `${go.workstream}/${go.lead} (${go.running.length} running, ${go.ready.length} ready)`).join(" · ")}. ` +
    "Read this message for what it changes before you go on. An idea or a later want is a suggestion, and nothing that runs changes. " +
    "A change to what is being built follows the steps of a change mid-run: what is running finishes, the parts it touches are held, " +
    "the entries and the preview take the change, the plan is derived again with `workstream go write`, and the full run comes after.";
}

/** The mid-run reminder for workstreams of records, whose go is its orders. */
function recordMidRun(gos: RecordGo[]): string {
  return `A go is running: ${gos.map((go) => `${go.workstream} (${go.running.length} running, ${go.held.length} held, ${go.ready.length} ready)`).join(" · ")}. ` +
    "Read this message for what it changes before you go on. A question, an idea or a later want stops nothing. " +
    "A changed decision holds only the orders whose change rests on it and those that wait on them (`workstream order hold <order-id> --reason`): record the decision, " +
    "change their steps and entries, read the plan again (`workstream go plan <workstream>`), then take them up.";
}

/** A helper's hand-back while a go runs: the three things to ask (RULE.DEVEX.WORKSPACE.499). */
export function handbackReminder(root: string, mine: Set<string>, prompt: string): string {
  if (!prompt.trimStart().startsWith("<task-notification>") || !midRunReminder(root, mine)) return "";
  return "A run handed back: ask who is free now, what holds the next step, and what part of it can move to the free one or be prepared now (RULE.DEVEX.WORKSPACE.499).";
}

/** What the agent is told while a desk review is open: the message is a review item, and what waits until the review closes. */
export function deskReviewReminder(desk: { workstream: string; surface: string }): string {
  return `A desk review of ${desk.surface} is open (${desk.workstream}, RULE.DEVEX.AGENT.238): this message is a review item on the running list, marked noted, doing, ready or decided later. ` +
    "Acknowledge it in one line and fix it in the batch; show a batch on a pause, two to four items or about twenty minutes. Tests, proof runs, pushes, pull requests, merges, releases and move guides wait until the review closes: " +
    "on the reviewer's explicit word (done, looks good, release it), when they move on for good, or when they ask for a release. A departure that carries a go is the close and the go; one with no go keeps it open, and if it is quiet ask once whether to close it.";
}

/** How often a running go is beaten: every 20 minutes (RULE.DEVEX.WORKSPACE.499). */
export const HEARTBEAT_MS = 20 * 60 * 1000;

/**
 * The heartbeat: while a go of this window's workstreams has a part running or ready, once in every 20 minutes the prompt says what a beat does.
 * The first prompt of a go only starts the clock. Empty while no go runs, and between beats.
 */
export function heartbeatReminder(root: string, session: string | undefined, mine: Set<string>, now: number = Date.now()): string {
  if (!midRunReminder(root, mine)) return "";
  if (!heartbeatDue(root, session, now, HEARTBEAT_MS)) return "";
  return "Heartbeat, 20 minutes into the go (RULE.DEVEX.WORKSPACE.499): read the plan and the newest output of each running run; stop a run that repeats one-cause failures and fix the cause; " +
    "never end a turn on a helper's run while an independent step is open (unlocked work is the repository's docs, another repository, the notes and the next run's preparation); " +
    "if nothing is unlocked, open the reply with `Nothing unlocked is left:` and the reason; one heavy run at a time, or side by side in different repositories while the developer has said the machine is free; name a step that needs the developer while the rest finishes; stop a journey run at the tenth failed case. " +
    "Read the go's phase (`go show`, RULE.DEVEX.WORKSPACE.777): before the final phase, run only the touched specs and the local releases and never start a full run; in the final phase, walk the affected full runs, the registry releases and the switch-back in chain order. " +
    "Ask who is free, what holds the next step and what part of it can move to the free one or be prepared now: the most hands go to the longest chain (`go plan` names it), and speed takes out no reading, check, review or gate. " +
    "Then give one short line on what landed.";
}

if (runAlone("prompt.ts")) {
  let answer = "";
  try {
    const payload = readPayload();
    const start = (typeof payload.cwd === "string" && payload.cwd) || process.env.CLAUDE_PROJECT_DIR || process.cwd();
    begin({ script: "spn-devex", event: "UserPromptSubmit", tool: null,
            session: typeof payload.session_id === "string" ? payload.session_id : null, ...tagsOf(payload),
            process: { group: "events", action: "prompt" } }, start);
    answer = span({ group: "prompt", action: "name" }, () => answerFor(payload, start));
  } catch { answer = ""; }
  end();
  if (answer) console.log(answer);
  process.exit(0);
}
