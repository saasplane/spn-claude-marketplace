<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § The sources of a site — content, data and artifacts · § The templates — the pages, and the two seat files behind them
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- spn:template {
  "kinds": [
    "SURFACE_GROUP"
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
      "heading": "Who it is for",
      "required": true,
      "blocks": [
        "PARAGRAPH"
      ]
    },
    {
      "heading": "What they come for",
      "required": true,
      "blocks": [
        "LIST"
      ]
    },
    {
      "heading": "The words they use",
      "required": true,
      "blocks": [
        "TABLE"
      ]
    },
    {
      "free": true,
      "min": 0,
      "note": "Any further sections the body needs, each a level-2 heading with its blocks.",
      "divide": {
        "one": "one idea the reader needs, under one heading",
        "split": "when a section holds two ideas or runs past about six blocks",
        "merge": "a section of one sentence joins its neighbour",
        "order": "the order the reader needs the ideas"
      }
    }
  ]
} -->
<!-- A SURFACE GROUP PAGE: one group of a Surface site, on the base site one surface category of a language, said through its person. A written page of a SURFACE
     site. Read this outline, collect, then write content/<code>/pages/<category>/README.md or
     content/<code>/pages/<category>.md, a TOPIC page; `repo artifacts gen <code>` builds it.
     Placeholders: {{CATEGORY}} the category's name · {{PERSON}} the person the catalogue names for it. -->
# Surface group page

## Head

<!-- Keys of the head, `<!-- spn:page { "mtype": "TOPIC", … } -->`. The site's page unit draws the trail and the title. -->

| Field | Holds |
| --- | --- |
| `title` | {{CATEGORY}} |
| `description` | the category and its person, in one sentence |
| `relatedCodes` | the flow pages and surface pages that draw the category |

## Collect

<!-- Read these before writing. The person is the catalogue's, and the words are the language's. -->

| Read | Gives |
| --- | --- |
| the catalogue's outline | the person type of {{CATEGORY}}, {{PERSON}} |
| the language's `spdl.json`, in `categories.{{CATEGORY}}` | the Words and Voice the language sets for the category |
| the category's surface pages | the screens the person walks |

## Body

<!-- The body's blocks, in order. Everything is said through the person, never through the product. -->

### Opening

<!-- Heading: none. Blocks: a paragraph, the category and the kind of screen it draws. Reader gets: what the category is. -->

### Who it is for

<!-- Heading: "Who it is for", level 2. Blocks: a paragraph, {{PERSON}} in the catalogue's words: who they are and why they come. Reader gets: whose eyes the screens are seen through. -->

### What they come for

<!-- Heading: "What they come for", level 2. Blocks: a list, one item for each thing the person asks, each linking the surface page that answers it. Reader gets: the questions the screens answer. -->

### The words they use

<!-- Heading: "The words they use", level 2. Blocks: a table, `Word | Used for`, from the language's Words. Reader gets: the vocabulary of the category. -->
