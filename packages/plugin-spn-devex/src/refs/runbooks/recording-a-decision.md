<!-- spn:plugin
{
  "id": "recording-a-decision",
  "type": "RUNBOOK",
  "title": "Record a decision",
  "stage": "ideate",
  "owner": "spn-devex",
  "version": 1,
  "triggers": [
    "a decision is made in chat",
    "a card is answered"
  ],
  "steps": [
    {
      "id": "answer",
      "do": "Record the card's answer with the option and the person's own words",
      "command": "spn-devex workstream question answer Q<n> --key <option> --words \"…\"",
      "rule": null
    },
    {
      "id": "decision",
      "do": "Write the decision with what was said, its reason, its source and how it is reversed",
      "command": "spn-devex workstream decision write <workstream>/<arc> --said \"…\" --because rule|book|code|purpose --ref <file[:line]> --reverse \"…\"",
      "rule": null
    },
    {
      "id": "land",
      "do": "Name the line of the docs that took the decision",
      "command": "spn-devex workstream question land Q<n> --in <doc>[#line]",
      "rule": "RULE.DEVEX.WORKSPACE.676"
    },
    {
      "id": "say",
      "do": "Say what was recorded and where, in one line",
      "command": null,
      "rule": null
    }
  ],
  "doneWhen": {
    "check": null,
    "artifact": "The question reads answered, the decision is written, and a line of the docs names it."
  },
  "blocking": false,
  "trust": false,
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/01-lifecycle/runbooks/recording-a-decision.md",
        "section": null,
        "seen": "0ae2f636"
      }
    ]
  }
}
-->

# Record a decision

`Runbook: ideate · spn-devex · v1`

A decision said in chat becomes a record that names its reason, its source and how it is reversed.

## Trigger

The person has decided: a card answered, or a plain yes to a recommendation. The decision is written down before the next piece of work.

## Steps

1. Run `spn-devex workstream question answer Q<n> --key <option> --words "…"` with the person's own words.
2. Run `spn-devex workstream decision write <workstream>/<arc>` with `--said`, `--because`, `--ref` and `--reverse`, so the decision names its reason and how it is undone.
3. Run `spn-devex workstream question land Q<n> --in <doc>[#line]`. A decided item with no line of the docs that took it is refused at the close gate.
4. Say in one line what was recorded and where.

## Done when

No check reads this yet. The question reads answered, the decision is written, and a line of the docs names it.

## Why

A decision kept only in the chat is made again the next window, often the other way. The record is what the next window reads first.
