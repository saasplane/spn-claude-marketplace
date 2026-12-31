// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § Once an arc is decided, it runs in three passes per repository · § The formats
//           RULE.DEVEX.WORKSPACE.485, a go's first plan and each release part wait for a panel's verdict on record
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
//   spn-devex workstream go write <workstream>/<arc> [--scope <arc>,…] [--after-close]
//   spn-devex workstream go show  <workstream>/<arc> [--part <id>] [--json]
//   spn-devex workstream go check <workstream>/<arc>
//   spn-devex workstream go start <workstream>/<arc> <part>
//   spn-devex workstream go wait  <workstream>/<arc> <part> --on "<what it waits on>"
//
// A go is the plan of the work after the developer's go: `go.json` in the lead arc's folder, derived from the sheets of the
// scope, and one brief for each part. `write` refuses a scope that is not decided or whose sheet has a finding; run again
// it keeps every landed and running part and names every fault of the scope in one refusal. `check` reads the plan against the sheets and holds the parts whose entries moved.
// Every command ends with the next step to run.

import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { type Action, FLAG, VALUE, UsageFault, readWords } from "../../../../../plugin-support-lib/src/lib/command.ts";
import {
  changedEntries, clearWaiting, deriveGo, workflowOf, fullRunMinutes, goFileOf, isApplyPart, landedEntries, landedOrder, landedMeasures, markDropped, markReviewParts, markWaiting, planScope, proposeScopes, readGo, readyParts, newCasesOf, ratesOf, workspaceMapOf, staleEntries, tangledParts, unheldEntries,
  type ScopeSheet,
} from "../../lib/go-plan.ts";
import { PLUGIN_TEMPLATES } from "../../../../../plugin-support-lib/src/lib/docs-tree.ts";
import { passFindingOf, passTableOf } from "../../lib/passes.ts";
import { refFile } from "../../lib/work-map.ts";
import { arcDataDir, arcIdsOf, logEvent, logFileOf, notesDirOf, readArc, readJson, readJsonl, readSheet, unlandedItems, workspaceOf, writeWhole } from "../../lib/workstream.ts";
import { behindLines, behindOrders } from "../../lib/order-versions.ts";
import { loadRunbooks } from "../../lib/runbooks.ts";
import { installedVersion } from "../../lib/plugin-version.ts";
import { DONE_STATES, GO_PART_SETTLED, PHASE_WORDS, phaseOfGo, phaseOfPart, renameDataToWork, type ArcData, type GoPart, type GoPlan, type SheetEntry } from "../../lib/workstream-schema.ts";
import { arcNamed, listOf, workstreamNamed } from "./_shared.ts";
import { layoutFindings, readLayout, readLayoutOf } from "./layout.ts";
import { all, decisionId, nameOfDecision, ownerFault, read as readRecord, save as saveRecord, writer } from "../../lib/workstream-records.ts";
import { findingLines, planFindings } from "../../lib/plan-check.ts";
import { heldFor, heldOrders, holdFor, mayTouchLines, reachOf, resumeFaults, resumeFor } from "../../lib/decision-reach.ts";
import { isRecordWorkstream, moveOrders, planLines, releasePlan, startFault, writeBriefs } from "../../lib/record-lifecycle.ts";
import { recordsOf } from "../../lib/order-records.ts";
import { contextFrom } from "../../lib/window.ts";
import { sizedStop } from "../../checks/child-size.ts";
import { panelOnRecord, panelsVisible } from "../../checks/split-plan.ts";
import { patchOwed, renameFirstRead, sheetFindings, stepIsWhole } from "./sheet.ts";

export const describe = "the plan of a go: derive it from the scope's sheets and write each part's brief, show it, check it against the sheets, start a baseline, a full run or a release";

export const save = (ws: string, lead: string, plan: GoPlan): void => writeWhole(goFileOf(ws, lead), `${JSON.stringify(plan, null, 2)}\n`);
/** The workflow the go makes from its plan: a working file under the arc's notes, beside the agent's other working files, never in the arc's data. */
const workflowFileOf = (ws: string, lead: string): string => join(notesDirOf(ws, lead), "work", "go.workflow.mjs");
const briefOf = (ws: string, lead: string, part: GoPart): string => join(notesDirOf(ws, lead), "orders", `${part.id}.md`);

/** Whether a TEST part is the repository's proof run, after the releases: told apart by its id. */
export const isProofRun = (part: GoPart): boolean => part.work === "TEST" && part.id.startsWith("proof-");
/** Whether a TEST part is a repository's full run or its proof run rather than its baseline: told apart by their ids. */
export const isFullRun = (part: GoPart): boolean => part.work === "TEST" && !part.id.startsWith("baseline-");

/** The first read of an open workstream's go plan: each part's `pass` becomes `work`, the file written back with one log line, before the schema reads it. A closed workstream's is left as it closed. */
export function renameGo(ws: string, lead: string): void {
  if (basename(dirname(resolve(ws))) === "closed") return;
  const data = readJson(goFileOf(ws, lead));
  const count = renameDataToWork(data);
  if (count > 0) { writeWhole(goFileOf(ws, lead), `${JSON.stringify(data, null, 2)}\n`); logEvent(ws, lead, "work", null, `pass renamed to work · ${count} part${count === 1 ? "" : "s"}`); }
}

function planOf(ws: string, lead: string): GoPlan {
  renameGo(ws, lead);
  let plan: GoPlan | null;
  try { plan = readGo(ws, lead); } catch (thrown) { throw new UsageFault(`${(thrown as Error).message}.`); }
  if (!plan) throw new UsageFault(`finds no plan for ${lead}: \`workstream go write ${lead} --scope …\` writes it.`);
  return plan;
}

/** The step that follows: the first part that may be launched, or what is left. */
export function nextStep(ref: string, ws: string, plan: GoPlan): string {
  const held = plan.parts.filter((one) => one.state === "held");
  if (held.length) return `Next: derive the plan again with \`workstream go write ${ref} --scope ${plan.scope.join(",")}\`; held: ${held.map((one) => one.id).join(", ")}.`;
  const ready = readyParts(plan);
  const first = ready[0];
  if (first) {
    if (first.work === "TEST") return `Next: \`workstream go start ${ref} ${first.id}\`, then run the repository's whole suite.`;
    if (first.work === "RELEASE") return `Next: \`workstream go start ${ref} ${first.id}\`, then release ${first.repo}.`;
    if (isApplyPart(first)) return `Next: make the lead's edits for the light entries of ${first.id} in the ${first.repo} worktree, then \`workstream go start ${ref} ${first.id}\`, which applies its patches and lands it as one commit.`;
    if (first.model === "lead") return `Next: carry out ${first.id} yourself from its brief ${briefOf(ws, plan.lead, first)}, then \`workstream report write\` on its report.`;
    return `Next: launch the brief of ${first.id}: ${briefOf(ws, plan.lead, first)}${ready.length > 1 ? ` (${ready.length} parts ready)` : ""}.`;
  }
  const running = plan.parts.filter((one) => one.state === "running");
  if (running.length) return `Next: wait for ${running.map((one) => one.id).join(", ")}, then \`workstream report write\` on its report.`;
  return plan.parts.every((one) => GO_PART_SETTLED.has(one.state)) ? `Next: \`workstream close ${ref}\`.` : `Next: \`workstream go show ${ref}\`.`;
}

/** The sheets of the scope, or the lines that refuse it. */
function scopeOf(ws: string, scope: string[], lead: string, root: string): { sheets: ScopeSheet[]; arcs: ArcData[]; faults: string[] } {
  // The plan written before, read as it stands; one that fails its schema before its first read is renamed holds no landed part here.
  let previous: GoPlan | null = null;
  try { previous = readGo(ws, lead); } catch { previous = null; }
  const sheets: ScopeSheet[] = [];
  const arcs: ArcData[] = [];
  const faults: string[] = [];
  if (scope[0] !== lead) faults.push(`\`--scope\` starts with \`${scope[0] ?? "nothing"}\`, and the lead is \`${lead}\`: the lead is the first arc of the scope: run \`workstream go write ${basename(ws)}/${lead} --scope ${[lead, ...scope.filter((one) => one !== lead)].join(",")}\``);
  for (const arc of scope) {
    renameFirstRead(ws, arc);
    const data = readArc(ws, arc);
    const sheet = readSheet(ws, arc);
    if (!data) { faults.push(`${arc} has no data: run \`workstream arc edit ${basename(ws)}/${arc} --status DECIDED\``); continue; }
    if (data.status !== "DECIDED") faults.push(`${arc} is ${data.status}, not DECIDED: run \`workstream arc edit ${basename(ws)}/${arc} --status DECIDED\``);
    if (!sheet) { faults.push(`${arc} keeps no sheet: run \`workstream sheet write ${basename(ws)}/${arc} --file <sheet.json>\``); continue; }
    // THE GO REFUSES, BY ENTRY: a change with no patch (web and tests excepted), a step with no command or proof, and a patch that no longer applies.
    // An entry a landed row holds is done, and so is one a landed part of the previous plan holds unchanged: its patch is in the tree,
    // so its base no longer matches the head, and `deriveGo` keeps that part as it is (040's N008, E491-E495 after apply-spn-platform-ts).
    const landed = new Set(landedEntries(data));
    const scoped: ScopeSheet[] = [{ arc, sheet }];
    for (const part of previous?.parts ?? []) {
      if (part.state !== "landed") continue;
      const changed = changedEntries(part, scoped);
      for (const ref of part.entries) if (ref.startsWith(`${arc}/`) && !changed.includes(ref)) landed.add(ref.slice(arc.length + 1));
    }
    const kindFaults: string[] = [];
    for (const entry of sheet.entries) {
      // A change its commits already carry (041 Q72) has no patch left to apply: its stale patch is never refused.
      if (landed.has(entry.id) || entry.landed?.commits?.length) continue;
      const fix = (command: string): string => `: run \`workstream sheet ${command} ${basename(ws)}/${arc} ${entry.id}${command === "edit" ? " --command \"…\" --proof \"…\"" : ""}\``;
      if (entry.kind === "step" && !stepIsWhole(entry)) kindFaults.push(`${entry.id} is a step with no command or proof${fix("edit")}`);
      else if (patchOwed(entry)) kindFaults.push(`${entry.id} is a change with no patch${fix("patch")}`);
      else if (entry.kind === "change" && entry.patch && !patchApplies(ws, arc, entry, root)) kindFaults.push(`${entry.id} is a change whose patch no longer applies: patch it again against the new head${fix("patch")}`);
    }
    faults.push(...kindFaults);
    const named = new Set(kindFaults.map((line) => line.split(" ")[0]));
    for (const finding of sheetFindings(ws, arc).filter((line) => !(named.has(line.split(" ")[0]) && /^E\d+ is (a change and has no patch|a step and has no command|judged and has no patch)/.test(line)))) faults.push(`${arc} sheet: ${finding}: run \`workstream sheet edit ${basename(ws)}/${arc} ${/^(E\d+)\b/.exec(finding)?.[1] ?? "<E>"} …\``);
    // A release part is named for its repository, so a line that is not one name would make a part no reader accepts.
    for (const line of sheet.releaseChain) if (!/^\S+$/.test(line)) faults.push(`${arc} sheet: the release order line "${line}" is not a repository's name: run \`workstream sheet write ${basename(ws)}/${arc} --file <sheet.json>\``);
    // A proof step not landed owes its repository a full run; an arc that changes no repository lands its proof on its check's run.
    // A proof step that names a later arc as its proof owes none at this go: that arc's run proves it (RULE.DEVEX.WORKSPACE.328).
    const proofs = data.rows.filter((row) => row.work === "PROOF" && !row.provedBy && !DONE_STATES.has(row.state) && row.repo && row.repo !== "none").map((row) => row.repo as string);
    sheets.push({ arc, sheet, landed: landedEntries(data), proofs: [...new Set(proofs)] });
    arcs.push(data);
  }
  return { sheets, arcs, faults };
}

/** The directories a repository's test files are looked for in: the workstream's worktree first, then the checkout. */
const dirsIn = (root: string, ws: string, repo: string): string[] => [join(root, ".worktrees", basename(ws), repo), join(root, repo)];

/** The `Proof` the repository's declared pass states for a part, or null where the part stands in no declared pass or the table has no such row. */
function proofOfPass(part: GoPart, root: string): string | null {
  if (!part.pass) return null;
  const at = workspaceMapOf(root).repos.find((one) => one.repo === part.repo);
  return passTableOf(at?.world ?? null, at?.stack ?? null).find((one) => one.id === part.pass)?.proof || null;
}

/** A brief's acceptance: the `Proof` of the part's pass from the repository's table, and for a full run every tier id; no test tier runs between passes, and no test file is run by name. */
function acceptanceOf(plan: GoPlan, part: GoPart, files: readonly string[], ws: string, root: string): string[] {
  const proof = proofOfPass(part, root);
  if (part.id.startsWith("full-")) {
    const ids = tierIdsOf(plan, part, ws);
    return ["- Run the repository's whole suite once; every tier id the scope names runs in it:", ...(ids.length ? ids.map((id) => `  - \`${id}\``) : ["  - the scope names no tier id"])];
  }
  if (proof && part.work !== "TEST") return [`- ${proof}`, "- Run no test and no suite here: the tiers run once, in the full run (RULE.DEVEX.WORKSPACE.507)."];
  const dirs = new Set<string>();
  for (const file of files) {
    const path = file.slice(file.indexOf(":") + 1);
    for (const base of dirsIn(root, ws, part.repo)) {
      let at = dirname(path);
      while (at !== "." && at !== "/" && !existsSync(join(base, at, "package.json"))) at = dirname(at);
      if (existsSync(join(base, at, "package.json"))) { dirs.add(at); break; }
    }
  }
  const checks = [...dirs].sort().map((dir) => `- \`pnpm exec tsc --noEmit -p ${dir}\``);
  return [...(checks.length ? checks : ["- `pnpm exec tsc --noEmit -p <each package you touched>`"]),
    "- Run no test and no suite here: the tiers run once, in the full run (RULE.DEVEX.WORKSPACE.507)."];
}

/** What a part's time reads: for a landed part the cost its row recorded (minutes and tokens), else the plan's estimate, else "not measured". */
function workOf(part: GoPart, withSource: boolean): string {
  if (part.state === "landed" && part.cost) return `${part.cost.minutes} min · ${part.cost.tokens} tokens`;
  if (part.minutes === null) return "not measured";
  return withSource ? `${part.minutes} min (${part.measuredFrom})` : `${part.minutes} min`;
}

/** What a part's entries hold, read from its arcs' sheets: the files as `repository:place`, the cards that decided them and the facts they rest on. */
function entriesHeld(part: GoPart, ws: string): { files: string[]; decisions: string[]; facts: string[] } {
  const files: string[] = [], decisions: string[] = [], facts: string[] = [];
  const add = (list: string[], item: string): void => { if (item && !list.includes(item)) list.push(item); };
  for (const ref of part.entries) {
    const [arc, id] = ref.split("/");
    const entry = readSheet(ws, arc)?.entries.find((one) => one.id === id);
    if (!entry) continue;
    add(files, entry.file);
    for (const card of entry.decidedBy ?? []) if (/^q\d+$/i.test(card)) add(decisions, card.toLowerCase());
    for (const fact of entry.facts ?? []) add(facts, fact);
  }
  return { files, decisions, facts };
}

/** A code part's format line (S153): in an APPS repository, one `spnutils apps format <folder>` for each project folder its files sit in, run before its proof. */
function formatLines(part: GoPart, files: string[], ws: string, root: string): string[] {
  if (part.work !== "CODE") return [];
  const dir = repoDirOf(root, ws, part.repo);
  let type = "";
  try { type = dir ? String((JSON.parse(readFileSync(join(dir, "spn.devex.repo.json"), "utf8")) as { mtype?: unknown }).mtype) : ""; } catch { /* no spn.devex.repo.json: no format line */ }
  if (type !== "APPS") return [];
  const folders = [...new Set(files.map((file) => /:(?:apps|packages)\/([^/]+)\//.exec(file)?.[1]).filter((one): one is string => !!one))];
  return folders.length ? ["## Format", "", ...folders.map((folder) => `Before its proof, run \`spnutils apps format ${folder}\`.`), ""] : [];
}

/** The `red-<repo>` part's check, from the cases the scope adds: a case on a name the base holds is run once on the base and must fail at its assertion; a case on a new name is red by the name's absence. */
function redCheckLines(plan: GoPlan, part: GoPart, ws: string): string[] {
  const { onKnownName, onNewName } = newCasesOf(plan, planScope(ws, plan), part.repo);
  const ids = (list: readonly string[]): string[] => list.map((id) => `- \`${id}\``);
  return ["## Red check", "",
    ...(onKnownName.length ? ["In a worktree at the base commit holding only the new test files, run each case once; it must fail at its assertion.", "", ...ids(onKnownName), ""] : []),
    ...(onNewName.length ? ["These cases name something the base lacks: they are red by the name's absence and need no run.", "", ...ids(onNewName), ""] : []),
    ...(onKnownName.length || onNewName.length ? [] : ["- the scope's code entries name no test case", ""])];
}

/** The baseline's one run: the repository's whole suite on the base commit, recording what already fails. */
const baselineLines = (): string[] => ["## Baseline", "", "Run the repository's whole suite on the base once and record what already fails.", ""];

/** Every tier id the scope's entries in a repository name, sorted and unique: what the full run lists. */
function tierIdsOf(plan: GoPlan, part: GoPart, ws: string): string[] {
  const ids = new Set<string>();
  for (const one of planScope(ws, plan)) for (const entry of one.sheet.entries) {
    if (entry.file.slice(0, entry.file.indexOf(":")) !== part.repo) continue;
    for (const list of Object.values(entry.tiers ?? {})) for (const id of list as string[]) ids.add(id);
  }
  return [...ids].sort();
}

const ORDER_TEMPLATE = `${PLUGIN_TEMPLATES.slice("refs/".length)}/workstream/order-template.md`;

/** The fixed don'ts every brief carries, read from the order template's `**Never, in this order:**` line so the brief and the template carry one text; none where the template is not there. */
function dontLines(): string[] {
  let text = "";
  try { text = readFileSync(refFile(ORDER_TEMPLATE), "utf8"); } catch { return []; }
  const line = text.split("\n").find((one) => one.startsWith("**Never, in this order:**"));
  if (!line) return [];
  const items = line.slice("**Never, in this order:**".length).split(";").map((one) => one.trim().replace(/\.$/, "")).filter(Boolean);
  return items.length ? ["**Never, in this order:**", "", ...items.map((one) => `- ${one}`), ""] : [];
}

function brief(plan: GoPlan, part: GoPart, ws: string, root: string): string {
  const held = entriesHeld(part, ws);
  const stop = sizedStop(part.entries.length);
  const ref = `${basename(ws)}/${plan.lead}`;
  const lines = [
    "---", `go: "${plan.lead}"`, `part: "${part.id}"`, `model: ${part.model}`,
    `blockedBy: [${part.waitsOn.map((id) => `"${id}"`).join(", ")}]`, `entries: [${part.entries.join(", ")}]`,
    `touches: [${held.files.map((file) => `"${file}"`).join(", ")}]`, `decisions: [${held.decisions.join(", ")}]`, `facts: [${held.facts.join(", ")}]`, "---",
    `# Order ${part.id}`, "",
    "| | |", "| --- | --- |",
    `| **Repo** | \`${part.repo}\` · **Run from:** \`${join(root, ".worktrees", basename(ws), part.repo)}\` |`,
    `| **Work** | ${part.work} · ${workOf(part, true)} |`, "",
    ...(part.model === "lead"
      ? ["**An after-close batch: the lead window carries this out itself**, as one part with one report, and launches no helper.",
         `Run \`workstream report write ${ref} ${part.id} --run <name>\` when it lands; save a report file beside this brief as \`${part.id}.report.md\`, its front matter first, only to return \`needs-you\`, a follow-up or an \`unnamed:\` list.`, ""]
      : [`**Launch no agent.** Stop at ${Math.round(stop.context / 1000)}k of context beyond what you start with, or ${stop.turns} turns, at the next whole step, say what is left and hand back.`,
         "**Read only the files below**; read further only where one of them sends you. **Search with `grep` in Bash, since you have no Grep tool.**",
         "Commit nothing. Hand back at most 8 lines, and run " + `\`workstream report write ${ref} ${part.id} --run <name>\`, which writes and folds the report. ` +
         `Save a report file beside this brief as \`${part.id}.report.md\`, at most 15 lines, its front matter first, only to return \`needs-you\`, a follow-up or an \`unnamed:\` list.`, ""]),
    ...dontLines(),
    "**A name, a shape or a construct no entry holds is not yours to make up** (RULE.DEVEX.WORKSPACE.495): stop, return `needs-you`, and list what you met under `unnamed:` in the report.", "",
    "## The entries", "",
    ...[...new Set(part.entries.map((ref) => ref.split("/")[0]))].map((arc) =>
      `- ${part.entries.filter((ref) => ref.startsWith(`${arc}/`)).map((ref) => `\`${ref}\``).join(", ")}: \`workstream sheet show ${arc} --part ${part.id}\` prints them`), "",
    ...(held.files.length ? ["## The files", "", ...held.files.map((file) => `- \`${file}\``), ""] : []),
    ...formatLines(part, held.files, ws, root),
    ...(part.id === `baseline-${part.repo}` ? baselineLines() : []),
    ...(part.id === `red-${part.repo}` ? redCheckLines(plan, part, ws) : []),
    "## Acceptance", "",
    ...acceptanceOf(plan, part, held.files, ws, root), "",
    "## Report", "",
    "The front matter a saved report keeps, for the case that needs it; `workstream report write` folds it into the plan:", "",
    "```text", "---", `go: "${plan.lead}"`, `part: "${part.id}"`, "outcome: landed · stopped · needs-you",
    'proof: "<what you ran, and what it printed>"', "commits: {}", "followUps: []", "unnamed: []", "---", "```", "",
  ];
  return `${lines.join("\n")}\n`;
}

// ---------------------------------------------------------------------------- the panel gates

/** What a refusal names as the way through: the panel to convene, and what its prompt names (RULE.DEVEX.WORKSPACE.485). */
const conveneFix = (ref: string, part: string | null): string =>
  `convene \`spn-devex:spn-panel\` with the lens LEAD picks, naming \`${ref}\`${part ? ` and the part ${part}` : ""} in its prompt (RULE.DEVEX.WORKSPACE.485)`;

/** The one note a gate prints where recording is off and no verdict can be seen. */
const BLIND = "Note: telemetry recording is off, so a panel's verdict can't be seen; the panel gate (RULE.DEVEX.WORKSPACE.485) is not applied.";

/** When the last non-release part of a repository landed, from the lead arc's log, or null where none has. */
export function lastLandedAt(ws: string, arc: string, plan: GoPlan, repo: string): string | null {
  const ids = new Set(plan.parts.filter((one) => one.repo === repo && one.work !== "RELEASE").map((one) => `${one.id} landed`));
  const stamps = readJsonl(logFileOf(ws, arc)).map((line) => line as { at?: string; kind?: string; note?: string } | undefined)
    .filter((one) => one?.kind === "go" && typeof one.note === "string" && ids.has(one.note) && typeof one.at === "string").map((one) => one!.at as string);
  return stamps.sort((a, b) => Date.parse(a) - Date.parse(b)).at(-1) ?? null;
}

/** The arcs a release part's entries belong to, else the lead arc: the arcs whose panel counts for it. */
const arcsOf = (part: GoPart, lead: string): string[] => [...new Set(part.entries.map((ref) => ref.split("/")[0]))].filter(Boolean).concat(part.entries.length ? [] : [lead]);

/**
 * The refusal of a release part's start where no panel's verdict is on record for its arc since its repository's last part landed,
 * else null. Recording off lets it through with the note.
 */
export function releaseGate(ws: string, lead: string, plan: GoPlan, part: GoPart, root: string): string | null {
  if (!panelsVisible(root)) { console.log(BLIND); return null; }
  const since = lastLandedAt(ws, lead, plan, part.repo);
  const arcs = arcsOf(part, lead);
  if (arcs.some((arc) => panelOnRecord(root, basename(ws), arc, part.id, since))) return null;
  return `${part.id} is a release, and no panel's verdict is on record for ${arcs.join(", ")}${since ? ` since ${part.repo}'s last part landed` : ""}: ${conveneFix(`${basename(ws)}/${arcs[0]}`, part.id)}`;
}

const gitIn = (dir: string, args: string[]): string => execFileSync("git", ["-C", dir, ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
const repoDirOf = (root: string, ws: string, repo: string): string | undefined => dirsIn(root, ws, repo).find((one) => existsSync(one));
const patchFileOf = (ws: string, arc: string, entry: SheetEntry): string => join(arcDataDir(ws, arc), entry.patch?.file ?? "");

/** Whether a patch is stale: the file at its base differs from the file at the worktree's head (content, not ancestry). */
function patchStale(dir: string, entry: SheetEntry): boolean {
  const path = entry.file.slice(entry.file.indexOf(":") + 1);
  const rev = (spec: string): string => { try { return gitIn(dir, ["rev-parse", spec]).trim(); } catch { return ""; } };
  return rev(`${entry.patch?.base}:${path}`) !== rev(`HEAD:${path}`);
}

/** Whether an entry's patch applies on its repository's worktree, read with `git apply --3way --check`; a patch that does not is cut into a helper's part on the entry's prose. */
function patchApplies(ws: string, arc: string, entry: SheetEntry, root: string): boolean {
  const dir = repoDirOf(root, ws, entry.file.slice(0, entry.file.indexOf(":")));
  if (!dir || !entry.patch || !existsSync(patchFileOf(ws, arc, entry)) || patchStale(dir, entry)) return false;
  try { gitIn(dir, ["apply", "--3way", "--check", patchFileOf(ws, arc, entry)]); return true; } catch { return false; }
}

/** The records folder where the first word names a DOMAINS workstream (no `/<arc>`), else null: the arc-shaped go runs. */
function recordsFor(ref: string | undefined): string | null {
  if (!ref || ref.includes("/")) return null;
  const records = recordsOf(workspaceOf() ?? process.cwd());
  return records !== null && isRecordWorkstream(records, ref) ? records : null;
}

/** `go write <workstream> [--model <m> --limits <text>]` on a DOMAINS workstream: the plan is checked as `go plan` checks it, and each waiting order that has no brief gets one. */
function writeRecords(workstream: string, args: string[]): number {
  const words = readWords(args, { model: VALUE, limits: VALUE });
  const layout = readLayoutOf(workstream);
  const waits = layout ? layoutFindings(layout) : [];
  if (waits.length) { console.log(`Refused: the go waits on ${waits.length} section${waits.length === 1 ? "" : "s"} of the layout: ${waits.join(" · ")}. Nothing was written.`); return 1; }
  const { records, login } = writer();
  const made = writeBriefs(records, workstream, { model: words.value("model") ?? "", limits: words.value("limits") ?? "" }, login);
  if ("fault" in made) { console.log(`Refused: ${made.fault} Nothing was written.`); return 1; }
  for (const line of findingLines(planFindings(records, workstream))) console.log(line);
  console.log(made.written.length ? `ok · briefs written for ${made.written.join(", ")}` : "nothing to write: every waiting order has its brief");
  return 0;
}

/** `go start <workstream>` on a DOMAINS workstream: refused where no order is waiting; prints the first wave to claim, and logs the start on the workstream. The release is approved after, on each change's proof. */
function startRecords(workstream: string): number {
  const { records, login } = writer();
  const fault = startFault(records, workstream);
  if (fault) { console.log(`Refused: ${fault} Nothing was changed.`); return 1; }
  const plan = releasePlan(records, workstream);
  if ("fault" in plan) { console.log(`Refused: ${plan.fault}`); return 1; }
  const check = planFindings(records, workstream);
  for (const line of findingLines(check)) console.log(line);
  if (check.faults.length) { console.log("Refused: the plan has faults. Nothing was changed."); return 1; }
  saveRecord(records, "workstream", all<any>(records, "workstream").find((one) => one.id === workstream), login, "go start", { orders: plan.waves.flatMap((wave) => wave.orders.map((one) => one.id)) });
  contextFrom({ purpose: `the go of workstream ${workstream}`, anchors: plan.waves.flatMap((wave) => wave.orders.map((one) => one.id)).slice(0, 4), scope: [...new Set(plan.waves.flatMap((wave) => wave.orders.map((one) => one.repo)))].filter(Boolean).slice(0, 4), source: "go" });
  console.log(`ok · ${workstream} starts: claim each order of the first wave with \`workstream order claim\``);
  for (const line of planLines(plan.waves.slice(0, 1))) console.log(line);
  return 0;
}

/** The orders of a workstream held for a decision, each with the decisions' shown names. */
const heldOnDecisions = (records: string, workstream: string): Map<string, string[]> =>
  new Map(all<any>(records, "order").filter((one) => one.id.startsWith(`${workstream}-O`)).flatMap((one) => { const on = heldFor(records, one); return on.length ? [[one.id, on.map((each) => nameOfDecision(records, each))] as [string, string[]]] : []; }));

/** `go hold <workstream> --decision <id>`: the orders the decision reaches are held for it, and no others (RULE.DEVEX.WORKSPACE.459). */
function holdDecision(records: string, workstream: string, id: string, login: string, reason: string | null): number {
  const name = nameOfDecision(records, id), { held, elsewhere } = holdFor(records, workstream, id, login, reason);
  if (held.length) console.log(`ok · held for ${name}; the others go on`);
  for (const one of held) console.log(`  ${one.id} · was ${one.status}${one.status === "RUNNING" ? `: ${one.runner ?? "its runner"} ends it at the next commit` : ""}`);
  if (elsewhere.length) console.log(`not held: ${elsewhere.join(", ")}, of another workstream; its owner holds ${elsewhere.length === 1 ? "it" : "them"} with \`go hold <workstream> --decision ${name}\``);
  for (const { order } of reachOf(records, id)) if (order.status === "LANDED") console.log(`  ${order.id} · LANDED, not reopened: its part of the change needs a new order (\`order add\`)`);
  const may = mayTouchLines(records, id);
  if (may.length) console.log(["not held, yours to read:", ...may].join("\n"));
  if (held.length) console.log(`next: update the steps, entries and pages, then \`go resume ${workstream} --decision ${name}\``);
  else if (!elsewhere.length) console.log(`nothing to hold for ${name}`);
  return 0;
}

/** `go resume <workstream> --decision <id>`: the plan is derived, checked and printed, and the orders held for the decision run again only where the check finds no fault. */
function resumeDecision(records: string, workstream: string, id: string, login: string): number {
  const name = nameOfDecision(records, id), held = heldOrders(records, workstream, id);
  if (!held.length) { console.log(`nothing to resume for ${name}`); return 0; }
  const layout = readLayoutOf(workstream), plan = releasePlan(records, workstream);
  const faults = [...(layout ? layoutFindings(layout) : []), ...resumeFaults(records, workstream, held)];
  if ("waves" in plan) for (const line of planLines(plan.waves)) console.log(line);
  if (faults.length) {
    console.log(`Refused: the plan's check finds ${faults.length} fault${faults.length === 1 ? "" : "s"}, so ${held.map(({ order }) => order.id).join(", ")} stay${held.length === 1 ? "s" : ""} held:`);
    for (const line of faults) console.log(`  ${line}`);
    return 1;
  }
  for (const line of planFindings(records, workstream).warnings) console.log(`warning · ${line}`);
  console.log(`ok · resumed for ${name}`);
  for (const one of resumeFor(records, held, login)) console.log(`  ${one.id} · ${one.status}${one.still.length ? `, still held for ${one.still.map((each) => nameOfDecision(records, each)).join(", ")}` : ""}`);
  return 0;
}

/** `go hold|resume <workstream>` on a DOMAINS workstream: the owner moves every running order to HELD, or every held order back to RUNNING; with `--decision`, only the orders it reaches. */
const moveRecords = (to: "HELD" | "RUNNING") => (args: string[]): number => {
  const words = readWords(args, { reason: VALUE, decision: VALUE });
  const [workstream] = words.paths;
  if (!workstream) throw new UsageFault("needs a workstream, as its dataset id.");
  if (to === "HELD" && !words.value("reason") && !words.given("decision")) throw new UsageFault("needs a `--reason`, or `--decision <id>` to hold only the orders that decision reaches.");
  const { records, login } = writer();
  if (!isRecordWorkstream(records, workstream)) throw new UsageFault(`${workstream} is no DOMAINS workstream; an arc's parts are held with \`go wait\`.`);
  const fault = ownerFault(records, workstream, login, to === "HELD" ? "a hold" : "a resume");
  if (fault) throw new UsageFault(fault);
  if (words.given("decision")) {
    const id = decisionId(words.value("decision") ?? "");
    if (!readRecord<any>(records, "decision", id)) throw new UsageFault("needs `--decision`: the id of a decision of the dataset.");
    return to === "HELD" ? holdDecision(records, workstream, id, login, words.value("reason")) : resumeDecision(records, workstream, id, login);
  }
  // An order held for a decision waits for that decision's own resume, which reads the plan's check first.
  const forDecision = heldOnDecisions(records, workstream);
  const moved = moveOrders(records, workstream, to === "HELD" ? "RUNNING" : "HELD", to, login, words.value("reason"), (order) => !forDecision.has(order.id));
  console.log(moved.length ? `ok · ${moved.join(", ")} ${to === "HELD" ? "held" : "running again"}` : `nothing to ${to === "HELD" ? "hold" : "resume"}`);
  if (to === "RUNNING") for (const [id, names] of forDecision) console.log(`  ${id} stays held for ${names.join(", ")}: \`go resume ${workstream} --decision ${names[0]}\``);
  return 0;
};

function write(args: string[]): number {
  const words = readWords(args, { scope: VALUE, "after-close": FLAG, model: VALUE, limits: VALUE });
  const records = recordsFor(words.paths[0]);
  if (records !== null) return writeRecords(words.paths[0], args);
  const [ref, ...more] = words.paths;
  if (more.length) throw new UsageFault("takes one arc.");
  const { ws, arc: lead } = arcNamed(ref);
  // A WORKSTREAM WRITTEN FROM A LAYOUT waits on every section: one Pending, or citing a newer decision, refuses the go (RULE.DEVEX.WORKSPACE.542).
  const layout = readLayout(ws);
  const waiting = layout ? layoutFindings(layout) : [];
  if (waiting.length) { console.log(`Refused: the go waits on ${waiting.length} section${waiting.length === 1 ? "" : "s"} of the layout: ${waiting.join(" · ")}. Nothing was written.`); return 1; }
  const scope = listOf(words, "scope") ?? [lead];
  const { sheets, arcs, faults } = scopeOf(ws, scope, lead, workspaceOf() ?? process.cwd());
  if (faults.length) { console.log(`Refused: ${faults.join(" · ")}. Nothing was written.`); return 1; }
  const root = workspaceOf() ?? process.cwd();
  // THE FIRST PLAN WAITS FOR A PANEL; deriving an existing plan again never does.
  if (!existsSync(goFileOf(ws, lead))) {
    if (!panelsVisible(root)) console.log(BLIND);
    else if (!panelOnRecord(root, basename(ws), lead, null)) {
      console.log(`Refused: ${lead} has no plan yet, and no panel's verdict is on record for it: ${conveneFix(`${basename(ws)}/${lead}`, null)}. Nothing was written.`);
      return 1;
    }
  }
  renameGo(ws, lead);
  const previous = readGo(ws, lead);
  const measures = landedMeasures(root, basename(ws), arcs, previous);
  // The arcs of the workstream outside the scope, with their sheets and data: what a `dependsOn` line or a DOCS row names there waits as a line.
  const siblings: ScopeSheet[] = [];
  for (const other of arcIdsOf(ws).filter((one) => !scope.includes(one))) {
    const sheet = readSheet(ws, other);
    if (sheet) siblings.push({ arc: other, sheet, data: readArc(ws, other) });
  }
  // THE MAP: where each repository stands, read from its own files; a repository of the scope that cannot be placed refuses the write.
  const map = workspaceMapOf(root);
  const worldOf = (repo: string) => map.repos.find((one) => one.repo === repo);
  const reasonOf = (repo: string): string | null => {
    const at = worldOf(repo);
    if (map.unplaced.includes(repo) || !at) return at?.unread ?? "no spn.devex.repo.json names it";
    return passFindingOf(at.world, at.stack);
  };
  const inScope = new Set(sheets.flatMap((one) => one.sheet.entries.map((entry) => entry.file.slice(0, entry.file.indexOf(":")))));
  const unplacedFaults = [...inScope].filter((repo) => reasonOf(repo) !== null)
    .map((repo) => `${repo} is not placed: ${reasonOf(repo)} (its spn.devex.repo.json mtype / consumption cannot be read): fix ${repo}/spn.devex.repo.json`);
  if (unplacedFaults.length) { console.log(`Refused: ${unplacedFaults.join(" · ")}. Nothing was written.`); return 1; }
  const mapNotes = map.unplaced.filter((repo) => !inScope.has(repo)).map((repo) => `${repo} is not placed: ${worldOf(repo)?.unread ?? "no reason read"}`);
  const { circles, ignored, later, unplaced: _unplaced, notes, ...plan } = deriveGo(sheets.map((one) => ({ ...one, data: arcs.find((data) => data.arc === one.arc) ?? null })), {
    siblings, map,
    passes: (repo: string) => { const at = worldOf(repo); return passTableOf(at?.world ?? null, at?.stack ?? null); },
    rates: ratesOf(measures), measures, previous, fullRunMinutes: fullRunMinutes(root), landedOrder: landedOrder(ws, lead), followUp: words.given("after-close"),
    dirsOf: (repo) => dirsIn(root, ws, repo),
    patchOk: (arc, entry) => patchApplies(ws, arc, entry, root),
  });
  if (circles.length) {
    const held = plan.parts.find((one) => one.id === circles[0][0])?.entries[0] ?? `${lead}/<E>`;
    console.log(`Refused: the waits of the plan close a circle through a release, ${tangledParts(plan.parts).length} parts held in circles; the shortest through each release: ${circles.map((one) => one.join(" -> ")).join(" · ")}: run \`workstream sheet edit ${basename(ws)}/${held.replace("/", " ")} --then …\`. Nothing was written.`);
    return 1;
  }
  // THE DEVELOPER'S LAST REVIEW IS KEPT (RULE.DEVEX.WORKSPACE.777): deriving the plan again never closes a final phase that has opened.
  // A PART A REVIEW ROUND ADDS IS `review` (RULE.DEVEX.WORKSPACE.777): read against the plan as it stood before this derivation.
  plan.parts = markReviewParts(plan.parts, previous);
  save(ws, lead, previous?.final ? { ...plan, final: previous.final } : plan);
  // ONE WORKFLOW FOR THE GO: every part of the plan across the arcs it covers, each after the parts it waits on.
  writeWhole(workflowFileOf(ws, lead), workflowOf(plan, sheets));
  // The lead carries an apply part out itself: it has no brief.
  for (const part of plan.parts) if (part.entries.length && !isApplyPart(part) && part.state !== "landed" && part.state !== "running") writeWhole(briefOf(ws, lead, part), brief(plan, part, ws, root));
  logEvent(ws, lead, "go", null, `written · ${plan.parts.length} parts · scope ${scope.join(",")}`);
  console.log(`ok · ${lead} go written · ${plan.parts.length} parts over ${scope.join(", ")}`);
  console.log(`workflow · notes/${lead}/work/go.workflow.mjs`);
  for (const line of mapNotes) console.log(`note · ${line}`);
  for (const line of ignored) console.log(`note · ${line}`);
  for (const line of later) console.log(`note · ${line}`);
  for (const line of notes) console.log(line.startsWith("note · ") ? line : `note · ${line}`);
  console.log(nextStep(`${basename(ws)}/${lead}`, ws, plan));
  return 0;
}

function propose(args: string[]): number {
  const words = readWords(args, {});
  const [ref, ...more] = words.paths;
  if (more.length) throw new UsageFault("takes one workstream.");
  const ws = workstreamNamed(ref);
  const root = workspaceOf() ?? process.cwd();
  const decided: ScopeSheet[] = [];
  for (const arc of arcIdsOf(ws)) {
    const data = readArc(ws, arc), sheet = readSheet(ws, arc);
    if (data?.status === "DECIDED" && sheet) decided.push({ arc, sheet, data });
  }
  const minutes: Record<string, number | null> = {};
  const run = fullRunMinutes(root);
  for (const one of decided) for (const entry of one.sheet.entries) minutes[entry.file.slice(0, entry.file.indexOf(":"))] = run;
  // Scopes are ordered by the workspace map's order, which stands in each sheet's release chain here.
  const order = workspaceMapOf(root).order;
  const scopes = proposeScopes({ arcs: order.length ? decided.map((one) => ({ ...one, sheet: { ...one.sheet, releaseChain: order } })) : decided, minutes });
  if (!scopes.length) { console.log(`${basename(ws)} holds no decided arc with a sheet.`); return 0; }
  scopes.forEach((one, at) => {
    console.log(`scope ${at + 1} · ${one.arcs.join(", ")} · ${one.repos.join(", ")}`);
    console.log(`          one whole run and one release for each of the ${one.repos.length}, in place of ${one.arcs.length} · about ${one.savedMinutes} min saved`);
    if (one.waitsOn !== null) console.log(`scope ${at + 1} · ${one.arcs.join(", ")} · waits on scope ${one.waitsOn}'s releases`);
  });
  return 0;
}

/** What a part's worktree holds of it: `state` and the count of the part's distinct files (repository prefix stripped) that appear among the worktree's uncommitted files. */
export type Written = { state: "written" | "partly written" | "not written"; done: number; total: number };

/** Whether a part is read against the worktree: it holds entries and is neither landed nor dropped. */
const isWritable = (part: GoPart): boolean => part.entries.length > 0 && part.state !== "landed" && part.state !== "dropped";

/** A part's state read from the worktree: how many of its files `changed` (the repository's uncommitted files) holds. */
export function writtenOf(ws: string, part: GoPart, changed: readonly string[]): Written {
  const files = new Set(entriesHeld(part, ws).files.map((file) => file.slice(file.indexOf(":") + 1)));
  const total = files.size;
  const done = [...files].filter((file) => changed.includes(file)).length;
  return { state: done === total && total > 0 ? "written" : done === 0 ? "not written" : "partly written", done, total };
}

/** A part's worktree read, or null where the part holds no entries or has landed or dropped, and `"none"` where its repository has no worktree for this workstream. */
function worktreeOf(ws: string, part: GoPart, root: string): Written | "none" | null {
  if (!isWritable(part)) return null;
  if (!existsSync(join(root, ".worktrees", basename(ws), part.repo))) return "none";
  return writtenOf(ws, part, uncommitted(ws, part.repo));
}

function partLine(part: GoPart, waiting: boolean, worktree: Written | "none" | null = null): string {
  const state = part.state === "ready" && waiting ? "waiting" : part.state;
  const time = workOf(part, false);
  const written = worktree === null ? [] : worktree === "none" ? ["no worktree"] : [worktree.state, `${worktree.done}/${worktree.total} files changed`];
  const tail = [part.entries.length ? part.entries.join(" ") : "", part.tests.length ? `tests ${part.tests.join(" ")}` : "", part.waitsOn.length ? `waits on ${part.waitsOn.join(", ")}` : "",
    part.state === "waiting" && part.waitingOn ? `waiting on ${part.waitingOn}` : ""].filter(Boolean);
  return [[part.id, part.work, state, ...written, time].join("  "), ...tail].join(" · ");
}

function show(args: string[]): number {
  const words = readWords(args, { part: VALUE, json: FLAG });
  const [ref, ...more] = words.paths;
  if (more.length) throw new UsageFault("takes one arc.");
  const { ws, arc } = arcNamed(ref);
  const plan = planOf(ws, arc);
  const id = words.value("part");
  const parts = id === null ? plan.parts : plan.parts.filter((one) => one.id === id);
  if (id !== null && !parts.length) throw new UsageFault(`finds no part ${id} in ${arc}'s plan.`);
  const root = workspaceOf() ?? process.cwd();
  if (words.given("json")) {
    const read = parts.map((one) => { const at = worktreeOf(ws, one, root); return at === null ? one : { ...one, worktree: at === "none" ? null : { state: at.state, done: at.done, total: at.total } }; });
    console.log(JSON.stringify({ ...plan, parts: read }, null, 2));
    return 0;
  }
  const ready = new Set(readyParts(plan).map((one) => one.id));
  console.log([arc, `scope ${plan.scope.join(",")}`, `${plan.parts.length} parts`, `written ${plan.writtenAt}`, `phase: ${PHASE_WORDS[phaseOfGo(plan)]}`].join(" · "));
  for (const part of parts) console.log(partLine(part, !ready.has(part.id), worktreeOf(ws, part, root)));
  console.log(nextStep(`${basename(ws)}/${arc}`, ws, plan));
  return 0;
}

export function checkGo(args: string[]): number {
  const words = readWords(args);
  const [ref, ...more] = words.paths;
  if (more.length) throw new UsageFault("takes one arc.");
  const { ws, arc } = arcNamed(ref);
  const plan = planOf(ws, arc);
  const scope = planScope(ws, plan);
  const findings = unheldEntries(plan, scope).map((ref) => `${ref} is held by no part`);
  for (const name of unlandedItems(ws, arc)) findings.push(`${name} is decided and names no line of the docs that took it (RULE.DEVEX.WORKSPACE.676)`);
  let marked = false;
  const parts = plan.parts.map((part) => {
    const moved = staleEntries(part, plan, scope);
    if (!moved.length) return part;
    findings.push(`part ${part.id}${part.state === "ready" ? " is held" : ` (${part.state})`}: entries ${moved.join(" and ")} changed after the plan was written`);
    if (part.state !== "ready") return part;
    marked = true;
    return { ...part, state: "held" as const };
  });
  const next: GoPlan = { ...plan, parts };
  if (marked) { save(ws, arc, next); logEvent(ws, arc, "go", null, "check · held the parts whose entries changed"); }
  if (!findings.length) console.log(`${arc} go whole`);
  else { for (const line of findings) console.log(line); console.log(`${findings.length} finding${findings.length === 1 ? "" : "s"} · exit 1`); }
  // AN OPEN ORDER TAKES THE NEW STEPS (RULE.DEVEX.WORKSPACE.779): each one behind the installed spn-devex is a note, never a finding that holds the go.
  const installed = installedVersion();
  for (const line of behindLines(behindOrders(plan.scope.map((one) => join(notesDirOf(ws, one), "orders")), installed, loadRunbooks()), installed)) console.log(line);
  console.log(nextStep(`${basename(ws)}/${arc}`, ws, next));
  return findings.length ? 1 : 0;
}

/** The files a repository's worktree for this workstream (else its checkout) holds uncommitted, or none where it is no git tree. */
function uncommitted(ws: string, repo: string): string[] {
  const root = workspaceOf() ?? process.cwd();
  const dir = [join(root, ".worktrees", basename(ws), repo), join(root, repo)].find((one) => existsSync(one));
  if (!dir) return [];
  try {
    return execFileSync("git", ["status", "--porcelain", "--untracked-files=all"], { cwd: dir, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] })
      .split("\n").filter(Boolean).map((line) => line.slice(3));
  } catch { return []; }
}

/**
 * Starts an apply part: its patches are checked, then applied in plan order with `git apply --3way` in the repository's worktree, and
 * committed with the lead's edits for the part's light entries as one commit, and the part lands on that commit. It has no brief and no report.
 */
function startApply(ws: string, arc: string, plan: GoPlan, part: GoPart, refuse: (why: string) => number): number {
  const root = workspaceOf() ?? process.cwd();
  const dir = repoDirOf(root, ws, part.repo);
  if (!dir) return refuse(`${part.id} finds no worktree of ${part.repo} for ${basename(ws)}`);
  const entries = part.entries.map((ref) => {
    const [from, id] = ref.split("/");
    return { ref, from, entry: readSheet(ws, from)?.entries.find((one) => one.id === id) };
  });
  const missing = entries.filter((one) => !one.entry).map((one) => one.ref);
  if (missing.length) return refuse(`${part.id} holds ${missing.join(", ")}, which no sheet holds`);
  // AN ENTRY ITS COMMITS ALREADY CARRY applies nothing: its patch, if it kept one, is history, and the full run proves it (041 Q72).
  const patched = entries.filter((one) => one.entry!.patch && !one.entry!.landed?.commits?.length);
  for (const one of patched) {
    if (patchStale(dir, one.entry!)) {
      const path = one.entry!.file.slice(one.entry!.file.indexOf(":") + 1);
      return refuse(`${one.ref}'s patch is stale: ${path} moved since ${one.entry!.patch!.base}; run \`workstream sheet patch ${basename(ws)}/${one.from} ${one.entry!.id}\` against the new head`);
    }
    try { gitIn(dir, ["apply", "--3way", "--check", patchFileOf(ws, one.from, one.entry!)]); }
    catch (thrown) { return refuse(`${one.ref}'s patch does not apply in ${part.repo}: ${String((thrown as Error).message).split("\n").find((line) => line.trim()) ?? "git apply failed"}`); }
  }
  let commit: string;
  try {
    for (const one of patched) gitIn(dir, ["apply", "--3way", patchFileOf(ws, one.from, one.entry!)]);
    // `git apply --3way` already staged a deleted path: only the paths still in the tree are added.
    const rels = entries.map((one) => one.entry!.file.slice(one.entry!.file.indexOf(":") + 1)).filter((rel) => existsSync(join(dir, rel)));
    if (rels.length) gitIn(dir, ["add", "--", ...rels]);
    gitIn(dir, ["commit", "-m", `${part.id}: ${patched.length} patch${patched.length === 1 ? "" : "es"} and ${entries.length - patched.length} light edit${entries.length - patched.length === 1 ? "" : "s"} (${basename(ws)}/${arc} ${entries.map((one) => one.ref).join(", ")})`]);
    commit = gitIn(dir, ["rev-parse", "HEAD"]).trim();
  } catch (thrown) { return refuse(`${part.id} could not be committed in ${part.repo}: ${String((thrown as Error).message).split("\n").find((line) => line.trim()) ?? "git failed"}`); }
  save(ws, arc, { ...plan, parts: plan.parts.map((one) => (one.id === part.id ? { ...one, state: "landed" as const } : one)) });
  logEvent(ws, arc, "go", null, `${part.id} applied · commit ${commit}`);
  logEvent(ws, arc, "go", null, `${part.id} landed`);
  console.log(`ok · ${arc} ${part.id} landed · ${patched.length} patch${patched.length === 1 ? "" : "es"} applied and committed as ${commit.slice(0, 10)}`);
  console.log(nextStep(`${basename(ws)}/${arc}`, ws, { ...plan, parts: plan.parts.map((one) => (one.id === part.id ? { ...one, state: "landed" as const } : one)) }));
  return 0;
}

function start(args: string[]): number {
  const words = readWords(args);
  if (recordsFor(words.paths[0]) !== null) return startRecords(words.paths[0]);
  const [ref, id, ...more] = words.paths;
  if (!id || more.length) throw new UsageFault("takes an arc and one part: `go start <workstream>/<arc> <part>`.");
  const { ws, arc } = arcNamed(ref);
  const plan = planOf(ws, arc);
  const part = plan.parts.find((one) => one.id === id);
  if (!part) throw new UsageFault(`finds no part ${id} in ${arc}'s plan.`);
  const refuse = (why: string): number => { console.log(`Refused: ${why}. Nothing was changed.`); return 1; };
  if (part.work !== "TEST" && part.work !== "RELEASE" && !isApplyPart(part)) return refuse(`${id} is a ${part.work} part: only a baseline, a full run, a release or an apply part starts here, and a helper's part is launched from its brief`);
  if (part.state !== "ready") return refuse(`${id} is ${part.state}, not ready`);
  // A wait on a dropped part is settled, as a landed one is: the developer dropped it, so nothing will ever land it.
  const open = part.waitsOn.filter((wait) => !GO_PART_SETTLED.has(plan.parts.find((one) => one.id === wait)?.state ?? ""));
  if (open.length) return refuse(`${id} waits on ${open.join(", ")}, which has not landed`);
  // THE FINAL PHASE OPENS ON THE DEVELOPER'S LAST REVIEW (RULE.DEVEX.WORKSPACE.777): until then a full run, a registry release or the switch-back waits.
  const phaseHeld = finalHeld(`${basename(ws)}/${arc}`, plan, part);
  if (phaseHeld) { console.log(phaseHeld); return 1; }
  // A full run, and the proof run after the releases, are taken on a tree that is not about to change, so the repository holds no uncommitted file.
  if (part.work === "RELEASE") {
    const held = releaseGate(ws, arc, plan, part, workspaceOf() ?? process.cwd());
    if (held) return refuse(held);
  }
  if (isApplyPart(part)) return startApply(ws, arc, plan, part, refuse);
  const changed = isFullRun(part) ? uncommitted(ws, part.repo) : [];
  if (changed.length) return refuse(`${id} is a ${isProofRun(part) ? "proof" : "full"} run, and ${part.repo} holds uncommitted changes: ${changed.join(", ")}; commit them, then start it`);
  const next: GoPlan = { ...plan, parts: plan.parts.map((one) => (one.id === id ? { ...one, state: "running" as const } : one)) };
  save(ws, arc, next);
  logEvent(ws, arc, "go", null, `${id} started`);
  console.log(`ok · ${arc} ${id} running`);
  if (part.work === "RELEASE") console.log(`Next: release ${part.repo}, then \`workstream report write\` on it.`);
  else if (isProofRun(part))
    console.log(`Next: run the whole tiers of ${part.repo} on what was released, then \`workstream row state ${basename(ws)}/${arc} <row> landed --run <name>\` for the arc's PROOF row, then \`workstream report write\` on it.`);
  else console.log(nextStep(`${basename(ws)}/${arc}`, ws, next).replace(/^Next: /, `Next: run the whole suite of ${part.repo}, then `));
  return 0;
}

/**
 * The refusal of a final part while the go has not reached its final phase, naming the phase and the command that opens it, or null
 * (RULE.DEVEX.WORKSPACE.777). A plan written before phases reads each part's phase from its id.
 */
export function finalHeld(go: string, plan: GoPlan, part: GoPart): string | null {
  if (phaseOfPart(part) !== "final" || plan.final) return null;
  return `Refused: ${part.id} is a part of the final phase, and ${go} is in ${PHASE_WORDS[phaseOfGo(plan)]}.\n` +
    `The final phase opens on the developer's last review: \`workstream go finish ${go} --words "…"\` (RULE.DEVEX.WORKSPACE.777). Nothing was changed.`;
}

/** `go finish <workstream>/<arc> --words "…"`: the developer's last review, recorded with their words, opens the final phase. */
function finish(args: string[]): number {
  const words = readWords(args, { words: VALUE });
  const [ref, ...more] = words.paths;
  const said = words.value("words");
  if (!ref || more.length || !said?.trim()) throw new UsageFault("takes an arc and the developer's words: `go finish <workstream>/<arc> --words \"…\"`.");
  const { ws, arc } = arcNamed(ref);
  const plan = planOf(ws, arc);
  if (plan.final) { console.log(`Refused: ${arc}'s final phase opened at ${plan.final.at}, on "${plan.final.words}". Nothing was changed.`); return 1; }
  const next: GoPlan = { ...plan, final: { at: new Date().toISOString(), words: said.trim() } };
  save(ws, arc, next);
  logEvent(ws, arc, "go", null, `final phase opened · ${said.trim()}`);
  const first = next.parts.find((one) => phaseOfPart(one) === "final" && one.state === "ready");
  console.log(`ok · ${arc} is in the final phase: the affected full runs, the registry releases, the switch-back, the landings, then the close`);
  console.log(first ? `Next: \`workstream go start ${basename(ws)}/${arc} ${first.id}\`.` : nextStep(`${basename(ws)}/${arc}`, ws, next));
  return 0;
}

function wait(args: string[]): number {
  const words = readWords(args, { on: VALUE, clear: FLAG });
  const [ref, id, ...more] = words.paths;
  const reason = words.value("on");
  const clear = words.given("clear");
  if (!id || more.length || (clear ? !!reason : !reason)) throw new UsageFault("takes an arc, one part and what it waits on, or `--clear`: `go wait <workstream>/<arc> <part> --on \"…\"` or `go wait <workstream>/<arc> <part> --clear`.");
  const { ws, arc } = arcNamed(ref);
  const plan = planOf(ws, arc);
  if (clear) {
    let cleared: GoPlan;
    try { cleared = clearWaiting(plan, id); } catch (thrown) { console.log(`Refused: ${(thrown as Error).message}. Nothing was changed.`); return 1; }
    save(ws, arc, cleared);
    const now = cleared.parts.find((one) => one.id === id)!;
    logEvent(ws, arc, "go", null, `${id} wait cleared, ${now.state === "ready" ? "ready" : `waiting on ${now.waitingOn}`}`);
    console.log(`ok · ${arc} ${id} ${now.state === "ready" ? "ready" : `waiting on ${now.waitingOn}`}`);
    console.log(nextStep(`${basename(ws)}/${arc}`, ws, cleared));
    return 0;
  }
  let next: GoPlan;
  try { next = markWaiting(plan, id, reason); } catch (thrown) { console.log(`Refused: ${(thrown as Error).message}. Nothing was changed.`); return 1; }
  save(ws, arc, next);
  logEvent(ws, arc, "go", null, `${id} waiting on ${reason.trim()}`);
  console.log(`ok · ${arc} ${id} waiting on ${reason.trim()}`);
  console.log(nextStep(`${basename(ws)}/${arc}`, ws, next));
  return 0;
}

function drop(args: string[]): number {
  const words = readWords(args, { words: VALUE });
  const [ref, id, ...more] = words.paths;
  const said = words.value("words");
  if (!id || more.length || !said?.trim()) throw new UsageFault("takes an arc, one part and the developer's words: `go drop <workstream>/<arc> <part> --words \"…\"`.");
  const { ws, arc } = arcNamed(ref);
  const plan = planOf(ws, arc);
  let next: GoPlan;
  try { next = markDropped(plan, id, said); } catch (thrown) { console.log(`Refused: ${(thrown as Error).message}. Nothing was changed.`); return 1; }
  save(ws, arc, next);
  logEvent(ws, arc, "go", null, `${id} dropped · ${said.trim()}`);
  const waiters = next.parts.filter((one) => one.waitsOn.includes(id) && !GO_PART_SETTLED.has(one.state)).map((one) => one.id);
  console.log(`ok · ${arc} ${id} dropped${waiters.length ? ` · ${waiters.join(", ")} still wait${waiters.length === 1 ? "s" : ""} on it` : ""}`);
  console.log(nextStep(`${basename(ws)}/${arc}`, ws, next));
  return 0;
}

/** `go plan <workstream>` on a DOMAINS workstream: the release plan from its orders, in dependency order, printed; nothing is written (the dry plan). */
function planRecords(args: string[]): number {
  const [workstream] = readWords(args).paths;
  if (!workstream) throw new UsageFault("needs a workstream, as its dataset id.");
  const { records } = writer();
  const layout = readLayoutOf(workstream);
  const waits = layout ? layoutFindings(layout) : [];
  if (waits.length) { console.log(`Refused: the go waits on ${waits.length} section${waits.length === 1 ? "" : "s"}.`); for (const line of waits) console.log(`  ${line}`); return 1; }
  const open = all<any>(records, "release").filter((one) => one.workstreamId === workstream && one.status !== "SHIPPED" && one.isActive);
  const plan = releasePlan(records, workstream);
  if ("fault" in plan) { console.log(`Refused: ${plan.fault}`); return 1; }
  if (!plan.waves.length) { console.log("nothing to plan: no order is waiting"); return 0; }
  if (open.length) console.log(`note · ${open[0].id} is ${open[0].status}: one release is open at a time (a release of fixes alone may ship beside it)`);
  for (const line of planLines(plan.waves)) console.log(line);
  for (const line of findingLines(planFindings(records, workstream))) console.log(line);
  return 0;
}

export const actions: Record<string, Action> = {
  hold: { describe: "on a DOMAINS workstream (the owner): hold every running order mid-run, with the reason; with --decision, hold only the orders that decision reaches, running or not started, and the others go on (`decision reach` lists them)", usage: "<workstream> --reason <why> | --decision <decision-id> [--reason <why>]", run: moveRecords("HELD") },
  resume: { describe: "on a DOMAINS workstream (the owner): run the held orders again, but for those held for a decision; with --decision, print the plan, check it, and run the orders held for that decision, refused while the check finds a fault or an open step carries a replaced decision", usage: "<workstream> [--decision <decision-id>]", run: moveRecords("RUNNING") },
  plan: { describe: "on a DOMAINS workstream: print the release plan from its orders in dependency order (Product, Apps, Infra, Surface, Analytics), writing nothing", usage: "<workstream>", run: planRecords },
  write: { describe: "after the go (a DOMAINS workstream: `<workstream> [--model --limits]` writes each waiting order its brief): derive the plan from the scope's sheets and the telemetry, and write every part's brief; run again it keeps landed and running parts; an arc is N<nnn>, ideate or follow-ups, and --scope takes a mixed list; --after-close makes the lead carry an after-close batch itself, as one part", usage: "<workstream>/<arc> --scope <arc>,… [--after-close]", run: write },
  propose: { describe: "before the go: print each proposed scope, the decided arcs that share a repository grouped in chain order, with the full runs and releases the grouping saves", usage: "<workstream>", run: propose },
  show: { describe: "print the parts: their files, their tests, their measured time and what each waits on", usage: "<workstream>/<arc> [--part <id>] [--json]", run: show },
  check: { describe: "read the plan against the sheets: an entry no part holds, or a part whose entries changed since the plan was written, which it marks held; exits 1 on any", usage: "<workstream>/<arc>", run: checkGo },
  start: { describe: "on a DOMAINS workstream: `<workstream>` starts the orders of the plan and prints the first wave to claim, refused on a fault of the plan (the release is approved after, on each change's proof); otherwise mark a baseline, a full run or a release as running; only a baseline or a full run lets the test-run check open the whole suite", usage: "<workstream>/<arc> <part>", run: start },
  finish: { describe: "record the developer's last review with their words as they typed them: the go enters its final phase, and its full runs, registry releases, switch-back and landings may start (RULE.DEVEX.WORKSPACE.777)", usage: "<workstream>/<arc> --words \"…\"", run: finish },
  drop: { describe: "mark a part that has not landed and is not running `dropped`, with the developer's words as they typed them: a run, a release or a proof they decided will not happen; the close reads it as accounted for, and a part that waits on it is dropped by its own command", usage: "<workstream>/<arc> <part> --words \"…\"", run: drop },
  wait: { describe: "mark a part waiting on something outside the plan (a release, a sign-in, another window's hold), with the reason in plain words; `--clear` takes the wait off, and the part reads ready when what it waits on in the plan has landed", usage: "<workstream>/<arc> <part> (--on \"…\" | --clear)", run: wait },
};
