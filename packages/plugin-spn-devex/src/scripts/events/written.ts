#!/usr/bin/env node
// RESTATES: spn-foundation RULE.DEVEX.WORKSPACE.712 and RULE.DEVEX.UTILS.542 — while work is under way the agent runs the files of what it touched.
//
// The PostToolUse event of a written file: the write loop (`checks/write-loop.ts`). It starts `spnutils repo prove --suite
// <the file's tests>` in the background and says, in one line, how the earlier writes' proving came out. It never blocks
// a write and exits zero whatever happens.
//
// THE SAME FILE IS THE WORKER. `--work <outcome> <top> <written> <node folder> <tests…>` is the detached process the event starts: it runs
// the proving and leaves one line for a later call, then ends.

import { fileURLToPath } from "node:url";
import { readPayload, runAlone } from "../lib/payload.ts";
import { work, writeLoopNote } from "../checks/write-loop.ts";
import { begin, end, tagsOf } from "../../../../plugin-support-lib/src/lib/timing.ts";

if (runAlone("written.ts")) {
  const args = process.argv.slice(2);
  if (args[0] === "--work") {
    try { work(args[1], args[2], args[3], args.slice(4)); } catch { /* nothing to say */ }
    process.exit(0);
  }
  const payload = readPayload();
  begin({ script: "spn-devex", event: payload.hook_event_name ?? "PostToolUse", tool: payload.tool_name ?? null, session: payload.session_id ?? null,
          ...tagsOf(payload), process: { group: "events", action: "written" } }, payload.cwd ?? process.cwd());
  let note: string | null = null;
  try { note = writeLoopNote(payload, fileURLToPath(import.meta.url)); } catch { note = null; }
  end();
  if (note) console.log(JSON.stringify({ hookSpecificOutput: { hookEventName: "PostToolUse", additionalContext: note } }));
  process.exit(0);
}
