<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/docs/readmes/subdomain-readme-template.md",
        "section": null,
        "seen": "a2bccdf7"
      }
    ]
  },
  "template": {
    "pages": [
      "DOCS_CATEGORY"
    ],
    "type": "SUBDOMAIN",
    "head": null,
    "rail": false,
    "sections": [
      {
        "heading": "Overview",
        "required": true,
        "note": "The intro and the promise: what the part of a domain is for, in the reader's words, and what the reader can do once the path is read. Nothing stands before it.",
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
          "from": "one reading path of the part"
        },
        "note": "A reading path, each chapter beneath it a ### section.",
        "divide": {
          "one": "one reading path",
          "split": "when it holds two things a reader looks up separately",
          "merge": "a part of one sentence joins its neighbour",
          "order": "the order the reader works"
        },
        "subsections": [
          {
            "repeat": {
              "min": 1,
              "max": null
            },
            "heading": {
              "pattern": null,
              "from": "one chapter of the path: its name alone, at most three words"
            },
            "divide": {
              "one": "one chapter of the path",
              "split": "when it holds two things a reader looks up separately",
              "merge": "a chapter of one sentence joins its neighbour",
              "order": "the order the reader works"
            },
            "depth": {
              "lines": 2
            }
          }
        ]
      },
      {
        "heading": "Shared rules",
        "required": false,
        "note": "A table of the rules each chapter decides and others rely on, with where each is decided and relied on.",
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
    "id": "readme-{{subdomain}}",
    "title": "{{Name}}",
    "description": "{{One sentence under the title: what the part of a domain is for.}}",
    "summary": "{{One optional paragraph under the head facts: what it holds, why read on, how it is laid out.}}",
    "status": "{{status}}",
    "personaCodes": [
      "{{PERSONA_CODE}}"
    ]
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/06-blocks.md § A domain README is the overview (the grouped form, a ## heading for each reading path)
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- A SUBDOMAIN README is the overview of one part of a domain: its chapters fall into reading paths, each a ## heading with its chapters beneath as ###. It lives at docs/<seat>/<NN-domain>/<NN-part>/README.md. The file opens on its first ##. -->
<!-- COLLECT: read these before writing.
     | Read | Gives |
     | --- | --- |
     | the folder's chapters, each in order | what each decides and why, for its section |
     | the folder's README as it stands | the promise and the sections already written; move a sentence worth keeping, never delete it |
     | CONCEPT.md, the section for this level | the benefit line and how to read it |
-->

## Overview

{{What this part holds, and what you can do once you have read it.}}

## {{Reading path}}

### {{Chapter}}

{{A lead sentence, then a paragraph on what the chapter decides and why.}}

**Helps you decide:** {{what you settle there}}. [{{Chapter}}]({{link}})

## Shared rules

| Rule | Decided in | Relied on in |
| --- | --- | --- |
| {{rule}} | {{chapter}} | {{chapter}} |
