<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § The sources of a site — content, data and artifacts · § The templates — the pages, and the two seat files behind them
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- spn:template {
  "kinds": [
    "SURFACE_PAGE"
  ],
  "head": "SURFACE_PAGE",
  "rail": false,
  "sections": [
    {
      "heading": null,
      "required": true,
      "blocks": [
        "SURFACE_PREVIEW"
      ]
    },
    {
      "free": true,
      "min": 0,
      "note": "Notes under the screen.",
      "divide": {
        "one": "one note about the screen: what is on it and why",
        "split": "when a note covers two parts of the screen",
        "merge": "notes on one part of the screen are one note",
        "order": "from the top of the screen to the bottom"
      }
    }
  ]
} -->
<!-- A SURFACE PAGE: one screen of a design language, drawn full page from its tree. Read this outline, collect, then
     write content/surface/<language>/pages/<category>/<slug>.md, a SURFACE_PAGE page, and the tree it names under
     the page's `assets/trees/`. On the live site `repo artifacts gen` writes a screen page for every screen of the
     language's `samples.json`; write one by hand when a screen is drawn outside the tour. The older HTML page
     `surface/surface-page-template.html` predates trees and is not this page.
     Placeholders: {{SCREEN}} the screen's name · {{KIND}} the catalogue page kind it draws · {{TREE}} the tree's
     file name. -->
# Surface page

## Head

<!-- Keys of the head, `<!-- spn:page { "mtype": "SURFACE_PAGE", "tree": … } -->`. The site's page unit draws the trail, the design
     language above the title, and the title. Never write them as blocks. -->

| Field | Holds |
| --- | --- |
| `title` | {{SCREEN}} |
| `description` | the screen in the category, in one sentence |
| `tree` | {{TREE}}, a file under the page's `assets/trees/` |

## Collect

<!-- Read these before writing. A screen is drawn from its tree and never described in place of it. -->

| Read | Gives |
| --- | --- |
| the language's `samples.json` | the screens of a category, and each one's {{KIND}} |
| the catalogue's kind | the sections the kind holds, in order |
| `data/datasets/<name>/` | the records the screen reads |

## Body

<!-- The body's blocks, in order. The screen is one preview block because the page is the screen; the notes are free. -->

### The screen

<!-- Heading: none. Blocks: one SURFACE_PREVIEW, `::surface-preview[{{SCREEN}}]{src=assets/trees/{{TREE}} case=default}`. Reader gets: the screen as it will look. -->

### Notes

<!-- Heading: none. Blocks: a paragraph or a list. Divide: one note is one thing about the screen; split a note that covers two parts of it; join notes on one part;
     run them from the top of the screen to the bottom. Leave the part out when the screen needs none. Reader gets: why it is drawn this way. -->
