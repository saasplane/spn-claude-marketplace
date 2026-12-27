// RESTATES: spn-foundation docs/04-capabilities/01-devex/03-agent/01-agent/02-review-gates.md § A proposal marks each of its parts Today, Decided
// or New (RULE.DEVEX.AGENT.202), and the rule that a decision is looked up and never invented (RULE.DEVEX.AGENT.100). The chapter is the source of truth.
//
// Words that say the developer decided something, in a reply or in a helper's brief, are held to an anchor: a card (`Q<n>`, `S<n>`), a decided line
// (`DEC.…`), a rule id, an entry of the ledger or the developer's own words in quotes. A brief that says "decided with the developer" and cites none
// hands a helper a decision nobody can find, which is how a rule gets invented; the refusal names the anchors that would do.
//
//   called by: events/pretooluse.ts, on a helper launch and the write of an order's brief; events/stop.ts, on a reply

/** Words that say a decision was made with or by the developer. */
const DECIDED = /\b(?:decided|agreed|settled|approved)\s+(?:with|by)\s+(?:the\s+)?(?:developer|you|them)\b|\bthe\s+developer\s+(?:decided|agreed|approved|settled|said)\b/i;
/** What anchors a decision: a card, a decided line, a rule, a ledger entry, a dated line of the developer's, or their words quoted. */
const ANCHOR = /\b[QS]\d{1,4}\b|\bDEC\.[A-Z]+\.[A-Z]+\.\d+|\bRULE\.[A-Z]+\.[A-Z]+\.\d+|\b(?:ledger|decided line|card)\b|\b\d{2}-\d{2}[ T]\d{2}:\d{2}\b|\b\d{4}-\d{2}-\d{2}\b|"[^"\n]{8,}"|\u201c[^\u201d\n]{8,}\u201d/i;
/** A sentence that says the decision is a wish or a wait. */
const NOT_YET = /\b(?:not|never|isn't|wasn't|hasn't)\s+(?:yet\s+)?(?:been\s+)?(?:decided|agreed|settled|approved)\b|\b(?:until|once|if|unless|before)\b|\b(?:must|should|will|awaiting)\b|\bneeds?\s+to\b/i;

/** The sentences of a text that say the developer decided something and hold no anchor in themselves or the sentence after. */
export function decidedWithoutAnchor(text: string): string[] {
  const prose = text.replace(/```[\s\S]*?```/g, "");
  const sentences = prose.split(/(?<=[.!?])\s+|\n+/).map((one) => one.trim()).filter(Boolean);
  const out: string[] = [];
  sentences.forEach((sentence, at) => {
    if (!DECIDED.test(sentence) || NOT_YET.test(sentence)) return;
    if (ANCHOR.test(sentence) || ANCHOR.test(sentences[at + 1] ?? "")) return;
    out.push(sentence.slice(0, 160));
  });
  return out;
}

/** Whether a helper's brief names the rule it carries out: a rule id or a decided line. */
export function namesRule(text: string): boolean {
  return /\bRULE\.[A-Z]+\.[A-Z]+\.\d+|\bDEC\.[A-Z]+\.[A-Z]+\.\d+/.test(text);
}

/** The refusal for a helper's brief, or null. */
export function briefRefusal(text: string): string | null {
  const found = decidedWithoutAnchor(text);
  if (!found.length) return null;
  return `this brief says a decision was made with the developer and cites nothing that holds it: "${found[0]}". ` +
    "Name the card (`Q<n>` or `S<n>`), the decided line (`DEC.…`), the rule or the developer's own words in quotes, so the helper reads the decision and never has to guess it (RULE.DEVEX.AGENT.100).";
}

/** The finding for a reply, in the stop hook's shape, or none. */
export function checkDecidedAnchor(reply: string): Array<{ check: string; message: string }> {
  const found = decidedWithoutAnchor(reply);
  if (!found.length) return [];
  return [{ check: "decided-without-anchor", message:
    `This reply says the developer decided something and cites nothing that holds it: "${found[0]}". Decisions are looked up and never invented: ` +
    "cite the card, the decided line or the developer's own words, or say it is a proposal (RULE.DEVEX.AGENT.100, RULE.DEVEX.AGENT.202)." }];
}
