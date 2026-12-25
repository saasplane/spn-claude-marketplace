<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/docs/purpose/vision-template.md",
        "section": null,
        "seen": "3e8c215c"
      }
    ]
  },
  "template": {
    "pages": [
      "DOCS_SEAT_PURPOSE"
    ],
    "file": "02-vision.md",
    "head": "TOPIC",
    "rail": false,
    "sections": [
      {
        "heading": "Overview",
        "required": true,
        "note": "What is true once the problem is solved, in a short paragraph."
      },
      {
        "heading": "Outcomes",
        "required": true,
        "note": "One ### sub-section for each outcome a reader can expect, each a lead sentence and a short paragraph.",
        "subsections": [
          {
            "repeat": {
              "min": 1,
              "max": null
            },
            "heading": {
              "pattern": null,
              "from": "one outcome, named in at most three words"
            },
            "divide": {
              "one": "one outcome a reader can check",
              "split": "when it holds two",
              "merge": "an outcome of one sentence joins its neighbour",
              "order": "the order the reader meets them"
            },
            "depth": {
              "lines": 3
            }
          }
        ]
      }
    ]
  },
  "page": {
    "id": "story-vision",
    "variant": "purpose",
    "title": "Vision",
    "lenses": [
      "{{LENS}}"
    ],
    "status": "{{status}}",
    "description": "{{One sentence under the title: what is true once the problem is solved.}}",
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
     | 01-why.md | the problem each outcome answers |
-->

## Overview

{{What is true once the problem is solved.}}

## Outcomes

### {{Outcome}}

{{A lead sentence, then a short paragraph.}}
