<!-- spn:plugin
{
  "id": "stamping-rows",
  "type": "RUNBOOK",
  "title": "Stamp the rows a run proved",
  "stage": "test",
  "owner": "spn-devex",
  "version": 1,
  "triggers": [
    "a proof run finished",
    "behaviour rows are to be stamped"
  ],
  "steps": [
    {
      "id": "preview",
      "do": "Report the rows the run would change, and write nothing",
      "command": "spn-devex behaviours stamp check",
      "rule": null
    },
    {
      "id": "write",
      "do": "Write what the run found into the rows under the path",
      "command": "spn-devex behaviours stamp write <run> <path>",
      "rule": null
    },
    {
      "id": "gate",
      "do": "Read every SUCCESS row against the run it cites",
      "command": "spn-devex behaviours check",
      "rule": null
    }
  ],
  "doneWhen": {
    "check": null,
    "artifact": "`spn-devex behaviours check` passes."
  },
  "blocking": false,
  "trust": false,
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/01-lifecycle/runbooks/stamping-rows.md",
        "section": null,
        "seen": "79eb636e"
      }
    ]
  }
}
-->

# Stamp the rows a run proved

`Runbook: test · spn-devex · v1`

A run's results are written onto the behaviour rows they prove.

## Trigger

A named run has finished and its results are to be written onto the rows.

## Steps

1. Run `spn-devex behaviours stamp check` and read the rows it would change.
2. Run `spn-devex behaviours stamp write <run> <path>`. Never stamp a whole repository from one node's run.
3. Run `spn-devex behaviours check` and read it clean.

## Done when

No check reads this yet. `spn-devex behaviours check` passes.

## Why

A row stamped from a run that did not name it claims proof nobody has. The check reads each row against the run it cites.
