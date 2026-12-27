<!-- spn:plugin
{
  "id": "offer-and-readings",
  "type": "RUNBOOK",
  "title": "Write the offer from the readings",
  "stage": "ideate",
  "owner": "spn-product",
  "version": 1,
  "triggers": [
    "a product's offer is being written",
    "a reading is added to the brief"
  ],
  "steps": [
    {
      "id": "readings",
      "do": "List the readings the offer rests on, each with its source and date",
      "command": null,
      "rule": "RULE.DEVEX.AGENT.199"
    },
    {
      "id": "offer",
      "do": "Write the offer in the customer's words, one claim for each reading",
      "command": null,
      "rule": null
    },
    {
      "id": "gaps",
      "do": "Name every claim with no reading and mark it open",
      "command": null,
      "rule": null
    },
    {
      "id": "show",
      "do": "Show the offer with its readings beside it for the partner to read",
      "command": null,
      "rule": null
    }
  ],
  "doneWhen": {
    "check": null,
    "artifact": "Every claim of the offer links to a reading, or reads open."
  },
  "blocking": false,
  "trust": false,
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/01-lifecycle/runbooks/offer-and-readings.md",
        "section": null,
        "seen": "f03b1844"
      }
    ]
  }
}
-->

# Write the offer from the readings

`Runbook: ideate · spn-product · v1`

A product's offer is written from what was read, with each reading kept beside it.

## Trigger

The brief is written and a product's offer — what it gives and to whom — is to be put into words.

## Steps

1. List the readings the offer rests on, each with its source and date.
2. Write the offer in the customer's words, one claim for each reading.
3. A claim with no reading is marked open and never stated as fact.
4. Show the offer with its readings beside it.

## Done when

No check reads this yet. Every claim of the offer links to a reading, or reads open.

## Why

An offer with no readings behind it is a hope. Keeping the reading beside the claim lets the partner challenge the evidence and not only the wording.
