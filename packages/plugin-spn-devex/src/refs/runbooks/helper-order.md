<!-- spn:plugin
{
  "id": "helper-order",
  "type": "RUNBOOK",
  "title": "Write a helper's order",
  "stage": "build",
  "owner": "spn-devex",
  "version": 5,
  "triggers": [
    "an order is about to be delegated",
    "a helper is about to be launched"
  ],
  "steps": [
    {
      "id": "write",
      "do": "Write the brief from the order, naming its steps and its patch entries",
      "command": "spn-devex workstream order brief",
      "rule": "RULE.DEVEX.WORKSPACE.326"
    },
    {
      "id": "template",
      "do": "Copy the order template, and name the page template for any page the helper writes",
      "command": null,
      "rule": "RULE.DEVEX.WORKSPACE.554"
    },
    {
      "id": "limits",
      "do": "State the helper's limits and what it never does, and name its model",
      "command": null,
      "rule": "RULE.DEVEX.WORKSPACE.515"
    },
    {
      "id": "fold",
      "do": "Fold the helper's report into the order before any new work",
      "command": "spn-devex workstream order report write",
      "rule": "RULE.DEVEX.WORKSPACE.462"
    },
    {
      "id": "review",
      "do": "Run the change reviewer on the helper's patch as the order's REVIEW step, which reads the folded report; the order lands only after it",
      "command": null,
      "rule": "RULE.DEVEX.AGENT.206"
    },
    {
      "id": "facts",
      "do": "Ask for the facts the helper read, each recorded with workstream fact add, and name the change and its owner",
      "command": "spn-devex workstream fact add <workstream> --source <repository>/<path>[:<line>] --fact \"…\" [--used-by <decision-id,…>]",
      "rule": "RULE.DEVEX.AGENT.228"
    },
    {
      "id": "tree",
      "do": "Show the files as a diff tree, and make the acceptance include a fresh review of the patch",
      "command": null,
      "rule": "RULE.DEVEX.AGENT.205"
    }
  ],
  "doneWhen": {
    "check": "pretooluse",
    "artifact": "the order naming its steps and patch entries, and the launch naming its model"
  },
  "blocking": false,
  "trust": false,
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/01-lifecycle/runbooks/helper-order.md",
        "section": null,
        "seen": "6f9ef2a7"
      }
    ]
  }
}
-->

# Write a helper's order

`Runbook: build · spn-devex · v4`

One brief for one delegated piece of work, with its limits, and the report folded back afterwards.

## Trigger

An order is running and a piece of it goes to a helper, or a page is to be written by one. The brief is the only context the helper has.

## Steps

1. Run `spn-devex workstream order brief <order>` to write the brief from the order, naming its steps and its patch entries.
Entries are of four kinds, PLANNED, WRITTEN, TRANSFORM and GENERATE; a mechanical change across repositories is one TRANSFORM entry carrying its own script and dry-run report, and the helper writes code on the repository's `feat/<nnn>-<subject>` branch, never a copied diff. The order is claimed with `spn-devex workstream order claim`, and a landed order keeps its entries and commit range as history.
2. Start from the [order template](../../05-workspace/04-docs/templates/workstream/order-template.md). Name the steps and the entries, and name the template for every page the helper will write.
3. State what the helper never does, and the model it runs on.
4. When the report returns, fold it into the order with `spn-devex workstream order report write` before starting new work.
5. Run the change reviewer on the helper's patch as the order's REVIEW step. It reads the folded report, and the order's LAND step waits for it.
6. Ask for the facts the helper read, each recorded with `spn-devex workstream fact add <workstream> --source <repository>/<path>[:<line>] --fact "…" [--used-by <decision-id,…>]` (an arc-shaped workstream takes `fact write <workstream>/<arc>`), and name the change and its owner.
7. Show the files as a diff tree, and make the acceptance include a fresh review of the patch.

**A workstream of the old shape** carries the order's work as a part of a go, with rows and sheet entries: it writes the brief with `spn-devex workstream go write` and folds the report with `spn-devex workstream report write`.

## Done when

`pretooluse` reads the order for its steps and entries, `agent-model` reads that a launch names its model, and `child-size` reads the size. `page-template` is soft advice and never refuses, so a page written without its template is not stopped.

## Why

Six pages were written on 12-21 by helpers that never opened their template. The rule sat in the order, the check was advice, and a helper that did not read it wrote on.
