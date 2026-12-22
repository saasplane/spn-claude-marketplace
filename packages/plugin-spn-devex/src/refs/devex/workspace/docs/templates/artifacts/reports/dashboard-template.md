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
    }
  ],
  "variants": {
    "by": "dashboardType",
    "sets": {
      "ORG": [
        {
          "heading": "Goals",
          "required": true,
          "note": "Each ACTIVE goal as a level-3 heading, with one line of facts (owner, state badge, deadline) and then the tiles of the KPIs it uses, each with its target. A KPI sits under the one goal that uses it.",
          "depth": "a heading, a line and tiles for each goal",
          "blocks": [
            "FACTS",
            "ANALYTICS",
            "PARAGRAPH"
          ]
        },
        {
          "heading": "Needs attention",
          "required": false,
          "note": "Drawn only when a record is flagged, and only for the closed list: a failed setup or security check, a stale run, a product pinning an older release of a shared repository (drawn only where one exists), an ACTIVE goal past its deadline. Each flag is the record's own card with a WARNING badge; the same badge shows on that record's card on every page that lists it.",
          "depth": "a card each; nothing drawn when none",
          "blocks": [
            "ITEMS",
            "PARAGRAPH"
          ]
        },
        {
          "heading": "Products",
          "required": true,
          "note": "The card of each product, the same card wherever a product is listed.",
          "depth": "a card each",
          "blocks": [
            "ITEMS",
            "PARAGRAPH"
          ]
        },
        {
          "heading": "Functions",
          "required": true,
          "note": "The card of each function, the same card wherever a function is listed.",
          "depth": "a card each",
          "blocks": [
            "ITEMS",
            "PARAGRAPH"
          ]
        }
      ],
      "PRODUCT": [
        {
          "heading": "Goals",
          "required": true,
          "note": "The product's goals, each as a level-3 heading with one line of facts (owner, team, state badge, deadline) and then the tiles of the KPIs it uses, each with its target.",
          "depth": "a heading, a line and tiles for each goal",
          "blocks": [
            "FACTS",
            "ANALYTICS",
            "PARAGRAPH"
          ]
        },
        {
          "heading": "Proof",
          "required": true,
          "note": "The five reports as one row of tiles summed over the product's repositories, each opening its report; where the product has more than one repository, a table with a row for each repository, linked to its dashboard, and a column for each report.",
          "depth": "one tile each, then a row for each repository",
          "blocks": [
            "ANALYTICS",
            "TABLE",
            "PARAGRAPH"
          ]
        },
        {
          "heading": "Needs attention",
          "required": false,
          "note": "As for the organization: drawn only when a record is flagged, from the same closed list.",
          "depth": "a card each; nothing drawn when none",
          "blocks": [
            "ITEMS",
            "PARAGRAPH"
          ]
        },
        {
          "heading": "Teams",
          "required": true,
          "note": "The card of each team that owns a repository of the product.",
          "depth": "a card each",
          "blocks": [
            "ITEMS",
            "PARAGRAPH"
          ]
        },
        {
          "heading": "Repositories",
          "required": true,
          "note": "The card of each repository of the product.",
          "depth": "a card each",
          "blocks": [
            "ITEMS",
            "PARAGRAPH"
          ]
        }
      ],
      "FUNCTION": [
        {
          "heading": "Led by",
          "required": true,
          "note": "One line naming the lead seated, or saying there is no lead yet.",
          "depth": "one line",
          "blocks": [
            "PARAGRAPH"
          ]
        },
        {
          "heading": "Goals",
          "required": true,
          "note": "The goals whose owner is this function, each as a level-3 heading with one line of facts (owner, state badge, deadline) and then the tiles of the KPIs it uses.",
          "depth": "a heading, a line and tiles for each goal",
          "blocks": [
            "FACTS",
            "ANALYTICS",
            "PARAGRAPH"
          ]
        },
        {
          "heading": "KPIs",
          "required": true,
          "note": "Tiles for the KPIs of its groups, with targets.",
          "depth": "one tile each",
          "blocks": [
            "ANALYTICS",
            "PARAGRAPH"
          ]
        },
        {
          "heading": "By product",
          "required": false,
          "note": "A row for each product, one value each; not drawn where there is one product.",
          "depth": "a row each",
          "blocks": [
            "TABLE",
            "PARAGRAPH"
          ]
        },
        {
          "free": true,
          "min": 0,
          "note": "The function's own sections, such as security until a lead is seated."
        },
        {
          "heading": "Standards",
          "required": true,
          "note": "One row of five tiles summed over the function's repositories, each opening its report; where there is more than one repository, a table with a row for each repository, linked to its dashboard, and a column for each report.",
          "depth": "one tile each, then a row for each repository",
          "blocks": [
            "ANALYTICS",
            "TABLE",
            "PARAGRAPH"
          ]
        }
      ],
      "TEAM": [
        {
          "heading": "Outcome",
          "required": true,
          "note": "The goals the team carries, with their state.",
          "depth": "one line each",
          "blocks": [
            "LIST",
            "PARAGRAPH"
          ]
        },
        {
          "heading": "Proof",
          "required": true,
          "note": "The measures behind the goals.",
          "depth": "one tile each",
          "blocks": [
            "ANALYTICS",
            "PARAGRAPH"
          ]
        },
        {
          "heading": "Standards",
          "required": true,
          "note": "One row of five tiles summed over the team's repositories, each opening its report; where there is more than one repository, a table with a row for each repository, linked to its dashboard, and a column for each report.",
          "depth": "one tile each, then a row for each repository",
          "blocks": [
            "ANALYTICS",
            "TABLE",
            "PARAGRAPH"
          ]
        },
        {
          "heading": "Coverage by part",
          "required": false,
          "note": "The parts the team owns; not drawn where it owns whole repositories.",
          "depth": "a row each",
          "blocks": [
            "TABLE",
            "PARAGRAPH"
          ]
        },
        {
          "heading": "Repositories",
          "required": true,
          "note": "The card of each repository the team owns or owns a part of, each opening its dashboard.",
          "depth": "a card each",
          "blocks": [
            "ITEMS",
            "PARAGRAPH"
          ]
        },
        {
          "heading": "Products it serves",
          "required": false,
          "note": "Worked out from what the repositories serve, never typed; one product is not drawn as a split.",
          "depth": "one line each",
          "blocks": [
            "LIST",
            "PARAGRAPH"
          ]
        },
        {
          "heading": "People",
          "required": true,
          "note": "The lead and the members by name and seat, with no figure beside a name.",
          "depth": "one line each",
          "blocks": [
            "LIST",
            "PARAGRAPH"
          ]
        }
      ],
      "REPO": [
        {
          "heading": "Standards",
          "required": true,
          "note": "One row of five tiles, Coverage, Tests, Audit, Code and Docs, each opening its report.",
          "depth": "one tile each",
          "blocks": [
            "ANALYTICS",
            "PARAGRAPH"
          ]
        },
        {
          "heading": "Owners",
          "required": false,
          "note": "The parts, each with its team; drawn only where the repository is split between teams.",
          "depth": "a row each",
          "blocks": [
            "TABLE",
            "PARAGRAPH"
          ]
        }
      ],
      "": [
        {
          "heading": "Products",
          "required": true,
          "note": "A level-3 heading for each product, with one table of the measures its teams own: Measure, Team, Unit, Better and Goal. Every tile links to its row here.",
          "depth": "a row each",
          "blocks": [
            "TABLE",
            "PARAGRAPH"
          ]
        },
        {
          "heading": "Functions",
          "required": true,
          "note": "A level-3 heading for each function that owns measures, with one table: Measure, Unit, Better and Goal.",
          "depth": "a row each",
          "blocks": [
            "TABLE",
            "PARAGRAPH"
          ]
        }
      ]
    }
  }
} -->
<!-- A DASHBOARD PAGE: one node of the organization or of its work at one glance. Its head names the node's type,
     `dashboardType` (ORG, FUNCTION, TEAM, PRODUCT or REPO), and the node's code, `node`, and the sections below are the
     ones that type holds, never another's. Read this outline, collect, then write the page in the WORKSPACE repository
     under docs/05-reports/ as a DASHBOARD page (the sections of each type are the `variants` of the header above) of the workspace's reports site; the Measures page is a dashboard with
     no type. Words and blocks only: never a number, a unit or a band. A block names a source and a query; the build
     fills the number from the run lines that feed dashboards, and shows "Not measured yet" where there is none. The
     page has no rail: tiles, charts and tables are read as one screen. A dashboard is one node and its children are
     its splits: a split with one value is not drawn, and a single child folds into its parent. No section is split by
     person. Every dashboard shows the stamp of the run it reads in its head, as `measured` and `isStale`, and shows it in one line of facts under the head.
     Placeholders: {{NODE}} the node's name · {{SOURCE}} a source code · {{QUERY}} what the source is asked. -->
# Dashboard page

## Head

<!-- Keys of the head, `<!-- spn:page { "mtype": "DASHBOARD", … } -->`. The site's page unit draws them: the trail, the
     title and the For line. Never write any of them as a block. `measured` and `isStale` are set by the build from
     the run line and never typed. -->

| Field | Holds |
| --- | --- |
| `title` | {{NODE}}, plainly, such as `Platform: where the goals stand` |
| `description` | one sentence saying what the page reads and for whom, with no number in it |
| `name` | the page's kind, such as `Leadership dashboard` |
| `dashboardType` | `ORG`, `FUNCTION`, `TEAM`, `PRODUCT` or `REPO`; left out on the Measures page |
| `node` | the node's code: the organization, a function, a team, a product or a repository |
| `measured` | the stamp of the run the page reads, or none where nothing has run |
| `isStale` | whether that run is stale |

### The line of facts

<!-- The first block of the body, under the head: one line of facts, never a table. A repository dashboard adds the facts
     that only it has. There is no Node fact: the node's code is a key of the head and is not shown. -->

| Fact | Shown as | Holds |
| --- | --- | --- |
| Dashboard type | a PRIMARY badge | `Organization`, `Product`, `Team`, `Function` or `Repository` |
| Measured | a date, with a tooltip | the day of the newest run across the repositories the page reads; the tooltip names the repository and branch that run was taken on, or the page says "Not measured yet" |
| Reading | a WARNING badge reading `Stale` | drawn only when that run is stale |
| Product | a link | a repository dashboard only: the product that owns the repository |
| Team or Teams | text | a repository dashboard only: the team that owns it, or each team that owns a part of it |
| Release | text | a repository dashboard only: the release its product installs |

## Collect

<!-- Read these before writing. -->

| Read | Gives |
| --- | --- |
| `data/<org>-workspace/records/` | the organization's tree: the functions, each team's `under`, the people seated, the goals and the standards bars |
| `data/<org>-workspace/records/products/` | each product's repositories, the team of each and the parts of a shared repository |
| `data/<org>-workspace/records/catalogue.json` | the measures, their versions, and which function answers for each |
| `content/reports/data/` | which sources have run lines, and the stamps of those runs |

## Body

<!-- The body's blocks, in order. A section of figures is analytics blocks, because a dashboard holds numbers the build fills and never words; the opening and a section of words are free. A source is a DevEx family (`DVX.COVERAGE`, `DVX.TESTS`, `DVX.AUDIT`, `DVX.CODE`,
     `DVX.DOCS`) or a product module's own code, such as `HIR.APPLICATIONS`; never `SPN.*` or `GOAL.*`. A stat's
     target is copied by the build from the goal's target, and is written once, there. A standards bar is the
     organization's, and a product's own bar may only be higher; where no bar is set the page says "No bar set", as a state and
     never a failure. Each section below gives its depth: a headline is one figure and a link, a table is a row for
     each child. No section heading carries a number, and each is one to three words: Goals, KPIs, Proof, Standards,
     Teams, Repositories, Owners, Needs attention, Products, Functions. A page links only to the records it is about or
     made of, and a record of one kind is drawn as the same card wherever it appears. -->

### Opening

<!-- Heading: none. Blocks: a paragraph, what the dashboard covers and for whom, in one sentence. Leave it out when the
     title says it. Reader gets: what they are looking at. -->

### ORG

<!-- The organization. Heading level 2 for each, in this order. Reader gets: where the organization stands and which product, function or goal to open.
     1. Goals: each ACTIVE goal is a level-3 heading with one line of facts (owner, state badge, deadline), then the tiles of the KPIs it uses, each with its target. A KPI sits under the one goal that uses it.
     2. Needs attention: drawn only when a record is flagged, and only from the closed list: a failed setup or security check, a stale run, a product
        pinning a release of a shared repository older than the current one, an ACTIVE goal past its deadline. The pin flag is drawn only where
        a shared repository exists. Each flag is the record's own card, carrying a WARNING badge, and the same badge shows on that record's card on every page that lists it. A page with no flag leaves the section out.
     3. Products: the card of each product, with a link.
     4. Functions: the card of each function, with a link. -->

### PRODUCT

<!-- A product. Reader gets: whether the product's goals are on track and what proves it. The page links to the product's teams and repositories, never to every function.
     1. Goals: the product's goals, each as for the organization, with its team in the line of facts.
     2. Proof: the five reports as one row of tiles summed over the product's repositories, each opening its report. Where the product has more than one repository, add a table with a row for each repository, linked to its dashboard, and a column for each report (Coverage, Tests, Audit, Code, Docs) showing a percent.
     3. Needs attention: the closed list, as for the organization.
     4. Teams: the card of each team that owns a repository of the product.
     5. Repositories: the card of each repository of the product.
     On a first day the page shows the product, its one team and repository, the stamp "Not measured yet" and the next
     step. -->

### FUNCTION

<!-- A function; a page exists only for a function whose groups hold measures. Reader gets: whether the function does what it answers for.
     1. Led by, or No lead yet: one line naming the lead seated, or saying none is.
     2. Goals: the goals whose owner is this function, each as for the organization.
     3. KPIs: tiles for the KPIs of its groups, with targets.
     4. By product: a table, a row for each product, one value each; not drawn where there is one product.
     5. Its own sections: any further section this function's reader needs, such as a security section until a lead is seated.
     6. Standards: one row of five tiles summed over the function's repositories, each opening its report. Where there is more than one repository, add a table with a row for each repository, linked to its dashboard, and a column for each report showing a percent. -->

### TEAM

<!-- A team. Reader gets: how the team's repositories stand and who is on it.
     1. Outcome: the goals the team carries, one line each, with their state.
     2. Proof: the measures behind them, as ANALYTICS tiles.
     3. Standards: one row of five tiles summed over the team's repositories, each opening its report. Where there is more than one repository, add a table with a row for each repository, linked to its dashboard, and a column for each report showing a percent.
     4. Coverage by part: a table of the parts the team owns, one row each; not drawn where the team owns whole repositories.
     5. Repositories: the card of each repository the team owns or owns a part of.
     6. Products it serves: a list, worked out from what the repositories serve and never typed; one product is not drawn as a split.
     7. People: the lead and the members, by name and seat, with no figure beside a name. -->

### REPO

<!-- A repository. Reader gets: who builds it, who relies on it and where it stands on each question. The product, the teams and the installed release are in the line of facts under the head, not in a section.
     1. Standards: one row of five tiles, Coverage, Tests, Audit, Code and Docs, in that order, each opening its report.
     2. Owners: a table of the parts, each with its team; drawn only where the repository is split between teams. -->

### Measures

<!-- The Measures page has no dashboardType. Reader gets: what each number on every other page means.
     Two sections, in this order, each opening with a level-3 heading for each owner and one table below it.
     1. Products: a table for each product, of the measures its teams own, with the columns Measure, Team, Unit, Better and Goal. A measure owned by a team sits under that team's product.
     2. Functions: a table for each function that owns measures, with the columns Measure, Unit, Better and Goal.
     A row's Measure cell holds the measure's name with its one-line meaning beneath it. Better says which direction is better. Goal links to the goal on the organization's dashboard, or reads "—" where no goal uses the measure. Rows are ordered by goal, and measures with no goal come last. There is no code column and no source column. Every tile on every page links to its row here. A measure's older versions still resolve. -->

### Further sections

<!-- Heading: free, level 2, only where a type's reader needs a question the sections above leave out. Blocks: a table or tiles. Divide: one section answers one question the reader asks of the node; split a section that mixes two functions or products; join a section of one tile to the section that measures it; put the type's own sections first, then the extras, widest question first.
     Reader gets: the extra question this dashboard exists for. -->
