<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § The sources of a site — content, data and artifacts · § The templates — the pages, and the two seat files behind them
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- spn:template {
  "kinds": [
    "SURFACE_FLOW"
  ],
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
        "SURFACE_PREVIEW"
      ]
    }
  ]
} -->
<!-- A SURFACE FLOW PAGE: the screens a person walks in order, one step each. A written page of a SURFACE site. Read
     this outline, collect, then write content/<code>/pages/<flow>.md, a TOPIC page; `repo artifacts gen <code>`
     builds it.
     Placeholders: {{FLOW}} the flow's name · {{STEP}} a step's name · {{CATEGORY.KIND}} the category and the
     catalogue page kind a step draws · {{DATASET}} the dataset link the step reads. -->
# Surface flow page

## Head

<!-- Keys of the head, `<!-- spn:page { "mtype": "TOPIC", … } -->`. The site's page unit draws the trail and the title. -->

| Field | Holds |
| --- | --- |
| `title` | {{FLOW}} |
| `description` | who walks the flow and what they finish, in one sentence |

## Collect

<!-- Read these before writing. A step is drawn and never described in place of its screen. -->

| Read | Gives |
| --- | --- |
| the catalogue's page kinds | the kind of each step, written {{CATEGORY.KIND}} |
| the linked datasets' `records/` | the records each step shows |

## Body

<!-- The body's blocks, in order. One step is one heading with its preview. -->

### Opening

<!-- Heading: none. Blocks: a paragraph, the person and what they set out to do. Reader gets: why the flow exists. -->

### Each step

<!-- Heading: {{STEP}}, level 2, one for each step in the order walked. Blocks: a paragraph of what the person does here, then one preview, `::surface-preview{page={{CATEGORY.KIND}} records="{{DATASET}}"}`. Reader gets: the screen as it will look. -->
