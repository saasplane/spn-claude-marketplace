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
        "seen": "b906a1ce"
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
        "note": "How it thinks, is put together and is made, in a short paragraph. Block: prose."
      },
      {
        "heading": "Mindset",
        "required": true,
        "note": "How we think; a line links up to the level above. Block: organization: figure (map) of Why, What and How, and a table of the principles; product and repository: a short list."
      },
      {
        "heading": "Shape",
        "required": true,
        "note": "How it is put together. Block: organization: figure (chain) of the products; product: system figure of repositories and layers; repository: tree of domains, apps, packages and modules."
      },
      {
        "heading": "Delivery",
        "required": false,
        "note": "How it is made, decided and shipped. Block: organization: figure (chain) of the stages and a table of who decides; product: table of tiers and a flowchart from candidate to proof to release; repository: table of commands."
      },
      {
        "heading": "Next",
        "required": false,
        "note": "What it does next, with a door to each page to read. Block: doors."
      }
    ]
  },
  "page": {
    "id": "story-how",
    "type": "PURPOSE_HOW",
    "title": "How",
    "lenses": [
      "{{LENS}}"
    ],
    "status": "{{status}}",
    "description": "{{One sentence under the title: how we think, how it is put together, and how it is made and shipped.}}",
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
<!-- A PURPOSE PAGE: the How page of docs/01-purpose/, written at the level named in the table below as a story for a reader deciding whether to build on what it makes. It opens on `## Overview`: no `# Title`, no lead paragraph, no For or Status line. The title is the one word and never carries the repository's name. Written at: Organization, Product and Repository. The chapter's rules on headings and on saying each thing once apply. -->
<!-- COVERAGE: what each section holds at each level. Core sections are always written; optional ones are written once they are real, never invented. A dash means that level does not write the section. The agent checks coverage, never headings. Sub-sections are free inside any section.
     | Section | Core or optional | Block | Organization | Product | Repository |
     | --- | --- | --- | --- | --- | --- |
     | Overview | core | prose | the company's way, in a short paragraph | the product's way, in a short paragraph | the repository's way, in a short paragraph |
     | Mindset | core | organization: figure (map) of Why, What and How, and a table of the principles; product and repository: a short list | how the company thinks: the mental model, the principles and how it adapts | only what the product adds to the company's, its own few principles, and a line linking up | its own few rules of thumb a builder must keep when changing it, and a line linking up |
     | Shape | core | organization: figure (chain) of the products; product: system figure of repositories and layers; repository: tree of domains, apps, packages and modules | how the products fit together | its repositories and layers | under each domain, its apps, packages and modules |
     | Delivery | optional | organization: figure (chain) of the stages and a table of who decides; product: table of tiers and a flowchart from candidate to proof to release; repository: table of commands | who decides what, the stages of the work, the workstreams, and how the products release together | how it is built, proven and released, with its stacks, tiers, versions and move guides, and who approves | who approves a change, the commands, what each test tier proves, and what it publishes |
     | Next | optional | doors | what the company does next | what the product does next | what this repository does next |
-->
<!-- COLLECT: read these before writing.
     | Read | Gives |
     | --- | --- |
     | docs/01-purpose/README.md | the order and the questions |
     | CONCEPT.md, the How lead | the lead to expand, never to contradict |
     | the book's How page | what the page draws on |
     | the chapters on working | what the page draws on |
-->

## Overview

{{How it thinks, is put together and is made, in a short paragraph.}}

## Mindset

{{How we think; a line links up to the level above.}}

## Shape

{{How it is put together.}}

## Delivery

{{How it is made, decided and shipped.}}

## Next

{{What it does next, with a door to each page to read.}}
