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
        "seen": "66ea9ab5"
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

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § The sources of a site — content, data and artifacts · § Docs site map · § Page templates
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- A BLOG POST: what the organization shipped or learned, and why, for anyone. It lives in the repository that owns
     the blog, and the viewer draws it from its record.
     Placeholders: {{TITLE}} what the post is about, in the reader's words · {{SUBTITLE}} its point in one
     sentence. -->
<!-- BEFORE YOU WRITE. Nothing in this comment is written into the page.
     THE RECORD holds the fields, and the site draws them: a `BLOG_POST` record of the blog items dataset, set by `spnutils data record add <dataset> blog-post` and `data record update`. This file is its body, and holds no head.
     - title: {{TITLE}}.
     - summary: {{SUBTITLE}}.
     - description: why a reader should care, in one sentence; the feed shows it.
     - categoryId, authorIds, tagIds: ids of records of the same dataset.
     - published: the day it goes out, as YYYY-MM-DD.
     READ FIRST. A post starts from what changed for the reader, then why; it never narrates the work:
     - the changelog's release records it draws on: what shipped, and when.
     - the workstream's Overview, its Why and its decisions: why it was done that way.
     - the brief the developer gave, word for word: the point the post makes. -->
<!-- The body's parts, in order. A short post reads as one piece with no heading at all: the problem, what changed, then where to start. A longer one may put any of them, or further sections, under level-2 headings; a heading splits the body into sections, and each section is one idea the reader needs. The three parts stand in the opening, before the first heading, and each `##` heading after it starts one free section. -->

<!-- THE PROBLEM, with no heading. From: the workstream's Why. Blocks: the cover is the record's `image`,
     never a block; a paragraph, what was wrong for the people it serves; a
     quote (`> text`) where a person said it best. Reader gets: why they should
     care. -->

<!-- WHAT WE CHANGED, with no heading. From: the release and the decisions. Blocks: a paragraph; an image, or a `:::gallery{type=grid}`,
     `::video[Title]{src=…}` or `::audio[Title]{src=…}` line where seeing or hearing it says more. Reader gets: what is different now. -->

<!-- TRY IT, with no heading. From: the release note. Blocks: a callout titled "Try it" (`> [!TIP] Try it`), the one thing to do next.
     Reader gets: where to start. -->

<!-- FURTHER SECTIONS. Heading: free, level 2. From: the workstream's decisions and the release. Blocks: any content block. Divide: one section is one idea the reader needs; split a section of two ideas or of more than about six blocks; join a one-sentence section to its neighbour; run them in the order the reader needs them. Leave out when the three parts say it all. -->
