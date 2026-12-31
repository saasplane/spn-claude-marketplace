// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § An order's `patch/` holds entries (RULE.DEVEX.WORKSPACE.326)
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
//   spn-devex workstream page add <workstream> --domain PRODUCT|SURFACE|APPS|INFRA|ANALYTICS|CUSTOM --title "…" [--description "…"] [--summary "…"] [--file <body.md>]
//   spn-devex workstream page write <page-id> [--title "…"] [--description "…"] [--summary "…"] [--file <body.md>]
//   spn-devex workstream page show <workstream>
//
// The one writer of a workstream's pages (`WORKSTREAMS_PAGE`), through the dataset command. A domain's page is one for each domain, written under Today, Proposed and
// Where it lands, and holds that domain's deliverables (`workstream deliverable`); a CUSTOM page is written under its writer's own headings and holds none.

import { readFileSync } from "node:fs";
import { type Action, VALUE, UsageFault, readWords } from "../../../../../plugin-support-lib/src/lib/command.ts";
import { DOMAINS, all, nextId, oneOf, ownerFault, read, save, today, writer } from "../../lib/workstream-records.ts";
import { missingNote, whereItLandsFaults } from "../../lib/workstream-trees.ts";
import { shapeNote } from "../../lib/page-notes.ts";
import { WORKSTREAM_TEMPLATES, keptNote } from "../../lib/page-template.ts";
import { planPieces } from "../../checks/workstream-shape.ts";
import { bodyFile, headingFaults } from "./overview.ts";

export const describe = "a page of a workstream, one for each domain or a custom one, written to the workstreams dataset";

/** The three headings of a domain page's body, in the order the template names them; a custom page's are its writer's own. */
export const DOMAIN_PAGE_HEADINGS = ["Today", "Proposed", "Where it lands"] as const;

/** What refuses a page's body: a domain page's three headings checked as the Overview's are, and a folder tree in a plain fence under Where it lands; a custom page needs only one heading of its own. */
export function pageFaults(domain: string, text: string): string[] {
  const plan = domain === "INFRA" ? [] : planPieces(text).map((line) => `uses \`#### Plan\` at line ${line}, and only an Infra page holds that piece: what an apply does`);
  if (domain !== "CUSTOM") return [...headingFaults(text, DOMAIN_PAGE_HEADINGS), ...whereItLandsFaults(text), ...plan];
  return [.../^##\s+\S/m.test(text) ? [] : ["has no `##` heading of its own"], ...plan];
}

/** The notes a written body earns, which refuse nothing: a repository the Overview's tree misses, a contract or a screen told in words alone, and what was kept of the template or its sample. */
const notesOf = (records: string, workstream: string, domain: string, file: string): string => {
  const text = readFileSync(file, "utf8");
  return `${missingNote(records, workstream)}${shapeNote(domain, text)}${keptNote(WORKSTREAM_TEMPLATES[domain] ?? "", text)}`;
};

const textOf = (words: ReturnType<typeof readWords>, name: string, held: string | null = null): string | null =>
  words.given(name) ? (words.value(name)?.trim() || null) : held;

function add(args: string[]): number {
  const words = readWords(args, { title: VALUE, domain: VALUE, description: VALUE, summary: VALUE, file: VALUE });
  const [workstream] = words.paths;
  if (!workstream) throw new UsageFault("needs a workstream, as its dataset id.");
  const title = words.value("title")?.trim();
  if (!title) throw new UsageFault("needs `--title`.");
  const domain = oneOf(words.value("domain"), DOMAINS, "a domain");
  const { records, login } = writer();
  const missing = ownerFault(records, workstream, login, "a page");
  if (missing && /finds no/.test(missing)) throw new UsageFault(missing);
  const held = all<any>(records, "page").filter((one) => one.workstreamId === workstream && one.isActive !== false);
  const file = words.value("file");
  const body = file ? bodyFile(file, "page", (text) => pageFaults(domain, text)) : null;
  const page = {
    id: nextId(records, "page"), isActive: true, workstreamId: workstream, domain, title, description: textOf(words, "description"), summary: textOf(words, "summary"),
    order: held.length + 1, owner: login, openedAt: today(), updatedAt: today(),
  };
  save(records, "page", page, login, "add", { workstream }, body ? { body } : {});
  console.log(`ok · page ${page.id} · ${domain} · ${title}${body ? notesOf(records, workstream, domain, body) : ""}`);
  return 0;
}

function write(args: string[]): number {
  const words = readWords(args, { title: VALUE, description: VALUE, summary: VALUE, file: VALUE });
  const { records, login } = writer();
  const page = read<any>(records, "page", words.paths[0] ?? "");
  if (!page) throw new UsageFault("needs the id of a page of the dataset.");
  const fault = page.owner && page.owner !== login ? ownerFault(records, page.workstreamId, login, "the page") : null;
  if (fault) throw new UsageFault(fault);
  const file = words.value("file");
  if (!file && !["title", "description", "summary"].some((name) => words.given(name))) throw new UsageFault("needs `--file <body.md>`, or `--title`, `--description` or `--summary`.");
  const body = file ? bodyFile(file, "page", (text) => pageFaults(page.domain, text)) : null;
  const { body: _kept, ...rest } = page;
  const next = { ...rest, title: words.value("title")?.trim() || page.title, description: textOf(words, "description", page.description), summary: textOf(words, "summary", page.summary), updatedAt: today() };
  save(records, "page", next, login, "write", {}, body ? { body } : {});
  console.log(`ok · page ${page.id} written${body ? ` with its body${notesOf(records, page.workstreamId, page.domain, body)}` : ""}`);
  return 0;
}

function show(args: string[]): number {
  const [workstream] = readWords(args).paths;
  if (!workstream) throw new UsageFault("needs a workstream, as its dataset id.");
  const { records } = writer();
  const pages = all<any>(records, "page").filter((one) => one.workstreamId === workstream && one.isActive !== false);
  if (!pages.length) console.log("no page");
  for (const one of pages) console.log(`${one.id} · ${one.domain} · ${one.title}`);
  return 0;
}

export const actions: Record<string, Action> = {
  add: { describe: "add a page of one domain, or a custom page, to a workstream", usage: "<workstream> --domain PRODUCT|SURFACE|APPS|INFRA|ANALYTICS|CUSTOM --title <text> [--description <text>] [--summary <text>] [--file <body.md>]", run: add },
  write: { describe: "write a page's body, or its title, description or summary", usage: "<page-id> [--title <text>] [--description <text>] [--summary <text>] [--file <body.md>]", run: write },
  show: { describe: "list a workstream's pages", usage: "<workstream>", run: show },
};
