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
      "do": "Record the person's answer as a question already answered, with the person's own words quoted; several in one reply go in one file",
      "command": "spn-devex workstream decision add <workstream> --file <file>",
      "rule": "RULE.DEVEX.AGENT.243"
    },
    {
      "id": "decision",
      "do": "Answer a question that was raised open, with the person's words; or drop it with its reason",
      "command": "spn-devex workstream decision answer <decision-id> --words \"…\" [--choice <letter>]",
      "rule": null
    },
    {
      "id": "land",
      "do": "Open the change that carries the decision into the docs or the code, so an answered question leads to a file that took it",
      "command": "spn-devex workstream change open <workstream> --words \"…\" --decision <id> --impact ADDITIVE|BREAKING --reach PRODUCT|EVERYONE",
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
    "artifact": "The question reads ANSWERED with the person's words, and a change carries it into a file."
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
        "seen": "746b94e8"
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

1. Record the answer in the reply that gives it: `spn-devex workstream decision add <workstream> --kind QUESTION --answered --words "…" --binds Q<n>`, the person's own words quoted and `--binds` naming what the words settle; several in one reply go in one file, `decision add <workstream> --file <file>`, the file's lines being `quote | binds`. A decision the person tells is a question recorded already answered, never a kind of its own.
2. When the card was raised open as a question or a suggestion, run `spn-devex workstream decision answer <decision-id> --words "…"`, with `--choice <letter>` where its card holds options; only its decider answers. A question that fell away, or that a newer one replaces, is dropped with `decision drop <decision-id> --words "…" [--by <new-decision-id>]`, the one verb that removes; a suggestion that waits is moved with `decision state set <decision-id> parked --words "…" --deliverable <id>`, naming the part of the work it touches. Then write the answer into the page it settles and name that page with `decision land <decision-id> --in <page-id>`, the workstream's own id for its Overview, and into the book's decisions register where it binds beyond the workstream.
3. Run `spn-devex workstream change open <workstream> --words "…" --decision <id> --impact ADDITIVE|BREAKING --reach PRODUCT|EVERYONE`, so the decision leads to a change that names the file that took it. An answered question with no change is refused at the close gate.
4. Say in one line what was recorded and where.

## Done when

No check reads this yet. The question reads ANSWERED with the person's words, and a change carries it into a file.

## Why

A decision kept only in the chat is made again the next window, often the other way. The record is what the next window reads first.
