<!-- spn:plugin
{
  "id": "contract-step",
  "type": "RUNBOOK",
  "title": "Take the contract step",
  "stage": "build",
  "owner": "spn-apps",
  "version": 1,
  "triggers": [
    "a feature changes a contract",
    "a contract state is added or changed"
  ],
  "steps": [
    {
      "id": "contract",
      "do": "Change the contract first, in the package that owns it",
      "command": null,
      "rule": null
    },
    {
      "id": "validators",
      "do": "Regenerate the contract state validators",
      "command": "spnutils apps gen-validators <package>",
      "rule": null
    },
    {
      "id": "barrel",
      "do": "Regenerate the package's barrel",
      "command": "spnutils apps gen-barrel <package>",
      "rule": null
    },
    {
      "id": "symbols",
      "do": "Regenerate the symbol index",
      "command": "spnutils apps gen-symbols <package>",
      "rule": null
    },
    {
      "id": "check",
      "do": "Typecheck and lint the node",
      "command": "spnutils apps check <package>",
      "rule": null
    },
    {
      "id": "review",
      "do": "Run the contract review before the service, the entry and the screen are written",
      "command": null,
      "rule": null
    }
  ],
  "doneWhen": {
    "check": null,
    "artifact": "The generated files are current and `spnutils apps check` passes."
  },
  "blocking": false,
  "trust": false,
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/01-lifecycle/runbooks/contract-step.md",
        "section": null,
        "seen": "f113a75b"
      }
    ]
  }
}
-->

# Take the contract step

`Runbook: build · spn-apps · v1`

A change that touches a contract is made contract first, and what it regenerates is regenerated before anything is committed.

## Trigger

A requirement changes what a module publishes: a state, a record, a route or a permission.

## Steps

1. Change the contract first, in the package that owns it.
2. Run `spnutils apps gen-validators <package>`.
3. Run `spnutils apps gen-barrel <package>`.
4. Run `spnutils apps gen-symbols <package>`.
5. Run `spnutils apps check <package>` and read the output.
6. Run the contract review before the layers above the contract are written.

## Done when

No check reads this yet. The generated files are current and `spnutils apps check` passes.

## Why

Code written on a contract that then changes is written twice. The contract step fixes the shape first and lets every layer above it follow.
