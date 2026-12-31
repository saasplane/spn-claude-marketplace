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
        "seen": "53f70568"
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
        "usual": [
          "PARAGRAPH",
          "LIST",
          "CALLOUT",
          "IMAGE"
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

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § Page templates · § Page kind templates
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- WRITTEN AND DRAWN. What you write is the Markdown of this outline, from its first heading on: the record's body.md, or a release's note.md. It may hold any block of the blocks reference; `usual` in the head above names the ones that most often fit, and refuses none. Everything else on the page, its head, its facts, its floating bar and the sections named as drawn, is drawn from the records and never written. `workstream overview write`, `workstream page write` and `data validate` read the written sections against this file. -->
<!-- A DELIVERY PAGE: a workstream's delivery, a data page drawn wholly from the Change and Release records, as the Insights site draws a data page. It appears with the first change. Nothing on it is written by hand except each release's note, a field of the Release record (`note.md`). Every figure is counted at build from the records and stored nowhere. It is named Delivery, not Progress: Progress is the Insights report of how much of a repository is written, built and proved. -->

<!-- DRAWN, in this order, and never written:
     Waiting for you · WORKSTREAM_WAITING: shown only when a release waits: its number; its changes in the person's words, each with its proof; additive or breaking, and the migration path when it breaks; the decision, approve, and who makes it.
     Changes · WORKSTREAM_CHANGES: running, Asked, Planned, Landed, Shipped: the person's words; the deliverables it builds, linked; the decisions it rests on; its proof as "3 of 5 cases passed"; "fix · found in release N" for a fix; a pull request link while it has no release.
     Releases · WORKSTREAM_RELEASES: newest first: number, status, its changes, each repository's version, pull requests, approved by and when, shipped when, the measures it targeted by name, and its note. -->

<!-- RELEASE NOTE, with no heading: the release's note.md. The only written text on the page: each release's note.md, what shipped in plain words and for whom, and what to do where something breaks. One note for each release; a release with no note draws none. -->
