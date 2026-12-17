<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § Reports and templates · § The templates — the pages, and the two seat files behind them
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- A DASHBOARD PAGE: a product, a function lead or a team at one glance, written in the WORKSPACE repo as
     docs/05-reports/01-leadership/<product>.md, 02-leads/<function>.md or 03-teams/<team>.md (a team page
     only when teams are declared in `sprepo.json` config). Words and blocks only: never a number, a unit or a
     band. A block names a source and a query; the docs build fills the number from the raw run rows and
     the catalogue, and shows "not measured yet" where there is none.
     Placeholders: {{PRODUCT}} the product's name · {{FUNCTION}} a function lead's area · {{BET}} one bet of
     the product's Goals page · {{SOURCE}} a source code · {{QUERY}} what the source is asked. -->
# Dashboard page

## Head

| Field | Holds |
| --- | --- |
| `title` | {{PRODUCT}} or {{FUNCTION}}, plainly, such as `Platform: where the bets stand` |
| `description` | one sentence saying what the page reads and for whom, with no number in it |
| `name` | the page's kind, such as `Leadership dashboard` |

## Body

### Blocks

<!-- Each block of the page names the source it reads and the query it asks. A source is a DevEx family
     (`DVX.COVERAGE`, `DVX.TESTS`, `DVX.AUDIT`, `DVX.CODE`, `DVX.DOCS`) or a product module's own code, such as
     `HIR.APPLICATIONS`. Never `SPN.*` or `GOAL.*`. A stat's target is copied by the build from the bet's
     target on the product's Goals page; it is written once, there. -->

- ANALYTICS: source {{SOURCE}}, query {{QUERY}}, one block for each fact the reader came for.

### Bets

<!-- A table read from the product's Goals block (its `:::records` block): one row for each {{BET}}, with its
     lead KPI beside its target. Bets are not graded. The page copies no bet's words and no target: it names
     the Goals page and the build reads the rows. -->

Table: the bets of {{PRODUCT}}, read from its Goals page.

### Function leads

<!-- One row for each function lead: the function, the lead's seat, and the KPIs the catalogue groups under
     that function (`groupCode`). A function with no lead seated is a section of the Leads page, not a row
     of its own. -->

Table: one row for each function lead.
