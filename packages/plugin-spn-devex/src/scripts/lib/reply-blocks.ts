// RESTATES: spn-foundation docs/02-constructs/01-devex/03-agent/01-agent.md § Discussion — How the agent talks in a discussion
//           RULE.DEVEX.AGENT.185, one proposal is kept current while a shape is discussed, and the lenses' views are shown once for each proposal
//           RULE.DEVEX.AGENT.245, a reply holds three blocks, a Proposal, a Question and a Suggestion, and nothing else is a block
//           RULE.DEVEX.AGENT.246, a question never restates a settled choice, and approving the proposal is the decision
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// A reply's three blocks, read from its headings, and what each may hold. The Stop hook asks of a reply that sets out options whether a Question
// holds them, and of a Proposal, a Question and a Suggestion whether each holds only what the book says it holds. It judges the shape and never
// the words: a block it cannot find is no finding, and a reply with no block at all is read as it always was.
// Folding an approved proposal and an answered question into the docs without rewording (RULE.DEVEX.AGENT.247) is done at `decision land`, in the
// agent's hands, and is read there; no reply carries it.

type Warning = { check: string; message: string };

/** The three blocks of a reply: the one Proposal, each Question and each Suggestion, with the text under their headings. */
export type Blocks = { proposal: string | null; questions: string[]; suggestions: string[] };

const BLOCK_HEADING = /^[ \t]*(?:#{1,6}[ \t]*)?(?:\*\*|__)?[ \t]*(Proposal|Question|Suggestion)\b[^\n]{0,80}$/i;
const ANY_HEADING = /^[ \t]*(?:#{1,6}[ \t]+\S|(?:\*\*|__)[^\n]{1,60}(?:\*\*|__):?[ \t]*$)/;

/** A heading line's block name, or null: `**Proposal**`, `### Question — the name`, `Suggestion:`. A long line of prose is no heading. */
function blockNameOf(line: string): "proposal" | "question" | "suggestion" | null {
  const found = BLOCK_HEADING.exec(line);
  if (!found) return null;
  const rest = line.slice(line.toLowerCase().indexOf(found[1].toLowerCase()) + found[1].length).replace(/[*_#]/g, "").trim();
  // The heading is the block's name, a colon, a dash or a short title after it: a sentence that merely opens with the word is prose.
  if (rest && !/^(?:[:—–\-·]|\(|Q\d|S\d|\d)/i.test(rest) && rest.split(/\s+/).length > 6) return null;
  return found[1].toLowerCase() as "proposal" | "question" | "suggestion";
}

/** The blocks a reply holds, by heading. A block runs to the next block heading, or to any other heading, or to the reply's end. Fences are never headings. */
export function blocksOf(reply: string): Blocks {
  const out: Blocks = { proposal: null, questions: [], suggestions: [] };
  let name: ReturnType<typeof blockNameOf> = null;
  let body: string[] = [];
  let fenced = false;
  const close = (): void => {
    if (!name) return;
    const text = body.join("\n");
    if (name === "proposal") out.proposal = out.proposal === null ? text : `${out.proposal}\n${text}`;
    else if (name === "question") out.questions.push(text);
    else out.suggestions.push(text);
  };
  for (const line of reply.split("\n")) {
    if (/^[ \t]*(?:```|~~~)/.test(line)) { fenced = !fenced; body.push(line); continue; }
    if (!fenced) {
      const next = blockNameOf(line);
      if (next) { close(); name = next; body = []; continue; }
      // `Decided here` is part of the Proposal, never the end of it.
      if (name && ANY_HEADING.test(line) && !/decided here/i.test(line)) { close(); name = null; body = []; continue; }
    }
    if (name) body.push(line);
  }
  close();
  return out;
}

/** The items of a proposal's *Decided here* list: the bullets under that line, up to the next blank-then-heading line. */
export function decidedHere(proposal: string): string[] {
  const lines = proposal.split("\n");
  const at = lines.findIndex((line) => /decided here/i.test(line));
  if (at < 0) return [];
  const items: string[] = [];
  for (const line of lines.slice(at + 1)) {
    if (ANY_HEADING.test(line)) break;
    const bullet = /^[ \t]*(?:[-*+]|\d+[.)])[ \t]+(.+)$/.exec(line);
    if (bullet) items.push(bullet[1].trim());
  }
  return items;
}

const plain = (text: string): string => text.toLowerCase().replace(/[`*_>#]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
/** Lettered options, as a lettered table row or `A.`, `B)`, `**A**` lines: how many different letters there are. */
function letteredCount(text: string): number {
  const letters = new Set<string>();
  for (const line of text.split("\n")) {
    const found = /^[ \t]*(?:[-*+][ \t]+)?(?:\*\*|__)?([A-D])(?:\*\*|__)?(?:[.):\u2014:]|[ \t]+[-\u2014])[ \t]+\S/.exec(line) ?? /^\|[ \t]*\**[ \t]*([A-D])[ \t]*\**[ \t]*\|/.exec(line);
    if (found) letters.add(found[1]);
  }
  return letters.size;
}

/**
 * What the three blocks owe the book (RULE.DEVEX.AGENT.245, .246, .185): no round of a proposal beside the first, no options table in a Suggestion, a Question of two
 * or three options with a ★ on one, no Question that asks again what the proposal's *Decided here* list already holds, and the lenses' views shown once.
 */
export function checkReplyBlocks(reply: string): Warning[] {
  const text = reply.replace(/```[\s\S]*?```/g, "");
  const blocks = blocksOf(text);
  const out: Warning[] = [];
  const say = (message: string): void => { out.push({ check: "reply-blocks", message }); };
  if (/^[ \t]*(?:#{1,6}[ \t]*)?(?:\*\*|__)?[ \t]*(?:Proposal|Question|Suggestion)[ \t]*[(\[]?(?:round|v)[ \t]*\d+/im.test(text) || /^[ \t]*(?:#{1,6}[ \t]*)?(?:\*\*|__)?[ \t]*Round[ \t]+\d+\b/im.test(text))
    say("This reply sets out a round of a proposal. One proposal is kept current in the arc's notes and shown updated each time, with no round blocks and no second copy beside it (RULE.DEVEX.AGENT.185, .245).");
  for (const [at, one] of blocks.suggestions.entries())
    if (letteredCount(one) >= 2 || /^\|.*\|\s*$\n^\|[\s:-]*\|/m.test(one))
      say(`Suggestion ${at + 1} carries an options table or lettered options. A Suggestion is light: the idea, why, where it lands and when; an option that would change the proposal is a Question (RULE.DEVEX.AGENT.245).`);
  for (const [at, one] of blocks.questions.entries()) {
    const options = letteredCount(one);
    if (options > 3) say(`Question ${at + 1} sets out ${options} options. A Question has two or three real options, and a ★ on the recommendation (RULE.DEVEX.AGENT.245).`);
    else if (options >= 2 && !/★/.test(one)) say(`Question ${at + 1} has options and no ★ on the recommendation (RULE.DEVEX.AGENT.245).`);
  }
  if (blocks.proposal !== null) {
    const settled = decidedHere(blocks.proposal).map(plain).filter((item) => item.length >= 24);
    for (const [at, one] of blocks.questions.entries()) {
      const asked = plain(one);
      const again = settled.find((item) => asked.includes(item));
      if (again) say(`Question ${at + 1} asks again what the proposal's *Decided here* list already holds ("${again.slice(0, 80)}"). Approving the proposal is that decision, so no card asks it (RULE.DEVEX.AGENT.246).`);
    }
  }
  const views = text.split("\n").filter((line) => /^[ \t]*(?:#{1,6}[ \t]*)?(?:\*\*|__)[ \t]*(?:the[ \t]+)?(?:lens(?:es)?['’]?[ \t]+)?views?\b[^\n]{0,30}(?:\*\*|__)?:?[ \t]*$/i.test(line)).length;
  if (views > 1) say(`This reply shows the lenses' views ${views} times. They are shown once for each proposal, and a later reply names only what an answer changed (RULE.DEVEX.AGENT.185).`);
  return out;
}

/** Whether a sentence asks the reader to approve, which is the decision of a proposal and no choice between two things. */
export const asksApproval = (sentence: string): boolean => /\b(?:approve[ds]?|approval|go ahead|go-ahead|proceed|sign[- ]off|happy with|ok to|okay to)\b/i.test(sentence);
