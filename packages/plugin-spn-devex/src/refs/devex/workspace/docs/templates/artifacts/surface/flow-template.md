<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/artifacts/surface/flow-template.md",
        "section": null,
        "seen": "2e32fb0b"
      }
    ]
  },
  "template": {
    "pages": [
      "SURFACE_TOPIC"
    ],
    "type": "FLOW",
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
        "repeat": {
          "min": 1,
          "max": null
        },
        "heading": {
          "pattern": null,
          "from": "one step of the flow, named as what the person does"
        },
        "divide": {
          "one": "one step: one screen the person reaches, with its preview",
          "split": "when a step shows two screens",
          "merge": "a step that shows the screen of its neighbour joins it",
          "order": "the order the person walks"
        },
        "blocks": [
          "PARAGRAPH",
          "SURFACE_SCREEN",
          "SURFACE_TREE"
        ]
      }
    ]
  },
  "page": {
    "id": "template-surface-flow",
    "title": "Surface flow page",
    "description": "The outline a surface flow page is written to: its sections, in order, and the blocks each holds.",
    "status": "DONE"
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § The Surface site — one site for each design language
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- A SURFACE FLOW PAGE: the screens a person walks in order, one step each. A written page of a SURFACE site, for an app's flow. A flow of the design language is data in its `spdl.json` and is drawn by the build, never written here. Read
     this outline, collect, then add the page record with slug apps/<app package>/flows/<task>, a TOPIC page, and write its body;
     `artifacts check` refuses a broken block.
     Placeholders: {{FLOW}} the flow's name · {{STEP}} a step's name · {{PAGE_KEY}} the page key a step draws. -->
# Surface flow page

## Head

<!-- Keys of the head, `<!-- spn:doc { "type": "TOPIC", … } -->`. The site's page unit draws the trail and the title. -->

| Field | Holds |
| --- | --- |
| `type` | `FLOW`, the kind of Surface page this is; left null where the page's folder tells it |
| `title` | {{FLOW}} |
| `description` | who walks the flow and what they finish, in one sentence |

## Collect

<!-- Read these before writing. A step is drawn and never described in place of its screen. -->

| Read | Gives |
| --- | --- |
| the app's menu and page entries | the page key of each step, written {{PAGE_KEY}} |
| the dataset's `login` rows | who walks each step |

## Body

<!-- The body's blocks, in order. One step is one heading with its preview. -->

### Opening

<!-- Heading: none. Blocks: a paragraph, the person and what they set out to do. Reader gets: why the flow exists. -->

### Each step

<!-- Heading: {{STEP}}, level 2, one for each step in the order walked. Blocks: a paragraph of what the person does here, then one `::surface-screen{app=… page={{PAGE_KEY}}}` where the step is built, or one `::surface-tree{src=assets/trees/<step>.tree.json}` where it is not. Reader gets: the screen as it will look. -->
