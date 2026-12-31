<!-- spn:plugin
{
  "id": "first-product-kickoff",
  "type": "RUNBOOK",
  "title": "First Product Kickoff",
  "stage": "ideate",
  "owner": "spn-devex",
  "version": 1,
  "triggers": [
    "the partner takes the first build",
    "a product's first build is about to start"
  ],
  "steps": [
    {
      "id": "read",
      "do": "Read the product's repository, its concept, purpose, domains and planned behaviours, and name each gap once",
      "command": null,
      "rule": "RULE.DEVEX.AGENT.193"
    },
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
      "do": "Open the first-build workstream and write its pages from the layout data",
      "command": "spn-devex workstream open --file <block.json> --note \"<the founder's words>\" --no-kpi \"<why none>\"",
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
        "seen": "cb125d73"
      }
    ]
  }
}
-->

# First Product Kickoff

`Runbook: bootstrap · spn-devex · v1`

The first product's decided domains, and then its first build.

## Trigger

The first product's purpose, journeys and domains are decided in the organization's first conversation, and they stand in the product's repository. The first build is where Docker and the keys are checked.

## Steps

1. Read the product's repository: its concept, purpose pages, domains and planned behaviours. Ask nothing they answer, and name each gap once.
2. Decide the product at a high level with the partner: its contract and its real units. Design is done in real units after the contract.
3. Give every construct term its contract term; the contract holds nothing a construct did not decide.
4. Name each web app's surface category from the person the app is for, never only *site* or *app*.
5. Before the build, check that Docker runs and run `spnutils workspace env show`, which reports each key as set or not.
6. Open the first-build workstream, write its pages from the layout data, and leave each module's inside to when that module is built.

## Done when

No check reads this yet. The product's workstream names its contract, its units and each app's category, and the first-build workstream is open with Docker and the keys checked.

## Why

A module's states and schema decided before the module is built are guesses written as decisions. The kickoff decides the shape and leaves the inside to the build.
