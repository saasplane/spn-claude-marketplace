<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § The sources of a site — content, data and artifacts · § The templates — the pages, and the two seat files behind them
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- spn:template {
  "kinds": [
    "SURFACE_HOME"
  ],
  "head": "SAMPLE",
  "rail": false,
  "sections": [
    {
      "heading": null,
      "required": true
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
      "heading": "The categories it draws",
      "required": false,
      "blocks": [
        "TABLE"
      ]
    },
    {
      "heading": "Where the records come from",
      "required": true
    }
  ]
} -->
<!-- A SURFACE HOME PAGE: what a design language is and where each part of it is: its rules, its world and its tour. The live site draws it from the language, so a sample is how an arc proposes it by hand. Read this
     outline, collect, then write the page in an arc's sample set at
     workstreams/<workstream folder>/arcs/<arc>/samples/<set>/pages/NN-<page>.md, a SAMPLE page whose head names
     siteType SURFACE and pageType HOME. It is built as a Surface page under the arc's sample address.
     Placeholders: {{LANGUAGE}} the design language's name · {{PART}} one part the page states. -->

# Surface home page

## Head

<!-- Keys of the head, `<!-- spn:page { "mtype": "SAMPLE", "siteType": "SURFACE", "pageType": "HOME", "fields": {} } -->`. The site's page unit draws
     the trail, the design language above the title, and the title. Never write them as blocks. -->

| Field | Holds |
| --- | --- |
| `title` | {{LANGUAGE}} design language |
| `description` | who the language is written for, in one sentence |

## Collect

<!-- Read these before writing. The home says nothing the language does not. -->

| Read | Gives |
| --- | --- |
| the language's `spdl.json` | what it extends, its domain, its dataset |
| the language's `samples.json` | the categories and the count of screens each draws |
| `data/datasets/<name>/index.json` | the line that says where the records come from |

## Body

<!-- The body's blocks, in order. What it holds and The categories it draws are tables because the parts and their sizes read as rows; the rest is free. -->

### Opening

<!-- Heading: none. Blocks: a paragraph, what a design language is and who this one is for; a second sentence on what it extends. Reader gets: what this is. -->

### What it holds

<!-- Heading: "What it holds", level 2. Blocks: a table, `Part | What it is | Pages`, one row each for Rules, World and the tour; then a paragraph linking the rules, the world and the tour. Reader gets: the three doors. -->

### The categories it draws

<!-- Heading: "The categories it draws", level 2. Blocks: a table, `Category | Screens`. Leave it out when the language has no tour. Reader gets: how big each category is. -->

### Where the records come from

<!-- Heading: "Where the records come from", level 2. Blocks: a paragraph naming the dataset. Reader gets: where the made-up records live. -->
