<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/docs/readmes/domain-readme-template.md",
        "section": null,
        "seen": "94a3edff"
      }
    ]
  },
  "template": {
    "pages": [
      "DOCS_CATEGORY"
    ],
    "type": "DOMAIN",
    "head": null,
    "rail": false,
    "sections": [
      {
        "heading": "Overview",
        "required": true,
        "note": "The intro and the promise: what the domain is for, in the reader's words, and what the reader can do once the path is read. Nothing stands before it.",
        "depth": {
          "lines": 3
        }
      },
      {
        "heading": "Map",
        "required": false,
        "note": "A map or chain figure of the chapters in reading order.",
        "depth": {
          "lines": 3,
          "figure": true
        }
      },
      {
        "repeat": {
          "min": 1,
          "max": null
        },
        "heading": {
          "pattern": null,
          "from": "chapter, or a reading path holding chapters: its name alone, at most three words"
        },
        "note": "A lead sentence, one paragraph on what the chapter decides and why, one figure where the chapter has a model or a flow, then a Helps you decide line and the link.",
        "divide": {
          "one": "one chapter, or a reading path holding chapters",
          "split": "when it holds two things a reader looks up separately",
          "merge": "a part of one sentence joins its neighbour",
          "order": "the order the reader works"
        },
        "depth": {
          "lines": 2
        }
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
      "docs/02-constructs/01-devex/05-workspace/README.md"
    ]
  },
  "page": {
    "id": "readme-{{domain}}",
    "title": "{{Name}}",
    "description": "{{One sentence under the title: what the domain is for.}}",
    "summary": "{{One optional paragraph under the head facts: what it holds, why read on, how it is laid out.}}",
    "status": "{{status}}",
    "personaCodes": [
      "{{PERSONA_CODE}}"
    ]
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/06-blocks.md § Domain README · 05-pages.md § Masthead and opening
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- A DOMAIN README is the domain's overview: one hand-written section for each chapter, moved in the same arc as the chapter. It lives at docs/<seat>/<NN-domain>/README.md. The head block above carries the title, description, summary and facts; the file opens on its first ##. -->
<!-- A TOP DOMAIN names its mark in the head block, `icon` and `hue`. Pick both by what the domain is about, give sibling domains different ones, keep red, orange and gold for warnings, and never change a mark already picked (RULE.DEVEX.WORKSPACE.817). -->
<!-- COLLECT: read these before writing.
     | Read | Gives |
     | --- | --- |
     | the folder's chapters, each in order | what each decides and why, for its section |
     | the folder's README as it stands | the promise and the sections already written; move a sentence worth keeping, never delete it |
     | CONCEPT.md, the section for this level | the benefit line and how to read it |
-->

## Overview

{{The intro and the promise: what the domain is for, and what you can do once you have read the path.}}

## Map

```chain
{{the chapters in reading order}}
```

## {{Chapter}}

{{A lead sentence.}}

{{One paragraph on what the chapter decides and why.}}

```chain
{{one figure, where the chapter has a model or a flow}}
```

**Helps you decide:** {{what you settle there}}. [{{Chapter}}]({{link}})

## Shared rules

| Rule | Decided in | Relied on in |
| --- | --- | --- |
| {{rule}} | {{chapter}} | {{chapter}} |
