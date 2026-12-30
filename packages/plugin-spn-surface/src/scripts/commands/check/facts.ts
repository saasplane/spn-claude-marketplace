// RESTATES: spn-foundation docs/04-capabilities/02-support/03-surface/01-standards/03-surface-catalogue/01-common/03-app-page-kinds.md § How the agent learns it
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// `spn-surface check facts` — a dashboard or portal page's facts line, read against its page kind's template and the catalogue's rows
// (RULE.SUPPORT.SURFACE.735, .737). The plugin's half of `spnutils apps surface review`: it reads code and the templates, and never runs the page.
//
//     spn-surface check facts <page file | folder>… [--templates <folder>]
//
// THE FACTS LINE is one comment on the page's code, written by the design skill's first step:
//
//     // Page · RECORD_HOME · transactions · lead STATS · TABLE · states TABS · toolbar
//     // Page · RECORD_HOME · connections · LISTING_GROUPS.ALL_KINDS · departs: the language keeps tiles in place of tabs
//
// Its first word is `Page`, its second the page kind (a template of `refs/specs/surface/templates/`), and for a RECORD_HOME its third the record
// category (RULE.SUPPORT.SURFACE.724). A segment `<part> <option>` is read against the template's options for that part; any other segment is the
// page's own words. `departs: <why>` ends the line where the page departs from its template, and the review passes the departure it states.
//
// THE BUILT PAGE IS READ AS TEXT, a few things only, each of them one the catalogue's row names: a status chosen as a select where the facts say
// tabs, panes apart where the frame is attached, a fixed set with paging, a title over a table's bar, and a harmful action beside the main one in
// the head. A file with a facts line is read; a file named on the command line with none is a finding, and a folder's files with none are not read.
// It prints one line for each finding and exits 1, and says `OK` for each file that passes.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { OPTIONAL, VALUE, readWords, scopeOf } from "../../../../../plugin-support-lib/src/lib/command.ts";
import { specsRoot } from "../catalogue/show.ts";

export const describe = "Read a dashboard page's facts line and check the built page against its page kind's template: a status as a select over tabs, panes apart in an attached frame, a fixed set with paging, a title over a table's bar, a harmful action beside the main one";
export const usage = "<page file | folder>… [--templates <folder>]";

/** The record categories of a record home, the first fact written for it (RULE.SUPPORT.SURFACE.724). */
export const CATEGORIES = [
  "items", "people", "transactions", "work in states", "events", "messages", "dated plans", "connections", "setup things", "definitions", "own",
];

type Option = { code: string };
type Part = { part: string; options: Option[] };
type Template = { kind: string; parts?: Part[] };

/** The templates of a folder by page kind; a file that is no template is left out. */
function templatesOf(folder: string): Map<string, Template> {
  const out = new Map<string, Template>();
  for (const name of readdirSync(folder).filter((one) => one.endsWith(".json")).sort()) {
    try {
      const held = JSON.parse(readFileSync(join(folder, name), "utf8")) as Template;
      if (typeof held.kind === "string") out.set(held.kind, held);
    } catch { /* not a template */ }
  }
  return out;
}

const FACTS = /^\s*\/\/\s*Page\s*·\s*(.+?)\s*$/m;
const norm = (word: string): string => word.trim().toUpperCase().replace(/[\s.-]+/g, "_");

/** One file's findings: the facts line against the template, then the code against the facts. Null where the file holds no facts line. */
export function factsFindings(text: string, templates: Map<string, Template>): string[] | null {
  const found = FACTS.exec(text);
  if (!found) return null;
  const segments = `Page · ${found[1]}`.split("·").map((one) => one.trim()).filter(Boolean);
  const out: string[] = [];
  const departure = segments.find((one) => /^departs:/i.test(one));
  if (departure !== undefined && !departure.replace(/^departs:/i, "").trim()) out.push("the facts line says `departs:` and gives no reason: say why the page departs from its template");
  const kind = segments[1] ?? "";
  const template = templates.get(norm(kind));
  if (!kind || !template) return [...out, `the facts line names the page kind \`${kind}\`, and no template holds it: the kinds are ${[...templates.keys()].filter((one) => !one.startsWith("MARKETING") && !one.startsWith("DOCS") && !one.startsWith("SHOWCASE")).join(", ") || "none"}`];
  const body = segments.slice(2).filter((one) => !/^departs:/i.test(one));
  if (template.kind === "RECORD_HOME") {
    const category = (body[0] ?? "").toLowerCase();
    if (!category) out.push("a RECORD_HOME's facts line names its record category first (RULE.SUPPORT.SURFACE.724): " + CATEGORIES.join(" · "));
    else if (!CATEGORIES.some((one) => category.startsWith(one))) out.push(`the record category \`${body[0]}\` is none of the catalogue's: ${CATEGORIES.join(" · ")}`);
  }
  for (const segment of body) {
    const [word, ...rest] = segment.split(/\s+/);
    const part = template.parts?.find((one) => one.part === word.toLowerCase());
    if (part && rest.length && !part.options.some((option) => option.code === norm(rest.join(" ")))) {
      out.push(`the facts line gives the ${part.part} of a ${template.kind} \`${rest.join(" ")}\`, and its template's options are ${part.options.map((option) => option.code).join(", ")}`);
    }
  }
  if (departure !== undefined) return out;
  const facts = body.join(" · ").toUpperCase();
  const code = text.replace(FACTS, "");
  if (/\bSTATES[_ ]TABS\b|\bTABS\b/.test(facts) && /<DSSelect\b[^>]*(status|state)/i.test(code))
    out.push("the facts say the states are tabs, and the page chooses a status in a select: take `DSTabs` with the counts (RULE.SUPPORT.SURFACE.726)");
  if (/LIST_DETAIL|GROUPS\b/.test(facts) && /isAttached=\{false\}/.test(code))
    out.push("the facts name an attached frame, and the page stands its panes apart: attached is the default (RULE.SUPPORT.SURFACE.727), or write `departs:` and say why");
  if (/ALL_KINDS|SECTIONS|\bFIXED\b|CONNECTIONS/.test(facts + " " + body.join(" ").toUpperCase()) && /<DSPagination\b|\bpageSize=/.test(code))
    out.push("the facts name a fixed set, and the page pages it: a fixed set shows every kind with no paging (RULE.SUPPORT.SURFACE.730)");
  if (/<DSDataTable\b[^>]*\btitle=/.test(code))
    out.push("a title stands over the table's bar: the page's head holds the title, and the table's bar holds the search, the filters and the actions");
  if (/(actions|HeadActions)=\{[^\n]*(DESTRUCTIVE|isDestructive)/.test(code))
    out.push("a harmful action stands beside the main one in the head: it stands apart, in its own place with a confirm, as the record's setup puts it");
  return out;
}

const SOURCE = /\.(tsx?|jsx?)$/;
function filesUnder(path: string): string[] {
  if (statSync(path).isFile()) return [path];
  return readdirSync(path).sort().flatMap((entry) => (entry === "node_modules" || entry.startsWith(".") ? [] : filesUnder(join(path, entry)))).filter((file) => SOURCE.test(file));
}

export function run(args: string[]): number {
  const words = readWords(args, { templates: VALUE });
  const paths = scopeOf(words.paths, OPTIONAL);
  const targets = paths.length ? paths : [process.cwd()];
  const templates = templatesOf(resolve(process.cwd(), words.value("templates") ?? join(specsRoot(), "templates")));
  const lines: string[] = [];
  let read = 0;
  for (const target of targets) {
    const named = statSync(target).isFile();
    for (const file of filesUnder(target)) {
      const found = factsFindings(readFileSync(file, "utf8"), templates);
      if (found === null) { if (named) lines.push(`REFUSED ${file}: no facts line: write \`// Page · <KIND> · <category> · <parts> · <layout> · <filters>\` on the page's code (RULE.SUPPORT.SURFACE.737)`); continue; }
      read += 1;
      if (found.length) lines.push(...found.map((one) => `REFUSED ${file}: ${one}`));
      else console.log(`OK ${file}: the facts line holds, and the page follows its template`);
    }
  }
  if (lines.length) { console.log(lines.join("\n")); return 1; }
  if (!read) console.log("no page holds a facts line");
  return 0;
}
