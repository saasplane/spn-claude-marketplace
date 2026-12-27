<!-- spn:plugin
{
  "id": "helper-order",
  "type": "RUNBOOK",
  "title": "Write a helper's order",
  "stage": "build",
  "owner": "spn-devex",
  "version": 1,
  "triggers": [
    "a part of a go is about to be delegated",
    "a helper is about to be launched"
  ],
  "steps": [
    {
      "id": "write",
      "do": "Write the brief from a part of the plan, naming its rows and entries",
      "command": "spn-devex workstream go write",
      "rule": "RULE.DEVEX.WORKSPACE.327"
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
      "do": "Fold the helper's report before any new work",
      "command": "spn-devex workstream report write",
      "rule": "RULE.DEVEX.WORKSPACE.462"
    },
    {
      "id": "facts",
      "do": "Ask for the facts the helper read, each recorded with workstream fact write, and name the change and its owner",
      "command": null,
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
    "artifact": "the order naming its row and entries, and the launch naming its model"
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
        "seen": "9f091e45"
      }
    ]
  }
}
-->

# Write a helper's order

`Runbook: build · spn-devex · v1`

One brief for one delegated piece of work, with its limits, and the report folded back afterwards.

## Trigger

A go is running and a part of it goes to a helper, or a page is to be written by one. The brief is the only context the helper has.

## Steps

1. Run `spn-devex workstream go write` to write the brief from a part of the plan; `workstream sheet show` prints the entries it holds.
2. Start from the [order template](../05-workspace/04-docs/templates/workstream/order-template.md). Name the row and the entries, and name the template for every page the helper will write.
3. State what the helper never does, and the model it runs on.
4. When the report returns, fold it with `spn-devex workstream report write` before starting new work.
5. Ask for the facts the helper read, each recorded with workstream fact write, and name the change and its owner.
6. Show the files as a diff tree, and make the acceptance include a fresh review of the patch.

## Done when

`pretooluse` reads the order for its row and entries, `agent-model` reads that a launch names its model, and `child-size` reads the size. `page-template` is soft advice and never refuses, so a page written without its template is not stopped.

## Why

Six pages were written on 12-21 by helpers that never opened their template. The rule sat in the order, the check was advice, and a helper that did not read it wrote on.
