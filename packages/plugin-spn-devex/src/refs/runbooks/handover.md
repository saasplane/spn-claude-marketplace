<!-- spn:plugin
{
  "id": "handover",
  "type": "RUNBOOK",
  "title": "Write a handover",
  "stage": "window",
  "owner": "spn-devex",
  "version": 4,
  "triggers": [
    "the developer says yes to a new window",
    "the window must stop and its orders stand",
    "a plugin reload ends the window"
  ],
  "steps": [
    {
      "id": "token-offer",
      "do": "When the window is long, write every open point first, then offer the handover in plain words: replies are slow and dear past 500k and the context is compacted at 850k, so a new window with a handover helps",
      "command": null,
      "rule": "RULE.DEVEX.AGENT.103"
    },
    {
      "id": "stop-work",
      "do": "Stop starting work: a handover ends the window's work",
      "command": null,
      "rule": "RULE.DEVEX.WORKSPACE.393"
    },
    {
      "id": "review",
      "do": "Run the change reviewer on the batch; ready needs the review report and a passing proof",
      "command": null,
      "rule": "RULE.DEVEX.AGENT.206"
    },
    {
      "id": "run-once",
      "do": "Run the command once and read what it printed: it writes the block from the records",
      "command": "spn-devex workstream handover <workstream> [--continue \"…\"] [--do-not-touch \"…\"]",
      "rule": "RULE.DEVEX.WORKSPACE.473"
    },
    {
      "id": "live-now",
      "do": "Set `live now:` from the helpers actually running, not from the planned orders",
      "command": null,
      "rule": "RULE.DEVEX.WORKSPACE.473"
    },
    {
      "id": "lines",
      "do": "Add only the lines the data cannot say, in the nine labels' order and one column",
      "command": null,
      "rule": "RULE.DEVEX.WORKSPACE.444"
    },
    {
      "id": "plugin-cache",
      "do": "Do not pass on work while the plugin cache is stale: release or bump the plugins, install them, run workspace agent-sync, and verify every location from installed_plugins.json",
      "command": "spnutils workspace agent-sync",
      "rule": null
    },
    {
      "id": "one-block",
      "do": "Give the block once, in the reply, in a fence, with the closing paragraph",
      "command": null,
      "rule": "RULE.DEVEX.AGENT.175"
    },
    {
      "id": "moment",
      "do": "Write the approved handover moment: the closing shape, the fenced block and the retire paragraph, with a line marked with the ask mark for anything that needs the developer, and list the facts the next window should reuse under read first",
      "command": null,
      "rule": "RULE.DEVEX.AGENT.228"
    },
    {
      "id": "welcome",
      "do": "The next window opens with the short welcome for a handover: the return heading, the clock line, and three lines",
      "command": null,
      "rule": "RULE.DEVEX.AGENT.164"
    }
  ],
  "doneWhen": {
    "check": "handover",
    "artifact": "the reply's fenced block and its nine labels"
  },
  "blocking": true,
  "trust": false,
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/01-workspace/runbooks/handover.md",
        "section": null,
        "seen": "f1187450"
      }
    ]
  }
}
-->

# Write a handover

`Runbook: window · spn-devex · v4`

The handover is the one block the next window reads first. Written once, it carries what the data cannot say and nothing else.

## Trigger

The developer has said yes to a new window, the window is stopping with orders standing, or a plugin reload is about to end it. A handover is the end of this window's work: after it, the window starts nothing.

## Steps

1. When the window is long, the handover is offered first. Write every open point, then say in plain words that replies are slow and dear past 500k of context and that the window is compacted at 850k, so a new window with a handover helps; the [new-window offer](new-window-offer.md) states the sizes. On yes, go on.
2. Stop starting work. Nothing new is begun once the handover is on its way.
3. Run the change reviewer on the batch before the block is written; ready needs the review report and a passing proof.
4. Run `spn-devex workstream handover <workstream> [--continue "…"] [--do-not-touch "…"]` once. It writes the block from the records: the running orders with their runners, the decisions since the last window, the continue and do-not-touch lines, and the pins.
5. Check `live now:` against the helpers that are running in this window. The command reads the orders' runners, so a helper launched on its own is not in it.
6. Add only what the data cannot say, under the nine labels in their order, each value in the column `do not touch:` sets.
7. Do not pass on work while the plugin cache is stale: release or bump the plugins, install them, run `workspace agent-sync`, and verify every location from `installed_plugins.json`.
8. Give the block once, in a fence, under `## ✈️ Handing over <title>` and its two sections, *What we delivered* and *What we learned*, then one paragraph: where the next window picks up, `Thank you 👍`, and asking you to retire this window. The [handover template](../../04-docs/templates/workstream/handover-template.md) holds the nine labels.
9. Write the approved handover moment: the closing shape, the fenced block and the retire paragraph, with a line marked with the ask mark for anything that needs the developer, and list the facts the next window should reuse under read first.
10. The next window opens with the short welcome for a handover: the return heading, the clock line, and three lines.

**A workstream of the old shape** writes the same block from its rows, cards and go parts, under `## ✈️ Handing over <arc> (<title>)`.

## Message shape

The title line, what was delivered and learned, the fenced block of nine labels, then the paragraph.

```text
## ✈️ Handing over the runbook pages
### 📦 What we delivered
- (one bullet per thing delivered)
### 🧠 What we learned
- (one bullet per lesson)
(the nine labelled lines, continue: first, open: last)
The next window picks up at the delivery runbooks. Thank you 👍 Please retire this window.
```

**Not when** the developer only asked where things stand. That is a status answer, and a second block in the same turn is a miss.

## Done when

The `handover` check reads the reply for nine labelled lines in one column, once while orders stand. It does not compare `live now:` with the running helpers, so that comparison is yours.

## Why

On 12-21 the block was printed three times while the window was still answering, and `live now:` was filled from the go's plan rather than from the helper that was running. The count and the source of that line are the two things the check cannot see. Later that night a handover opened with plain sentences and gave its close only after the developer asked the window to retire; the close now comes before the block, and the check holds every reply that gives a block to the shape.
