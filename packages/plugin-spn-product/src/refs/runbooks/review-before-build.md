<!-- spn:plugin
{
  "id": "review-before-build",
  "type": "RUNBOOK",
  "title": "Review a product before Build takes it",
  "stage": "ideate",
  "owner": "spn-product",
  "version": 1,
  "triggers": [
    "product pages are written and about to be approved",
    "someone asks whether a product is ready for Build"
  ],
  "steps": [
    {
      "id": "convene",
      "do": "Read the product's pages whole with the review skill",
      "command": null,
      "rule": "RULE.DEVEX.AGENT.203"
    },
    {
      "id": "findings",
      "do": "List each finding against the book rule it breaks",
      "command": null,
      "rule": null
    },
    {
      "id": "fix",
      "do": "Fix each finding in the page it names",
      "command": null,
      "rule": null
    },
    {
      "id": "ready",
      "do": "Say ready only with the review report and a passing proof",
      "command": null,
      "rule": "RULE.DEVEX.AGENT.206"
    }
  ],
  "doneWhen": {
    "check": null,
    "artifact": "The review report is in the workstream and every finding is closed."
  },
  "blocking": false,
  "trust": false,
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/01-lifecycle/runbooks/review-before-build.md",
        "section": null,
        "seen": "c3de3f45"
      }
    ]
  }
}
-->

# Review a product before Build takes it

`Runbook: ideate · spn-product · v1`

The last read of a product's pages against the book, before they are approved.

## Trigger

The product's pages are written. Before Build takes them, one reader reads the shape back against the book.

## Steps

1. Convene the product review on the pages whole.
2. List each finding with the book rule it breaks.
3. Fix each in the page it names, and read the page again.
4. Say the product is ready only when the review report is in and the proof passes.

## Done when

No check reads this yet. The review report is in the workstream and every finding is closed.

## Why

Build takes the pages as written; a gap left in them costs a rework in code. One read before Build is the cheapest place to find it.
