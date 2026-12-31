<!-- spn:plugin
{
  "id": "proof-run",
  "type": "RUNBOOK",
  "title": "Run a proof",
  "stage": "test",
  "owner": "spn-devex",
  "version": 2,
  "triggers": [
    "a change is ready to be proved",
    "a proof run is asked for"
  ],
  "steps": [
    {
      "id": "name",
      "do": "Choose a fresh run name",
      "command": null,
      "rule": null
    },
    {
      "id": "tiers",
      "do": "Run each tier the node owes once, under the run name",
      "command": "spnutils apps test <tier> <run> <package>",
      "rule": null
    },
    {
      "id": "read",
      "do": "Read each result whole, and name any case that did not run",
      "command": null,
      "rule": null
    },
    {
      "id": "one",
      "do": "Run one heavy run at a time, unless the developer says the machine is free",
      "command": null,
      "rule": null
    },
    {
      "id": "stamp",
      "do": "Stamp the rows the run proved, as the [stamping runbook](stamping-rows.md) orders",
      "command": null,
      "rule": null
    }
  ],
  "doneWhen": {
    "check": null,
    "artifact": "Every owed tier has a result under the run name."
  },
  "blocking": false,
  "trust": false,
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/01-lifecycle/runbooks/proof-run.md",
        "section": null,
        "seen": "f1704d02"
      }
    ]
  }
}
-->

# Run a proof

`Runbook: test · spn-devex · v2`

A change is proved by one named run of each tier it owes.

## Trigger

A change is built and is to be proved. A tier runs once, under a run name.

## Steps

1. Choose a fresh run name.
2. Run each tier the node owes once with `spnutils apps test <tier> <run> <package>`.
3. Read each result whole and name any case that did not run.
4. Run one heavy run at a time, unless the developer says the machine is free.
5. Stamp the rows the run proved.

## Done when

No check reads this yet. Every owed tier has a result under the run name.

## Why

A suite run twice proves nothing the first run did not; a suite that is only partly read proves less than it seems.
