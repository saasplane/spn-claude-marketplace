<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/artifacts/common/support-template.md",
        "section": null,
        "seen": "5fc7be2c"
      }
    ]
  },
  "template": {
    "pages": [
      "CUSTOM_SUPPORT"
    ],
    "head": "SUPPORT",
    "rail": false,
    "sections": [
      {
        "heading": null,
        "required": true,
        "note": "The opening: a paragraph before the first heading, saying what the site's support covers and who answers.",
        "depth": {
          "lines": 3
        }
      },
      {
        "heading": "When to write",
        "required": false,
        "note": "Which questions reach a person, by who asks them.",
        "depth": {
          "lines": 3
        }
      },
      {
        "heading": "Before you write",
        "required": false,
        "note": "The pages of the product's other sites, its help centre and its guides, that answer the common questions, as links.",
        "depth": {
          "items": 3,
          "block": "list"
        }
      }
    ]
  },
  "page": {
    "id": "template-common-support",
    "title": "Support page",
    "description": "The outline a support page is written to: its sections, in order, and the blocks each holds.",
    "status": "DONE"
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § The pages of a site, as a reader meets them · § The templates — the pages, and the two seat files behind them
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- A SUPPORT PAGE: the page of a custom site that tells a reader what support covers, every way to reach a person, then the pages to try first. The page writes only its words, the sections below, under a SUPPORT head. The viewer draws the rest from data, after the words: the ways to reach us from the product's and the company's contact records, then the pages to try first from the site's picks. So the body never types a channel and never writes a "Ways to reach us" or a "Try first" section, which would draw twice.
     Placeholders: {{PRODUCT}} the product or company the site speaks for · {{POINT}} what support covers, in one sentence. -->
# Support page

## Head

<!-- Keys of the head, `<!-- spn:doc { "type": "SUPPORT", … } -->`. The site's page unit draws the
     trail, the title and the outline beside the body. Never write them as blocks. -->

| Field | Holds |
| --- | --- |
| `title` | Support |
| `description` | {{POINT}} |
| `personaCodes` | who the page is for: the product's end-user roles that ask for help |

## Collect

<!-- Read these before writing. -->

| Read | Gives |
| --- | --- |
| the product's and the company's contact records | who answers what, for the opening and When to write; the page draws the channels itself |
| the product's help and guide sites | the pages for Before you write |

## Body

<!-- The body's sections, in order: the opening, then each a level-2 heading. The ways to reach us and the site's
     picks are drawn after them, never written. -->

### The opening

<!-- No heading. Blocks: a paragraph. Reader gets: what support covers for {{PRODUCT}} and who answers. -->

### When to write

<!-- Heading: `When to write`. Blocks: a paragraph. Reader gets: whether their question is one a person answers. -->

### Before you write

<!-- Heading: `Before you write`. Blocks: a list of links to pages of the help and guide sites. Reader gets: the
     answer to a common question without waiting. The site's own pages to try first are its picks, drawn last. -->
