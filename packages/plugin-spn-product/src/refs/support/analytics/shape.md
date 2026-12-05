<!-- spn:restates
{
  "docs": [
    {
      "path": "spn-foundation/docs/02-constructs/02-support/05-analytics/01-shape.md",
      "seen": "767a1c81"
    },
    {
      "path": "spn-foundation/docs/04-capabilities/02-support/05-analytics/01-shape/",
      "seen": "838cce02"
    }
  ]
}
-->

# Shape — from a source to a screen

Read this first. A figure on a page, such as "applications by stage", is the end of a short chain: **source → query → answer → widget**. The query and the answer are the same shapes for every source, so a widget never knows which source it asked.

## Terms

| Term | Contract term | What it means |
| --- | --- | --- |
| Source | `sourceCode` | a thing that can be counted, named by its module's code, a dot and an UPPER_SNAKE name: `HIR.APPLICATIONS` |
| Catalogue | `SPAnalyticsCatalogue` | what one source offers this reader: its dimensions and metrics under their headings |
| Dimension | `SPAnalyticsDimension` | what you group or filter by: a moment (TIME), a named thing (CATEGORY) or a number in ranges (NUMBER) |
| Metric | `SPAnalyticsMetric` | what you count: one value (VALUE), a low and a high (RANGE) or an open, high, low and close (OHLC) |
| Query | `SPSearchAnalyticsDataCommand` | a search over one source: which rows, aggregated how |
| Answer | `SPAnalyticsDataSearchResult` | the columns a query returns, with the range and time zone it was counted in and `countedAt` |
| Chart | `SPAnalyticsChart` | how an answer is arranged and drawn; it holds no data |
| Widget | `SPAnalyticsWidget` | a card holding one view of one query |
| Dashboard | `SPAnalyticsDashboard` | a head, a set of filters and sections of widgets |

## The rules

**A source is a code answered by one handler, with one command and one answer** (`RULE.SUPPORT.ANALYTICS.001` · MUST).

**A query is a search over one source, and the caller is read from the context** (`RULE.SUPPORT.ANALYTICS.002` · MUST). The organization comes from the signed context, so a query cannot name someone else's. `sourceCode` stays at the top and never in the filter; the `aggregate` holds the metrics, dimensions, comparison, time zone, `hasTotals` and `maxPoints`; the `filter` holds field filters, the `reach` and the `range`.

**An answer is columns, with totals from the source and a null for a gap** (`RULE.SUPPORT.ANALYTICS.003` · MUST). Each dimension sends its members once, with one list of indexes saying which member each row has; each metric sends one point per row. The source returns the totals, so the browser never sums. A null is a gap, never zero. Every answer says `countedAt`.

**A chart holds no data, and a dashboard is data** (`RULE.SUPPORT.ANALYTICS.004` · MUST). One answer can be drawn as bars, a donut and a table without asking again.

**A widget's own filters apply to it alone, and tabs go one level deep** (`RULE.SUPPORT.ANALYTICS.005` · MUST).

**A catalogue is the reader's view, and every answer says when it was counted** (`RULE.SUPPORT.ANALYTICS.006` · MUST). A field the reader may not see is in neither list. A metric offered at ORG alone never leaves its organization.

## What a metric says

A metric names what it is counted in (a unit, a currency or a duration unit), which way is good news (`better`: UP, DOWN or NONE), how it is counted by default and which other aggregations a query may ask for. The aggregations are SUM, COUNT, COUNT_DISTINCT, AVERAGE, MEDIAN, PERCENTILE, MIN, MAX, FIRST, LAST and DERIVED: FIRST and LAST are for a state such as open jobs, which a sum would count twice; DERIVED is a ratio or a rate worked out from other metrics, never added.

## Charts

A **stat** is one metric's figure with its change against the comparison, a target, bands and an optional sparkline. A chart is a PLOT (LINE, AREA, BAR, POINT, BAND and CANDLE marks), DONUT, FUNNEL, BREAKDOWN, LIST, PIVOT or CUSTOM.

## Where it stops

It does not say what a record's change reports (`events.md`), what may be counted about a person (`consent.md`) nor which measures exist (`measures.md`).
