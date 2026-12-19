<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § The sources of a site — content, data and artifacts · § The templates — the pages, and the two seat files behind them
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- spn:template {
  "kinds": [
    "SURFACE_HOME"
  ],
  "head": "HOME",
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
      "heading": "What it holds",
      "required": true,
      "blocks": [
        "TABLE",
        "PARAGRAPH"
      ]
    },
    {
      "heading": "Where the records come from",
      "required": true
    }
  ]
} -->
<!-- A SURFACE HOME PAGE: what a design language is and where each category of it is drawn. A written page of a SURFACE
     site. Read this outline, collect, then write content/<code>/pages/home.md, a HOME page, in the repository that
     owns the site; `repo artifacts gen <code>` builds it.
     Placeholders: {{LANGUAGE}} the design language's name · {{CATEGORY}} one category the site draws. -->
# Surface home page

## Head

<!-- Keys of the head, `<!-- spn:page { "mtype": "HOME" } -->`. The file has no body keys beyond the shared ones. -->

| Field | Holds |
| --- | --- |
| `title` | {{LANGUAGE}} design language |
| `description` | who the language is written for, in one sentence |

## Collect

<!-- Read these before writing. The home says nothing the language does not. -->

| Read | Gives |
| --- | --- |
| `site.json` | the language the site names |
| the language's `spdl.json` | what it extends and the categories it states |
| the site's `pages/` | the category pages and the flow pages to link |
| the linked datasets' `index.json` | the line that says where the records come from |

## Body

<!-- The body's blocks, in order. The site's pages are its navigation, so the home links each category page and says nothing a category page says. -->

### Opening

<!-- Heading: none. Blocks: a paragraph, what a design language is and who this one is for; a second sentence on what it extends. Reader gets: what this is. -->

### What it holds

<!-- Heading: "What it holds", level 2. Blocks: a table, `Category | Who it is for | Page`, one row for each category the site draws, each linking its category page; then a paragraph linking the flow pages. Reader gets: the doors. -->

### Where the records come from

<!-- Heading: "Where the records come from", level 2. Blocks: a paragraph naming each dataset by its `dataset:` link. Reader gets: where the made-up records live. -->
