#!/usr/bin/env node
// RESTATES: the foundation's `CONCEPT.md` (`#### DevEx Workspace`) and RULE.DEVEX.WORKSPACE.020, and the
// workspace-level argument that decided this shape. A change is made there first, then here.
//
// The orientation a session opens with — read from the ground, never from a typed list.
//
// A workspace file naming its members in prose goes stale the first time somebody clones an eighth
// repo, so nothing here is typed: the script walks the root, reads each `spn.devex.repo.json` for the world
// and the stack claim, checks each repo's wiring against what that claim implies, and lists the
// workstreams in all three states.
//
//   SessionStart :  node orientation.ts --stdin   (the hook, from the event JSON on stdin)
//   by hand      :  node orientation.ts [path]    (the same text on stdout, so you can read it)
//
// The first reply opens with the welcome, word for word, and one status line, whatever the prompt —
// a question and a pasted handover included, since a prompt that carries work is exactly when an
// agent cuts the welcome short. A session that opens with a status dump reads like a build log.
// Three parts, in this order:
//
//   1. the welcome — a heading that greets you by name, the tagline, who the agent is, the eight
//      stages and every role. The heading has two forms: a returning visit, and a first visit, which
//      is a workspace with no workstream in any state.
//   (under the status line, one clock line when `.spndevex/state.json` names the developer's timezone: the hour, or a welcome
//   back with the catch-up cue after a night away; `lib/presence.ts`)
//   2. ONE status line of counts — the repositories, the open workstreams, the backlog, and the other
//      windows open here, each part dropped when it is zero. Checkouts behind their base, unwired
//      repositories, a stale plugin or a rung below an ordinary session go on a line only the agent
//      reads, and the agent says each one when the work reaches it.
//   3. the tables, for when you ask — the members, the law each carries, the wiring, and every
//      workstream — then ONE open question, never a typed list of options. Beside it, and only when
//      exactly one workstream is open and no second session is live under this root, a standing
//      offer to carry that one on. Two offers is not a menu; three would be.
//
// `systemMessage`, the developer's pane, carries parts 1 and 2. `additionalContext`, what the agent
// reads, carries all three, the note that says how to use them, and the short rules a reply must
// follow (RULE.DEVEX.AGENT.089), each under the reference that holds it whole, ending on its number.
//
// A workstream carries its state in its parent folder, so the three are read and shown together:
// `open/` is available now, `backlog/` is parked, and `closed/` is the receipt. The number in the
// folder name is assigned once in creation order and never reused, so it is an identity rather than
// a priority — a workstream keeps it when it moves state.
//
// Day zero is the special case. No `spn.devex.repo.json` anywhere means there is no code to read, so the
// agent asks instead of reading and the rung points at the `bootstrap` skill.
//
// Exit code is always 0 and every read is wrapped: a broken orientation must never cost a window.
//
// PORTED FROM `hooks/scripts/orientation.py`. Its output IS the session's first screen, so the port's
// test is a byte-for-byte diff of the two against this workspace and against fixtures for the states
// it is not in.

import { all as allRecords } from "../lib/workstream-records.ts";
import { openRecordWorkstreams } from "../lib/record-gates.ts";
import { execFileSync, spawn } from "node:child_process";
import { readFileSync, readdirSync, realpathSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { basename, dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { commandWords, usageLine } from "../../../../plugin-support-lib/src/lib/command.ts";
import { isDir, isFile, listdir, read, readPayload, runAlone, type Payload } from "../lib/payload.ts";
import { clearTold, noteWelcome, windowWorkstreams } from "../lib/window.ts";
import { clockLine } from "../lib/presence.ts";
import { ARCS, DEVEX, SESSIONS, WORKSTREAM_STATES, isApproachPage, isWorkspaceDevex, legacyWorkstreamsDir, workstreamsDir } from "../../../../plugin-support-lib/src/lib/docs-tree.ts";
import { isBuilderWorkspace } from "../lib/builder.ts";
import { arcIdsOf, notesDirOf, readJsonl, workstreamsOf } from "../lib/workstream.ts";
import { behindOrders } from "../lib/order-versions.ts";
import { recordsOf } from "../lib/order-records.ts";
import { currentPerson } from "../lib/person.ts";
import { everyWorkstream } from "../lib/record-branch.ts";
import { standingLines, recordGos } from "../lib/record-lifecycle.ts";
import { all, decisionName } from "../lib/workstream-records.ts";
import { todoStartLines } from "../lib/todo-list.ts";
import { installedVersion } from "../lib/plugin-version.ts";
import { loadRunbooks } from "../lib/runbooks.ts";
import { readGo, readyParts } from "../lib/go-plan.ts";
import { GO_PART_SETTLED } from "../lib/workstream-schema.ts";
import type { RulesIndex } from "../../../../plugin-support-lib/src/lib/rule-mark.ts";
import { begin, end, record, tagsOf } from "../../../../plugin-support-lib/src/lib/timing.ts";
import { sweepSessions } from "../../../../plugin-support-lib/src/lib/debug-store.ts";
import { windowStartLines } from "../lib/migration.ts";
import { MIGRATIONS } from "../lib/migrations/index.ts";

const MARKETPLACE = "saasplane";
const CORE = "spn-devex";
// The derivation `repo agent-sync` already performs, from the manifest and nothing else. A repo with
// no claim at all — the marketplace itself is one — falls back to the core plugin alone. A stack is a
// folder inside the domain plugin, so the stack claim selects no plugin (DEC.DEVEX.AGENT.015). `APPS`
// loads `spn-surface` with `spn-apps`, because apps' steps point at Surface's entry ref (DEC.DEVEX.AGENT.039).
// Each set reads in domain order: devex, surface, apps, infra.
const WORLD_PLUGINS: Record<string, string[]> = {
  FOUNDATION: [CORE], INFRA: [CORE, "spn-infra"], APPS: [CORE, "spn-surface", "spn-apps"] };
const SKIP = new Set(["node_modules", ".git", "dist", "build", ".nx", "coverage", ".output",
  "tool-results", "__pycache__", ".venv"]);
const NODE_MANIFEST: Record<string, string> = { APPS: "spn.apps.kind.json", INFRA: "spn.infra.package.json" };
// The lifecycle, in the order a window reads it: what you can pick up, what is parked, what is done.
// A workstream's state is its parent folder and nothing else.
const STATES = WORKSTREAM_STATES;
const NUMBERED = /^(\d{1,4})-(.+)$/;

function readJson(path: string): Record<string, any> | null {
  try { return JSON.parse(read(path)); } catch { return null; }
}

const LETTER = /[\p{L}_]/u;

/**
 * Where a hyphenated word may be broken, the way Python's `textwrap` breaks one.
 *
 * THIS IS NOT A DETAIL. `textwrap.wrap` defaults to `break_on_hyphens=True`, so it splits
 * `011-coverage-proof` after `coverage-` and puts `proof` on the next line. A wrapper that keeps
 * words whole produces different output from the incumbent on the one line a reader scans for a
 * workstream number, and the diff that proves this port faithful would fail on it.
 *
 * The rule, restated from `wordsep_re`: break after a hyphen when two letters precede it, or a
 * letter-hyphen-letter does, AND a letter follows. So `011-` never breaks — a digit is not a letter.
 */
function hyphenChunks(word: string): string[] {
  const out: string[] = [];
  let start = 0;
  for (let i = 0; i < word.length; i += 1) {
    if (word[i] !== "-") continue;
    const before = word.slice(0, i);
    const okBefore = new RegExp(`${LETTER.source}{2}$`, "u").test(before)
                  || new RegExp(`${LETTER.source}-${LETTER.source}$`, "u").test(before);
    const okAfter = new RegExp(`^${LETTER.source}-?${LETTER.source}`, "u").test(word.slice(i + 1));
    if (okBefore && okAfter) { out.push(word.slice(start, i + 1)); start = i + 1; }
  }
  out.push(word.slice(start));
  return out.filter(Boolean);
}

/** Greedy word wrap, the way Python's `textwrap.wrap` does it — hyphen breaks included. */
function wrap(text: string, width: number): string[] {
  const chunks: string[] = [];
  for (const piece of text.split(/(\s+)/)) {
    if (!piece) continue;
    if (/^\s+$/.test(piece)) chunks.push(piece.replace(/\s/g, " "));
    else chunks.push(...hyphenChunks(piece));
  }
  const out: string[] = [];
  let line: string[] = [];
  let length = 0;
  const flush = () => {
    while (line.length && /^\s+$/.test(line[line.length - 1])) length -= line.pop()!.length;
    if (line.length) out.push(line.join(""));
    line = [];
    length = 0;
  };
  for (const chunk of chunks) {
    if (!line.length && /^\s+$/.test(chunk)) continue;    // whitespace never opens a line
    if (length + chunk.length <= width) { line.push(chunk); length += chunk.length; continue; }
    flush();
    if (/^\s+$/.test(chunk)) continue;
    line.push(chunk);
    length = chunk.length;
  }
  flush();
  return out;
}

function hasLaw(path: string): boolean {
  return isFile(join(path, "spn.devex.repo.json"));
}

/**
 * The folder the sibling checkouts sit in. A child session is rooted in one member, so the walk goes
 * up: the first ancestor carrying a workspace's `.spndevex/`, else the first with a member under it,
 * else where you started.
 */
export function workspaceRootOf(start: string): string {
  let path = resolve(start);
  const seen: string[] = [];
  for (;;) {
    seen.push(path);
    if (isDir(join(path, DEVEX)) && isWorkspaceDevex(readdirSync(join(path, DEVEX)))) return path;
    const up = resolve(path, "..");
    if (up === path) break;
    path = up;
  }
  for (const candidate of seen)
    if (listdir(candidate).some((d) => hasLaw(join(candidate, d)))) return candidate;
  return resolve(start);
}

/**
 * A member is a checkout sitting beside the others. Its law is `spn.devex.repo.json`; a member without one is
 * an artifact surface rather than a governed repo, and says so.
 */
function members(root: string): Array<[string, string]> {
  const out: Array<[string, string]> = [];
  for (const name of listdir(root)) {
    const path = join(root, name);
    if (!isDir(path)) continue;
    if (hasLaw(path) || isDir(join(path, ".git"))) out.push([name, path]);
  }
  return out;
}

/** World, stack claim and infra pins — from the manifest, never from the folder name. */
function lawOf(path: string): { world: string | null; stack: string | null; pins: string[] } {
  const manifest = readJson(join(path, "spn.devex.repo.json")) ?? {};
  const pins: string[] = [];
  for (const [role, key] of [["org", "organization"], ["plt", "platform"]]) {
    const entry = (manifest.infra ?? {})[key] ?? {};
    if (!entry.package) continue;
    pins.push(`${role} ${basename(entry.package)}@${entry.version || "path"}`);
  }
  return { world: manifest.mtype ?? null, stack: manifest.stack ?? null, pins };
}

function expectedPlugins(world: string | null): string[] {
  return WORLD_PLUGINS[world ?? ""] ?? [CORE];
}

function enabledPlugins(path: string): Set<string> {
  const settings = readJson(join(path, ".claude", "settings.json")) ?? {};
  return new Set(Object.entries(settings.enabledPlugins ?? {})
    .filter(([, on]) => on).map(([key]) => key.split("@")[0]));
}

/**
 * A node declares itself. `spn.apps.kind.json` for an apps node, `spn.infra.package.json` for an estate one — a
 * per-world question, never a per-stack one.
 */
function countNodes(path: string, world: string | null): number | null {
  const manifest = NODE_MANIFEST[world ?? ""];
  if (!manifest) return null;
  const base = resolve(path);
  const baseDepth = base.split(sep).length;
  let found = 0;
  const stack = [base];
  while (stack.length) {
    const dir = stack.pop()!;
    let entries: string[];
    try { entries = readdirSync(dir); } catch { continue; }
    if (dir.split(sep).length - baseDepth > 3) continue;
    if (entries.includes(manifest)) found += 1;
    for (const entry of entries) {
      if (SKIP.has(entry) || entry.startsWith(".")) continue;
      const next = join(dir, entry);
      if (isDir(next)) stack.push(next);
    }
  }
  return found;
}

function newest(paths: string[]): number {
  const stamps: number[] = [];
  for (const path of paths) {
    try { stamps.push(statSync(path).mtimeMs / 1000); } catch { continue; }
  }
  return stamps.length ? Math.max(...stamps) : 0;
}

function treeFiles(path: string): string[] {
  const out: string[] = [];
  const stack = [path];
  while (stack.length) {
    const dir = stack.pop()!;
    let entries: string[];
    try { entries = readdirSync(dir); } catch { continue; }
    for (const entry of entries) {
      const full = join(dir, entry);
      if (isDir(full)) { if (!SKIP.has(entry)) stack.push(full); }
      else out.push(full);
    }
  }
  return out;
}

/**
 * `042-widget-pricing` reads as number `042`, subject `widget-pricing`. A folder carrying no number
 * is still a workstream — the older shapes have none.
 *
 * The example is deliberately not a real workstream. This file discovers them by reading
 * `.spndevex/`, so naming one here would be a second answer competing with the folders.
 */
function numbered(folder: string): [string, string] {
  const match = NUMBERED.exec(folder);
  return match ? [match[1], match[2]] : ["", folder];
}

type Workstream = { folder: string; number: string; subject: string; state: string;
                    page: string; arcs: number; when: number; legacy: string };

/** The worlds of the repositories `workspace init` makes for an organization, none of them a product's. */
const OWN_WORLDS = ["WORKSPACE", "DEVEX", "INFRA"];
/** The subject bootstrap opens a new platform's first workstream under: the organization and its first product. */
const FIRST_SUBJECT = "organization";

/** The state each status of a workstream's record reads as: a paused one is still open work. */
const RECORD_STATES: Record<string, string> = { OPEN: "open", PAUSED: "open", BACKLOG: "backlog", CLOSED: "closed" };

const readAt = new Map<string, string | null>();
/**
 * The records the session start reads: each workstream from the branch that holds it, or from `develop` once merged, by the reader `workstream status` uses, so the two
 * never disagree (RULE.DEVEX.WORKSPACE.314). Resolved once for each start; the checkout's own files where git cannot answer.
 */
function startRecords(root: string): string | null {
  const held = readAt.get(root);
  if (held !== undefined) return held;
  let records = recordsOf(root);
  try { if (records !== null) records = everyWorkstream(records, currentPerson(root) ?? ""); } catch { /* the checkout's own files */ }
  readAt.set(root, records);
  return records;
}

/** The workstreams kept as records of the organization's dataset, named as their branches are: `001-organization`. */
function recordStreams(root: string): Workstream[] {
  try {
    const records = startRecords(root);
    return (records ? (all(records, "workstream") as any[]) : []).filter((one) => one.isActive !== false && RECORD_STATES[one.status]).map((one) => {
      const number = String(one.id).padStart(3, "0");
      return { folder: `${number}-${one.subject}`, number, subject: String(one.subject ?? ""), state: RECORD_STATES[one.status],
               page: "", arcs: 0, when: Date.parse(one.updatedAt ?? one.createdAt ?? "") / 1000 || 0, legacy: "" };
    });
  } catch { return []; }
}

/**
 * Every workstream and the state it sits in, with the count of its arcs kept as data.
 *
 * One window restructures `.spndevex/` and another may open before it lands, so
 * `sessions/{state}/{subject}/`, the container's older name, is read the same way and marked as legacy.
 */
export function workstreams(root: string): Workstream[] {
  const found = new Map<string, Workstream>();
  for (const state of STATES)
    for (const [base, legacy] of [[workstreamsDir(root, state), ""],
                                  [legacyWorkstreamsDir(root, state), `${SESSIONS}/`]] as const)
      for (const folder of listdir(base)) {
        const path = join(base, folder);
        if (!isDir(path) || found.has(folder)) continue;
        const files = treeFiles(path);
        const [number, subject] = numbered(folder);
        found.set(folder, {
          folder, number, subject, state,
          // BOTH OF THESE READ ONE LEVEL, NOT THE TREE. `treeFiles` walks everything under the
          // folder, and a workstream's `notes/retired/` holds whole pockets that other repositories
          // gave up — 51 approach pages in one case, every one of them sorting before the
          // workstream's own. A recursive `find` therefore linked a retired page belonging to
          // another repo, and the arc count matched a template rather than the arcs.
          page: (() => {
            const own = listdir(path).filter(isApproachPage).sort()[0];
            return own ? join(path, own) : "";
          })(),
          arcs: arcIdsOf(path).length,
          when: newest(files) || newest([path]),
          legacy,
        });
      }
  for (const one of recordStreams(root)) if (!found.has(one.folder)) found.set(one.folder, one);
  return [...found.values()].sort((a, b) => {
    const left = a.number || "zzz", right = b.number || "zzz";
    if (left !== right) return left < right ? -1 : 1;
    return a.subject < b.subject ? -1 : a.subject > b.subject ? 1 : 0;
  });
}

/** `0.10.0` sorts above `0.2.0`, which a string comparison gets backwards. */
function versionKey(name: string): number[] {
  return name.split(".").map((part) => (/^\d+$/.test(part) ? Number(part) : -1));
}

function compareVersions(a: string, b: string): number {
  const left = versionKey(a), right = versionKey(b);
  for (let i = 0; i < Math.max(left.length, right.length); i += 1) {
    const l = left[i] ?? -Infinity, r = right[i] ?? -Infinity;
    if (l !== r) return l < r ? -1 : 1;
  }
  return 0;
}

/**
 * A tree's content, ignoring what a copy legitimately changes: byte-compiled caches, and the
 * timestamps a copy rewrites. Sizes and names are enough to catch an edit that has not been
 * installed yet, which is the whole question.
 */
function digest(path: string): string {
  const base = resolve(path);
  const out: string[] = [];
  const stack = [base];
  while (stack.length) {
    const dir = stack.pop()!;
    let entries: string[];
    try { entries = readdirSync(dir).sort(); } catch { continue; }
    for (const entry of entries) {
      const full = join(dir, entry);
      let stat;
      try { stat = statSync(full); } catch { continue; }
      if (stat.isDirectory()) { if (!SKIP.has(entry)) stack.push(full); }
      else out.push(`${relative(base, full)}\u0000${stat.size}`);
    }
  }
  return out.sort().join("\n");
}

/**
 * The wiring this window is running, when it is older than what is installed.
 *
 * `cacheState` above answers a different question — whether the cache was built from current source
 * — and it carries the assumption this one tests: *only the newest cache directory is the one a
 * window loads*. That is true of the NEXT window. A window loads whatever was installed the moment
 * it started, and it keeps that copy for its whole life, so a session running while somebody else
 * installs is reading a directory that is no longer the newest.
 *
 * THE VERSION IS READ OFF THIS FILE'S OWN PATH, because that is the one thing a running hook knows
 * for certain about itself. An installed copy lives at `…/cache/<marketplace>/<plugin>/<version>/`,
 * so the path names the version that answered. Running from source there is no such segment, and
 * this returns null rather than guessing — a checkout is not behind an install, it IS the source.
 *
 * `RULE.DEVEX.AGENT.057` puts the handover on the tool that changes the wiring. This is the other end of the
 * same rule: the window that cannot adopt its own new wiring can at least say so on the way in.
 */
function installOf(): { cacheRoot: string; market: string; plugin: string; version: string } | null {
  let here: string;
  try { here = fileURLToPath(import.meta.url).replace(/\\/g, "/"); }
  catch { return null; }
  // THE CACHE ROOT COMES FROM THE PATH TOO, rather than from `homedir()`. The copy that answered
  // knows where it lives, and deriving the root removes an assumption about where installs are kept.
  const at = /^(.*\/plugins\/cache)\/([^/]+)\/([^/]+)\/([^/]+)\//.exec(here);
  if (!at) return null;                                  // running from source
  return { cacheRoot: at[1], market: at[2], plugin: at[3], version: at[4] };
}

/**
 * The plugin version this window loaded, read from the install path (`.../cache/<marketplace>/<plugin>/<version>/`), and null where
 * the plugin runs from source. The SessionStart run writes it into its row as `pluginVersion`; no other event does (MKT.HOOKS.471).
 */
export function loadedVersion(): string | null {
  return installOf()?.version ?? null;
}

function loadedBehind(): { plugin: string; loaded: string; newest: string } | null {
  const install = installOf();
  if (!install) return null;                             // running from source
  const { cacheRoot, plugin, version: loaded } = install;
  const cached = join(cacheRoot, install.market, plugin);
  // A directory carrying `.orphaned_at` is a previous install nothing loads, and reading one is how
  // a clock came to report a window behind a version that had been retired.
  const versions = listdir(cached).filter((v) => !isFile(join(cached, v, ".orphaned_at")));
  if (!versions.length) return null;
  const newest = versions.reduce((a, b) => (compareVersions(a, b) >= 0 ? a : b));
  if (compareVersions(newest, loaded) <= 0) return null;
  return { plugin, loaded, newest };
}

/**
 * Whether the cache a live window is judged by matches the source it was built from.
 *
 * The install directory is shared across the machine and the version moves, so the version is
 * globbed rather than named, and a directory carrying `.orphaned_at` is skipped — it is a previous
 * install nothing loads. Any surprise reads as unknown rather than as current.
 */
export function cacheState(root: string, pluginNames: string[]): string {
  // The marketplace is registered in `settings.local.json` on this machine and could be in either
  // file, so both are read and the local one wins — it is the per-developer override.
  const sources: Record<string, any> = {};
  for (const name of ["settings.json", "settings.local.json"])
    Object.assign(sources, (readJson(join(root, ".claude", name)) ?? {}).extraKnownMarketplaces ?? {});
  let pairs: Array<[string, string | null]> = Object.entries(sources)
    .map(([market, entry]) => [market, ((entry ?? {}).source ?? {}).path ?? null]);
  if (!pairs.length) {
    // A marketplace registered at user scope is invisible to this file, and an empty loop below
    // would return `cache current` having compared nothing. The workspace still holds the source as
    // a member, so find the repo carrying these plugins and use that. Failing that, say so — a green
    // nobody earned is worse than an unknown.
    const holds = listdir(root)
      .map((name) => join(root, name))
      .filter((path) => pluginNames.every((plugin) => isDir(join(path, "plugins", plugin))));
    pairs = holds.length ? [[MARKETPLACE, holds[0]]] : [];
  }
  if (!pairs.length) return "cache unknown — no marketplace source";
  const stale: string[] = [];
  for (const [market, source] of pairs) {
    if (!source || !isDir(source)) return "cache unknown";
    // THE MANIFEST SAYS WHERE A PLUGIN'S BYTES ARE, AND GUESSING THE LAYOUT IS WHAT BROKE THIS.
    // `marketplace.json` declares `./plugins/<name>/src`, and this compared the cache against
    // `plugins/<name>` — a folder holding `src/` AND `tests/`, which the cache never contains. The
    // two could not match, so every run reported every plugin stale whatever their real state,
    // and a stop hook told each sitting to reinstall work that was already installed. A check that
    // is always red is read as noise and then obeyed anyway. Read the declared source instead.
    const declared: Record<string, string> = {};
    for (const entry of ((readJson(join(source, ".claude-plugin", "marketplace.json")) ?? {}).plugins ?? []))
      if (entry?.name && typeof entry.source === "string") declared[entry.name] = entry.source;

    for (const plugin of pluginNames) {
      const live = join(source, declared[plugin] ?? join("plugins", plugin));
      const cached = join(homedir(), ".claude", "plugins", "cache", market, plugin);
      const versions = listdir(cached).filter((v) => !isFile(join(cached, v, ".orphaned_at")));
      if (!isDir(live) || !versions.length) return "cache unknown";
      // Only the newest cache directory is the one a window loads. Comparing every retained version
      // reported stale forever, because an older version differs from source by definition — which is
      // the same useless answer as always reporting current.
      const latest = versions.reduce((a, b) => (compareVersions(a, b) >= 0 ? a : b));
      if (digest(join(cached, latest)) !== digest(live)) stale.push(plugin);
    }
  }
  if (stale.length) return "cache stale — " + [...new Set(stale)].sort().join(" ");
  return "cache current";
}

type Repo = { name: string; path: string; world: string | null; stack: string | null;
              pins: string[]; want: string[]; have: Set<string>; wired: boolean; nodes: number | null };

/**
 * Which rung of the ladder the ground says you are on: the book's four rows, 0 to 3, building being 3. A concept with
 * few nodes below it is no different step and the plugin does nothing different on it (MKT.HOOKS.487). The offer depends on it, so a partner in week
 * one and a partner in month six get different sessions. Rungs past building need the machine store
 * and the network, so this stops where the workspace can answer.
 */
function rung(repos: Repo[]): [number, string] {
  if (!repos.length) return [0, "empty — no spn.devex.repo.json anywhere"];
  const apps = repos.filter((r) => r.world === "APPS");
  if (!apps.length) return [1, "estate only — no APPS repo yet"];
  const withoutConcept = apps.filter((r) => !isFile(join(r.path, "CONCEPT.md")));
  if (withoutConcept.length)
    return [2, "an APPS repo carries no CONCEPT.md — " + withoutConcept.map((r) => r.name).join(" ")];
  return [3, "building — apps and packages present"];
}

/**
 * Your Claude registration, so the session greets you rather than an empty chair.
 *
 * A greeting is chat, and this is the one place the name belongs — it is never written into a
 * document, a workstream page or any file the repo keeps. Read-only, one field, and a failure of any
 * kind just means the session says hello without it.
 */
function developerName(): string | null {
  try {
    const name = String(((readJson(join(homedir(), ".claude.json")) ?? {}).oauthAccount ?? {}).displayName ?? "");
    const first = name.trim().split(/\s+/)[0] ?? "";
    return first.length > 1 && first.length <= 20 && /^[a-z]+$/i.test(first.replace(/-/g, "")) ? first : null;
  } catch { return null; }
}

/**
 * The welcome, word for word as the DevEx agent construct's § The welcome opens states it. The words are kept in this code, and the
 * plugin reads no message at run time. Only the heading varies: a first visit is a
 * workspace with no workstream in any state, which the ground already says, so the plugin keeps no
 * state of its own to tell the two apart. With no name, the name's clause drops and nothing else.
 *
 * The parts under the tagline are held apart by a spacer paragraph, not a blank line: VS Code's chat
 * panel draws a blank line between paragraphs as almost no gap, so the four lines read as one block.
 * The array keeps its shape — a part at every even index — because the stop hook reads the parts by
 * position.
 *
 * The roles line has two variants. Every workspace hears the team's roles grouped by function. Only a
 * builder's workspace — the one `SPN_DEVEX_AGENT_WORKSPACE` names — also hears the partner view, by what
 * it guards: that view speaks for the people who build on what the builders publish, and it is no seat
 * on a partner's team (RULE.DEVEX.WORKSPACE.283).
 */
export const WELCOME_SPACER = "\n&nbsp;\n";

/**
 * The line the agent reads first, above the welcome. THE INSTRUCTION STANDS BEFORE WHAT IT GOVERNS:
 * this text runs past twelve thousand characters, and Claude Code keeps a session-start text that long
 * in a file and shows the agent only its first 2 KB. Placed after the tables, the instruction fell
 * outside that preview, and the agent printed a welcome it had been told nothing about.
 */
export const WELCOME_LEAD =
  "Your first reply opens with the welcome below, word for word and whole, before any tool call and before " +
  "any other text, whatever the prompt — a question and a pasted handover included. A first visit's is the heading, the italic " +
  "line, and the 🤖, 🧭 and 👥 lines, each whole, with the `&nbsp;` spacer line after the italic line and after " +
  "each of the three, then the status line and the clock line. A return's is the heading, the status line and the clock line, nothing more. " +
  "Where the first message is a handover, the heading is `# 👋 Picking up where we left off, <name>: <workstream number> · <what's next>`, " +
  "then three list items — what was picked up and whether the model and pins match, what is live, what is next — then the clock line. " +
  "Trim nothing. The prompt is answered after it, never instead of it.";

/**
 * The line the agent reads first on a start that continues a window (a compaction or a resume): that window's first reply
 * was given already, so the reply opens with the status line alone.
 */
export const SHORT_LEAD =
  "Your first reply opens with the status line below, word for word, before any tool call and before any other text, " +
  "whatever the prompt. This window continues one that has had its welcome, so it is not repeated. The prompt is answered after it, never instead of it.";

/**
 * Whether a session start opens a new window and so gets the whole welcome: a start or a clear does, and so does a start
 * with no source. A compaction or a resume continues a window whose first reply was already given.
 */
export function welcomeDue(source?: string): boolean {
  return source !== "compact" && source !== "resume";
}

export function welcome(who: string | null, firstVisit: boolean, builder = false, awaySince: string | null = null): string[] {
  const name = who ? `, ${who}` : "";
  // A return is the heading alone; the status line and the clock line follow it in the start (`orient`). After a night away the
  // heading says since when, and the catch-up the agent writes goes between it and the status line.
  if (!firstVisit) return [`# 👋 Welcome back${name}.${awaySince ? ` You've been away since ${awaySince}.` : ""}`];
  return [
    `# 👋 Welcome to SaaS Plane${name}. Let's build something great.`,
    "",
    "*The AI-native, DevEx-first foundation for building and launching secure, scalable, compliance-ready SaaS products.*",
    WELCOME_SPACER,
    "🤖 I'm your DevEx agent. I've read every standard in this workspace, so you can spend your time on the product, not on the rules.",
    WELCOME_SPACER,
    "🧭 We'll take things from the first idea to a running product together, one stage at a time, and I'll make sure each step is proven before we move on.",
    WELCOME_SPACER,
    `👥 When we talk something through, I'll bring in the voices you'd want in the room: product and design, engineering, quality and security, data, and the people who sell and support it.${builder ? " I'll also speak up for the partners who build on what we ship." : ""}`,
  ];
}

/**
 * The rules a reply must follow, in short form (RULE.DEVEX.AGENT.089). They go into what the agent reads
 * and never into the developer's pane.
 *
 * A REFERENCE IS READ WHEN A SKILL NAMES IT, and a reply in the middle of an arc calls no skill. So a
 * rule held only in a reference does not reach that reply. These lines are what carries it there.
 *
 * THE LINES ARE READ FROM THE RULES INDEX, NEVER TYPED HERE. A rule whose parenthesis carries `short` has one
 * line: the sentence its devex ref restates it with, then `§` and the heading that holds it whole, under the
 * ref's path. The build writes `refs/rules.json` from the book, and the restates check holds each ref to the
 * book, so a line follows the book. A missing index costs the block and never the window.
 *
 * NOTHING HERE READS THE PROMPT. Whether a prompt opens a discussion about a shape is the agent's to judge.
 */
export const SHORT_RULES_HEADING = "## The short rules — they hold in every reply; each points at its rule in full";

/** The index the build writes from the book, or null where it is missing or does not parse. */
export function rulesIndex(): RulesIndex | null {
  try { return JSON.parse(read(fileURLToPath(new URL("../../refs/rules.json", import.meta.url)))) as RulesIndex; }
  catch { return null; }
}

/**
 * THE CEILING IS THE HARNESS'S. Claude Code saves any hook output string past 10,000 characters to a file and shows
 * the model a 2,000-character preview, so a longer session start would lose the rules its first reply follows
 * (code.claude.com/docs/en/hooks.md). Counted as Claude Code counts, in string length; 400 is the margin.
 */
export const SESSION_START_CEILING = 9_600;
/** Past this the session start still loads whole, and its test asks for the new text's reason (RULE.DEVEX.AGENT.105). */
export const SESSION_START_NOTE = 8_000;

/** One part of the session start below its head: its text, the rank it is left out by, and where it is read instead. */
type StartPart = { text: string; rank: number; readAt: string };

/**
 * The session start in its priority order (RULE.DEVEX.AGENT.105). The head (the welcome, the status and the first-reply
 * note) always goes whole. The parts keep their order on the page, and past the ceiling the highest rank is left out
 * first (the debug lines, then the router, which is the front desk), with one line naming where to read what went.
 */
export function fitSessionStart(head: string, parts: StartPart[]): string {
  const kept = [...parts];
  const left: string[] = [];
  // The line naming what was left out counts too: measured without it, a start that just fits went 23 past the ceiling.
  const tail = () => (left.length ? `Left out to stay inline, read on asking: ${left.join(" · ")}.\n` : "");
  const size = () => head.length + kept.reduce((sum, part) => sum + part.text.length, 0) + tail().length;
  while (kept.length && size() > SESSION_START_CEILING) {
    const lowest = kept.reduce((worst, part) => (part.rank > worst.rank ? part : worst));
    kept.splice(kept.indexOf(lowest), 1);
    left.push(lowest.readAt);
  }
  return head + kept.map((part) => part.text).join("") + tail();
}

/** The parts below the head, in page order, each ranked by how much a first reply needs it. */
function startParts(): StartPart[] {
  return [
    { text: commandsRefBlock(), rank: 3, readAt: "`refs/commands.md`" },
    { text: wayIndex(), rank: 2, readAt: "`refs/devex/agent/way.md`" },
    { text: shortRules(), rank: 1, readAt: "the short rules in `refs/devex/agent/agent.md`" },
  ];
}

/** The short rules as the block the agent reads: the heading, then each ref's path and a list line for each of its rules. */
export function shortRules(index: RulesIndex | null = rulesIndex()): string {
  const groups = new Map<string, string[]>();
  for (const rule of index?.rules ?? []) {
    if (!rule.params.short || !rule.line) continue;
    const lines = groups.get(rule.line.ref) ?? [];
    // A LINE POINTS BY ITS RULE'S NUMBER, which the rules index resolves: the section heading said the same
    // thing at three times the length, and that length is what pushed the router out (DEC.DEVEX.AGENT.105).
    lines.push(`- ${rule.line.text} (${rule.id.replace(/^RULE\.DEVEX\./, "")})`);
    groups.set(rule.line.ref, lines);
  }
  if (!groups.size) return "";
  return [SHORT_RULES_HEADING, "", ...[...groups].flatMap(([ref, lines]) => [`**\`${ref}\`**`, ...lines])].join("\n") + "\n";
}

/**
 * The always-loaded index: the ask router, one line for each kind of ask (RULE.DEVEX.AGENT.102).
 *
 * IT IS READ FROM THE REF, NEVER TYPED HERE. `refs/devex/agent/way.md` restates the way chapter and the
 * router, and `restates check` holds it to the book; a copy in this file would be a second home that
 * drifts. The ref sits two folders above this script both in `scripts/events/` and in `dist/events/`,
 * because the installed plugin IS `src/`.
 *
 * EVERYTHING ELSE IS READ ON DEMAND. A lens file is loaded only for the task that calls for it, so a
 * window starts with this index and nothing more. A missing ref costs the index and never the window:
 * the block is dropped and orientation carries on.
 */
export function wayIndex(): string {
  let text: string;
  try { text = read(fileURLToPath(new URL("../../refs/devex/agent/way.md", import.meta.url))); }
  catch { return ""; }
  if (!text) return "";
  const body = text.replace(/<!--[\s\S]*?-->\s*/g, "").trim();
  // THE ROUTER ONLY. The way's seventeen principles are read on asking, so the index carries the one line
  // per kind of ask and says where the rest is.
  const router = body.indexOf("## The ask router");
  if (router < 0) return "";
  return "## The SaaS Plane way, and the ask router\n\n"
    + "The principles are read on asking: `refs/devex/agent/way.md`; a lens, at `refs/devex/agent/lenses/<lens>.md`.\n\n"
    // One level down, so the router sits under the context's own headings rather than beside its title.
    + body.slice(router).replace(/^(#{1,5}) /gm, "#$1 ") + "\n\n";
}

/**
 * The command lines of the `debug` group, one for each action, rendered as `refs/commands.md` renders them (the plugin,
 * the command's words, its usage, then what it does) from the same `commands/debug/` tree. Read once, when the module
 * loads. A tree that cannot be read gives none, and the window still opens.
 */
async function debugCommandLines(): Promise<string[]> {
  const lines: string[] = [];
  try {
    const folder = fileURLToPath(new URL("../commands/debug/", import.meta.url));
    const extension = import.meta.url.endsWith(".mjs") ? ".mjs" : ".ts";
    for (const entry of readdirSync(folder).filter((name) => name.endsWith(extension) && !name.startsWith("_")).sort()) {
      const exported = (await import(pathToFileURL(join(folder, entry)).href)) as { actions?: Record<string, { describe?: string; usage: string; hidden?: boolean }> };
      for (const [action, { describe, usage, hidden }] of Object.entries(exported.actions ?? {})) if (!hidden)
        lines.push(`${usageLine(CORE, commandWords("debug", entry.slice(0, -extension.length), action), usage)} — ${describe ?? ""}`);
    }
  } catch { return []; }
  return lines;
}

const DEBUG_LINES = await debugCommandLines();

/**
 * Where a plugin's own commands are written down, in one line: each plugin's `refs/commands.md`, which the build
 * generates from its commands. Under it, the commands of the `debug` group, one line each, so the window knows how
 * to read its own machinery without a search; the rest of the commands are read on asking.
 */
function commandsRefBlock(): string {
  const line = "Each plugin writes its commands in `refs/commands.md` (spn-devex, spn-apps, spn-surface) — read it before a window's first write of a command.\n\n";
  return DEBUG_LINES.length ? `${line}${DEBUG_LINES.join("\n")}\n\n` : line;
}

type Status = { repos: number; open: Workstream[]; backlog: number; others: number;
                unwired: number; stale: string | null; behind: string | null; late: string[];
                left: string[]; rung: string | null };

/** The folder under the workspace root that holds each workstream's worktree set. */
const WORKTREES = ".worktrees";

/**
 * The sets that outlived their workstream, each as the clause the status line prints: its folder, and
 * why it is left behind and what removes it. A set is left behind when its workstream is in `closed/`,
 * or when no workstream folder carries its name. A window inside a set stands on the set as its root, so
 * the sets are read from the workspace root above it. The closed ones come first, each group by name.
 */
function setsLeftBehind(root: string, streams: Workstream[]): string[] {
  const above = dirname(root);
  const home = basename(above) === WORKTREES ? dirname(above) : root;
  const closed: string[] = [], unnamed: string[] = [];
  for (const folder of listdir(join(home, WORKTREES))) {
    if (!isDir(join(home, WORKTREES, folder))) continue;
    const owner = streams.find((w) => w.folder === folder);
    if (owner?.state === "closed")
      closed.push(`${WORKTREES}/${folder} (${owner.number || folder} is closed: spnutils workspace worktree remove ${owner.number || folder})`);
    else if (!owner)
      unnamed.push(`${WORKTREES}/${folder} (no workstream has this name: git worktree remove, in each repository)`);
  }
  return [...closed, ...unnamed];
}

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/**
 * The ground in one line of counts, which the developer reads. A part that is zero is dropped rather
 * than printed as `0`. A problem never joins it: what is wrong with the ground is the agent's to act
 * on, so it goes on the agent's line (`groundLine`), and a status line that names branches turns back
 * into a dump (DEC.DEVEX.AGENT.105).
 */
export function statusLine(s: Status): string {
  const parts = [plural(s.repos, "repo", "repos")];
  if (s.open.length)
    parts.push(`${plural(s.open.length, "workstream")} open `
      + `(${s.open.map((w) => w.number || w.subject).join(", ")})`);
  if (s.backlog) parts.push(`${s.backlog} in backlog`);
  if (s.others) parts.push(`${plural(s.others, "other window", "other windows")} open here`);
  return parts.join(" · ");
}

/**
 * What is wrong with the ground, as one line only the agent reads: the checkouts behind their base, the
 * unwired repositories, a stale plugin copy, the worktree sets left behind and a rung short of building.
 * The agent says each one when the work reaches it. Empty where nothing is wrong.
 */
export function groundLine(s: Status): string {
  const parts: string[] = [];
  if (s.unwired) parts.push(`${s.unwired} unwired`);
  if (s.stale) parts.push(s.stale);
  if (s.behind) parts.push(s.behind);
  parts.push(...s.late);
  if (s.left.length)
    parts.push(`${plural(s.left.length, "worktree set")} left behind, remove ${s.left.length === 1 ? "it" : "each"}: ${s.left.join(", ")}`);
  if (s.rung) parts.push(s.rung);
  return parts.length ? `Ground to act on, said only when the work reaches it: ${parts.join(" · ")}.` : "";
}

/**
 * Every ancestor of this process. The hook runs UNDER a session, so without this the session asking
 * the question counts itself as somebody else working here.
 */
function ownChain(): Set<number> {
  const chain = new Set<number>();
  let pid = process.pid;
  for (let i = 0; i < 12; i += 1) {
    chain.add(pid);
    let out: string;
    try { out = execFileSync("ps", ["-o", "ppid=", "-p", String(pid)], { encoding: "utf8", timeout: 2000 }).trim(); }
    catch { break; }
    if (!/^\d+$/.test(out) || Number(out) <= 1) break;
    pid = Number(out);
  }
  return chain;
}

/**
 * How many other Claude sessions are live under this workspace right now.
 *
 * A session announces itself nowhere on disk, so the honest check is the running one: which `claude`
 * processes are alive, and which of those are working below this root. It answers for the workspace
 * rather than for one workstream — the conservative direction, since it withholds the offer to resume
 * more often than it should and never less.
 *
 * `comm` rather than the full command line, deliberately: a process listing that prints arguments
 * prints whatever a developer typed beside them.
 */
function sessionsHere(root: string): number {
  try {
    const mine = ownChain();
    const listing = execFileSync("ps", ["-eo", "pid=,comm="], { encoding: "utf8", timeout: 3000 });
    let others = 0;
    for (const line of listing.split("\n")) {
      const parts = line.trim().split(/\s+(.+)/);
      if (parts.length < 2 || !/^\d+$/.test(parts[0])) continue;
      const pid = Number(parts[0]);
      if (mine.has(pid) || basename(parts[1].trim()) !== "claude") continue;
      let cwd: string;
      try { cwd = execFileSync("lsof", ["-a", "-p", String(pid), "-d", "cwd", "-Fn"], { encoding: "utf8", timeout: 3000 }); }
      catch { continue; }
      for (const entry of cwd.split("\n"))
        if (entry.startsWith("n")) {
          let real: string;
          try { real = realpathSync(entry.slice(1)); } catch { real = entry.slice(1); }
          if (real.startsWith(root)) { others += 1; break; }
        }
    }
    return others;
  } catch { return 0; }                             // never cost a window
}

/**
 * The last thing a session says before you type.
 *
 * Two offers and no menu: the open question you arrived with, and — only when exactly one workstream
 * is open — the standing one, by name. Two open workstreams would make naming one a choice on your
 * behalf, which is the thing this script refuses to do.
 *
 * The standing offer is withheld the moment another session is live under this root. Two windows on
 * one workstream is how an approach page grows two authors, and a cheap check is worth more than the
 * convenience it costs.
 */
function closingLines(streams: Workstream[], others: number, who: string | null = null): string[] {
  const ask = `So${who ? `, ${who}` : ""} — what are we building today?`;
  const openNow = streams.filter((w) => w.state === "open");
  if (openNow.length !== 1) return ["", ask, ""];
  const only = openNow[0];
  const name = [only.number, only.subject].filter(Boolean).join(" ");
  const offer = others
    ? `${name} is open, but ${others} other session${others > 1 ? "s are" : " is"} open in this ` +
      `workspace. I will not touch it unless you ask me to.`
    : `Or ask me to continue ${name}, and I will start where we stopped.`;
  return ["", ask, "", ...wrap(offer, 84), ""];
}

export const MIGRATIONS_HEADING = "### Plugin migrations — before any other work";

/**
 * The plugin's migrations the workspace's ledger does not hold, for the agent alone and once: a
 * window's start is where they are compared, and what is pending runs before anything the prompt
 * asks (01-plugins.md § Release migrations).
 * Nothing where nothing waits, and nothing a broken read could cost the window.
 */
export function migrationLines(root: string): string[] {
  let found: string[] = [];
  try { found = windowStartLines(root, MIGRATIONS); } catch { return []; }
  if (!found.length) return [];
  return [MIGRATIONS_HEADING, "",
    "Each one runs before anything the prompt asks, in id order. Say so in one line under the status line, then apply it.", "",
    ...found, ""];
}

/**
 * Each go of the open ARC-SHAPED workstreams that has a part not landed (a workstream of records keeps its orders as records: `workstream go plan <workstream>` prints their release plan and `workstream order report write <order-id> <report.md>` folds a report; this reads no record), read from the lead arc's `go.json`: its parts
 * running, held, waiting (with what they wait on) and ready to launch, the running parts whose report sits beside the brief waiting to be folded,
 * and the next step. `only` keeps the workstreams of one window; a plan that cannot be read is left out. `started` keeps
 * the goes one window started or was handed (`<workstream>/<lead>`, or `<workstream>/*`): ANOTHER WINDOW'S GO ON THE SAME
 * WORKSTREAM IS NOT THIS WINDOW'S NEXT STEP.
 */
export function goStandings(root: string, only: Set<string> | null = null, started: Set<string> | null = null): Array<{ workstream: string; lead: string; scope: string[];
  running: string[]; held: string[]; ready: string[]; waiting: Array<{ id: string; on: string }>; unfolded: string[]; next: string }> {
  const out: ReturnType<typeof goStandings> = [];
  const open = workstreamsDir(root, "open");
  for (const name of listdir(open).sort()) {
    const ws = join(open, name);
    if (!isDir(ws) || (only && !only.has(name))) continue;
    for (const lead of arcIdsOf(ws)) {
      let plan;
      if (started && !started.has(`${name}/${lead}`) && !started.has(`${name}/*`)) continue;
      try { plan = readGo(ws, lead); } catch { continue; }
      if (!plan || plan.parts.every((part) => GO_PART_SETTLED.has(part.state))) continue;
      const orders = join(notesDirOf(ws, lead), "orders");
      const ids = (state: string) => plan.parts.filter((part) => part.state === state).map((part) => part.id);
      const running = ids("running");
      const unfolded = running.filter((id) => isFile(join(orders, `${id}.report.md`)));
      const launchable = readyParts(plan);
      const ref = `${name}/${lead}`;
      const first = launchable[0];
      const next = unfolded.length
        ? `fold the report of ${unfolded[0]}: \`spn-devex workstream report write ${name} notes/${lead}/orders/${unfolded[0]}.report.md\`.`
        : ids("held").length
          ? `derive the plan again with \`spn-devex workstream go write ${ref} --scope ${plan.scope.join(",")}\`.`
          : first && (first.pass === "BASELINE" || first.pass === "FULL_RUN")
            ? `\`spn-devex workstream go start ${ref} ${first.id}\`, then run the repository's whole suite.`
            : first && first.pass === "RELEASE"
              ? `release ${first.repo}.`
              : first
                ? `launch the brief of ${first.id}: \`notes/${lead}/orders/${first.id}.md\`.`
                : running.length
                  ? `wait for ${running.join(", ")}, then fold each report with \`spn-devex workstream report write\`.`
                  : `\`spn-devex workstream go show ${ref}\`.`;
      const waiting = plan.parts.filter((part) => part.state === "waiting").map((part) => ({ id: part.id, on: part.waitingOn ?? "something outside the window" }));
      out.push({ workstream: name, lead, scope: plan.scope, running, held: ids("held"), ready: launchable.map((part) => part.id), waiting, unfolded, next });
    }
  }
  return out;
}

/** How many running gos the session start names one line each; the rest are a count and the command that lists them. */
export const GOS_NAMED = 3;

/** The session start's lines for the running gos: one for each, inside the session start's limit. */
export function goLines(root: string, named: number = GOS_NAMED, only: Set<string> | null = null): string[] {
  let gos: ReturnType<typeof goStandings> = [];
  try { gos = goStandings(root, only); } catch { return []; }
  const recorded = recordGoLines(root);
  if (!gos.length) return recorded.length ? [...recorded, ""] : [];
  const listed = (label: string, ids: string[]) => (ids.length ? `${label} ${ids.slice(0, 4).join(", ")}${ids.length > 4 ? ` and ${ids.length - 4} more` : ""}` : "");
  const lines = gos.slice(0, named).map((go) => `Go ${go.workstream}/${go.lead}: ` +
    ([listed("running", go.running), listed("held", go.held), listed("ready", go.ready)].filter(Boolean).join(" · ") || "nothing ready yet") +
    `. Next: ${go.next}`);
  if (gos.length > named) lines.push(`And ${gos.length - named} more running, each shown by \`spn-devex workstream go show\`.`);
  return [...lines, ...recorded, ""];
}

/** The go of each workstream of records under way, one line each (RULE.DEVEX.WORKSPACE.813): its orders running, held and ready, and the command that plans it. */
export function recordGoLines(root: string): string[] {
  try {
    const records = startRecords(root);
    const listed = (label: string, ids: string[]) => (ids.length ? `${label} ${ids.slice(0, 4).join(", ")}${ids.length > 4 ? ` and ${ids.length - 4} more` : ""}` : "");
    return (records ? recordGos(records) : []).slice(0, GOS_NAMED).map((go) => `Go ${go.workstream}: ` +
      `${[listed("running", go.running), listed("held", go.held), listed("ready", go.ready)].filter(Boolean).join(" · ")}. Plan: \`spn-devex workstream go plan ${go.workstream}\``);
  } catch { return []; }
}

/**
 * One line counting the open orders behind the installed spn-devex, unversioned or citing a runbook changed since, with the command that
 * names each (RULE.DEVEX.WORKSPACE.779); none where every open order is current.
 */
export function ordersBehindLine(root: string): string[] {
  let count = 0;
  try {
    const folders = workstreamsOf(root, ["open"]).flatMap((ws) => arcIdsOf(ws).map((arc) => join(notesDirOf(ws, arc), "orders")));
    count = behindOrders(folders, installedVersion(), loadRunbooks()).length;
  } catch { return []; }
  return count ? [`${count} open order${count === 1 ? " is" : "s are"} behind the installed plugins: \`spn-devex workstream go check <workstream>/<arc>\` names each, to bring up to date before its next step (RULE.DEVEX.WORKSPACE.779).`, ""] : [];
}

/** The todo list of each OPEN workstream of the dataset, short, on every start and so after every compaction (RULE.DEVEX.WORKSPACE.813); none where no dataset stands beside the workspace. */
export function todoLinesOf(root: string): string[] {
  try {
    const records = startRecords(root);
    return records ? todoStartLines(records) : [];
  } catch { return []; }
}

/** How many standing directions the session start quotes, and how long each line may run, so the start stays inside its ceiling. */
export const STANDING_NAMED = 8;
const STANDING_WIDTH = 180;

/**
 * THE DEVELOPER'S STANDING DIRECTIONS, READ BEFORE ANYTHING ACTS (RULE.DEVEX.WORKSPACE.783). For each open workstream of the older format, the newest
 * handover under `notes/<arc>/work/handover*.md` is read for its section whose heading names the standing directions, and its bullets,
 * the developer's quoted words, are printed under one heading naming the file. None where no handover carries the section. For each open
 * workstream of records, its answered decisions that need no work are printed (`standingLines`).
 */
export function standingDirectionLines(root: string, named: number = STANDING_NAMED, only: Set<string> | null = null): string[] {
  const out: string[] = [];
  try {
    const records = startRecords(root);
    for (const one of records ? (all(records, "workstream") as any[]).filter((ws) => ws.status === "OPEN" && ws.isActive !== false) : []) {
      const lines = standingLines(records!, one.id);
      if (lines.length) out.push(`Standing directions for ${one.id}, its answered decisions that need no work — read before acting (RULE.DEVEX.WORKSPACE.783):`, ...lines);
    }
  } catch { /* a dataset that cannot be read costs the session start nothing */ }
  let workstreams: string[] = [];
  try { workstreams = workstreamsOf(root, ["open"]); } catch { return out; }
  for (const ws of workstreams) {
    if (only && !only.has(basename(ws))) continue;
    const handovers: Array<{ file: string; at: number }> = [];
    for (const arc of arcIdsOf(ws)) {
      const work = join(notesDirOf(ws, arc), "work");
      let names: string[] = [];
      try { names = readdirSync(work).filter((name) => /^handover.*\.md$/.test(name)); } catch { continue; }
      for (const name of names) {
        try { handovers.push({ file: join(work, name), at: statSync(join(work, name)).mtimeMs }); } catch { /* gone */ }
      }
    }
    const newest = handovers.sort((a, b) => b.at - a.at)[0];
    if (!newest) continue;
    const lines = readFileSync(newest.file, "utf8").split("\n");
    const start = lines.findIndex((line) => /^##\s.*standing directions/i.test(line));
    if (start < 0) continue;
    const bullets: string[] = [];
    for (const line of lines.slice(start + 1)) {
      if (/^##\s/.test(line)) break;
      if (/^\s*-\s+/.test(line)) bullets.push(line.trim().replace(/^-\s+/, ""));
    }
    if (!bullets.length) continue;
    out.push(`Standing directions for ${basename(ws)}, quoted in ${relative(root, newest.file)} — read before acting (RULE.DEVEX.WORKSPACE.783):`);
    for (const bullet of bullets.slice(0, named)) out.push(`  - ${bullet.length > STANDING_WIDTH ? `${bullet.slice(0, STANDING_WIDTH - 1)}…` : bullet}`);
    if (bullets.length > named) out.push(`  and ${bullets.length - named} more in that file`);
    out.push("");
  }
  return out;
}

/** How many parked suggestions the start names; the rest are counted, so the lines stay inside the start's ceiling. */
const PARKED_NAMED = 3;
/** The longest title the start shows for a parked suggestion. */
const PARKED_TITLE = 60;

/** The same lines for the workstreams of records: a PARKED suggestion whose newest parking carries the mark, which stands on its event line. */
function recordParked(root: string): string[] {
  const records = startRecords(root);
  if (records === null) return [];
  const open = new Set(openRecordWorkstreams(records).map((one) => String(one.id)));
  return (allRecords(records, "decision") as any[]).filter((one) => one.status === "PARKED" && one.kind === "SUGGESTION" && one.isActive !== false && open.has(String(one.workstreamId))).flatMap((one) => {
    let events: any[] = [];
    try { events = readFileSync(join(records, "workstreams-decision", String(one.id), "events.jsonl"), "utf8").split("\n").filter(Boolean).map((line) => JSON.parse(line)); } catch { return []; }
    if (events.filter((line) => line.what === "parked").at(-1)?.changesWork !== true) return [];
    const title = String(one.title ?? "").replace(/\s+/g, " ").trim();
    return [`Parked, changes your work: ${String(one.workstreamId).padStart(3, "0")} S${one.id} "${title.length > PARKED_TITLE ? `${title.slice(0, PARKED_TITLE - 1)}…` : title}"`];
  });
}

/**
 * One line for each suggestion parked with the mark that it changes how the developer works (035 Q34), in the workstreams
 * that are open, until it is decided or dropped. A suggestion without the mark is not shown.
 */
export function parkedLines(root: string, named: number = PARKED_NAMED): string[] {
  const found: string[] = [...recordParked(root)];
  let base: string;
  try { base = workstreamsDir(root, "open"); } catch { base = ""; }
  for (const folder of base ? listdir(base) : []) {
    let text = "";
    try { text = readFileSync(join(base, folder, "suggestions.jsonl"), "utf8"); } catch { continue; }
    for (const line of text.split("\n")) {
      if (!line.trim()) continue;
      let one: Record<string, unknown>;
      try { one = JSON.parse(line); } catch { continue; }
      if (String(one.state ?? one.status ?? "").toLowerCase() !== "parked" || one.changesWork !== true) continue;
      const title = String(one.title ?? "").replace(/\s+/g, " ").trim();
      found.push(`Parked, changes your work: ${numbered(folder)[0] || folder} S${String(one.id).replace(/^s/, "")} "${title.length > PARKED_TITLE ? `${title.slice(0, PARKED_TITLE - 1)}…` : title}"`);
    }
  }
  if (!found.length) return [];
  const lines = found.slice(0, named);
  if (found.length > named) lines.push(`And ${found.length - named} more parked, each in its workstream's suggestions.jsonl.`);
  return [...lines, ""];
}

/**
 * The session's opening, as two strings: `message` is the developer's pane — the welcome and one
 * status line — and `context` is what the agent reads — the same, then the tables, the closing
 * question and the note. `whole` is false where the window continues one (a compaction or a resume): the start is then the status line and the
 * one Go line, and the welcome is left out.
 */
export function orient(root: string, cwd: string, whole = true, now: number = Date.now()): [message: string, context: string] {
  const repos: Repo[] = members(root).map(([name, path]) => {
    const { world, stack, pins } = lawOf(path);
    const want = expectedPlugins(world);
    const have = enabledPlugins(path);
    return { name, path, world, stack, pins, want, have,
             wired: want.every((p) => have.has(p)), nodes: countNodes(path, world) };
  });
  const who = developerName();
  const governed = repos.filter((r) => r.world);
  const streams = workstreams(root);
  const [level, why] = rung(governed);
  // THE WELCOME'S WORDS ARE KEPT IN THE CODE, as the DevEx agent construct's § The welcome opens states them, and the plugin reads
  // no message from a repo or the book at run time: a partner's workspace holds no book, so a banner read from it would render
  // empty for the reader who needs it most. Everything below the welcome is discovered, and the welcome alone is declared here.
  const firstVisit = streams.length === 0;
  const builder = isBuilderWorkspace(root);
  const greeting = welcome(who, firstVisit, builder);
  const clean = (lines: string[]) => lines.map((line) => line.replace(/[ \t]+$/, "")).join("\n");

  // DAY 0 LASTS UNTIL THE FIRST PRODUCT HAS A REPOSITORY. `workspace init` makes the organization's own repositories, so a
  // workspace with those and no workstream has started nothing yet, and one whose organization workstream is open is still on
  // its way there. A folder of an estate alone, or of a product, is somebody's ordinary work.
  const ownOnly = governed.some((r) => r.world === "DEVEX") && governed.every((r) => OWN_WORLDS.includes(r.world ?? ""));
  const started = !governed.length || ownOnly ? streams.find((s) => s.state === "open" && s.subject === FIRST_SUBJECT) : undefined;
  if (!governed.length || started || (ownOnly && !streams.length)) {
    // A PARTNER ARRIVES MINTED. The plugins reach a folder through the floor `workspace init` writes, so offering to run it
    // again reads as if their own command did nothing. An empty folder is one where the plugins sit at user scope.
    const minted = governed.length > 0 || (isDir(join(root, DEVEX)) && isWorkspaceDevex(readdirSync(join(root, DEVEX))));
    const message = clean(greeting) + "\n" + WELCOME_SPACER + "\n" +
      (started
        ? `You started your platform here, and workstream ${started.number}, the organization and its first product, is still open. ` +
          "Everything you answered is kept.\n\n" +
          "I will read what you already said, tell you where we stopped, and go on from there. Nothing you decided is asked again.\n\n" +
          "Shall we carry on?\n"
        : (minted
            ? "Your workspace is set up, and nothing is planned in it yet.\n\n"
            : "This folder is empty, which is a good place to start.\n\n") +
          "Which would you like?\n\n" +
          "1. **Start a new platform.** We talk about your organization and your first product, and I write down what we agree as we go.\n" +
          "2. **Join a platform your team already has.** I bring its repositories here and show you what is open.\n" +
          "3. **Look around first.** I show you what is here and create nothing.\n");
    const note = "\n---\nDay-0 mode: no product has a repository under " + root + ". There is no code to read, " +
      "so do not orient — open your first reply with the welcome above, word for word and whole, whatever the prompt, then " +
      "load the `bootstrap` skill and walk it. " +
      (started
        ? `Before you say anything, read \`spn-devex workstream layout show ${Number(started.number)}\` and ` +
          `\`spn-devex workstream show ${Number(started.number)}\`. Go on at the first section with no answer, and never ask again for one that has it.\n`
        : "Run nothing until they choose; looking around is a real answer. For a new platform, " +
          (minted
            ? "`spnutils workspace init` has already run, so do not run it again; "
            : "`spnutils workspace init` comes first; ") +
          "`workstream open` then opens 001 before the first answer has to be kept.\n");
    return [message, fitSessionStart(WELCOME_LEAD + "\n\n" + message + note + "\n", startParts())];
  }

  const settings = readJson(join(root, ".claude", "settings.json")) ?? {};
  const floor = Object.entries(settings.enabledPlugins ?? {}).filter(([, on]) => on).map(([k]) => k);
  const plugins = [...new Set(floor.map((k) => k.split("@")[0]))].sort();
  const cache = plugins.length ? cacheState(root, plugins) : null;
  const behind = loadedBehind();
  const others = sessionsHere(root);
  const ground: Status = {
    repos: repos.length,
    open: streams.filter((w) => w.state === "open"),
    backlog: streams.filter((w) => w.state === "backlog").length,
    others,
    unwired: repos.filter((r) => !r.wired).length,
    stale: cache?.startsWith("cache stale") ? cache : null,
    behind: behind ? `this window runs ${behind.plugin} ${behind.loaded}, ${behind.newest} is installed` : null,
    late: lateClauses(repos.flatMap((r) => lateBranch(r.name, r.path) ?? [])),
    left: setsLeftBehind(root, streams),
    // Building (rung 3) is an ordinary session, and an ordinary session says nothing about its rung.
    rung: level < 3 ? `rung ${level}: ${why}` : null,
  };
  // THE CLOCK LINE GOES UNDER THE STATUS LINE of a whole welcome, and only where the workspace names the developer's clock.
  // The welcome's own lines and the stop check that holds the first reply to them are unchanged.
  const clock = whole ? clockLine(root, who, now) : null;
  // THE FORM FOLLOWS THE VISIT: a first visit is the whole welcome, a return is the heading, the status line and the clock line, and
  // a return after 6 hours or more carries since when in its heading, so the clock line is not said twice and the catch-up the agent
  // writes goes between the heading and the status line. A handover opens the fourth form, which only the agent can tell from the prompt.
  const heading = !firstVisit && clock?.catchUp ? welcome(who, false, builder, clock.since ?? null) : greeting;
  const clockUnder = clock && !(clock.catchUp && !firstVisit) ? ["", clock.line] : [];
  const message = whole
    ? clean(firstVisit ? [...heading, WELCOME_SPACER, statusLine(ground), ...clockUnder] : [...heading, "", statusLine(ground), ...clockUnder])
    : statusLine(ground);

  // THE GROUND IS READ ON ASKING. The members, their law, the wiring and every workstream are one command
  // away (`spnutils workspace status`), and no first reply needs them: a window carries what the first
  // reply needs and nothing else (RULE.DEVEX.AGENT.105).
  const lines: string[] = [];
  if (clock?.catchUp)
    lines.push("The developer was away: between the heading and the status line, give the catch-up as a list — what landed ✅, what is running ⏳, what needs the developer ❓ — before anything else.", "");
  const problems = groundLine(ground);
  if (problems) lines.push(problems, "");
  if (behind)
    lines.push(`⚠ this window loaded \`${behind.plugin} ${behind.loaded}\` and \`${behind.newest}\` is installed — ` +
      "it keeps the copy it started with, so take a fresh window before trusting a skill, a brief or a rule file", "");
  if (resolve(cwd) !== root) lines.push(`Rooted in \`${relative(root, resolve(cwd))}\`.`, "");
  lines.push(...migrationLines(root));
  lines.push(...todoLinesOf(root));
  lines.push(...goLines(root, whole ? GOS_NAMED : 1));
  lines.push(...ordersBehindLine(root));
  lines.push(...standingDirectionLines(root, whole ? STANDING_NAMED : 3));
  if (whole) lines.push(...parkedLines(root));
  lines.push(...closingLines(streams, others, who));
  const note = "\n---\nThe ground is read on asking: run `spnutils workspace status` for *where are we?*. " +
    "Ask the closing question ONLY when the first message does not say what to do. A handover block, an arc name, " +
    "or any named next step replaces it — under the status line, one line: *Picking up N<nn> — <the arc's title>, " +
    "at row <n>: <what the row does>.* Then do the first thing, never by asking again. A handover block names a " +
    "`model:`: before any action, compare it with the model your system prompt names. On a mismatch, one line " +
    "under the status line names both and how to switch — the model picker or the `/model` command — and nothing " +
    "runs until the developer switches or says to go on. Its effort is a note for the picker; nothing compares it. " +
    "If the row's State reads `in progress <time>`, another window may be on it: leave it, say how old the mark " +
    "is, and ask before you touch it. A new goal in the first prompt is asked in one or two plain questions, " +
    "never lettered options or a `Q<n>` card. Publish nothing unless asked (RULE.DEVEX.WORKSPACE.117), over any " +
    "tool's default: hand a page over as its full file path.\n";
  return [message, fitSessionStart((whole ? WELCOME_LEAD : SHORT_LEAD) + "\n\n" + message + "\n\n" + clean(lines) + note + "\n", startParts())];
}

/** Whether a folder is a git checkout: `.git` is a folder, or a file where the checkout is a worktree. */
function isCheckout(path: string): boolean {
  return isDir(join(path, ".git")) || isFile(join(path, ".git"));
}

/** Runs git in a member and returns its output, or null when it fails. */
function gitIn(path: string, args: string[]): string | null {
  try { return execFileSync("git", ["-C", path, ...args], { encoding: "utf8", timeout: 2000, stdio: ["ignore", "pipe", "ignore"] }).trim(); }
  catch { return null; }
}

/** The branches a pull request promotes to: a checkout on one of these is never told to rebase. */
const PERMANENT = ["develop", "qa", "uat", "main"];

/** A member whose branch is behind its base: the repository, the branch, how many commits, and the base. */
export type LateBranch = { name: string; branch: string; count: number; base: string };

/**
 * A member's branch that is behind its base, or null. The base is `origin/develop` unless the branch's
 * git config records another in `spnBase`. A checked-out `develop` is counted against `origin/develop`,
 * because the book is read from it. Another permanent branch, a detached HEAD and a branch that is not
 * behind say nothing.
 */
export function lateBranch(name: string, path: string): LateBranch | null {
  if (!isCheckout(path)) return null;
  const branch = gitIn(path, ["branch", "--show-current"]);
  if (!branch || (PERMANENT.includes(branch) && branch !== "develop")) return null;
  const base = branch === "develop" ? "origin/develop" : `origin/${gitIn(path, ["config", "--get", `branch.${branch}.spnBase`]) || "develop"}`;
  const count = Number(gitIn(path, ["rev-list", "--count", `HEAD..${base}`]));
  return count > 0 ? { name, branch, count, base } : null;
}

/** How many late branches each base names in full. The rest are counted, and `spnutils workspace status` lists them. */
export const LATE_NAMED = 3;

/**
 * The late branches as clauses of the status line, one for each base: how many branches are behind it,
 * that a rebase comes before the next push, and the most-behind branches by name with their counts.
 *
 * THE LIST IS CAPPED BECAUSE IT GROWS WITH THE WORKSPACE, AND THE SESSION-START TEXT MAY NOT. Every
 * member on a branch behind its base used to add its own clause of about a hundred bytes, the rebase
 * sentence repeated in each. A worktree set holds a member for every worktree, and sixteen of them
 * behind took this text past the 8 KB every window pays for on every turn (RULE.DEVEX.AGENT.105). So the
 * sentence is said once for each base, and past the first few the branches are a count and the command
 * that lists them all, which is where the ground is read on asking.
 */
export function lateClauses(late: LateBranch[]): string[] {
  const order = (a: LateBranch, b: LateBranch) => b.count - a.count || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0);
  const more = (count: number) => (count > LATE_NAMED ? ` and ${count - LATE_NAMED} more, listed by \`spnutils workspace status\`` : "");
  // A MEMBER ON DEVELOP IS PULLED, NEVER REBASED, and before the book is read: its rule ids may be ones origin has changed.
  const develop = late.filter((l) => l.branch === "develop").sort(order);
  const pull = develop.length
    ? [`${develop.length} ${develop.length === 1 ? "member" : "members"} on develop behind origin/develop, pull before reading the book: ` +
       develop.slice(0, LATE_NAMED).map((l) => `${l.name} by ${l.count}`).join(", ") + more(develop.length)]
    : [];
  const branches = late.filter((l) => l.branch !== "develop");
  const bases = [...new Set(branches.map((l) => l.base))].sort();
  return [...pull, ...bases.map((base) => {
    const behind = branches.filter((l) => l.base === base).sort(order);
    const named = behind.slice(0, LATE_NAMED).map((l) => `${l.name} ${l.branch} by ${l.count}`).join(", ");
    return `${behind.length} ${behind.length === 1 ? "branch" : "branches"} behind ${base}, rebase before the next push: ${named}`
      + more(behind.length);
  })];
}

/** The longest the session start waits for the members' remotes. */
export const FETCH_BUDGET_MS = 5000;

/**
 * Fetches every member's origin, all at once, and gives up on whatever has not answered when the budget is
 * spent. A fetch that fails, hangs or has no remote costs the window nothing: the clause it would have
 * fed is simply not there.
 */
export function fetchMembers(paths: string[]): Promise<void> {
  const env = { ...process.env, GIT_TERMINAL_PROMPT: "0" };
  const running = paths.filter(isCheckout).map((path) => new Promise<void>((done) => {
    try {
      const child = spawn("git", ["-C", path, "fetch", "--quiet", "--no-tags", "origin"],
        { env, stdio: "ignore", timeout: FETCH_BUDGET_MS, killSignal: "SIGKILL" });
      child.on("error", () => done());
      child.on("close", () => done());
    } catch { done(); }
  }));
  return Promise.all(running).then(() => undefined);
}

/**
 * The chat blocks a reply is composed from (RULE.DEVEX.AGENT.260), read from the ref that restates them, or an empty string.
 *
 * THEY ARE THEIR OWN SESSION-START HOOK, run as `--chat-blocks`. The start above is near the harness's ceiling for one hook's
 * output, and its hook does not run after a compaction, so a part added to it would push another out and go with the summary.
 */
export function chatBlocks(): string {
  try { return read(fileURLToPath(new URL("../../refs/devex/workspace/docs/replies/blocks.md", import.meta.url))).replace(/<!--[\s\S]*?-->\s*/g, "").trim(); }
  catch { return ""; }
}

/** The most characters the context after a compaction holds, beside the chat blocks. */
export const AFTER_COMPACT_CEILING = 2_000;

/** A section's lines, each clipped, as many as its budget holds; `more` says where the rest is read. */
function within(lines: string[], budget: number, more: string, width = 130): string[] {
  const out: string[] = [];
  let used = 0;
  for (const line of lines.filter((one) => one.trim())) {
    const short = line.length > width ? `${line.slice(0, width - 1)}…` : line;
    if (used + short.length + 1 > budget) return [...out, more];
    out.push(short);
    used += short.length + 1;
  }
  return out;
}

/** The open questions: a question card of a workstream this window works on, and an open question of an open workstream of records. */
function openQuestions(root: string, mine: string[], records: string | null, ids: Set<string>): string[] {
  const out: string[] = [];
  for (const name of mine) for (const one of readJsonl(join(workstreamsDir(root, "open"), name, "questions.jsonl")) as Array<Record<string, unknown>>)
    if (String(one.status ?? one.state ?? "").toLowerCase() === "open") out.push(`- ${name.split("-")[0]} Q${String(one.id).replace(/^q/i, "")} ${String(one.title ?? one.question ?? "")}`);
  for (const one of records ? (all(records, "decision") as any[]) : [])
    if (ids.has(one.workstreamId) && one.isActive !== false && one.status === "OPEN" && one.kind === "QUESTION") out.push(`- ${decisionName(one)} ${one.title || one.words}`);
  return out;
}

/**
 * WHERE THE WINDOW STANDS, SAID AGAIN AFTER A COMPACTION: a summary drops the plan. It names the open workstreams, the todo list and the rule to read it
 * first (RULE.DEVEX.WORKSPACE.813, .814), the running go and its next step, the open questions and the standing directions. No welcome and no greeting.
 * A window with no workstream is told nothing.
 */
export function afterCompaction(root: string, session: string | undefined): string {
  try {
    const mine = windowWorkstreams(root, session);
    const only = new Set(mine);
    const records = startRecords(root);
    const recorded = records ? (all(records, "workstream") as any[]).filter((ws) => ws.status === "OPEN" && ws.isActive !== false) : [];
    if (!mine.length && !recorded.length) return "";
    const section = (title: string, lines: string[]) => (lines.length ? [title, ...lines] : []);
    return [
      "## After the compaction: where this window stands",
      ...within([`Open workstreams: ${[...mine, ...recorded.map((ws) => `${ws.id} ${ws.name ?? ""}`)].join(", ")}`], 200, "", 190),
      "Read the todo list whole before a status, a \"ready\" or a next step; a decision stands in it before the reply ends (RULE.DEVEX.WORKSPACE.813, .814).",
      ...within(todoLinesOf(root), 560, "- more: `spn-devex workstream todo <workstream>`"),
      ...within(goLines(root, 1, only), 200, "", 190),
      ...section("Open questions:", within(openQuestions(root, mine, records, new Set(recorded.map((ws) => ws.id))), 220, "- more: the workstream's cards")),
      ...within(standingDirectionLines(root, 10, only), 600, "  more: the newest handover, or `spn-devex workstream decision list <workstream> --state answered`", 110),
    ].filter(Boolean).join("\n");
  } catch { return ""; }
}

if (runAlone("orientation.ts") && process.argv.includes("--after-compact")) {
  const payload = readPayload();
  const root = workspaceRootOf(payload.cwd || process.cwd());
  // A COMPACTION DROPS WHAT THE WINDOW HAD READ, so the told mark clears and a note said before it is said again (MKT.HOOKS.496).
  try { clearTold(root, payload.session_id); } catch { /* a mark that cannot be cleared costs a note, never the context */ }
  const context = afterCompaction(root, payload.session_id);
  if (context) console.log(JSON.stringify({ hookSpecificOutput: { hookEventName: "SessionStart", additionalContext: context } }));
  process.exit(0);
}

if (runAlone("orientation.ts") && process.argv.includes("--chat-blocks")) {
  const context = chatBlocks();
  if (context) console.log(JSON.stringify({ hookSpecificOutput: { hookEventName: "SessionStart", additionalContext: context } }));
  process.exit(0);
}

if (runAlone("orientation.ts")) {
  const stdinMode = process.argv.includes("--stdin");
  let cwd = process.cwd();
  let payload: Payload = {};
  if (stdinMode) {
    payload = readPayload();
    cwd = payload.cwd || cwd;
  } else {
    const args = process.argv.slice(2).filter((a) => !a.startsWith("-"));
    if (args.length) cwd = args[0];
  }
  // `SessionStart` runs once, so its whole run is the useful number. `PreToolUse` is the hot path and
  // times per check instead.
  const started = performance.now();
  begin({ script: "spn-devex", event: "SessionStart", tool: null, session: payload.session_id ?? null, ...tagsOf(payload),
          // THE LOADED PLUGIN'S VERSION rides on this run's row alone (MKT.HOOKS.471); null where the plugin runs from source.
          pluginVersion: loadedVersion(),
          process: { group: "events", action: "orientation" } }, cwd);
  let result: [string, string] | null = null;
  try {
    const root = workspaceRootOf(cwd);
    sweepSessions(root);
    await fetchMembers(members(root).map(([, path]) => path));
    // The whole welcome goes out to every new window; a compaction or a resume continues one and is short. A hand run is whole.
    const whole = !stdinMode || welcomeDue((payload as Payload & { source?: string }).source);
    result = orient(root, cwd, whole);
    // WHICH WELCOME WENT OUT, noted in the window so the Stop hook holds the first reply to the whole one only where it was sent.
    if (stdinMode) noteWelcome(root, payload.session_id, whole ? "whole" : "short");
    // A COMPACTION OR A RESUME DROPS WHAT THE WINDOW HAD READ, so the told mark clears and a note said before it is said again (MKT.HOOKS.496).
    if (stdinMode && !welcomeDue((payload as Payload & { source?: string }).source)) clearTold(root, payload.session_id);
  }
  catch (err) {
    if (!stdinMode) console.error(`orientation unavailable: ${err}`);
  }
  // What the session start put into the context is the words the agent reads.
  const told = result ? Buffer.byteLength(result[1]) : null;
  record({ group: "orientation", action: "orientation" }, performance.now() - started, null, told === null ? "pass" : "note", told);
  end(null, false, { verdict: told === null ? "pass" : "note", out: told });
  if (result) {
    const [message, context] = result;
    if (stdinMode)
      // `systemMessage` is the developer's pane: the welcome and one status line. `additionalContext`
      // is what the agent reads and acts on: the same, then the tables and the note.
      console.log(JSON.stringify({ systemMessage: message,
        hookSpecificOutput: { hookEventName: "SessionStart", additionalContext: context } }));
    else console.log(context);
  }
  process.exit(0);
}
