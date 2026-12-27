<!-- spn:plugin
{
  "id": "incident-response",
  "type": "RUNBOOK",
  "title": "Respond to an incident",
  "stage": "operate",
  "owner": "spn-devex",
  "version": 1,
  "triggers": [
    "a live failure is reported",
    "an alert fires on a running platform"
  ],
  "steps": [
    {
      "id": "observe",
      "do": "Read the signals: the correlated logs, the health answer, the audit trail",
      "command": null,
      "rule": null
    },
    {
      "id": "contain",
      "do": "Contain the failure with the smallest paved-road change",
      "command": null,
      "rule": null
    },
    {
      "id": "record",
      "do": "Write what happened, what was done and what changed, dated",
      "command": null,
      "rule": null
    },
    {
      "id": "fix",
      "do": "Fix the cause as an ordinary change through the phases",
      "command": null,
      "rule": null
    },
    {
      "id": "return",
      "do": "Return the lesson as the next requirement or rule",
      "command": null,
      "rule": null
    }
  ],
  "doneWhen": {
    "check": null,
    "artifact": "A dated incident record exists and the fix has a change of its own."
  },
  "blocking": false,
  "trust": false,
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/01-lifecycle/runbooks/incident-response.md",
        "section": null,
        "seen": "ef91040e"
      }
    ]
  }
}
-->

# Respond to an incident

`Runbook: operate · spn-devex · v1`

A live failure is handled by steps, recorded as it is handled, and returned to the loop.

## Trigger

A running platform is failing. Anything done by hand is recorded where it was done.

## Steps

1. Read the signals first: the logs by correlation identity, the health answer and the audit trail.
2. Contain the failure with the smallest paved-road change; a change by hand is allowed only when recorded.
3. Write the incident record: what happened, what was done and what changed. A record that is overwritten is not a record.
4. Fix the cause as an ordinary change that goes through build, test and deliver.
5. Turn the lesson into the next requirement or the next rule.

## Done when

No check reads this yet. A dated incident record exists and the fix has a change of its own.

## Why

An incident handled from memory leaves nothing for the next one. The record is what makes the next response shorter.
