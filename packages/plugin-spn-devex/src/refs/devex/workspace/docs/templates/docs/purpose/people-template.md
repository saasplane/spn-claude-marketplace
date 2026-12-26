<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/docs/purpose/people-template.md",
        "section": null,
        "seen": "f9ae2049"
      }
    ]
  },
  "template": {
    "pages": [
      "DOCS_SEAT_PURPOSE"
    ],
    "file": "03-people.md",
    "head": "TOPIC",
    "rail": false,
    "sections": [
      {
        "heading": "Overview",
        "required": true,
        "note": "Who the repository is for and who acts in it, in a short paragraph."
      },
      {
        "heading": "Audiences",
        "required": true,
        "note": "Four ### sub-sections, in this order: Contributors (who builds it), Consumers (who builds on it), Out of scope (who it is not for) and Start here (where each reader starts).",
        "subsections": [
          {
            "heading": "Contributors",
            "required": true,
            "depth": {
              "lines": 3
            }
          },
          {
            "heading": "Consumers",
            "required": true,
            "depth": {
              "lines": 3
            }
          },
          {
            "heading": "Out of scope",
            "required": true,
            "depth": {
              "lines": 3
            }
          },
          {
            "heading": "Start here",
            "required": true,
            "depth": {
              "lines": 3
            }
          }
        ]
      },
      {
        "heading": "Actors",
        "required": true,
        "note": "One `::dataset` block over the persona record type of the repository's level, filtered to its own personas: no table is typed by hand and no persona is copied.",
        "depth": {
          "items": 1,
          "block": "dataset"
        }
      }
    ]
  },
  "page": {
    "id": "story-people",
    "variant": "purpose",
    "title": "People",
    "lenses": [
      "{{LENS}}"
    ],
    "status": "{{status}}",
    "description": "{{One sentence under the title: who it is for and who acts in it.}}",
    "summary": "{{One optional paragraph: what the page says, why read on, how it runs.}}",
    "personaCodes": [
      "{{PERSONA_CODE}}"
    ],
    "keywords": []
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/03-tree.md § Why — purpose · 02-document.md § The People page has the same sections in every repository · § A persona is a record, and the People table is drawn from the records
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- A PURPOSE PAGE: one of the six pages of docs/01-purpose/, written as a story for a developer deciding whether to build on the repository. It opens on `## Overview`: no `# Title`, no lead paragraph, no For or Status line. The title is the one word and never carries the repository's name. The Actors table is a `::dataset` block over the record type of the page's level (`ORGANIZATION_PERSONA` for the organization, `ORGANIZATION_PRODUCT_PERSONA` for a product), never a table typed by hand. -->
<!-- COLLECT: read these before writing.
     | Read | Gives |
     | --- | --- |
     | docs/01-purpose/README.md | the order and the six questions |
     | CONCEPT.md, the matching section | the lead to expand, never to contradict |
     | the workspace's persona records (ORGANIZATION_PERSONA, ORGANIZATION_PRODUCT_PERSONA) | the personas the Actors block draws |
-->

## Overview

{{Who the repository is for and who acts in it.}}

## Audiences

### Contributors

{{Who builds it.}}

### Consumers

{{Who builds on it.}}

### Out of scope

{{Who it is not for.}}

### Start here

{{Where each reader starts: one link for each.}}

## Actors

{{One sentence: the people and systems the promises name.}}

::dataset{source="dataset:{{repo}}/{{code}}/ORGANIZATION_PRODUCT_PERSONA" view=table columns=name,kind,group,about sort=group filter={{the repository's own personas}}}
