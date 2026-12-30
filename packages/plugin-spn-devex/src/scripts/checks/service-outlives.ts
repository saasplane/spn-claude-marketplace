#!/usr/bin/env node
// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md (RULE.DEVEX.WORKSPACE.806)
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// Refuses a server started in the background in a way that dies with the window: a background task of the agent, or a plain `&`, stays a child of the editor. It runs on
// where its parent chain reaches the system's first process: `spnutils apps start`, or `nohup … & disown`, or `setsid`.
//
//   called by: events/pretooluse.ts, on a Bash call

import { emit, readPayload, runAlone, type Payload, type Verdict } from "../lib/payload.ts";

/** The programs that serve until they are stopped, by the words that start them. */
const SERVER = /(?:^|[\s;&|(])(?:(?:npx\s+|pnpm\s+(?:exec\s+|dlx\s+)?|yarn\s+)?(?:vite(?:\s+(?:dev|preview|serve))?(?=\s*(?:$|[&;|>]|--))|next\s+(?:dev|start)|storybook\s+dev|http-server|serve\s+\S)|(?:pnpm|npm|yarn)\s+(?:run\s+)?(?:dev|start|preview|serve)\b|python3?\s+-m\s+http\.server|node\s+\S*(?:serve|server)[\w.-]*\.[cm]?js\b)/;
/** Started so its parent chain leaves the window: detached and disowned, or in a session of its own. */
const DETACHED = /\bnohup\b[\s\S]*&\s*(?:\n|;|&&)?\s*disown\b|\bsetsid\b/;
/** A lone `&` that puts a command in the background, never `&&`, `>&` or `&>`. */
const BACKGROUND = /(?<![&>])&(?![&>])/;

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
  return { deny: "Denied: this server would stop with the window. Start an app with `spnutils apps start <app>`, and any other server as `nohup <command> > <log> 2>&1 & disown`, so its parent chain reaches the system's first process (RULE.DEVEX.WORKSPACE.806)." };
}

if (runAlone("service-outlives.ts")) {
  try { emit(checkServiceOutlives(readPayload())); } catch { /* never take the chain down */ }
  process.exit(0);
}
