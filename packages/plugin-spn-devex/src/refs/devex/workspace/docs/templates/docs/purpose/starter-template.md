<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/docs/purpose/starter-template.md",
        "section": null,
        "seen": "6369ca14"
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
        "note": "What the repository is, in a short paragraph, opening with what it is for in one sentence.",
        "depth": {
          "lines": 3
        }
      },
      {
        "heading": "Why",
        "required": true,
        "note": "Why it exists: the problem it ends, and one line linking up to the industry and the belief at the level above. Block: prose.",
        "depth": {
          "lines": 4
        }
      },
      {
        "heading": "Who",
        "required": true,
        "note": "Whom it serves and who builds it, or a link up when the repository is a part of a product. Block: prose.",
        "depth": {
          "lines": 3
        }
      },
      {
        "heading": "What",
        "required": true,
        "note": "What you get, and the domains the repository holds. Block: items.",
        "depth": {
          "lines": 4
        }
      },
      {
        "heading": "Start here",
        "required": true,
        "note": "Where each reader starts: one link for each.",
        "depth": {
          "lines": 3
        }
      }
    ]
  },
  "page": {
    "id": "readme-purpose-starter",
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
<!-- THE STARTER README: the one page a new repository begins with, at docs/01-purpose/README.md. It holds the core sections of the Purpose outline. The shaping skill and the repository's creation write it, and the page splits into the six pages as sections grow. The file opens on its first ##. -->
<!-- COVERAGE: the core sections only, so a new repository starts with one page. A section that outgrows a screen moves to its own file, and the README keeps a link to it. How is added once it is real, and a product adds Vision and Goals, from their own templates.
     | Section | Core or optional | Block | Organization | Product | Repository |
     | --- | --- | --- | --- | --- | --- |
     | Overview | core | prose | what the company is | what the product is | what the repository is part of |
     | Why | core | prose | the market's problem, and why this company | the problem this product ends, and for whom | the part of the problem it takes on, and one line linking up |
     | Who | core | prose | the customers and builders across the products | its customers and builders | a link up |
     | What | core | items | what each product brings | what each customer gets | what it gives the people who use it, and the domains it holds |
     | Start here | core | doors | where each reader starts | where each reader starts | where each reader starts |
-->
<!-- COLLECT: read these before writing.
     | Read | Gives |
     | --- | --- |
     | the product records and the workspace README | the level of the repository, and the pages above it to link up to |
     | the industry brief, where one exists | the industry words the domains carry |
-->

## Overview

{{What the repository is, in a short paragraph, opening with what it is for in one sentence.}}

## Why

{{Why it exists: the problem it ends.}} {{One line linking up to the industry and the belief at the level above.}}

## Who

{{Whom it serves and who builds it, or a link up.}}

## What

{{What you get, and the domains the repository holds.}}

## Start here

{{Where each reader starts: one link for each.}}
