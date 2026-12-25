<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/docs/purpose/how-template.md",
        "section": null,
        "seen": "72bb2474"
      }
    ]
  },
  "template": {
    "pages": [
      "DOCS_SEAT_PURPOSE"
    ],
    "file": "05-how.md",
    "head": "TOPIC",
    "rail": false,
    "sections": [
      {
        "heading": "Overview",
        "required": true,
        "note": "How the repository thinks, decides and works, in a short paragraph."
      },
      {
        "heading": "Thinking",
        "required": true,
        "note": "The ideas the repository thinks with, each a ### sub-section.",
        "subsections": [
          {
            "repeat": {
              "min": 1,
              "max": null
            },
            "heading": {
              "pattern": null,
              "from": "one idea, named in at most three words"
            },
            "divide": {
              "one": "one idea",
              "split": "when it holds two",
              "merge": "an idea of one sentence joins its neighbour",
              "order": "the order the reader needs them"
            },
            "depth": {
              "lines": 3
            }
          }
        ]
      },
      {
        "heading": "Deciding",
        "required": true,
        "note": "What comes first when two goods meet, and how a decision is made.",
        "depth": {
          "lines": 4
        }
      },
      {
        "heading": "Working",
        "required": true,
        "note": "How the work is done, in the order a reader meets the steps.",
        "depth": {
          "lines": 4
        }
      },
      {
        "heading": "Next",
        "required": true,
        "note": "Where to go next: the two or three pages to read.",
        "depth": {
          "lines": 2
        }
      }
    ]
  },
  "page": {
    "id": "story-how",
    "variant": "purpose",
    "title": "How",
    "lenses": [
      "{{LENS}}"
    ],
    "status": "{{status}}",
    "description": "{{One sentence under the title: how it thinks, decides and works.}}",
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
     | docs/04-capabilities/01-devex/ chapters on working | the way of working |
-->

## Overview

{{How the repository thinks, decides and works.}}

## Thinking

### {{Idea}}

{{What it says, and what it changes for the reader.}}

## Deciding

{{What comes first, and how a decision is made.}}

## Working

{{How the work is done, step by step.}}

## Next

Read [{{page}}]({{link}}) and [{{page}}]({{link}}).
