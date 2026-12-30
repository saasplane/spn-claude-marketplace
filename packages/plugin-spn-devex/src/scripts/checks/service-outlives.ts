#!/usr/bin/env node
// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md (RULE.DEVEX.WORKSPACE.806)
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// Refuses a server started in the background in a way that dies with the window: a background task of the agent, or a plain `&`, stays a child of the editor. It runs on
// where its parent chain reaches the system's first process: `spnutils apps start`, or `nohup … & disown`, or `setsid`.
//
//   called by: events/pretooluse.ts, on a Bash call

import { emit, readPayload, runAlone, type Payload, type Verdict } from "../lib/payload.ts";
import { BACKGROUND, DETACHED, SERVER } from "../lib/server-words.ts";

/** Whether a command could start a server: one regular expression, so every other call stops here. */
export function applies(_path: string, command: string): boolean { return SERVER.test(command); }

/** Whether a command starts a server that ends with the window. */
export function endsWithWindow(command: string, background: boolean): boolean {
  if (!SERVER.test(command) || DETACHED.test(command) || /\bspnutils\s+apps\s+(?:dev|start)\b/.test(command)) return false;
  return background || BACKGROUND.test(command);
}

/** The refusal for a server started inside the window, naming the form that outlives it. */
export function checkServiceOutlives(payload: Payload): Verdict {
  const input = (payload.tool_input ?? {}) as { command?: string; run_in_background?: boolean };
  if (payload.tool_name !== "Bash" || !input.command || !endsWithWindow(input.command, input.run_in_background === true)) return null;
  return { deny: "Denied: this server would stop with the window. Start an app with `spnutils apps start <app>`, and any other server as `nohup <command> > <log> 2>&1 & disown; echo \"pid $!\"`, so its parent chain reaches the system's first process (RULE.DEVEX.WORKSPACE.806)." };
}

if (runAlone("service-outlives.ts")) {
  try { emit(checkServiceOutlives(readPayload())); } catch { /* never take the chain down */ }
  process.exit(0);
}
