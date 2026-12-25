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
        "seen": "956d71fc"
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
        "heading": "Overview",
        "required": true,
        "note": "What the site's support covers and who answers, in a short paragraph and the way to reach a person first.",
        "depth": {
          "lines": 3
        }
      },
      {
        "heading": "Ways to reach us",
        "required": true,
        "note": "Every way to reach a person, drawn from the product's and the company's contact records: a channel, its address, and when it answers.",
        "depth": {
          "items": 1,
          "block": "dataset"
        }
      },
      {
        "heading": "Try first",
        "required": false,
        "note": "The pages that answer most questions before anyone is asked, as links.",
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
<!-- A SUPPORT PAGE: the page of a site that tells a reader every way to reach a person, then the pages to try first. Read this outline, collect, then write it as a page of the site with a TOPIC head. The channels are never typed by hand: the contact records hold them and a `::dataset` block draws them.
     Placeholders: {{PRODUCT}} the product or company the site speaks for · {{POINT}} what support covers, in one sentence. -->
# Support page

## Head

<!-- Keys of the head, `<!-- spn:page { "mtype": "SUPPORT", … } -->`. The site's page unit draws the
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
| the product's and the company's contact records | every channel, its address and when it answers |
| the site's help and guide pages | the pages to try first |

## Body

<!-- The body's sections, in order, each a level-2 heading. -->

### Overview

<!-- Heading: `Overview`. Blocks: a paragraph. Reader gets: what support covers for {{PRODUCT}} and who answers. -->

### Ways to reach us

<!-- Heading: `Ways to reach us`. Blocks: a `::dataset` block over the contact record type, as items. Reader gets:
     every way to reach a person, with nothing typed twice. -->

### Try first

<!-- Heading: `Try first`. Blocks: a list of links. Reader gets: the pages that answer most questions, at once. -->
