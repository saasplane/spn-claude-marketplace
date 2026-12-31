<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/artifacts/workstreams/domain-template.md",
        "section": null,
        "seen": "34926e56"
      }
    ]
  },
  "template": {
    "pages": [
      "WORKSTREAMS_DOMAIN"
    ],
    "head": "DOMAIN",
    "rail": true,
    "sections": [
      {
        "heading": "Today",
        "required": true,
        "source": "WRITTEN",
        "note": "What exists now, in plain words with real names and no code: a paragraph, and at most one table or list.",
        "blocks": [
          "PARAGRAPH",
          "LIST",
          "TABLE",
          "SURFACE_SCREEN",
          "SURFACE_UNIT"
        ],
        "depth": {
          "lines": 6
        }
      },
      {
        "heading": "Proposed",
        "required": true,
        "source": "WRITTEN",
        "note": "One ### for each thing the page delivers, a noun; under it what it becomes and why, the shape a decision needs, and a link to where it is written in its repository. Any blocks that fit the domain; never a copy of a docs page or of code. On a Surface page, a ::surface-tree while the thing is only ideated, and the live screen's link once it runs.",
        "blocks": [
          "PARAGRAPH",
          "LIST",
          "TABLE",
          "DIAGRAM",
          "CODE",
          "TREE",
          "DIFF",
          "SURFACE_TREE",
          "SURFACE_UNIT"
        ],
        "repeat": {
          "min": 1,
          "max": null
        },
        "repeatsBy": "DELIVERABLE"
      },
      {
        "heading": "Where it lands",
        "required": true,
        "source": "WRITTEN",
        "note": "One line a repository and what happens there, then its tree, a `tree` fence and never a `text` one: a folder or file a line, each folder of a deep path on its own line, `new`, `changed` or `removed` and what; its docs inside its tree.",
        "blocks": [
          "PARAGRAPH",
          "TREE",
          "LIST"
        ]
      },
      {
        "heading": "On the Surface site",
        "required": false,
        "source": "DRAWN",
        "note": "Surface pages only. Every Surface deliverable, of any layer: title, stage, layer, new or changed, and its page on the Surface site.",
        "blocks": [
          "WORKSTREAM_SURFACE_SITE"
        ],
        "domains": [
          "SURFACE"
        ]
      },
      {
        "heading": "Open questions",
        "required": false,
        "source": "DRAWN",
        "note": "The cards about this page, in full. Left out when none is open.",
        "blocks": [
          "WORKSTREAM_QUESTIONS"
        ]
      }
    ],
    "domains": {
      "PRODUCT": {
        "deliverableKinds": [
          "purpose",
          "domain",
          "construct",
          "journey",
          "goals"
        ]
      },
      "SURFACE": {
        "deliverableKinds": [
          "language",
          "layout",
          "flow",
          "screen",
          "page",
          "container",
          "widget",
          "component",
          "overlay"
        ]
      },
      "APPS": {
        "deliverableKinds": [
          "module",
          "app",
          "package"
        ]
      },
      "INFRA": {
        "deliverableKinds": [
          "node"
        ]
      },
      "ANALYTICS": {
        "deliverableKinds": [
          "dashboard",
          "report",
          "source"
        ]
      }
    },
    "floatingBar": "WORKSTREAM_STRIP"
  },
  "page": {
    "id": "template-workstreams-domain",
    "title": "Domain page",
    "description": "The outline of a page of a domain in a workstream: what exists today, what is proposed as one noun for each deliverable, and where it lands. One template serves Product, Surface, Apps, Infra and Analytics.",
    "status": "DONE"
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § Page templates · § Page kind templates
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- SECTIONS ARE WRITTEN OR DRAWN. A WRITTEN section is Markdown in the record's body.md (an Overview's, a page's, a release's note.md), and only the blocks its row lists. A DRAWN section is never written: the site build draws it from the records, each as an EXTENSION block whose data the build counts and stores nowhere else. `workstream overview write`, `workstream page write` and `data validate` read the written sections against this file. -->
<!-- A DOMAIN PAGE: one page of a domain of a workstream, a Page record whose `domain` is PRODUCT, SURFACE, APPS, INFRA or ANALYTICS, named by its story (Waitlist and deposits), never by the docs' tree. The one template serves every domain; the table below says what a `###` is and which blocks usually fit. The order of the domains in the sidebar is Product · Surface · Apps · Infra · Analytics. Placeholders: {{STORY}} the page's title · {{THING}} the title of a deliverable. -->
# Domain page

## Head

<!-- The head is drawn: the domain as the eyebrow, the page's story as the title ({{STORY}}), the description, the facts line (Status · Lead, the page's owner · Progress, the page's deliverables shipped of all · Opened · Updated · Done on), the summary, then the facts grid: Stage · New · Changed, the counts of its new and its changed deliverables. The floating bar shows the page's deliverables landed, with Ideate, Build, Deliver and Shipped, and Open with its count. Never write a status or a count. -->

## Body

## Today

<!-- WRITTEN · PARAGRAPH, LIST, TABLE, SURFACE_SCREEN, SURFACE_UNIT. What exists now, in plain words with real names and no code: a paragraph, and at most one table or list. -->

## Proposed

<!-- WRITTEN · PARAGRAPH, LIST, TABLE, DIAGRAM, CODE, TREE, DIFF, SURFACE_TREE, SURFACE_UNIT. One ### for each thing the page delivers, a noun; under it what it becomes and why, the shape a decision needs, and a link to where it is written in its repository. Any blocks that fit the domain; never a copy of a docs page or of code. On a Surface page, a ::surface-tree while the thing is only ideated, and the live screen's link once it runs. -->

### {{THING}}

## Where it lands

<!-- WRITTEN · PARAGRAPH, TREE, LIST. One line a repository and what happens there, then its tree, a `tree` fence and never a `text` one: a folder or file a line, each folder of a deep path on its own line, `new`, `changed` or `removed` and what; its docs inside its tree. -->

## On the Surface site

<!-- DRAWN · WORKSTREAM_SURFACE_SITE · Surface pages only. Every Surface deliverable, of any layer: title, stage, layer, new or changed, and its page on the Surface site. -->

## Open questions

<!-- DRAWN · WORKSTREAM_QUESTIONS. The cards about this page, in full. Left out when none is open. -->

## The domains

<!-- A `###` under Proposed is one of the kinds in the first column; the second column lists the blocks that usually fit. This table is the template's, and the page never carries it. -->

| Domain | A `###` is one | Blocks that usually fit |
| --- | --- | --- |
| Product | purpose · domain · construct · journey · goals | behaviours before → after; the contract as a diff; a journey as a diagram; a goal now → then |
| Surface | language · layout · flow · screen · page · container · widget · component · overlay | a `::surface-tree` while ideated; a flow as a diagram; states and records as a table |
| Apps | module · app · package | the contract, server and web changes as diffs; a new file as code; the cases as a list |
| Infra | node | the manifest as a diff; values as a table; what an apply does; never a secret's value |
| Analytics | dashboard · report · source | metrics as a table; a source's shape as code |
