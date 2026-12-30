<!-- spn:plugin
{
  "id": "new-module-or-app",
  "type": "RUNBOOK",
  "title": "Add a module or an app",
  "stage": "build",
  "owner": "spn-apps",
  "version": 1,
  "triggers": [
    "a new module is needed",
    "a new app is needed"
  ],
  "steps": [
    {
      "id": "kind",
      "do": "Choose the node's declared kind and its one code",
      "command": null,
      "rule": null
    },
    {
      "id": "scaffold",
      "do": "Scaffold the node",
      "command": "spnutils apps scaffold <selector> [value]",
      "rule": null
    },
    {
      "id": "validate",
      "do": "Validate the node against what its kind requires",
      "command": "spnutils apps validate [selector] [value]",
      "rule": null
    },
    {
      "id": "check",
      "do": "Typecheck and lint it",
      "command": "spnutils apps lint <package>",
      "rule": null
    },
    {
      "id": "record",
      "do": "Record the new node where the workstream names its parts",
      "command": null,
      "rule": null
    }
  ],
  "doneWhen": {
    "check": null,
    "artifact": "The node validates and checks clean."
  },
  "blocking": false,
  "trust": false,
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/01-lifecycle/runbooks/new-module-or-app.md",
        "section": null,
        "seen": "fb1a42c9"
      }
    ]
  }
}
-->

# Add a module or an app

`Runbook: build · spn-apps · v1`

A new node is scaffolded from its declared kind, never copied from another.

## Trigger

A requirement needs a node that does not exist: a module, an app or a package.

## Steps

1. Choose the node's declared kind and its code; the kind decides its layout.
2. Run `spnutils apps scaffold <selector> [value]`.
3. Run `spnutils apps validate` on the new node.
4. Run `spnutils apps lint <package>`.
5. Record the node in the workstream deliverable that names it.

## Done when

No check reads this yet. The node validates and checks clean.

## Why

A node copied from another carries the other node's name and layout. Scaffolding from the declared kind gives the layout the standard states.
