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
        "seen": "c407e00c"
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
        "blocks": [
          "PARAGRAPH"
        ]
      },
      {
        "heading": "Who it is for",
        "required": true,
        "blocks": [
          "PARAGRAPH"
        ]
      },
      {
        "heading": "Its menu",
        "required": true,
        "blocks": [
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

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § The Surface site — an authored site per repository
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- A SURFACE APP OVERVIEW: what an app is, who it is for, and its menu. Add the page record with slug apps/<app package>/overview, a TOPIC page, and write its body. A marketing website has no overview here: it is reviewed on its preview.
     Placeholders: {{APP}} the app as people call it · {{PERSON}} the person its category names. -->

# Surface app overview

## Head

<!-- Keys of the head, `<!-- spn:page { "mtype": "TOPIC", … } -->`. -->

| Field | Holds |
| --- | --- |
| `type` | `APP`, the kind of Surface page this is; left null where the page's folder tells it |
| `title` | {{APP}}, as people call it |
| `description` | what the app is for and whom, in one sentence |

## Collect

<!-- Read these before writing. -->

| Read | Gives |
| --- | --- |
| the app's construct page | its category, its person, its purpose and the journeys it serves |
| the app's menu | its groups, entries and the page each opens |

## Body

### Opening

<!-- Heading: none. Blocks: a paragraph, what the app is. Reader gets: why the app exists. -->

### Who it is for

<!-- Heading: "Who it is for", level 2. Blocks: a paragraph, {{PERSON}} and what they come for. Reader gets: whose eyes the screens are seen through. -->

### Its menu

<!-- Heading: "Its menu", level 2. Blocks: a table, `Group | Entry | Screen`, in the order of the app's real menu, each screen linking its page, and a last group "Outside the menu" for the routed pages the menu does not name. Reader gets: the app as a map. -->
