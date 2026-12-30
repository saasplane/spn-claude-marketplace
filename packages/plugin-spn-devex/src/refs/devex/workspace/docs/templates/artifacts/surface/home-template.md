<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/artifacts/surface/home-template.md",
        "section": null,
        "seen": "54ebcf51"
      }
    ]
  },
  "template": {
    "pages": [
      "SURFACE_HOME"
    ],
    "head": "HOME",
    "rail": false,
    "sections": [
      {
        "heading": null,
        "required": true,
        "blocks": [
          "FEATURE"
        ]
      },
      {
        "heading": "What it holds",
        "required": true,
        "blocks": [
          "ITEMS"
        ]
      },
      {
        "heading": "Where the records come from",
        "required": true
      }
    ]
  },
  "page": {
    "id": "template-surface-home",
    "title": "Surface home page",
    "description": "The outline a surface home page is written to: a hero, then one door for each group of its sidebar.",
    "status": "DONE"
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § The Surface site — one site for each design language
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- A SURFACE HOME PAGE: what the site shows: its design language, its modules and its apps. A written page of a SURFACE
     site. Read this outline, collect, then write the home page record of data/sites/surface/, a HOME page, in the repository that
     owns the site; `data validate` refuses a broken link.
     Placeholders: {{LANGUAGE}} the design language's name · {{CAPTION}} one of the three captions. -->
# Surface home page

## Head

<!-- Keys of the head, `<!-- spn:doc { "type": "HOME" } -->`. The file has no body keys beyond the shared ones. -->

| Field | Holds |
| --- | --- |
| `title` | {{LANGUAGE}} design language |
| `description` | who the language is written for, in one sentence |

## Collect

<!-- Read these before writing. The home says nothing the language does not. -->

| Read | Gives |
| --- | --- |
| the site's settings | the language the site names |
| the language's `spdl.json` | what it extends and the categories it states |
| the site's page records | the first page of each caption |
| the linked datasets' `index.json` | the line that says where the records come from |

## Body

<!-- The body's blocks, in order. The site's pages are its navigation, so the home links each caption's first page and says nothing a page says. -->

### Opening

<!-- Heading: none. Blocks: a hero, a feature with a picture, the design language's name as its title, one sentence on who the language is written for and one on what it extends. Reader gets: what this is. -->

### What it holds

<!-- Heading: "What it holds", level 2. Blocks: doors, `:::items{view=grid}`, one door for each group of the site's sidebar: Design language, Modules and Apps on a repository's site (a group the repository has nothing for is left out), Design language and the five categories on the base language's site; no door for a single page, a module, an app or a flow; each door is a link with its line. Reader gets: the doors. -->

### Where the records come from

<!-- Heading: "Where the records come from", level 2. Blocks: a paragraph naming each dataset by its `dataset:` link. Reader gets: where the made-up records live. -->



