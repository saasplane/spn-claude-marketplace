#!/usr/bin/env node
// ONE-TIME, AT 042'S GO: rewrites the rows already in this workspace's `usage.jsonl` and `hooks.jsonl` (and a rotated `<name>.1.jsonl`)
// to the form the telemetry writer now writes, and nothing else. The row version stays 1.
//
//   - `event`: Claude Code's own hook event name (`SessionStart`, `Stop`, `command`) becomes the contract's value (`SESSION_START`, `STOP`, `COMMAND`).
//   - `workstream`: the folder name (`042-restructure-first`) becomes its number (`42`).
//   - `arc`: the folder (`N017`, `ideate`, `follow-ups`) becomes `arcType` (`BUILD`, `IDEATE`, `FOLLOW_UPS`) and `arc` (`17`, or null for the other two).
//   - `skill` and `stage`: the values the nine skills retired (`DEVEX_SCM`, `DEVEX_DEVELOP`, `DEVEX_PROVISION`; `SCM`, `DEVELOP`, `PROVISION`) read as
//     BUILD, BUILD and DELIVER.
//
// A row already in the new form is left as it is, so the script may be run twice. A line that does not parse is kept as it was.
//
//   node telemetry-rewrite-042.mjs [<workspace root>] [--check]
//
// `--check` counts what would change and writes nothing. Each file is written whole, to a sibling first and then moved over it.

import { existsSync, readdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const EVENTS = {
  SessionStart: "SESSION_START", UserPromptSubmit: "USER_PROMPT_SUBMIT", PreToolUse: "PRE_TOOL_USE", PostToolUse: "POST_TOOL_USE",
  PostToolUseFailure: "POST_TOOL_USE_FAILURE", SubagentStop: "SUBAGENT_STOP", Stop: "STOP", command: "COMMAND",
};
const SKILLS = { DEVEX_SCM: "DEVEX_BUILD", DEVEX_DEVELOP: "DEVEX_BUILD", DEVEX_PROVISION: "DEVEX_DELIVER" };
const STAGES = { SCM: "BUILD", DEVELOP: "BUILD", PROVISION: "DELIVER" };

/** One row in the new form; the same object where nothing changes. */
export function rewriteRow(row) {
  if (!row || typeof row !== "object" || Array.isArray(row)) return row;
  let changed = false;
  const out = {};
  for (const [key, value] of Object.entries(row)) {
    if (key === "event" && typeof value === "string" && EVENTS[value]) { out.event = EVENTS[value]; changed = true; }
    else if (key === "workstream" && typeof value === "string") {
      const found = /^(\d{3})(?:-|$)/.exec(value);
      out.workstream = found ? Number(found[1]) : null; changed = true;
    } else if (key === "arc" && !("arcType" in row)) {
      if (value === "ideate") out.arcType = "IDEATE", out.arc = null;
      else if (value === "follow-ups") out.arcType = "FOLLOW_UPS", out.arc = null;
      else if (typeof value === "string" && /^N\d{3}$/.test(value)) out.arcType = "BUILD", out.arc = Number(value.slice(1));
      else out.arcType = null, out.arc = null;
      changed = true;
    } else if (key === "skill" && typeof value === "string" && SKILLS[value]) { out.skill = SKILLS[value]; changed = true; }
    else if (key === "stage" && typeof value === "string" && STAGES[value]) { out.stage = STAGES[value]; changed = true; }
    else out[key] = value;
  }
  return changed ? out : row;
}

/** A file's text with every row rewritten; the count of rows that changed. */
export function rewriteText(text) {
  let count = 0;
  const lines = text.split("\n").map((line) => {
    if (!line.trim()) return line;
    let row;
    try { row = JSON.parse(line); } catch { return line; }
    const next = rewriteRow(row);
    if (next === row) return line;
    count += 1;
    return JSON.stringify(next);
  });
  return { text: lines.join("\n"), count };
}

function main(argv) {
  const check = argv.includes("--check");
  const root = resolve(argv.find((one) => !one.startsWith("--")) ?? process.cwd());
  const folder = join(root, ".spndevex", ".debug", "telemetry");
  if (!existsSync(folder)) { console.error(`finds no ${folder}`); return 1; }
  let total = 0;
  for (const name of readdirSync(folder).sort()) {
    if (!/^(?:usage|hooks)(?:\.\d+)?\.jsonl$/.test(name)) continue;
    const file = join(folder, name);
    const { text, count } = rewriteText(readFileSync(file, "utf8"));
    total += count;
    console.log(`${name}: ${count} row${count === 1 ? "" : "s"} ${check ? "would change" : "rewritten"}`);
    if (count && !check) { const scratch = `${file}.${process.pid}.tmp`; writeFileSync(scratch, text, "utf8"); renameSync(scratch, file); }
  }
  console.log(`${total} row${total === 1 ? "" : "s"} in all`);
  return 0;
}

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = main(process.argv.slice(2));
