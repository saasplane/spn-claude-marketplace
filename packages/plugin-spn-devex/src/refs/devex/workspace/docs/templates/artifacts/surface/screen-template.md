<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/artifacts/surface/screen-template.md",
        "section": null,
        "seen": "b7b0cf59"
      }
    ]
  },
  "template": {
    "pages": [
      "SURFACE_TOPIC"
    ],
    "type": "SCREEN",
    "head": "TOPIC",
    "rail": false,
    "sections": [
      {
        "heading": null,
        "required": true,
        "blocks": [
          "SURFACE_SCREEN"
        ]
      },
      {
        "free": true,
        "min": 0,
        "note": "More blocks of the same screen, such as its record address, and words only where the page needs them."
      }
    ]
  },
  "page": {
    "id": "template-surface-screen",
    "title": "Surface screen page",
    "description": "The outline a surface screen page is written to: its sections, in order, and the blocks each holds.",
    "status": "DONE"
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § The Surface site — an authored site per repository
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- A SURFACE SCREEN PAGE: one routed page of an app, in the app's shell, signed in. Add the page record with slug apps/<app package>/screens/<PAGE_KEY>, a TOPIC page and its body, one for each screen of the app's menu and one for each routed page outside it.
     Placeholders: {{APP}} the app package · {{PAGE_KEY}} the page key · {{LOGIN}} a login row of the dataset. -->

# Surface screen page

## Head

<!-- Keys of the head, `<!-- spn:page { "mtype": "TOPIC", … } -->`. -->

| Field | Holds |
| --- | --- |
| `type` | `SCREEN`, the kind of Surface page this is; left null where the page's folder tells it |
| `title` | the page entry's line; anyone edits it |
| `description` | one sentence on what the person does here |

## Collect

<!-- Read these before writing. -->

| Read | Gives |
| --- | --- |
| the app's menu and the page key's entry | the unit, permission, enablements, records, kind and line |
| the dataset's `login` rows | who the screen is signed in as |

## Body

### The screen

<!-- Heading: none. Blocks: one `::surface-screen{app={{APP}} page={{PAGE_KEY}}}`, with `record=` for a detail page's address and cases `login=` for each person it differs for. The default cases are the states and no permission. By habit the page holds no prose. Reader gets: the screen as the person meets it. -->
