<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/artifacts/surface/unit-template.md",
        "section": null,
        "seen": "e99a02be"
      }
    ]
  },
  "template": {
    "pages": [
      "SURFACE_TOPIC"
    ],
    "type": "UNIT",
    "head": "TOPIC",
    "rail": false,
    "sections": [
      {
        "heading": null,
        "required": true,
        "blocks": [
          "SURFACE_UNIT"
        ]
      },
      {
        "free": true,
        "min": 0,
        "note": "More blocks of the same unit or its siblings, and a short paragraph only where the page needs words."
      }
    ]
  },
  "page": {
    "id": "template-surface-unit",
    "title": "Surface unit page",
    "description": "The outline a surface unit page is written to: its sections, in order, and the blocks each holds.",
    "status": "DONE"
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § The Surface site — an authored site per repository
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- A SURFACE UNIT PAGE: one built unit of the repository, drawn on the dataset. Add the page record with slug modules/<code>/<layer>/<UnitName>, a TOPIC page and its body, one for each unit; siblings, such as one record's state badges, may share a page.
     Placeholders: {{UNIT}} the unit's exported name · {{LAYER}} pages, containers, widgets or components. -->

# Surface unit page

## Head

<!-- Keys of the head, `<!-- spn:page { "mtype": "TOPIC", … } -->`. -->

| Field | Holds |
| --- | --- |
| `type` | `UNIT`, the kind of Surface page this is; left null where the page's folder tells it |
| `title` | from the unit's doc-comment line; anyone edits it |
| `description` | from the unit's doc-comment line |

## Collect

<!-- Read these before writing. -->

| Read | Gives |
| --- | --- |
| the module's barrel and the symbol index | the unit's name, its layer and its doc comment |
| the dataset's `login` rows and records | who the unit is drawn for and the rows it reads |

## Body

### The unit

<!-- Heading: none. Blocks: one `::surface-unit{name={{UNIT}}}`; the layer gives the frame, the default cases and `size`, so write only the cases the unit needs (`::::surface-unit` over `:::case[Label]{login= record= records= state= variant=}`) or `each=variant|state|record`. By habit the page holds no prose. Reader gets: the unit as it is built. -->
