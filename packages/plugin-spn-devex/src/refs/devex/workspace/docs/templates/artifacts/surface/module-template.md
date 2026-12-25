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
        "seen": "32b1cc78"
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
        "blocks": [
          "PARAGRAPH"
        ]
      },
      {
        "heading": "What it ships",
        "required": false,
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
    "id": "template-surface-module",
    "title": "Surface module page",
    "description": "The outline a surface module page is written to: its sections, in order, and the blocks each holds.",
    "status": "DONE"
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § The Surface site — an authored site per repository
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- A SURFACE MODULE OVERVIEW: what a module does and the units it ships. Add the page record with slug modules/<code>/overview, a TOPIC page, and write its body; an installed module another repository owns is listed by name and links to its producer's pages instead, with no overview here.
     Placeholders: {{MODULE}} the module's name, as people call it · {{CODE}} the module code. -->

# Surface module overview

## Head

<!-- Keys of the head, `<!-- spn:page { "mtype": "TOPIC", … } -->`. -->

| Field | Holds |
| --- | --- |
| `type` | `MODULE`, the kind of Surface page this is; left null where the page's folder tells it |
| `title` | {{MODULE}}, named for what it does |
| `description` | what the module gives a person, in one sentence |

## Collect

<!-- Read these before writing. -->

| Read | Gives |
| --- | --- |
| the module's construct page | what it does and for whom |
| the module's barrel | its pages, containers, widgets and components |

## Body

### Opening

<!-- Heading: none. Blocks: a paragraph, what the module does and who meets it. Reader gets: why the module exists. -->

### What it ships

<!-- Heading: "What it ships", level 2. Blocks: a table, `Layer | Unit | What it shows`, one row for each unit, each linking its page. A layer the module has nothing for is left out. Reader gets: the doors. -->
