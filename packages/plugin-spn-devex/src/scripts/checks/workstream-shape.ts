// A workstream kept as records is written in the words of its own shape: domain, page, part, decision, change, order, release, Overview, Delivery, step, patch.
// The words of the arc shape (arc, row, ideate arc, follow-ups arc, go part, and Plan, Topic, Area, Lens or Progress as a page heading) are refused with the line and the word to use.
// `#### Plan` under `## Proposed` is no old section: it says what an apply does, and page.ts takes it on an Infra page alone.
// An arc-shaped workstream keeps every word; this check is read only where a text goes into a record workstream.
//
//   called by: commands/workstream/overview.ts (bodyFile, which page.ts shares), before a body is written; deliverable.ts, decision.ts and order.ts, before the agent's own title or
//   words are written (lineFault); runbookShapeFaults by the unit test over every shipped runbook

/** A retired word or phrase, the pattern that finds it and the word that replaces it. */
const RETIRED: ReadonlyArray<{ found: RegExp; use: string }> = [
  { found: /\b(?:ideate|follow-ups) arcs?\b/i, use: "a domain's part, or a change" },
  { found: /\bgo parts?\b/i, use: "an order" },
  { found: /\bfunction bands?\b/i, use: "a domain" },
  { found: /\barcs?\b/i, use: "domain, change or order" },
  { found: /\brows?\b/i, use: "step, patch or part" },
  { found: /^#{1,6}\s*(?:Plan|Topic|Area|Lens|Progress)\s*$/im, use: "a page named for its domain, or Overview or Delivery" },
];

/** The lines of a text that hold `#### Plan` under `## Proposed`: what an apply does, a piece of an Infra page. The old shape's Plan was a page section of its own. */
export function planPieces(text: string): number[] {
  let section = "";
  return text.replace(/```[\s\S]*?```/g, (block) => block.replace(/[^\n]/g, " ")).split("\n").flatMap((line, at) => {
    section = /^##\s+(.+?)\s*$/.exec(line)?.[1] ?? section;
    return section === "Proposed" && /^####\s+Plan\s*$/.test(line) ? [at + 1] : [];
  });
}

/** What a text uses of the retired words: one finding for each line and word, as `<label>:<line>: "<word>" — use <word>`. */
export function retiredWords(text: string, label: string): string[] {
  const out: string[] = [];
  const pieces = new Set(planPieces(text));
  const lines = text.replace(/```[\s\S]*?```/g, (block) => block.replace(/[^\n]/g, " ")).split("\n");
  lines.forEach((line, at) => {
    if (pieces.has(at + 1)) return;
    for (const { found, use } of RETIRED) {
      const hit = line.match(found);
      if (hit) { out.push(`${label}:${at + 1}: "${hit[0].trim()}" — use ${use}`); break; }
    }
  });
  return out;
}

/** The refusal a writer raises, or null where the text is clean. */
export function shapeFault(text: string, label: string): string | null {
  const found = retiredWords(text, label);
  return found.length ? `uses words of the retired arc shape: ${found.slice(0, 5).join("; ")}${found.length > 5 ? `; and ${found.length - 5} more` : ""}` : null;
}

/** The retired words of a record's title or words. A bare "row" is a table's row there and stands; a numbered one, `row 12`, is the arc shape's. */
const RETIRED_IN_LINE: ReadonlyArray<{ found: RegExp; use: string }> = [
  ...RETIRED.filter(({ found }) => !found.test("row") && !found.flags.includes("m")),
  { found: /\brows? \d+\b/i, use: "step, patch or order" },
];

/** The refusal of a record's title or words the agent writes, or null where they are clean. A person's quoted words are never read by it. */
export function lineFault(text: string, label: string): string | null {
  for (const { found, use } of RETIRED_IN_LINE) {
    const hit = text.match(found);
    if (hit) return `uses a word of the retired arc shape in its ${label}: "${hit[0]}" — use ${use}`;
  }
  return null;
}

/** The first fault among a record's written lines, each under the name it is told by, as the refusal of `what`; null where every one is clean. */
export function linesFault(what: string, lines: Readonly<Record<string, string | null | undefined>>): string | null {
  for (const [label, text] of Object.entries(lines)) {
    const fault = text ? lineFault(text, label) : null;
    if (fault) return `writes no ${what}: it ${fault}.`;
  }
  return null;
}

/**
 * What a shipped runbook says in the retired words outside the paragraph that names the old shape (the one that opens `**A workstream of the old shape**`,
 * kept until P42 has migrated every workstream) and outside lines about behaviour rows, which are rows of behaviour and not of a workstream.
 */
export function runbookShapeFaults(text: string, label: string): string[] {
  const kept = text.split("\n").map((line) => (/^\*\*A workstream of the old shape\*\*/.test(line) || /behaviour rows?|work-map row/i.test(line) ? "" : line)).join("\n");
  return retiredWords(kept, label);
}
