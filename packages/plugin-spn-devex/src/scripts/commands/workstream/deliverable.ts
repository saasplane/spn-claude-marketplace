// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § An order's `patch/` holds entries (RULE.DEVEX.WORKSPACE.326)
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
//   spn-devex workstream deliverable add <page-id> --kind <kind> --title "…" [--new] [--nearest "…"] [--link <url>]
//   spn-devex workstream deliverable write <deliverable-id> [--title "…"] [--nearest "…"] [--link <url>]
//   spn-devex workstream deliverable show <page-id>
//
// The one writer of a page's deliverables (`WORKSTREAMS_DELIVERABLE`), through the dataset command: one thing the page delivers, its kind from its page's domain's list
// (a Surface one by its layer), whether it is new, the construct nearest to it, and its link to its page on its repository's site once it is written there. Its words
// are the page's `###` for it; it has no status, and its stage is counted from the change that names it and the release that ships it. A custom page holds none.

import { type Action, FLAG, VALUE, UsageFault, readWords } from "../../../../../plugin-support-lib/src/lib/command.ts";
import { REVIEW_ONLY, opensToReview } from "./_shared.ts";
import { linesFault } from "../../checks/workstream-shape.ts";
import { DELIVERABLE_KINDS, all, nextId, oneOf, ownerFault, read, save, writer } from "../../lib/workstream-records.ts";

export const describe = "a deliverable of a page: one construct, screen, module or node of its domain's list, written to the workstreams dataset";

/** The kinds a page of `domain` may hold, or a fault naming why it holds none. */
export function kindsOf(domain: string): readonly string[] {
  const kinds = DELIVERABLE_KINDS[domain] ?? [];
  if (!kinds.length) throw new UsageFault(`a ${domain} page holds no deliverable: its text moves into a deliverable of the right domain's page.`);
  return kinds;
}

const pageNamed = (records: string, id: string | undefined): any => {
  const page = id ? read<any>(records, "page", id) : null;
  if (!page) throw new UsageFault("needs the id of a page of the dataset.");
  return page;
};

const optional = (words: ReturnType<typeof readWords>, name: string, held: string | null = null): string | null =>
  words.given(name) ? (words.value(name)?.trim() || null) : held;

function add(args: string[]): number {
  const words = readWords(args, { kind: VALUE, title: VALUE, nearest: VALUE, link: VALUE, new: FLAG });
  const { records, login } = writer();
  const page = pageNamed(records, words.paths[0]);
  const title = words.value("title")?.trim();
  if (!title) throw new UsageFault("needs `--title`: the thing, a noun.");
  const retired = linesFault("deliverable", { title, nearest: words.value("nearest") });
  if (retired) throw new UsageFault(retired);
  const kind = oneOf(words.value("kind"), kindsOf(page.domain), `a ${page.domain} deliverable's kind`);
  const missing = ownerFault(records, page.workstreamId, login, "a deliverable");
  if (missing && /finds no/.test(missing)) throw new UsageFault(missing);
  if (words.given("new") && opensToReview(records, page.workstreamId)) throw new UsageFault(`\`--new\` names a feature; ${REVIEW_ONLY}.`);
  const held = all<any>(records, "deliverable").filter((one) => one.pageId === page.id);
  const deliverable = {
    id: nextId(records, "deliverable"), isActive: true, pageId: page.id, order: held.length + 1, kind, title, isNew: words.given("new"),
    nearest: optional(words, "nearest"), owner: page.owner === login ? null : login, link: optional(words, "link"),
  };
  save(records, "deliverable", deliverable, login, "add", { page: page.id });
  console.log(`ok · deliverable ${deliverable.id} · ${kind} · ${title}${deliverable.isNew ? " · new" : ""}`);
  return 0;
}

function write(args: string[]): number {
  const words = readWords(args, { title: VALUE, nearest: VALUE, link: VALUE });
  const { records, login } = writer();
  const one = read<any>(records, "deliverable", words.paths[0] ?? "");
  if (!one) throw new UsageFault("needs the id of a deliverable of the dataset.");
  if (!["title", "nearest", "link"].some((name) => words.given(name))) throw new UsageFault("needs `--title`, `--nearest` or `--link`.");
  const retired = linesFault("deliverable", { title: words.value("title"), nearest: words.value("nearest") });
  if (retired) throw new UsageFault(retired);
  const next = { ...one, title: words.value("title")?.trim() || one.title, nearest: optional(words, "nearest", one.nearest), link: optional(words, "link", one.link) };
  save(records, "deliverable", next, login, "write");
  console.log(`ok · deliverable ${one.id} written`);
  return 0;
}

function show(args: string[]): number {
  const { records } = writer();
  const page = pageNamed(records, readWords(args).paths[0]);
  const found = all<any>(records, "deliverable").filter((one) => one.pageId === page.id && one.isActive !== false);
  if (!found.length) console.log("no deliverable");
  for (const one of found) console.log(`${one.id} · ${one.kind} · ${one.title}${one.isNew ? " · new" : ""}${one.link ? ` · ${one.link}` : ""}`);
  return 0;
}

export const actions: Record<string, Action> = {
  add: { describe: "add a deliverable to a page, of its domain's list", usage: "<page-id> --kind <kind> --title <text> [--new] [--nearest <text>] [--link <url>]", run: add },
  write: { describe: "write a deliverable's title, nearest construct or link", usage: "<deliverable-id> [--title <text>] [--nearest <text>] [--link <url>]", run: write },
  show: { describe: "list a page's deliverables", usage: "<page-id>", run: show },
};
