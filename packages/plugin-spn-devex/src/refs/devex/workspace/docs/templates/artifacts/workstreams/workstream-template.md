<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/artifacts/workstreams/workstream-template.md",
        "section": null,
        "seen": "e01bf6e1"
      }
    ]
  },
  "template": {
    "pages": [
      "WORKSTREAMS_WORKSTREAM"
    ],
    "head": "WORKSTREAM",
    "rail": true,
    "sections": [
      {
        "heading": "Why",
        "required": true,
        "source": "WRITTEN",
        "note": "The problem in plain words: who sees it and what it costs; never how it is built.",
        "blocks": [
          "PARAGRAPH",
          "LIST",
          "TABLE",
          "QUOTE",
          "CALLOUT"
        ],
        "depth": {
          "lines": 3
        }
      },
      {
        "heading": "What",
        "required": true,
        "source": "WRITTEN",
        "note": "The outcome as one picture and its words, told once across every domain.",
        "blocks": [
          "PARAGRAPH",
          "LIST",
          "TABLE",
          "DIAGRAM",
          "SURFACE_TREE"
        ],
        "depth": {
          "lines": 4
        }
      },
      {
        "heading": "How",
        "required": true,
        "source": "WRITTEN",
        "note": "Three to five lines, each a part in bold and what it is responsible for; a diagram only where how the parts talk is hard to say in words; never steps, and never the order the work lands in. Then `### What changes where`, one `tree` fence, folders only: each repository in the order a reader understands them, with one level of main folders under it, a few words after `new`, `changed` or `removed`; about 20 lines at most. Left out where the workstream changes no repository.",
        "blocks": [
          "PARAGRAPH",
          "LIST",
          "TABLE",
          "DIAGRAM",
          "TREE"
        ],
        "depth": {
          "lines": 5
        }
      },
      {
        "heading": "Risks",
        "required": true,
        "source": "WRITTEN",
        "note": "What could go wrong, and what is done about it.",
        "blocks": [
          "PARAGRAPH",
          "LIST",
          "TABLE"
        ],
        "depth": {
          "lines": 3
        }
      },
      {
        "heading": "Goals",
        "required": true,
        "source": "DRAWN",
        "note": "The goal, what done looks like, and each measure with its reading and its goal; a workstream that moves no measure says so.",
        "blocks": [
          "WORKSTREAM_GOALS"
        ]
      },
      {
        "heading": "Open questions",
        "required": false,
        "source": "DRAWN",
        "note": "Three full cards for the decider, then \"and N more\", then the decisions that belong to the whole workstream. Left out when none is open.",
        "blocks": [
          "WORKSTREAM_QUESTIONS"
        ]
      },
      {
        "heading": "Deferred",
        "required": false,
        "source": "DRAWN",
        "note": "The parked suggestions. Left out when there are none.",
        "blocks": [
          "WORKSTREAM_DEFERRED"
        ]
      }
    ],
    "floatingBar": "WORKSTREAM_STRIP",
    "exemplars": []
  },
  "page": {
    "id": "template-workstreams-workstream",
    "title": "Overview page",
    "description": "The outline of a workstream's Overview: four written sections, then what the records draw.",
    "status": "DONE"
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § Page templates · § Page kind templates
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- SECTIONS ARE WRITTEN OR DRAWN. A WRITTEN section is Markdown in the record's body.md (an Overview's, a page's, a release's note.md), and only the blocks its row lists. A DRAWN section is never written: the site build draws it from the records, each as an EXTENSION block whose data the build counts and stores nowhere else. `workstream overview write`, `workstream page write` and `data validate` read the written sections against this file. -->
<!-- AN OVERVIEW: a workstream's home, the Overview record's `body.md`, written for the person who reads it to understand, decide and approve. The head, the floating bar and every section after Risks are drawn from the records and never written. The written Markdown holds exactly the four headings below, in this order. Placeholders: {{NAME}} the workstream's name · {{DESCRIPTION}} one sentence of what changes when it is done. -->
# Overview page

## Head

<!-- The head is drawn: Workstream and its number as the eyebrow, the title ({{NAME}}), the description ({{DESCRIPTION}}), the facts line (Status · Lead · Progress, changes shipped of all · Opened · Updated · Done on once closed), the summary (one or two sentences), then one facts grid: Stage, Domains, Products, Keywords. The floating bar shows changes shipped of all with Running, Landed and Shipped, and Needs you with its count. Never write a status, a count or a fact. -->

| Field | Holds |
| --- | --- |
| `name` | {{NAME}} |
| `description` | {{DESCRIPTION}} |
| `summary` | one or two sentences after the description |

## Body

## Why

<!-- WRITTEN · PARAGRAPH, LIST, TABLE, QUOTE, CALLOUT. The problem in plain words: who sees it, what it costs; never how it is built. About 3 lines. -->

## What

<!-- WRITTEN · PARAGRAPH, LIST, TABLE, DIAGRAM, SURFACE_TREE. The outcome as one picture and its words, across every domain. About 4 lines. -->

## How

<!-- WRITTEN · PARAGRAPH, LIST, TABLE, DIAGRAM, then the TREE below. Three to five lines, each a part in bold and what it is responsible for; a diagram only where how the parts talk is hard to say in words; never steps, and never the order the work lands in. -->

### What changes where

<!-- WRITTEN · TREE, one `tree` fence and never a `text` one. The whole change at a glance: every repository a page's "Where it lands" names, in the order a reader understands them. Under a repository, ONE level of main folders (docs, packages, apps, data). One level deeper only where a new package, module or app is created, naming it, or where two folders under one parent change for different reasons. Never a third level, never a file. A repository with one change is one line. About 20 lines at most: past that, merge folders before dropping a repository. A note is `new`, `changed` or `removed`, then what in a few words. When a page's "Where it lands" changes, this tree is brought in step in the same change. Leave the heading out where the workstream changes no repository.

```tree
spn-foundation/   changed · Search gets its own chapter
spn-support-ts/
  packages/       changed · search provider, record changes, matched words
  docs/           changed · the search family
spn-platform-ts/
  packages/       new · contract, server and web for Search
  apps/           changed · Search is mounted
```
-->

## Risks

<!-- WRITTEN · PARAGRAPH, LIST, TABLE. What could go wrong, and what is done about it. About 3 lines. -->

## Goals

<!-- DRAWN · WORKSTREAM_GOALS. The goal, what done looks like, and each measure with its reading and its goal. -->

## Open questions

<!-- DRAWN · WORKSTREAM_QUESTIONS. Three full cards for the decider, "and N more", then the decisions that belong to the whole workstream. Left out when none is open. -->

## Deferred

<!-- DRAWN · WORKSTREAM_DEFERRED. The parked suggestions. Left out when there are none. -->
