<!-- spn:plugin
{
  "id": "new-window-offer",
  "type": "RUNBOOK",
  "title": "Offer a new window as the conversation grows",
  "stage": "window",
  "owner": "spn-devex",
  "version": 3,
  "triggers": [
    "the window's context has grown long",
    "the window reaches a clean point of its own orders"
  ],
  "steps": [
    {
      "id": "read-size",
      "do": "Read how much context the window holds before the reply, never after it",
      "command": null,
      "rule": "RULE.DEVEX.AGENT.103"
    },
    {
      "id": "clean-point",
      "do": "Find the window's clean point: no order of its own running and no helper of its own out",
      "command": "spn-devex workstream status --me",
      "rule": "RULE.DEVEX.AGENT.182"
    },
    {
      "id": "offer",
      "do": "Say the offer as the last line of the reply, and write nothing more under it",
      "command": null,
      "rule": "RULE.DEVEX.AGENT.179"
    },
    {
      "id": "wait",
      "do": "Give the handover only when the developer says yes; a forced stop gives it at once",
      "command": "spn-devex workstream handover",
      "rule": "RULE.DEVEX.WORKSPACE.387"
    },
    {
      "id": "short-welcome",
      "do": "A window opened on a handover is welcomed short, so it needs no orientation",
      "command": null,
      "rule": "RULE.DEVEX.AGENT.164"
    }
  ],
  "doneWhen": {
    "check": "window",
    "artifact": "the reply's last line and the window's context size at the Stop event"
  },
  "blocking": false,
  "trust": false,
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/01-workspace/runbooks/new-window-offer.md",
        "section": null,
        "seen": "77fc1853"
      }
    ]
  }
}
-->

# Offer a new window as the conversation grows

`Runbook: window · spn-devex · v3`

A long window reads its own early turns less well, so the agent offers a fresh one before that costs the work.

## Trigger

You are in a window that has run long, or a night release keeps orders and helpers running so that no clean point comes. Past 200k of context the offer is due at the next clean point; at 400k it is said at the next reply anyway. The offer's lines come at 200k, 300k and 400k, the cost at 500k and the compaction at 850k (RULE.DEVEX.AGENT.103), and before any of them is said every open point is written first. Check `spn-devex presence` first, since a developer who is away mutes the offer's line, and the offer still stands for when they return.

## Steps

1. Read the size of the window's context before you write the reply.
2. Find the clean point with `spn-devex workstream status --me`: no order of this window's running, no helper of its own out. When none is near, offer anyway once past the line above.
3. End the reply with the offer, as its last line.
4. Give nothing more until the developer answers. On yes, run the [handover](handover.md).
5. A window opened on a handover is welcomed short, so it needs no orientation.

**A workstream of the old shape** finds the clean point with `spn-devex workstream go show`: no row of the window's arcs running and no helper of its own out.

## Message shape

A single line, plain, last in the reply, naming why and what carries over.

```text
This window is long now. I can hand it over to a fresh one with everything written down; say yes and I will.
```

**Not when** the developer has just asked for a handover or a retire. That is the [handover](handover.md) or the [close](close-and-retire.md), and the offer is already answered.

## Done when

The `window` check reads the last line of the reply and the context size. No check reads whether the offer was made before the clean point; the check fires after the reply.

## Why

On 12-21 a night run held orders and helpers running from start to finish, so the clean point never came and the offer was never made. The check fires only after the reply and only at a clean point, so the agent has to read the size itself and say the line.
