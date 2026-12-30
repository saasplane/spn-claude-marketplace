// RESTATES: spn-foundation docs/04-capabilities/01-devex/03-agent/01-agent/02-review-gates.md § Everything the agent makes or changes has a card, a gate and a proof
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// The twelve things the agent manages, and which loop events are acts on each (RULE.DEVEX.AGENT.217). A thing's slip rate is how many
// of its acts needed a correction after the gate and the proof had passed: `debug loop show` reads the acts from the stream and the slips
// from the corrections written with `--thing`.
//
//   called by: commands/debug/loop.ts, commands/workstream/correction.ts

/** The twelve things, in the chapter's order, by the word `correction write --thing` takes. */
export const THINGS = ["files", "records", "briefs", "git", "pulls", "releases", "running", "estate", "machine", "words", "memory", "telemetry"] as const;
export type Thing = (typeof THINGS)[number];

/** The events that are one act on a thing. A thing with no event of its own counts no act: its slips are still listed. */
const ACTS: Record<string, Thing> = {
  "kind-card": "files", "card-raised": "records", review: "briefs", "panel-verdict": "briefs", commit: "git", push: "git",
  "pr-open": "pulls", merge: "pulls", release: "releases", "serve-start": "running", "serve-stop": "running", install: "machine", reply: "words",
};

/** The thing one line of the stream is an act on, or null: an infrastructure proof is the estate's act. */
export function thingOf(row: { event?: string; kind?: string }): Thing | null {
  if (row.event === "proof" && /^infra-/.test(row.kind ?? "")) return "estate";
  return ACTS[row.event ?? ""] ?? null;
}
