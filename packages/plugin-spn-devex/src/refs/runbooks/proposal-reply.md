<!-- spn:plugin
{
  "id": "proposal-reply",
  "type": "RUNBOOK",
  "title": "Reply to a shape in chat",
  "stage": "ideate",
  "owner": "spn-devex",
  "version": 1,
  "triggers": [
    "a shape is proposed in chat",
    "a proposal is to be shown for review"
  ],
  "steps": [
    {
      "id": "said",
      "do": "Ask whether what the person already said answers the question before raising a card",
      "command": null,
      "rule": "RULE.DEVEX.FUNCTION.116"
    },
    {
      "id": "panel",
      "do": "Send a proposal with one sign of complexity or more to one fresh panel before it is shown",
      "command": null,
      "rule": "RULE.DEVEX.FUNCTION.115"
    },
    {
      "id": "one",
      "do": "Keep one proposal current in place, at the depth asked",
      "command": null,
      "rule": "RULE.DEVEX.AGENT.185"
    },
    {
      "id": "cards",
      "do": "Raise each open part as a card with options and a recommendation",
      "command": "spn-devex workstream question raise <workstream>/<arc> --file card.json",
      "rule": null
    },
    {
      "id": "enough",
      "do": "Call the discussion enough only when the lenses were convened fresh and the marks say what is undecided",
      "command": null,
      "rule": "RULE.DEVEX.AGENT.203"
    }
  ],
  "doneWhen": {
    "check": null,
    "artifact": "The reply is one proposal whose open parts are cards, and every part carries its mark."
  },
  "blocking": false,
  "trust": false,
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/01-lifecycle/runbooks/proposal-reply.md",
        "section": null,
        "seen": "cecd026a"
      }
    ]
  }
}
-->

# Reply to a shape in chat

`Runbook: ideate · spn-devex · v1`

How a proposed shape is answered: tested by a fresh panel, kept as one page, and with open parts as cards.

## Trigger

A shape is discussed in chat: a new domain, a boundary, a model. The reply is a proposal the person can read in one go.

## Steps

1. Ask first whether what has already been said in the exchange answers the point, and record the answer where it does.
2. A proposal with one sign of complexity or more goes to one fresh panel, given the problem and the nearest constructs, before the person sees it.
3. Keep one proposal current in place and show it at the depth asked; never a second copy.
4. Raise each open part as a card with its options and a recommendation, using `spn-devex workstream question raise`.
5. Mark each part decided, open or undecided, and call the discussion enough only when the lenses were convened fresh.

## Done when

No check reads this yet. The reply is one proposal whose open parts are cards, and every part carries its mark.

## Why

A shape shown before it is tested comes back changed, and a question asked that was already answered costs the person a second answer.
