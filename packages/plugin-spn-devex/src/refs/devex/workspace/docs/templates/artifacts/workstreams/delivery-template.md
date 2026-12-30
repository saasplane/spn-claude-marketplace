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
        "seen": "4ef85341"
      }
    ]
  },
  "template": {
    "pages": [
      "WORKSTREAMS_DELIVERY"
    ],
    "head": "DELIVERY",
    "rail": true,
    "sections": [
      {
        "heading": "Waiting for you",
        "required": false,
        "source": "DRAWN",
        "note": "Shown only when a release waits: its number; its changes in the person's words, each with its proof; additive or breaking, and the migration path when it breaks; the decision, approve, and who makes it.",
        "blocks": [
          "WORKSTREAM_WAITING"
        ]
      },
      {
        "heading": "Changes",
        "required": true,
        "source": "DRAWN",
        "note": "Running, Asked, Planned, Landed, Shipped: the person's words; the deliverables it builds, linked; the decisions it rests on; its proof as \"3 of 5 cases passed\"; \"fix · found in release N\" for a fix; a pull request link while it has no release.",
        "blocks": [
          "WORKSTREAM_CHANGES"
        ]
      },
      {
        "heading": "Releases",
        "required": true,
        "source": "DRAWN",
        "note": "Newest first: number, status, its changes, each repository's version, pull requests, approved by and when, shipped when, the measures it targeted by name, and its note.",
        "blocks": [
          "WORKSTREAM_RELEASES"
        ]
      },
      {
        "heading": "Release note",
        "required": false,
        "source": "WRITTEN",
        "note": "The only written text on the page: each release's note.md, what shipped in plain words. One note for each release; a release with no note draws none.",
        "blocks": [
          "PARAGRAPH",
          "LIST",
          "CALLOUT"
        ],
        "repeat": {
          "min": 0,
          "max": null
        }
      }
    ],
    "dataPage": true,
    "floatingBar": "WORKSTREAM_STRIP"
  },
  "page": {
    "id": "template-workstreams-delivery",
    "title": "Delivery page",
    "description": "The layout of a workstream's Delivery page: what waits for you, the changes and the releases; drawn wholly from the records, only each release's note is written.",
    "status": "DONE"
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § The templates — the pages, and the two seat files behind them · § Each page kind, and the template it starts from
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- SECTIONS ARE WRITTEN OR DRAWN. A WRITTEN section is Markdown in the record's body.md (an Overview's, a page's, a release's note.md), and only the blocks its row lists. A DRAWN section is never written: the site build draws it from the records, each as an EXTENSION block whose data the build counts and stores nowhere else. `workstream overview write`, `workstream page write` and `data validate` read the written sections against this file. -->
<!-- A DELIVERY PAGE: a workstream's delivery, a data page drawn wholly from the Change and Release records, as the Insights site draws a data page. It appears with the first change. Nothing on it is written by hand except each release's note, a field of the Release record (`note.md`). Every figure is counted at build from the records and stored nowhere. It is named Delivery, not Progress: Progress is the Insights report of how much of a repository is written, built and proved. -->
# Delivery page

## Head

<!-- The head is drawn: Delivery as the eyebrow, one counted sentence ("1 of 4 changes shipped · 1 release waiting for you") and the counts Releases, Changes and Fixes. The floating bar shows changes shipped of all with Running, Landed and Shipped, and Waiting for you with its count. -->

## Body

## Waiting for you

<!-- DRAWN · WORKSTREAM_WAITING. Shown only when a release waits: its number; its changes in the person's words, each with its proof; additive or breaking, and the migration path when it breaks; the decision, approve, and who makes it. -->

## Changes

<!-- DRAWN · WORKSTREAM_CHANGES. Running, Asked, Planned, Landed, Shipped: the person's words; the deliverables it builds, linked; the decisions it rests on; its proof as "3 of 5 cases passed"; "fix · found in release N" for a fix; a pull request link while it has no release. -->

## Releases

<!-- DRAWN · WORKSTREAM_RELEASES. Newest first: number, status, its changes, each repository's version, pull requests, approved by and when, shipped when, the measures it targeted by name, and its note. -->

## Release note

<!-- WRITTEN · PARAGRAPH, LIST, CALLOUT. The only written text on the page: each release's note.md, what shipped in plain words. One note for each release; a release with no note draws none. -->
