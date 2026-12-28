// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § The commands · § The formats
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
//   spn-devex workstream open --file <block.json> --note "<the developer's words>" [--done-when "<how we know>"] [--domains PRODUCT,APPS,…] [--shape ARCS] (--kpis <CODE>,… --how <CODE>="A … so …" [--expected <CODE>=<n> | --expected-text <CODE>="…"] [--basis <CODE>="…"] | --no-kpi "<why none>") [--backlog "<the blocker>"]
//
// A workstream says which KPIs it expects to move, from the workspace's catalogue, or why it moves none (never both): `value.json` is written when the arcs are.
//
// Where the workstreams dataset stands beside the workspace, a workstream opens as a DOMAINS record (`workstreams-workstream/<number>-<subject>.json`), with its value
// written by `value set` in the same command and no arc; `--shape ARCS` (or no dataset) opens the arc-shaped folder below. A record whose value is refused is not left behind.
//
// A workstream opens from the six things the agent must know before it exists: the subject, the goal, why now, what it
// reaches, what the developer wants to see first, and the limits. A block with one missing is refused. Then the next
// number is taken and recorded, the folder and the approach page are written from the block, the ideate arc is opened
// for what the developer wants to see first, with the developer's words logged on it, and then the follow-up arc, with no rows. No numbered arc is opened.

import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { VALUE, UsageFault, readWords } from "../../../../../plugin-support-lib/src/lib/command.ts";
import { DEVEX, PLUGIN_TEMPLATES, WORKSTREAM_STATES, workstreamsDir } from "../../../../../plugin-support-lib/src/lib/docs-tree.ts";
import { REGION_CLOSE, generatedOpen } from "../../../../../plugin-support-lib/src/lib/tags.ts";
import { escapeHtml, titleCase, workspaceOf, writeWhole } from "../../lib/workstream.ts";
import { subjectFault } from "../../lib/workstream-schema.ts";
import { type KpiLine, assertKpis, writeValue } from "../../lib/workstream-value.ts";
import { DOMAINS, all, today, writer } from "../../lib/workstream-records.ts";
import { recordsOf } from "../../lib/order-records.ts";
import { kpiLinesFrom, listOf } from "./_shared.ts";
import { actions as arcActions } from "./arc.ts";
import { actions as valueActions } from "./value.ts";

export const describe = "open a workstream from the six-things block: the next number, its folder, its approach page, its ideate arc and its follow-up arc";
export const usage = "--file <block.json> --note \"<the developer's words>\" (--kpis <CODE>,… --how <CODE>=\"A … so …\" [--expected <CODE>=<n> | --expected-text <CODE>=\"…\"] [--basis <CODE>=\"…\"] | --no-kpi \"<why none>\") [--backlog \"<the blocker>\"] [--done-when \"<how we know>\"] [--domains PRODUCT,APPS,…] [--shape ARCS]";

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

/** The book's workstream templates, found in the nearest folder above this file that has them. */
function templateText(): string {
  let dir = dirname(fileURLToPath(import.meta.url));
  for (;;) {
    const found = join(dir, PLUGIN_TEMPLATES, "workstream", "approach-template.html");
    if (existsSync(found)) return readFileSync(found, "utf8");
    const up = dirname(dir);
    if (up === dir) throw new UsageFault("finds no approach-template.html among the plugin's references.");
    dir = up;
  }
}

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

/** The approach page from the template: its masthead filled, and the four sections written from the block. */
function pageFrom(text: string, block: Block, number: string, workspace: string, blocker: string | null): string {
  const title = `${number} ${titleCase(block.subject)}`;
  const head = text.slice(0, text.indexOf('<section id="s1"'));
  const tail = text.slice(text.indexOf("<script src="));
  const filled = head
    .replace(/^(?:<!--(?!\s*spn:doc)[\s\S]*?-->\n?)+/, "")
    .replace(/<!-- spn:doc[\s\S]*?-->/, () => `<!-- spn:doc\n${JSON.stringify({
      id: `ws-${number}-${block.subject}`, variant: "approach", title, lenses: ["LEAD"], status: "PLANNING",
      description: block.goal, keywords: [block.subject],
    }).replace(/[^\x00-\x7f]/g, (char) => `\\u${char.charCodeAt(0).toString(16).padStart(4, "0")}`)}\n-->`)
    .replace('<span class="sds-badge sds-lens">{{ROLE}}</span><span class="sds-badge sds-lens">{{ROLE}}</span>', '<span class="sds-badge sds-lens">LEAD</span>')
    .replace("{{SUBTITLE}}", escapeHtml(block.goal))
    .replace("{{LEAD}}", escapeHtml(`${block.goal} ${block.whyNow}`))
    .split("{{NAME}}").join(escapeHtml(title))
    .split("{{WORKSPACE}}").join(escapeHtml(workspace));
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
    `  ${generatedOpen("open", "workstream question")}`,
    `  <div class="sds-section-head"><h2>Open &mdash; no card is open</h2></div>`,
    `  ${REGION_CLOSE}`,
    `</section>`,
    ``,
    `</div>`,
    `</div>`,
    ``,
  ].join("\n");
  return `${filled}${body}\n${tail}`;
}

/** The lines a devex repository carries so two clones' appended lists merge by union: the dataset's file lists and every record's event log (F4.20). */
export const UNION_LINES = ["data/**/files.jsonl merge=union", "data/datasets/saasplane-workstreams/records/**/events.jsonl merge=union", "data/datasets/saasplane-workstreams/records/**/findings.jsonl merge=union"];

/** Writes the missing union lines into the `.gitattributes` beside the dataset's `data/` folder, keeping every other line; returns the lines it added. */
export function ensureUnion(records: string): string[] {
  const repo = dirname(dirname(dirname(dirname(records))));
  const file = join(repo, ".gitattributes");
  const held = existsSync(file) ? readFileSync(file, "utf8") : "";
  const have = new Set(held.split("\n").map((line) => line.trim()));
  const add = UNION_LINES.filter((line) => !have.has(line));
  if (add.length) writeWhole(file, `${held}${held === "" || held.endsWith("\n") ? "" : "\n"}${add.join("\n")}\n`);
  return add;
}

/** The same KPI flags, as the arguments `value set` takes. */
function valueArgs(words: ReturnType<typeof readWords>, id: string, why: string): string[] {
  const out = [id, "--why", why];
  for (const name of ["kpis", "how", "expected", "expected-text", "basis", "no-kpi"])
    if (words.given(name)) for (const one of words.values(name)) out.push(`--${name}`, one);
  return out;
}

/** Opens a DOMAINS workstream: its record, owned by the signed-in login, then its value; the record goes again if the value is refused. */
function openRecord(root: string, block: Block, words: ReturnType<typeof readWords>, note: string, blocker: string | null): number {
  const { records, login } = writer();
  const domainsGiven = words.given("domains") ? (listOf(words, "domains") ?? []).map((one) => one.toUpperCase()) : [];
  const bad = domainsGiven.filter((one) => !(DOMAINS as readonly string[]).includes(one));
  if (bad.length) return refuse(`\`${bad.join(", ")}\` is no domain: ${DOMAINS.join(", ")}`);
  const stateFile = join(root, DEVEX, "state.json");
  let state: Record<string, unknown> = {};
  try { state = JSON.parse(readFileSync(stateFile, "utf8")); } catch { /* a dataset-only workspace keeps no number file */ }
  const recorded = Number((state.workstreams as { lastNumber?: unknown } | undefined)?.lastNumber ?? 0);
  const held = all<{ number: number }>(records, "workstream").reduce((top, one) => Math.max(top, Number(one.number) || 0), 0);
  const next = Math.max(recorded, highestFolder(root), held) + 1;
  const id = `${next}-${block.subject}`;
  const record = {
    id, isActive: true, number: next, subject: block.subject, name: titleCase(block.subject), goal: block.goal,
    doneWhen: words.value("done-when")?.trim() || block.seeFirst, reason: blocker ?? block.whyNow, owner: login, status: blocker ? "BACKLOG" : "OPEN",
    openedAt: today(), closedAt: null, claims: [], summary: null, updatedAt: today(), shape: "DOMAINS", domains: domainsGiven, products: [], overview: null,
    approach: null, subtitle: null, lead: block.whyNow, readers: [], keywords: [],
  };
  const file = join(records, "workstreams-workstream", `${id}.json`);
  ensureUnion(records);
  writeWhole(file, `${JSON.stringify(record, null, 2)}\n`);
  const code = valueActions.set.run(valueArgs(words, id, block.whyNow));
  if (code !== 0) { rmSync(file, { force: true }); rmSync(join(records, "workstreams-value", `${id}.json`), { force: true }); return code; }
  mkdirSync(join(records, "workstreams-workstream", id), { recursive: true });
  appendFileSync(join(records, "workstreams-workstream", id, "events.jsonl"), `${JSON.stringify({ at: new Date().toISOString(), by: login, what: "open", note, reaches: block.reaches, limits: block.limits, ...(blocker ? { blocker } : {}) })}\n`);
  if (existsSync(stateFile)) writeWhole(stateFile, `${JSON.stringify({ ...state, workstreams: { ...(state.workstreams as object), lastNumber: next } }, null, 2)}\n`);
  console.log(`ok · ${id} opened as a DOMAINS record in ${blocker ? "backlog" : "open"} · owner ${login} · next: \`workstream page add ${id} --domain <DOMAIN> --title "…"\``);
  return 0;
}

export function run(args: string[]): number {
  const words = readWords(args, { "done-when": VALUE, domains: VALUE, shape: VALUE, file: VALUE, note: VALUE, backlog: VALUE, kpis: VALUE, how: VALUE, expected: VALUE, "expected-text": VALUE, basis: VALUE, "no-kpi": VALUE });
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
  try { assertKpis(root, kpis); } catch (thrown) { return refuse(`${(thrown as Error).message}`); }
  let lines: KpiLine[] = [];
  try { lines = kpiLinesFrom(words, kpis); } catch (thrown) { return refuse(`${(thrown as Error).message}`); }
  const shape = words.value("shape")?.trim().toUpperCase() ?? "";
  if (shape && shape !== "ARCS" && shape !== "DOMAINS") return refuse(`\`--shape ${shape}\` is ARCS or DOMAINS`);
  if (shape === "DOMAINS" && !recordsOf(root)) return refuse("finds no `saasplane-workstreams` dataset in the devex repository beside the workspace, which a DOMAINS workstream is written to");
  if (shape !== "ARCS" && recordsOf(root)) {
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
  writeWhole(join(folder, "approach.html"), pageFrom(templateText(), block, number, workspace, blocker));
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
