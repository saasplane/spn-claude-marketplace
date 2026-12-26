<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/docs/readmes/area-readme-template.md",
        "section": null,
        "seen": "4ae9242d"
      }
    ]
  },
  "template": {
    "pages": [
      "DOCS_CATEGORY"
    ],
    "type": "AREA",
    "head": null,
    "rail": false,
    "sections": [
      {
        "heading": "Overview",
        "required": true,
        "note": "The intro and the promise: what the area is for, in the reader's words, and what the reader can do once the path is read. Nothing stands before it.",
        "depth": {
          "lines": 3
        }
      },
      {
        "repeat": {
          "min": 1,
          "max": null
        },
        "heading": {
          "pattern": null,
          "from": "one domain of the area: its name alone, at most three words"
        },
        "note": "A lead sentence on what the domain holds, one paragraph on why it is its own domain, and a Read link to its README.",
        "divide": {
          "one": "one domain of the area",
          "split": "never; a longer account is the domain's own README",
          "merge": "two domains a newcomer takes as one idea share a heading",
          "order": "the order a newcomer needs them"
        },
        "depth": {
          "words": "60 to 120"
        }
      },
      {
        "heading": "Shared rules",
        "required": false,
        "note": "A table of the rules the domains decide and others rely on, with where each is decided and relied on.",
        "depth": {
          "items": 1,
          "block": "table"
        }
      }
    ],
    "exemplars": [
      "docs/02-constructs/01-devex/README.md"
    ]
  },
  "page": {
    "id": "readme-{{area}}",
    "title": "{{Name}}",
    "description": "{{One sentence under the title: what the area is for.}}",
    "summary": "{{One optional paragraph under the head facts: what it holds, why read on, how it is laid out.}}",
    "status": "{{status}}",
    "personaCodes": [
      "{{PERSONA_CODE}}"
    ]
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § The level rule — an overview covers one level · 06-blocks.md § A domain README is the overview
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- AN AREA README is the page of a folder of domains: each domain is one section, as short as its chapters allow. It lives at docs/<seat>/<NN-area>/README.md, where every folder under it holds a domain. The file opens on its first ##. -->
<!-- COLLECT: read these before writing.
     | Read | Gives |
     | --- | --- |
     | the folder's chapters, each in order | what each decides and why, for its section |
     | the folder's README as it stands | the promise and the sections already written; move a sentence worth keeping, never delete it |
     | CONCEPT.md, the section for this level | the benefit line and how to read it |
-->

## Overview

{{What the area is, why it divides as it does, and what you can do once you have read it.}}

## {{Domain}}

{{A lead sentence on what the domain holds, and one paragraph on why it is its own domain.}} [{{Domain}}]({{link to its README}})

## Shared rules

| Rule | Decided in | Relied on in |
| --- | --- | --- |
| {{rule}} | {{domain}} | {{domain}} |
