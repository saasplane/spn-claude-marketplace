<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/artifacts/surface/app-template.md",
        "section": null,
        "seen": "928291e6"
      }
    ]
  },
  "template": {
    "pages": [
      "SURFACE_TOPIC"
    ],
    "type": "APP",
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
        "heading": "Who it is for",
        "required": true,
        "usual": [
          "PARAGRAPH"
        ]
      },
      {
        "heading": "Its menu",
        "required": true,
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
    "id": "template-surface-app",
    "title": "Surface app page",
    "description": "The outline a surface app page is written to: its sections, in order, and the blocks each holds.",
    "status": "DONE"
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § Surface site
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- A SURFACE APP OVERVIEW: what an app is, who it is for, and its menu. A marketing website has no overview here: it is reviewed on its preview.
     Placeholders: {{APP}} the app as people call it · {{PERSON}} the person its category names. -->
<!-- BEFORE YOU WRITE. Nothing in this comment is written into the page.
     THE RECORD holds the fields, and the site draws them: a `SITE_PAGE` record of the page type TOPIC, added by `spnutils data site page add <site> --kind TOPIC --title "{{APP}}" --slug apps/<app package>/overview`. This file is its body, and holds no head.
     - description: what the app is for and whom, in one sentence.
     READ FIRST:
     - the app's construct page: its category, its person, its purpose and the journeys it serves.
     - the app's menu: its groups, entries and the page each opens. -->

<!-- OPENING, with no heading. Blocks: a paragraph, what the app is. Reader gets: why the app exists. -->

## Who it is for

<!-- Blocks: a paragraph, {{PERSON}} and what they come for. Reader gets: whose eyes the screens are seen through. -->

## Its menu

<!-- Blocks: a table, `Group | Entry | Screen`, in the order of the app's real menu, each screen linking its page, and a last group "Outside the menu" for the routed pages the menu does not name. Reader gets: the app as a map. -->
