<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/artifacts/surface/module-template.md",
        "section": null,
        "seen": "24c1445d"
      }
    ]
  },
  "template": {
    "pages": [
      "SURFACE_TOPIC"
    ],
    "type": "MODULE",
    "head": "TOPIC",
    "rail": false,
    "sections": [
      {
        "heading": null,
        "required": true,
        "usual": [
          "PARAGRAPH"
        ]
      },
      {
        "heading": "What it ships",
        "required": false,
        "usual": [
          "TABLE"
        ]
      },
      {
        "free": true,
        "min": 0,
        "note": "Any further sections the overview needs, each a level-2 heading with its blocks."
      }
    ]
  },
  "page": {
    "id": "template-surface-module",
    "title": "Surface module page",
    "description": "The outline a surface module page is written to: its sections, in order, and the blocks each holds.",
    "status": "DONE"
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § Surface site
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- A SURFACE MODULE OVERVIEW: what a module does and the units it ships. An installed module another repository owns is listed by name and links to its producer's pages instead, with no overview here.
     Placeholders: {{MODULE}} the module's name, as people call it · {{CODE}} the module code. -->
<!-- BEFORE YOU WRITE. Nothing in this comment is written into the page.
     THE RECORD holds the fields, and the site draws them: a `SITE_PAGE` record of the page type TOPIC, added by `spnutils data site page add <site> --kind TOPIC --title "{{MODULE}}" --slug modules/<code>/overview`. This file is its body, and holds no head.
     - description: what the module gives a person, in one sentence.
     READ FIRST:
     - the module's construct page: what it does and for whom.
     - the module's barrel: its pages, containers, widgets and components. -->

<!-- OPENING, with no heading. Blocks: a paragraph, what the module does and who meets it. Reader gets: why the module exists. -->

## What it ships

<!-- Blocks: a table, `Layer | Unit | What it shows`, one row for each unit, each linking its page. A layer the module has nothing for is left out. Reader gets: the doors. -->
