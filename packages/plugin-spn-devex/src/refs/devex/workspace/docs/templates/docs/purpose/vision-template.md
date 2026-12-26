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
        "seen": "320bc97f"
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
        "note": "What is true once the problem is solved, in a short paragraph. Block: prose."
      },
      {
        "heading": "Statement",
        "required": true,
        "note": "The vision in one sentence, then what is true for each person it serves. Block: prose (never a figure)."
      },
      {
        "heading": "Promises",
        "required": false,
        "note": "What is kept at every stage; each ends with Kept by, a link into How. Block: prose, a ### for each, or a list of one line each."
      },
      {
        "heading": "Horizons",
        "required": false,
        "note": "What becomes possible next, in order. Something new a customer can now do is a horizon, never a release or a date. Block: organization: a three-line table; product: figure (chain) of the growth stages, then a ### for each with a three-line table."
      },
      {
        "heading": "Scale",
        "required": false,
        "note": "How far each step stretches without a rebuild. More of what is already possible is scale. Block: table of axis and how it grows, or prose."
      }
    ]
  },
  "page": {
    "id": "story-vision",
    "type": "PURPOSE_VISION",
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

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/02-document.md § The Purpose pages
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- A PURPOSE PAGE: the Vision page of docs/01-purpose/, written at the level named in the table below as a story for a reader deciding whether to build on what it makes. It opens on `## Overview`: no `# Title`, no lead paragraph, no For or Status line. The title is the one word and never carries the repository's name. Written at: Organization and Product; a repository does not write it and links up. The chapter's rules on headings and on saying each thing once apply. -->
<!-- COVERAGE: what each section holds at each level. Core sections are always written; optional ones are written once they are real, never invented. A dash means that level does not write the section. The agent checks coverage, never headings. Sub-sections are free inside any section.
     | Section | Core or optional | Block | Organization | Product | Repository |
     | --- | --- | --- | --- | --- | --- |
     | Overview | core | prose | the company's vision, briefly | the product's vision, briefly | — |
     | Statement | core | prose (never a figure) | the company's vision in one sentence, then what is true for its customers and team | the product's vision in one sentence, then what is true for each person it serves | — |
     | Promises | optional | prose, a ### for each, or a list of one line each | what the company keeps across every product; each ends with Kept by | what the product keeps at every stage; Kept by | — |
     | Horizons | optional | organization: a three-line table; product: figure (chain) of the growth stages, then a ### for each with a three-line table | the products, in order: what each makes possible and what it rests on | the growth stages: what is now possible, what it rests on, and what shows it, a goal and never a number | — |
     | Scale | optional | table of axis and how it grows, or prose | markets, regions and teams | customers, organizations and regions, each a change of configuration and never a rebuild | — |
-->
<!-- COLLECT: read these before writing.
     | Read | Gives |
     | --- | --- |
     | docs/01-purpose/README.md | the order and the questions |
     | CONCEPT.md, the Vision lead | the lead to expand, never to contradict |
     | the Why page's Problem and Bet | what the page draws on |
-->

## Overview

{{What the page answers, in a short paragraph.}}

## Statement

{{The vision in one sentence, then what is true for each person it serves.}}

## Promises

{{What is kept at every stage; each ends with Kept by, a link into How.}}

## Horizons

{{What becomes possible next, in order. Something new a customer can now do is a horizon, never a release or a date.}}

## Scale

{{How far each step stretches without a rebuild. More of what is already possible is scale.}}
