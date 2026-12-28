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
        "seen": "8d56c8e6"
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
        "note": "Every workstream as a card, grouped by status in the order Open, Paused, Backlog, Closed; a status with none is left out and Closed starts folded. A card is the workstream's index variant: its number, name and goal, its primary facts on one line (Status, Lead, Progress as changes shipped of all, Opened, Updated, and Done on once closed), and its products as tags on a row under the line. Nothing is written.",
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

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § The templates — the pages, and the two seat files behind them · § Each page kind, and the template it starts from
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- SECTIONS ARE WRITTEN OR DRAWN. A WRITTEN section is Markdown in the file the page reads, and only the blocks its row lists. A DRAWN section is never written: the site build draws it from the records, each as an EXTENSION block whose data the build counts and stores nowhere else. `workstream part write`, `workstream overview write` and `repo artifacts check` read the written sections against this file. -->
<!-- THE HOME: the workstreams site's own home, at `pages/home.page.json`, a HOME page written by `repo artifacts add`. One drawn section and no written text. -->
# Workstreams home page

## Head

<!-- Keys of the head: `mtype: HOME`, a title and a description. The hero draws them. -->

## Body

## Workstreams

<!-- DRAWN · WORKSTREAM_INDEX. The index reads `data/workstreams.data.json`: each line holds the workstream, its derived facts and, for a DOMAINS workstream, its domains, its owner, its start and the four counts the card's Progress reads (changes shipped of all). A card leads to its Overview. -->
