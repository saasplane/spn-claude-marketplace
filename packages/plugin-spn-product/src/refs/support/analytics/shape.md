<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/02-constructs/02-support/06-analytics/01-shape.md",
        "seen": "7e42af0f"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/02-support/06-analytics/01-shape/",
        "seen": "7e8b59be"
      }
    ]
  }
}
-->

# Shape — from a source to a screen

Read this first. A figure on a page, such as "applications by stage", is the end of a short chain: **source → query → answer → block**. The query and the answer are the same shapes for every source, so a block never knows which source it asked.

## Terms

| Term | Contract term | What it means |
| --- | --- | --- |
| Source | `sourceCode` | a thing that can be counted, named by its module's code, a dot and an UPPER_SNAKE name: `HIR.APPLICATIONS` |
| Catalogue | `SPAnalyticsCatalogue` | what one source offers this reader: its dimensions and metrics under their headings |
| Dimension | `SPAnalyticsDimension` | what you group or filter by: a moment (TIME), a named thing (CATEGORY) or a number in ranges (NUMBER) |
| Metric | `SPAnalyticsMetric` | what you count: one value (VALUE), a low and a high (RANGE) or an open, high, low and close (OHLC) |
| Query | `SPSearchAnalyticsDataCommand` | a search over one source: which rows, aggregated how |
| Chart data | `SPChartData` | dimensions, metrics as columns, the row count and the time zone, from any producer; the chart layer's own subject |
| Answer | `SPAnalyticsDataSearchResult` | chart data that also says its range and `countedAt`; it extends chart data |
| Column | `SPChartColumn` | one metric's figures for every row, with the rows that have none listed in `gaps` |
| Chart | `SPChart` | how chart data is arranged and drawn; it holds no data |
| Stat | `SPAnalyticsStat` | one metric's figure with its change, target and sparkline, under a slim head |
| Block | `SPAnalyticsBlock` | one analytics unit, from a figure to a box, drawn by one design-system unit |
| Widget | `SPAnalyticsBlockWidget` | a card with a head, its actions and its own filters, holding blocks |
| Container | `SPAnalyticsBlockContainer` | a section of the page with a head, its actions and its own filters, holding blocks |
| Page | `SPAnalyticsPage` | a dashboard or a report as a menu lists it, with its body of filters and blocks; read by the web alone |

## The rules

**A source is a code answered by one handler, with one command and one answer** (`RULE.SUPPORT.ANALYTICS.001` · MUST · skill:spn-apps/implement).

**A query is a search over one source, and the caller is read from the context** (`RULE.SUPPORT.ANALYTICS.002` · MUST · skill:spn-apps/implement). The organization comes from the signed context, so a query cannot name someone else's. `sourceCode` stays at the top and never in the filter; the `aggregate` holds the metrics, dimensions, comparison, time zone, `hasTotals` and `maxPoints`; the `filter` holds field filters, the `reach` and the `range`.

**An answer is columns, with totals from the source and a gap listed in `gaps`, never drawn as a zero** (`RULE.SUPPORT.ANALYTICS.003` · MUST · skill:spn-apps/implement). Each dimension sends its members once, with one list of indexes saying which member each row has; each metric sends a column of figures, one for each row. A column is two plain lists, `values` and `gaps`: a row in `gaps` holds 0 in `values`, and a chart draws a gap there. The source returns the totals, so the browser never sums. Every answer says `countedAt`.

**A chart holds no data, and a block is data** (`RULE.SUPPORT.ANALYTICS.004` · MUST · skill:spn-apps/implement). One answer can be drawn as bars, a donut and a table without asking again.

**A filter code has one owner along the page, container and widget chain, a box's own filters apply to it alone, and boxes and tabs do not nest in themselves** (`RULE.SUPPORT.ANALYTICS.005` · MUST · skill:spn-apps/review). A figure's `follows` names the filter codes it listens to from any level above it.

**Chart data is the chart layer's own subject, and analytics extends it** (`RULE.SUPPORT.ANALYTICS.034` · MUST · skill:spn-apps/implement). The contract stands in layers, each importing only those before it: common, chart, analytics, then content.

**The page types are read by the web alone, with no service route, hook or check** (`RULE.SUPPORT.ANALYTICS.035` · MUST · skill:spn-apps/implement). An app writes its pages as data in its own web code and draws them with one unit.

**A content page holds an analytics block through its ANALYTICS block, following only the filters of its own boxes** (`RULE.SUPPORT.ANALYTICS.036` · MUST · skill:spn-apps/implement).

**A catalogue is the reader's view, and every answer says when it was counted** (`RULE.SUPPORT.ANALYTICS.006` · MUST · skill:spn-apps/implement). A field the reader may not see is in neither list. A metric offered at ORG alone never leaves its organization.

## What a metric says

A metric names what it is counted in (a unit, a currency or a duration unit), which way is good news (`better`: UP, DOWN or NONE), how it is counted by default and which other aggregations a query may ask for. The aggregations are SUM, COUNT, COUNT_DISTINCT, AVERAGE, MEDIAN, PERCENTILE, MIN, MAX, FIRST, LAST and DERIVED: FIRST and LAST are for a state such as open jobs, which a sum would count twice; DERIVED is a ratio or a rate worked out from other metrics, never added.

## Charts and stats

A **stat** is one metric's figure with its change against the comparison, a target, bands and an optional sparkline, under a slim head; with no head it is the figure alone, so it can stand in a table cell. A chart is a PLOT (LINE, AREA, BAR, POINT, BAND and CANDLE marks), PIE, FUNNEL, HEATMAP, TREEMAP, SUNBURST, BREAKDOWN, LIST, PIVOT or CUSTOM. A plot layer says whether its line joins across a gap or breaks there (`isGapJoined`).

A FUNNEL reads a journey's drop-off: its steps are the journey's own, in its order, and the biggest fall between two steps is where the team looks first. Over one record type's stages it works on a live source today; across record types it waits for the Analytics module (ANL), and how a query follows one customer from step to step is not decided yet.

## Blocks, from small to large

A **block** is analytics data that one design-system unit draws, and its kind says its family. Figures: STAT, STATS, CHART, RECORDS, EXTENSION. Layout: TABS, ARRANGE. Boxes: CARD (one block, which may lead somewhere), WIDGET (blocks under a head with actions and its own filters, with no `href`) and CONTAINER (blocks in a section of the page with the same). Filters stand in a chain, the page's, then a container's, then a widget's; a widget holds no box, a container holds no container, and a tab holds no TABS. A page is a head, a body of filters said once and its blocks, and a block runs alone or on a page with the same query either way.

## Where it stops

The Analytics module (ANL) is planned and not built yet: everything here is a contract shape, and a module's counts of now already work without one. The Analytics module (ANL) comes after billing.

**An analytics figure on an artifact site is answered from a recorded file** (`RULE.SUPPORT.ANALYTICS.040` · MUST · skill:spn-apps/implement). The site viewer wraps each page in the analytics blocks with a loader that reads the answer from the site's folder, `data/analytics/<source>/<code>.answer.json`, an answer as the service returns it, and a block whose file is missing is refused.

It does not say what a record's change reports (`events.md`), what may be counted about a person (`consent.md`) nor which measures exist (`measures.md`).
