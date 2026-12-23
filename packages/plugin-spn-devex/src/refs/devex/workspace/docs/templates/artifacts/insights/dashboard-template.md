<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § Reports and templates · § The templates — the pages, and the two seat files behind them
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- spn:template {
  "kinds": [
    "INSIGHTS_DASHBOARD"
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
          "note": "Every ORGANIZATION goal, grouped by holder. A goal is a container: its item header holds the code as the eyebrow, the title, the facts and the description, and its body holds its KPI cards and then its work strip.",
          "depth": "a goal block for each goal",
          "blocks": [
            "FACTS",
            "ANALYTICS",
            "PARAGRAPH"
          ]
        },
        {
          "heading": "Work",
          "required": true,
          "note": "Five stat tiles, then By product, By function and By stage cards, two to a row, No goal last.",
          "depth": "five stat tiles, then breakdown cards two to a row",
          "blocks": [
            "ANALYTICS",
            "TABLE"
          ]
        },
        {
          "heading": "Needs attention",
          "required": false,
          "note": "Drawn only when a record is flagged, from the closed list; nothing drawn when none.",
          "depth": "a card each; nothing drawn when none",
          "blocks": [
            "ANALYTICS",
            "TABLE"
          ]
        }
      ],
      "PRODUCT": [
        {
          "heading": "Goals",
          "required": true,
          "note": "The goals the product holds, Organization then Internal, each a goal block.",
          "depth": "a goal block for each goal",
          "blocks": [
            "FACTS",
            "ANALYTICS",
            "PARAGRAPH"
          ]
        },
        {
          "heading": "Work",
          "required": true,
          "note": "Five stat tiles, then By function and By stage cards.",
          "depth": "five stat tiles, then breakdown cards two to a row",
          "blocks": [
            "ANALYTICS",
            "TABLE"
          ]
        },
        {
          "heading": "Proof",
          "required": true,
          "note": "The four repository reports as one row of tiles summed over the product's repositories, each opening its report, with a Measured date for each repository.",
          "depth": "one row of four tiles",
          "blocks": [
            "ANALYTICS",
            "TABLE"
          ]
        }
      ],
      "FUNCTION": [
        {
          "heading": "Goals",
          "required": true,
          "note": "The goals the function holds, then those it owns that a product holds, under Owned here.",
          "depth": "a goal block for each goal",
          "blocks": [
            "FACTS",
            "ANALYTICS",
            "PARAGRAPH"
          ]
        },
        {
          "heading": "Work",
          "required": true,
          "note": "Five stat tiles, then By product and By stage cards.",
          "depth": "five stat tiles, then breakdown cards two to a row",
          "blocks": [
            "ANALYTICS",
            "TABLE"
          ]
        },
        {
          "free": true,
          "min": 0,
          "note": "The function's own evidence sections, such as Standards, On call, Estate, Setup checks or Catalogue."
        }
      ],
      "TEAM": [
        {
          "heading": "Goals",
          "required": true,
          "note": "The goals the team carries, grouped by holder.",
          "depth": "a goal block for each goal",
          "blocks": [
            "FACTS",
            "ANALYTICS",
            "PARAGRAPH"
          ]
        },
        {
          "heading": "Work",
          "required": true,
          "note": "Five stat tiles, then By member and By stage cards.",
          "depth": "five stat tiles, then breakdown cards two to a row",
          "blocks": [
            "ANALYTICS",
            "TABLE"
          ]
        },
        {
          "heading": "Proof",
          "required": true,
          "note": "The measures behind the team's goals, with a Measured date for each repository.",
          "depth": "tiles",
          "blocks": [
            "ANALYTICS",
            "TABLE"
          ]
        },
        {
          "heading": "Progress by part",
          "required": false,
          "note": "A table of the parts the team owns; not drawn where the team owns whole repositories.",
          "depth": "a row each",
          "blocks": [
            "ANALYTICS",
            "TABLE"
          ]
        },
        {
          "heading": "People",
          "required": true,
          "note": "The lead and the members, by name and seat, with no figure beside a name.",
          "depth": "a row each",
          "blocks": [
            "ITEMS"
          ]
        }
      ],
      "REPO": [
        {
          "heading": "Owners",
          "required": false,
          "note": "A table of the parts, each with its team; drawn only where the repository is split between teams.",
          "depth": "a row each",
          "blocks": [
            "ANALYTICS",
            "TABLE"
          ]
        },
        {
          "heading": "Proof",
          "required": true,
          "note": "The release check and the latest runs, each with its MEASURED date.",
          "depth": "tiles",
          "blocks": [
            "ANALYTICS",
            "TABLE"
          ]
        },
        {
          "heading": "Progress",
          "required": true,
          "note": "Written, Built and Proved.",
          "depth": "tiles",
          "blocks": [
            "ANALYTICS",
            "TABLE"
          ]
        },
        {
          "heading": "Standards",
          "required": true,
          "note": "One row of three tiles, Setup, Code and Docs, each opening its own report. Standards only groups them; it is no report.",
          "depth": "three tiles",
          "blocks": [
            "ANALYTICS",
            "TABLE"
          ]
        },
        {
          "heading": "Releases",
          "required": false,
          "note": "The release its product installs and the releases behind it.",
          "depth": "a row each",
          "blocks": [
            "ANALYTICS",
            "TABLE"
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
     under docs/05-reports/ as a DASHBOARD page (the sections of each type are the `variants` of the header above) of the workspace's Insights site; the Measures page is a dashboard with
     no type. Words and blocks only: never a number, a unit or a band. A block names a source and a query; the build
     fills the number from the run lines that feed dashboards, and shows "Not measured yet" where there is none. The
     page has no rail: tiles, charts and tables are read as one screen. A dashboard is one node and its children are
     its splits: a split with one value is not drawn, and a single child folds into its parent. No section is split by
     person. Every dashboard shows the stamp of the run it reads in its head, as `measured`, and shows it in the facts grid under the head. No page draws a stale notice.
     Placeholders: {{NODE}} the node's name · {{SOURCE}} a source code · {{QUERY}} what the source is asked. -->
# Dashboard page

## Head

<!-- Keys of the head, `<!-- spn:page { "mtype": "DASHBOARD", … } -->`. The site's page unit draws them: the trail, the
     title and the For line. Never write any of them as a block. `measured` is set by the build from
     the run line and never typed. -->

| Field | Holds |
| --- | --- |
| `title` | {{NODE}}, plainly, such as `Platform: where the goals stand` |
| `description` | one sentence saying what the page reads and for whom, with no number in it |
| `name` | the page's kind, such as `Leadership dashboard` |
| `dashboardType` | `ORG`, `FUNCTION`, `TEAM`, `PRODUCT` or `REPO`; left out on the Measures page |
| `node` | the node's code: the organization, a function, a team, a product or a repository |
| `measured` | the stamp of the run the page reads, or none where nothing has run |

### The line of facts

<!-- The first block of the body, under the head: one line of facts, never a table. A repository dashboard adds the facts
     that only it has. There is no Node fact: the node's code is a key of the head and is not shown. -->

| Fact | Shown as | Holds |
| --- | --- | --- |
| Dashboard type | a PRIMARY badge | `Organization`, `Product`, `Team`, `Function` or `Repository` |
| Measured | a date, with a tooltip; a repository dashboard only, other dashboards show Updated | the day of the newest run across the repositories the page reads; the tooltip names the repository and branch that run was taken on, or the page says "Not measured yet" |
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
| `content/insights/data/` | which sources have run lines, and the stamps of those runs |

## Body

<!-- The body's blocks, in order. A section of figures is analytics blocks, because a dashboard holds numbers the build fills and never words; the opening and a section of words are free. A source is a DevEx family (`DVX.PROGRESS`, `DVX.SETUP`, `DVX.CODE`,
     `DVX.DOCS`) or a product module's own code, such as `HIR.APPLICATIONS`; never `SPN.*` or `GOAL.*`. A stat's
     target is copied by the build from the goal's target, and is written once, there. A standards bar is the
     organization's, and a product's own bar may only be higher; where no bar is set the page says "No bar set", as a state and
     never a failure. Each section below gives its depth: a headline is one figure and a link, a table is a row for
     each child. No section heading carries a number, and each is one to three words: Goals, KPIs, Proof, Standards,
     Teams, Repositories, Owners, Needs attention, Products, Functions. A page links only to the records it is about or
     made of, and a record of one kind is drawn as the same card wherever it appears. -->

### Opening

<!-- Heading: none. A page's first block is its header (kind, period, updated) and a four-column facts grid of tags with FOR in it. The page runs full width with no side column. Sections follow in this order, each its own level-2 heading with no wrapper: Goals, Work, then the evidence sections of the page's kind. There are no Lists, except People on a team. No goal, KPI card or target is ever typed into the Markdown: the build draws the goals from the records. -->

### Goal blocks and the Work section

<!-- A goal block is a container. Its item header holds the code as the small eyebrow, the title (the aim in a plain-text tooltip), the facts (lead, state, due) and the description (the sentence and "Wrong if"). Its body is the KPI cards, each with its code as the eyebrow, then the work strip. Every stat card is size MD; a goal's work strip is SM.
     The Work section is five stat tiles in a row: Under way (count, done, days to close), On goals (share, hours, a bar), then Agent hours, Tokens and Cost, each with a weekly sparkline. Under them stand the breakdown cards, two to a row, a card alone in its row at full width, each one share bar and a table of hours, tokens, cost and share. "No goal" is the last row. A card with fewer than two named rows is not drawn. No tabs and no switch. The Work heading carries an ⓘ for the hours note. -->

### ORG

<!-- The organization. Reader gets: where the organization stands and which holder to open.
     1. Goals: every ORGANIZATION goal, grouped by holder.
     2. Work: By product, By function, By stage.
     3. Needs attention: drawn only when a record is flagged, from the closed list: a failed setup or security check, a product pinning a release of a shared repository older than the current one, an ACTIVE goal past its deadline. Each flag is the record's own card with a WARNING badge. A page with no flag leaves the section out. -->

### PRODUCT

<!-- A product. Reader gets: whether its goals are on track and what proves it.
     1. Goals: the goals it holds, Organization then Internal.
     2. Work: By function, By stage.
     3. Proof: the five reports as one row of tiles summed over its repositories, each opening its report, with a MEASURED date for each repository. -->

### FUNCTION

<!-- A function; a page exists only for a function whose groups hold measures.
     1. Goals: Held, then Owned here.
     2. Work: By product, By stage.
     3. Its own evidence sections, such as Standards, On call, Estate, Setup checks or Catalogue. -->

### TEAM

<!-- A team. Reader gets: how its repositories stand and who is on it.
     1. Goals: the goals it carries, grouped by holder.
     2. Work: By member, By stage.
     3. Proof, then Progress by part where the team owns parts of repositories.
     4. People: the lead and members, by name and seat. The only list on a reports page. -->

### REPO

<!-- A repository: no goals and no Work. Owners, Proof, Progress, Standards and Releases, each evidence table with a MEASURED date. The page shows "Measured <date>". -->

### Measures

<!-- The Measures page has no dashboardType. Reader gets: what each number on every other page means.
     Two sections, in this order, each opening with a level-3 heading for each owner and one table below it.
     1. Products: a table for each product, of the measures its teams own, with the columns Measure, Team, Unit, Better and Goal. A measure owned by a team sits under that team's product.
     2. Functions: a table for each function that owns measures, with the columns Measure, Unit, Better and Goal.
     A row's Measure cell holds the measure's name with its one-line meaning beneath it. Better says which direction is better. Goal links to the goal on the organization's dashboard, or reads "—" where no goal uses the measure. Rows are ordered by goal, and measures with no goal come last. There is no code column and no source column. Every tile on every page links to its row here. A measure's older versions still resolve. -->

### Further sections

<!-- Heading: free, level 2, only where a type's reader needs a question the sections above leave out. Blocks: a table or tiles. Divide: one section answers one question the reader asks of the node; split a section that mixes two functions or products; join a section of one tile to the section that measures it; put the type's own sections first, then the extras, widest question first.
     Reader gets: the extra question this dashboard exists for. -->
