// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § The commands · § The formats
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
//   spn-devex workstream open --file <block.json> --note "<the developer's words>" [--done-when "<how we know>"] (--kpis <CODE>,… --how <CODE>="A … so …" [--expected <CODE>=<n> | --expected-text <CODE>="…"] [--basis <CODE>="…"] | --no-kpi "<why none>") [--backlog "<the blocker>"] [--products <id>,…]
//
// A workstream says which KPIs it expects to move, from the workspace's catalogue, or why it moves none (never both): `value.json` is written when the arcs are.
//
// Where the workstreams dataset stands beside the workspace, a workstream opens as a record of it (`WORKSTREAMS_WORKSTREAM`, its id its number as a digit string), with its
// Overview and Measures written by `overview write` in the same command, through the dataset command, and no arc; `--shape ARCS` is
// refused there, so the two shapes never open side by side. With no dataset, the arc-shaped folder below opens. A record whose Overview is refused is taken out of use.
//
// A workstream opens from the six things the agent must know before it exists: the subject, the goal, why now, what it
// reaches, what the developer wants to see first, and the limits. A block with one missing is refused. Then the next
// number is taken and recorded, the folder and the approach page are written from the block, the ideate arc is opened
// for what the developer wants to see first, with the developer's words logged on it, and then the follow-up arc, with no rows. No numbered arc is opened.

import { existsSync, mkdirSync, readFileSync, readdirSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { VALUE, UsageFault, readWords } from "../../../../../plugin-support-lib/src/lib/command.ts";
import { DEVEX, WORKSTREAM_STATES, workstreamsDir } from "../../../../../plugin-support-lib/src/lib/docs-tree.ts";
import { REGION_CLOSE, generatedOpen } from "../../../../../plugin-support-lib/src/lib/tags.ts";
import { escapeHtml, titleCase, workspaceOf, writeWhole } from "../../lib/workstream.ts";
import { subjectFault } from "../../lib/workstream-schema.ts";
import { type KpiLine, assertKpis, writeValue } from "../../lib/workstream-value.ts";
import { all, save, today, writer } from "../../lib/workstream-records.ts";
import { recordsOf } from "../../lib/order-records.ts";
import { standOnDevelop } from "../../lib/record-branch.ts";
import { nextNumber, numbersTaken } from "../../lib/workstream-number.ts";
import { kpiLinesFrom, listOf, productFault } from "./_shared.ts";
import { actions as arcActions } from "./arc.ts";
import { writeOverview } from "./overview.ts";

export const describe = "open a workstream from the six-things block: the next number, its record owned by you, and its Overview with its Measures (with no workstreams dataset, the folder of the old shape)";
export const usage = "--file <block.json> --note \"<the developer's words>\" (--kpis <CODE>,… --how <CODE>=\"A … so …\" [--expected <CODE>=<n> | --expected-text <CODE>=\"…\"] [--basis <CODE>=\"…\"] | --no-kpi \"<why none>\") [--backlog \"<the blocker>\"] [--done-when \"<how we know>\"] [--description \"…\"] [--keywords a,b] [--products <id>,…]";

/** The six things, in the order the block names them, and the words a refusal calls each. */
const SIX = [
  ["subject", "the subject"], ["goal", "the goal"], ["whyNow", "why now"], ["reaches", "what it reaches"],
  ["seeFirst", "what the developer wants to see first"], ["limits", "the limits"],
] as const;
type Block = Record<(typeof SIX)[number][0], string>;

/** The follow-up arc every workstream opens with (Q33): its title, its subject and its goal. */
const FOLLOW_UPS = {
  title: "Follow-ups", subject: "follow-ups",
  goal: "The workstream's one follow-up arc: it collects what the other arcs do not need, is reviewed once they have all landed, and builds what is kept.",
} as const;

const refuse = (why: string): number => { console.log(`Refused: ${why}. Nothing was written.`); return 1; };

/** The highest number any workstream folder carries, in any of the three states. */
function highestFolder(root: string): number {
  let top = 0;
  for (const state of WORKSTREAM_STATES) {
    const base = workstreamsDir(root, state);
    if (!existsSync(base)) continue;
    for (const entry of readdirSync(base)) top = Math.max(top, Number(/^(\d+)-/.exec(entry)?.[1] ?? 0));
  }
  return top;
}

/** The approach page of the old arc shape, written whole here: the book carries no approach template since F2.14, so its masthead is the document header and a title, and its four sections are written from the block. */
function pageFrom(block: Block, number: string, workspace: string, blocker: string | null): string {
  const title = `${number} ${titleCase(block.subject)}`;
  const header = `<!-- spn:doc\n${JSON.stringify({
    id: `ws-${number}-${block.subject}`, variant: "approach", title, lenses: ["LEAD"], status: "PLANNING",
    description: block.goal, keywords: [block.subject],
  }).replace(/[^\x00-\x7f]/g, (char) => `\\u${char.charCodeAt(0).toString(16).padStart(4, "0")}`)}\n-->`;
  const head = [header, `<h1>${escapeHtml(title)}</h1>`, `<p class="sds-standfirst">${escapeHtml(`${block.goal} ${block.whyNow}`)}</p>`,
    `<p>${escapeHtml(workspace)}</p>`, ``].join("\n");
  const p = (value: string): string => `  <p>${escapeHtml(value)}</p>`;
  const body = [
    `<section id="s1" data-block="reasons">`,
    `  <div class="sds-section-head"><h2>Why</h2></div>`,
    `  <p class="sds-standfirst">${escapeHtml(block.whyNow)}</p>`,
    ...(blocker ? [p(`Waiting in the backlog on: ${blocker}`)] : []),
    `</section>`,
    ``,
    `<section id="s2" data-block="reasons">`,
    `  <div class="sds-section-head"><h2>What</h2></div>`,
    `  <p class="sds-standfirst">${escapeHtml(block.goal)}</p>`,
    p(`It reaches: ${block.reaches}`),
    p(`Limits: ${block.limits}`),
    `</section>`,
    ``,
    `<section id="arcs" data-block="sequence">`,
    `  <div class="sds-section-head"><h2>Plan</h2></div>`,
    `  <p>The arcs, in the order they run.</p>`,
    `  <div class="sds-scroll"><table>`,
    `    <thead><tr><th>Arc</th><th class="sds-status-col">Status</th></tr></thead>`,
    `    <tbody>`,
    `    </tbody>`,
    `  </table></div>`,
    `  ${generatedOpen("progress", "workstream progress write")}`,
    `  ${REGION_CLOSE}`,
    `</section>`,
    ``,
    `<section id="s3" data-block="sequence">`,
    `  <div class="sds-section-head"><h2>How</h2></div>`,
    `</section>`,
    ``,
    `<section id="s4" data-block="reasons">`,
    `  ${generatedOpen("open", "workstream decision")}`,
    `  <div class="sds-section-head"><h2>Open &mdash; no card is open</h2></div>`,
    `  ${REGION_CLOSE}`,
    `</section>`,
    ``,
  ].join("\n");
  return `${head}\n${body}`;
}

/** The lines a devex repository carries so two clones' appended lists merge by union: the dataset's file lists and every record's event log (F4.20). */
export const unionLinesOf = (dataset: string): string[] =>
  ["data/**/files.jsonl merge=union", `data/datasets/${dataset}/records/**/events.jsonl merge=union`, `data/datasets/${dataset}/records/**/findings.jsonl merge=union`];

/** Writes the missing union lines into the `.gitattributes` beside the dataset's `data/` folder, keeping every other line; returns the lines it added. */
export function ensureUnion(records: string): string[] {
  const repo = dirname(dirname(dirname(dirname(records))));
  const file = join(repo, ".gitattributes");
  const held = existsSync(file) ? readFileSync(file, "utf8") : "";
  const have = new Set(held.split("\n").map((line) => line.trim()));
  const add = unionLinesOf(basename(dirname(records))).filter((line) => !have.has(line));
  if (add.length) writeWhole(file, `${held}${held === "" || held.endsWith("\n") ? "" : "\n"}${add.join("\n")}\n`);
  return add;
}

/** Opens a workstream of the dataset: its record, owned by the signed-in person, then its Overview and Measures; the record is taken out of use if the Overview is refused. */
function openRecord(root: string, block: Block, words: ReturnType<typeof readWords>, note: string, blocker: string | null): number {
  const { records, login } = writer();
  standOnDevelop(records);
  // THE NUMBER COMES FROM THE SHARED DATASET (F4.1, F4.20): the records here and on every branch of origin, and the pre-043 folders; no counter is kept on the machine.
  const held = all<{ number: number }>(records, "workstream").map((one) => Number(one.number) || 0);
  const next = nextNumber(numbersTaken(records, [...held, highestFolder(root)]));
  const id = String(next);
  const record = {
    id, isActive: true, number: next, subject: block.subject, name: titleCase(block.subject), description: null, summary: block.whyNow,
    status: blocker ? "BACKLOG" : "OPEN", owner: login, openedAt: today(), updatedAt: today(), closedAt: null, keywords: [],
  };
  ensureUnion(records);
  save(records, "workstream", record, login, "open", { note, reaches: block.reaches, limits: block.limits, ...(blocker ? { blocker } : {}) });
  const goal = ["--goal", block.goal, "--done-when", words.value("done-when")?.trim() || block.seeFirst];
  try { console.log(writeOverview(records, root, login, id, readWords([id, ...goal, ...overviewArgs(words)], OVERVIEW_WORDS))); }
  catch (thrown) { save(records, "workstream", { ...record, isActive: false }, login, "open refused"); throw thrown; }
  console.log(`ok · ${id} · ${block.subject} opened in ${blocker ? "backlog" : "open"} · owner ${login} · next: \`workstream page add ${id} --domain <DOMAIN> --title "…"\``);
  return 0;
}

const OVERVIEW_WORDS = { description: VALUE, summary: VALUE, keywords: VALUE, products: VALUE, goal: VALUE, "done-when": VALUE, kpis: VALUE, how: VALUE, expected: VALUE, "expected-text": VALUE, basis: VALUE, "no-kpi": VALUE } as const;

/** The KPI words `open` was given, passed on to the Overview as they were typed. */
function overviewArgs(words: ReturnType<typeof readWords>): string[] {
  const out: string[] = [];
  for (const name of ["description", "keywords", "products", "kpis", "how", "expected", "expected-text", "basis", "no-kpi"])
    if (words.given(name)) for (const one of words.values(name)) out.push(`--${name}`, one);
  return out;
}

export function run(args: string[]): number {
  const words = readWords(args, { description: VALUE, keywords: VALUE, products: VALUE, "done-when": VALUE, shape: VALUE, file: VALUE, note: VALUE, backlog: VALUE, kpis: VALUE, how: VALUE, expected: VALUE, "expected-text": VALUE, basis: VALUE, "no-kpi": VALUE });
  if (words.paths.length) throw new UsageFault("takes the block as `--file <block.json>`.");
  const file = words.value("file");
  const note = words.value("note")?.trim();
  if (!file) throw new UsageFault("needs `--file <block.json>`, the six things as one block.");
  if (!note) throw new UsageFault("needs `--note \"<the developer's words>\"`: a new workstream is the developer's call, and the command carries their words.");
  let read: unknown;
  try { read = JSON.parse(readFileSync(file, "utf8")); } catch { throw new UsageFault(`reads no JSON in ${file}.`); }
  const given = (read && typeof read === "object" ? read : {}) as Record<string, unknown>;
  const missing = SIX.filter(([key]) => typeof given[key] !== "string" || !(given[key] as string).trim());
  if (missing.length) return refuse(`the block lacks ${missing.map(([key, said]) => `${key} (${said})`).join(", ")}; a workstream opens only when all six are known`);
  const block = Object.fromEntries(SIX.map(([key]) => [key, (given[key] as string).trim()])) as Block;
  const short = subjectFault(block.subject);
  if (short) return refuse(`the subject \`${block.subject}\` ${short}, such as \`layout-model\``);
  const blocker = words.given("backlog") ? words.value("backlog")!.trim() : null;
  if (blocker === "") return refuse("a workstream opened into backlog names its blocker: `--backlog \"<the blocker>\"`");

  const root = workspaceOf();
  if (!root) throw new UsageFault("runs inside a workspace.");
  // WHAT THE WORK IS FOR is said before it opens: the KPIs it expects to move, or why it moves none, and never both.
  const kpis = listOf(words, "kpis") ?? [];
  const noKpi = words.given("no-kpi") ? words.value("no-kpi")!.trim() : null;
  if (words.given("kpis") && words.given("no-kpi")) return refuse("`--kpis` and `--no-kpi` are given together: a workstream moves a KPI, or says why it moves none, and never both");
  if (!kpis.length && !noKpi) return refuse("a workstream opens naming the KPIs it expects to move (`--kpis <CODE>,…`) or why it moves none (`--no-kpi \"<why>\"`); propose KPIs from the active goals and ask the developer");
  // A workstream that names no KPI needs no catalogue: a new partner has none before its workspace repository holds one.
  try { if (kpis.length) assertKpis(root, kpis); } catch (thrown) { return refuse(`${(thrown as Error).message}`); }
  let lines: KpiLine[] = [];
  try { lines = kpiLinesFrom(words, kpis); } catch (thrown) { return refuse(`${(thrown as Error).message}`); }
  const shape = words.value("shape")?.trim().toUpperCase() ?? "";
  if (shape && shape !== "ARCS" && shape !== "DOMAINS") return refuse(`\`--shape ${shape}\` is ARCS or DOMAINS`);
  if (shape === "DOMAINS" && !recordsOf(root)) return refuse("finds no `spn-workstreams` dataset in the devex repository beside the workspace, which a DOMAINS workstream is written to");
  if (shape === "ARCS" && recordsOf(root)) return refuse("a workstream of the old shape is not opened beside the `spn-workstreams` dataset: leave `--shape` out and it opens as a record");
  const unknownProduct = productFault(root, listOf(words, "products") ?? []);
  if (unknownProduct) return refuse(unknownProduct);
  if (words.given("products") && !recordsOf(root)) return refuse("`--products` is held on a workstream's record, and this workspace has no `spn-workstreams` dataset");
  if (recordsOf(root)) {
    const noHow = lines.filter((line) => !line.how.trim()).map((line) => line.kpi);
    if (noHow.length) return refuse(`${noHow[0]} has no \`how\`: \`--how ${noHow[0]}="A … so …"\``);
    return openRecord(root, block, words, note, blocker);
  }
  const stateFile = join(root, DEVEX, "state.json");
  let state: Record<string, unknown>;
  try { state = JSON.parse(readFileSync(stateFile, "utf8")); } catch { return refuse(`${DEVEX}/state.json is not there or does not read: \`spnutils workspace init\` makes it`); }
  const recorded = Number((state.workstreams as { lastNumber?: unknown } | undefined)?.lastNumber ?? 0);
  const next = Math.max(recorded, highestFolder(root)) + 1;
  const number = String(next).padStart(3, "0");
  const name = `${number}-${block.subject}`;
  const folder = join(workstreamsDir(root, blocker ? "backlog" : "open"), name);

  writeWhole(stateFile, `${JSON.stringify({ ...state, workstreams: { ...(state.workstreams as object), lastNumber: next } }, null, 2)}\n`);
  mkdirSync(folder, { recursive: true });
  const workspace = typeof (state.workspace as { name?: unknown } | undefined)?.name === "string" ? (state.workspace as { name: string }).name : "Workspace";
  writeWhole(join(folder, "approach.html"), pageFrom(block, number, workspace, blocker));
  console.log(`ok · ${name} opened in ${blocker ? "backlog" : "open"} · lastNumber ${next}`);

  // The workstream's two arcs with no number (Q33): the ideate arc, for what the developer wants to see first, and the one follow-up arc, with no rows. No N001 is written.
  const ideate = arcActions.edit.run([`${name}/ideate`, "--title", block.seeFirst, "--subject", block.subject, "--goal", block.seeFirst,
    "--note", blocker ? `${note} · backlog, blocked by: ${blocker}` : note]);
  if (ideate !== 0) return ideate;
  const followUps = arcActions.edit.run([`${name}/follow-ups`, "--title", FOLLOW_UPS.title, "--subject", FOLLOW_UPS.subject, "--goal", FOLLOW_UPS.goal]);
  if (followUps !== 0) return followUps;
  writeValue(folder, { kpis: lines, noKpi: kpis.length ? null : noKpi, why: block.whyNow, arcs: {} }, note);
  return 0;
}
