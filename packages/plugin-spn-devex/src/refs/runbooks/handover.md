<!-- spn:plugin
{
  "id": "handover",
  "type": "RUNBOOK",
  "title": "Write a handover",
  "stage": "window",
  "owner": "spn-devex",
  "version": 5,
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
      "do": "Read `live now:` and `running:` against what runs in this window, and add a helper no order names",
      "command": null,
      "rule": "RULE.DEVEX.WORKSPACE.473"
    },
    {
      "id": "lines",
      "do": "Give only the lines the data cannot say, continue and do not touch, as the command's two options; every other line stays as the command wrote it",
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
      "do": "The next window opens with the short welcome for a handover: the handover heading, three list items and then the clock line",
      "command": null,
      "rule": "RULE.DEVEX.AGENT.164"
    }
  ],
  "doneWhen": {
    "check": "handover",
    "artifact": "the reply's fenced block, whole as the command printed it"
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

`Runbook: window · spn-devex · v5`

The handover is the one block the next window reads first. Written once, it carries what the data cannot say and nothing else.

## Trigger

The developer has said yes to a new window, the window is stopping with orders standing, or a plugin reload is about to end it. A handover is the end of this window's work: after it, the window starts nothing.

## Steps

1. When the window is long, the handover is offered first. Write every open point, then say in plain words that replies are slow and dear past 500k of context and that the window is compacted at 850k, so a new window with a handover helps; the [new-window offer](new-window-offer.md) states the sizes. On yes, go on.
2. Stop starting work. Nothing new is begun once the handover is on its way.
3. Run the change reviewer on the batch before the block is written; ready needs the review report and a passing proof.
4. Run `spn-devex workstream handover <workstream> [--continue "…"] [--do-not-touch "…"]` once. It writes the block from the records: the open orders in the turn they run, the open decisions, the decisions in no step, what is running and who runs it, the decisions since the last handover, the standing directions, the pins and the servers that are up. `--continue` names the order the next window starts from and the files it reads first, and `--do-not-touch` names the files and runs to leave alone, or says `nothing`.
5. Check `running:` and `live now:` against what runs in this window. The command reads the orders' runners and the servers, so a helper launched on its own is in neither: add it to `live now:`, with what a plugin change leaves waiting for the new window.
6. Give only what the data cannot say. A line the command marks `(yours to add: …)` is one you owe: run it again with the option, and leave every other line as it was written.
7. Do not pass on work while the plugin cache is stale: release or bump the plugins, install them, run `workspace agent-sync`, and verify every location from `installed_plugins.json`.
8. Give the block once, in a fence, under `## ✈️ Handing over <title>` and its two sections, *What we delivered* and *What we learned*, then one paragraph: where the next window picks up, `Thank you 👍`, and asking you to retire this window. The [handover template](../../04-docs/templates/workstream/handover-template.md) holds the block's lines.
9. Write the approved handover moment: the closing shape, the fenced block and the retire paragraph, with a line marked with the ask mark for anything that needs the developer, and list the facts the next window should reuse under read first.
10. The next window opens with the short welcome for a handover: the handover heading, three list items and then the clock line.

**A workstream of the old shape** hands over in its own block of nine labels, `continue:` first and `open:` last, each value in one column, under `## ✈️ Handing over <arc> (<title>)`. The same command writes it from the rows, the cards and the go's parts, and the check reads either block.

## Message shape

The title line, what was delivered and learned, the fenced block, then the paragraph. The block opens on the workstream's number and subject, and each line after it has its label.

```text
## ✈️ Handing over the runbook pages
### 📦 What we delivered
- (one bullet per thing delivered)
### 🧠 What we learned
- (one bullet per lesson)
(the block, in a fence of its own, as below)
The next window picks up at the delivery runbooks. Thank you 👍 Please retire this window.
```

The block, as the command prints it for a workstream in the middle of its build:

```text
handover · 55 search
open orders: 55-O2 RUNNING Record changes reach the index (at step 3 of 5 (TEST)); 55-O4 PLANNED The search page (at step 1 of 5 (WRITE), after 55-O2)
open decisions: Q7 Does a closed job stay in the results
decided, and in no step: S12 Show the matched words
running: 55-O2 RUNNING by a helper at step 3 of 5 (TEST)
decisions since 2026-12-30: Q5 ANSWERED One index for each organization
Standing directions: none
pins: spn-support-ts 4f1c2ab (2 files not committed)
live now: showcase on :9448 (pid 41207)
continue: 55-O2 at its tests; read its brief and the search chapter first
do not touch: the ranking files, half edited until Q7 is answered
```

**Not when** the developer only asked where things stand. That is a status answer, and a second block in the same turn is a miss.

## Done when

The `handover` check reads the reply for the block, given once: every label is there, in a fence, and `continue:` and `do not touch:` say something. It does not compare `running:` and `live now:` with what runs in the window, so that comparison is yours.

## Why

The block is worth one printing: a second one while the window still answers leaves the next window two versions to choose from. The command writes the lines from the records, so none is remembered wrongly or left out, and the two it cannot know are asked of you by name. What runs in the window outside every order is the one thing neither the command nor the check can see. The close stands before the block, so the developer never has to ask the window to retire.
