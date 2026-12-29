<!-- spn:plugin
{
  "id": "recording-a-decision",
  "type": "RUNBOOK",
  "title": "Record a decision",
  "stage": "ideate",
  "owner": "spn-devex",
  "version": 2,
  "triggers": [
    "a decision is made in chat",
    "a question is answered"
  ],
  "steps": [
    {
      "id": "answer",
      "do": "Record the person's answer as a decision with the person's own words quoted; several in one reply go in one batch",
      "command": "spn-devex workstream decision batch <workstream> <file>",
      "rule": "RULE.DEVEX.AGENT.243"
    },
    {
      "id": "decision",
      "do": "Decide a decision that was raised open, with the person's words; or park or drop it with its reason",
      "command": "spn-devex workstream decision decide <decision-id> --decided \"…\"",
      "rule": null
    },
    {
      "id": "land",
      "do": "Open the change that carries the decision into the docs or the code, so a decided decision leads to a file that took it",
      "command": "spn-devex workstream change open <workstream> --words \"…\" --decision <id>",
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
    "artifact": "The decision reads DECIDED with the person's words, and a change carries it into a file."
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
        "seen": "a8ac5b41"
      }
    ]
  }
}
-->

# Record a decision

`Runbook: ideate · spn-devex · v2`

A decision said in chat becomes a record of the workstream that quotes the person's words, names who decided it, and leads to the change that carries it.

## Trigger

The person has decided: a question answered, or a plain yes to a recommendation. The decision is written down before the next piece of work.

## Steps

1. Record the answer in the reply that gives it: `spn-devex workstream decision batch <workstream> <file>`, the file's lines being `quote | decided`, or `decision add <workstream> --kind DIRECTION --words "…"` for one, with the person's own words quoted.
2. When the decision was raised open as a question or a suggestion, run `spn-devex workstream decision decide <decision-id> --decided "…"`; only its decider decides. A decision that will not be taken now is parked with `decision park <decision-id> --reason "…"` and one that fell away is dropped with `decision drop`; one a newer decision replaces is marked with `decision supersede <decision-id> --by <new-decision-id>`.
3. Run `spn-devex workstream change open <workstream> --words "…" --decision <id>`, so the decision leads to a change that names the file that took it. A decided decision with no change is refused at the close gate.
4. Say in one line what was recorded and where.

## Done when

No check reads this yet. The decision reads DECIDED with the person's words, and a change carries it into a file.

## Why

A decision kept only in the chat is made again the next window, often the other way. The record is what the next window reads first.
