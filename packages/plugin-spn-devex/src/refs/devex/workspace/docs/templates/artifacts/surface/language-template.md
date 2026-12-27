<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/artifacts/surface/language-template.md",
        "section": null,
        "seen": "654e947b"
      }
    ]
  },
  "template": {
    "pages": [
      "SURFACE_LANGUAGE"
    ],
    "head": "LANGUAGE",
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
        "required": false,
        "blocks": [
          "PARAGRAPH"
        ]
      },
      {
        "heading": "What they come for",
        "required": false,
        "blocks": [
          "LIST"
        ]
      },
      {
        "heading": "The words they use",
        "required": false,
        "blocks": [
          "TABLE"
        ]
      },
      {
        "free": true,
        "min": 0,
        "note": "Any further sections, each a level-2 heading with its blocks."
      }
    ]
  },
  "page": {
    "id": "template-surface-language",
    "title": "Surface language page",
    "description": "The outline a surface language page is written to: its sections, in order, and the blocks each holds.",
    "status": "DONE"
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § The Surface site — an authored site per repository
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- A SURFACE LANGUAGE PAGE: one part of the design language, Brand, Drawing, Motion, or one category said through its person. Its values are drawn from the language file and never typed. Add the page record with slug language/<part> or language/categories/<CATEGORY>, a LANGUAGE page, and write its body; the sections of a category page below the opening are written only for the `type` CATEGORY.
     Placeholders: {{TYPE}} BRAND, DRAWING, MOTION or CATEGORY · {{CATEGORY}} the category · {{PERSON}} the person the catalogue names for it. -->

# Surface language page

## Head

<!-- Keys of the head, `<!-- spn:page { "mtype": "LANGUAGE", … } -->`. -->

| Field | Holds |
| --- | --- |
| `title` | the part's name, or {{CATEGORY}} |
| `description` | what the part says, in one sentence |
| `type` | `BRAND`, `DRAWING`, `MOTION` or `CATEGORY` |
| `category` | the category, for the type `CATEGORY` only |

## Collect

<!-- Read these before writing. -->

| Read | Gives |
| --- | --- |
| the language's `spdl.json`, resolved through its parents | each value, marked Own, Inherited with where from, or None with its reason |
| the catalogue's outline | the person type of {{CATEGORY}}, {{PERSON}} |
| the dataset's `index.json` and `login` rows | the logins and records each case reads |

## Body

### Opening

<!-- Heading: none. Blocks: a paragraph, an optional introduction in words; the values below it are never typed by hand. Reader gets: what the part is. -->

### The part's values

<!-- Not written here: the part's values from the language file, each marked Own, Inherited or None, then, for BRAND, DRAWING and MOTION, the strip of real units in light and dark in the first app's theme. Reader gets: the language as it is. -->

### Who it is for, what they come for, the words they use

<!-- Only for the `type` CATEGORY. Headings "Who it is for" (a paragraph, {{PERSON}} in the catalogue's words), "What they come for" (a list, each item linking the screen that answers it) and "The words they use" (a table, `Word | Used for`, from the language's Words), then the category's choices from the language file, then one case for each page kind of the category: a `::surface-tree` on the dataset, or a `::surface-screen` of the site's app in that category. A Marketing category shows designs only. The category's flows from the language's `categories.<CATEGORY>.flows` end the page, drawn by the build, and are never written here. -->
