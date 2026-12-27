<!-- spn:plugin
{
  "id": "milestone",
  "type": "RUNBOOK",
  "title": "Mark a milestone",
  "stage": "build",
  "owner": "spn-devex",
  "version": 2,
  "triggers": [
    "a pull request merges",
    "a release ships",
    "an order lands",
    "a workstream closes"
  ],
  "steps": [
    {
      "id": "stamp",
      "do": "Stamp the orders, changes and releases the milestone moved",
      "command": "spn-devex workstream order step done",
      "rule": "RULE.DEVEX.WORKSPACE.275"
    },
    {
      "id": "event",
      "do": "Write the milestone as an event line on the workstream",
      "command": "spn-devex workstream release ship",
      "rule": "RULE.DEVEX.WORKSPACE.275"
    },
    {
      "id": "delivery",
      "do": "Let Delivery redraw from the records; nothing is typed",
      "command": null,
      "rule": null
    },
    {
      "id": "warm",
      "do": "Tell it to the developer as a teammate would, in one warm line",
      "command": null,
      "rule": "RULE.DEVEX.WORKSPACE.206"
    },
    {
      "id": "review",
      "do": "After a group of changes, run the change reviewer before the work is called ready; ready needs that review and a passing proof",
      "command": null,
      "rule": "RULE.DEVEX.AGENT.206"
    }
  ],
  "doneWhen": {
    "check": null,
    "artifact": "an event line dated after the pull request or the release"
  },
  "blocking": false,
  "trust": false,
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/01-lifecycle/runbooks/milestone.md",
        "section": null,
        "seen": "41bf2410"
      }
    ]
  }
}
-->

# Mark a milestone

`Runbook: build · spn-devex · v2`

A step called by the [pull request](pr-and-merge.md), the [release](candidate-and-release.md) and the close, so that a moment of progress leaves a record on the workstream.

## Trigger

A pull request has merged, a release has shipped, an order has landed or a workstream has closed. Tell it the way a teammate would, and write it down where the next window looks.

## Steps

1. Stamp the orders, changes and releases the moment moved: `spn-devex workstream order step done <order> <n> --proof …` for a step, `spn-devex workstream release ship` for a release.
2. Write the milestone as an event line on the workstream; the command that moved the record writes it.
3. Delivery redraws from the records at build, so no progress line is typed.
4. Say it to the developer in one warm line.
5. After a group of changes, run the change reviewer before the work is called ready; ready needs that review and a passing proof.

**A workstream of the old shape** stamps rows with `spn-devex workstream row state`, writes the note in the arc's log with `spn-devex workstream row note`, and writes the progress line with `spn-devex workstream progress write`.

## Done when

No check reads whether a release or a pull request left an event line. `confirmed` checks that a go exists before the first write, and the `close-message` check covers only a workstream's close. This step is yours to keep.

## Why

Releases, pull requests and planned workstreams can pass with no log note, no stamped row and no warm line when the work runs inside scripts, because nothing then triggers `row state` or `report write`, and a rule that lives only in prose is not read.
