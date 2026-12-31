// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § Page templates (RULE.DEVEX.WORKSPACE.837) · § Workstream pages (RULE.DEVEX.WORKSPACE.801)
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// Two notes on a written page, neither of which refuses it: a domain page whose proposal changes a contract or a screen and shows neither, and a page that kept a line
// of the sample its kind is written from.

/** The words that say a proposal changes a contract, and those that say it changes a screen. */
const CONTRACT = /\b(?:contracts?|endpoints?|routes?|schemas?|tables?|columns?|events?|commands?|enums?|manifests?|payloads?|migrations?|provider interfaces?)\b/i;
const SCREEN = /\b(?:screens?|pages?|forms?|panels?|dialogs?|sheets?|widgets?|components?|layouts?|menus?|lists?)\b/i;

/** The least words a line holds before the same line on two pages is a copy and not a coincidence. */
const COPIED_WORDS = 8;

const FENCE = /^\s*(?:```|~~~)/;

/** The body under `## Proposed`, as its prose and as all its lines, to the next `##` outside a fence. */
function proposedOf(body: string): { whole: string; prose: string } {
  const whole: string[] = [], prose: string[] = [];
  let fenced = false, inside = false;
  for (const line of body.split("\n")) {
    const edge = FENCE.test(line);
    if (edge) fenced = !fenced;
    else if (!fenced && /^##\s/.test(line)) { inside = /^##\s+Proposed\b/.test(line); continue; }
    if (!inside) continue;
    whole.push(line);
    if (!edge && !fenced) prose.push(line.replace(/`[^`]*`/g, ""));
  }
  return { whole: whole.join("\n"), prose: prose.join("\n") };
}

/** A literal in a fence of its own language, a drawing, and a table row that names a thing of the code. */
const LITERAL = /^\s*(?:```|~~~)(?!(?:tree|text|dg)\b)[a-z]/m;
const DRAWN = /^\s*(?:::surface-|!\[|(?:```|~~~)dg\b)/m;
const CODED_ROW = /^\|.*`[^`]+`.*\|/m;

/** The note a domain page earns whose Proposed tells of a contract or a screen in words alone; "" where it shows one, tells of neither, or is a custom page. */
export function shapeNote(domain: string, body: string): string {
  if (domain === "CUSTOM") return "";
  const { whole, prose } = proposedOf(body);
  if (domain === "SURFACE")
    return SCREEN.test(prose) && !DRAWN.test(whole)
      ? "\nnote · Proposed changes a screen and shows none: add its `::surface-tree`, a picture or a figure where a decision or a builder needs it" : "";
  return CONTRACT.test(prose) && ![LITERAL, DRAWN, CODED_ROW].some((shape) => shape.test(whole))
    ? "\nnote · Proposed changes a contract and shows none: after the words, add its code, a `diff`, a table of its fields or a figure where a decision or a builder needs it" : "";
}

const plain = (line: string): string => line.trim().replace(/^(?:[-*+>]|\d+[.)])\s+/, "").replace(/\s+/g, " ").toLowerCase();

/** The lines of a page that stand word for word in a sample, with their line numbers: lines of eight words or more, the sample's comments left out. */
export function copiedLines(text: string, sample: string): { line: number; text: string }[] {
  const held = new Set(sample.replace(/<!--[\s\S]*?-->/g, "").split("\n").map(plain).filter((one) => one.split(" ").length >= COPIED_WORDS));
  return text.split("\n").flatMap((raw, at) => (held.has(plain(raw)) ? [{ line: at + 1, text: raw.trim() }] : []));
}
