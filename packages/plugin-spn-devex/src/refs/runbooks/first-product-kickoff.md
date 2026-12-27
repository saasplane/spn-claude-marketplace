<!-- spn:plugin
{
  "id": "first-product-kickoff",
  "type": "RUNBOOK",
  "title": "Kick off the first product",
  "stage": "bootstrap",
  "owner": "spn-devex",
  "version": 1,
  "triggers": [
    "the partner takes the first product",
    "a product's first build is about to start"
  ],
  "steps": [
    {
      "id": "shape",
      "do": "Decide the product at a high level: its contract and its real units, with no tree file beside them",
      "command": null,
      "rule": "RULE.DEVEX.AGENT.194"
    },
    {
      "id": "terms",
      "do": "Give every construct term its contract term, and keep out of the contract what no construct decided",
      "command": null,
      "rule": "RULE.DEVEX.AGENT.195"
    },
    {
      "id": "category",
      "do": "Name each web app's surface category from the person it is for: MARKETING, RESOURCES, MARKETPLACE, DASHBOARD or PORTAL",
      "command": null,
      "rule": "RULE.DEVEX.FUNCTION.109"
    },
    {
      "id": "ground",
      "do": "Check Docker and read each provider key as set or not set",
      "command": "spnutils workspace env show",
      "rule": "RULE.DEVEX.AGENT.196"
    },
    {
      "id": "open",
      "do": "Open the first-build workstream",
      "command": null,
      "rule": null
    }
  ],
  "doneWhen": {
    "check": null,
    "artifact": "The product's workstream names its contract, its units and each app's category, and the first-build workstream is open with Docker and the keys checked."
  },
  "blocking": false,
  "trust": false,
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/01-lifecycle/runbooks/first-product-kickoff.md",
        "section": null,
        "seen": "08c2aad5"
      }
    ]
  }
}
-->

# Kick off the first product

`Runbook: bootstrap · spn-devex · v1`

The second and third workstreams of a new platform: one product's shape, then its first build.

## Trigger

The organization is written and the partner picks one product to shape. Its first build is where Docker and the keys are checked.

## Steps

1. Decide the product at a high level with the partner: its contract and its real units. Design is done in real units after the contract.
2. Give every construct term its contract term; the contract holds nothing a construct did not decide.
3. Name each web app's surface category from the person the app is for, never only *site* or *app*.
4. Before the build, check that Docker runs and run `spnutils workspace env show`, which reports each key as set or not.
5. Open the first-build workstream, and leave each module's inside to when that module is built.

## Done when

No check reads this yet. The product's workstream names its contract, its units and each app's category, and the first-build workstream is open with Docker and the keys checked.

## Why

A module's states and schema decided before the module is built are guesses written as decisions. The kickoff decides the shape and leaves the inside to the build.
