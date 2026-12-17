<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § What an overview and a hub hold, section by section · § The templates — the pages, and the two seat files behind them
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- spn:template {
  "kinds": [
    "DOCS_TOPIC"
  ],
  "head": "TOPIC",
  "rail": true,
  "sections": [
    {
      "heading": null,
      "required": true
    },
    {
      "heading": "Where each part lives",
      "required": true,
      "blocks": [
        "ITEMS"
      ]
    },
    {
      "heading": null,
      "required": true,
      "blocks": [
        "FACTS"
      ]
    }
  ]
} -->
<!-- A HUB PAGE: the page a reader opens first, one to a repository. Read this outline, collect, then write
     content/<code>/pages/hub.md, a TOPIC page, in a DOCS site that has pages of its own.
     Placeholders: {{REPOSITORY}} the repository's name · {{FIRST_READ}} the page a newcomer opens first ·
     {{DOMAIN}} one domain of the repository's concept. -->
# Hub page

## Head

<!-- Keys of the head, `<!-- spn:page { "mtype": "TOPIC", … } -->`. The site's page unit draws them: the trail, the
     title, the For line from the personas, and the outline. Never write any of them as a block. -->

| Field | Holds |
| --- | --- |
| `title` | The {{REPOSITORY}} hub |
| `description` | what the page is for, in one sentence: the page to open first |
| `personaCodes` | who builds on it, codes from the repository's People table, such as ENGINEER and PRODUCT_MANAGER |
| `relatedCodes` | the overview pages it opens |

## Collect

<!-- Read these before writing. Every sentence comes from one of them; a hub says nothing they do not. -->

| Read | Gives |
| --- | --- |
| `CONCEPT.md` | what the repository is, who it serves, what it refuses, its domains |
| `docs/README.md` | the seats and where to start |
| `docs/01-purpose/` | why it exists |
| `docs/02-constructs/<domain>/README.md`, each domain | one line for each domain's card |
| `content/<code>/pages/` | the overview page of each domain, for the doors' links |

## Body

<!-- The body's blocks, in order. Where each part lives is a grid of doors and Who reads it is facts, because their form is the point; the opening is free. -->

### Opening

<!-- Heading: none. From: CONCEPT.md. Blocks: a paragraph, what it is and who it serves; then a callout
     (`> [!NOTE] Read in this order`), linking {{FIRST_READ}}. Reader gets: what this is, and where to start. -->

### Where each part lives

<!-- Heading: "Where each part lives", level 2 (`##`). From: the domains in CONCEPT.md, in its order. Blocks:
     one `:::records{view=grid}` block, one bullet per {{DOMAIN}}: its name, one sentence of what it holds, a link
     to its overview. A layout or a section is never written in a body. Reader gets: which door to open. -->

### Who reads it

<!-- Heading: none. From: the readers the concept names. Blocks: a `:::records{view=facts display=line}` block, one `- Key: value` bullet per reader
     and what they come for. Reader gets: whether this is for them. -->
