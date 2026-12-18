<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § Reports and templates · § The templates — the pages, and the two seat files behind them
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- spn:template {
  "kinds": [
    "REPORTS_DASHBOARD"
  ],
  "head": "DASHBOARD",
  "rail": false,
  "sections": [
    {
      "heading": null,
      "required": false
    },
    {
      "heading": "Coverage",
      "required": true,
      "blocks": [
        "ANALYTICS",
        "PARAGRAPH"
      ]
    },
    {
      "heading": "Tests",
      "required": true,
      "blocks": [
        "ANALYTICS",
        "PARAGRAPH"
      ]
    },
    {
      "heading": "Audit",
      "required": true,
      "blocks": [
        "ANALYTICS",
        "PARAGRAPH"
      ]
    },
    {
      "heading": "Code",
      "required": true,
      "blocks": [
        "ANALYTICS",
        "PARAGRAPH"
      ]
    },
    {
      "heading": "Docs",
      "required": true,
      "blocks": [
        "ANALYTICS",
        "PARAGRAPH"
      ]
    },
    {
      "free": true,
      "min": 0,
      "note": "Any further section the reader of this dashboard needs, such as the product's bets or its function leads.",
      "divide": {
        "one": "one question the reader asks of the product, answered by a table or a few tiles",
        "split": "when a section mixes two functions or two products",
        "merge": "a section with one tile joins the report type's section that measures it",
        "order": "the five report types first, then the extras, the widest question first"
      }
    }
  ]
} -->
<!-- A DASHBOARD PAGE: a product, a function lead or a team at one glance, the five report types side by side.
     Read this outline, collect, then write the page in the WORKSPACE repository as docs/05-reports/01-products/<product>/overview.md,
     01-products/<product>/<function>.md or 02-teams/<team>.md (a team page only for a team data/company/ declares), a
     DASHBOARD page of the workspace's reports site. Words and blocks only: never a number, a unit or a band. A block
     names a source and a query; the build fills the number from the run lines, and shows "not measured yet" where
     there is none. The page has no rail: tiles, charts and tables are read as one screen.
     Placeholders: {{PRODUCT}} the product's name · {{FUNCTION}} a function lead's area · {{SOURCE}} a source code ·
     {{QUERY}} what the source is asked. -->
# Dashboard page

## Head

<!-- Keys of the head, `<!-- spn:page { "mtype": "DASHBOARD", … } -->`. The site's page unit draws them: the trail, the
     title and the For line. Never write any of them as a block. -->

| Field | Holds |
| --- | --- |
| `title` | {{PRODUCT}} or {{FUNCTION}}, plainly, such as `Platform: where the bets stand` |
| `description` | one sentence saying what the page reads and for whom, with no number in it |
| `name` | the page's kind, such as `Leadership dashboard` |

## Collect

<!-- Read these before writing. -->

| Read | Gives |
| --- | --- |
| `data/company/catalogue.data.json` | the measures, and which function answers for each |
| the product's Goals page | the bets, for an extra section |
| `content/reports/data/` | which sources have run lines |

## Body

<!-- The body's blocks, in order. Each report-type section is analytics blocks because a dashboard holds numbers the build fills and never words; the opening and further sections are free. A source is a DevEx family (`DVX.COVERAGE`, `DVX.TESTS`, `DVX.AUDIT`, `DVX.CODE`,
     `DVX.DOCS`) or a product module's own code, such as `HIR.APPLICATIONS`; never `SPN.*` or `GOAL.*`. A stat's
     target is copied by the build from the bet's target on the Goals page, and is written once, there. -->

### Opening

<!-- Heading: none. Blocks: a paragraph, what the dashboard covers and for whom, in one sentence. Leave it out when the
     title says it. Reader gets: what they are looking at. -->

### One section for each report type

<!-- Heading: "Coverage", "Tests", "Audit", "Code" and "Docs", level 2, in that order. From: the type's source, {{SOURCE}}.
     Blocks: ANALYTICS blocks (source {{SOURCE}}, query {{QUERY}}), one for each fact the reader came for; a paragraph
     under them where a tile needs a word of context. Reader gets: where the product stands on each of the five
     questions, side by side. -->

### Further sections

<!-- Heading: free, level 2. Blocks: a table or tiles. Divide: one section answers one question the reader asks of the
     product; split a section that mixes two functions or products; join a section of one tile to the report type
     that measures it; put the five report types first, then the extras, widest question first.
     Reader gets: the extra question this dashboard exists for. -->
