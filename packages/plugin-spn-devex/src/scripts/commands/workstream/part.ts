// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § An order's `patch/` holds entries (RULE.DEVEX.WORKSPACE.326)
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
//   spn-devex workstream part add <page-id> --kind <kind> --title "…" [--group --place --new --nearest --summary]
//   spn-devex workstream part write <part-id> [--today-file <file>] [--proposed-file <file>]
//   spn-devex workstream part finding <part-id> --lens <lens> --result "…"
//   spn-devex workstream part state set <part-id> READY|DECIDED|LANDED
//
// The only writer of a part of a page: its Today and Proposed are Markdown by reference (`<id>/today.md`, `<id>/proposed.md`). A part moves one step at a time, and READY → DECIDED
// needs the findings of the lenses of its page's domain (F4.16).

import { readFileSync } from "node:fs";
import { shapeFault } from "../../checks/workstream-shape.ts";
import { type Action, FLAG, VALUE, UsageFault, readWords } from "../../../../../plugin-support-lib/src/lib/command.ts";
import { PART_KINDS, addFinding, findingsOf, nextId, oneOf, partMoveFault, read, all, save, saveText, today, writer } from "../../lib/workstream-records.ts";

export const describe = "a part of a page (one construct, screen, module or node): its Today, Proposed, lens findings and status, written to the workstreams dataset";

const partNamed = (records: string, id: string | undefined): any => {
  if (!id) throw new UsageFault("needs a part id.");
  const part = read(records, "part", id);
  if (!part) throw new UsageFault(`finds no part \`${id}\`.`);
  return part;
};

function add(args: string[]): number {
  const words = readWords(args, { kind: VALUE, title: VALUE, group: VALUE, place: VALUE, nearest: VALUE, summary: VALUE, new: FLAG });
  const { records, login } = writer();
  const pageId = words.paths[0];
  const page = pageId ? read<any>(records, "page", pageId) : null;
  if (!page) throw new UsageFault("needs the id of a page of the workstream.");
  if (!words.value("title")?.trim()) throw new UsageFault("needs `--title`.");
  const kind = oneOf(words.value("kind"), PART_KINDS, "a kind");
  const held = all(records, "part").filter((one: any) => one.pageId === pageId);
  const id = nextId(records, "part", login, today());
  const part = {
    id, isActive: true, pageId, order: held.length + 1, kind, title: words.value("title"), group: words.value("group"), place: words.value("place"), isNew: words.given("new"),
    nearest: words.value("nearest"), owner: login, status: "DRAFT", links: { behaviours: [], contract: [], pageKeys: [], apps: [], nodes: [], parts: [] }, summary: words.value("summary"),
    today: "", proposed: "",
  };
  part.today = saveText(records, "part", id, "today.md", "");
  part.proposed = saveText(records, "part", id, "proposed.md", "");
  save(records, "part", part, login, "add", { page: pageId });
  console.log(`ok · part ${id} · ${kind} · ${part.title}`);
  return 0;
}

function write(args: string[]): number {
  const words = readWords(args, { "today-file": VALUE, "proposed-file": VALUE });
  const { records, login } = writer();
  const part = partNamed(records, words.paths[0]);
  if (!words.given("today-file") && !words.given("proposed-file")) throw new UsageFault("needs `--today-file` or `--proposed-file`.");
  if (part.status === "LANDED") throw new UsageFault(`${part.id} is LANDED; a landed part is never reopened.`);
  for (const [option, name] of [["today-file", "today.md"], ["proposed-file", "proposed.md"]] as const) {
    const file = words.value(option);
    if (!file) continue;
    const text = readFileSync(file, "utf8");
    const shape = shapeFault(text, name);
    if (shape) throw new UsageFault(`writes no ${name}: the text ${shape}.`);
    saveText(records, "part", part.id, name, text);
  }
  save(records, "part", part, login, "write");
  console.log(`ok · ${part.id} written`);
  return 0;
}

function finding(args: string[]): number {
  const words = readWords(args, { lens: VALUE, result: VALUE });
  const { records, login } = writer();
  const part = partNamed(records, words.paths[0]);
  const fault = addFinding(records, part.id, words.value("lens") ?? "", login, words.value("result") ?? "");
  if (fault) throw new UsageFault(fault);
  save(records, "part", part, login, "finding", { lens: words.value("lens") });
  console.log(`ok · ${part.id} · finding of ${words.value("lens")}`);
  return 0;
}

function status(args: string[]): number {
  const words = readWords(args);
  const { records, login } = writer();
  const part = partNamed(records, words.paths[0]);
  const to = (words.paths[1] ?? "").toUpperCase();
  const page = read<any>(records, "page", part.pageId);
  const found = findingsOf(records, part.id).map((one) => one.lens);
  const fault = partMoveFault(part, page?.domain ?? null, to, found);
  if (fault) throw new UsageFault(`${part.id} ${fault}`);
  save(records, "part", { ...part, status: to }, login, "status", { from: part.status, to });
  console.log(`ok · ${part.id} is ${to}`);
  return 0;
}

export const actions: Record<string, Action> = {
  add: { describe: "add a part to a page", usage: "<page-id> --kind <kind> --title <text> [--group --place --nearest --summary --new]", run: add },
  write: { describe: "write a part's Today and Proposed Markdown from files", usage: "<part-id> [--today-file <file>] [--proposed-file <file>]", run: write },
  finding: { describe: "record what one lens found on a part", usage: "<part-id> --lens <lens> --result <text>", run: finding },
  "state set": { describe: "move a part one step: READY, DECIDED (needs its lenses' findings) or LANDED", usage: "<part-id> READY|DECIDED|LANDED", run: status },
};
