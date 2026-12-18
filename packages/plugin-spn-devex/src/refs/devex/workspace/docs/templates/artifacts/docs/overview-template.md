<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § What an overview and the Concept page hold, section by section · § The level rule — an overview covers one level · § The templates — the pages, and the two seat files behind them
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
      "repeat": {
        "min": 1,
        "max": null
      },
      "heading": {
        "pattern": null,
        "from": "one construct of the path, in reading order"
      },
      "divide": {
        "one": "one construct: what it is in one or two sentences, linking its page",
        "split": "never; a construct that needs more than two sentences has its own page, which the section links",
        "merge": "when two constructs are one idea to a newcomer, they share one heading",
        "order": "the order a newcomer needs them, which the concept's How to read it gives"
      }
    }
  ]
} -->
<!-- AN OVERVIEW PAGE: one reading path, a domain's or a journey's, in reading order, at its category's
     address. One overview to a category folder. Read this outline, collect, then write
     content/<code>/pages/<category>/overview.md, a TOPIC page; gen builds it as the category's OVERVIEW.
     Placeholders: {{BENEFIT}} the area's benefit line · {{WHAT}} the area's what line · {{TOPIC}} one
     construct of the path, in reading order. -->
# Overview page

## Head

<!-- Keys of the head, `<!-- spn:page { "mtype": "TOPIC", … } -->`. The site's page unit draws them: the trail, the
     title, the subtitle, the For line, the outline and the pager to the next page. Never write any of them
     as a block. -->

| Field | Holds |
| --- | --- |
| `title` | {{BENEFIT}} |
| `subtitle` | {{WHAT}} |
| `description` | what the path covers, why read on, and what the pages below cover, in one paragraph |
| `personaCodes`, `relatedCodes` | who the path is for, and the pages it leads to |

## Collect

<!-- Read these before writing. An overview summarizes up and copies nothing across: a field list, a folder
     table or a signature means you are writing the construct page instead. -->

| Read | Gives |
| --- | --- |
| `docs/02-constructs/<domain>/README.md` | the domain's face, its overview |
| `docs/02-constructs/<domain>/NN-<topic>.md`, each in order | what each construct is, in one or two sentences |
| `CONCEPT.md`, the domain's section | the benefit line, the what line and how to read it |
| `content/<code>/pages/<category>/` | each construct's page, for the links |

## Body

<!-- The body's blocks, in order. -->

### How to read it

<!-- Heading: none. From: the concept's "How to read it". Blocks: a paragraph. Reader gets: who this path is
     for, and what they know after it. -->

### The path

<!-- Heading: one level-2 heading (`##`) per {{TOPIC}}, its name, in reading order. From: each construct. Blocks:
     under each, a paragraph of one or two sentences of what it is, linking its page; a `dg` fence
     where the constructs form a shape; a `<details>` block where a topic has parts a reader opens
     one at a time. Divide: one heading is one construct and never splits, because a longer account is the construct's own page; two constructs a newcomer takes as one idea share a heading; the order is the concept's reading order.
     Reader gets: the whole path in one read. -->
