<!-- spn:plugin
{
  "id": "milestone",
  "type": "RUNBOOK",
  "title": "Mark a milestone",
  "stage": "build",
  "owner": "spn-devex",
  "version": 1,
  "triggers": [
    "a pull request merges",
    "a release ships",
    "an arc lands",
    "a workstream closes"
  ],
  "steps": [
    {
      "id": "rows",
      "do": "Stamp the rows the milestone moved",
      "command": "spn-devex workstream row state",
      "rule": "RULE.DEVEX.WORKSPACE.275"
    },
    {
      "id": "note",
      "do": "Write the milestone in the arc's log as a note",
      "command": "spn-devex workstream row note",
      "rule": "RULE.DEVEX.WORKSPACE.275"
    },
    {
      "id": "progress",
      "do": "Write the progress line",
      "command": "spn-devex workstream progress write",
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
    "artifact": "a log note dated after the pull request or the release"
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
        "seen": "97c73562"
      }
    ]
  }
}
-->

# Mark a milestone

`Runbook: build · spn-devex · v1`

A step called by the [pull request](pr-and-merge.md), the [release](candidate-and-release.md) and the close, so that a moment of progress leaves a record in the log.

## Trigger

A pull request has merged, a release has shipped, an arc has landed or a workstream has closed. Tell it the way a teammate would, and write it down where the next window looks.

## Steps

1. Stamp the rows the moment moved, with `spn-devex workstream row state`.
2. Write a note in the arc's log with `spn-devex workstream row note`.
3. Write the progress line with `spn-devex workstream progress write`.
4. Say it to the developer in one warm line.
5. After a group of changes, run the change reviewer before the work is called ready; ready needs that review and a passing proof.

## Done when

No check reads whether a release or a pull request left a log note. `confirmed` checks that a go exists before the first write, and the `close-message` check covers only a workstream's close. This step is yours to keep.

## Why

On 12-21 four releases, six pull requests and six planned workstreams passed with no log note, no stamped row and no warm line. The work ran inside scripts, so nothing triggered `row state` or `report write`, and the rule lived only in prose.
