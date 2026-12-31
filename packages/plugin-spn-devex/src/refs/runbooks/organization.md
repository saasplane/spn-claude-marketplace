<!-- spn:plugin
{
  "id": "organization",
  "type": "RUNBOOK",
  "title": "Write the organization workstream",
  "stage": "ideate",
  "owner": "spn-devex",
  "version": 1,
  "triggers": [
    "the organization workstream is written",
    "a new platform's first workstream opens"
  ],
  "steps": [
    {
      "id": "read",
      "do": "Read the layout data and take only the part this workstream needs",
      "command": null,
      "rule": "RULE.DEVEX.AGENT.193"
    },
    {
      "id": "stage",
      "do": "Read the organization's stage from its record, and follow the steps of that stage; ask once when there is none",
      "command": null,
      "rule": "RULE.DEVEX.AGENT.197"
    },
    {
      "id": "write",
      "do": "Write the purpose, the map of products with each planned repository, the brand basics, the team, the goals blueprint and who pays",
      "command": null,
      "rule": null
    },
    {
      "id": "brief",
      "do": "Research the industry brief lens by lens from named, dated sources",
      "command": null,
      "rule": "RULE.DEVEX.AGENT.199"
    },
    {
      "id": "mark",
      "do": "Give every figure one of the four source marks, and invent nothing",
      "command": null,
      "rule": "RULE.DEVEX.AGENT.199"
    },
    {
      "id": "yes",
      "do": "Read every answer back with what stays open, and take the founder's yes",
      "command": "spn-devex workstream layout check <workstream>",
      "rule": "RULE.DEVEX.WORKSPACE.542"
    },
    {
      "id": "repository",
      "do": "Make the first product's repository with its concept, its docs and its open questions, and no code",
      "command": "spnutils apps scaffold repo --stack ts --organization <path to the organization node> --name \"<Product>\"",
      "rule": "RULE.DEVEX.AGENT.193"
    },
    {
      "id": "next",
      "do": "Suggest the first-build workstream, and after it let the partner plan the rest",
      "command": null,
      "rule": "RULE.DEVEX.AGENT.193"
    }
  ],
  "doneWhen": {
    "check": null,
    "artifact": "The organization workstream holds every part above, each either answered or marked open, no figure stands without its source mark, and the first product's repository holds its concept and docs."
  },
  "blocking": false,
  "trust": false,
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/01-lifecycle/runbooks/organization.md",
        "section": null,
        "seen": "38d386c7"
      }
    ]
  }
}
-->

# Write the organization workstream

`Runbook: bootstrap · spn-devex · v1`

The first workstream of a new platform: what the organization is, written from answers and never invented.

## Trigger

The door has been walked and the first answers are in. The organization is the first workstream and it is always made; it is a conversation and needs no Docker.

## Steps

1. Read the layout data and take only the part this workstream needs.
2. Read the stage from the organization's record. A record with no stage is asked once, and the answer is recorded.
3. Write the purpose, the map of products with each one's planned repository, the brand basics (each may be *not yet*), the team, the goals blueprint, and who pays with the model options.
4. Research the industry brief with the [brief skill](../00-bootstrap.md#the-first-workstream), lens by lens, from named and dated sources.
5. Mark each figure with its source; a figure with none is left out.
6. Read every answer back, with the repository's name and each question that stays open, and take the founder's yes.
7. Make the first product's repository from the scaffold, and write its Purpose pages, a page for each domain, the planned behaviours and the three sections of its concept that are written by hand. It holds no package and no app.
8. Suggest the first build next, and stop there. The partner plans the rest.

## Done when

No check reads this yet. The organization workstream holds every part above, each either answered or marked open, no figure stands without its source mark, and the first product's repository holds its concept and docs.

## Why

A foundation laid out ahead of the answers is a plan the partner never chose. The agent writes only what was said and suggests the next step.
