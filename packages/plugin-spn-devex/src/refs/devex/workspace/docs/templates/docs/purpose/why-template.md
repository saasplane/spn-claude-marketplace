<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/docs/purpose/why-template.md",
        "section": null,
        "seen": "16ca8283"
      }
    ]
  },
  "template": {
    "pages": [
      "DOCS_SEAT_PURPOSE"
    ],
    "file": "01-why.md",
    "head": "TOPIC",
    "rail": false,
    "sections": [
      {
        "heading": "Overview",
        "required": true,
        "note": "The question the page answers, in a short paragraph, and what the reader holds once it is read."
      },
      {
        "heading": "Belief",
        "required": true,
        "note": "The belief the repository starts from, in the reader's words."
      },
      {
        "heading": "Problem",
        "required": true,
        "note": "The problem the belief ends inside, with its cost, one section for each distinct cost."
      },
      {
        "heading": "Stakes",
        "required": true,
        "note": "Why the problem matters now, and what the repository owns in answer; one link to the Vision."
      }
    ]
  },
  "page": {
    "id": "story-why",
    "variant": "purpose",
    "title": "Why",
    "lenses": [
      "{{LENS}}"
    ],
    "status": "{{status}}",
    "description": "{{One sentence under the title: why the repository exists.}}",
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
     | docs/04-capabilities/ and docs/02-constructs/ headings | the problem's evidence |
-->

## Overview

{{Why the repository exists, in a short paragraph.}}

## Belief

{{The belief the repository starts from.}}

## Problem

{{The problem the belief ends inside, and its cost.}}

## Stakes

{{Why it matters now, and what the repository owns in answer.}} Read [Vision]({{link}}).
