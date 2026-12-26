<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/docs/purpose/readme-template.md",
        "section": null,
        "seen": "cfffd57d"
      }
    ]
  },
  "template": {
    "pages": [
      "DOCS_CATEGORY"
    ],
    "type": "SECTION",
    "areas": [
      "01-purpose"
    ],
    "head": null,
    "rail": false,
    "sections": [
      {
        "heading": "Overview",
        "required": true,
        "note": "What the repository is and the story in order, in a short paragraph. Block: figure (chain) of the pages the repository writes, Why, Vision, Who, What, How, Goals.",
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
          "from": "one page of the set: its name alone"
        },
        "note": "A lead sentence on the question the page answers, *Helps you decide*, and a door to the page. A repository writes Why, What and How; a product and an organization write all six. Block: a door.",
        "divide": {
          "one": "one page of the set",
          "split": "never",
          "merge": "never",
          "order": "Why, Vision, Who, What, How, Goals"
        },
        "depth": {
          "words": "40 to 100"
        }
      },
      {
        "heading": "Start here",
        "required": true,
        "note": "Where each reader starts: one link for each, and the link up to the product when the repository is a part of one.",
        "depth": {
          "lines": 3
        }
      }
    ],
    "exemplars": [
      "docs/01-purpose/README.md"
    ]
  },
  "page": {
    "id": "readme-purpose",
    "title": "{{Purpose}}",
    "description": "{{One sentence under the title: what the section is for.}}",
    "summary": "{{One optional paragraph under the head facts: what it holds, why read on, how it is laid out.}}",
    "status": "{{status}}",
    "personaCodes": [
      "{{PERSONA_CODE}}"
    ]
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/02-document.md § The Purpose pages
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- THE PURPOSE README at docs/01-purpose/README.md: the whole story in the order a reader grasps it, one section for each page the level writes. The file opens on its first ##. Each section's heading is the page's bare name. -->
<!-- COVERAGE: what each section holds at each level. Core sections are always written; optional ones are written once they are real, never invented.
     | Section | Core or optional | Block | Organization | Product | Repository |
     | --- | --- | --- | --- | --- | --- |
     | Overview | core | figure (chain): Why, Vision, Who, What, How, Goals | the company and its products, and the story in order | the product and the story in order | the repository and what it is part of |
     | A section for each page | core | a lead sentence, Helps you decide, and a door to the page | all six pages | all six pages | Why, What and How |
     | Start here | core | doors | where each reader starts | where each reader starts | where each reader starts, and the link up to the product |
-->
<!-- COLLECT: read these before writing.
     | Read | Gives |
     | --- | --- |
     | the folder's pages, each in order | what each decides and why, for its section |
     | the folder's README as it stands | the sections already written; move a sentence worth keeping, never delete it |
     | CONCEPT.md, the section for this level | the benefit line and how to read it |
-->

## Overview

{{What the repository is, and what you can decide once you have read the pages in order.}}

## Why

{{A lead sentence on why it exists, then one short paragraph.}} *Helps you decide:* {{what the reader settles there.}} [Why]({{link}})

## What

{{A lead sentence on what you get, then one short paragraph.}} *Helps you decide:* {{what the reader settles there.}} [What]({{link}})

## How

{{A lead sentence on how it is put together and made, then one short paragraph.}} *Helps you decide:* {{what the reader settles there.}} [How]({{link}})

## Start here

{{Where each reader starts: one link for each.}}
