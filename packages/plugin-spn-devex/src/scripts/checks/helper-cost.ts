#!/usr/bin/env node
// Decided by the developer for 042's speed items (S19: say the expected cost before a fan-out, and prefer a script for mechanical work); the book holds no rule for it yet.
//
// Holds a fan-out until its cost is said: from the third helper launched in one turn, the reply that launches them has said how many run and about what they cost (tokens,
// money or time). Said once for a turn, so a window that cannot say it is never held; one or two helpers owe nothing.
//
//   called by: events/pretooluse.ts, on a launch of a helper agent

import { closeSync, fstatSync, openSync, readSync } from "node:fs";
import type { Payload, Verdict } from "../lib/payload.ts";

/** The launches a turn may make before its cost is owed. */
export const FREE_LAUNCHES = 2;
const TAIL_BYTES = 1024 * 1024;
const COUNT = /\b(?:\d+|two|three|four|five|six|seven|eight|nine|ten)\s+(?:\w+\s+){0,2}(?:helpers?|agents?|subagents?|lanes?|children|readers?|reviewers?)\b/i;
const COST = /\b(?:about|around|roughly|~|under|up to)?\s*(?:[$€₹]\s?\d|\d[\d,.]*\s?(?:k|m|million|thousand)?\s*tokens?\b|\d+\s*(?:minutes?|mins?|hours?|h)\b)/i;

/** Whether a text says how many helpers run and about what they cost. */
export const saysCost = (text: string): boolean => COUNT.test(text) && COST.test(text);

/** The turn as its transcript's lines hold it: what the agent wrote since the last prompt, and the helpers it launched. */
export function turnOf(lines: readonly string[]): { said: string; launched: number } {
  let said = "", launched = 0;
  for (const line of lines) {
    let one: any;
    try { one = JSON.parse(line); } catch { continue; }
    const content = one?.message?.content;
    if (one?.type === "user" && !one.isMeta && (typeof content === "string" || (Array.isArray(content) && content.some((part: any) => part?.type === "text")))) { said = ""; launched = 0; continue; }
    if (one?.type !== "assistant" || !Array.isArray(content)) continue;
    for (const part of content) {
      if (part?.type === "text") said += `${part.text}\n`;
      else if (part?.type === "tool_use" && (part.name === "Agent" || part.name === "Task")) launched += 1;
    }
  }
  return { said, launched };
}

/** The last megabyte of a transcript, as whole lines. */
function tailOf(path: string): string[] {
  const file = openSync(path, "r");
  try {
    const size = fstatSync(file).size, from = Math.max(0, size - TAIL_BYTES), held = Buffer.alloc(size - from);
    readSync(file, held, 0, held.length, from);
    const lines = held.toString("utf8").split("\n");
    return from > 0 ? lines.slice(1) : lines;
  } finally { closeSync(file); }
}

/** The refusal for a launch past the free ones whose turn has not said the cost; `told` says whether this turn was already sent back. */
export function checkHelperCost(payload: Payload, told: (key: string) => boolean): Verdict {
  const path = (payload as { transcript_path?: string }).transcript_path;
  if (!path || (payload as { agent_id?: string }).agent_id) return null;
  const turn = turnOf(tailOf(path));
  if (turn.launched < FREE_LAUNCHES || saysCost(turn.said) || told("helper-cost")) return null;
  return { deny: "Denied once: this turn launches a third helper and has not said what the fan-out costs. Say in one line how many helpers run, on which model and about how many tokens or how much time, and why a script would not do it; then launch again." };
}
