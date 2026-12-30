<!-- spn:plugin
{
  "id": "challenge-round",
  "type": "RUNBOOK",
  "title": "Run the challenge round before proposing a shape",
  "stage": "ideate",
  "owner": "spn-devex",
  "version": 4,
  "triggers": [
    "a shape is about to be proposed in chat",
    "a part is about to be proposed with a pattern",
    "a release's first plan is about to be written"
  ],
  "steps": [
    {
      "id": "frame",
      "do": "Write the problem and the nearest constructs, and no proposal",
      "command": "spn-devex workstream decision raise <workstream> --kind QUESTION --file <card.json> [--part <id>]",
      "rule": "RULE.DEVEX.FUNCTION.115"
    },
    {
      "id": "panel",
      "do": "Convene the fresh lenses and wait for their first answers",
      "command": null,
      "rule": "RULE.DEVEX.FUNCTION.116"
    },
    {
      "id": "cut",
      "do": "Cut the draft from what the lenses said, then propose once",
      "command": null,
      "rule": "RULE.DEVEX.AGENT.124"
    },
    {
      "id": "record",
      "do": "Keep one proposal current in the arc's notes, ended by the developer's approval; the lenses' answers are recorded as facts",
      "command": "spn-devex workstream fact add <workstream> --source <repository>/<path>[:<line>] --fact \"…\"",
      "rule": "RULE.DEVEX.AGENT.185"
    },
    {
      "id": "marks",
      "do": "Mark each part of the proposal Today (with its source), Decided (with its anchor) or New; a New part names its nearest existing construct, or says none was found",
      "command": null,
      "rule": "RULE.DEVEX.AGENT.221"
    },
    {
      "id": "views",
      "do": "Show the panel's verdict in the proposal's Views",
      "command": null,
      "rule": "RULE.DEVEX.AGENT.203"
    }
  ],
  "doneWhen": {
    "check": "split-plan",
    "artifact": "a panel verdict on record before a release's first plan, and before a part's proposal sets a pattern"
  },
  "blocking": false,
  "trust": false,
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/01-lifecycle/runbooks/challenge-round.md",
        "section": null,
        "seen": "0f30f3dc"
      }
    ]
  }
}
-->

# Run the challenge round before proposing a shape

`Runbook: ideate · spn-devex · v4`

Fresh readers answer the problem first, and only then is the shape drafted and cut.

## Trigger

You are about to put a shape in chat, to set a pattern in a part's proposal, or to write a release's first plan. Fresh panels answer first, and the draft is cut afterwards; it is not run after many turns of one view.

## Steps

1. Write the problem and the constructs nearest to it, and no proposal: raise the problem as a card of kind `QUESTION` with `spn-devex workstream decision raise <workstream> --kind QUESTION --file <card.json> [--part <id>]`. Its words are the brief a fresh view reads.
2. Convene the lenses with the `spn-panel` agent, one lens each, and read their first answers before any proposal is written.
3. Draft from what they said, and cut it.
4. Propose once, and keep one copy of it current in the arc's notes, shown updated each time; the developer's approval is the decision, recorded in the reply that gives it as a question already answered (`decision add <workstream> --kind QUESTION --answered --words "…" --binds Q<n>`). Record what the lenses read with `spn-devex workstream fact add <workstream> --source <repository>/<path>[:<line>] --fact "…"`.
5. Mark each part of the proposal Today (with its source), Decided (with its anchor) or New; a New part names its nearest existing construct, or says none was found.
6. Show the panel's verdict in the proposal's Views.

## Done when

`split-plan` refuses a release's first plan with no panel verdict on record. That reads the plan after the shape is shown, so no check reads a chat proposal; the order of steps 1 to 3 is yours to keep.

## Why

The round ran only when asked, on 12-19 and again on 12-21. The only enforcement came after the shape was written and shown, and the reminder sat in memory, where nothing opened it at the moment of proposing.
