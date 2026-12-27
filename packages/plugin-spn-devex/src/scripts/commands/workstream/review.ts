// RESTATES: spn-foundation docs/04-capabilities/01-devex/03-agent/01-agent/01-agent.md § A desk review (RULE.DEVEX.AGENT.238)
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
//   spn-devex workstream review open <workstream> --surface <where>
//   spn-devex workstream review close <workstream>
//   spn-devex workstream review show
//
// DRAFT. A desk review is open while the developer reviews a named surface that the agent shows: each short message is a review item on a
// running list, fixed in batches, with tests, proof, pushes, pull requests, merges, releases, changelog lines and move guides waiting until
// it closes. The command keeps the one fact the hooks read, which workstream and which surface the window is reviewing, in the window's
// own note. The list of items is the reply's: this command does not hold it.

import { type Action, UsageFault, readWords, VALUE } from "../../../../../plugin-support-lib/src/lib/command.ts";
import { closeDeskReview, deskReviewOf, openDeskReview } from "../../lib/window.ts";
import { workspaceOf } from "../../lib/workstream.ts";
import { workstreamNamed } from "./_shared.ts";
import { basename } from "node:path";

export const describe = "a desk review of a named surface (draft): the window reviews it item by item, and tests, proof and releases wait until it closes";

/** The window's own id, which Claude Code gives every command; a command run by hand has none and keeps no review. */
function windowId(): string {
  const id = (process.env.CLAUDE_CODE_SESSION_ID ?? "").trim();
  if (!id) throw new UsageFault("keeps a review for a window, and this run has none: run it from the agent's window.");
  return id;
}

function open(args: string[]): number {
  const words = readWords(args, { surface: VALUE });
  const ws = workstreamNamed(words.paths[0]);
  const surface = words.value("surface");
  if (!surface) throw new UsageFault("needs `--surface <where>`: the page, screen, site or showcase unit under review, as an address or a name.");
  const root = workspaceOf();
  if (!root) throw new UsageFault("finds no workspace here.");
  openDeskReview(root, windowId(), basename(ws), surface);
  console.log(`desk review open · ${basename(ws)} · ${surface} (draft)`);
  console.log("each short message is a review item: noted, doing, ready or decided later; a batch is shown on a pause, two to four items or about twenty minutes");
  console.log("tests, proof, pushes, pull requests, merges, releases and move guides wait until it closes: on your explicit word, when you move on for good, or when you ask for a release");
  return 0;
}

function close(args: string[]): number {
  const words = readWords(args, {});
  const ws = workstreamNamed(words.paths[0]);
  const root = workspaceOf();
  if (!root) throw new UsageFault("finds no workspace here.");
  const was = closeDeskReview(root, windowId());
  console.log(was ? `desk review closed · ${basename(ws)} · ${was.surface}: the list becomes the steps of the work, one test and proof pass runs, then one push, pull request and merge` : `no desk review was open in this window for ${basename(ws)}`);
  return 0;
}

function show(): number {
  const root = workspaceOf();
  const held = root ? deskReviewOf(root, (process.env.CLAUDE_CODE_SESSION_ID ?? "").trim()) : null;
  console.log(held ? `desk review open · ${held.workstream} · ${held.surface}` : "no desk review is open in this window");
  return 0;
}

export const actions: Record<string, Action> = {
  open: { describe: "open a desk review of a named surface for this window (draft)", usage: "<workstream> --surface <where>", run: open },
  close: { describe: "close this window's desk review: the list becomes the steps of the work (draft)", usage: "<workstream>", run: close },
  show: { describe: "say whether this window has a desk review open", usage: "", run: show },
};
