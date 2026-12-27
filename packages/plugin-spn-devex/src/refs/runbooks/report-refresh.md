<!-- spn:plugin
{
  "id": "report-refresh",
  "type": "RUNBOOK",
  "title": "Refresh a report",
  "stage": "measure",
  "owner": "spn-devex",
  "version": 1,
  "triggers": [
    "a report is asked for",
    "a report is older than the work it describes"
  ],
  "steps": [
    {
      "id": "measure",
      "do": "Measure the written, built and proved, and the gaps",
      "command": "spn-devex coverage measure",
      "rule": null
    },
    {
      "id": "audit",
      "do": "Read the documents against the code and the standard",
      "command": "spn-devex docs audit report",
      "rule": null
    },
    {
      "id": "write",
      "do": "Write the report as records of the insights dataset with the report skill",
      "command": null,
      "rule": null
    },
    {
      "id": "date",
      "do": "Name the commit and the moment it was measured",
      "command": null,
      "rule": null
    }
  ],
  "doneWhen": {
    "check": null,
    "artifact": "The report's records name the commit they read."
  },
  "blocking": false,
  "trust": false,
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/01-lifecycle/runbooks/report-refresh.md",
        "section": null,
        "seen": "4721bc75"
      }
    ]
  }
}
-->

# Refresh a report

`Runbook: measure · spn-devex · v1`

A repository's report is measured again from the repository as it stands.

## Trigger

A report says where a repository stands. It is true of the commit it read and is replaced by its next run.

## Steps

1. Run `spn-devex coverage measure`.
2. Run `spn-devex docs audit report` for the gap scan.
3. Write the report as records of the insights dataset with the report skill; the page is drawn from the data.
4. Name the commit and the moment it was measured.

## Done when

No check reads this yet. The report's records name the commit they read.

## Why

A report kept up by hand drifts from the repository. A new measurement always reads the repository as it stands.
