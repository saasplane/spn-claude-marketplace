<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/artifacts/help/article-template.md",
        "section": null,
        "seen": "332153b3"
      }
    ]
  },
  "template": {
    "pages": [
      "HELP_TOPIC"
    ],
    "head": "TOPIC",
    "rail": true,
    "sections": [
      {
        "heading": null,
        "required": true
      },
      {
        "heading": null,
        "required": true
      },
      {
        "heading": null,
        "required": false
      },
      {
        "free": true,
        "min": 0,
        "note": "Any further sections the body needs, each a level-2 heading with its blocks; the three parts above may stand under such headings instead of in the opening.",
        "divide": {
          "one": "one idea the reader needs, under one heading",
          "split": "when a section holds two ideas or runs past about six blocks",
          "merge": "a section of one sentence joins its neighbour",
          "order": "the order the reader needs the ideas"
        }
      }
    ]
  },
  "page": {
    "id": "template-help-article",
    "title": "Help article",
    "description": "The outline a help article is written to: its sections, in order, and the blocks each holds.",
    "status": "DONE"
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § The sources of a site — content, data and artifacts · § The docs site — drawn from the seats by one map · § The templates — the pages, and the two seat files behind them
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- A HELP ARTICLE: one question a person who uses the product asks, answered in their words. Read this
     outline, collect, then add the `HELP_ARTICLE` record with slug <slug> in the help items dataset, a TOPIC page, and write its body file, in the product's
     platform repository; the viewer draws it from the record.
     Placeholders: {{QUESTION}} the task as the reader names it, such as "Move a candidate to another
     stage" · {{ANSWER}} the one sentence that answers it. -->
# Help article

## Head

<!-- Keys of the head, `<!-- spn:doc { "type": "TOPIC", … } -->`. The site's page unit draws them: the trail of
     categories, the title and the tags. Never write any of them as a block. The category is the folder the
     file sits in, and the slug is the file's name. -->

| Field | Holds |
| --- | --- |
| `title` | {{QUESTION}} |
| `description` | {{ANSWER}}, which search and the category page show |
| `tagIds`, `relatedIds` | the tags it carries, from the `HELP_TAG` records, and the articles it points to |

## Collect

<!-- Read these before writing. A behaviour says what the product does for the people who build it, so it
     is a source and never the article: the article answers a reader's question in the reader's words. -->

| Read | Gives |
| --- | --- |
| the app's screen, running, at a phone and a desktop width | the names on the screen, the steps, the pictures |
| `docs/03-behaviors/` rows for the task | what the product does, and what it refuses |
| `docs/07-help/<category>/<topic>.md`, where it exists | words already agreed |
| personas, plans and contacts | who asks, what their plan allows, where to get help |

## Body

<!-- The body's parts, in order. A short article reads top to bottom with no heading at all: the answer, the steps, then what to try when it fails. A longer one may put any of them, or further sections, under level-2 headings (`## Steps`, `## Before you start`); a heading splits the body into sections, and each section is one idea the reader needs. The three parts stand in the opening, before the first heading, and each `##` heading after it starts one free section. -->

### Answer

<!-- Heading: none. From: the behaviour and the screen. Blocks: a paragraph, the answer in a sentence or
     two. Reader gets: the answer before the steps. -->

### Steps

<!-- Heading: none. From: the screen, as the reader sees it. Blocks: a numbered list, one step an item,
     using the screen's own names; an image (`![caption](assets/images/<slug>.png)`) or a `::video[Title]{src=…}` line
     where a step is easier seen than read. Reader gets: the task done. -->

### When it does not work

<!-- Heading: none. From: what the behaviour refuses. Blocks: a `<details>` block, one item per thing
     that stops the task, each saying why and what to do; a callout (`> [!NOTE] Title`) where a plan or a role decides it.
     Reader gets: unstuck without writing to support. -->

### Further sections

<!-- Heading: free, level 2. From: what the task needs beyond the three parts above, such as what to have ready or what happens next. Blocks: any content block. Divide: one section is one idea the reader needs; split a section of two ideas or of more than about six blocks; join a one-sentence section to its neighbour; run them in the order the reader needs them. Leave out when the three parts say it all. -->
