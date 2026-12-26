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
        "seen": "89f98f54"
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
        "note": "What you get, in a short paragraph. Block: prose."
      },
      {
        "heading": "Benefits",
        "required": true,
        "note": "What each customer gets, as outcomes in their words; each row links the domain that delivers it. Block: items, one row each."
      },
      {
        "heading": "Domains",
        "required": true,
        "note": "Where each benefit lives, each naming the industry word it carries. Block: organization: doors, one for each product; product: figure (map) of domains and subdomains, then doors."
      },
      {
        "heading": "Boundary",
        "required": false,
        "note": "What it is not, and where that belongs instead. Block: prose or a short list."
      }
    ]
  },
  "page": {
    "id": "story-what",
    "type": "PURPOSE_WHAT",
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

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/02-document.md § The Purpose pages
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- A PURPOSE PAGE: the What page of docs/01-purpose/, written at the level named in the table below as a story for a reader deciding whether to build on what it makes. It opens on `## Overview`: no `# Title`, no lead paragraph, no For or Status line. The title is the one word and never carries the repository's name. Written at: Organization, Product and Repository. The chapter's rules on headings and on saying each thing once apply. -->
<!-- COVERAGE: what each section holds at each level. Core sections are always written; optional ones are written once they are real, never invented. A dash means that level does not write the section. The agent checks coverage, never headings. Sub-sections are free inside any section.
     | Section | Core or optional | Block | Organization | Product | Repository |
     | --- | --- | --- | --- | --- | --- |
     | Overview | core | prose | what the company's products bring | what the product gives | what the repository gives |
     | Benefits | core | items, one row each | what each product brings | what each customer gets, as outcomes in their words | what it gives the people who use it |
     | Domains | core | organization: doors, one for each product; product: figure (map) of domains and subdomains, then doors | the products as the company's domains, each linking its lead repository | its domains and subdomains, each naming the industry word it carries | the domains it holds, from one product or several |
     | Boundary | optional | prose or a short list | what the company will not make | what the product refuses, and which product owns that instead | what does not belong here, and where it goes |
-->
<!-- COLLECT: read these before writing.
     | Read | Gives |
     | --- | --- |
     | docs/01-purpose/README.md | the order and the questions |
     | CONCEPT.md, the What and Domains leads | the lead to expand, never to contradict |
     | the constructs' headings | what the page draws on |
-->

## Overview

{{What you get, in a short paragraph.}}

## Benefits

{{What each customer gets, as outcomes in their words; each row links the domain that delivers it.}}

## Domains

{{Where each benefit lives, each naming the industry word it carries.}}

## Boundary

{{What it is not, and where that belongs instead.}}
