// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § Page templates (RULE.DEVEX.WORKSPACE.837) · § Workstream pages (RULE.DEVEX.WORKSPACE.801)
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// Notes on a written page, none of which refuses it: a domain page whose proposal changes a contract or a screen and shows neither, an Overview's subject told in one
// line or a domain it says nothing of, and a page that kept a line of the sample its kind is written from.

/** The words that say a proposal changes a contract, and those that say it changes a screen. */
const CONTRACT = /\b(?:contracts?|endpoints?|routes?|schemas?|tables?|columns?|events?|commands?|enums?|manifests?|payloads?|migrations?|provider interfaces?)\b/i;
const SCREEN = /\b(?:screens?|forms?|panels?|dialogs?|sheets?|menus?)\b/i;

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
  // A proposal for the design language changes how things look everywhere and no one screen, so it owes none.
  if (domain === "SURFACE")
    return SCREEN.test(prose) && !/^###\s.*\bdesign language\b/im.test(whole) && !DRAWN.test(whole)
      ? "\nnote · Proposed changes a screen and shows none: add its `::surface-tree`, a picture or a figure where a decision or a builder needs it" : "";
  return CONTRACT.test(prose) && ![LITERAL, DRAWN, CODED_ROW].some((shape) => shape.test(whole))
    ? "\nnote · Proposed changes a contract and shows none: after the words, add its code, a `diff`, a table of its fields or a figure where a decision or a builder needs it" : "";
}

/** The domains an Overview's What tells of, by the words their `###` headings open on. */
const DOMAIN_WORDS: Record<string, string> = { PRODUCT: "Product", SURFACE: "Surface", APPS: "Apps", INFRA: "Infra", ANALYTICS: "Analytics" };

/** The body under `## What`, by its `###` headings, each with the `####` subjects it holds and the lines under each. */
function whatOf(body: string): { name: string; subjects: { name: string; lines: string[] }[] }[] {
  const domains: { name: string; subjects: { name: string; lines: string[] }[] }[] = [];
  let fenced = false, inside = false;
  let subject: { name: string; lines: string[] } | null = null;
  for (const line of body.split("\n")) {
    if (FENCE.test(line)) fenced = !fenced;
    const heading = fenced ? null : /^(#{2,4})\s+(.+?)\s*$/.exec(line);
    if (heading && heading[1] === "##") { inside = heading[2] === "What"; subject = null; continue; }
    if (!inside) continue;
    if (heading && heading[1] === "###") { domains.push({ name: heading[2], subjects: [] }); subject = null; }
    else if (heading && domains.length) { subject = { name: heading[2], lines: [] }; domains[domains.length - 1].subjects.push(subject); }
    else if (!heading && subject && line.trim()) subject.lines.push(line.trim());
  }
  return domains;
}

/** The notes an Overview earns: a subject of What told in one line, and a domain the workstream has a page of and What says nothing about; "" where neither is so. */
export function overviewNote(body: string, pageDomains: string[]): string {
  const domains = whatOf(body);
  const short = domains.flatMap((one) => one.subjects.filter((held) => held.lines.length <= 1 && !/[.!?]\s+\S/.test(held.lines[0] ?? "")).map((held) => `\`#### ${held.name}\``));
  const untold = [...new Set(pageDomains)].flatMap((one) => DOMAIN_WORDS[one] && !domains.some((held) => held.name.toLowerCase().startsWith(DOMAIN_WORDS[one].toLowerCase())) ? [DOMAIN_WORDS[one]] : []);
  return `${short.length ? `\nnote · ${short.join(", ")} ${short.length === 1 ? "holds" : "hold"} one sentence: say how it is today, what it becomes and how it works, or tell it with the subject beside it` : ""}${
    untold.length ? `\nnote · What says nothing of ${untold.join(", ")}, which ${untold.length === 1 ? "has a page" : "have pages"} of ${untold.length === 1 ? "its" : "their"} own: a reader of ${untold.length === 1 ? "that domain" : "those domains"} looks for a \`###\` there` : ""}`;
}

const plain = (line: string): string => line.trim().replace(/^(?:[-*+>]|\d+[.)])\s+/, "").replace(/\s+/g, " ").toLowerCase();

/** The lines of a page that stand word for word in a sample, with their line numbers: lines of eight words or more, the sample's comments and the rules under its tables' heads left out. */
export function copiedLines(text: string, sample: string): { line: number; text: string }[] {
  // A table's head row is the shape of the page and not its words, so a page may hold the same one.
  const headRows = new Set(sample.split("\n").flatMap((line, at, all) => (/^\s*\|[\s:|-]+\|\s*$/.test(all[at + 1] ?? "") ? [plain(line)] : [])));
  const held = new Set(sample.replace(/<!--[\s\S]*?-->/g, "").split("\n").map(plain).filter((one) => /\p{L}/u.test(one) && one.split(" ").length >= COPIED_WORDS && !headRows.has(one)));
  return text.split("\n").flatMap((raw, at) => (held.has(plain(raw)) ? [{ line: at + 1, text: raw.trim() }] : []));
}
