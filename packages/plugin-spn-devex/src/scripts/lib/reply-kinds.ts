// RESTATES: spn-foundation docs/04-capabilities/01-devex/03-agent/01-agent/04-replies.md § Reply skeletons
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// The seven kinds of chat reply, told by what a reply does, and a note for a part of the kind's skeleton it leaves out.
//
//   welcome · answer · explain · direction · go · review-point · status · proposal · question · suggestion · correction · helper-report · ready · closing · handover
//   (the four the prompt hook names from an ask, explain, direction, go and review-point, keep every section optional, so the stop check notes none of them)
//
// THE KIND IS READ FROM THE REPLY'S OWN SIGNALS, never from a label: a reply with marked parts or `I propose` is a proposal, a card with
// options is a question, four labelled lines are a status, and so on. A reply that shows none of the signals is an answer, and an answer
// has no required part a machine can tell, so it is never noted. A reply that is of a kind and misses a part of the kind's skeleton is
// told once, as a note and never a refusal. It reads the reply's text and nothing more, so it costs well under a millisecond.
//
//   called by: events/stop.ts (the `reply-kind` check)

/** The icons the agent chapter gives, each with one meaning; a title carries at most one, at its start. */
export const ICONS = ["🚀", "🚢", "🏁", "✈️", "🛬", "✅", "🎯", "🤝", "🩹", "⏳", "🚧", "💡", "📚", "👋", "❓", "📦", "🔭", "🧠"] as const;
/** The icons that celebrate: only on work that has landed and is green. */
const CELEBRATE = ["🚀", "🚢", "🏁", "✅", "🎯"];
export type ReplyKind = "welcome" | "answer" | "explain" | "direction" | "go" | "review-point" | "status" | "proposal" | "question" | "suggestion" | "helper-report" | "correction" | "ready" | "closing" | "handover";
import { QUESTIONS } from "./challenge.ts";

type Warning = { check: string; message: string };

/** The parts each kind's skeleton holds, as the words that tell each part is there. */
const PARTS: Record<"proposal" | "suggestion" | "correction" | "ready", Array<[string, RegExp]>> = {
  proposal: [["where it lands", /where it lands/i], ["the shape", /the shape/i], ["previews", /\bpreviews?\b/i], ["what doesn't change", /what doesn['\u2019]?t change/i], ["costs and timing", /costs? and timing/i], ["views", /\bviews?\b/i]],
  suggestion: [["an S number", /\bS\d+\b/], ["options", /\|\s*option\s*\||^\s*-\s+\*\*[A-D]/im], ["if unanswered", /if unanswered/i]],
  correction: [["the change", /\bthe change:/i], ["the reason", /\bthe reason:/i], ["now", /^\s*now:/im]],
  ready: [["In it", /\bin it:/i], ["Not yet", /\bnot yet:/i], ["Look first at", /\blook first at:/i]],
};

const strip = (reply: string): string => reply.replace(/`{3}[\s\S]*?`{3}/g, (block) => block);

/** Every kind a reply shows signals of, in the order they first appear: a mixed reply takes each skeleton, the state first and the question last. */
export function replyKindsOf(reply: string): ReplyKind[] {
  const text = strip(reply);
  const found: Array<[ReplyKind, number]> = [];
  const add = (kind: ReplyKind, pattern: RegExp): void => { const place = text.search(pattern); if (place >= 0) found.push([kind, place]); };
  add("welcome", /^# 👋/m);
  add("handover", /^\s*continue:[\s\S]*^\s*model:/m);
  add("ready", /\b(?:is|are) ready for your review\b/i);
  add("closing", /^#{1,3} (?:✅|🚢|🏁|✈️|🛬|🚀) /m);
  add("proposal", /^\**Proposal:|\b(?:I propose|my recommendation|the proposal below|proposed shape)\b|^\**where it lands\**\s*$/im);
  add("suggestion", /^#{1,4} 💡 |^\**Suggestion:/im);
  add("correction", /^\s*the change:|^\s*the reason:|^#{1,3} 🩹 /im);
  add("question", /^\**Q\d+\b[\s\S]*(?:\boptions?\b|\|\s*option\s*\|)/im);
  return found.sort((a, b) => a[1] - b[1]).map(([kind]) => kind);
}

/** The kind a reply is, by its own signals: the first kind it shows, or an answer where it shows none. */
export function replyKindOf(reply: string): ReplyKind { return replyKindsOf(reply)[0] ?? "answer"; }

/**
 * A diagram or a line preview in a proposal is a plain code fence (no language) of boxes and arrows, at most 80 characters wide, so it reads in a chat
 * column and moves into the book as a `dg` figure unchanged. True where such a block has a line past 80 characters; a block with no box or arrow is
 * a record or a path list and is left alone.
 */
export function wideDiagram(reply: string): boolean {
  let open: { plain: boolean; lines: string[] } | null = null;
  for (const line of reply.split("\n")) {
    const fence = /^\s*```(\S*)\s*$/.exec(line);
    if (fence && !open) { open = { plain: fence[1] === "", lines: [] }; continue; }
    if (fence && open) {
      const drawn = open.plain && open.lines.some((row) => /[┌┐└┘│─├┤┬┴┼▶▼◀▲→←↔]|\+--|-->/.test(row));
      if (drawn && open.lines.some((row) => [...row].length > 80)) return true;
      open = null; continue;
    }
    open?.lines.push(line);
  }
  return false;
}

/**
 * The notes for a part of a skeleton a reply of its kind leaves out, and for a mixed reply that puts its question before its state. A question is a
 * card and the card command owns its layout, so it is never noted here; an answer has no required part, and nor have the four kinds the prompt names.
 * A closing is held to its six lines.
 */
export function checkReplySkeleton(reply: string): Warning[] {
  const kinds = replyKindsOf(reply);
  const notes: string[] = [];
  for (const kind of kinds) {
    if (!(kind in PARTS)) continue;
    const missing = PARTS[kind as keyof typeof PARTS].filter(([, pattern]) => !pattern.test(reply)).map(([name]) => name);
    if (missing.length) notes.push(`a ${kind.replace("-", " ")} leaves out ${missing.join(", ")}`);
  }
  if (kinds.includes("proposal") && wideDiagram(reply)) notes.push("a proposal's diagram or line preview is wider than 80 characters");
  if (kinds.length > 1 && kinds.includes("question") && kinds.indexOf("question") !== kinds.length - 1) notes.push("a mixed reply puts its question last, after the state");
  if (!notes.length) return [];
  return [{ check: "reply-kind", message:
    `This reply is ${kinds.length > 1 ? `mixed (${kinds.join(", ")})` : `a ${kinds[0].replace("-", " ")}`}, and ${notes.join("; ")}. ` +
    `Take the kind's skeleton from refs/devex/workspace/docs/replies/<kind>.md, in the order it states; a welcome, a closing and a handover keep the construct's shapes; a mixed reply takes both skeletons in order, the state first and the question last (RULE.DEVEX.AGENT.225).` }];
}

/**
 * A reply that ends waiting on a run in flight says what runs and when you hear (RULE.DEVEX.AGENT.227): the study of the last month found 56 replies
 * that ended on "waiting for" and left the developer to guess. A note on the last line only, and none where the reply names a duration or a time and
 * what runs.
 */
export function checkWaitingEnd(reply: string): Warning[] {
  const last = reply.trim().split("\n").filter((line) => line.trim()).slice(-3).join(" ");
  if (!/\b(?:waiting (?:for|on)|once (?:it|they|that|this) (?:finish|finishes|complete|completes|is done)|will report|i['\u2019]ll report|will tell you|until it finishes)\b/i.test(last)) return [];
  const when = /\b(?:about|around|in|within|~)\s*\d+\s*(?:s|sec|seconds?|min|minutes?|hours?|h)\b|\bat \d{1,2}[:.]\d{2}\b|\bnext (?:message|turn)\b|\bwhen it (?:finishes|ends)\b.*\b(?:i will|you will)\b/i.test(last);
  const what = /\b(?:suite|build|run|test|tests|check|release|deploy|pipeline|server|helper|agent|order|sweep|install|migration)\b/i.test(last);
  if (when && what) return [];
  return [{ check: "waiting-end", message:
    "This reply ends waiting on something in flight and does not say " + [!what ? "what runs" : "", !when ? "when you will hear" : ""].filter(Boolean).join(" or ") + ". " +
    "Name the run (its command or its helper) and when you hear: its time, or the turn it reports in, so the end of a turn is never a guess (RULE.DEVEX.AGENT.227)." }];
}

/** Whether a window's first message resumes a handover: the pasted block (its `continue:` and `pins:` lines) or a plain naming of one. */
export function resumeOf(prompt: string): { block: boolean; named: boolean } | null {
  const block = /^\s*continue:/im.test(prompt) && /^\s*pins:/im.test(prompt);
  const named = /^\s*(?:continue|resume)\b[^\n]{0,60}$|\bhandover\b|\bresume \S+/im.test(prompt.trim().slice(0, 300));
  return block || named ? { block, named } : null;
}

/** The ask a prompt is, the steps of the loop it reaches, and the kind of reply it earns: one line for the prompt hook, or an empty string for an ask it cannot tell. */
export function askLineOf(prompt: string): string {
  const text = prompt.trim();
  if (!text || text.length > 2000) return "";
  const pick = (ask: string, steps: string, kind: string): string => `This ask is ${ask}: it reaches ${steps}; reply as ${kind}.`;
  const resumed = resumeOf(text);
  if (resumed?.block) return "This window resumes a handover: skip the first-time orientation. Check the handover's model and pins against what stands, confirm what is live, and go to its next step, in this short form: Resuming <workstream> · <arc>, from the handover of <date>; Checked; Live; Next.";
  // A YES THAT ALSO ASKS IS BOTH: the question after it is answered in full, never cut to the few lines a direction or a closing takes.
  const lead = /^(?:yes|yeah|ok(?:ay)?|approved?|sure)\b[\s,.!]*/i.exec(text)?.[0];
  const rest = lead === undefined ? null : text.slice(lead.length);
  if (rest !== null && (/\?\s*$/.test(rest) || /\b(?:what|how|why|where|which)\s+(?:[\w-]+\s+){0,3}?(?:is|are|was|does|do|did|can|holds?|about)\b|(?:\b(?:and|also|but)|[,.;])\s+(?:is|are|was|does|do|did)\b/i.test(rest)))
    return pick("an approval and a question", "write and prove, and read", "a closing and an answer, the question answered in full");
  if ((rest !== null && /^(?:(?:u|you)\s+(?:can|may)\s+(?:delete|remove|merge|release|proceed|go ahead|do)(?:\s+(?:it|that|them|this))?)?[\s.!]*$/i.test(rest))
    || /^(?:go ahead|do it|merge it|release it|lgtm)\b[\s.!]*$/i.test(text) || /\ball approved\b/i.test(text)) return pick("an approval", "write and prove", "a closing");
  if (/\b(?:let['\u2019]?s go|the go|go on|keep going|execute)\b/i.test(text)) return pick("a go", "read, discuss, write and prove", "a go: what runs, in what order, and what stops for you");
  if (/^\s*(?:\d+[.)]|point \d+)|\b(?:review points?|feedback|i reviewed)\b/i.test(text)) return pick("a review point", "read, write and prove", "a review point: noted, being fixed or why not, and where it will show");
  if (/\b(?:explain|why (?:is|are|does|do|did)|what is|what are)\b/i.test(text)) return pick("a request to explain", "read", "an explanation: the plain version first, then one real example");
  if (/\b(?:propos(?:al|e)|share .{0,30}(?:options|shape|plan)|think|should we|what do you think|options|(?:make|write|draft|give) .{0,20}plan)\b/i.test(text)) return `${pick("a discussion", "read and discuss", "a proposal")} Check the thinking before you show it: ${QUESTIONS.join(", ")}.`;
  if (/\?\s*$/.test(text) || /^\s*(?:what|how|why|when|where|which|who|can|could|is|are|does|do|did|will|would)\b/i.test(text)) return pick("a question", "read", "an answer");
  if (/^\s*(?:fix|add|change|make|update|write|remove|delete|rename|move|build|create|show|share)\b/i.test(text)) return pick("a change", "read, write and prove", "a closing");
  if (text.length > 40) return pick("a direction", "read, and write or prove where it changes the work", "a direction: what is being done now, and where it is noted, in at most 4 lines");
  return "";
}

/** The cards a reply shows, by number, and whether each is shown whole (its why and what, or its options) and not in the short line. */
export function cardsShown(reply: string): Array<{ number: string; whole: boolean }> {
  const seen = new Map<string, boolean>();
  for (const block of reply.split(/\n(?=#{0,4} ?\**Q\d+ · )/)) {
    const number = /^#{0,4} ?\**(Q\d+) · /.exec(block)?.[1];
    if (!number) continue;
    seen.set(number, (seen.get(number) ?? false) || /^\**(?:Why|What)\b|\|\s*option\s*\||\boptions?\b|^\s*[A-D][.)]\s/im.test(block));
  }
  return [...seen].map(([number, whole]) => ({ number, whole }));
}

/** The most new cards one reply raises: work goes in batches, as a person's does, ordered by how much each blocks. */
export const MOST_CARDS = 3;

/**
 * A reply raises at most three new cards (RULE.DEVEX.AGENT.229): the rest are recorded when found and raised when those are answered or the work
 * reaches them. A form check on the cards the reply shows; a note and never a refusal.
 */
export function checkCardBatch(reply: string): Warning[] {
  const cards = cardsShown(reply);
  if (cards.length <= MOST_CARDS) return [];
  return [{ check: "card-batch", message:
    `This reply raises ${cards.length} cards at once (${cards.map((one) => one.number).join(", ")}). Raise at most ${MOST_CARDS}, ordered by how much work each blocks, ` +
    "record the rest as they are found, and raise them when these are answered or when the work reaches them; a status or closing says how many wait (RULE.DEVEX.AGENT.229)." }];
}

/**
 * A card shown whole before is shown short the next time (RULE.DEVEX.AGENT.229): one line with the number, the decision, each option in a few words
 * and the recommendation. `told` says whether a card was already shown whole in this exchange or an earlier one, read from the window note.
 */
export function checkCardRepeat(reply: string, told: (number: string) => boolean): Warning[] {
  const heading = (number: string): boolean => new RegExp(`^#{3,4} ${number} · `, "m").test(reply);
  const again = cardsShown(reply).filter((one) => one.whole && heading(one.number) && told(one.number)).map((one) => one.number);
  if (!again.length) return [];
  return [{ check: "card-repeat", message:
    `${again.join(", ")} ${again.length > 1 ? "were" : "was"} shown whole before and is shown whole again, unasked. Show it short: one line with the number, the decision, each option in a few words, ` +
    "and the recommendation with its reason, and the whole card when you ask for it (RULE.DEVEX.AGENT.229)." }];
}

/**
 * A ready reply gives its build line first and its links in a table (RULE.DEVEX.AGENT.230): two columns, What to look at and Where, in review order, the
 * Where always a full address with its protocol, host, port and path. A note for a ready reply with no build line or with an address that has no
 * protocol, and for any table that puts a link or a file path in a column but the last.
 */
export function checkLinksBlock(reply: string): Warning[] {
  const notes: string[] = [];
  const isReady = /\bready for (?:your )?review\b/i.test(reply);
  if (isReady && /https?:\/\/|\b(?:localhost|127\.0\.0\.1)\b|\|\s*Where\s*\|/i.test(reply)) {
    if (!/^[^|\n]*(?:\bbuild of\b|\bserved at\b)[^|\n]*$/im.test(reply)) notes.push("it has no build line saying which build and where it is served");
    const bare = reply.replace(/https?:\/\/\S+/g, " ").match(/(?:localhost|\d{1,3}(?:\.\d{1,3}){3}|[\w-]+(?:\.[\w-]+)+):\d{2,5}\S*/g) ?? [];
    if (bare.length) notes.push(`${bare[0]} is not a full address: give the protocol, host, port and path`);
  }
  for (const row of reply.split("\n").filter((line) => /^\s*\|/.test(line) && !/^\s*\|[\s:|-]+$/.test(line))) {
    const cells = row.trim().replace(/^\||\|$/g, "").split("|").map((cell) => cell.trim());
    if (cells.slice(0, -1).some((cell) => /https?:\/\/\S+|(?:^|\s)(?:[\w.-]+\/)+[\w.-]+\.[A-Za-z]{1,5}(?:\s|$)/.test(cell))) { notes.push("a table puts a link or a file path in a column but the last"); break; }
  }
  if (!notes.length) return [];
  return [{ check: "links-block", message: `A ready reply gives the build line first, then a table of What to look at and Where, with the full address last: ${[...new Set(notes)].join("; ")} (RULE.DEVEX.AGENT.230).` }];
}

/**
 * A short card keeps what a card seen before needs to be recollected (RULE.DEVEX.AGENT.229): the decision as a question, where it shows and when it was
 * discussed, each option on its own line with its effect, the recommendation, and what happens if it goes unanswered. A note for a short card that lacks
 * its where, an option's effect or its unanswered line; a card shown whole is the card command's.
 */
export function checkShortCard(reply: string, seen: (number: string) => boolean = () => true): Warning[] {
  const notes: string[] = [];
  const whole = new Set(cardsShown(reply).filter((one) => one.whole).map((one) => one.number));
  for (const block of reply.split(/\n(?=#{0,4} ?\**Q\d+ · )/)) {
    const number = /^#{0,4} ?\**(Q\d+) · /.exec(block)?.[1];
    if (number && whole.has(number)) continue;
    // Only a card seen before is held to the short form: a card shown for the first time is the card command's layout.
    if (!number || !seen(number) || /^\**(?:Why|What)\b|\|\s*option\s*\||\boptions?\b|^\s*[A-D][.)]\s/im.test(block)) continue;
    const options = block.split("\n").filter((line) => /^\s*[A-D]\s{2,}\S/.test(line) || /^\s*-\s+\*\*[A-D](?: ★)?\*\*/.test(line));
    const missing = [
      ...(!/^\s*(?:-\s+)?\**where\b/im.test(block) ? ["where it shows and when it was discussed"] : []),
      ...(options.length < 2 || options.some((line) => { const effect = line.replace(/^\s*-\s+\*\*[^*]+\*\*\s*/, "").replace(/^\s*[A-D]\s+/, ""); return !/:/.test(effect) && effect.trim().split(/\s+/).length < 3; }) ? ["each option on its own line with its effect"] : []),
      ...(!/if unanswered/i.test(block) ? ["what happens if it is unanswered"] : []),
    ];
    if (missing.length) notes.push(`${number} lacks ${missing.join(", ")}`);
  }
  if (!notes.length) return [];
  return [{ check: "short-card", message: `A short card keeps what is needed to recollect it: ${notes.join("; ")}. It drops only the long why, the code, the previews and the views (RULE.DEVEX.AGENT.229).` }];
}

/**
 * A reply's title takes one icon from the set, at its start, and a celebration icon only where the ledger shows a passing proof (RULE.DEVEX.AGENT.231).
 * A form check on the lines that open with `#`; a note and never a refusal. Pictographs outside the set, two in one title, or a celebration with no
 * passing proof are named.
 */
export function checkReplyTitle(reply: string, proved: boolean): Warning[] {
  const notes: string[] = [];
  const pictograph = /\p{Extended_Pictographic}\uFE0F?/gu;
  for (const line of reply.replace(/`{3}[\s\S]*?`{3}/g, " ").split("\n")) {
    const title = /^#{1,6}\s+(.*)$/.exec(line)?.[1];
    if (!title) continue;
    const icons = title.match(pictograph) ?? [];
    if (icons.length > 1) notes.push(`the title "${title.slice(0, 50)}" has ${icons.length} icons, and takes one`);
    for (const icon of icons) {
      if (!(ICONS as readonly string[]).includes(icon.replace("\uFE0F", "")) && !(ICONS as readonly string[]).includes(icon)) notes.push(`${icon} is no icon of the set`);
      else if (CELEBRATE.includes(icon.replace("\uFE0F", "")) && !proved && icons.length === 1 && /^[^\s]/.test(title)) notes.push(`${icon} celebrates work, and the ledger shows no passing proof`);
    }
  }
  if (!notes.length) return [];
  return [{ check: "reply-title", message: `A title takes one icon from the set, each with its one meaning, and a celebration icon only on landed, green work: ${[...new Set(notes)].slice(0, 3).join("; ")} (RULE.DEVEX.AGENT.231).` }];
}

/** The fence languages the design system's code view knows, and the plain fence. */
const FENCE_LANGUAGES = new Set(["", "diff", "yaml", "json", "ts", "tsx", "shell", "markdown", "tree", "text", "plain"]);
/** The HTML tags a reply never carries: the Markdown reader renders none of them. */
const HTML_TAG = /<\/?(?:div|span|br|p|b|i|u|em|strong|table|thead|tbody|tr|td|th|img|a|font|center|details|summary|sup|sub|h[1-6]|ul|ol|li|pre|code|hr|kbd|mark)\b[^>]*>/i;

/**
 * A reply uses only the blocks the design system's Markdown reader renders, so any reply can be shown on a web page as it is (RULE.DEVEX.AGENT.232): headings,
 * paragraphs, lists, bold, italic, inline code, links, quotes, callouts, tables, and fenced code in a language the code view knows. A note for an HTML tag, a
 * fence language the code view does not know (`bash` is `shell`), or a spacer line holding a literal U+00A0, which the chat panel drops (a spacer is an `&nbsp;` line between blank lines, which the web reader decodes too).
 */
export function checkRenderable(reply: string): Warning[] {
  const notes: string[] = [];
  for (const fence of reply.matchAll(/^`{3,}([A-Za-z0-9_+-]*)[^\n]*$/gm)) {
    const lang = fence[1].toLowerCase();
    // A closing fence has no language and is told from an opening one by the count of fences before it.
    if (lang && !FENCE_LANGUAGES.has(lang)) notes.push(`a \`${lang}\` fence is a language the code view does not know${lang === "bash" || lang === "sh" ? " (use `shell`)" : ""}`);
  }
  const outside = reply.replace(/`{3,}[\s\S]*?`{3,}/g, " ").replace(/`[^`\n]*`/g, " ");
  const tag = HTML_TAG.exec(outside)?.[0];
  if (tag) notes.push(`${tag.slice(0, 30)} is an HTML tag, and the reader renders none`);
  if (/^\u00a0\s*$/m.test(outside)) notes.push("a line holding only a literal U+00A0 is dropped by the chat panel: a spacer is an `&nbsp;` line between blank lines");
  if (!notes.length) return [];
  return [{ check: "reply-renders", message: `A reply is shown on a web page as it is, so it uses only the blocks the Markdown reader renders: ${[...new Set(notes)].slice(0, 3).join("; ")} (RULE.DEVEX.AGENT.232).` }];
}

/** The most lines a reply takes before its sections need a heading, a rule or a spacer between them. */
export const LONG_REPLY = 12;

/**
 * A long reply separates its sections (RULE.DEVEX.AGENT.232): a heading, a `---` rule between two moments, or a spacer line (`&nbsp;` between blank lines). A note for a reply of more than twelve lines outside any fence that has none of the three. A short reply and a list are left alone.
 */
export function checkSpacing(reply: string): Warning[] {
  const body = reply.replace(/`{3,}[\s\S]*?`{3,}/g, " ");
  const lines = body.split("\n").filter((line) => line.trim());
  if (lines.length <= LONG_REPLY) return [];
  if (/^#{1,6}\s/m.test(body) || /^---\s*$/m.test(body) || /^&nbsp;\s*$/m.test(body)) return [];
  return [{ check: "reply-spacing", message: `This reply runs ${lines.length} lines with no heading, rule or spacer between its sections. Separate them with a heading, a \`---\` rule between two moments, or a line holding \`&nbsp;\` between blank lines (RULE.DEVEX.AGENT.232).` }];
}

/**
 * A full card's recommended option carries ★ after its letter in the options table, and only one row does (RULE.DEVEX.AGENT.233): the recommendation line
 * with its reason stays under the table. A note for a whole card that recommends and has no starred row, or two.
 */
export function checkCardStar(reply: string): Warning[] {
  const notes: string[] = [];
  for (const block of reply.split(/\n(?=\**Q\d+ · |#{3,4} Q\d+ · )/)) {
    const number = /(Q\d+) · /.exec(block.split("\n")[0])?.[1];
    if (!number || !/^#{3,4} /.test(block) || !/\|\s*option\s*\|/i.test(block) || !/recommended/i.test(block)) continue;
    const stars = block.split("\n").filter((line) => /^\s*\|\s*\**[A-D]\**\s*★/.test(line)).length;
    if (stars !== 1) notes.push(`${number} has ${stars} starred rows`);
  }
  if (!notes.length) return [];
  return [{ check: "card-star", message: `A card that recommends marks the recommended option's row with ★ after its letter, in one row only: ${notes.join("; ")} (RULE.DEVEX.AGENT.233).` }];
}

/**
 * Markdown joins a single line break inside a paragraph (RULE.DEVEX.AGENT.234), so labels, views, steps and the clock line run together. A note for a
 * paragraph (lines with no blank line between them, outside a fence, a list, a table or a heading) in which two or more lines each start with a bold
 * label, ☐, ☒, ✓, ✗ or an emoji: each should be its own paragraph or a list item.
 */
export function checkJoinedLines(reply: string): Warning[] {
  const body = reply.replace(/`{3,}[\s\S]*?`{3,}/g, "\n\n");
  for (const paragraph of body.split(/\n\s*\n/)) {
    const lines = paragraph.split("\n").filter((line) => line.trim());
    if (lines.some((line) => /^\s*(?:[-*+]\s|\d+[.)]\s|\||#|>)/.test(line))) continue;
    const starts = lines.filter((line) => /^\s*(?:\*\*[^*]+\*\*|[\u2610\u2612\u2713\u2717]|\p{Extended_Pictographic})/u.test(line));
    if (starts.length >= 2) return [{ check: "joined-lines", message:
      `${starts.length} lines in one paragraph each start with a label, a mark or an icon (${starts[0].trim().slice(0, 30)}…), and Markdown joins a single line break. Make each its own paragraph with a blank line before it, or a list item (RULE.DEVEX.AGENT.234).` }];
  }
  return [];
}

/**
 * A code block holds only code, a command, a file tree, a record or a line preview of a screen (RULE.DEVEX.AGENT.235): anything read as words, a short
 * card, a status or review links included, is Markdown. The handover's fixed block alone stays fenced. A note for a fence that holds a short card, a
 * status or links.
 */
export function checkProseInFence(reply: string): Warning[] {
  const found: string[] = [];
  for (const block of reply.matchAll(/`{3,}([A-Za-z0-9_+-]*)[^\n]*\n([\s\S]*?)`{3,}/g)) {
    const text = block[2];
    if (/^\s*continue:[\s\S]*^\s*model:/m.test(text)) continue;
    if (/^\s*#{0,4}\s*Q\d+ · /m.test(text) && /if unanswered/i.test(text)) found.push("a short card");
    else if (["done", "running", "left", "needs you"].filter((label) => new RegExp(`^\\s*${label}\\b`, "im").test(text)).length >= 2) found.push("a status");
    else if (/^\s*\|\s*What to look at\s*\|/im.test(text)) found.push("review links");
    // A TREE WHOSE EVERY BRANCH HANGS FROM ONE ROOT AND CARRIES A STATE IS A CHECKLIST (RULE.DEVEX.AGENT.260).
    else if (/^[ \t]*[├└]─+ *[✅⏳🚧❓☐☒]/mu.test(text) && new Set(text.match(/^.*?(?=[├└])/gmu)).size === 1) found.push("a status drawn as a tree (it is a checklist)");
  }
  if (!found.length) return [];
  return [{ check: "prose-in-fence", message: `${[...new Set(found)].join(" and ")} sits in a code fence. A code block holds only code, a command, a file tree, a record or a line preview of a screen; words are Markdown, so write it as Markdown (RULE.DEVEX.AGENT.235).` }];
}
