<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/docs/readmes/section-readme-template.md",
        "section": null,
        "seen": "31ac1c7f"
      }
    ]
  },
  "template": {
    "pages": [
      "DOCS_CATEGORY"
    ],
    "type": "SECTION",
    "head": null,
    "rail": false,
    "sections": [
      {
        "heading": "Overview",
        "required": true,
        "note": "The intro and the promise: what the section is for, in the reader's words, and what the reader can do once the path is read. Nothing stands before it.",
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
          "from": "one page of the section: its name alone, at most three words"
        },
        "note": "A lead sentence on the question the page answers, one short paragraph, and a Read link to the page.",
        "divide": {
          "one": "one page of the section",
          "split": "never",
          "merge": "never",
          "order": "the order the pages are read"
        },
        "depth": {
          "words": "40 to 100"
        }
      }
    ],
    "exemplars": [
      "docs/01-purpose/README.md"
    ]
  },
  "page": {
    "id": "readme-{{section}}",
    "title": "{{Name}}",
    "description": "{{One sentence under the title: what the section is for.}}",
    "summary": "{{One optional paragraph under the head facts: what it holds, why read on, how it is laid out.}}",
    "status": "{{status}}",
    "personaCodes": [
      "{{PERSONA_CODE}}"
    ]
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/03-tree.md § Why — purpose: the repository's Why, written as a story · 05-pages.md § The level rule — an overview covers one level
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- A SECTION README is the Purpose section's README at docs/01-purpose/README.md: the whole story in the order a reader grasps it, one section for each of the six pages. The file opens on its first ##. -->
<!-- COLLECT: read these before writing.
     | Read | Gives |
     | --- | --- |
     | the folder's chapters, each in order | what each decides and why, for its section |
     | the folder's README as it stands | the promise and the sections already written; move a sentence worth keeping, never delete it |
     | CONCEPT.md, the section for this level | the benefit line and how to read it |
-->

## Overview

{{What the section holds, in the order a reader grasps it, and what you can decide once you have read it.}}

| Page | Answers |
| --- | --- |
| [{{Page}}]({{link}}) | {{the question it answers}} |

## {{Page}}

{{A lead sentence on the question the page answers, then one short paragraph.}} [{{Page}}]({{link}})
