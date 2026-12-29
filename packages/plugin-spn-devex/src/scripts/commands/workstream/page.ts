// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § An order's `patch/` holds entries (RULE.DEVEX.WORKSPACE.326)
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
//   spn-devex workstream page add <workstream> --title "…" [--domain PRODUCT|APPS|INFRA|SURFACE|ANALYTICS] [--summary "…"]
//   spn-devex workstream page show <workstream>
//
// The only writer of a page of a DOMAINS workstream: a page is one of the five domains' (or a custom one's) in the workstream's Overview. Its parts are `workstream part`.

import { type Action, VALUE, UsageFault, readWords } from "../../../../../plugin-support-lib/src/lib/command.ts";
import { DOMAINS, all, nextId, oneOf, ownerFault, save, today, writer } from "../../lib/workstream-records.ts";

export const describe = "a page of a DOMAINS workstream's Overview, written to the workstreams dataset";

function add(args: string[]): number {
  const words = readWords(args, { title: VALUE, domain: VALUE, summary: VALUE });
  const [workstream] = words.paths;
  if (!workstream) throw new UsageFault("needs a workstream, as its dataset id.");
  const title = words.value("title");
  if (!title?.trim()) throw new UsageFault("needs `--title`.");
  const { records, login } = writer();
  const missing = ownerFault(records, workstream, login, "a page");
  if (missing && /finds no/.test(missing)) throw new UsageFault(missing);
  const domain = words.given("domain") ? oneOf(words.value("domain"), DOMAINS, "a domain") : null;
  const held = all(records, "page").filter((one: any) => one.workstreamId === workstream);
  if (domain && held.some((one: any) => one.domain === domain && one.isActive)) throw new UsageFault(`${workstream} already has its ${domain} page; add parts to it with \`part add\`.`);
  const page = {
    id: nextId(records, "page", login, today()), isActive: true, workstreamId: workstream, domain, kind: domain ? "DOMAIN" : "CUSTOM", title, order: held.length + 1, owner: login,
    status: "DRAFT", body: null, summary: words.value("summary"), openedAt: today(), updatedAt: today(), links: null,
  };
  save(records, "page", page, login, "add", { workstream });
  console.log(`ok · page ${page.id} · ${domain ?? "custom"} · ${title}`);
  return 0;
}

function show(args: string[]): number {
  const [workstream] = readWords(args).paths;
  if (!workstream) throw new UsageFault("needs a workstream, as its dataset id.");
  const { records } = writer();
  const pages = all(records, "page").filter((one: any) => one.workstreamId === workstream && one.isActive);
  if (!pages.length) console.log("no page");
  for (const one of pages) console.log(`${one.id} · ${one.domain ?? "custom"} · ${one.status} · ${one.title}`);
  return 0;
}

export const actions: Record<string, Action> = {
  add: { describe: "add a page of one domain (or a custom page) to a workstream", usage: "<workstream> --title <text> [--domain PRODUCT|APPS|INFRA|SURFACE|ANALYTICS] [--summary <text>]", run: add },
  show: { describe: "list a workstream's pages", usage: "<workstream>", run: show },
};
