<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/docs/purpose/what-template.md",
        "section": null,
        "seen": "20abbb00"
      }
    ]
  },
  "template": {
    "pages": [
      "DOCS_SEAT_PURPOSE"
    ],
    "file": "04-what.md",
    "head": "TOPIC",
    "rail": false,
    "sections": [
      {
        "heading": "Overview",
        "required": true,
        "note": "What the reader gets, in a short paragraph."
      },
      {
        "heading": "Definition",
        "required": true,
        "note": "What the repository is, in one sentence and a short paragraph."
      },
      {
        "heading": "Parts",
        "required": true,
        "note": "What it holds, one ### sub-section for each part, each with what it gives the reader.",
        "subsections": [
          {
            "repeat": {
              "min": 1,
              "max": null
            },
            "heading": {
              "pattern": null,
              "from": "one part, named in at most three words"
            },
            "divide": {
              "one": "one thing the reader gets",
              "split": "when it holds two",
              "merge": "a part of one sentence joins its neighbour",
              "order": "the order the reader meets them"
            },
            "depth": {
              "lines": 3
            }
          }
        ]
      },
      {
        "heading": "Limits",
        "required": true,
        "note": "What the repository is not, as a short list.",
        "depth": {
          "items": 3,
          "block": "list"
        }
      }
    ]
  },
  "page": {
    "id": "story-what",
    "variant": "purpose",
    "title": "What",
    "lenses": [
      "{{LENS}}"
    ],
    "status": "{{status}}",
    "description": "{{One sentence under the title: what you get.}}",
    "summary": "{{One optional paragraph: what the page says, why read on, how it runs.}}",
    "personaCodes": [
      "{{PERSONA_CODE}}"
    ],
    "keywords": []
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/03-tree.md § Why — purpose: the repository's Why, written as a story · 05-pages.md § The masthead, and the opening
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- A PURPOSE PAGE: one of the six pages of docs/01-purpose/, written as a story for a developer deciding whether to build on the repository. It opens on `## Overview`: no `# Title`, no lead paragraph, no For or Status line. The title is the one word and never carries the repository's name. -->
<!-- COLLECT: read these before writing.
     | Read | Gives |
     | --- | --- |
     | docs/01-purpose/README.md | the order and the six questions |
     | CONCEPT.md, the matching section | the lead to expand, never to contradict |
     | docs/02-constructs/ domain READMEs | the parts |
-->

## Overview

{{What the reader gets.}}

## Definition

{{What the repository is.}}

## Parts

### {{Part}}

{{What it gives the reader.}}

## Limits

- {{What it is not.}}
