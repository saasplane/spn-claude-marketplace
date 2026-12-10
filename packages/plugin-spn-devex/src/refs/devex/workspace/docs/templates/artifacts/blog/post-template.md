<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § The docs site — drawn from the seats by one map · § The templates — the pages, and the two seat files behind them
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- A BLOG POST: what the organization shipped or learned, and why, for anyone. Read this outline, collect,
     then write the post docs/08-posts/<category>/<date>-<post>.md and its page
     artifacts/public/blog/pages/<category>/<slug>.page.json, a POST page, in the organization's workspace
     repository. The finished example is the plugin's sample,
     artifacts/samples/blog/pages/engineering/why-scorecards-have-weights.page.json.
     Placeholders: {{TITLE}} what the post is about, in the reader's words · {{SUBTITLE}} its point in one
     sentence. -->
# Blog post

## Head

<!-- Fields of the page file. The site's page unit draws them: the category, the title, the subtitle, the
     author and the date, and the tags; the feed lists the description. Never write any of them as a block. -->

| Field | Holds |
| --- | --- |
| `title` | {{TITLE}} |
| `subtitle` | {{SUBTITLE}} |
| `description` | why a reader should care, in one sentence, which the feed shows |
| `authorCodes` | the author, a code in `data/authors.data.json` |
| `categoryCode`, `tagCodes` | where it is filed, from `data/categories.data.json` and `data/tags.data.json` |
| `publishedAt` | the day it goes out |

## Collect

<!-- Read these before writing. A post starts from what changed for the reader, then why; it never
     narrates the work. -->

| Read | Gives |
| --- | --- |
| the release notes in `docs/06-releases/` it draws on | what shipped, and when |
| the workstream's approach page, its Why and its decisions | why it was done that way |
| the brief the developer gave, word for word | the point the post makes |

## Body

<!-- The body's blocks, in order. A post has no heading blocks: it reads as one piece. -->

### The problem

<!-- Heading: none. From: the approach's Why. Blocks: an IMAGE as the cover, then PARAGRAPH, what was
     wrong for the people it serves; a QUOTE where a person said it best. Reader gets: why they should
     care. -->

### What we changed

<!-- Heading: none. From: the release and the decisions. Blocks: PARAGRAPH; an IMAGE, a GALLERY, a VIDEO
     or AUDIO where seeing or hearing it says more. Reader gets: what is different now. -->

### Try it

<!-- Heading: none. From: the release note. Blocks: a CALLOUT titled "Try it", the one thing to do next.
     Reader gets: where to start. -->
