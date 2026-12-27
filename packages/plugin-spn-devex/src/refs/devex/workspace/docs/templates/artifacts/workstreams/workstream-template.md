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
        "seen": "a58dc9f8"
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
        "note": "The problem in plain words: who sees it, what it costs, with the number or the words it comes from.",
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
        "note": "The outcome as one picture and the words that explain it, told once across every domain.",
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
        "heading": "How it lands",
        "required": true,
        "source": "WRITTEN",
        "note": "The order the work lands in: which domain first, what each waits on; one line for each domain the workstream uses.",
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
        "heading": "Done when",
        "required": true,
        "source": "WRITTEN",
        "note": "The measure that says the work is done, as the Workstream record's `doneWhen` says it, in more words.",
        "blocks": [
          "PARAGRAPH",
          "LIST"
        ],
        "depth": {
          "lines": 2
        }
      },
      {
        "heading": "What we decided and why",
        "required": true,
        "source": "WRITTEN",
        "note": "Only the decisions that set the shape of the work, each in a line with its reason; every other decision is listed on its part.",
        "blocks": [
          "PARAGRAPH",
          "LIST",
          "QUOTE",
          "CALLOUT"
        ],
        "depth": {
          "lines": 6
        }
      },
      {
        "heading": "Risks",
        "required": true,
        "source": "WRITTEN",
        "note": "What could go wrong and what is done about it.",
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
        "heading": "Value",
        "required": true,
        "source": "DRAWN",
        "note": "The goal, the done-when and each KPI the work expects to move, with its reading now and, after a release ships, since that release.",
        "blocks": [
          "WORKSTREAM_VALUE"
        ]
      },
      {
        "heading": "Needs you",
        "required": false,
        "source": "DRAWN",
        "note": "At most three cards in full whose decider is the workstream's owner, oldest first, then the rest as lines that lead to where each lives, then the releases waiting for approval. Left out when nothing waits.",
        "blocks": [
          "WORKSTREAM_NEEDS_YOU"
        ]
      },
      {
        "heading": "Decisions",
        "required": false,
        "source": "DRAWN",
        "note": "The decisions that name no part: scope, the reason, the done-when. Left out when there are none.",
        "blocks": [
          "WORKSTREAM_DECISIONS"
        ]
      },
      {
        "heading": "Where the work is",
        "required": true,
        "source": "DRAWN",
        "note": "The domains in use in the book's order, each with its pages as lines.",
        "blocks": [
          "WORKSTREAM_DOMAIN_MAP"
        ]
      }
    ],
    "floatingBar": "WORKSTREAM_STRIP",
    "exemplars": [
      "records/workstreams-workstream/<id>/overview.md of atelier-workstreams"
    ]
  },
  "page": {
    "id": "template-workstreams-workstream",
    "title": "Overview page",
    "description": "The outline a DOMAINS workstream's Overview is written to: six written sections, then what the records draw.",
    "status": "DONE"
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § The templates — the pages, and the two seat files behind them · § Each page kind, and the template it starts from
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- SECTIONS ARE WRITTEN OR DRAWN. A WRITTEN section is Markdown in the file the page reads (overview.md, body.md, a part's today.md or proposed.md, a release's note.md), and only the blocks its row lists. A DRAWN section is never written: the site build draws it from the records, each as an EXTENSION block whose data the build counts and stores nowhere else. `workstream part write`, `workstream overview write` and `repo artifacts check` read the written sections against this file. -->
<!-- AN OVERVIEW: a DOMAINS workstream's home, at `<id>/overview.md` of its Workstream record, a WORKSTREAM page, written for the person who reads it to understand, decide and approve. The head, the floating status bar and everything under the written sections are drawn from the records and never written. The written Markdown holds exactly the six headings below, in this order. Placeholders: {{NAME}} the workstream's name · {{GOAL}} what changes when it is done, in one sentence. -->
# Overview page

## Head

<!-- The head is drawn: the number and status as the eyebrow, the title ({{NAME}}), the goal as the description, the workstream's primary facts on one line (Status · Lead · Progress, changes shipped of all · Opened · Updated · Done on once closed) with its products as tags on a row under the line, the summary (the record's `summary`, one or two sentences), then one facts grid of the others (Products, Domains in use, Functions). The floating bar draws the strip: changes shipped of all with running, landed and shipped, and anchors to Delivery and Needs you. Never write a status, a count or a fact. -->

| Field | Holds |
| --- | --- |
| `name` | {{NAME}} |
| `goal` | {{GOAL}} |
| `summary` | one or two sentences after the description |

## Body

## Why

<!-- WRITTEN · PARAGRAPH, LIST, TABLE, QUOTE, CALLOUT. The problem in plain words: who sees it, what it costs, with the number or the words it comes from. -->

## What

<!-- WRITTEN · PARAGRAPH, LIST, TABLE, DIAGRAM, SURFACE_TREE. The outcome as one picture and the words that explain it, told once across every domain. -->

## How it lands

<!-- WRITTEN · PARAGRAPH, LIST, TABLE. The order the work lands in: which domain first, what each waits on; one line for each domain the workstream uses. -->

## Done when

<!-- WRITTEN · PARAGRAPH, LIST. The measure that says the work is done, as the Workstream record's `doneWhen` says it, in more words. -->

## What we decided and why

<!-- WRITTEN · PARAGRAPH, LIST, QUOTE, CALLOUT. Only the decisions that set the shape of the work, each in a line with its reason; every other decision is listed on its part. -->

## Risks

<!-- WRITTEN · PARAGRAPH, LIST, TABLE. What could go wrong and what is done about it. -->

## Value

<!-- DRAWN · WORKSTREAM_VALUE. The goal, the done-when and each KPI the work expects to move, with its reading now and, after a release ships, since that release. -->

## Needs you

<!-- DRAWN · WORKSTREAM_NEEDS_YOU. At most three cards in full whose decider is the workstream's owner, oldest first, then the rest as lines that lead to where each lives, then the releases waiting for approval. Left out when nothing waits. -->

## Decisions

<!-- DRAWN · WORKSTREAM_DECISIONS. The decisions that name no part: scope, the reason, the done-when. Left out when there are none. -->

## Where the work is

<!-- DRAWN · WORKSTREAM_DOMAIN_MAP. The domains in use in the book's order, each with its pages as lines. -->


