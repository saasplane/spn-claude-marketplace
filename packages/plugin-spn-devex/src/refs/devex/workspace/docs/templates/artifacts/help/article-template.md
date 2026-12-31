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
        "seen": "7cba7874"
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
    ],
    "exemplars": [
      "artifacts/help/article-sample.md"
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

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § The sources of a site — content, data and artifacts · § Docs site map · § Page templates
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- A HELP ARTICLE: one question a person who uses the product asks, answered in their words. It lives
     in the product's platform repository, and the viewer draws it from its record.
     Read one finished page first: article-sample.md, beside this file. Its words are never copied. Any block of the blocks reference may be used, picked by its purpose.
     Placeholders: {{QUESTION}} the task as the reader names it, such as "Move a candidate to another
     stage" · {{ANSWER}} the one sentence that answers it. -->
<!-- BEFORE YOU WRITE. Nothing in this comment is written into the page.
     THE RECORD holds the fields, and the site draws them: a `HELP_ARTICLE` record of the help items dataset, set by `spnutils data record add <dataset> help-article` and `data record update`. This file is its body, and holds no head.
     - title: {{QUESTION}}, as the reader would say it.
     - description: {{ANSWER}}, in one sentence; search and the category page show it.
     - categoryId, tagIds, relatedIds: ids of records of the same dataset.
     READ FIRST:
     - the app's screen, running, at a phone and a desktop width: the names on the screen, the steps, the pictures.
     - the `docs/03-behaviors/` rows for the task: what the product does, and what it refuses. A behaviour is a source and never the article: it speaks to the people who build.
     - the articles beside this one, in the same category: words already agreed.
     - personas, plans and contacts: who asks, what their plan allows, where to get help. -->
<!-- The body's parts, in order. A short article reads top to bottom with no heading at all: the answer, the steps, then what to try when it fails. A longer one may put any of them, or further sections, under level-2 headings (`## Steps`, `## Before you start`); a heading splits the body into sections, and each section is one idea the reader needs. The three parts stand in the opening, before the first heading, and each `##` heading after it starts one free section. -->

<!-- ANSWER, with no heading. From: the behaviour and the screen. Blocks: a paragraph, the answer in a sentence or
     two. Reader gets: the answer before the steps. -->

<!-- STEPS, with no heading. From: the screen, as the reader sees it. Blocks: a numbered list, one step an item,
     using the screen's own names; an image (`![caption](assets/images/<slug>.png)`) or a `::video[Title]{src=…}` line
     where a step is easier seen than read. Reader gets: the task done. -->

<!-- WHEN IT FAILS, with no heading. From: what the behaviour refuses. Blocks: an accordion, one item per thing
     that stops the task, each saying why and what to do: `<details>`, then `<summary>{the question}</summary>`, the answer and `</details>`,
     each on a line of its own; a callout (`> [!NOTE] Title`) where a plan or a role decides it.
     Reader gets: unstuck without writing to support. -->

<!-- FURTHER SECTIONS. Heading: free, level 2. From: what the task needs beyond the three parts above, such as what to have ready or what happens next. Blocks: any content block. Divide: one section is one idea the reader needs; split a section of two ideas or of more than about six blocks; join a one-sentence section to its neighbour; run them in the order the reader needs them. Leave out when the three parts say it all. -->
