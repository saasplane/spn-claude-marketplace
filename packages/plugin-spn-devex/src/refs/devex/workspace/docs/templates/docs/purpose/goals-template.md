<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/docs/purpose/goals-template.md",
        "section": null,
        "seen": "4f9b80fb"
      }
    ]
  },
  "template": {
    "pages": [
      "DOCS_SEAT_PURPOSE"
    ],
    "file": "06-goals.md",
    "head": "TOPIC",
    "rail": false,
    "sections": [
      {
        "heading": "Overview",
        "required": true,
        "note": "How we know the repository works, in a short paragraph."
      },
      {
        "heading": "North star",
        "required": true,
        "note": "The one measure the repository is judged by, in bold, and how it reads."
      },
      {
        "heading": "Goals",
        "required": true,
        "note": "The one generated part, \"Goals\", after the north star: the docs build writes it from the workspace's goal records for the repository's product, between the `spn:generated goals` markers. Nobody edits inside them.",
        "generated": "goals"
      },
      {
        "heading": "What we refuse",
        "required": true,
        "note": "What the repository will not do, as a short list.",
        "depth": {
          "items": 3,
          "block": "list"
        }
      },
      {
        "heading": "Where it reads",
        "required": true,
        "note": "Where each measure is read, as links.",
        "depth": {
          "lines": 3
        }
      }
    ]
  },
  "page": {
    "id": "story-goals",
    "variant": "purpose",
    "title": "Goals",
    "lenses": [
      "{{LENS}}"
    ],
    "status": "{{status}}",
    "description": "{{One sentence under the title: how we know it works.}}",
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
<!-- A PURPOSE PAGE: one of the six pages of docs/01-purpose/, written as a story for a developer deciding whether to build on the repository. It opens on `## Overview`: no `# Title`, no lead paragraph, no For or Status line. The title is the one word and never carries the repository's name. The page's Markdown holds only the written parts: the north star, What we refuse and Where it reads. The organization's Goals page keeps listing its products and holds no goal of its own. -->
<!-- COLLECT: read these before writing.
     | Read | Gives |
     | --- | --- |
     | docs/01-purpose/README.md | the order and the six questions |
     | CONCEPT.md, the matching section | the lead to expand, never to contradict |
     | the workspace's goal records for the repository's product | the generated Goals part |
-->

## Overview

{{How we know the repository works, in a short paragraph: the north star, the goals, and the bar.}}

## North star

**{{The measure}}**: {{what it is, and how it reads.}}

## Goals

{{One sentence: the goals below are generated from the workspace's goal records.}}

<!-- spn:region {"type":"GENERATED","kind":"goals","by":"the docs build","note":"from the workspace's goal records for the {{Node}}"} -->
<!-- /spn:region -->

## What we refuse

- {{What the repository will not do.}}

## Where it reads

{{Where each measure is read, as links.}}
