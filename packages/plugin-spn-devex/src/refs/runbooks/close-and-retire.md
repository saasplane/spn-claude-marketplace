<!-- spn:plugin
{
  "id": "close-and-retire",
  "type": "RUNBOOK",
  "title": "Close or retire",
  "stage": "window",
  "owner": "spn-devex",
  "version": 6,
  "triggers": [
    "the developer says to retire this window",
    "a workstream is closed",
    "a window ends with its work delivered"
  ],
  "steps": [
    {
      "id": "shape",
      "do": "Pick the closing shape from the closing moments table",
      "command": null,
      "rule": "RULE.DEVEX.WORKSPACE.206"
    },
    {
      "id": "open-records",
      "do": "List what still stands on the workstream before the close: each question answered or dropped with its reason, each suggestion decided, parked or dropped, each change landed or dropped, each order landed or stopped, each release shipped",
      "command": "spn-devex workstream status <workstream>",
      "rule": "RULE.DEVEX.WORKSPACE.762"
    },
    {
      "id": "worktree",
      "do": "Check that each worktree is clean and merged; the close removes the set",
      "command": null,
      "rule": "RULE.DEVEX.WORKSPACE.325"
    },
    {
      "id": "close-gate",
      "do": "For a workstream, run the close; it checks the gate over decisions, changes, orders and releases, writes the retro and stamps CLOSED",
      "command": "spn-devex workstream close <workstream>",
      "rule": "RULE.DEVEX.WORKSPACE.313"
    },
    {
      "id": "message",
      "do": "Write the closing message in its shape",
      "command": null,
      "rule": "RULE.DEVEX.WORKSPACE.452"
    },
    {
      "id": "handover",
      "do": "If decisions, changes or orders still stand, this is a handover and not a close",
      "command": null,
      "rule": null
    },
    {
      "id": "moments",
      "do": "Close with the approved closing moments of the construct, marking anything that needs the developer with the ask mark",
      "command": null,
      "rule": "RULE.DEVEX.AGENT.170"
    }
  ],
  "doneWhen": {
    "check": "close-message",
    "artifact": "the reply after a close command's success text"
  },
  "blocking": true,
  "trust": false,
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/01-workspace/runbooks/close-and-retire.md",
        "section": null,
        "seen": "688f4c44"
      }
    ]
  }
}
-->

# Close or retire

`Runbook: window · spn-devex · v6`

A window ends in one of six shapes, and each has its own closing message. This runbook picks the shape and writes the message.

## Trigger

The developer tells you to retire this window, or a workstream is closed, or the work of the window is delivered. The six shapes are in the construct's closing moments table; a retire on request is one of them.

## Steps

1. Pick the shape from the closing moments table in the [agent construct](../../../../../02-constructs/01-devex/03-agent/01-agent.md).
2. For a workstream, read what still stands first with `spn-devex workstream status <workstream>`: each question is answered or dropped with its reason, and each suggestion is decided, parked or dropped; each change is landed or dropped; each order is landed or stopped; each release is shipped.
3. Check that each worktree of its set is clean and merged. The close removes the set, and refuses while one holds work.
4. Run `spn-devex workstream close <workstream>`; it checks the gate over decisions, changes, orders and releases, writes the retro and stamps CLOSED.
5. Write the message in the shape below. The close command names it as the next step.
6. If decisions, changes or orders still stand, this is a [handover](handover.md) (`spn-devex workstream handover <workstream>`) and not a close.
7. Close with the approved closing moments of the construct, marking anything that needs the developer with the ask mark.

## Message shape

A title with the rocket, what was delivered, what was learned, thanks, and the retire line, each named and short.

```text
## 🚀 Runbooks written
Delivered: the runbook template and nine runbook pages.
Learned: a moment that recurs belongs in one file with its check beside it.
Thank you for the steady direction.
This window can be retired.
```

**Not when** the window is stopping mid-work. That is the handover, and it carries no thanks for finished work.

## Done when

The `close-message` check fires only when a close command's success text is in the turn's results. A free-text request to retire has no command, so no check reads it; the shape is yours to apply.

## Why

A free-text request to retire runs no command, so nothing triggers the shape table, and the window is easily closed in two lines that say neither what was delivered nor what was learned.
