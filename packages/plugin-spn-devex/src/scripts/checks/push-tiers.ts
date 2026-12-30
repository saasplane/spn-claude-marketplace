#!/usr/bin/env node
// RESTATES: spn-foundation RULE.DEVEX.WORKSPACE.281 and RULE.DEVEX.UTILS.542 — a check refuses an agent's push when an owed test file at the pushed tree has no verdict.
//
// Refuses a `git push` that carries changes to a node whose owed test files have no verdict at HEAD, or that carries a
// changed file of a TypeScript node the repository's own pinned Prettier would reformat. WHAT HAS A VERDICT IS
// `spnutils repo prove`'S ANSWER, never this check's own: it runs `repo prove --plan` against the base, and the push
// passes only when the plan has no file to run. A repository whose world has no `repo prove` yet (an estate node, or an
// installed spnutils without the command) keeps the older question: a whole, green run stamped by spnutils on the tree at
// HEAD, and the refusal says so.
//
// ONE QUESTION FOR A REPOSITORY WITH `repo prove`: is a node and tier proven, which is true when every owed file has a verdict for its exact
// key. A run narrowed by files or names is therefore no ground for a refusal and no proof either (RULE.SUPPORT.APPS.228); the plan's answer
// decides, and a verdict reused for the very key of the pushed tree counts as a whole green run (`reused` in the plan's row). Only the
// stamp question of the older world still reads a stamp's `narrowed` flag, because a stamp is all it has. What a push carries is the nodes of `origin/<base>..HEAD`, where `<base>` is `develop`
// unless the branch's git config records another (`branch.<name>.spnBase`). It reads files and runs git and `spnutils` only.

import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { basename, dirname, join, relative, resolve, sep } from "node:path";
import { emit, read, readPayload, runAlone, workspaceRoot, type Payload, type Verdict } from "../lib/payload.ts";
import { arcIdsOf, readArc, readSheet, workstreamsOf } from "../lib/workstream.ts";
import { DONE_STATES } from "../lib/workstream-schema.ts";
import { readGo } from "../lib/go-plan.ts";
import { segments } from "../lib/command-reader.ts";

/** The tiers a push asks for: the ones that need nothing running. */
type Tier = "unit" | "component" | "integration" | "contract";

/**
 * What an apps kind owes that needs nothing running, from the testing group's Kind · Owes table. A
 * contract or journey tier needs a service or a stack and stays with the dry run, so a kind that owes
 * only those (`APP_SERVER`, `CLIENT_API`) owes none here. `TOOLCHAIN` owes unit like the support kinds.
 */
export const APPS_OWES: Record<string, Tier[]> = {
  SUPPORT_UNIVERSAL: ["unit"],
  CONTRACT: ["unit"],
  SUPPORT_SERVER: ["unit"],
  SUPPORT_WEB: ["unit", "component"],
  MODULE_SERVER: ["unit"],
  MODULE_WEB: ["unit"],
  APP_SERVER: [],
  APP_WEB: ["component"],
  APP_UTILITY: ["unit", "integration"],
  CLIENT_API: [],
  TOOLCHAIN: ["unit"],
};

/** What an infra node owes by its type, from the blueprints chapter's Which tiers each kind of node owes. Every one needs nothing running. */
export const INFRA_OWES: Record<string, Tier[]> = {
  SUPPORT: ["unit", "contract", "integration"],
  ORGANIZATION: ["contract", "integration"],
  PLATFORM: ["contract", "integration"],
  MODULE: ["contract", "integration"],
};

const TIERS = ["unit", "component", "integration", "contract", "journey"];
const MANIFESTS = ["spn.apps.kind.json", "spn.infra.package.json"];

/** Whether a command could be a `git push`: a regular expression over the text, so every other call pays that and stops. */
export function applies(_path: string, command: string): boolean {
  return /\bgit\b[^|;&\n]*\bpush\b/.test(command);
}

/** One `git push` as the command typed it: the folder it runs in, which a `cd` or `git -C` moves. */
export type PushCall = { dir: string };

/** Options of `git` itself, before the subcommand, that take the next word. */
const GIT_VALUED = new Set(["-C", "-c", "--git-dir", "--work-tree", "--namespace"]);

/** Every `git push` a command runs, each with the folder it runs in. A `--dry-run` pushes nothing and is left out. */
export function readPushes(command: string, cwd: string): PushCall[] {
  const out: PushCall[] = [];
  let dir = cwd;
  for (const words of segments(command)) {
    let at = 0;
    while (at < words.length && /^[A-Za-z_][A-Za-z0-9_]*=/.test(words[at])) at += 1;
    if (words[at] === "cd" && words[at + 1]) { dir = resolve(dir, words[at + 1]); continue; }
    if (words[at] !== "git") continue;
    at += 1;
    let where = dir;
    while (at < words.length && words[at].startsWith("-")) {
      if (words[at] === "-C" && words[at + 1]) where = resolve(where, words[at + 1]);
      at += GIT_VALUED.has(words[at]) ? 2 : 1;
    }
    if (words[at] !== "push") continue;
    if (words.slice(at + 1).some((word) => word === "--dry-run" || word === "-n")) continue;
    out.push({ dir: where });
  }
  return out;
}

/** Runs git in a folder and returns its output; a failure throws, and the check then allows. */
function git(dir: string, args: string[], input?: string): string {
  return execFileSync("git", ["-C", dir, ...args], { encoding: "utf8", input, maxBuffer: 256 * 1024 * 1024, stdio: ["pipe", "pipe", "ignore"] });
}

/** What one push carries: the paths it changes, and a way to ask the blob ids of any folder at HEAD. */
export type Carried = { top: string; changed: string[]; written: string[]; blobsUnder: (folder: string) => Map<string, string> };

/** The branch a push is measured against: `develop`, unless the branch's git config records another in `spnBase`. */
function pushBase(top: string): string {
  let base = "";
  try {
    const branch = git(top, ["branch", "--show-current"]).trim();
    if (branch) base = git(top, ["config", "--get", `branch.${branch}.spnBase`]).trim();
  } catch { /* no branch, or no key: develop */ }
  return `origin/${base || "develop"}`;
}

/**
 * What one push carries: the paths its commits change since the base, and the blob ids of the committed tree
 * at HEAD. Nothing staged and nothing in the working tree counts, because a push carries commits only.
 */
export function carriedBy(call: PushCall): Carried | null {
  const top = git(call.dir, ["rev-parse", "--show-toplevel"]).trim();
  if (!top) return null;
  const nul = (text: string): string[] => text.split("\0").filter(Boolean);
  // Three dots: the changes since the merge base, which after the rebase is the base itself.
  const changed = nul(git(top, ["diff", "--name-only", "--no-renames", "-z", `${pushBase(top)}...HEAD`]));
  // Added or modified only: a deleted file has nothing to format.
  const written = nul(git(top, ["diff", "--name-only", "--no-renames", "--diff-filter=AM", "-z", `${pushBase(top)}...HEAD`]));
  return {
    top, changed, written,
    blobsUnder: (folder) => {
      const tree = new Map<string, string>();
      for (const entry of nul(git(top, ["ls-tree", "-r", "-z", "HEAD", "--", folder]))) {
        const tab = entry.indexOf("\t");
        tree.set(entry.slice(tab + 1), entry.slice(0, tab).split(" ")[2]);
      }
      return filterUnder(tree, folder);
    },
  };
}

/** The entries of a map whose path is under a folder of the repository's top (`.` is all of them). */
function filterUnder(entries: Map<string, string>, folder: string): Map<string, string> {
  if (folder === ".") return entries;
  const out = new Map<string, string>();
  for (const [path, id] of entries) if (path.startsWith(`${folder}/`)) out.set(path, id);
  return out;
}

/**
 * The hash that names a node's content: sha256 over `<path relative to the node>\t<blob id>\n` for each
 * file, sorted by path. The run stamp a run leaves records the same hash of the node it ran on.
 */
export function contentHash(entries: Map<string, string>, folder: string): string {
  const prefix = folder === "." ? "" : `${folder}/`;
  const lines = [...entries].map(([path, id]) => [path.slice(prefix.length), id] as const)
    .sort((left, right) => (left[0] < right[0] ? -1 : left[0] > right[0] ? 1 : 0))
    .map(([path, id]) => `${path}\t${id}\n`);
  return createHash("sha256").update(lines.join("")).digest("hex");
}

/** The manifest that makes a folder a node, or null. An apps node is a project, so its `spn.apps.kind.json` stands beside a `package.json`. */
export function manifestOf(folder: string): string | null {
  for (const manifest of MANIFESTS) {
    const project = manifest !== "spn.apps.kind.json" || existsSync(join(folder, "package.json"));
    if (project && existsSync(join(folder, manifest))) return manifest;
  }
  return null;
}

/** The kind of the node a folder is, read as `owedTiers` reads it, so the workspace map and the push check read a node's kind one way; null where no manifest holds one. */
export function nodeKindOf(folder: string): { manifest: string; kind: string } | null {
  const manifest = manifestOf(folder);
  if (!manifest) return null;
  try {
    if (manifest === "spn.apps.kind.json") {
      const kind = JSON.parse(read(join(folder, manifest))).kind;
      return typeof kind === "string" ? { manifest, kind } : null;
    }
    const estate = JSON.parse(read(join(folder, "src", "spn.infra.estate.json")));
    const kind = estate.type ?? estate.config?.mtype;
    return typeof kind === "string" ? { manifest, kind } : null;
  } catch { return null; }
}

/**
 * The node of a path: the nearest folder at or above it, up to the repository's top, that holds a manifest. An
 * app-owned module has the manifest alone, its cases run with its app, and its files count toward the app's run. A
 * manifest inside another node's `tests/` folder is a fixture that node's cases read, never a node, so its files
 * count toward the node whose tests hold it.
 */
export function nodeOf(top: string, path: string): { folder: string; manifest: string } | null {
  const found: { folder: string; manifest: string }[] = [];
  let folder = dirname(join(top, path));
  for (;;) {
    const manifest = manifestOf(folder);
    if (manifest) found.push({ folder, manifest });
    if (folder === top || !folder.startsWith(top + sep)) break;
    folder = dirname(folder);
  }
  const node = found.find((one) => !found.some((outer) => outer !== one && one.folder.startsWith(join(outer.folder, "tests") + sep)));
  return node ? { folder: relative(top, node.folder) || ".", manifest: node.manifest } : null;
}

/** The tiers a node owes that a push asks for, or none for a kind this check does not know. */
export function owedTiers(top: string, folder: string, manifest: string): Tier[] {
  const node = join(top, folder);
  try {
    if (manifest === "spn.apps.kind.json") return APPS_OWES[JSON.parse(read(join(node, manifest))).kind] ?? [];
    const estate = JSON.parse(read(join(node, "src", "spn.infra.estate.json")));
    return INFRA_OWES[estate.type ?? estate.config?.mtype] ?? [];
  } catch { return []; }
}

/** The tiers one changed path touches: a case file its own tier, a document none, anything else every tier owed. */
export function tiersTouched(relativePath: string, owed: Tier[]): Tier[] {
  if (relativePath.endsWith(".md") || relativePath.startsWith("docs/") || relativePath.startsWith("tests/.output/")) return [];
  const caseFile = /^tests\/([a-z]+)\//.exec(relativePath);
  if (caseFile && TIERS.includes(caseFile[1])) return owed.filter((tier) => tier === caseFile[1]);
  return owed;
}

/**
 * Whether a node's committed tree holds a case file of a tier: any file under `tests/<tier>/` whose name does not
 * start with a dot, so a folder kept by `.gitkeep` alone holds none. A helper or a fixture there counts as a case
 * file, which keeps the empty-run allowance to a folder with nothing in it.
 */
export function carriesCase(blobs: Map<string, string>, folder: string, tier: Tier): boolean {
  const prefix = `${folder === "." ? "" : `${folder}/`}tests/${tier}/`;
  return [...blobs.keys()].some((path) => path.startsWith(prefix) && !basename(path).startsWith("."));
}

/**
 * Whether a tier of a node has a run that proves exactly this content, or why its newest run does not. A node that
 * carries no case of the tier still needs a whole run stamped on this content, and that run, which ran no case,
 * passes with a warning: proof not yet written is a warning and never an error (RULE.SUPPORT.APPS.114).
 */
export function proofOf(top: string, folder: string, tier: Tier, content: string, hasCase = true): { ok: true; warning?: string } | { ok: false; reason: string } {
  const runs = join(top, folder, "tests", ".output", tier, "runs");
  let files: string[];
  try { files = readdirSync(runs).filter((name) => name.endsWith(".json") && !/\.(stamp|runner)\.json$/.test(name)); }
  catch { files = []; }
  if (!files.length) return { ok: false, reason: "no run file" };
  const newestFirst = files.map((name) => ({ name, at: statSync(join(runs, name)).mtimeMs })).sort((left, right) => right.at - left.at);
  let newestReason = "";
  for (const { name } of newestFirst) {
    const reason = refusalOf(join(runs, name), tier, content, hasCase);
    if (reason === null) return { ok: true };
    if (reason === NO_CASE_YET) return { ok: true, warning: `owes the ${tier} tier and carries no case of it yet, so nothing proves it` };
    newestReason ||= `\`${name}\`: ${reason}`;
  }
  return { ok: false, reason: newestReason };
}

/** What `refusalOf` returns for a whole run on this content that ran no case where the node holds none: no refusal, a warning. */
const NO_CASE_YET = "no case yet";

/** Why one run file is no proof, `NO_CASE_YET` where it proves only that the node has no case, or null where it is. */
function refusalOf(runFile: string, tier: Tier, content: string, hasCase: boolean): string | null {
  let run: { results?: Array<{ status?: string }> };
  try { run = JSON.parse(read(runFile)); } catch { return "the run file cannot be read"; }
  let stamp: { content?: string; isNarrowed?: boolean; narrowed?: boolean; tier?: string };
  try { stamp = JSON.parse(read(runFile.replace(/\.json$/, ".stamp.json"))); } catch { return "no stamp file beside it, so no proof"; }
  if (stamp.tier && stamp.tier.toLowerCase() !== tier) return `its stamp is for the ${stamp.tier} tier`;
  // SUPPORT 12 SPELLS THE FLAG `isNarrowed`; a stamp written by an earlier spnutils still says `narrowed`, so either is read.
  if ((stamp.isNarrowed ?? stamp.narrowed) !== false) return "the run was narrowed by files, names or a phase";
  if (stamp.content !== content) return "it ran on other content than the tree this push carries";
  if (!Array.isArray(run.results) || run.results.length === 0) return hasCase ? "it ran no case, so it proved nothing" : NO_CASE_YET;
  // A skipped case reports PENDING: an opt-in live case, which the offline tier does not owe (02-scm.md § Push).
  if (run.results.some((result) => result?.status !== "SUCCESS" && result?.status !== "PENDING")) return "its results are not all green";
  if (!run.results.some((result) => result?.status === "SUCCESS")) return "every case it ran was skipped, so it proved nothing";
  return null;
}

/** The stack the repository's `spn.devex.repo.json` claims, or null. */
export function stackOf(top: string): string | null {
  try { return JSON.parse(read(join(top, "spn.devex.repo.json"))).config?.stack ?? null; } catch { return null; }
}

/** How many paths one Prettier call takes, so a large push stays under the argument limit. */
const FORMAT_CHUNK = 200;

/** What the format check found for one push: the files Prettier would change, or why it could not ask. */
export type FormatFinding = { files: string[] } | { missing: true } | null;

/**
 * The files of one push that the repository's own Prettier refuses. A push of a TypeScript repository
 * (`config.stack` of `spn.devex.repo.json` is `TS`) is checked for the added or modified files that sit in a node. Prettier
 * is the repository's pinned `node_modules/.bin/prettier`, run from the repository root so its `.prettierignore`
 * applies, as `prettier --check --ignore-unknown`; it writes nothing. A push that changes no such file is not
 * checked, and one that does while Prettier is not installed is refused.
 */
export function formatFindingOf(carried: Carried): FormatFinding {
  if (stackOf(carried.top) !== "TS") return null;
  const files = carried.written.filter((path) => existsSync(join(carried.top, path)) && nodeOf(carried.top, path)?.manifest === "spn.apps.kind.json");
  if (!files.length) return null;
  const prettier = join(carried.top, "node_modules", ".bin", "prettier");
  if (!existsSync(prettier)) return { missing: true };
  const bad = new Set<string>();
  for (let at = 0; at < files.length; at += FORMAT_CHUNK) {
    const chunk = files.slice(at, at + FORMAT_CHUNK);
    const ran = spawnSync(prettier, ["--check", "--ignore-unknown", ...chunk], { cwd: carried.top, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
    if (ran.status === 0) continue;
    // Prettier names each file it would change on a `[warn]` line and each file it cannot parse on an `[error]` line.
    const named = new Set(`${ran.stdout}\n${ran.stderr}`.split("\n").map((line) => /^\[(?:warn|error)\] (.+?)(?::|$)/.exec(line)?.[1] ?? "").filter((name) => chunk.includes(name)));
    for (const name of named.size ? named : chunk) bad.add(name);
  }
  return bad.size ? { files: [...bad] } : null;
}

/**
 * The arc that proves a node's changes later, or null: the open workstreams' CODE rows of this repository that are not done and
 * name `provedBy` hold entries, and every changed path of the node belongs to one of those entries' files, as the landing gate
 * reads a row proved in a later arc (RULE.DEVEX.WORKSPACE.328).
 */
function provedLater(top: string, folder: string, changed: string[]): string | null {
  try {
    const root = workspaceRoot(top);
    if (!root) return null;
    const repo = basename(top);
    const proof = new Map<string, string>();
    for (const ws of workstreamsOf(root, ["open"])) {
      for (const arc of arcIdsOf(ws)) {
        const rows = (readArc(ws, arc)?.rows ?? []).filter((row) =>
          row.work === "CODE" && row.repo === repo && !DONE_STATES.has(String(row.state)) && typeof row.provedBy === "string" && row.provedBy);
        const entries = readSheet(ws, arc)?.entries ?? [];
        for (const row of rows)
          for (const entry of entries.filter((one) => (row.entries ?? []).includes(one.id))) {
            const [name, ...path] = entry.file.split(":");
            if (name === repo) proof.set(path.join(":"), String(row.provedBy));
          }
      }
    }
    const mine = changed.filter((path) => { const node = nodeOf(top, path); return node ? node.folder === folder : false; });
    if (!mine.length || !mine.every((path) => proof.has(path))) return null;
    return [...new Set(mine.map((path) => proof.get(path)))].join(", ");
  } catch { return null; }
}

/**
 * The `full-<repo>` part of an open workstream's go that holds the push's repository and has not landed, as the command that
 * starts it, or null where no go holds one.
 */
function fullRunOf(top: string): string | null {
  try {
    const root = workspaceRoot(top);
    if (!root) return null;
    const repo = basename(top);
    for (const ws of workstreamsOf(root, ["open"])) {
      const number = /^\d+/.exec(basename(ws))?.[0] ?? basename(ws);
      for (const arc of arcIdsOf(ws)) {
        const plan = readGo(ws, arc);
        const part = plan?.parts.find((one) => one.repo === repo && one.id.startsWith("full-") && one.state !== "landed" && one.state !== "dropped");
        if (plan && part) return `spn-devex workstream go start ${number}/${plan.lead} ${part.id}`;
      }
    }
  } catch { /* no plan is read: the per-node lines stand */ }
  return null;
}

/** One row of the plan `repo prove --plan` prints: a package and tier, and what would happen to it. */
export type PlanRow = { project: string; tier: string; would: string; ran: number; reused: number };

/**
 * The rows of the table `repo prove` prints (`--plan` heads its third column `would`, a run `result`), read by the column offsets of its header line, or null where no
 * header is found. The table is padded to its widest cell, so a cell never moves from its header's offset. The lines
 * before the header (`· plan …`, `· starts first: …`) and any after the table (a line that starts with `·`) are not rows.
 */
export function readPlanRows(text: string): PlanRow[] | null {
  const lines = text.split("\n");
  const at = lines.findIndex((line) => /^package\s+tier\s+(?:would|result)\s+ran\s+reused\b/.test(line));
  if (at < 0) return null;
  const head = lines[at];
  const tier = head.indexOf("tier"), would = head.search(/\b(?:would|result)\b/), ran = head.indexOf("ran", would), reused = head.indexOf("reused", ran);
  const rows: PlanRow[] = [];
  for (const line of lines.slice(at + 2)) {
    if (!line.trim() || line.startsWith("·")) break;
    rows.push({
      project: line.slice(0, tier).trim(), tier: line.slice(tier, would).trim(), would: line.slice(would, ran).trim(),
      ran: Number(line.slice(ran, reused).trim()) || 0, reused: Number(line.slice(reused, reused + 8).trim().split(/\s+/)[0]) || 0,
    });
  }
  return rows;
}

/** What asking `repo prove --plan` came to: its rows, that the command is not there, or why it could not answer. */
export type Planned = { rows: PlanRow[] } | { absent: true } | { failed: string };

/** Asks `spnutils repo prove --plan` against a base, from the repository's top. It runs nothing and writes no verdict. */
export function askPlan(top: string, base: string): Planned {
  const ran = spawnSync("spnutils", ["repo", "prove", "--plan", "--base", base], { cwd: top, encoding: "utf8", maxBuffer: 64 * 1024 * 1024, timeout: 120_000 });
  // No `spnutils` at all, or one whose `repo` has no `prove`: the world has no `repo prove` yet.
  if (ran.error && (ran.error as NodeJS.ErrnoException).code === "ENOENT") return { absent: true };
  const said = `${ran.stdout ?? ""}\n${ran.stderr ?? ""}`;
  if (ran.status !== 0) {
    if (/unknown command|too many arguments|unknown option/i.test(said)) return { absent: true };
    return { failed: said.split("\n").map((line) => line.trim()).find((line) => line && !line.startsWith("·")) ?? `exit ${ran.status ?? "unknown"}` };
  }
  const rows = readPlanRows(ran.stdout ?? "");
  return rows ? { rows } : { failed: "its table could not be read" };
}

/** One finding: a node, a tier and why no run covers it. */
type Gap = { folder: string; manifest: string; tier: Tier; reason: string };

export function checkPushTiers(payload: Payload): Verdict {
  const command = payload.tool_input?.command ?? "";
  if (!applies("", command)) return null;
  const gaps: Gap[] = [];
  const warnings: string[] = [];
  const proved: string[] = [];
    const notes: string[] = [];
  const toRun: string[] = [];
  // UNTIL THE SPEED WORK KEYS EVERY FILE, THE GATE ASKS FOR THE TIERS OF WHAT THE PUSH SHIPS (the developer, 12-23: "this is only till we have speed things in place"):
  // a plan row counts only for a package the push changes, in a tier the push touches there. A package the plan reaches only through what it depends on is not asked for.
  const shipped = new Map<string, Set<string>>();
  let proveCommand = "";
  let fallback = false;
  let absent = false;
  let fullRun: string | null = null;
  const unformatted: string[] = [];
  let prettierMissing = false;
  let repo = "";
  for (const call of readPushes(command, payload.cwd ?? process.cwd())) {
    let carried: Carried | null;
    try { carried = carriedBy(call); } catch { continue; }
    if (!carried) continue;
    const format = formatFindingOf(carried);
    if (format && "missing" in format) prettierMissing = true;
    else if (format) unformatted.push(...format.files);
    const touched = new Map<string, { manifest: string; tiers: Set<Tier> }>();
    for (const path of carried.changed) {
      const node = nodeOf(carried.top, path);
      if (!node) continue;
      const owed = owedTiers(carried.top, node.folder, node.manifest);
      const inside = node.folder === "." ? path : path.slice(node.folder.length + 1);
      const entry = touched.get(node.folder) ?? { manifest: node.manifest, tiers: new Set<Tier>() };
      for (const tier of tiersTouched(inside, owed)) entry.tiers.add(tier);
      touched.set(node.folder, entry);
    }
    // The apps nodes of a TypeScript repository are asked of `repo prove`; every other node keeps the stamps' question.
    const proving = stackOf(carried.top) === "TS";
    const forPlan: { folder: string; manifest: string; tiers: Set<Tier> }[] = [];
    const byStamps = (folder: string, manifest: string, tiers: Set<Tier>): void => {
      const blobs = carried!.blobsUnder(folder);
      const content = contentHash(blobs, folder);
      for (const tier of TIERS.filter((one) => tiers.has(one as Tier)) as Tier[]) {
        const proof = proofOf(carried!.top, folder, tier, content, carriesCase(blobs, folder, tier));
        if (!proof.ok) { gaps.push({ folder, manifest, tier, reason: proof.reason }); repo = basename(carried!.top); fullRun = fullRunOf(carried!.top); }
        else if (proof.warning) warnings.push(`- \`${folder}\` ${proof.warning}.`);
      }
    };
    for (const [folder, { manifest, tiers }] of touched) {
      if (!tiers.size) continue;
      const later = provedLater(carried.top, folder, carried.changed);
      if (later) { proved.push(`- \`${folder}\`: proved by ${later}, as the landing gate reads it.`); continue; }
      if (proving && manifest === "spn.apps.kind.json") forPlan.push({ folder, manifest, tiers });
      else { fallback = fallback || manifest === "spn.infra.package.json"; byStamps(folder, manifest, tiers); }
    }
    if (!forPlan.length) continue;
    for (const one of forPlan) {
      const names = new Set<string>([basename(one.folder === "." ? carried.top : one.folder)]);
      try { const pkg = JSON.parse(readFileSync(join(carried.top, one.folder, "package.json"), "utf8")) as { name?: string }; if (pkg.name) names.add(pkg.name); } catch { /* a node with no package.json is named by its folder */ }
      for (const name of names) shipped.set(name, new Set([...(shipped.get(name) ?? []), ...one.tiers]));
    }
    const base = pushBase(carried.top);
    const planned = askPlan(carried.top, base);
    if ("absent" in planned) {
      fallback = true;
      absent = true;
      for (const one of forPlan) byStamps(one.folder, one.manifest, one.tiers);
    } else if ("failed" in planned) {
      notes.push(`This push could not ask \`spnutils repo prove --plan\` (${planned.failed}), so it is allowed; prove the change with \`spnutils repo prove\` before it lands.`);
    } else {
      repo = basename(carried.top);
      proveCommand = `spnutils repo prove --base ${base}`;
      for (const row of planned.rows)
        if (row.would === "run" && shipped.get(row.project)?.has(row.tier)) toRun.push(`- \`${row.project}\`, ${row.tier}: ${row.ran} ${row.ran === 1 ? "file would run" : "files would run"}.`);
    }
  }
  const refusals: string[] = [];
  if (prettierMissing) {
    refusals.push(
      `Denied: this push changes files of a TypeScript node and the repository's own Prettier is not installed, so their formatting ` +
      `cannot be checked (RULE.DEVEX.WORKSPACE.281).\nRun \`pnpm install\` in the repository, then push again.`);
  }
  if (unformatted.length) {
    const quoted = unformatted.map((file) => (/\s/.test(file) ? `"${file}"` : file));
    refusals.push(
      `Denied: this push changes files the repository's Prettier would reformat (RULE.DEVEX.WORKSPACE.281).\n` +
      `${unformatted.map((file) => `- \`${file}\``).join("\n")}\n` +
      `Run \`pnpm exec prettier --write ${quoted.join(" ")}\`, commit the result, then push again.`);
  }
  if (toRun.length) {
    refusals.push(
      `Denied: this push carries changes to packages whose owed test files have no verdict at HEAD, and \`spnutils repo prove --plan\` would run them ` +
      `(RULE.DEVEX.WORKSPACE.281, RULE.DEVEX.UTILS.542).\n${toRun.join("\n")}\n` +
      `Run \`${proveCommand}\` from \`${repo}\`, which runs only those files and keeps a verdict for each that passes, then push again. ` +
      `A verdict counts for its key alone: a file another window left in the package, or a test that read a changed file, changes the key. ` +
      `A run narrowed by files or names is not asked about and proves no node: every owed file needs its own verdict.`);
  }
  const fellBack = fallback
    ? "This repository's world has no `repo prove` yet for its estate nodes, or the installed spnutils lacks the command, so those nodes keep the older check: a whole, green run stamped on the tree at HEAD."
    : "";
  if (!gaps.length) {
    if (refusals.length) return { deny: refusals.join("\n\n") };
    const said = [
      ...notes,
      ...(absent ? [fellBack] : []),
      ...(warnings.length ? [`This push carries nodes that owe a tier and carry no case of it yet; a whole run on this tree stands in, and proof is still to write (RULE.SUPPORT.APPS.114).\n${warnings.join("\n")}`] : []),
      ...(proved.length ? [`This push carries nodes whose changed rows a later arc proves.\n${proved.join("\n")}`] : []),
    ];
    return said.length ? { note: said.join("\n\n") } : null;
  }
  const lines: string[] = [];
  const infraDone = new Set<string>();
  for (const gap of gaps) {
    const name = basename(gap.folder === "." ? repo : gap.folder);
    if (gap.manifest === "spn.infra.package.json") {
      if (infraDone.has(gap.folder)) continue;
      infraDone.add(gap.folder);
      const tiers = gaps.filter((one) => one.folder === gap.folder).map((one) => one.tier).join(", ");
      lines.push(`- \`${gap.folder}\` (${tiers}): ${gap.reason}.${fullRun ? "" : ` Run \`spnutils infra test commit ${name}\`.`}`);
    } else {
      lines.push(`- \`${gap.folder}\`, ${gap.tier}: ${gap.reason}.${fullRun ? "" : ` Run \`spnutils apps test ${gap.tier} commit-${gap.tier} ${name}\`.`}`);
    }
  }
  return {
    deny: [
      `Denied: this push carries changes to a node whose offline tiers have no whole, green run on the tree at HEAD ` +
      `(RULE.DEVEX.WORKSPACE.281).\n${lines.join("\n")}\n` +
      (fellBack ? `${fellBack}\n` : "") +
      (fullRun
        ? `Run the go's full run: \`${fullRun}\`, whose stamped runs on this tree prove every node named above. A run `
        : `Run each command from \`${repo}\`, then push again. A run `) +
      `narrowed by files, names or a phase, a run with no stamp ` +
      `file and a run made on other content do not count; a file another window left in the node changes the content too.`,
      ...refusals,
    ].join("\n\n"),
  };
}

if (runAlone("push-tiers.ts")) {
  try { emit(checkPushTiers(readPayload())); } catch { /* when unsure, allow */ }
  process.exit(0);
}
