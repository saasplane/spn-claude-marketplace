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
          "note": "A row for each ACTIVE goal with its state, owner and date.",
          "depth": "one line each",
          "blocks": [
            "TABLE",
            "PARAGRAPH"
          ]
        },
        {
          "heading": "Lead KPIs against targets",
          "required": true,
          "note": "One tile for each lead measure, with its target.",
          "depth": "one tile each",
          "blocks": [
            "ANALYTICS",
            "PARAGRAPH"
          ]
        },
        {
          "heading": "Flags",
          "required": false,
          "note": "Only the closed list: a failed setup or security check, a stale run, a product pinning an older release of a shared repository (drawn only where one exists), an ACTIVE goal past its deadline.",
          "depth": "one line each; one sentence when none",
          "blocks": [
            "LIST",
            "PARAGRAPH"
          ]
        },
        {
          "heading": "Products",
          "required": true,
          "note": "A row for each product with its lead KPI headline and a link.",
          "depth": "a row each",
          "blocks": [
            "TABLE",
            "PARAGRAPH"
          ]
        },
        {
          "heading": "Functions",
          "required": true,
          "note": "A row for each function with its lead and a link.",
          "depth": "one line each",
          "blocks": [
            "TABLE",
            "PARAGRAPH"
          ]
        }
      ],
      "PRODUCT": [
        {
          "heading": "Lead KPIs against targets",
          "required": true,
          "note": "Tiles with their targets.",
          "depth": "one tile each",
          "blocks": [
            "ANALYTICS",
            "PARAGRAPH"
          ]
        },
        {
          "heading": "Bets",
          "required": true,
          "note": "The product's goals, each with its state and date.",
          "depth": "a row each",
          "blocks": [
            "TABLE",
            "PARAGRAPH"
          ]
        },
        {
          "heading": "Proof behind the bets",
          "required": true,
          "note": "The measures each bet names.",
          "depth": "one headline each",
          "blocks": [
            "ANALYTICS",
            "PARAGRAPH"
          ]
        },
        {
          "heading": "Flags",
          "required": false,
          "note": "The closed list, as for the organization.",
          "depth": "one line each; one sentence when none",
          "blocks": [
            "LIST",
            "PARAGRAPH"
          ]
        },
        {
          "heading": "Functions",
          "required": true,
          "note": "Each function with its lead.",
          "depth": "one line each",
          "blocks": [
            "LIST",
            "PARAGRAPH"
          ]
        },
        {
          "heading": "Teams",
          "required": true,
          "note": "A row for each team that owns a repository of the product, with a link.",
          "depth": "a row each",
          "blocks": [
            "TABLE",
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
          "heading": "Bets it owns",
          "required": true,
          "note": "The goals whose owner is this function.",
          "depth": "a row each",
          "blocks": [
            "TABLE",
            "PARAGRAPH"
          ]
        },
        {
          "heading": "What it is judged by",
          "required": true,
          "note": "Tiles for the measures of its groups, with targets.",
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
          "note": "The bars that apply, and where each stands.",
          "depth": "headline each",
          "blocks": [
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
          "note": "The bars against the team's repositories.",
          "depth": "headline each",
          "blocks": [
            "ANALYTICS",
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
          "heading": "What it owns",
          "required": true,
          "note": "Repositories and parts, each with a link.",
          "depth": "one line each",
          "blocks": [
            "LIST",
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
          "heading": "Built by",
          "required": true,
          "note": "The product and the team that own it.",
          "depth": "one line",
          "blocks": [
            "PARAGRAPH"
          ]
        },
        {
          "heading": "Serves",
          "required": false,
          "note": "The products that install it, with the release each installs; not drawn where none does.",
          "depth": "a row each",
          "blocks": [
            "TABLE",
            "PARAGRAPH"
          ]
        },
        {
          "heading": "Coverage",
          "required": true,
          "note": "Headline and a link to the report.",
          "depth": "headline, link",
          "blocks": [
            "ANALYTICS",
            "PARAGRAPH"
          ]
        },
        {
          "heading": "Tests",
          "required": true,
          "note": "Headline and a link to the report.",
          "depth": "headline, link",
          "blocks": [
            "ANALYTICS",
            "PARAGRAPH"
          ]
        },
        {
          "heading": "Audit",
          "required": true,
          "note": "Headline and a link to the report.",
          "depth": "headline, link",
          "blocks": [
            "ANALYTICS",
            "PARAGRAPH"
          ]
        },
        {
          "heading": "Code",
          "required": true,
          "note": "Headline and a link to the report.",
          "depth": "headline, link",
          "blocks": [
            "ANALYTICS",
            "PARAGRAPH"
          ]
        },
        {
          "heading": "Docs",
          "required": true,
          "note": "Headline and a link to the report.",
          "depth": "headline, link",
          "blocks": [
            "ANALYTICS",
            "PARAGRAPH"
          ]
        },
        {
          "heading": "Who owns what",
          "required": false,
          "note": "The parts, each with its team; not drawn where the team owns the whole repository.",
          "depth": "a row each",
          "blocks": [
            "TABLE",
            "PARAGRAPH"
          ]
        }
      ],
      "": [
        {
          "heading": "Measures",
          "required": true,
          "note": "Every measure: its definition, version, direction, owning function, and source or \"No source yet\"; every tile links here.",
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
     person. Every dashboard shows the stamp of the run it reads in its head, as `measured` and `isStale`.
     Placeholders: {{NODE}} the node's name · {{SOURCE}} a source code · {{QUERY}} what the source is asked. -->
# Dashboard page

## Head

<!-- Keys of the head, `<!-- spn:page { "mtype": "DASHBOARD", … } -->`. The site's page unit draws them: the trail, the
     title and the For line. Never write any of them as a block. `measured` and `isStale` are set by the build from
     the run line and never typed. -->

| Field | Holds |
| --- | --- |
| `title` | {{NODE}}, plainly, such as `Platform: where the bets stand` |
| `description` | one sentence saying what the page reads and for whom, with no number in it |
| `name` | the page's kind, such as `Leadership dashboard` |
| `dashboardType` | `ORG`, `FUNCTION`, `TEAM`, `PRODUCT` or `REPO`; left out on the Measures page |
| `node` | the node's code: the organization, a function, a team, a product or a repository |
| `measured` | the stamp of the run the page reads, or none where nothing has run |
| `isStale` | whether that run is stale |

## Collect

<!-- Read these before writing. -->

| Read | Gives |
| --- | --- |
| `data/company/` | the organization's tree: the functions, each team's `under`, the people seated, the goals and the standards bars |
| `data/company/products/` | each product's repositories, the team of each and the parts of a shared repository |
| `data/company/catalogue.data.json` | the measures, their versions, and which function answers for each |
| `content/reports/data/` | which sources have run lines, and the stamps of those runs |

## Body

<!-- The body's blocks, in order. A section of figures is analytics blocks, because a dashboard holds numbers the build fills and never words; the opening and a section of words are free. A source is a DevEx family (`DVX.COVERAGE`, `DVX.TESTS`, `DVX.AUDIT`, `DVX.CODE`,
     `DVX.DOCS`) or a product module's own code, such as `HIR.APPLICATIONS`; never `SPN.*` or `GOAL.*`. A stat's
     target is copied by the build from the goal's target, and is written once, there. A standards bar is the
     organization's, and a product's own bar may only be higher; where no bar is set the page says "No bar set", as a state and
     never a failure. Each section below gives its depth: a headline is one figure and a link, a table is a row for
     each child. -->

### Opening

<!-- Heading: none. Blocks: a paragraph, what the dashboard covers and for whom, in one sentence. Leave it out when the
     title says it. Reader gets: what they are looking at. -->

### ORG

<!-- The organization. Heading level 2 for each, in this order. Reader gets: where the organization stands and which product, function or bet to open.
     1. Goals: a table, a row for each ACTIVE goal with its state, owner and date, depth one line each.
     2. Lead KPIs against targets: ANALYTICS tiles, one for each lead measure, with its target.
     3. Flags: a list, drawn only from the closed list: a failed setup or security check, a stale run, a product
        pinning a release of a shared repository older than the current one, an ACTIVE goal past its deadline. The pin flag is drawn only where
        a shared repository exists. A page with no flag says so in one sentence.
     4. Products: a table, a row for each product with its lead KPI headline and a link.
     5. Functions: a table, a row for each function with its lead and a link; one line each. -->

### PRODUCT

<!-- A product. Reader gets: whether the product's bets are on track and what proves it.
     1. Lead KPIs against targets: ANALYTICS tiles with their targets.
     2. Bets: a table of the product's goals, each with its state and date.
     3. Proof behind the bets: the measures each bet names, as ANALYTICS blocks, one headline for each.
     4. Flags: the closed list, as for the organization.
     5. Functions: one line each, with its lead.
     6. Teams: a table, a row for each team that owns a repository of the product, with a link.
     On a first day the page shows the product, its one team and repository, the stamp "Not measured yet" and the next
     step. -->

### FUNCTION

<!-- A function; a page exists only for a function whose groups hold measures. Reader gets: whether the function does what it answers for.
     1. Led by, or No lead yet: one line naming the lead seated, or saying none is.
     2. Bets it owns: a table of the goals whose owner is this function.
     3. What it is judged by: ANALYTICS tiles for the measures of its groups, with targets.
     4. By product: a table, a row for each product, one value each; not drawn where there is one product.
     5. Its own sections: any further section this function's reader needs, such as a security section until a lead is seated.
     6. Standards: the bars that apply, and where each stands. -->

### TEAM

<!-- A team. Reader gets: how the team's repositories stand and who is on it.
     1. Outcome: the goals the team carries, one line each, with their state.
     2. Proof: the measures behind them, as ANALYTICS tiles.
     3. Standards: the bars against the team's repositories, headline each.
     4. Coverage by part: a table of the parts the team owns, one row each; not drawn where the team owns whole repositories.
     5. What it owns: a list of repositories and parts, each with a link.
     6. Products it serves: a list, worked out from what the repositories serve and never typed; one product is not drawn as a split.
     7. People: the lead and the members, by name and seat, with no figure beside a name. -->

### REPO

<!-- A repository. Reader gets: who builds it, who relies on it and where it stands on each question.
     1. Built by: the product and the team that own it, one line.
     2. Serves: the products that install it, worked out from their pins, with the release each installs; not drawn where none does.
     3. Coverage, Tests, Audit, Code and Docs: one headline each, with a link to the report, level 2 each, in that order.
     4. Who owns what: a table of the parts, each with its team; not drawn where the team owns the whole repository. -->

### Measures

<!-- The Measures page has no dashboardType. Reader gets: what each number on every other page means.
     One table of every measure: its definition, its version, which direction is better, the function that owns it, and its source, or the words "No source yet". Every tile on every page links to its row here. A measure's older versions still resolve. -->

### Further sections

<!-- Heading: free, level 2, only where a type's reader needs a question the sections above leave out. Blocks: a table or tiles. Divide: one section answers one question the reader asks of the node; split a section that mixes two functions or products; join a section of one tile to the section that measures it; put the type's own sections first, then the extras, widest question first.
     Reader gets: the extra question this dashboard exists for. -->
