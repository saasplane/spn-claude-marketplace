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
        "seen": "6d0067cd"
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
        "note": "How we know it works, in a short paragraph. It holds no goal number. Block: prose."
      },
      {
        "heading": "North star",
        "required": true,
        "note": "The one measure it is judged by, in bold, and how it reads. Block: prose."
      },
      {
        "heading": "What we refuse",
        "required": false,
        "note": "What it will not bet on, as a short list. Block: list."
      },
      {
        "heading": "Where it reads",
        "required": false,
        "note": "Where each measure is read: a door to Insights on a private page; plain words with no link on a public page. Block: a door to Insights, or plain words."
      }
    ]
  },
  "page": {
    "id": "story-goals",
    "type": "PURPOSE_GOALS",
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

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/02-document.md § The Purpose pages
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- A PURPOSE PAGE: the Goals page of docs/01-purpose/, written at the level named in the table below as a story for a reader deciding whether to build on what it makes. It opens on `## Overview`: no `# Title`, no lead paragraph, no For or Status line. The title is the one word and never carries the repository's name. Written at: Organization and Product; a repository does not write it and links up. The chapter's rules on headings and on saying each thing once apply. -->
<!-- COVERAGE: what each section holds at each level. Core sections are always written; optional ones are written once they are real, never invented. A dash means that level does not write the section. The agent checks coverage, never headings. Sub-sections are free inside any section.
     | Section | Core or optional | Block | Organization | Product | Repository |
     | --- | --- | --- | --- | --- | --- |
     | Overview | core | prose | how we know the company works | how we know the product works | — |
     | North star | core | prose | the company's one measure | the product's one measure | — |
     | What we refuse | optional | list | what the company will not bet on | what the product will not bet on | — |
     | Where it reads | optional | a door to Insights, or plain words | each product's goals on Insights | the product's dashboard on Insights | — |
-->
<!-- COLLECT: read these before writing.
     | Read | Gives |
     | --- | --- |
     | docs/01-purpose/README.md | the order and the questions |
     | CONCEPT.md, the Goals lead | the lead to expand, never to contradict |
     | the workspace's goal records for the product, read on Insights and never copied | what the page draws on |
-->

## Overview

{{How we know it works, in a short paragraph. It holds no goal number.}}

## North star

{{The one measure it is judged by, in bold, and how it reads.}}

## What we refuse

{{What it will not bet on, as a short list.}}

## Where it reads

{{Where each measure is read: a door to Insights on a private page; plain words with no link on a public page.}}
