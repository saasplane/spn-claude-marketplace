<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/artifacts/blog/post-template.md",
        "section": null,
        "seen": "7b69616e"
      }
    ]
  },
  "template": {
    "pages": [
      "BLOG_POST"
    ],
    "head": "POST",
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
        "required": true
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
    "id": "template-blog-post",
    "title": "Blog post",
    "description": "The outline a blog post is written to: its sections, in order, and the blocks each holds.",
    "status": "DONE"
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § The sources of a site — content, data and artifacts · § The docs site — drawn from the seats by one map · § The templates — the pages, and the two seat files behind them
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- A BLOG POST: what the organization shipped or learned, and why, for anyone. Read this outline, collect,
     then add the `BLOG_POST` record with slug <slug> in the blog items dataset, a POST page, and write its body file, in the repository that owns the blog;
     the viewer draws it from the record; nothing is built.
     Placeholders: {{TITLE}} what the post is about, in the reader's words · {{SUBTITLE}} its point in one
     sentence. -->
# Blog post

## Head

<!-- Keys of the head, `<!-- spn:doc { "type": "POST", … } -->`. The site's page unit draws them: the category (the
     folder the file sits in), the title, the subtitle, the author and the date, and the tags; the feed lists
     the description. Never write any of them as a block. -->

| Field | Holds |
| --- | --- |
| `title` | {{TITLE}} |
| `subtitle` | {{SUBTITLE}} |
| `description` | why a reader should care, in one sentence, which the feed shows |
| `authorIds` | the author, the id of a `BLOG_AUTHOR` record |
| `tagIds` | the tags, ids of `BLOG_TAG` records |
| `published` | the day it goes out, as YYYY-MM-DD |

## Collect

<!-- Read these before writing. A post starts from what changed for the reader, then why; it never
     narrates the work. -->

| Read | Gives |
| --- | --- |
| the release notes in `docs/06-releases/` it draws on | what shipped, and when |
| the workstream's approach page, its Why and its decisions | why it was done that way |
| the brief the developer gave, word for word | the point the post makes |

## Body

<!-- The body's parts, in order. A short post reads as one piece with no heading at all: the problem, what changed, then where to start. A longer one may put any of them, or further sections, under level-2 headings; a heading splits the body into sections, and each section is one idea the reader needs. The three parts stand in the opening, before the first heading, and each `##` heading after it starts one free section. -->

### The problem

<!-- Heading: none. From: the approach's Why. Blocks: the cover is the page's own file in
     `assets/covers/<slug>.*`, never a block; then a paragraph, what was wrong for the people it serves; a
     quote (`> text`) where a person said it best. Reader gets: why they should
     care. -->

### What we changed

<!-- Heading: none. From: the release and the decisions. Blocks: a paragraph; an image, or a `:::gallery{type=grid}`,
     `::video[Title]{src=…}` or `::audio[Title]{src=…}` line where seeing or hearing it says more. Reader gets: what is different now. -->

### Try it

<!-- Heading: none. From: the release note. Blocks: a callout titled "Try it" (`> [!TIP] Try it`), the one thing to do next.
     Reader gets: where to start. -->

### Further sections

<!-- Heading: free, level 2. From: the approach's decisions and the release. Blocks: any content block. Divide: one section is one idea the reader needs; split a section of two ideas or of more than about six blocks; join a one-sentence section to its neighbour; run them in the order the reader needs them. Leave out when the three parts say it all. -->
