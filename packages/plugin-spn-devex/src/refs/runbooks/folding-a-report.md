<!-- spn:plugin
{
  "id": "folding-a-report",
  "type": "RUNBOOK",
  "title": "Fold a helper's report",
  "stage": "build",
  "owner": "spn-devex",
  "version": 1,
  "triggers": [
    "a helper's report arrives",
    "a helper finishes an order"
  ],
  "steps": [
    {
      "id": "read",
      "do": "Read the report against the order's steps and patch entries",
      "command": null,
      "rule": null
    },
    {
      "id": "verify",
      "do": "Check the claims against git: the commits, the checks run, the files changed",
      "command": null,
      "rule": null
    },
    {
      "id": "write",
      "do": "Write the report into the order",
      "command": "spn-devex workstream order report write",
      "rule": null
    },
    {
      "id": "review",
      "do": "Run the change reviewer on the patch, and close its findings",
      "command": null,
      "rule": "RULE.DEVEX.AGENT.205"
    },
    {
      "id": "next",
      "do": "Start new work only now",
      "command": null,
      "rule": null
    }
  ],
  "doneWhen": {
    "check": null,
    "artifact": "The order holds the report and the reviewer's findings are closed."
  },
  "blocking": false,
  "trust": false,
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/01-lifecycle/runbooks/folding-a-report.md",
        "section": null,
        "seen": "fba593e0"
      }
    ]
  }
}
-->

# Fold a helper's report

`Runbook: build · spn-devex · v1`

A helper's report is read, checked against the order and written into it before any new work.

## Trigger

A helper has handed back its report. Nothing new starts until the report is folded into the order.

## Steps

1. Read the report against the order's steps and patch entries.
2. Check its claims in git: the commits, the checks run and the files changed.
3. Write the report into the order with `spn-devex workstream order report write`.
4. Run the change reviewer on the patch and close its findings.
5. Start new work only after the report is folded.

## Done when

No check reads this yet. The order holds the report and the reviewer's findings are closed.

## Why

A report that is only read is forgotten when the window ends. Folded into the order, it is what the next window finds.
