<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/artifacts/workstreams/delivery-template.md",
        "section": null,
        "seen": "17f763ae"
      }
    ]
  },
  "template": {
    "pages": [
      "WORKSTREAMS_CHANGE",
      "WORKSTREAMS_ORDER",
      "WORKSTREAMS_RELEASE"
    ],
    "head": "DELIVERY",
    "rail": true,
    "sections": [
      {
        "heading": "Changes",
        "required": true,
        "source": "DRAWN",
        "note": "Every change grouped by status (Running, Planned, Asked, Landed, Shipped), each in the person's words; under it its orders in dependency order with the repository, status, runner and steps done of total; a HELD or STOPPED order shows the reason from its last step.",
        "blocks": [
          "WORKSTREAM_CHANGES"
        ]
      },
      {
        "heading": "Releases",
        "required": true,
        "source": "DRAWN",
        "note": "Each release newest first: number, status, its changes, versions, pull requests, approved by and when, shipped when, days from the first decision to shipped, and the KPIs it targeted.",
        "blocks": [
          "WORKSTREAM_RELEASES"
        ]
      },
      {
        "heading": "Release note",
        "required": false,
        "source": "WRITTEN",
        "note": "The only written text on the page: each release's `note` (note.md): what shipped, in plain words, and the KPIs it targeted. One note for each release; a release with no note draws none.",
        "blocks": [
          "PARAGRAPH",
          "LIST",
          "CALLOUT"
        ],
        "repeat": {
          "min": 0,
          "max": null
        }
      },
      {
        "heading": "Measures",
        "required": true,
        "source": "DRAWN",
        "note": "The parts of each domain counted by status (draft, decided, landed) and the decisions still open. Behaviours with a passing case and open gaps are counted when the records carry them.",
        "blocks": [
          "WORKSTREAM_DOMAIN_MAP"
        ]
      }
    ],
    "dataPage": true,
    "floatingBar": "WORKSTREAM_STRIP"
  },
  "page": {
    "id": "template-workstreams-delivery",
    "title": "Delivery page",
    "description": "The layout of a DOMAINS workstream's Delivery page: changes with their orders, releases, measures; drawn wholly from the records, only each release's note is written.",
    "status": "DONE"
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § The templates — the pages, and the two seat files behind them · § Each page kind, and the template it starts from
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- SECTIONS ARE WRITTEN OR DRAWN. A WRITTEN section is Markdown in the file the page reads (overview.md, body.md, a part's today.md or proposed.md, a release's note.md), and only the blocks its row lists. A DRAWN section is never written: the site build draws it from the records, each as an EXTENSION block whose data the build counts and stores nowhere else. `workstream part write`, `workstream overview write` and `repo artifacts check` read the written sections against this file. -->
<!-- A DELIVERY PAGE: a DOMAINS workstream's delivery, a data page drawn wholly from the Change, Order and Release records, as the Insights site draws a data page. Nothing on it is written by hand except each release's note, a field of the Release record (`note`, Markdown by reference). Every figure is counted at build from the records and stored nowhere. It is named Delivery, not Progress: Progress is the Insights report of how much of a repository is written, built and proved. -->
# Delivery page

## Head

<!-- The head is drawn: Delivery as the eyebrow, the primary facts on one line (Status of the open release · Lead · Progress, changes shipped of all · Opened · Updated), then one facts grid (Releases shipped, Last shipped, Lead time, the median days from the first decision to shipped). The floating bar draws the strip: the running orders' steps done of total with running, held and planned, and anchors to Releases and Needs you (releases waiting for approval, count). -->

## Body

## Changes

<!-- DRAWN · WORKSTREAM_CHANGES. Every change grouped by status (Running, Planned, Asked, Landed, Shipped), each in the person's words; under it its orders in dependency order with the repository, status, runner and steps done of total; a HELD or STOPPED order shows the reason from its last step. -->

## Releases

<!-- DRAWN · WORKSTREAM_RELEASES. Each release newest first: number, status, its changes, versions, pull requests, approved by and when, shipped when, days from the first decision to shipped, and the KPIs it targeted. -->

## Release note

<!-- WRITTEN · PARAGRAPH, LIST, CALLOUT. The only written text on the page: each release's `note` (note.md): what shipped, in plain words, and the KPIs it targeted. One note for each release; a release with no note draws none. -->

## Measures

<!-- DRAWN · WORKSTREAM_DOMAIN_MAP. The parts of each domain counted by status (draft, decided, landed) and the decisions still open. Behaviours with a passing case and open gaps are counted when the records carry them. -->


