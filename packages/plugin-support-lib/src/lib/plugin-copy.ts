// RESTATES: nothing. It carries no rule: it writes the plugin's copy of a book file in the one form the book states, a `spn:plugin` head
// holding the file's `files` stamp, and the book is the source of truth for what the file says.
//
// A whole-file copy (a page template, a runbook) is the book's page with its head replaced: the head of a copy is `spn:plugin`, its type
// TEMPLATE or RUNBOOK, carrying what the book's head carried (how a template's page is written and what the template is, a runbook's fields)
// and a `restates.files` stamp naming the book original and the hash it was copied at. Everything after the head is the book's own text.

type Json = Record<string, unknown>;

/**
 * The book's region markers in the plugins' tag form: a retired `spn:generated` pair and `spn:part` marker become `spn:region` (the same
 * mapping the doc-tags script makes), so a copy made from a book page that has not moved yet reads as one made from a page that has.
 */
function regionsOf(text: string): string {
  return text.split("\n").map((line) => {
    if (/^\s*<!--\s*\/spn:generated\s*-->\s*$/.test(line)) return line.replace("/spn:generated", "/spn:region");
    let found = /^(\s*)<!--\s*spn:generated\s+([A-Za-z][\w-]*)(?:\s+spec=(\S+))?\s*(?:—\s*(.*?))?\s*-->\s*$/.exec(line);
    if (found !== null) {
      const note = (found[4] ?? "").replace(/^do not edit inside these markers;?\s*/, "");
      const writer = /`([^`]+)`\s+writes it/.exec(note);
      const build = /^(?:the docs build writes it)\s*(.*)$/.exec(note);
      const region: Json = { type: "GENERATED", kind: found[2], by: writer !== null ? writer[1] : "the docs build" };
      if (found[3] !== undefined) region.spec = found[3];
      if (writer === null && build !== null && build[1] !== "") region.note = build[1];
      if (writer === null && build === null && note !== "") region.note = note;
      return `${found[1]}<!-- spn:region ${JSON.stringify(region)} -->`;
    }
    found = /^(\s*)<!--\s*spn:part\s+([a-z][a-z0-9-]*\.[a-z][a-z0-9-]*)((?:\s+[a-z]+=\S+)*)\s*-->\s*$/.exec(line);
    if (found !== null) {
      const attrs: Json = {};
      for (const one of found[3].matchAll(/\s+([a-z]+)=(\S+)/g)) attrs[one[1]] = one[2];
      if (Object.keys(attrs).some((key) => !["status", "applies", "samples"].includes(key))) return line;
      return `${found[1]}<!-- spn:region ${JSON.stringify({ type: "TEMPLATE_PART", part: found[2], ...attrs })} -->`;
    }
    return line;
  }).join("\n");
}
const isRecord = (value: unknown): value is Json => value !== null && typeof value === "object" && !Array.isArray(value);

/** The blocks a book page's head may be written in: the retired `spn:runbook`, and `spn:doc`. */
const BLOCKS = /^[ \t]*<!--\s*spn:(doc|runbook)(?=[\s{])([\s\S]*?)-->[ \t]*\n?/gm;

type Found = { tag: string; start: number; end: number; json: Json };

function blocksOf(text: string): Found[] | null {
  const found: Found[] = [];
  for (const match of text.matchAll(BLOCKS)) {
    try {
      const json = JSON.parse(match[2].trim()) as unknown;
      if (!isRecord(json)) return null;
      found.push({ tag: match[1], start: match.index!, end: match.index! + match[0].length, json });
    } catch { return null; }
  }
  return found;
}

/**
 * The plugin's copy of a book file: its head turned into a `spn:plugin` head with the `files` stamp, the rest of the text as the book has
 * it. `path` is the book file's path as the stamp cites it, and `seen` the hash of the book file's whole text. Returns null where the book
 * file is neither a runbook nor a template (nothing to turn), so the caller copies it as it is. With `plainTemplate`, a template the book gives no head is wrapped in a TEMPLATE head with no instructions.
 */
export function pluginCopyOf(original: string, path: string, seen: string, plainTemplate = false): string | null {
  const blocks = blocksOf(original);
  if (blocks === null) return null;
  if (blocks.length === 0) {
    // A template the book gives no head (a page of a kind the book writes by hand) is still a whole-file copy: it takes the stamp and no instructions. A
    // template of a Claude Code file (it holds a frontmatter block) keeps that format, so it takes no head.
    if (!plainTemplate || /^---[ \t]*$/m.test(original)) return null;
    const restates = { docs: [], decisions: [], files: [{ path, section: null, seen }] };
    return `<!-- spn:plugin\n${JSON.stringify({ type: "TEMPLATE", restates, agentInstructions: null, page: null }, null, 2)}\n-->\n\n${regionsOf(original).replace(/^(\s*\n)+/, "")}`;
  }
  const only = (tag: string): Found | undefined => blocks.find((one) => one.tag === tag);
  const doc = only("doc");
  const runbook = only("runbook");
  const docType = doc ? String(doc.json.type ?? "") : "";
  const isRunbook = runbook !== undefined || /^(DOMAIN_)?RUNBOOK$/.test(docType);
  // A page head in the book's templates folder is a template's own head, with or without `isTemplate`.
  const isTemplate = doc?.json.isTemplate === true || (plainTemplate && doc !== undefined);
  if (!isRunbook && !isTemplate) return null;
  const restates = { docs: [], decisions: [], files: [{ path, section: null, seen }] };
  let head: Json;
  if (isRunbook) {
    const fields: Json = { ...(runbook ? runbook.json : doc!.json) };
    delete fields.restates; delete fields.type; delete fields.isTemplate;
    const { id, ...rest } = fields;
    head = { id, type: "RUNBOOK", ...rest, restates };
  } else {
    const page: Json | null = doc ? { ...doc.json } : null;
    if (page) { delete page.restates; delete page.isTemplate; delete page.agentInstructions; }
    // How the page is written, in words for the agent; the page below the head is what is copied.
    const instructions = typeof doc?.json.agentInstructions === "string" ? doc.json.agentInstructions : null;
    head = { type: "TEMPLATE", restates, agentInstructions: instructions, page };
  }
  let text = original;
  for (const block of [...blocks].sort((x, y) => y.start - x.start)) text = text.slice(0, block.start) + text.slice(block.end);
  return `<!-- spn:plugin\n${JSON.stringify(head, null, 2)}\n-->\n\n${regionsOf(text).replace(/^(\s*\n)+/, "")}`;
}
