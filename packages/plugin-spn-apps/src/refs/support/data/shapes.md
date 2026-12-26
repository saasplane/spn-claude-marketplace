<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/02-constructs/02-support/02-data/05-shaped-data.md",
        "seen": "47fd60fa"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/02-support/02-data/05-shaped-data/",
        "seen": "39412d72"
      }
    ]
  }
}
-->

# Shapes — data a backend produces

**Source of truth:** the foundation's **Data Shapes** construct and the **Shapes** capability chapter. Read this as the restatement; the book governs.

Chart data, a graph and a tree look like screen things, but a backend builds them and often only a backend reads them: an analytics answer, a report, a count for an alert, an export. If their shapes lived with the units that draw them, every producer would depend on the surface.

## The rule that places a shape

**A model that a backend produces or reads is stated in Data, and only what a unit alone draws stays with Surface** (`RULE.SUPPORT.DATA.008` · MUST · skill:spn-apps/implement). An app's navigation entries and a marketing feature are drawn by one unit and stay with it. A chart's own arrangement (type, layers, references, look) is the unit's; chart data is Data's.

## Chart data

`SPChartData` is in columns: dimensions, metrics, a row count and the time zone time members were cut in. Row *i* is the *i*-th entry of every dimension's values and every metric's column, so each member, metric and title is sent once.

- **Dimension** (`SPChartDimension`): time (a step from a millisecond to a year), category, or number in ranges of equal width. Its members are options, and it may name a total member and an others member, so a producer sends totals.
- **Metric** (`SPChartMetric`): one value, a low and high, or open-high-low-close, with a unit, an icon, which way is good news and a hue. A comparison is a second metric naming the one it compares to.
- **Column** (`SPChartColumn`): the figures and, beside them, the rows with no figure.

**Chart data sends each member, metric and title once, names each row's member by index, returns totals from the source, and lists a row with no figure as a gap, never as zero** (`RULE.SUPPORT.DATA.009` · MUST · skill:spn-apps/implement). A contract never holds a list of nullable items, so a gap is listed and its place holds 0. A total summed in the browser can be wrong for a rate.

## Graphs and trees

A graph (`SPGraph`) is nodes and links in five kinds on one base: an entity map, a tree, a flow, a mind map and a state diagram. Every node (`SPGraphNode`) is an option with a code, label, look and media, and adds a type, a tag and an address. A tree of folders and files (`SPDataTreeNode`) is one entry with a name, a note, two icons and the entries under it.

## Boundary

How a chart's mark, layer or look is painted is Surface's. How figures are asked for, counted or kept is Analytics'. A record is [`records.md`](records.md).
