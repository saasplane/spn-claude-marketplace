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
        "seen": "f42d0901"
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
        "note": "Why this exists, in a short paragraph, opening with the belief in one sentence; a repository opens with what it is for and links up to the belief. Block: prose."
      },
      {
        "heading": "Industry",
        "required": true,
        "note": "What the market is like, each fact with its source and date; a repository writes one line linking up. Block: tables of people, words and constructs, standards and systems."
      },
      {
        "heading": "Belief",
        "required": false,
        "note": "What we believe should be true, in the reader's words. Block: prose."
      },
      {
        "heading": "Problem",
        "required": true,
        "note": "The gap between what is and what should be, and who it hurts. Block: prose."
      },
      {
        "heading": "Cost",
        "required": false,
        "note": "What the gap costs, what it costs. Block: table."
      },
      {
        "heading": "Bet",
        "required": false,
        "note": "Why this answer, and why now. Block: prose."
      }
    ]
  },
  "page": {
    "id": "story-why",
    "type": "PURPOSE_WHY",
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

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/02-document.md § The Purpose pages
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- A PURPOSE PAGE: the Why page of docs/01-purpose/, written at the level named in the table below as a story for a reader deciding whether to build on what it makes. It opens on `## Overview`: no `# Title`, no lead paragraph, no For or Status line. The title is the one word and never carries the repository's name. Written at: Organization, Product and Repository. The chapter's rules on headings and on saying each thing once apply. -->
<!-- COVERAGE: what each section holds at each level. Core sections are always written; optional ones are written once they are real, never invented. A dash means that level does not write the section. The agent checks coverage, never headings. Sub-sections are free inside any section.
     | Section | Core or optional | Block | Organization | Product | Repository |
     | --- | --- | --- | --- | --- | --- |
     | Overview | core | prose | the company, in a short paragraph | the product, in a short paragraph | the repository, in a short paragraph |
     | Industry | core | tables of people, words and constructs, standards and systems | the whole industry: its landscape and segments, its people, how its work runs and its words, its standards, rules and usual systems, and where we play, one row for each product | its segment, zoomed in, with the detail its domains need and a link to the organization's landscape; one line linking up when the segment is the same | one line linking up |
     | Belief | optional | prose | what the company believes about its market | the product's angle on it | — |
     | Problem | core | prose | the market's problem | the problem this product ends, and for whom | the part of the product's problem it takes on |
     | Cost | optional | table | what the problem costs the market | what it costs the product's users | what it would cost without this repository |
     | Bet | optional | prose | why this company, and why now | why this answer | why it is a separate repository |
-->
<!-- COLLECT: read these before writing.
     | Read | Gives |
     | --- | --- |
     | docs/01-purpose/README.md | the order and the questions |
     | CONCEPT.md, the Why lead | the lead to expand, never to contradict |
     | for Industry, the industry brief the brief skill wrote, each fact with its source and date | what the page draws on |
-->

## Overview

{{Why this exists, in a short paragraph, opening with the belief in one sentence; a repository opens with what it is for and links up to the belief.}}

## Industry

{{What the market is like, each fact with its source and date; a repository writes one line linking up.}}

## Belief

{{What we believe should be true, in the reader's words.}}

## Problem

{{The gap between what is and what should be, and who it hurts.}}

## Cost

{{What the gap costs, one sub-section for each distinct cost.}}

## Bet

{{Why this answer, and why now.}}
