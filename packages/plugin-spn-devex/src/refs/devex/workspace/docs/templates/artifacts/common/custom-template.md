<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/artifacts/common/custom-template.md",
        "section": null,
        "seen": "4cd61261"
      }
    ]
  },
  "template": {
    "pages": [
      "DOCS_CUSTOM",
      "GUIDE_CUSTOM",
      "HELP_CUSTOM",
      "CHANGELOG_CUSTOM",
      "BLOG_CUSTOM",
      "SURFACE_CUSTOM",
      "INSIGHTS_CUSTOM",
      "WORKSTREAMS_CUSTOM",
      "CUSTOM_CUSTOM"
    ],
    "head": "CUSTOM",
    "rail": true,
    "sections": [
      {
        "free": true,
        "min": 1,
        "note": "The whole body is the writer's outline, from content blocks alone: no raw HTML, no style block, no layout tag.",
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
    "id": "template-common-custom",
    "title": "Custom page",
    "description": "The outline a custom page is written to: its sections, in order, and the blocks each holds.",
    "status": "DONE"
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § The sources of a site — content, data and artifacts · § The templates — the pages, and the two seat files behind them
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- A CUSTOM PAGE: a page for which none of the site's own kinds fits, on a site of any type. Read this outline, collect,
     then write it as a page of the site with a CUSTOM head. It is content blocks alone, and a page with raw HTML or a
     style block is refused. An arc's sample page of page type CUSTOM (a SAMPLE head naming siteType and pageType CUSTOM) is checked against this template too.
     Placeholders: {{SUBJECT}} what the page is about · {{POINT}} what it tells the reader, in one sentence. -->
# Custom page

## Head

<!-- Keys of the head, `<!-- spn:page { "mtype": "CUSTOM", … } -->`. The site's page unit draws the
     trail, the title and the outline beside the body. Never write them as blocks. -->

| Field | Holds |
| --- | --- |
| `title` | {{SUBJECT}} |
| `description` | {{POINT}} |

## Collect

<!-- Read these before writing. First check the site has no kind that fits: a custom page is the last choice. -->

| Read | Gives |
| --- | --- |
| the site's page kinds, in the table of kinds and templates | whether a kind already fits |
| the blocks chapter | which block each piece of content takes |

## Body

<!-- The body is all free: any sections the writer needs, each a level-2 heading with blocks from the vocabulary.
     Divide: one section is one idea the reader needs; split a section of two ideas or of more than about six blocks;
     join a one-sentence section to its neighbour; run them in the order the reader needs them. Reader gets: the page
     the writer meant, drawn in the site's own look. -->

### Each section

<!-- Heading: free, level 2. Blocks: any content block. Reader gets: one idea. -->
