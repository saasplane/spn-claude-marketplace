#!/usr/bin/env node
// RESTATES: the foundation book — 02-document.md rule 9 (RULE.DEVEX.WORKSPACE.162), rules 11-12 (RULE.DEVEX.WORKSPACE.096, the
// one voice; RULE.DEVEX.WORKSPACE.106, its reach and its measure; RULE.DEVEX.WORKSPACE.107, the three moves that reach the
// reader), 04-discipline.md § Voice discipline, 05-pages.md (the masthead, the approach document,
// and the Plan section after How, RULE.DEVEX.WORKSPACE.487), 01-workstream.md § A step row says where, what work, and how
// (RULE.DEVEX.WORKSPACE.183), 08-stylesheet.md § Versioned stylesheet (RULE.DEVEX.WORKSPACE.214),
// § The header (a short name of at most three words, RULE.DEVEX.WORKSPACE.517) and § What an overview and the Concept page hold
// (a rail entry of at most four words, RULE.DEVEX.WORKSPACE.518), § Prose and list limits (a figure comes from a
// spec and never by hand, RULE.DEVEX.WORKSPACE.523)
// and 09-registers.md § Writing a row. The chapters are the source of truth: a rule change is edited
// there first, then here, in the same change. This script checks only what a script CAN check; the
// register itself is judgement.
//
// EVERY CLASS READ HERE IS A NAME OF THE SHARED STYLESHEET. A page that links no shared stylesheet
// holds its own copy of the styles: its prose and its path are read, its markup is not, and it draws
// one RULE finding that says how to move it.
//
// Calibrated to the rule, never to the corpus (RULE.DEVEX.WORKSPACE.106: the check reads the row's numbers, never
// the corpus's own average). Over prose only — records are exempt, headings and derived chrome are
// not prose — the numbers are:
//
//   around fifteen words a sentence   an average past 18 is SOFT; past 24 is RULE
//   none past thirty                  any sentence past 30 words is RULE
//   *you* present                     8+ sentences with no second person is RULE;
//                                     fewer than one *you* in twelve sentences is SOFT
//   a register row stays a record     a cell sentence past 25 words is RULE, and so is a bare
//                                     *you* inside a row — a record is never warmed
//   the seat's share of reach         a share under the bar is SOFT: 25 % on a README face and
//                                     15 % on every other seat
//
// Reach is the share of prose sentences that reach the reader by any of the three moves, and a share
// is what you measure — an occurrence count falls every time a long sentence is split. Every reach
// finding is SOFT for now: the corpus is swept for length, not yet for reach.
//
// A finding is a finding whatever the file's age. The fix is one of four moves — split it, say *you*,
// define the term, land it on your reader — never a shorter sentence.
//
//   hook   :  node doc-check.ts --stdin          (one file, from PreToolUse JSON on stdin)
//   writes :  node doc-check.ts --bash-writes    (every path a Bash command writes, one per line)
//   sweep  :  node doc-check.ts <path> [...]     (findings per file, then the rates per root)
//   rates  :  node doc-check.ts --summary <path> (the rates only — the number a tranche moves)
//
// PORTED FROM `hooks/scripts/doc-check.py`. Its median was 0.09 ms because a file kind that does not
// match exits at once, and the audit named it the model the other checks should follow.
//
// ONE DIFFERENCE THE PORT HAD TO MAKE. Python's `\w` is unicode-aware and JavaScript's is ASCII, so
// every word count would have dropped a word carrying an accent. The token test here is an explicit
// unicode class, which is what Python was doing all along.

import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { basename, dirname, join, resolve, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { emit, readPayload, runAlone, unescape, workspaceRoot, type Payload, type Verdict } from "../lib/payload.ts";
import { sentenceColumn } from "../lib/item-cells.ts";
import { findWorkingDetail } from "../lib/working-detail.ts";
import { isBuilderWorkspace } from "../lib/builder.ts";
import { ARC_ID } from "../lib/workstream-schema.ts";
/** An arc's address as a pattern part, read from `ARC_ID`: `N<nnn>`, `ideate` or `follow-ups`. */
const ARC_PART = ARC_ID.source.slice(1, -1);
import { blockFit, fitKind, templateFrameFindings } from "../lib/block-fit.ts";
import { spellingFindings } from "../lib/block-spellings.ts";
import { shownCommandFindings } from "./shown-commands.ts";
import { tableHintsOf } from "../commands/docs/blocks.ts";
import { stampFindings } from "../lib/overview-stamp.ts";
import { findPartnerWords } from "./partner-words.ts";
import { titleFindingsOnDisk } from "./page-title.ts";
import { whereTreeFindings } from "./where-tree.ts";
import { siteFindings, siteOf, sitesUnder } from "../lib/site-checks.ts";
import { handDrawnFigures } from "../lib/figures.ts";
import { bookClassFaults, inPluginSource, knownHolders, ownMarketplace, pluginNameFaults } from "./book-classes.ts";
import { GUIDE_PAGE_SUFFIX, APPROACH_SUFFIX, ARTIFACT, CONSTRUCT_PAGES, CONSTRUCT_PAGE_SUFFIX, HUB, OVERVIEW_PAGE_SUFFIX, POCKET, DOCS, TEMPLATES, VISIBILITY,
         artifactDocsPathOf, decisionsRegister, inArtifacts, workstreamPrefixSource, isApproachPage, isRegister as inRegisters, pagePlaceOf,
         workstreamDirOf, workstreamsDir, isSeatFile, visibilityOf } from "../../../../plugin-support-lib/src/lib/docs-tree.ts";
import { ANY_SERVED_NAMES, BUNDLED_SUFFIX, OWN_COPY, PAGE_SCRIPT, anyNameOf, cutVersions, linksSharedStyles, stylesDir } from "../../../../plugin-support-lib/src/lib/page-styles.ts";
import { CYCLES_COLUMNS, cyclesOf, headerOf, headerStatusRule, openHeadingFor, openHeadingOf, tableColumns,
         tableDifferences } from "../commands/docs/cycles.ts";

export type Finding = [severity: string, message: string];

const slashes = (path: string) => path.split(sep).join("/");

// Only sets that GROW. RULE.DEVEX.WORKSPACE.162 keeps the count where it carries a ruling: "if adding a member
// would be an ordinary decision entry, drop the count; if it would be a redesign, keep it." Scopes,
// kinds, nouns, flows, seats and lenses are closed by a decision — a count there is load-bearing and
// must not be flagged. Decisions, findings and open items are not.
const CARD = new RegExp(
  "\\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|" +
  "fifteen|sixteen|seventeen|eighteen|nineteen|twenty)\\s+" +
  "(decisions|items|questions|findings|blockers|gaps|defects|open items|todos|tasks)\\b", "gi");
// RULE.DEVEX.WORKSPACE.112 — a check reads how a phrase is used, never that it appeared. The four idioms here are
// impersonal obligation and have no innocent use. `the reader` is different in kind: it is an
// ordinary noun phrase, and every one of the ten occurrences this corpus carried was legitimate. So
// it counts only in the obligation form, which is the construction the rule is named after.
const ABOUT = new RegExp(
  "\\b(the reader\\s+(?:must|should|needs?\\s+to|is\\s+expected)|" +
  // `one` is a pronoun as often as it is an impersonal subject, and the obligation form is the only
  // one this rule is named after. `a change to one must not force a redeploy of another` counts one
  // module, and read as a breach it asked a page to be rewritten away from what it meant.
  "(?<!\\b(?:to|of|in|on|at|for|from|than|with|and|or|but|is|as|only|than)\\s)one (?:must|should)|" +
  "the user is expected|it is recommended that)\\b", "gi");
// RULE.DEVEX.WORKSPACE.115 — an idiom means something its words do not say, so a reader whose first language is
// not English cannot guess it. Length limits do not catch one, because an idiom is usually short.
// The house-term rule does not catch one either, because nobody defines an idiom. Listed rather than
// inferred: a phrase earns its place here only when its meaning is not its words.
// Ruled out by the developer 2026-09-07 and deliberately absent: `by hand`, `baked in`, `day one`,
// `from scratch`, `sanity check`. All are ordinary engineering English. `paved road` and `front door`
// were both listed here and both removed: the book defines them, so they are vocabulary a reader is
// taught. Check for a definition before adding a phrase.
const IDIOMS = ["say the word", "earns its keep", "earn its keep", "at first glance", "boils down to",
  "boil down to", "out of the box", "under the hood", "hand in hand", "on the hook",
  "low-hanging fruit", "rule of thumb", "in the wild", "cuts both ways",
  "cut both ways", "a far cry", "the whole point", "goes stale", "go stale", "went stale",
  "falls over", "fall over", "moving parts", "off the shelf", "the elephant in", "moving the needle",
  "across the board", "on the fly", "hard and fast", "grey area", "gray area", "chicken and egg",
  "bells and whistles", "in the weeds", "the lay of the land", "more often than not",
  "by and large", "for good measure", "the jury is out", "reads like", "read like",
  "a build log", "nail down", "nails down", "pin down", "pins down", "hold water",
  "holds water", "rings true", "ring true", "as it stands", "give or take"];
export const IDIOM = new RegExp(
  "(?<![a-z])(" + IDIOMS.map((i) => i.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") + ")(?![a-z])", "gi");

// A rule has to be able to quote the mistake it bans. The corpus marks a quoted counter-example the
// way it marks any term — italics or backticks — so both are blanked before CARD and ABOUT run.
const QUOTE_L = "\x02", QUOTE_R = "\x03";
export const MARKED = /\x02[^\x03\n]{0,200}\x03|\*[^*\n]{1,120}\*|`[^`\n]*`|“[^”\n]{1,120}”|"[^"\n]{1,120}"/g;

// RULE.DEVEX.WORKSPACE.106 — the measure. Second person is whole-word and case-insensitive. Longest form first, or
// `your` claims the front of `yours` and the rest never matches.
// A sentence that reaches ONLY because a bare `… <prep> you` was appended to it satisfies the counter
// and gives the reader nothing (RULE.DEVEX.WORKSPACE.109). Detection is exact: strip the phrase and ask whether
// what remains still reaches.
const BOLT = /(?:,\s*)?\s(?:for|to|on|with|around|before|beneath)\s+you\b\s*(?=[.!?;]|$)/i;
// TWO SPELLINGS OF ONE PATTERN, AND THE REASON IS A REAL BUG THIS PORT HAD. A global regex carries a
// `lastIndex` that `.test()` advances and never resets, so testing a list of sentences with one
// global regex passes the first, resumes mid-string on the second, and misses matches at random. The
// reach share came out one to two points low across the whole corpus until the corpus diff caught it.
// So: `YOU` asks the question, `YOU_ALL` counts the answers, and nothing asks with a global.
const YOU_SOURCE = "\\b(?:you['’](?:re|ll|ve)|yourselves|yourself|yours|your|you)\\b";
const YOU = new RegExp(YOU_SOURCE, "i");
const YOU_ALL = new RegExp(YOU_SOURCE, "gi");
// A row may MENTION the word as a term — *you* in italics, or in backticks — and that is not warming.
// RULE.DEVEX.WORKSPACE.112 — the marking is how a check tells quotation from breach. This exempted the bare word
// in italics and any code span, and missed the shape this corpus actually quotes in: a WHOLE PHRASE
// in italics or quotation marks. Two rows carried one — a developer's own sentence, and another
// document's phrase cited as the thing the row corrects — and both read as the row warming its
// reader when neither does.
//
// IT ANCHORS ON THE WORD, AND THAT IS WHY IT IS WRITTEN THIS WAY. Stripping every marked span
// instead is what the general `MARKED` does, and on a row it is wrong: `**reader.**` leaves an
// unpaired `*`, which then pairs with the opening `*` of a later `*you*` and EXPOSES the word the
// marking was protecting. Requiring the word inside the span makes that pairing impossible.
const YOU_WORD = "you(?:['’](?:re|ll|ve)|rself|rs|r)?";
const YOU_AS_TERM = new RegExp(
  `\\*[^*\\n]{0,200}?\\b${YOU_WORD}\\b[^*\\n]{0,200}?\\*` + "|" +
  `"[^"\\n]{0,200}?\\b${YOU_WORD}\\b[^"\\n]{0,200}?"` + "|" +
  `“[^”\\n]{0,200}?\\b${YOU_WORD}\\b[^”\\n]{0,200}?”` + "|" +
  "`[^`]*`", "gi");
// `ROW_LONG` is the ONE length rule the book kept, and it is a register row's shape rather than a
// count of prose: one clause a sentence, because a row is a record. The prose measures that stood
// beside it — an average, a thirty-word cap, and a `you` frequency — were dropped by the book and
// are gone from here (`RULE.DEVEX.WORKSPACE.106` as `01-corpus.md` and `04-discipline.md` now state it).
const ROW_LONG = 25;
// Reported in the sweep's statistics table, never as a finding. A number is evidence you cite and
// never the verdict you reach.
const PAST_25 = 25, PAST_30 = 30;

// RULE.DEVEX.WORKSPACE.107 — reaching the reader has three moves, and a script sees two of them: the reader as
// subject, which YOU already finds, and the imperative, which opens the sentence with its verb. The
// beneficiary clause is judgement, so the number a script produces is a FLOOR. The verb list is
// closed and deliberately short — every member is a word this corpus almost never opens a sentence
// with as a noun, which is why `state`, `name`, `report` and `list` are absent.
const IMPERATIVE_VERBS =
  "add|apply|ask|avoid|choose|cite|configure|convene|copy|create|declare|" +
  "define|delete|edit|find|fix|follow|generate|give|keep|leave|load|" +
  "look|make|open|pass|prefer|prove|put|read|regenerate|remove|resolve|run|" +
  "say|scaffold|see|send|set|skip|split|start|stop|take|treat|use|verify|" +
  "wear|write|pick|hold|derive|conflate|scatter|compose|mount|expect|assume|refuse|" +
  "enable|purge|validate|authorize|perform|expose|convert|reuse|" +
  "hoist|attach|throw|modify|exercise|stub|serve|invoke|reload|ensure|" +
  "replace|exclude|deregister|unregister|retire|converge|begin|nest|consider|" +
  "include|deploy|recreate|confirm|adopt|bind|populate|realize|aim|scan";
// Many real imperatives open with a word that is also a common noun, so a closed list either misses
// them or scores a noun subject as reaching. The discriminator is what FOLLOWS: an imperative takes an
// object straight away, while a noun subject carries its own verb. "State the consequence" instructs;
// "State machines are declared" does not.
const IMPERATIVE_AMBIGUOUS =
  "review|report|state|name|list|present|check|flag|draft|audit|record|number|register|" +
  "close|promote|group|branch|embed|plan|mark|design|order|process|test|log|link|reference|" +
  "access|address|comment|display|format|handle|label|model|place|question|release|request|" +
  "result|return|route|scope|search|section|service|source|stage|store|structure|support|" +
  "surface|target|trigger|type|value|version|view|watch|classify|restate|typecheck|" +
  "file|cache|match|batch|document|stack|build|return|point|join|seed|pin|let|split|" +
  "update|require|note|monitor|query|provision|install|export|sign";
const IMPERATIVE_OBJECT =
  "(?:the|this|that|these|those|each|every|any|all|a|an|your|its|their|it|" +
  "them|what|how|when|where|one|two|both)\\b";
const IMPERATIVE_NEGATIVE = "(?:never|always|do\\s+not|don't|don’t|avoid|prefer)\\s+[a-z]+";
const IMPERATIVE_LABEL = "(?:\\*\\*[^*\\n]{1,48}\\*\\*\\s*[:—-]\\s*)?";
const IMPERATIVE = new RegExp(
  "^[^A-Za-z]*" + IMPERATIVE_LABEL + "[^A-Za-z]*" +
  "(?:(?:" + IMPERATIVE_VERBS + ")\\b" +
  "|" + IMPERATIVE_NEGATIVE +
  "|(?:" + IMPERATIVE_AMBIGUOUS + ")\\s+" + IMPERATIVE_OBJECT +
  "|(?:" + IMPERATIVE_AMBIGUOUS + ")\\s*,\\s*(?:and\\s+)?(?:" + IMPERATIVE_VERBS + ")\\b)", "i");
// MUST-grammar is uppercase by rule, so the match is case-sensitive: a lowercase *may* is ordinary
// prose and excluding it would empty the denominator.
const NORMATIVE = /\b(?:MUST NOT|MUST|SHOULD NOT|SHOULD|MAY)\b/;
// The bar per seat, as a percentage. A register row has none — it is a record (RULE.DEVEX.WORKSPACE.106).
// DEC.DEVEX.WORKSPACE.108 — an artifact is read by the same developers who read a chapter, so it carries a
// chapter's share and not a higher one.
const REACH_BAR: Record<string, number> = { "artifact-html": 15, readme: 25, chapter: 15, concept: 15 };
const REACH_MIN_N = 8;

/**
 * The suffix a page of the pocket is held to by its place, and that place as a message names it. Null
 * where the place holds a page to no suffix. RULE.DEVEX.WORKSPACE.103: the suffix names the kind, and
 * the set is closed. Under the pocket's `docs` folder a page in a `constructs` folder is a construct
 * page and every other page is an overview. A page directly in `guides/` is a guide.
 */
function pocketKind(parts: string[]): { place: string; suffix: string } | null {
  const inside = artifactDocsPathOf(parts.join("/"));
  if (inside !== null)
    return inside.slice(0, -1).includes(CONSTRUCT_PAGES)
      ? { place: `in ${CONSTRUCT_PAGES}/`, suffix: CONSTRUCT_PAGE_SUFFIX }
      : { place: `under ${POCKET.artifacts}/${VISIBILITY.public}/${ARTIFACT.docs}/, in no ${CONSTRUCT_PAGES}/ folder,`, suffix: OVERVIEW_PAGE_SUFFIX };
  return parts.includes(POCKET.artifacts) && parts.at(-2) === ARTIFACT.guides
    ? { place: `in ${ARTIFACT.guides}/`, suffix: GUIDE_PAGE_SUFFIX } : null;
}
const NODE_MANIFESTS = ["spn.apps.kind.json", "spn.infra.package.json"];
const SKIP = new Set(["node_modules", ".git", "dist", "build", "coverage", "tool-results", ".output", ".nx"]);
/** An arc's one page, `.spndevex/workstreams/<state>/<NNN>-<subject>/notes/<arc>/arc.html`, or `preview.html` where it was written before that name (RULE.DEVEX.WORKSPACE.262). */
const ARC_PREVIEW = new RegExp(`\\/${workstreamPrefixSource()}[^/]+\\/notes\\/N\\d+\\/(?:arc|preview)\\.html$`);

const MD_LINK = /!?\[([^\]]*)\]\([^)]*\)/g;
const MD_BLOCK_START = /^(?:#{1,6}\s|[-*+]\s|\d+[.)]\s)/;
const MD_HEADING = /^#{1,6}\s/;
const HTML_BLOCK_END = /<\/(?:p|h[1-6]|li|dt|dd|blockquote|figcaption|div|section|article|header|footer|nav|aside|summary|details)\s*>|<(?:br|hr)\b[^>]*>/gi;
const SENT_END = /(?<=[.!?])[)"'”’\]]*\s+/;
export const BLOCK_BREAK = /\n\s*\n/;
const TABLE_SEP = /^\|?\s*:?-{3,}/;

const read = (path: string): string => {
  try { return readFileSync(path, "utf8"); } catch { return ""; }
};
const exists = (path: string): boolean => { try { return existsSync(path); } catch { return false; } };

// ---------------------------------------------------------------------------- structure

/** Placement errors a script CAN settle. Both are the wrong turn a partner takes first. */
export function structural(path: string): Finding[] {
  const out: Finding[] = [];
  const folder = dirname(resolve(path));
  const base = basename(path);

  // RULE.DEVEX.WORKSPACE.080 — a concept belongs to a repo root, never to a node.
  if (base === "CONCEPT.md") {
    const hasNode = NODE_MANIFESTS.some((m) => exists(join(folder, m)));
    if (hasNode && !exists(join(folder, "spn.devex.repo.json")))
      out.push(["BLOCK", "CONCEPT.md sits beside a node manifest — RULE.DEVEX.WORKSPACE.080: a concept " +
        "belongs to a repo root. Ideating a node lands as sections of its repo's concept, " +
        "never as a file at the node"]);
  }

  // RULE.DEVEX.WORKSPACE.103 — place and suffix must agree. A page under `guides/` ends `-guide.html`
  // (RULE.DEVEX.WORKSPACE.218). The index of artifacts sits directly in the pocket and has no suffix
  // (RULE.DEVEX.WORKSPACE.219), so it is held to none.
  const parts = slashes(resolve(path)).split("/");
  const kind = base.endsWith(".html") ? pocketKind(parts) : null;
  if (kind !== null && !base.endsWith(kind.suffix)) {
    const belongs = pagePlaceOf(parts.join("/"));
    const hint = base.endsWith(APPROACH_SUFFIX)
      ? " — an overview explains, an approach argues; the test is whether options were weighed and one chosen"
      : belongs !== null ? ` — this page belongs at ${belongs}` : "";
    out.push(["BLOCK", `${base} sits ${kind.place} but does not end ${kind.suffix} — RULE.DEVEX.WORKSPACE.103: the suffix names the kind${hint}`]);
  }
  return out;
}

// ---------------------------------------------------------------------------- the approach page

// An approach page lives in the workstream that argues it (05-pages.md § The approach document),
// and its arcs sit beside it in `arcs/`. Only a page inside a workstream has arcs to compare against.
// One early workstream is exempt by name: its page was written in the shape before this one, and it
// closes under that shape (05-pages.md § The approach document).
const EXEMPT_WORKSTREAM = /^008-/;

/** The workstream folder a path sits in, and its name, or null outside one. */
export function workstreamOf(path: string): { folder: string; name: string } | null {
  return workstreamDirOf(slashes(resolve(path)));
}

/** Whether the approach-page rules skip this path because its workstream is 008. */
export function exemptWorkstream(path: string): boolean {
  return EXEMPT_WORKSTREAM.test(workstreamOf(path)?.name ?? "");
}

// RULE, as the two-halves rule it replaces was. A Plan section follows How on every approach page; the
// comparison with the arcs runs where the page sits in a workstream, which is where every approach
// page now lives.
const CYCLES = "RULE";
const FURNITURE = "RULE";

/** The body of one `<h2>` section, to the next `<h2>`. */
function section(text: string, name: string): string | null {
  const found = new RegExp(
    `<h2\\b[^>]*>\\s*(?:<[^>]+>\\s*)*${name}\\b[\\s\\S]*?</h2>([\\s\\S]*?)(?=<h2\\b|$)`, "i").exec(text);
  return found ? found[1] : null;
}

/** A cell or heading as a person reads it — tags gone, entities resolved, whitespace collapsed. */
const flat = (html: string): string => unescape(html.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();

const listed = (keys: string[]) => keys.slice(0, 6).join(", ") + (keys.length > 6 ? ` and ${keys.length - 6} more` : "");

// The header of the arcs table, as a page writes it.
const CYCLES_HEADER = CYCLES_COLUMNS.join(" · ");

/** Whether a path sits in a closed workstream, whose page keeps the table it closed with. */
function inClosedWorkstream(path: string): boolean {
  const home = workstreamOf(path);
  return home !== null && basename(dirname(home.folder)) === "closed";
}

/** The longest What an approach page may run before it owes a figure, in characters of text. */
const WHAT_WITHOUT_FIGURE = 6000;

/**
 * 05-pages.md § A section opens with its own overview, then a figure (RULE.DEVEX.WORKSPACE.497). On an open or backlog
 * approach page, a What past 6,000 characters of text holds a `<figure>` or an `<svg>`, or one `<!-- no figure: … -->` line
 * saying why prose is clearer there. A page in a closed workstream is not read.
 */
export function figureRule(path: string, text: string): Finding[] {
  if (!workstreamOf(path) || inClosedWorkstream(path)) return [];
  const what = section(text, "What");
  if (what === null) return [];
  const length = flat(what.replace(/<!--[\s\S]*?-->/g, " ")).length;
  if (length <= WHAT_WITHOUT_FIGURE) return [];
  if (/<figure\b|<svg\b|<!--\s*no figure:/i.test(what)) return [];
  return [["RULE", `${basename(path)} runs ${length} characters in What and holds no figure ` +
    "(05-pages.md § A section opens with its own overview; RULE.DEVEX.WORKSPACE.497) · add a figure where seeing is faster, " +
    "or one line, `<!-- no figure: the reason prose is clearer here -->`"]];
}

/**
 * 06-blocks.md § Prose and list limits (RULE.DEVEX.WORKSPACE.523): a figure is drawn from a spec by `docs figure draw`, never
 * by hand with coordinates. A page or a seat file that carries a flat drawing (`svg.sds-drawing`, `sds-skeleton`) or an arrowhead
 * (`marker-end`) carries a figure drawn by hand, and each one is a RULE that says to draw it from a `dg` spec. A seat file's fenced
 * code is an example and is not read; a sample the design language's page marks `data-dl-legend` is not read either
 * (`handDrawnFigures`). A page in a closed workstream, or in the early workstream that keeps its old shape, is not read.
 */
export function handDrawnRule(path: string, text: string): Finding[] {
  if (inClosedWorkstream(path) || exemptWorkstream(path)) return [];
  return handDrawnFigures(text, path.endsWith(".md")).map(({ figure, message }) => ["RULE", `figure ${figure} ${message}`] as Finding);
}

/**
 * 05-pages.md § After `How` comes a section of its own, Plan (RULE.DEVEX.WORKSPACE.487). The Plan section is `<section id="arcs">`
 * under the `h2` Plan, and holds a table of two columns, Arc · Status. Inside a workstream the table has one row per arc in `arcs/`,
 * in the order a person chooses, and each row is the arc's own: its name, its line and the links to its preview and its samples, and the
 * reason a CARRIED or DROPPED arc carries (all in the Arc cell), and its status badge.
 * `spn-devex docs cycles show` prints the rows; this compares the page against the same reading, which is `tableDifferences` in that
 * command's file. A page in a closed workstream stays as it closed, and is read in the shape it closed with: Plan, or an older `h3`
 * named Cycles at the end of How. An open or backlog page with no Plan section is told to have one (`docs cycles write` moves it).
 */
/**
 * 05-pages.md § After `How` comes a section of its own, Plan (RULE.DEVEX.WORKSPACE.487): a Plan row's facts line links the arc's
 * preview and, where the arc has `notes/<arc>/samples/index.html`, that index alone, never a sample page or folder beside it.
 */
export function planRowSamples(table: string, folder: string): Finding[] {
  const out: Finding[] = [];
  for (const row of table.matchAll(/<tr\b[^>]*\bdata-arc="arcs\/([^"/]+)\/state\.json"[^>]*>([\s\S]*?)<\/tr>/gi)) {
    const arc = row[1];
    if (!exists(join(folder, "notes", arc, "samples", "index.html"))) continue;
    const hrefs = [...row[2].matchAll(/<a\b[^>]*\bhref="([^"]*)"/gi)].map((one) => one[1]).filter((href) => /\/samples\//.test(href));
    const beside = hrefs.filter((href) => !/\/samples\/index\.html$/.test(href));
    if (beside.length)
      out.push([CYCLES, `Plan's row for ${arc} links ${listed(beside)} beside its samples index — an arc with \`samples/index.html\` is linked by that index alone ` +
        "(05-pages.md § After How comes a section of its own, Plan; RULE.DEVEX.WORKSPACE.487) · `spn-devex docs cycles write <workstream>` writes the row"]);
  }
  return out;
}

export function cyclesRule(path: string, text: string): Finding[] {
  if (section(text, "How") === null) return [];                   // approachShape reports a missing How
  const fix = "`spn-devex docs cycles show <workstream>` prints the table from the arcs";
  const where = "(05-pages.md § After How comes a section of its own, Plan; RULE.DEVEX.WORKSPACE.487)";
  const plan = section(text, "Plan");
  if (plan === null) {
    if (!inClosedWorkstream(path)) {
      return [[CYCLES, `the page has no Plan section — after How comes a section of its own, \`<section id="arcs">\` under the h2 Plan, one row ` +
        `per arc with ${CYCLES_HEADER} ${where} · \`spn-devex docs cycles write <workstream>\` moves an older Cycles subsection of How into it`]];
    }
    return closedCyclesRule(text, fix);
  }
  if (inClosedWorkstream(path)) return [];                       // a closed page stays as it closed
  const table = /<table\b[\s\S]*?<\/table>/i.exec(plan)?.[0];
  const columns = table ? tableColumns(table) : "";
  if (!table)
    return [[CYCLES, `Plan carries no table with ${CYCLES_HEADER} — one row per arc, from ` +
      `the arcs' data ${where} · ${fix}`]];
  const home = workstreamOf(path);
  if (!home) return [];
  if (columns !== headerOf(CYCLES_COLUMNS))
    return [[CYCLES, `Plan carries ${columns.split(" · ").map((name) => name.charAt(0).toUpperCase() + name.slice(1)).join(" · ")} where an open workstream carries ${CYCLES_HEADER} — each row holds the ` +
      `arc's title, line and links, and its status ${where} · ` +
      "run `spn-devex docs cycles write <workstream>` to write it from the arcs"]];

  // Rows are matched by arc, never by position: the page lists arcs in the order they run.
  const { missing, unknown, stale } = tableDifferences(table, cyclesOf(home.folder), { page: dirname(resolve(path)), folder: home.folder });
  const out: Finding[] = [...planRowSamples(table, home.folder)];
  if (missing.length)
    out.push([CYCLES, `Plan has no row for ${listed(missing)} — every arc in arcs/ is one row ` +
      `${where} · ${fix}`]);
  if (unknown.length)
    out.push([CYCLES, `Plan lists ${listed(unknown)}, and arcs/ holds no such arc — the table is read ` +
      `from the arcs, never typed ${where} · ${fix}`]);
  if (stale.length)
    out.push([CYCLES, `Plan disagrees with the arcs: ${listed(stale)} — the arcs are the state ` +
      `${where} · ${fix}`]);
  return out;
}

/** A closed page with no Plan section, read in the older shape it closed with: How's last subsection an `h3` named Cycles. */
function closedCyclesRule(text: string, fix: string): Finding[] {
  const body = section(text, "How")!;
  const subsections = [...body.matchAll(/<h3\b[^>]*>([\s\S]*?)<\/h3>/gi)];
  const named = subsections.filter((m) => /^Cycles\b/i.test(flat(m[1]))).at(-1);
  if (!named)
    return [[CYCLES, "the page has neither a Plan section nor How's older Cycles subsection — one row " +
      `per arc with ${CYCLES_HEADER} (05-pages.md § After How comes a section of its own, Plan) · ${fix}`]];
  if (named !== subsections.at(-1))
    return [[CYCLES, `How carries "${flat(subsections.at(-1)![1])}" after Cycles — Cycles is How's last ` +
      "subsection in the older shape (05-pages.md § After How comes a section of its own, Plan)"]];
  return [];
}

// The command that writes the parts of a page the arcs decide (RULE.DEVEX.WORKSPACE.204).
const WRITES_THE_PAGE = "`spn-devex docs cycles write <workstream>` writes it from the arcs";

/**
 * 05-pages.md § After How comes a section of its own, Plan: on a workstream's page the header's status follows the arcs.
 * It reads `PLANNING` while no arc is past `DECIDED`, `IMPLEMENTING` once an arc runs or has
 * landed, and `DONE` when the workstream closes. The rule itself is `headerStatusRule`, beside the
 * command that writes the status; this states the finding. A header that labels none of the three
 * words is not judged.
 */
export function headerRule(path: string, text: string): Finding[] {
  const home = workstreamOf(path);
  if (!home) return [];
  const found = headerStatusRule(home.folder, text);
  if (!found) return [];
  if (inClosedWorkstream(path))
    return [[CYCLES, `the header's status reads ${found.shows}, and a closed workstream reads ${found.gives} ` +
      "(05-pages.md § After How comes a section of its own, Plan) · stamp the header's status badge, which a closed page keeps by hand"]];
  return [[CYCLES, `the header's status reads ${found.shows} and the arcs give ${found.gives} — the header's status ` +
    `follows the arcs (05-pages.md § After How comes a section of its own, Plan; RULE.DEVEX.WORKSPACE.204) · ${WRITES_THE_PAGE}`]];
}

/**
 * 05-pages.md § After How comes a section of its own, Plan: the heading of `Open` names the cards that are open, each by
 * its number, and with no card open it reads `Open — no card is open`. A page with no `Open` heading
 * and a page in a closed workstream are not judged.
 */
export function openHeadingRule(path: string, text: string): Finding[] {
  if (!workstreamOf(path) || inClosedWorkstream(path)) return [];
  const shows = openHeadingOf(text);
  const gives = openHeadingFor(text);
  if (shows === null || shows === gives) return [];
  return [[CYCLES, `the heading of Open reads "${shows}" and the page's cards give "${gives}" ` +
    `(05-pages.md § After How comes a section of its own, Plan; RULE.DEVEX.WORKSPACE.204) · ${WRITES_THE_PAGE}`]];
}

/** A page's line that loads the shared script, which builds the rail and folds it. */
const LOADS_PAGE_SCRIPT = new RegExp(`<script\\b[^>]*\\bsrc="[^"]*${anyNameOf(PAGE_SCRIPT)}"`, "i");

/**
 * The chrome every page with a rail owes its reader. The shared script builds the rail from the headings
 * and folds it, so a page that carries a rail and loads no shared script shows an empty outline.
 */
export function pageFurniture(text: string): Finding[] {
  if (!text.includes('id="rail"')) return [];                    // no rail is a short page's right
  if (LOADS_PAGE_SCRIPT.test(text)) return [];
  return [[FURNITURE,
    `The outline is not built and does not fold: the page carries a rail and loads no \`${PAGE_SCRIPT}\`. ` +
    "The shared script builds the rail from the headings and folds it (05-pages.md, The page itself) · " +
    "add the script's line at the end of the page — `spn-devex docs page add page <path>` writes a page with it"]];
}

/** The first word of every `<h2>`, lowercased — what decides a page's kind. */
function headings(text: string): string[] {
  return [...text.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi)]
    .map((m) => m[1].replace(/<[^>]+>/g, "").trim())
    .filter((h) => h.length > 0)
    .map((h) => h.split(/\s+/)[0].replace(/[:—-]+$/, "").toLowerCase());
}

const APPROACH_SECTIONS = ["why", "what", "plan", "how", "open", "deferred"];
/** The order a page written before Plan moved between What and How keeps: accepted until the rewrite pass moves it. */
const OLDER_SECTIONS = ["why", "what", "how", "plan", "open", "deferred"];

/** An arc as a heading's words or its id: `N017`, `ideate`, `follow-ups`, or an id ending `-what`. */
const arcHeading = (id: string | null, words: string): boolean =>
  /^(?:N\d{3}[a-z]?|ideate|follow-ups)\b/i.test(words) || (id !== null && (/^(?:N\d{3}[a-z]?|ideate|follow-ups)$/i.test(id) || /-what$/.test(id)));

/**
 * 05-pages.md § The approach document: What is told by construct and How by repository, and an arc is neither (RULE.DEVEX.WORKSPACE.487).
 * It names an arc as a heading of What or How, a status word or a developer's quoted line in How, and a code block, a file frame or a
 * tab set in What (the page is the summary, the arc page is the preview). A page still in the older order, Plan after How, owes its
 * rewrite pass and is told softly; a page in the new order is held to it.
 */
export function whatHowShape(text: string, older: boolean): Finding[] {
  const grade = older ? "SOFT" : "RULE";
  const where = "(05-pages.md § The approach document; RULE.DEVEX.WORKSPACE.487)";
  const out: Finding[] = [];
  const what = section(text, "What");
  const how = section(text, "How");
  for (const [name, body] of [["What", what], ["How", how]] as const) {
    if (body === null) continue;
    const arcs = [...body.matchAll(/<h([34])\b([^>]*)>([\s\S]*?)<\/h\1>/gi)]
      .filter((found) => arcHeading(/\bid="([^"]*)"/.exec(found[2])?.[1] ?? null, flat(found[3])))
      .map((found) => flat(found[3]));
    if (arcs.length)
      out.push([grade, `${name} has ${arcs.length === 1 ? "a heading that is an arc" : "headings that are arcs"}, ${listed(arcs)} — ${name === "What" ? "What is told by domain (an `h3`) and construct (an `h4`)" : "How is told by repository"}, ` +
        `and each arc's goal is its row in Plan ${where} · \`spn-devex docs cycles show <workstream>\` prints the rows`]);
  }
  if (how !== null) {
    const words = flat(how);
    const status = /\b(?:RUNNING|PROPOSED|DECIDED|LANDED|CARRIED|DROPPED)\b|\bis running\b|\bready for the go\b/.exec(words);
    if (status)
      out.push([grade, `How says "${status[0]}" — a status word belongs to the Plan row and the arc's page, and How says what changes in each repository and what ships ${where}`]);
    if (/<blockquote\b|<q\b/i.test(how) || /[“"][^“”"<>]{30,}[”"]/.test(words))
      out.push([grade, `How quotes a line of the developer — the developer's words are the arc's, and How says what changes and what ships ${where}`]);
    if (/\bThe batch\b/.test(words))
      out.push([grade, `How tells how the go runs — that is the go plan's, and How says what changes in each repository ${where}`]);
  }
  // THE ARC LINKS ARE PLAN'S ALONE, AND THE FIGURES ARE WHAT's AND HOW's (RULE.DEVEX.WORKSPACE.487): What and How link no arc and carry no `Arcs:` line,
  // no figure stands in Why, Plan, Open or Deferred, a What domain holds at most one, and How holds its release chain, exactly one.
  const figures = (body: string): number => (body.match(/<figure\b[^>]*\bclass="dl-figure"/g) ?? []).length;
  for (const [name, body] of [["What", what], ["How", how]] as const) {
    if (body === null) continue;
    const link = /<a\b[^>]*\bhref="(?:[^"]*#(?:N\d+[a-z]?|ideate|follow-ups)\b|(?:[^"]*\/)?notes\/(?:N\d+[a-z]?|ideate|follow-ups)\/)[^"]*"/i.exec(body);
    if (link || /\bArcs:/.test(flat(body)))
      out.push([grade, `${name} ${link ? "links an arc" : "has an \`Arcs:\` line"} — Plan is the only place arcs are linked, and each Plan row's goal names the constructs the arc changes ${where}`]);
  }
  for (const name of ["Why", "Plan", "Open", "Deferred"]) {
    const body = section(text, name);
    if (body !== null && figures(body)) out.push([grade, `${name} holds a figure — figures stand in What (one for each domain, after its list, where the change is a shape) and in How (the release chain) ${where}`]);
  }
  if (what !== null) {
    const crowded = what.split(/<h3\b/i).slice(1).filter((domain) => figures(domain) > 1).length;
    if (crowded) out.push([grade, `${crowded === 1 ? "A What domain holds" : `${crowded} What domains hold`} more than one figure — at most one for each domain, after its list ${where}`]);
  }
  const deferred = section(text, "Deferred");
  if (deferred !== null && (/class="sds-tiles"/.test(deferred) || /<th\b/i.test(deferred) || /<tr\b[^>]*>(?:(?!<\/tr>)[\s\S])*<\/td>\s*<td\b/i.test(deferred)))
    out.push([grade, `Deferred is a catalog or a table of columns — it is one bordered list framed like Plan's rows: one column and no header row, each row the item in bold, its why-not-now line and an italic note, Needed for: …, naming what brings it back ${where}`]);
  if (how !== null && figures(how) !== 1)
    out.push([grade, `How holds ${figures(how) === 0 ? "no release chain" : `${figures(how)} figures`} — How's one figure is the release \`chain\`, then the repositories with Ships and After ${where}`]);
  if (what !== null) {
    const kinds = [/<pre\b/i.test(what) ? "a code block" : "", /class="sds-file"/.test(what) ? "a file frame" : "", /class="sds-tabset"/.test(what) ? "a tab set" : ""].filter(Boolean);
    if (kinds.length)
      out.push([grade, `What holds ${kinds.join(" and ")} — the page is the summary and the arc page is the preview, so What holds the decision, at most a small figure, and the links to the arc page ${where}`]);
  }
  return out;
}

/**
 * An opening, then Why -> What -> Plan -> How -> Open -> Deferred, in that order and nothing else
 * (05-pages.md § The approach document). `exempt` is the early workstream's page, which keeps the
 * shape it was written in and is held only to the skeleton.
 */
export function approachShape(text: string, exempt = false, closed = false): Finding[] {
  const heads = headings(text);
  if (!heads.length) return [];
  // The SKELETON decides the kind. A settled approach legitimately lacks Open, and a closed one lacks
  // Deferred — neither is a routing signal. Why + What + How is.
  const missing = ["why", "what", "how"].filter((s) => !heads.includes(s));
  if (missing.length)
    return [["RULE", "carries no " + missing.join(" + ") + " — this explains rather than argues, so " +
      `it is an overview: the README of the domain it expands, which the docs site draws (RULE.DEVEX.WORKSPACE.102 / 040). An approach ` +
      "is an opening, then Why > What > Plan > How > Open > Deferred"]];
  if (exempt) return [];

  const out: Finding[] = [];
  const where = "(05-pages.md § The approach document)";
  if (heads.includes("terms"))
    out.push(["RULE", `carries a Terms section, and an approach page has none ${where} · explain a word ` +
      "in brackets where it first appears; a word the product owns belongs in its construct's own Terms table"]);
  const others = [...new Set(heads.filter((h) => h !== "terms" && !APPROACH_SECTIONS.includes(h)))];
  if (others.length)
    out.push(["RULE", `carries ${others.join(" + ")} — an approach page is an opening, then Why > What > ` +
      `Plan > How > Open > Deferred, and nothing else ${where}`]);
  const named = heads.filter((h) => APPROACH_SECTIONS.includes(h));
  const inOrder = (list: string[]): boolean => named.map((h) => list.indexOf(h)).every((at, i, all) => i === 0 || at >= all[i - 1]);
  const older = !inOrder(APPROACH_SECTIONS) && inOrder(OLDER_SECTIONS);
  if (!inOrder(APPROACH_SECTIONS) && !older)
    out.push(["RULE", `sections run ${named.join(" > ")} — ` +
      `the order is Why > What > Plan > How > Open > Deferred ${where}`]);
  if (!closed) out.push(...whatHowShape(text, older));
  if (!/<p\b[^>]*class="(?:[^"]*\s)?sds-standfirst(?:\s[^"]*)?"/i.test(text))
    out.push(["RULE", "has no opening — one `p.sds-standfirst` in the header comes before Why " +
      "(05-pages.md § Masthead and opening; RULE.DEVEX.WORKSPACE.182) · `workstream open` writes the approach page with it"]);
  return out;
}

// ---------------------------------------------------------------------------- the masthead

// 05-pages.md § Masthead and opening (RULE.DEVEX.WORKSPACE.187, RULE.DEVEX.WORKSPACE.182).
// The header holds the Title (`h1`), an optional Description (`p.sds-subtitle`) and the Summary (one
// `p.sds-standfirst`), in that order, and nothing after the Summary. Every masthead finding is SOFT
// while the trees outside the foundation wait for their retrofit (the retrofit still owed); when every tree
// audits clean, change SECOND_PARAGRAPH to RULE, because the chapter states that rule as MUST.
const SECOND_PARAGRAPH = "SOFT";
const MASTHEAD = "SOFT";
const MASTHEAD_WHERE = "(05-pages.md § Masthead and opening; RULE.DEVEX.WORKSPACE.187)";

/**
 * The page kinds the masthead rule binds, read from a page's file name. The index of artifacts has
 * no masthead, no Description and no Summary, and a guide page's file name names no kind of this
 * set, so the rule reads neither.
 */
export type MastheadKind = "concept" | "overview" | "construct" | "report" | "approach" | "preview";
export function mastheadKind(path: string): MastheadKind | null {
  const base = basename(path);
  if (base === HUB) return "concept";
  const suffix = /-(overview|construct|report|approach|preview)\.html$/.exec(base);
  return suffix ? suffix[1] as MastheadKind : null;
}

/** Text as a reader compares it: tags gone, entities resolved, curly apostrophes straight, spaces collapsed. */
const spoken = (html: string): string => flat(html).replace(/[’‘]/g, "'").replace(/[“”]/g, '"');

/**
 * The foundation Concept page's Title and Description, read from `DEC.DEVEX.WORKSPACE.143` in the register that
 * sits beside the page. Null, and the pair is not checked, where that register carries no such row
 * (every other repository) or where no register is found at all (a partner's workspace).
 * The row writes the Title in backticks and the Description in italics after *reads*; the Description
 * opens a sentence on the page, so its first letter is raised and a full stop closes it.
 */
export function hubPair(path: string): { title: string; subtitle: string } | "unreadable" | null {
  let folder = dirname(resolve(path));
  for (;;) {
    const register = decisionsRegister(folder);
    if (exists(register)) {
      const row = /^\|\s*DEC\.DEVEX\.WORKSPACE\.143\s*\|[^\n]*$/m.exec(read(register));
      if (!row) return null;
      const title = /`([^`\n]+)`/.exec(row[0])?.[1];
      const statement = /\breads\s+\*([^*\n]+)\*/.exec(row[0])?.[1];
      if (!title || !statement) return "unreadable";
      const subtitle = statement.charAt(0).toUpperCase() + statement.slice(1);
      return { title: spoken(title), subtitle: spoken(/[.!?]$/.test(subtitle) ? subtitle : subtitle + ".") };
    }
    const up = dirname(folder);
    if (up === folder) return null;
    folder = up;
  }
}

/**
 * The masthead of one page: `h1`, an optional `p.sds-subtitle`, exactly one `p.sds-standfirst`, in that
 * order, and no other paragraph. Only a page with a `<header>` is read; a missing header is the
 * header check's finding. An approach page's missing standfirst is `approachShape`'s RULE, so it is
 * not reported twice here.
 */
export function masthead(path: string, text: string, kind: MastheadKind | null = mastheadKind(path)): Finding[] {
  if (!kind) return [];
  const header = /<header\b[^>]*>([\s\S]*?)<\/header>/i.exec(text.replace(/<!--[\s\S]*?-->/g, " "));
  if (!header) return [];
  // A table's item cells hold paragraphs of their own (RULE.DEVEX.WORKSPACE.259), and none of them is the header's.
  const body = header[1].replace(/<table\b[\s\S]*?<\/table>/gi, " ");
  const out: Finding[] = [];
  const parts = [...body.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>|<p\b([^>]*)>([\s\S]*?)<\/p>/gi)].map((m) => {
    if (m[1] !== undefined) return { role: "h1", html: m[1] };
    const classes = (/\bclass\s*=\s*"([^"]*)"/i.exec(m[2])?.[1] ?? "").split(/\s+/);
    const role = classes.includes("sds-subtitle") ? "subtitle" : classes.includes("sds-standfirst") ? "standfirst" : "p";
    return { role, html: m[3] };
  });

  const subtitles = parts.filter((p) => p.role === "subtitle");
  const standfirsts = parts.filter((p) => p.role === "standfirst");
  const paragraphs = parts.filter((p) => p.role !== "h1");
  // One Description and one Summary are the header's whole allowance of paragraphs; anything past
  // that is a second paragraph, whatever its class says it is.
  const allowed = Math.min(subtitles.length, 1) + Math.min(standfirsts.length, 1);
  if (paragraphs.length > allowed) {
    const extra = paragraphs.length - allowed;
    out.push([SECOND_PARAGRAPH, `the header carries ${extra} paragraph${extra > 1 ? "s" : ""} past the ` +
      "Description and the Summary — the Summary is one paragraph, and nothing follows it in the " +
      `header ${MASTHEAD_WHERE} · fold the rest into the first section`]);
  }
  if (!standfirsts.length && kind !== "approach")
    out.push([MASTHEAD, `the header has no Summary — one \`p.sds-standfirst\` under the Title and the Description ${MASTHEAD_WHERE}`]);

  const order = parts.map((p) => p.role);
  const h1At = order.indexOf("h1"), subAt = order.indexOf("subtitle"), leadAt = order.indexOf("standfirst");
  if (subAt >= 0 && (subAt < h1At || (leadAt >= 0 && subAt > leadAt)))
    out.push([MASTHEAD, `the Description is out of place — it sits directly under the \`h1\` and above the Summary ${MASTHEAD_WHERE}`]);

  if (subtitles.length) {
    const count = spoken(subtitles[0].html).split(/(?<=[.!?])\s+(?=\S)/).filter((s) => words(s).length).length;
    if (count > 1)
      out.push([MASTHEAD, `the Description runs to ${count} sentences — it is one sentence, in plain language ${MASTHEAD_WHERE}`]);
  }

  if (kind === "concept") {
    const pair = hubPair(path);
    if (pair === "unreadable")
      out.push([MASTHEAD, "DEC.DEVEX.WORKSPACE.143 is in the register and its Title or Description could not be read from the row — " +
        "the row writes the Title in backticks and the Description in italics after *reads*"]);
    else if (pair) {
      const h1 = parts.find((p) => p.role === "h1");
      if (!h1 || spoken(h1.html) !== pair.title)
        out.push([MASTHEAD, `the foundation Concept page's Title is not DEC.DEVEX.WORKSPACE.143's, word for word — "${pair.title}" ${MASTHEAD_WHERE}`]);
      if (!subtitles.length || spoken(subtitles[0].html) !== pair.subtitle)
        out.push([MASTHEAD, `the foundation Concept page's Description is not DEC.DEVEX.WORKSPACE.143's, word for word — "${pair.subtitle}" ${MASTHEAD_WHERE}`]);
    }
  }
  return out;
}

// ---------------------------------------------------------------------------- what the template leaves behind

/** Whether a page's `spn:doc` block says it is a surface page: variant `surface-page`, or `surface-page-preview` as the pages written before it were. */
export const isSurfacePreviewText = (text: string): boolean => /<!--\s*spn:doc[\s\S]*?"variant"\s*:\s*"surface-page(?:-preview)?"/.test(text);

const LEGACY_SURFACE_PAGE = /<!--\s*spn:doc[\s\S]*?"variant"\s*:\s*"surface-page-preview"/;

/**
 * RULE.DEVEX.WORKSPACE.535 and .536: a surface page holds a bar and the page's markup, and nothing else. It is held to the template: no
 * `{{…}}` slot left in, the bar with the page's title and the width, mode and Notes switches, a frame, one `<template id="page">` that
 * holds the markup, and the two metas that name the design system's version and the app's stylesheet. Words of the page's own stand in
 * the template, never beside the bar. A page written with the variant `surface-page-preview` is held to the shape it had, a frame over a
 * copy beside it.
 */
export function surfacePageShape(text: string): Finding[] {
  if (LEGACY_SURFACE_PAGE.test(text)) return legacySurfacePageShape(text);
  const parts: string[] = [];
  const bare = text.replace(/<!--[\s\S]*?-->/g, " ");
  const slots = (bare.match(/\{\{[^{}\n]*\}\}/g) ?? []).length;
  if (slots) parts.push(`still holds ${slots} template slot${slots === 1 ? "" : "s"}`);
  const switches = ["width", "mode", "notes"].filter((one) => !new RegExp(`data-surface="${one}"`).test(bare));
  if (!/class="sds-surface-bar"/.test(bare) || !/class="sds-surface-title"/.test(bare)) parts.push("has no bar with the page's title");
  else if (switches.length) parts.push(`has no ${switches.join(" and no ")} switch in its bar`);
  if (!/<iframe\b[^>]*class="[^"]*sds-surface-frame[^"]*"[^>]*>/.test(bare)) parts.push("has no frame for the page");
  if (!/<template\s+id="page(?:-(?:LIGHT|DARK)-(?:DESKTOP|TABLET|PHONE))?"[^>]*>/.test(bare)) parts.push("has no `<template id=\"page-<MODE>-<DEVICE>\">` holding the page's markup");
  if (/<template\s+id="page-[^"]*"[\s\S]*?(?:data-section=|class="sds-note")/.test(bare)) parts.push("holds a section wrapper or a note aside in the page's markup (the frame holds the render's output and nothing else; notes live in `#sample-notes`)");
  const notesJson = /<script\s+type="application\/json"\s+id="sample-notes"[^>]*>([\s\S]*?)<\/script>/.exec(bare)?.[1];
  if (notesJson !== undefined) { try { if (!Array.isArray(JSON.parse(notesJson))) throw new Error("not a list"); } catch { parts.push("has a `#sample-notes` that is no JSON list"); } }
  const ds = /<meta\s+name="surface-ds"\s+content="([^"]*)"/.exec(bare)?.[1];
  if (ds === undefined) parts.push("has no `surface-ds` meta naming the design system's version");
  else if (!slots && !/^\d+\.\d+\.\d+$/.test(ds.trim())) parts.push(`names \`${ds}\` in its \`surface-ds\` meta, which is no version`);
  const app = /<meta\s+name="surface-app-css"\s+content="([^"]*)"/.exec(bare)?.[1];
  if (app === undefined) parts.push("has no `surface-app-css` meta naming the app's stylesheet");
  else if (!slots && app.trim() && /^([a-z][a-z0-9+.-]*:|\/)/i.test(app.trim())) parts.push("names an app stylesheet that is no relative path (it is empty for Surface's own look)");
  const outside = bare.replace(/<template\b[\s\S]*?<\/template>/gi, " ").replace(/<script\b[\s\S]*?<\/script>/gi, " ").replace(/<header\b[\s\S]*?<\/header>/i, "");
  if (/<(?:h2|h3|section|table|ul|ol|p)\b/i.test(outside)) parts.push("holds words of its own beside the bar and the template");
  if (!parts.length) return [];
  return [["RULE", `a surface page ${parts.join(", and ")} (RULE.DEVEX.WORKSPACE.535, .536) · keep to the template: the bar, the frame and the page's markup in its template, with the two metas`]];
}

function legacySurfacePageShape(text: string): Finding[] {
  const parts: string[] = [];
  const bare = text.replace(/<!--[\s\S]*?-->/g, " ");
  const slots = (bare.match(/\{\{[^{}\n]*\}\}/g) ?? []).length;
  if (slots) parts.push(`still holds ${slots} template slot${slots === 1 ? "" : "s"}`);
  const switches = ["width", "mode", "notes"].filter((one) => !new RegExp(`data-surface="${one}"`).test(bare));
  if (!/class="sds-surface-bar"/.test(bare) || !/class="sds-surface-title"/.test(bare)) parts.push("has no bar with the page's title");
  else if (switches.length) parts.push(`has no ${switches.join(" and no ")} switch in its bar`);
  const frame = /<iframe\b[^>]*class="[^"]*sds-surface-frame[^"]*"[^>]*>/.exec(bare);
  if (!frame) parts.push("has no frame over the page's copy");
  else {
    const src = /\bsrc="([^"]*)"/.exec(frame[0])?.[1] ?? "";
    if (!src || /^([a-z][a-z0-9+.-]*:|\/)/i.test(src)) parts.push("frames an address that is not the copy beside it");
  }
  if (/<(?:h2|h3|section|table|ul|ol|p)\b/i.test(bare.replace(/<header\b[\s\S]*?<\/header>/i, ""))) parts.push("holds words of its own beside the bar and the frame");
  if (!parts.length) return [];
  return [["RULE", `a surface preview ${parts.join(", and ")} (RULE.DEVEX.WORKSPACE.535) · keep to the template: the bar and the frame only, and the page's own words in its copy`]];
}

/**
 * The copy a legacy surface preview frames names its own mode switch in a `preview-mode` meta and listens for the bar's message. A surface
 * page has no copy beside it, so only a page written with the variant `surface-page-preview` is read. Read only where the framed copy sits
 * beside the preview as a file; a copy that is not there is not judged here.
 */
export function surfacePageCopy(path: string, text: string): Finding[] {
  if (!LEGACY_SURFACE_PAGE.test(text)) return [];
  const bare = text.replace(/<!--[\s\S]*?-->/g, " ");
  const src = /<iframe\b[^>]*class="[^"]*sds-surface-frame[^"]*"[^>]*\bsrc="([^"]*)"/.exec(bare)?.[1];
  if (!src || /^([a-z][a-z0-9+.-]*:|\/)/i.test(src)) return [];
  let copy: string;
  try { copy = readFileSync(join(dirname(path), src.split(/[?#]/)[0]), "utf8"); } catch { return []; }
  const missing: string[] = [];
  if (!/<meta\s+name="preview-mode"/i.test(copy)) missing.push("the `preview-mode` meta");
  if (!/surface-page-preview/.test(copy)) missing.push("a listener for the message `{ \"surface-page-preview\": { mode, notes } }`");
  if (!missing.length) return [];
  return [["RULE", `the page a surface preview frames (${src}) lacks ${missing.join(" and ")} (RULE.DEVEX.WORKSPACE.536) · a page made by any other means carries the same meta and listener, or the bar's switches do nothing`]];
}

/** An arc's preview, by its fixed name in `notes/<arc>/` (`N<nnn>`, `ideate` or `follow-ups`). */
const isArcPreview = (path: string): boolean => new RegExp(`[\\\\/]notes[\\\\/]${ARC_PART}[\\\\/](?:arc|preview)\\.html$`).test(path);

// A comment every page keeps: the restated chapter, the page's `spn:doc` block, the approach page's `spn:closing` shape (replaced by the closing block at the close), the markers of a generated block, and the `no figure:` line that says why a long What has no figure.
export const KEPT_COMMENT = /^\s*(?:RESTATES:|spn:doc\b|spn:closing\b|\/?spn:region\b|no figure:)/;
const commentsOf = (text: string): string[] =>
  [...text.matchAll(/<!--([\s\S]*?)-->/g)].map((m) => m[1].replace(/\s+/g, " ").trim()).filter((one) => !KEPT_COMMENT.test(one));

/**
 * What an approach page or a preview keeps of its template (RULE.DEVEX.WORKSPACE.187, .228, .233, .238): a `{{…}}`
 * slot or one of the template's own comments left in, a section the template does not have, or a table in
 * Overview, all in one finding. An approach page's sections are `approachShape`'s; a page whose template
 * cannot be read is judged on its slots and its Overview alone.
 *
 * @param template  the model's text, where a caller holds one; the book keeps no HTML template of an approach page or a preview, so none is read
 */
export function templateShape(path: string, text: string, template: string | null = null): Finding[] {
  const preview = isArcPreview(path);
  if (!preview && !isApproachPage(path)) return [];
  const model = template ?? "";
  const parts: string[] = [];
  const slots = (text.replace(/<!--[\s\S]*?-->/g, " ").match(/\{\{[^{}\n]*\}\}/g) ?? []).length;
  if (slots) parts.push(`still holds ${slots} template slot${slots === 1 ? "" : "s"}`);
  const theirs = new Set(commentsOf(model));
  const kept = commentsOf(text).filter((one) => theirs.has(one)).length;
  if (kept) parts.push(`keeps ${kept} of the template's comment${kept === 1 ? "" : "s"}`);
  if (preview && model) {
    const allowed = new Set(headings(model));
    const extra = [...new Set(headings(text).filter((one) => !allowed.has(one)))];
    if (extra.length) parts.push(`carries ${extra.join(" + ")}, a section its template does not have`);
  }
  const overview = section(text, "Overview");
  if (overview !== null && /<table\b/i.test(overview)) parts.push("its Overview holds a table");
  if (!parts.length) return [];
  return [["RULE", `${basename(dirname(dirname(path))) === "notes" ? `notes/${basename(dirname(path))}/${basename(path)}` : basename(path)} ` +
    `${parts.join(", and ")} (RULE.DEVEX.WORKSPACE.187, .228, .233, .238) · fill every slot, drop the template's comments, ` +
    "keep to the template's sections, and say Overview in prose"]];
}

// ---------------------------------------------------------------------------- a page shown to the developer is filled

const FILLED_MEDIA = /<(?:img|svg|table|figure|iframe|video|canvas|picture|ul|ol|dl|pre|hr|a|button|input|details|nav|blockquote|math|object|embed|audio)\b/i;
const SLOT = /\{\{(?:(?!\{\{|\}\})[^\n])*\}\}/g;

/** A template, or a file under a `templates/` folder, is a model and holds slots by design. */
const TEMPLATE_FOLDER = new RegExp(`(?:^|\\/)${TEMPLATES}\\/`);
export const isTemplatePath = (path: string): boolean => TEMPLATE_FOLDER.test(slashes(path));

/** The `{{…}}` slots a page's text still holds, each once, outside comments, scripts, styles and code. */
export function slotsLeft(text: string): string[] {
  // The page's own `spn:doc` block is read; every other comment is a note.
  const bare = text.replace(/<!--(?!\s*spn:doc\b)[\s\S]*?-->/g, " ").replace(/<(script|style|code|pre)\b[\s\S]*?<\/\1>/gi, " ");
  return [...new Set(bare.match(SLOT) ?? [])];
}

/**
 * RULE.DEVEX.WORKSPACE.560: a page shown to the developer holds no placeholder and no empty section. One RULE finding for each
 * slot list, each section whose heading has nothing under it, and each section whose only content is a placeholder. A file under a
 * `templates/` folder is exempt, and a heading that is followed by a deeper heading is a section with parts, not an empty one.
 */
/**
 * A page's boxes open and close in pairs (RULE.DEVEX.WORKSPACE.579). One stray `</section>` closes its parent early, and every
 * block after it falls out of the section and loses the section's look: the blocks template's FOLD and COMPARISON did, on
 * 2026-11-24, and `docs page look` passed it because its layout held. Read with comments, scripts, styles and `pre` blanked out.
 */
const PAIRED = /<(\/?)(section|div|details|table|main|article|aside|nav|header|footer)\b[^>]*>/gi;
export function unpairedTags(text: string): Finding[] {
  const blank = (m: string) => m.replace(/[^\n]/g, " ");
  const bare = text.replace(/<!--[\s\S]*?-->/g, blank).replace(/<(script|style|pre|textarea)\b[\s\S]*?<\/\1>/gi, blank);
  const lineAt = (at: number) => bare.slice(0, at).split("\n").length;
  const open: Array<{ tag: string; line: number }> = [];
  for (const m of bare.matchAll(PAIRED)) {
    const tag = m[2].toLowerCase();
    if (!m[1]) { if (!m[0].endsWith("/>")) open.push({ tag, line: lineAt(m.index!) }); continue; }
    const top = open[open.length - 1];
    if (top?.tag === tag) { open.pop(); continue; }
    const where = top ? `, where the open box is the <${top.tag}> of line ${top.line}` : ", with no box open";
    return [["RULE", `line ${lineAt(m.index!)} closes a </${tag}>${where}: a box closed twice drops every block after it out of its section; close each box once (RULE.DEVEX.WORKSPACE.579)`]];
  }
  if (open.length) { const last = open[open.length - 1]; return [["RULE", `the <${last.tag}> of line ${last.line} is never closed; close each box once (RULE.DEVEX.WORKSPACE.579)`]]; }
  return [];
}

export function unfilledPage(path: string, text: string): Finding[] {
  if (isTemplatePath(path) || !/\.html?$/i.test(path)) return [];
  const out: Finding[] = [];
  const slots = slotsLeft(text);
  if (slots.length) out.push(["RULE", `this page still has slots to fill: ${slots.join(", ")}; fill them, or say it is a template (RULE.DEVEX.WORKSPACE.560)`]);
  const bare = text.replace(/<!--[\s\S]*?-->/g, " ").replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, " ");
  const heads = [...bare.matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi)];
  for (const head of heads) {
    const level = Number(head[1]);
    if (level === 1) continue;   // the masthead's own heading; its subtitle and standfirst are `masthead`'s
    const title = head[2].replace(/<[^>]*>/g, "").replace(/&[a-z]+;/g, " ").replace(/\s+/g, " ").trim();
    // A heading that says there is nothing ("Open — no card is open") is the generated block's own.
    if (/\bno card\b|\bnothing\b|\bnone\b/i.test(title)) continue;
    const from = head.index! + head[0].length;
    const rest = bare.slice(from);
    const stop = rest.search(/<h[1-6]\b|<\/section>|<section\b|<\/main>|<footer\b|<\/body>/i);
    const chunk = stop < 0 ? rest : rest.slice(0, stop);
    const next = stop < 0 ? null : /^<h([1-6])/i.exec(rest.slice(stop));
    if (next && Number(next[1]) > level) continue;
    if (stop >= 0 && /^<section\b/i.test(rest.slice(stop))) continue;
    if (FILLED_MEDIA.test(chunk)) continue;
    const spoken = chunk.replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").trim();
    if (!spoken) { out.push(["RULE", `the section "${title}" has a heading and nothing under it: fill it, or remove the section where the kind allows it (RULE.DEVEX.WORKSPACE.560)`]); continue; }
    if (!spoken.replace(SLOT, "").trim()) out.push(["RULE", `the section "${title}" holds only a placeholder: write what it says, or remove the section (RULE.DEVEX.WORKSPACE.560)`]);
  }
  return out;
}

/**
 * The agent's working detail on an approach page or a preview, by the list the turn's end reads too
 * (`lib/working-detail.ts`): each sentence that names a row or order number, an order's file, a rule id or a check's file name is flagged with the sentence to rewrite. A code block, a table, a
 * heading and a file's frame title are not read.
 */
export function workingDetail(path: string, text: string): Finding[] {
  if (!isArcPreview(path) && !isApproachPage(path)) return [];
  const prose = proseOf(text.replace(/<figcaption\b[\s\S]*?<\/figcaption>/gi, " "), true);
  return findWorkingDetail(prose).slice(0, 4).map((one) => ["SOFT",
    `names the agent's working detail, ${/^[aeiou]/.test(one.kind) ? "an" : "a"} ${one.kind}, in "${one.sentence.slice(0, 160)}" · say it in the goal's words and the ` +
    "developer's; an arc number, and a card's number beside its words, may stay"] as Finding);
}

/**
 * What a partner cannot open, on an approach page or a preview outside the builder's workspace, by the list the turn's
 * end reads too (`checks/partner-words.ts`): each kind found is flagged with the first words that name it. A code block,
 * a table, a heading and a file's frame title are not read.
 */
export function partnerWords(path: string, text: string): Finding[] {
  if (!isArcPreview(path) && !isApproachPage(path)) return [];
  const root = workspaceRoot(dirname(path));
  if (root && isBuilderWorkspace(root)) return [];
  const prose = proseOf(text.replace(/<figcaption\b[\s\S]*?<\/figcaption>/gi, " "), true);
  return findPartnerWords(prose).map((one) => ["SOFT",
    `names ${one.kind}, "${one.phrase}", which a partner cannot open · say it in the partner's product: what the platform does, ` +
    "why, and the ways to reach it, each with its trade-off (RULE.DEVEX.AGENT.160)"] as Finding);
}

/** An overview borrows its outline and carries no argument organs (05-pages). */
export function overviewShape(text: string): Finding[] {
  const organs = headings(text).filter((h) => h === "open" || h === "deferred");
  if (organs.length)
    return [["RULE", "overview carries " + organs.join(" + ") + " — those are an argument's organs. " +
      "A question found while writing an overview is an approach document waiting to be offered, or " +
      "a register row"]];
  return [];
}

/**
 * Each `<div class="sds-open">` with its own matching close, nesting counted.
 *
 * THE BLIND SPOT THIS CLOSES. Splitting the section on headings alone left the LAST card's chunk
 * running to the end of the section, so it borrowed whatever came after it. On the 009 page a card
 * carrying no options table passed, because a receipt table sat below it — and the card a writer adds
 * in a hurry is always the last one.
 */
function cardDivs(body: string): string[] {
  const out: string[] = [];
  for (const opening of body.matchAll(/<div\b[^>]*class="(?:[^"]*\s)?sds-open(?:\s[^"]*)?"[^>]*>/gi)) {
    const from = opening.index! + opening[0].length;
    let depth = 1;
    let at = from;
    for (const tag of body.slice(from).matchAll(/<div\b[^>]*>|<\/div\s*>/gi)) {
      depth += tag[0].startsWith("</") ? -1 : 1;
      if (depth === 0) { at = from + tag.index!; break; }
    }
    out.push(body.slice(from, at));
  }
  return out;
}

/**
 * Cards are h3 OR h4 — the corpus uses h4, and both read as a card to a person. Where the page marks
 * its cards with `<div class="sds-open">` those bounds win, because they are what the writer actually
 * drew. The heading split is the fallback for a page that does not.
 */
function cards(body: string): Array<[string, string]> {
  const out: Array<[string, string]> = [];
  const divs = cardDivs(body);
  const chunks = divs.length ? divs : body.split(/(?=<h[34]\b)/);
  for (const chunk of chunks) {
    const title = /<h[34]\b[^>]*>([\s\S]*?)<\/h[34]>/i.exec(chunk);
    if (title)
      out.push([title[1].replace(/<[^>]+>/g, "").trim().slice(0, 60),
                chunk.slice(title.index! + title[0].length)]);
  }
  return out;
}

// The Views part of a card: the labelled block `<span class="sds-key">Views</span>`. Only that label
// is read, so the word in a card's prose is not the part, and what the part says is never judged.
const VIEWS_PART = /<[a-z][a-z0-9]*\b[^>]*class="(?:[^"]*\s)?sds-key(?:\s[^"]*)?"[^>]*>\s*Views\s*:?\s*<\//i;

/**
 * Open and Deferred carry cards in the agreed shape (refs/decision-cards.md).
 *
 * A card in Open with no Views part does not say whether any other role read the choice
 * (RULE.DEVEX.WORKSPACE.242). A Deferred card is not asked for it.
 *
 * A card with no options is a status update; one with no recommendation makes the reader do the
 * analysis twice; a deferred one with no trigger is a question nobody will bring back. All three read
 * as progress, which is why they need a checker rather than a convention — the failure is invisible
 * to whoever wrote it.
 *
 * The card TITLE is excluded from every scan: a card called "options but no recommendation" otherwise
 * satisfies the recommendation check by naming it.
 */
export function openCards(text: string): Finding[] {
  const out: Finding[] = [];
  const open = section(text, "Open");
  if (open !== null)
    for (const [name, rest] of cards(open)) {
      if (!rest.includes("<table"))
        out.push(["RULE", `Open card "${name}" carries no options table — a card with no options is a status update (refs/decision-cards.md)`]);
      else if (!/recommend|(?:→|&rarr;|&#8594;)\s*(?:<[^>]+>)*\s*\**[A-D]\b/i.test(rest))
        out.push(["RULE", `Open card "${name}" carries no recommendation — the reader does the analysis twice (refs/decision-cards.md)`]);
      if (!VIEWS_PART.test(rest))
        out.push(["RULE", `Open card "${name}" carries no Views part. Add \`<span class="sds-key">Views</span>\` after What and before the ` +
          `options: one line on who spoke and why those views, then each view's reason in one or two plain sentences (RULE.DEVEX.WORKSPACE.242)`]);
    }
  const deferred = section(text, "Deferred");
  if (deferred !== null)
    for (const [name, rest] of cards(deferred))
      // A deferred card keeps its parts AND names what brings it back. "Later" is not a trigger; an
      // event somebody will notice happening is.
      if (!/\btrigger|\buntil\b|\bonce\b|\bwhen\b|\bbrings? it back\b/i.test(rest))
        out.push(["RULE", `Deferred card "${name}" names no trigger — what would bring it back (refs/decision-cards.md)`]);
  return out;
}

// ---------------------------------------------------------------------------- prose

/**
 * Records are exempt — RULE.DEVEX.WORKSPACE.096: a warmed record is a defect.
 *
 * What comes back is prose with a blank line at every block boundary, so a heading or a list item
 * never runs into the paragraph below it and reads as one long sentence. Headings, an outline rail,
 * the tag line and the book strip are not prose either — a reader learns from none of them.
 */
export function proseOf(text: string, isHtml: boolean): string {
  if (isHtml) {
    let t = text.replace(/<!--[\s\S]*?-->/g, " ");
    t = t.replace(/<(table|svg|pre|script|style|nav|h[1-6])\b[\s\S]*?<\/\1>/gi, " ");
    t = t.replace(HTML_BLOCK_END, "\n\n");
    return unescape(t.replace(/<[^>]+>/g, " "));
  }
  let t = text.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, " ");
  t = t.replace(/<!--[\s\S]*?-->/g, " ");
  t = t.replace(/```[\s\S]*?```/g, " ");
  const lines: string[] = [];
  for (const line of t.split("\n")) {
    // A record inside a blockquote is still a record: strip any '>' quote prefix before deciding. A
    // table row written as "> | a | b |" is a table, not a 60-word sentence.
    const stripped = line.replace(/^(?:\s*>)+\s*/, "").trim();
    if (stripped.startsWith("|") || stripped.startsWith("📖") || stripped.startsWith("`Lenses:")
        || MD_HEADING.test(stripped)) {
      lines.push("");
      continue;
    }
    if (MD_BLOCK_START.test(stripped)) lines.push("");
    lines.push(line);
  }
  t = lines.join("\n").replace(MD_LINK, "$1");
  t = t.replace(/\[!(?:NOTE|IMPORTANT|WARNING|TIP|CAUTION)\]/g, " ");
  // RULE.DEVEX.WORKSPACE.112 lets a rule quote the mistake it bans, and the marking is how a check tells quotation
  // from breach. That marking used to die on the strip below, which removes every `*` and backtick —
  // so `MARKED` was matching a string no longer carrying a marker, and a rule was flagged by itself.
  // Italic and code spans become sentinel-wrapped, which survives the strip. One delimiter in, one
  // sentinel out — never a space, and never two; `sentences()` turns each sentinel back into the
  // space the strip used to leave, so segmentation is unchanged to the character. Bold is emphasis
  // rather than quotation, so it is left for that same strip.
  t = t.replace(/`([^`\n]*)`/g, (_, inner: string) => QUOTE_L + inner + QUOTE_R);
  t = t.replace(/(?<!\*)\*([^*\n]{1,200})\*(?!\*)/g, (_, inner: string) => QUOTE_L + inner + QUOTE_R);
  return t.replace(/[*`#>[\]]/g, " ");
}

// A token is a word when it carries a letter or a digit — an em dash is not one. Python's `\w` is
// unicode-aware and JavaScript's is ASCII, so this names the class explicitly: without it every
// accented word would stop counting and every measured average would move.
const WORD_CHAR = /[\p{L}\p{N}_]/u;

export function words(s: string): string[] {
  return s.split(/\s+/).filter((t) => t && WORD_CHAR.test(t));
}

export type Sentence = [text: string, count: number];

/**
 * A prose sentence: split on . ! ? plus whitespace and on block boundaries; more than three words.
 *
 * A quotation sentinel becomes the space its delimiter used to leave, so what counts as a sentence
 * does not move when a rule quotes the mistake it bans. Only `voice()` reads the sentinels, and only
 * to tell a quotation from a breach.
 */
export function sentences(prose: string): Sentence[] {
  const plain = prose.split(QUOTE_L).join(" ").split(QUOTE_R).join(" ");
  const out: Sentence[] = [];
  for (const block of plain.split(BLOCK_BREAK))
    for (const s of block.split(SENT_END)) {
      const n = words(s).length;
      if (n > 3) out.push([s.split(/\s+/).filter(Boolean).join(" "), n]);
    }
  return out;
}

const countOf = (pattern: RegExp, text: string): number =>
  [...text.matchAll(new RegExp(pattern.source, pattern.flags.includes("g") ? pattern.flags : pattern.flags + "g"))].length;

/**
 * RULE.DEVEX.WORKSPACE.107 — how many prose sentences reach the reader, and how many were counted.
 *
 * A chapter and a concept keep their normative sentences out of the denominator: a rule binds a party
 * and its subject may not move, so the reader is reached in the sentence beside it. Every other seat
 * counts every sentence.
 */
export function reach(sents: Sentence[], kind: string): [reaching: number, counted: number] {
  let counted = sents.map(([s]) => s);
  if (kind === "chapter" || kind === "concept") counted = counted.filter((s) => !NORMATIVE.test(s));
  const hit = counted.filter((s) => YOU.test(s) || IMPERATIVE.test(s)).length;
  return [hit, counted.length];
}

export type Metrics = Record<string, number>;

/** The rates a tranche moves: counts, never a verdict. */
export function measure(sents: Sentence[], kind = "chapter"): Metrics {
  const [hit, counted] = reach(sents, kind);
  return {
    sentences: sents.length,
    words: sents.reduce((sum, [, n]) => sum + n, 0),
    past25: sents.filter(([, n]) => n > PAST_25).length,
    past30: sents.filter(([, n]) => n > PAST_30).length,
    you: sents.reduce((sum, [s]) => sum + countOf(YOU_ALL, s), 0),
    reach: hit,
    counted,
  };
}

/**
 * A number formatted the way Python's `:.Nf` formats it — halves to EVEN, not away from zero.
 *
 * `toFixed` rounds 12.5 up and Python rounds it down, so a reach share of exactly one in eight read
 * 13 % here and 12 % there. The verdict never moved, because the share is compared against the bar as
 * a float. What moves is the RATES TABLE, and that table is the baseline a tranche is measured
 * against — a one-point shift in it reads as the corpus having changed when only the printer did.
 */
function fixed(value: number, digits: number): string {
  const scale = 10 ** digits;
  const scaled = value * scale;
  const floor = Math.floor(scaled);
  const part = scaled - floor;
  const rounded = part > 0.5 ? floor + 1 : part < 0.5 ? floor : (floor % 2 === 0 ? floor : floor + 1);
  if (digits === 0) return String(rounded);
  const digitsOut = String(Math.abs(rounded)).padStart(digits + 1, "0");
  return (rounded < 0 ? "-" : "") + digitsOut.slice(0, -digits) + "." + digitsOut.slice(-digits);
}

export function opening(s: string, n = 6): string {
  return s.split(/\s+/).filter(Boolean).slice(0, n).join(" ") + "…";
}

/**
 * RULE.DEVEX.WORKSPACE.106 § Measure, over prose only.
 *
 * Every check holds on every file, with one exception the book states. On an operative surface the
 * two second-person counts do not apply, and the reach share is the whole measure (RULE.DEVEX.WORKSPACE.124).
 * CARD and ABOUT read marked text as quotation, never as prose (RULE.DEVEX.WORKSPACE.112).
 */
export function voice(prose: string, sents: Sentence[], kind = "chapter", operative = false): Finding[] {
  const out: Finding[] = [];
  const unmarked = prose.replace(MARKED, " ");

  const cardinality = [...unmarked.matchAll(CARD)];
  if (cardinality.length) {
    const eg = cardinality.slice(0, 4).map((m) => `${m[1]} ${m[2]}`).join(", ");
    out.push(["RULE", `${cardinality.length} cardinality-in-prose (${eg}) — RULE.DEVEX.WORKSPACE.162: name a set by its rule, not its count`]);
  }
  const idioms = [...unmarked.matchAll(IDIOM)].map((m) => m[1]);
  if (idioms.length) {
    const eg = [...new Set(idioms)].sort().slice(0, 4).map((i) => `"${i}"`).join(" · ");
    out.push(["RULE", `${idioms.length} idiom(s) — RULE.DEVEX.WORKSPACE.115: an idiom means something its words ` +
      `do not say, so a second-language reader cannot guess it: ${eg} · write the plain phrase`]);
  }
  const nAbout = [...unmarked.matchAll(ABOUT)].length;
  if (nAbout)
    out.push(["RULE", `${nAbout} construction(s) written about the reader, not to them — RULE.DEVEX.WORKSPACE.096 talks to the reader · say *you*`]);

  if (!sents.length) return out;
  const n = sents.length;

  // NOTHING HERE MEASURES LENGTH. An average and a thirty-word cap were both findings until the book
  // dropped them (`05-docs/01-corpus.md` § The readability bar, rule 4; `04-discipline.md` — *no rule
  // measures length, and no rule counts `you`*). A sentence may be long when the idea needs it, and
  // cutting the link between two ideas to make one shorter is the defect the count was causing.
  //
  // A register row is the one place a length rule survives, and it is a shape rather than a count —
  // one clause a sentence, because a row is a record. `ROW_LONG` below is that rule and stays.

  const bolted = sents.filter(([s]) => {
    if (!BOLT.test(s)) return false;
    const rest = s.replace(BOLT, "");
    return !(YOU.test(rest) || IMPERATIVE.test(rest));
  }).map(([s]) => s);
  if (bolted.length) {
    const eg = bolted.slice(0, 3).map((s) => `"${opening(s)}"`).join(" · ");
    out.push(["RULE", `${bolted.length} sentence(s) reach only by a tacked-on "… for you" — ` +
      `RULE.DEVEX.WORKSPACE.109: the measure serves personalization, so a sentence that reaches only by its last ` +
      `two words reached nobody: ${eg} · rewrite it to address the reader`]);
  }

  // AND NOTHING COUNTS `you`. A count of a pronoun cannot see an imperative, so it read every
  // instruction file as silent when it was anything but — which is why `operative` had to be carved
  // out of it, and a measure needing a carve-out for a whole class of surface was measuring the
  // wrong thing. What reaches the reader is judged by the reach share below and by a person.

  // THE REACH SHARE IS A STATISTIC, NEVER A FINDING (Q100, decided N13). It was reported per file as
  // a SOFT, and a share is not a defect in the file it is measured on: reaching the reader is three
  // moves, a script sees two of them, and the one it cannot see — a second person addressed without
  // the word *you* — is the commonest. So a file scoring low is as likely to be prose the counter
  // cannot read as prose that fails its reader, and a per-file verdict from a measure that admits it
  // under-counts is a verdict nobody can act on. It stays in the rates table at the foot of a run,
  // where a share is read across a corpus and compared against its bar, which is what a share is for.
  return out;
}

// ---------------------------------------------------------------------------- compressed sentences

// A verb in its base form or a regular form of it, or a word that only a verb phrase carries. An imperative is a
// sentence, so "Lead by example." passes.
const BASE_VERBS = ("accept act add agree allow answer apply arrive ask assign become begin belong bind block break bring " +
  "build call carry catch change check choose cite claim close come compare count cover create cross cut decide declare define " +
  "delete deliver depend derive describe design do drop earn edit end enter exist expect explain fail fall feel fill find finish " +
  "differ die govern match nest launch select capture validate draw demand admit gate store " +
  "fit fix flag follow forget gain get give go grant grow hand happen have hear help hide hold keep know land lead learn leave let " +
  "lift link list live load look lose make mark matter mean meet merge miss move name need note open order own parse pass pay pick " +
  "place point post print promote propose prove publish pull push put raise reach read record refuse release remove render replace " +
  "report require rest restate return reuse review rewrite rise rule run say see seem sell send serve set settle share ship show sit " +
  "skip sort speak split stand start state stay stop suit take talk teach tell test think touch treat try turn use wait walk want warn " +
  "win work wrap write").split(" ");
const IRREGULAR_VERBS = ("is are was were be been being am has had does did done made said told took taken gave given went gone came " +
  "saw seen knew known wrote written ran held kept left led lost met paid shown sent spent stood thought understood won built bought " +
  "brought caught chose chosen fell felt found got grew grown heard laid meant rose sat sold spoke spoken taught can could will would " +
  "shall should may might must").split(" ");
const VERB_FORMS = new Set(IRREGULAR_VERBS);
for (const verb of BASE_VERBS)
  for (const form of [verb, `${verb}s`, `${verb}es`, `${verb}ed`, `${verb}d`, `${verb}ing`, verb.replace(/y$/, "ies"), verb.replace(/y$/, "ied")])
    VERB_FORMS.add(form);
// A word ending in -s after a noun reads as a verb ("The tree folds."), and after a determiner or a number as a plural
// ("The limits across a view."). Short of a parser, that one distinction carries most of what the list misses.
const NOUN_BEFORE = new Set(("the a an this that these those each every one two three four five no some any its their our your " +
  "of in on at by for with to from per across under over and or both all").split(" "));
const hasVerb = (text: string): boolean => {
  if (/\b(?:don't|doesn't|never|not)\b/i.test(text)) return true;
  const words = text.toLowerCase().match(/[a-z'-]+/g) ?? [];
  return words.some((word, at) => VERB_FORMS.has(word)
    || (at > 0 && /[^su']s$/.test(word) && !NOUN_BEFORE.has(words[at - 1])));
};

/** A paragraph that opens with a bold run ending its own sentence, in markdown or on a page. */
const BOLD_LEAD_MD = /^(?:[-*] |\d+\. )?\*\*([^*\n]+?[.!?])\*\*/gm;
const BOLD_LEAD_HTML = /<(?:p|li|td)[^>]*>\s*<strong>([^<]+?[.!?])<\/strong>/g;

/**
 * The compressed sentences of one page (RULE.DEVEX.WORKSPACE.096): a bold lead that holds no verb, and three or more
 * clauses joined by semicolons. Semicolons that follow a colon separate a list's items, and are not counted.
 */
export function compressedSentences(text: string, isHtml: boolean): string[] {
  const out: string[] = [];
  for (const [, lead] of text.matchAll(isHtml ? BOLD_LEAD_HTML : BOLD_LEAD_MD))
    if (!hasVerb(lead.replace(/`[^`]*`/g, " "))) out.push(`a bold lead with no verb, "${lead.trim()}"`);
  for (const [sentence] of sentences(proseOf(text, isHtml)))
    if ((sentence.match(/;/g) ?? []).length >= 2 && !sentence.split(";")[0].includes(":"))
      out.push(`three clauses joined by semicolons, "${opening(sentence, 8)}"`);
  return out;
}

/** The compressed fault as one finding, on a page a person reads. It notes and refuses nothing. */
export function compressedRule(text: string, isHtml: boolean): Finding[] {
  const found = compressedSentences(text, isHtml);
  if (!found.length) return [];
  return [["SOFT", `${found.length} compressed sentence(s) — RULE.DEVEX.WORKSPACE.096 talks to the reader in whole sentences: ` +
    `${found.slice(0, 3).join(" · ")} · give the lead its verb, and join one clause to the next with a word`]];
}

// ---------------------------------------------------------------------------- registers

/**
 * Resolve the path first, exactly as `watched()` does. Testing the string as given made a register's
 * classification depend on where the checker was invoked from: `doc-check glossary.md`, run inside
 * `registers/`, saw no `/registers/` segment, so every row check was silently skipped and the file
 * was measured as a chapter.
 */
export function isRegister(path: string): boolean {
  const p = slashes(resolve(path));
  return inRegisters(p);
}

// 09-registers.md § Present truth rows — a row is never
// annotated, struck through, or left standing with a note, and it never names what it replaced.
// THE WORD IS NOT THE BREACH; the ruling is. A row legitimately says `superseding the working label
// "AGT"` — ordinary English about an enum value, a file set or a config key. So a ruling is only a
// ruling when a REGISTER ID sits inside the clause, and the two directions are read separately.
// One area segment, an optional second naming a sub-area inside it, then a number — the same
// grammar a decision id carries. The repository-letter form (`PD1`, `SD23`) is retired: every id
// this checker meets today names its domain, and a legacy form accepted here would let a stale
// supersession clause pass unnoticed.
const REGISTER_ID = "(?:[A-Z]{2,6}\\.[A-Z]{1,8}(?:\\.[A-Z]{1,8})?\\.\\d{1,4})";
const IS_REGISTER_ID = new RegExp("^" + REGISTER_ID + "$");
// The gap stops at `. ! ? ; |` so one clause never reaches into the next.
const RULE_GAP = "(?:[^|.!?;]|\\.(?=\\d)|\\.(?=[A-Za-z]))";
const RULES_OVER = new RegExp(
  "\\b(?:supersedes?|superseding|amends?|amending)\\b(?:\\s+in\\s+part)?" + RULE_GAP + "{0,70}?(" + REGISTER_ID + ")", "gi");
const RULED_BY = new RegExp(
  "\\b(?:superseded|amended)\\b" + RULE_GAP + "{0,60}?\\bby\\b" + RULE_GAP + "{0,40}?(" + REGISTER_ID + ")", "gi");
// An annotation the chapter names outright. `<s>` is deliberately absent — it is too short to tell
// from a stray angle bracket, and no corpus row has ever used it.
const ANNOTATED = /~~[^~\n]+~~|<del\b/i;
// SOFT, and the number is why. Both register files pass every other bar today, so a RULE turns a
// green file red in one commit — and a gate nobody can get green is a gate everybody learns to scroll
// past. When `doc-check <register>` reads zero, change this word to RULE. Nothing else moves.
const SUPERSESSION = "SOFT";

/**
 * A row ruling over another row, and a row wearing an annotation. Both are refused.
 *
 * `body` is the row's cells with links collapsed and `*` and backtick markup stripped, so an id reads
 * the same whether it was written bare or as a link. `raw` keeps the markup, because strikethrough IS
 * markup and stripping it first would hide the thing being looked for.
 */
export function supersession(rid: string, body: string, raw: string): Finding[] {
  const out: Finding[] = [];
  const over = [...new Set([...body.matchAll(RULES_OVER)].map((m) => m[1]).filter((id) => id !== rid))].sort();
  const under = [...new Set([...body.matchAll(RULED_BY)].map((m) => m[1]).filter((id) => id !== rid))].sort();
  for (const [name, how] of [...over.map((n) => [n, "rules over"] as const),
                             ...under.map((n) => [n, "is ruled by"] as const)])
    out.push([SUPERSESSION, `row ${rid} ${how} ${name} — a row states present truth and never names ` +
      `what it replaced (09-registers.md § A row states present truth) · rewrite the row, and let git ` +
      `keep the old wording`]);
  if (ANNOTATED.test(raw))
    out.push([SUPERSESSION, `row ${rid} carries struck-through or annotated text — a row is never ` +
      `annotated, struck through, or left standing with a note (09-registers.md § A row states ` +
      `present truth) · rewrite the cell, and let git keep the old wording`]);
  return out;
}

/** A cell that names the developer as the one who speaks: "The developer: …", "The developer said …". */
const SPOKEN = /\bthe developer\b(?:'s words)?\s*(?::|,|said|asked|wrote|answered|chose|approved)/i;

/**
 * RULE.DEVEX.WORKSPACE.106 § Rows — a register row takes the plain substrate and stays a record.
 *
 * Every table body line is a row: the first cell is its id and is skipped; links collapse to their
 * text; `*` and backtick markup is stripped for the count. A cell sentence past twenty-five words is
 * a finding. A bare *you* is a finding — a record is never warmed — unless the row mentions the word
 * as a term, in italics or in backticks.
 */
export function rows(text: string): [Finding[], Metrics] {
  const out: Finding[] = [];
  const sents: Sentence[] = [];
  const lines = text.split("\n");
  for (let i = 0; i < lines.length; i += 1) {
    const s = lines[i].trim();
    if (!s.startsWith("|") || TABLE_SEP.test(s)) continue;
    const next = i + 1 < lines.length ? lines[i + 1].trim() : "";
    if (TABLE_SEP.test(next)) continue;             // the header row
    let cells = s.split(/(?<!\\)\|/).map((c) => c.trim());
    if (cells.length && cells[0] === "") cells = cells.slice(1);
    if (cells.length && cells[cells.length - 1] === "") cells = cells.slice(0, -1);
    if (cells.length < 2) continue;
    const rid = cells[0].replace(MD_LINK, "$1").replace(/[*`]/g, "").trim() || `line ${i + 1}`;
    const body = cells.slice(1).map((c) => c.replace(MD_LINK, "$1"));
    if (IS_REGISTER_ID.test(rid))
      // Only a row with a register id: an Open card's `| **A** | option | cost |` table lives in this
      // same file and legitimately weighs a supersession as an option.
      out.push(...supersession(rid, body.join(" ").replace(/[*`]/g, " "), cells.slice(1).join(" ")));
    if (YOU.test(body.join(" ").replace(YOU_AS_TERM, " ")))
      out.push(["RULE", `row ${rid} says *you* — a record is never warmed (RULE.DEVEX.WORKSPACE.106 § Rows; 04-discipline § Voice discipline)`]);
    for (const cell of body) {
      const own = cell.replace(/[*`]/g, "");
      sents.push(...sentences(own));
      // THE DEVELOPER'S WORDS ARE KEPT WHOLE, so a quotation in a cell that names them as the speaker counts as one word of the row's own
      // sentence. Any other quotation is the row's own writing and is counted word for word.
      for (const [sent, n] of sentences(SPOKEN.test(own) ? own.replace(/"[^"]*"|“[^”]*”/g, "“quoted”") : own))
        if (n > ROW_LONG)
          out.push(["RULE", `row ${rid}: a sentence of ${n} words, "${opening(sent)}" — a row states ` +
            `one clause a sentence, none past twenty-five (RULE.DEVEX.WORKSPACE.106 § Rows) · split it`]);
    }
  }
  return [out, measure(sents, "register")];
}

// ---------------------------------------------------------------------------- kinds and templates

// How a stack spells a scaffold template. A stack DERIVES from the repo's own claim — `spn.devex.repo.json`
// `stack`. Nothing here may assume one stack: `.tmpl` and `dot-` are TypeScript's, and the
// `dot-` reason is npm's alone. This table READS the declaration and never authors it (RULE.SUPPORT.APPS.077).
const STACK_TEMPLATES: Record<string, { suffixes: string[]; dotPrefix: string | null }> = {
  TS: { suffixes: [".tmpl"], dotPrefix: "dot-" },
};
// The fallback for a stack with no row yet. It fails OPEN — checking a little more than it must —
// because every defect this checker has had was a gate that measured nothing and read as a pass.
const GENERIC_TEMPLATE = { suffixes: [".tmpl", ".template", ".j2", ".jinja", ".mustache", ".erb"], dotPrefix: null };
const stackCache = new Map<string, string | null>();

/** The stack a file's repository claims, or null. Walks up to the nearest `spn.devex.repo.json`. */
export function stackOf(path: string): string | null {
  let folder = dirname(resolve(path));
  for (;;) {
    if (stackCache.has(folder)) return stackCache.get(folder)!;
    const manifest = join(folder, "spn.devex.repo.json");
    if (exists(manifest)) {
      let claim: string | null = null;
      try { claim = JSON.parse(read(manifest))?.stack ?? null; } catch { claim = null; }
      stackCache.set(folder, claim);
      return claim;
    }
    const up = dirname(folder);
    if (up === folder) return null;
    folder = up;
  }
}

/**
 * The file a scaffold template becomes. `README.md.tmpl` is a README and is held to a README's bars,
 * so a new node is BORN in the one voice instead of being swept into it later. A template left in the
 * old voice regenerates the drift with every new node, and no amount of sweeping catches it.
 */
export function asWritten(path: string): string {
  const folder = dirname(path);
  let base = basename(path);
  const convention = STACK_TEMPLATES[stackOf(path) ?? ""] ?? GENERIC_TEMPLATE;
  for (const suffix of convention.suffixes)
    if (base.endsWith(suffix)) { base = base.slice(0, -suffix.length); break; }
  const prefix = convention.dotPrefix;
  if (prefix && base.startsWith(prefix)) base = "." + base.slice(prefix.length);
  return folder === "." && !path.startsWith("./") ? base : join(folder, base);
}

/**
 * A surface an agent acts from, rather than one a person reads to learn (RULE.DEVEX.WORKSPACE.110).
 *
 * Two members. The foundation's provider set, matched by its domains rather than by a bare
 * `providers/`, which is an ordinary folder name a consuming repo may use for its own code. And the
 * plugins' own instruction surface, which an agent loads every session and acts on. The scripts
 * beside them are code, never corpus. RULE.DEVEX.WORKSPACE.124 exempts this surface from the two second-person
 * counts. Reach still binds.
 */
export function isOperative(path: string): boolean {
  const p = slashes(resolve(path));
  // TWO DOMAINS, NOT THREE. `providers/devex/` was removed (RULE.DEVEX.AGENT.061): devex has one CLI and one
  // agent runtime, which are complementary surfaces rather than alternatives, so the seat held nothing
  // its own. An axis exists where a domain has alternatives.
  if (["/providers/apps/", "/providers/infra/"].some((d) => p.includes(d))) return true;
  return p.includes("/plugins/") && ["agents", "skills", "refs", "commands"].some((d) => p.includes(`/${d}/`));
}

/**
 * What the hook and the sweep read (RULE.DEVEX.WORKSPACE.106 § Reach): every .md under docs/, every README.md,
 * CONCEPT.md, every .html under artifacts/, an approach or overview page anywhere, and .html under
 * .spndevex/notes/. A scaffold template counts as the file it writes. Not .md under .spndevex/ —
 * arcs, orders and notes are state, not corpus — and nothing under a build or dependency directory.
 * Not a page's bundled copy either: it is a copy made to publish, and its page is what is read.
 */
export function watched(path: string): boolean {
  const p = slashes(resolve(asWritten(path)));
  const parts = p.split("/");
  if (parts.slice(0, -1).some((d) => SKIP.has(d))) return false;
  const base = parts[parts.length - 1];
  if (base.endsWith(BUNDLED_SUFFIX)) return false;
  if (base.endsWith(".md") && p.includes("/.spndevex/")) return false;
  // THE DOC CHECK READS `docs/` ONLY BY PATH: a Markdown file under a `content/`, `data/` or `artifacts/` folder is no seat file and is never read.
  if (base.endsWith(".md") && parts.slice(0, -1).some((d) => d === "content" || d === "data" || d === POCKET.artifacts)) return false;
  if (base.endsWith(".html"))
    return isApproachPage(base) || base.endsWith("-overview.html")
        || inArtifacts(p) || p.includes("/.spndevex/notes/") || ARC_PREVIEW.test(p);
  if (base === "README.md" || base === "CONCEPT.md") return true;
  if (!base.endsWith(".md")) return false;
  if (p.includes("/docs/")) return true;
  // The operative surface — the provider set and the plugins' instruction files. One predicate,
  // because RULE.DEVEX.WORKSPACE.124 measures that surface differently and must name the same set.
  return isOperative(p);
}

const KINDS = ["chapter", "readme", "concept", "artifact-html", "register"];

export function kindOf(path: string): string {
  const written = asWritten(path);
  const base = basename(written);
  if (base === "CONCEPT.md") return "concept";
  if (base === "README.md") return "readme";
  if (written.endsWith(".html")) return "artifact-html";
  if (isRegister(written)) return "register";
  return "chapter";
}

// ---------------------------------------------------------------------------- the shared styles

// 08-stylesheet.md § Stored and published pages: the check on a page
// refuses a link to a version that nobody cut. The finding carries the words below, and the hook
// reads them to tell the one finding it refuses a write for.
const UNCUT = "links a version of the shared styles that nobody cut";

/** A link or a script of a page that loads one of the served files: everything before the file's name. */
const SERVED_LINK = new RegExp(
  `\\b(?:href|src)="([^"]*)(?:${ANY_SERVED_NAMES.map((file) => file.replace(/\./g, "\\.")).join("|")})"`, "gi");
/** A version as the last folder of an address or a path: `…/1.0.0/`. */
const VERSION_FOLDER = /(?:^|\/)(\d+\.\d+\.\d+)\/$/;

/** The plugin's `styles/` folder, found from this file: `src/styles/` from source, beside `dist/` when installed. */
function ownStylesDir(): string | null {
  try { return stylesDir(fileURLToPath(import.meta.url)); } catch { return null; }
}

/**
 * Each version a page links that `versions.json` does not hold, as one RULE finding that names the
 * version and the versions that exist. A page that names no version draws none, and neither does
 * any page where `versions.json` cannot be found, because then nothing says which versions exist.
 *
 * @param styles  the folder that holds `versions.json`; found from the plugin's own files when not given
 */
export function uncutVersions(text: string, styles: string | null = ownStylesDir()): Finding[] {
  if (styles === null) return [];
  const cut = Object.keys(cutVersions(styles));
  if (!cut.length) return [];
  const linked = [...text.matchAll(SERVED_LINK)].map((found) => VERSION_FOLDER.exec(found[1])?.[1])
    .filter((version): version is string => version !== undefined);
  return [...new Set(linked)].filter((version) => !cut.includes(version)).map((version): Finding =>
    ["RULE", `the page ${UNCUT}: \`${version}\`. \`versions.json\` holds ${cut.map((one) => `\`${one}\``).join(" · ")}. ` +
      `Link a version that exists, or cut this one first with \`spn-devex docs styles cut ${version}\` ` +
      "(08-stylesheet.md § Versioned stylesheet)"]);
}

/**
 * Whether a page holds its own copy of the styles: its text links no shared stylesheet. A fragment
 * carries no link of its own, so the page on disk answers for it, and a fragment of a page that is
 * not on disk is read as one of a page in the shared form.
 */
function holdsOwnCopy(path: string, text: string, fragment: boolean): boolean {
  if (linksSharedStyles(text)) return false;
  if (!fragment) return true;
  const stored = read(path);
  return stored !== "" && !linksSharedStyles(stored);
}

// ---------------------------------------------------------------------------- one file

/**
 * All findings for one file. A fragment is an Edit's new_string: path-based structure still applies,
 * the whole-document shape checks do not, and the prose measure runs only once the fragment carries
 * five prose sentences.
 *
 * A page that holds its own copy of the styles is named once, as a RULE finding with `OWN_COPY`. Its
 * path and its prose are still read, and its markup is not. Such a page under a workstream's
 * `closed/` folder is not read at all, and neither is a page's bundled copy.
 */
export function check(path: string, text: string, fragment = false, whole = text): Finding[] {
  // A bundled copy carries its page's styles inside it, to be published. Its page is what is read.
  if (path.endsWith(BUNDLED_SUFFIX)) return [];
  const isHtml = path.endsWith(".html");
  if (isHtml && holdsOwnCopy(path, text, fragment)) {
    if (inClosedWorkstream(path)) return [];
    const ownProse = proseOf(text, true);
    const ownSentences = sentences(ownProse);
    const found: Finding[] = [...structural(path), ["RULE", OWN_COPY]];
    if (!fragment || ownSentences.length >= 5) found.push(...voice(ownProse, ownSentences, kindOf(path), isOperative(path)));
    return found;
  }
  // A surface preview is a bar and a frame (RULE.DEVEX.WORKSPACE.535): the template's shape is all it is read for, never an arc's preview's.
  if (isHtml && !fragment && isSurfacePreviewText(text)) return [...structural(path), ...uncutVersions(text), ...surfacePageShape(text), ...surfacePageCopy(path, text)];
  const isApproach = isApproachPage(path);
  const isOverview = path.endsWith("-overview.html");
  const prose = proseOf(text, isHtml);
  const out: Finding[] = structural(path);
  if (isHtml) out.push(...uncutVersions(text));
  if (isHtml && !fragment) out.push(...unpairedTags(text));
  // Every page that carries a rail owes it the shared script, a preview and a samples index as much
  // as an approach page: a page rewritten whole and short of that line shows an empty outline.
  if (isHtml && !fragment) out.push(...pageFurniture(text));
  // AN OVERVIEW MOVES WITH THE CONSTRUCT PAGES IT SUMMARISES (RULE.DEVEX.WORKSPACE.581): its stamp is read against their seat files as they are now.
  if (isHtml && !fragment) out.push(...stampFindings(path, text));

  if ((isApproach || isOverview) && !fragment) {
    if (!/who this is for|audience/i.test(text))
      out.push(["BLOCK", "masthead names no audience — an artifact has no seat, so its content is decided by its audience (05-pages)"]);
    const terms = /<section id="s0"[\s\S]*?<\/section>/.exec(text);
    if (terms) {
      const n = [...terms[0].matchAll(/<tr>/g)].length - 1;
      if (n > 8) out.push(["BLOCK", `Terms carries ${n} rows; the bar is five to eight`]);
    }
  }
  if (isApproach) {
    if (!fragment) {
      const exempt = exemptWorkstream(path);
      out.push(...approachShape(text, exempt, inClosedWorkstream(path)));
      if (!exempt) out.push(...cyclesRule(path, text), ...headerRule(path, text));
      out.push(...figureRule(path, text));
    }
    out.push(...openCards(text));
  } else if (isOverview) {
    out.push(...overviewShape(text));
  }
  // The early workstream's own page keeps the shape it was written in, as it does for approachShape.
  if (isHtml && !fragment && !(isApproach && exemptWorkstream(path))) out.push(...masthead(path, text));
  // What the template left in, on the whole page; the working detail in whatever is written.
  if (isHtml && !exemptWorkstream(path) && !inClosedWorkstream(path)) {
    if (!fragment) out.push(...templateShape(path, text));
    out.push(...workingDetail(path, text), ...partnerWords(path, text));
  }
  if (isHtml && itemCellPage(path) && !inClosedWorkstream(path)) out.push(...columnRule(text));
  if (isHtml && !fragment && inPocket(path) && !inClosedWorkstream(path)) out.push(...sidebarRule(text));
  // A figure comes from a spec (RULE.DEVEX.WORKSPACE.523): one drawn by hand is named on every page and seat file this reads.
  out.push(...handDrawnRule(path, text));
  // A page of a repository's pocket, and a workstream's own pages (an approach page, a preview) while open.
  if (isHtml && !fragment && (inPocket(path) || ((isApproach || /(?:-?preview|arc)\.html$/.test(path)) && workstreamOf(path) !== null && !inClosedWorkstream(path))))
    out.push(...nameRule(text));

  // Where a paragraph, a list or a callout should have been a block: a page of a bounded kind, and a construct's seat file.
  const fit = isHtml ? fitKind(path) : (isSeatFile(path) ? "seat" : null);
  const judged = !(isHtml && (inClosedWorkstream(path) || exemptWorkstream(path)));
  // The hook scores what it was handed, so a fragment gets the same block and figure hints as a whole page (RULE.DEVEX.WORKSPACE.833).
  if (fit && judged) out.push(...blockFit(text, isHtml, fit, whole));
  // A mermaid fence is refused wherever a markdown page holds one, and a site's content page is read for its spellings as a seat file is (RULE.DEVEX.WORKSPACE.626, 628).
  if (!isHtml && path.endsWith(".md") && !fit) out.push(...spellingFindings(whole, /(?:^|[\\/])content[\\/][^\\/]+[\\/]pages[\\/]/.test(path)));
  if (!isHtml && fit && judged) out.push(...tableHintsOf(text).map((message): Finding => ["SOFT", message]));
  // A command a page shows is one the command line accepts today (RULE.DEVEX.WORKSPACE.557).
  if ((fit || (isHtml && inPocket(path))) && judged) out.push(...shownCommandFindings(text).map((message): Finding => ["SOFT", message]));
  // Every HTML page of the pocket and of an arc's notes starts from a docs template (RULE.DEVEX.WORKSPACE.554).
  if (isHtml && !fragment && startsFromTemplate(path)) out.push(...templateFrameFindings(text));
  if (isHtml) out.push(...publicLinkFindings(path, text));

  const sents = sentences(prose);
  if (!fragment || sents.length >= 5) out.push(...voice(prose, sents, kindOf(path), isOperative(path)));
  // A plugin file is the agent's to act on, and the compressed fault reads only the places a person reads.
  if (!isOperative(path) && !isRegister(path)) out.push(...compressedRule(text, isHtml));
  if (isRegister(path)) out.push(...rows(text)[0]);
  if (inBook(path)) out.push(...bookClassFaults(text, knownHolders(ownMarketplace())).map((f) => ["RULE", f] as Finding));
  if (inBook(path)) out.push(...workstreamCitations(path, text));
  return out;
}

/**
 * A public page links only inside `public/` or out of the repository, never into `private/` and never to a `.md` seat file (RULE.DEVEX.WORKSPACE.555).
 * A link with a scheme, a fragment and a `mailto:` leave the repository, so they are not read. Each finding names the link and what to do instead.
 */
export function publicLinkFindings(path: string, text: string): Finding[] {
  if (visibilityOf(path) !== "public" || !path.endsWith(".html")) return [];
  const out: Finding[] = [];
  const seen = new Set<string>();
  for (const found of text.replace(/<!--[\s\S]*?-->/g, " ").replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, " ").matchAll(/<a\b[^>]*?\bhref="([^"#]+)/gi)) {
    const href = found[1].replace(/[?].*$/, "");
    if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(href) || seen.has(href)) continue;
    seen.add(href);
    if (/\.md$/i.test(href)) out.push(["RULE", `a public page links the seat file \`${href}\` — link the built page, or the file's address on github.com, read from the repository's git remote (RULE.DEVEX.WORKSPACE.555)`]);
    else if (visibilityOf(resolve(dirname(path), href)) === "private") out.push(["RULE", `a public page links into private/, \`${href}\` — public/ is self-contained: link inside public/ or out of the repository (RULE.DEVEX.WORKSPACE.555)`]);
  }
  return out;
}

/** A page directly in one half of the artifacts pocket. */
const POCKET_HALF_PAGE = new RegExp(`\\/${POCKET.artifacts}\\/(?:${VISIBILITY.public}|${VISIBILITY.private})\\/[^/]+\\.html$`);

/** A page that owes a docs template's frame: a page of the artifacts pocket, or one of an arc's own notes, never a sample, a view of the work or a template. */
export function startsFromTemplate(path: string): boolean {
  const norm = slashes(path);
  if (/\/(?:samples|work|templates|surface)\//.test(norm) || norm.endsWith(BUNDLED_SUFFIX)) return false;
  if (inPocket(path) || POCKET_HALF_PAGE.test(norm)) return true;
  return /\/notes\/(?:N\d+|ideate|follow-ups)\/[^/]+\.html$/.test(norm) && !inClosedWorkstream(path);
}

/** A page of a repository's artifacts pocket, other than its index. */
const inPocket = (path: string): boolean => {
  const parts = slashes(path).split("/");
  return parts.includes(POCKET.artifacts) && parts.includes("docs") && basename(path) !== "index.html";
};

/**
 * 05-pages.md: a page whose sidebar lists other pages is the index of artifacts, built from the index template, and no other
 * page has a sidebar of its own. A page of the artifacts pocket other than the index (it holds no `index-data` block) that holds a `<nav>`
 * linking to two or more other pages draws a finding. The page's own rail, `sds-rail`, holds its outline and the way back, and is not read.
 */
export function sidebarRule(text: string): Finding[] {
  if (/id="index-data"/.test(text)) return [];
  const sidebars = [...text.matchAll(/<nav\b([^>]*)>([\s\S]*?)<\/nav>/gi)]
    .filter(([, attrs]) => !/\bclass="[^"]*\bsds-rail\b/.test(attrs) && !/\bid="rail"/.test(attrs))
    .filter(([, , inside]) => [...inside.matchAll(/<a\b[^>]*\bhref="([^"#][^"]*)"/gi)].filter(([, href]) => !/^[a-z][a-z0-9+.-]*:/i.test(href)).length >= 2);
  return sidebars.length
    ? [["RULE", `this page holds a sidebar of links to other pages. Only the index of artifacts has one, written by \`spn-devex docs index write\` ` +
      "with each entry a page; a page that lists pages becomes an index of its own, or links its pages in a catalog (05-pages.md, the block table)"]]
    : [];
}

/** The words a list shows: tags dropped, entities read, and the part before a heading's dash. */
const shown = (html: string): string => html.replace(/<span class="sds-number">[\s\S]*?<\/span>/g, "").replace(/<[^>]+>/g, "").replace(/&mdash;/g, "—").replace(/&amp;/g, "&")
  .replace(/&[a-z]+;|&#\d+;/g, " ").split(" — ")[0].trim();
/** A word is a run that holds a letter or a digit; a dot, a dash or a `·` alone is not one. */
const counted = (name: string): number => name.split(/\s+/).filter((one) => /[\p{L}\p{N}]/u.test(one)).length;
const NAME_LIMIT = 3;

/**
 * 05-pages.md § The header and § What an overview and the Concept page hold: a page's short name, the block's `title`, is
 * at most three words and never a sentence (RULE.DEVEX.WORKSPACE.517), and each heading the page's rail shows, a
 * section's `h2` and every `h3` with an id, reads as a name of at most four words
 * (RULE.DEVEX.WORKSPACE.518). Both are read in a list, where a sentence cannot be told from its neighbours.
 */
export function nameRule(text: string): Finding[] {
  const out: Finding[] = [];
  const block = /<!--\s*spn:doc\s*(\{[\s\S]*?\})\s*-->/.exec(text);
  let title = "";
  if (block) {
    try {
      const parsed = JSON.parse(block[1]) as { title?: unknown; name?: unknown };
      title = String((typeof parsed.name === "string" && parsed.name.trim() ? parsed.name : parsed.title) ?? "");
    } catch { title = ""; }
  }
  // The number in front of a numbered name is an address, not a word of the name: `041 Improvements`, `N018 Docs tooling`, `03 Surface Types`
  // (and `040 - Hiring Demo Ready`, as the pages written before it).
  title = title.replace(/^(?:\d{2,3}|N\d{3})\s*(?:·\s*\S+\s*)?-\s+/, "").replace(/^(?:\d{2,3}|N\d{3})\s+(?=\S)/, "");
  // A fourth word is kept for one fixed term that breaks if cut, so four words warn and five refuse.
  const grade = (n: number): "RULE" | "SOFT" => (n > NAME_LIMIT + 1 ? "RULE" : "SOFT");
  if (title && !/\{\{/.test(title) && (counted(title) > NAME_LIMIT || /[.?!:]$/.test(title)))
    out.push([/[.?!:]$/.test(title) ? "RULE" : grade(counted(title)), `the page's name "${title}" is ${counted(title)} words or reads as a sentence — RULE.DEVEX.WORKSPACE.517: a short ` +
      "name is at most three words, a fourth only for one fixed term that breaks if cut, and the `<h1>` carries the promise · name the page in the words it uses for its subject"]);
  // The rail reads a section's first h2, wherever it sits inside it, and every h3 with an id (docs-page.js).
  const heads = [...text.matchAll(/<section id="[^"]+"[^>]*>(?:(?!<section\b|<\/section>)[\s\S])*?<h2[^>]*>([\s\S]*?)<\/h2>/g), ...text.matchAll(/<h3 id="[^"]+"[^>]*>([\s\S]*?)<\/h3>/g)]
    .map((found) => shown(found[1])).filter((name) => name && !/\{\{/.test(name));
  // A heading holds at most four words. The dash is left to the docs' own heading check (`spnutils data validate`): a page of the old workstream shape carries one in every heading.
  const long = heads.filter((name) => counted(name) > NAME_LIMIT + 1);
  if (long.length)
    out.push(["RULE", `${long.length} rail entr${long.length === 1 ? "y reads" : "ies read"} past four words (${long.slice(0, 3).map((name) => `"${name}"`).join(", ")}${long.length > 3 ? ", …" : ""}) — ` +
      "RULE.DEVEX.WORKSPACE.518: a heading is a short name of at most four words and never a sentence · shorten it, and put the rest in the text under it"]);
  return out;
}

/**
 * THE PAGE RULES READ FROM DISK. The Write and Edit hook reads what is typed; a page written any other way was never read.
 * This takes the saved file of an open or backlog workstream's preview or approach page and returns the findings of the
 * rules a heading and a section carry: 451 (a heading of at most four words, no comma), 497 (a section opens with its
 * overview, then a figure), 518 (a rail heading of at most four words), 487 (the Plan row's links) and, on a preview, 238
 * and 233 (`where-tree.ts`). A page in a closed workstream, and any other file, return none.
 */
export function pageRulesOnDisk(path: string): string[] {
  const isPreview = /(?:^|[\\/])(?:(?:[^\\/]*-)?preview|arc)\.html$/.test(path);
  if (!path.endsWith(".html") || !(isPreview || isApproachPage(path))) return [];
  const home = workstreamOf(path);
  if (!home || inClosedWorkstream(path) || exemptWorkstream(path)) return [];
  const text = read(path);
  if (!text) return [];
  const found: string[] = [...titleFindingsOnDisk(path)];
  const rows: Finding[] = [...nameRule(text), ...handDrawnRule(path, text)];
  if (isApproachPage(path)) {
    rows.push(...figureRule(path, text));
    const plan = section(text, "Plan");
    const table = plan ? /<table\b[\s\S]*?<\/table>/i.exec(plan)?.[0] : undefined;
    if (table) rows.push(...planRowSamples(table, home.folder));
  }
  if (isPreview) found.push(...whereTreeFindings(text));
  // A SOFT finding is advice, and a turn does not end on advice: only what the rule refuses is read from disk.
  return [...found, ...rows.filter(([severity]) => severity === "RULE").map(([, message]) => message)];
}

/** A book chapter: a markdown file under a folder named `spn-foundation/docs/`. */
const inBook = (path: string): boolean => path.endsWith(".md") && slashes(path).includes("/spn-foundation/docs/");

/** The workstream folders this workspace holds, in every state, as `NNN-subject`; empty outside a workspace. */
function ownWorkstreams(path: string): string[] {
  const root = workspaceRoot(dirname(resolve(path)));
  if (!root) return [];
  return (["backlog", "open", "closed"] as const).flatMap((state) => {
    try { return readdirSync(workstreamsDir(root, state)).filter((name) => /^\d{3}-/.test(name)); } catch { return []; }
  });
}

/**
 * Book text that cites this workspace's own work: a workstream's folder name, `workstream 036`, or one of its arcs or cards
 * written beside its number (`036 N018`, `036/N018`, `036 Q17`). The book states what holds, never the work that made it so.
 * Only the numbers of workstreams this workspace holds count, so a partner's own `Q3`, and an `N018` of nobody's, pass.
 */
export function workstreamCitations(path: string, text: string): Finding[] {
  const found = ownWorkstreams(path);
  const prose = text.replace(/<!--[\s\S]*?-->/g, " ");
  const out: Finding[] = [];
  for (const name of found) {
    const number = name.slice(0, 3);
    const cite = new RegExp(`${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}|\\bworkstream\\s+${number}\\b|\\b${number}[\\s/·.,-]+(?:N\\d{1,3}|[QqSs]\\d{1,3})\\b`).exec(prose);
    if (cite) out.push(["RULE", `the book cites a workstream, "${cite[0]}" · state what holds, without the work that made it so ` +
      "(a rule's reason is its own, and a workstream's id is this workspace's history)"]);
  }
  return out;
}

// ---------------------------------------------------------------------------- a column nobody reads down

/** The page kinds whose table cells read in three levels (RULE.DEVEX.WORKSPACE.259): a report sets its own tables. */
export function itemCellPage(path: string): boolean {
  const base = basename(path);
  if (isApproachPage(path) || base === HUB) return true;
  if (/-(overview|construct)\.html$/.test(base)) return true;
  // An arc's preview, by its fixed name in `notes/<arc>/` (`N<nnn>`, `ideate` or `follow-ups`), or a preview outside any workstream.
  return new RegExp(`[\\\\/]notes[\\\\/]${ARC_PART}[\\\\/](?:arc|preview)\\.html$`).test(path) || /-preview\.html$/.test(base);
}

/**
 * RULE.DEVEX.WORKSPACE.259: a table keeps a column only where a reader compares down it. A column, other than the
 * first, whose cells mostly hold sentences rather than short values draws a SOFT finding naming the column, saying to
 * make it a level of the item cell: the bold title, the line under it, one `Key: value` line in `sds-small`. A status
 * column, `th.sds-status-col`, is compared by design and never read here.
 */
export function columnRule(text: string): Finding[] {
  const out: Finding[] = [];
  for (const table of text.matchAll(/<table\b[\s\S]*?<\/table>/gi)) {
    const head = /<thead\b[\s\S]*?<\/thead>/i.exec(table[0])?.[0] ?? "";
    const headers = [...head.matchAll(/<th\b([^>]*)>([\s\S]*?)<\/th>/gi)].map((found) => ({ status: /sds-status-col/.test(found[1]), name: flat(found[2]) }));
    const body = (/<tbody\b[\s\S]*?<\/tbody>/i.exec(table[0])?.[0] ?? table[0]).replace(/<thead\b[\s\S]*?<\/thead>/i, "");
    const rows = [...body.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)]
      .map((found) => [...found[1].matchAll(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/gi)].map((cell) => cell[1]));
    const width = Math.max(headers.length, ...rows.map((row) => row.length));
    // A construct's Terms are three columns, Term · Contract term · Description: the word is compared with the
    // contract's spelling down the rows, and the Description is the meaning, so none of them is read as a column of
    // sentences. The old shape, one item cell with the contract term as a fact, is named.
    if (headers.length === 3 && headers[0].name === "Term" && headers[1].name === "Contract term" && headers[2].name === "Description") continue;
    if (headers.length === 1 && headers[0].name === "Term" && /<h2\b[^>]*>\s*Terms\s*<\/h2>\s*<\/div>\s*(?:<div\b[^>]*>\s*)?$/i.test(text.slice(0, table.index))) {
      out.push(["SOFT", "the Terms table is one column of item cells — a construct's Terms are three columns, `Term` · `Contract term` · " +
        "`Description`: the word in bold, the contract's spelling in code style, and the meaning (RULE.DEVEX.WORKSPACE.259)"]);
      continue;
    }
    if (width < 2 || !rows.length) continue;
    for (let at = 1; at < width; at += 1) {
      if (headers[at]?.status) continue;
      const { long, cells, sentences } = sentenceColumn(rows.map((row) => row[at] ?? ""));
      if (!sentences) continue;
      const name = headers[at]?.name || `column ${at + 1}`;
      const first = headers[0]?.name || flat(rows[0][0] ?? "") || "a table";
      out.push(["SOFT", `the table that opens "${first.slice(0, 40)}" has a column, "${name.slice(0, 40)}", whose cells hold sentences ` +
        `(${long} of ${cells}) — a table keeps a column only where a reader compares down it, so make it a level of ` +
        `the item cell: the title in bold, the line under it, one \`Key: value\` line in \`sds-small\` (RULE.DEVEX.WORKSPACE.259)`]);
    }
  }
  return out;
}

// ---------------------------------------------------------------------------- shell writes

const HEREDOC = /<<-?\s*(['"]?)([A-Za-z_][A-Za-z0-9_]*)\1/g;
const REDIRECT = /(?:^|\s)(>>?)\s*([^\s;|&<>]+)/g;
const TEE = /\btee\b\s+(?:-a\s+)?([^\s;|&<>]+)/g;
const SEGMENT = /[;|&\n]+/;

/**
 * The files a `sed -i` invocation rewrites, or none if it is not editing in place.
 *
 * Tokens decide this, never a pattern: sed's file operands sit AFTER its script, and a regex that
 * simply took the next token captured `s/a/b/` and let the real file through. BSD's `-i` takes a
 * backup suffix, often the empty string, and `-e`/`-f` each consume the token after them — so the
 * script is skipped only when neither flag supplied one.
 */
function sedFiles(args: string[]): string[] {
  if (!args.some((t) => t === "-i" || t.startsWith("-i"))) return [];
  const scripted = args.some((t) => t === "-e" || t === "-f");
  const files: string[] = [];
  let skipNext = false;
  let seenScript = false;
  for (const t of args) {
    if (skipNext) { skipNext = false; continue; }
    if (t === "-e" || t === "-f") { skipNext = true; continue; }
    if (!t || t.startsWith("-")) continue;
    if (!scripted && !seenScript) { seenScript = true; continue; }   // the bare script expression
    files.push(t);
  }
  return files;
}

/**
 * Writers that name their target as an argument — `sed -i`, and a copy or a move whose destination is
 * its last operand. Their bytes are on disk rather than in the command, so a path-based guard decides
 * on these and a content measure cannot.
 */
function argvWrites(head: string): Array<[string, string]> {
  const out: Array<[string, string]> = [];
  for (const segment of head.split(SEGMENT)) {
    let tokens = shlexSplit(segment);
    if (tokens === null) continue;                  // an unbalanced quote — allow, never guess
    while (tokens.length && (["sudo", "env", "command", "nohup"].includes(tokens[0]) || /^\w+=/.test(tokens[0])))
      tokens = tokens.slice(1);
    if (!tokens.length) continue;
    const cmd = basename(tokens[0]);
    const args = tokens.slice(1);
    if (cmd === "sed") {
      out.push(...sedFiles(args).map((f) => [f, "inplace"] as [string, string]));
    } else if (["cp", "mv", "install", "rsync"].includes(cmd)) {
      const operands = args.filter((a) => !a.startsWith("-"));
      if (operands.length >= 2) out.push([operands[operands.length - 1], "copy"]);  // the destination is last
    }
  }
  return out;
}

/** A shell command split into words the way the shell would; null on an unbalanced quote. */
function shlexSplit(segment: string): string[] | null {
  const out: string[] = [];
  let word = "";
  let started = false;
  let quote: '"' | "'" | null = null;
  for (let i = 0; i < segment.length; i += 1) {
    const ch = segment[i];
    if (quote === "'") { if (ch === "'") quote = null; else word += ch; continue; }
    if (quote === '"') {
      if (ch === "\\" && i + 1 < segment.length) { word += segment[i + 1]; i += 1; }
      else if (ch === '"') quote = null;
      else word += ch;
      continue;
    }
    if (ch === "'" || ch === '"') { quote = ch; started = true; continue; }
    if (ch === "\\" && i + 1 < segment.length) { word += segment[i + 1]; i += 1; started = true; continue; }
    if (/\s/.test(ch)) { if (started) { out.push(word); word = ""; started = false; } continue; }
    word += ch;
    started = true;
  }
  if (quote !== null) return null;
  if (started) out.push(word);
  return out;
}

export type Write = [path: string, text: string | null, append: boolean, how: string];

/**
 * Every path a shell command writes, as (path, text, append, how).
 *
 * `how` is why the path was found, and it decides what a caller may conclude:
 *
 *   redirect · tee   the target of `>` `>>` or `tee`. A heredoc body comes back as `text`, which the
 *                    checker reads exactly as it reads a Write's content. Without one `text` is null —
 *                    a write the gate cannot measure, and it owes you that fact rather than a pass.
 *   inplace · copy   `sed -i`, `cp`, `mv`, `install`, `rsync`. The bytes are on disk, never in the
 *                    command, so `text` is always null.
 *
 * The hook's matcher covers Bash, so a file written through the shell is seen like any other — before
 * this the matcher fired and the handler read nothing.
 */
export function bashWrites(command: string): Write[] {
  const bare = (s: string) => s.trim().replace(/^['"]|['"]$/g, "");
  const out: Write[] = [];
  const lines = command.split("\n");
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    i += 1;
    const delimiters = [...line.matchAll(HEREDOC)].map((m) => m[2]);
    const head = line.replace(HEREDOC, " ");
    const targets: Array<[string, boolean, string]> = [
      ...[...head.matchAll(REDIRECT)].map((m) => [bare(m[2]), m[1] === ">>", "redirect"] as [string, boolean, string]),
      ...[...head.matchAll(TEE)].map((m) => [bare(m[1]), head.includes(" -a "), "tee"] as [string, boolean, string]),
    ];
    const bodies: string[] = [];
    for (const d of delimiters) {
      const body: string[] = [];
      while (i < lines.length && lines[i].trim() !== d) { body.push(lines[i]); i += 1; }
      i += 1;                                       // step over the delimiter's own line
      bodies.push(body.join("\n"));
    }
    targets.forEach(([target, append, how], n) => out.push([target, n < bodies.length ? bodies[n] : null, append, how]));
    // Content is never recoverable for these, so they carry no body and take no heredoc.
    for (const [target, how] of argvWrites(head)) out.push([bare(target), null, how === "inplace", how]);
  }
  return out;
}

// ---------------------------------------------------------------------------- the hook

const UNREAD: Record<string, string> = {
  redirect: "written by a shell redirect carrying no readable body",
  tee: "written through `tee` carrying no readable body",
  inplace: "edited in place, so the new text never appears in the command",
  copy: "put here by a copy or a move, so its bytes are only on disk",
};

/**
 * The findings of one written file, or null where nothing here reads it. `text` is the whole page, or the replacement alone with `fragment`.
 * The write check and the verify step before a commit both ask here. `whole` is the page a fragment stands in, where the caller holds it: a block
 * opens and closes on lines far apart, so its spelling is read from the whole page.
 */
export function findingsFor(path: string, text: string, fragment: boolean, whole = text): Finding[] | null {
  // A write into a plugin's source or tests is judged for a workstream's name, as the book is.
  const named: Finding[] = inPluginSource(path) ? pluginNameFaults(text, path).map((f) => ["RULE", f] as Finding) : [];
  if (!watched(path)) return named.length ? named : null;
  if (!text && !whole && !structural(path).length && !named.length) return null;
  return [...check(path, text, fragment, whole), ...named];
}

/** Whether a finding is one the write is refused for: a page that links a version of the styles nobody cut loads none. */
export const refuses = ([, message]: Finding): boolean => message.includes(UNCUT);

export function checkDoc(payload: Payload): Verdict {
  const supplied = payload.tool_input ?? {};
  const path = supplied.file_path ?? "";
  let found: Finding[] = [];
  let plural = false;
  let fragment = false;

  const site = path ? siteOf(path) : null;
  if (path && site) {
    // A BUILT SITE'S DATA FILE IS READ AS A SITE (RULES 622, 633 to 637): the file being written stands in for the one on disk.
    found = siteFindings(site, typeof supplied.content === "string" ? { file: path, text: supplied.content } : null);
  } else if (path) {
    fragment = supplied.content === undefined && supplied.new_string !== undefined;
    const read = findingsFor(path, supplied.content || supplied.new_string || "", fragment);
    if (read === null) return null;
    found = read;
  } else {
    const writes = bashWrites(supplied.command ?? "").filter((w) => watched(w[0]));
    if (!writes.length) return null;
    plural = writes.length > 1;
    for (const [target, text, append, how] of writes) {
      const tag = basename(target) + ": ";
      if (text === null) {
        found.push(["SOFT", tag + UNREAD[how] + " — the gate cannot measure this write. Write the " +
          "document with Write or Edit, or sweep the file afterwards, and it is checked"]);
        continue;
      }
      found.push(...check(target, text, append).map(([sev, msg]) => [sev, tag + msg] as Finding));
    }
  }
  if (!found.length) return null;

  const body = found.map(([sev, msg]) => `  - [${sev}] ${msg}`).join("\n");
  const moves = found.some(([, m]) => m.includes("RD.DOCS.04") || m.includes("RULE.DEVEX.WORKSPACE.096"))
    ? "\n  The four moves: split it · say *you* · define the term · land it on your reader — never " +
      "shorten (`refs/devex/workspace/docs/doc-sets.md` § One voice; rules RULE.DEVEX.WORKSPACE.106 · RULE.DEVEX.WORKSPACE.107)."
    : "";
  const subject = plural ? "these files miss" : "this file misses";
  // A GATE MUST SAY WHAT IT DID NOT CHECK. On an Edit the hook sees the REPLACEMENT TEXT and not the
  // document, so two whole classes of finding cannot be reached from here: a cell scored as prose
  // because nothing says it sits in a table, and an opening sentence that is only an opening sentence
  // relative to a paragraph this run never had. Saying so costs one line and stops a clean run
  // reading as more than it is.
  const limits = fragment
    ? "\n  This run scored the replacement text, not the document — a table cell reads as prose here, " +
      "and a paragraph's opening sentence is not a fragment's. Sweep the whole file to reach those: " +
      "`node doc-check.ts <path>`."
    : "";
  const note = `Doc standard — ${subject} bars the book states:\n${body}${moves}${limits}` +
    "\n  Load `refs/devex/workspace/docs/doc-sets.md` (One voice / Every surface / What " +
    "a site holds).";
  // THE ONE FINDING THIS HOOK REFUSES A WRITE FOR. A page that links a version nobody cut loads no
  // styles at all, and every other finding here is advice about a page a reader can still open.
  const uncut = found.filter(refuses);
  if (uncut.length)
    return { deny: `Denied: ${uncut.map(([, message]) => message).join(" · ")}`, note };
  return { note };
}

// ---------------------------------------------------------------------------- the sweep

function* walk(roots: string[]): Generator<string> {
  for (const root of roots) {
    let stat;
    try { stat = statSync(root); } catch { continue; }
    if (stat.isFile()) { yield root; continue; }
    const stack = [root];
    while (stack.length) {
      const dir = stack.pop()!;
      let entries: string[];
      try { entries = readdirSync(dir).sort(); } catch { continue; }
      for (const entry of entries) {
        const full = join(dir, entry);
        let entryStat;
        try { entryStat = statSync(full); } catch { continue; }
        if (entryStat.isDirectory()) { if (!SKIP.has(entry)) stack.push(full); }
        else if (watched(full)) yield full;
      }
    }
  }
}

type Stats = Metrics & { files: number; rule: number; soft: number };
const emptyStats = (): Stats => ({ files: 0, sentences: 0, words: 0, past25: 0, past30: 0,
  you: 0, reach: 0, counted: 0, rule: 0, soft: 0 });

/**
 * One markdown table per root. The register line measures the ROW sentences — the text the rows
 * tranche moves — so it is never summed into the prose line.
 */
function rates(root: string, stats: Record<string, Stats>): void {
  const line = (name: string, s: Stats, bar?: string) => {
    const n = s.sentences || 1;
    const c = s.counted || 1;
    return `| ${name} | ${s.files} | ${s.sentences} | ${fixed(s.words / n, 1)} | ` +
      `${fixed((100 * s.past25) / n, 0)} % | ${fixed((100 * s.past30) / n, 1)} | ` +
      `${fixed((100 * s.you) / n, 1)} | ${fixed((100 * s.reach) / c, 0)} % | ` +
      `${bar ?? "—"} | ${s.rule} | ${s.soft} |`;
  };
  console.log(`\n### rates · ${root}\n`);
  console.log("| kind | files | sentences | words/sentence | % past 25 | past 30 per 100 | " +
    "*you* per 100 | reach % | reach bar | files with RULE | files with SOFT |");
  console.log("| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |");
  const prose = emptyStats();
  for (const kind of KINDS.slice(0, -1)) {
    if (stats[kind].files) console.log(line(kind, stats[kind], `${REACH_BAR[kind]} %`));
    for (const key of Object.keys(prose) as Array<keyof Stats>) prose[key] += stats[kind][key];
  }
  console.log(line("prose (all four)", prose));
  if (stats.register.files) console.log(line("register (rows)", stats.register));
}

function sweep(roots: string[], summaryOnly: boolean): number {
  const total: Record<string, number> = { BLOCK: 0, RULE: 0, SOFT: 0 };
  let files = 0, dirty = 0;
  const perRoot: Array<[string, Record<string, Stats>]> = [];
  for (const root of roots) {
    const stats: Record<string, Stats> = Object.fromEntries(KINDS.map((k) => [k, emptyStats()]));
    for (const path of [...walk([root])].sort()) {
      const text = read(path);
      files += 1;
      const found = check(path, text);
      const kind = kindOf(path);
      const s = stats[kind];
      s.files += 1;
      const m = kind === "register" ? rows(text)[1] : measure(sentences(proseOf(text, path.endsWith(".html"))), kind);
      for (const [key, value] of Object.entries(m)) s[key] += value;
      const severities = new Set(found.map(([sev]) => sev));
      s.rule += severities.has("RULE") || severities.has("BLOCK") ? 1 : 0;
      s.soft += severities.has("SOFT") ? 1 : 0;
      if (!found.length) continue;
      dirty += 1;
      for (const [sev] of found) total[sev] += 1;
      if (summaryOnly) continue;
      console.log(relative(process.cwd(), path));
      for (const [sev, msg] of found) console.log(`   [${sev}] ${msg}`);
    }
    perRoot.push([root, stats]);
    // The built sites under the root: their search file and, for a DOCS site, their pages.
    for (const site of sitesUnder(root)) {
      const found = siteFindings(site);
      files += 1;
      if (!found.length) continue;
      dirty += 1;
      for (const [sev] of found) total[sev] += 1;
      if (summaryOnly) continue;
      console.log(relative(process.cwd(), site));
      for (const [sev, msg] of found) console.log(`   [${sev}] ${msg}`);
    }
  }
  if (!summaryOnly)
    console.log(`\n${files} documents scanned · ${dirty} with findings · ` +
      `BLOCK ${total.BLOCK} · RULE ${total.RULE} · SOFT ${total.SOFT}`);
  for (const [root, stats] of perRoot) rates(root, stats);
  // THE EXIT CODE MATCHES THE OUTPUT. This returned 0 while printing a RULE, so
  // `doc-check docs/ && echo clean` printed `clean` over a list of findings — and a gate read by its
  // colour is the failure this workstream opened on. SOFT stays 0: the corpus is swept for length and
  // not yet for reach, so a SOFT is a measurement rather than a verdict.
  return Math.min(total.BLOCK + total.RULE, 250);
}

if (runAlone("doc-check.ts")) {
  const argv = process.argv.slice(2);
  if (argv.includes("--bash-writes")) {
    // Every path a Bash command may write, one per line, for a guard that decides on the path alone.
    // One parser serves both hooks, so a new shell-write route is learned once. Content is not the
    // question here, so every route is printed whether or not its bytes were recoverable.
    const payload = readPayload();
    for (const [path] of bashWrites(payload.tool_input?.command ?? "")) console.log(path);
    process.exit(0);
  }
  if (argv.includes("--stdin")) {
    try { emit(checkDoc(readPayload())); } catch { /* never take the chain down */ }
    process.exit(0);
  }
  const roots = argv.filter((a) => !a.startsWith("-"));
  process.exit(sweep(roots.length ? roots : ["."], argv.includes("--summary")));
}
