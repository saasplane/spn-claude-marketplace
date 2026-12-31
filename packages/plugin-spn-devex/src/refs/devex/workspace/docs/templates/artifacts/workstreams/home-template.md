<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/artifacts/workstreams/home-template.md",
        "section": null,
        "seen": "717a4f6e"
      }
    ]
  },
  "template": {
    "pages": [
      "WORKSTREAMS_HOME"
    ],
    "head": "HOME",
    "rail": true,
    "sections": [
      {
        "heading": "Workstreams",
        "required": true,
        "source": "DRAWN",
        "note": "Every workstream as a card, grouped by status in the order Open, Paused, Backlog, Closed; a status with none is left out and Closed starts folded. A card holds the number, the name, the goal, the facts line (Status, Lead, Progress as changes shipped of all, Opened, Updated, and Done on once closed) and the products as tags on a row under the line. Nothing is written.",
        "blocks": [
          "WORKSTREAM_INDEX"
        ]
      }
    ]
  },
  "page": {
    "id": "template-workstreams-home",
    "title": "Workstreams home page",
    "description": "The outline of the workstreams site's home: the index of every workstream by status, drawn from the records.",
    "status": "DONE"
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § Page templates · § Page kind templates
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- THE HOME: the workstreams site's own home, its HOME page record, written by `data site add`. Nothing on it is written but the record's title and description; the rest is drawn from the records. -->

<!-- DRAWN, and never written:
     Workstreams · WORKSTREAM_INDEX: a card for each workstream, by status: its number, name and goal, the facts line (Status · Lead · Progress, changes shipped of all · Opened · Updated · Done on once closed) and its products as tags. A card leads to its Overview. The status is read from the workstream's record, never from a folder. -->
