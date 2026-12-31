// A throwaway workspace on disk, so a gate can be run against a state this workspace is not in.
// Built fresh per run in a temporary folder, never inside a real workspace — the real workstreams
// stay untouched, and no run depends on another run's leftovers.
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { appendFileSync, mkdirSync, mkdtempSync, readdirSync, realpathSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { bindNamed, recordWrites } from "../../src/scripts/lib/window.ts";
import { LEDGER, PLUGIN_NAME } from "../../src/scripts/lib/migration.ts";
import { MIGRATIONS } from "../../src/scripts/lib/migrations/index.ts";

/**
 * The ledger of a workspace that has applied every migration this plugin ships. A fixture is a
 * workspace of today, so a case about another check never hears that one is pending — even where it
 * keeps an arc in the old shape on purpose, to prove a check that still reads that shape.
 */
export const LEDGER_APPLIED = MIGRATIONS.map((migration) => JSON.stringify({ plugin: PLUGIN_NAME, id: migration.id,
  version: migration.version, at: "2026-10-18T10:00+05:30", by: "fixture", how: "agent" })).join("\n") + "\n";

export const BASE = realpathSync(mkdtempSync(join(tmpdir(), "spn-devex-fixtures-")));
process.on("exit", () => rmSync(BASE, { recursive: true, force: true }));

/**
 * @param name      folder under fixtures/
 * @param files     { "relative/path": "contents" } — folders are created as needed
 * @param folders   extra empty folders to create
 * @param migrated  false leaves the migrations ledger out, for a case about a migration
 */
/**
 * EVERY FIXTURE WORKSTREAM SAYS WHAT IT IS FOR (RULE.DEVEX.WORKSPACE.623): one that keeps arcs as data gets a `noKpi` `value.json`, and the `value` line on its first arc's
 * log that says a command wrote it, unless the fixture brings its own file.
 */
function withValue(files) {
  const held = { ...files };
  const text = `${JSON.stringify({ kpis: [], noKpi: "the probe", why: "the probe", arcs: {} }, null, 2)}\n`;
  const sha = createHash("sha256").update(text).digest("hex");
  const seen = new Set();
  for (const key of Object.keys(files)) {
    const found = /^(\.spndevex\/workstreams\/[^/]+\/[^/]+)\/arcs\/([^/]+)\//.exec(key);
    if (!found || seen.has(found[1]) || `${found[1]}/value.json` in held) continue;
    seen.add(found[1]);
    held[`${found[1]}/value.json`] = text;
    const log = `${found[1]}/arcs/${found[2]}/log.jsonl`;
    const line = `${JSON.stringify({ v: 1, at: "2026-01-01T00:00+05:30", kind: "value", row: null, note: null, sha })}\n`;
    const was = held[log] ?? "";
    held[log] = was && !was.endsWith("\n") ? `${was}\n${line}` : `${was}${line}`;
  }
  return held;
}

export function workspace(name, files = {}, folders = [], { migrated = true } = {}) {
  const root = join(BASE, name);
  rmSync(root, { recursive: true, force: true });
  mkdirSync(join(root, ".spndevex"), { recursive: true });
  if (migrated) writeFileSync(join(root, ".spndevex", LEDGER), LEDGER_APPLIED, "utf8");
  for (const dir of folders) mkdirSync(join(root, dir), { recursive: true });
  for (const [path, body] of Object.entries(withValue(files))) {
    const full = join(root, path);
    mkdirSync(join(full, ".."), { recursive: true });
    writeFileSync(full, body, "utf8");
  }
  return root;
}

export function clean() { rmSync(BASE, { recursive: true, force: true }); }

/**
 * Bind a session to every workstream that is open in a fixture, the way a window that wrote into each of
 * them is bound (RULE.DEVEX.WORKSPACE.236). A hook now speaks only of the workstreams its window works on,
 * so a case about what a check says must first say whose window it is.
 */
export function bindOpen(root, session) {
  let names = [];
  try { names = readdirSync(join(root, ".spndevex", "workstreams", "open")); } catch { /* none open */ }
  for (const name of names) bindNamed(root, session, name, "prompt");
}

/**
 * Record that a session wrote every arc in a fixture, the way PreToolUse records an `Edit` of each one.
 * A case that changes an arc by hand between two Stops calls this to say whose write it was.
 */
export function wroteArcs(root, session) {
  const open = join(root, ".spndevex", "workstreams", "open");
  const paths = [];
  try {
    for (const name of readdirSync(open))
      try { for (const file of readdirSync(join(open, name, "arcs"))) paths.push(join(open, name, "arcs", file)); } catch { /* no arcs */ }
  } catch { /* none open */ }
  recordWrites(root, session, root, paths);
}

/**
 * A repository at `<root>/<name>` with one branch of real commits, so a command that reads what a branch changed has one to read. Returns the commit the
 * branch started from, and `commit(files)` and `merge(message)`, each giving the new commit.
 */
export function branchRepo(root, name, branch = "feat/051-x") {
  const dir = join(root, name);
  mkdirSync(dir, { recursive: true });
  const git = (...args) => execFileSync("git", ["-C", dir, "-c", "user.email=ana@example.com", "-c", "user.name=ana", "-c", "commit.gpgsign=false", "-c", "core.hooksPath=/dev/null", ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  const commit = (files, message = "write") => {
    for (const file of files) {
      mkdirSync(dirname(join(dir, file)), { recursive: true });
      appendFileSync(join(dir, file), "line\n");
      git("add", "--", file);
    }
    git("commit", "-q", "--allow-empty", "-m", message);
    return git("rev-parse", "HEAD");
  };
  git("init", "-q", "-b", "develop");
  const base = commit(["README.md"], "base");
  git("checkout", "-q", "-b", branch);
  return {
    dir, base, commit,
    merge(message) {
      git("checkout", "-q", "develop");
      git("merge", "-q", "--no-ff", "-m", message, branch);
      const sha = git("rev-parse", "HEAD");
      git("checkout", "-q", branch);
      return sha;
    },
  };
}
