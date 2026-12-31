<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/02-constructs/02-support/02-data/README.md",
        "seen": "aa1ca09b"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/02-support/02-data/README.md",
        "seen": "3220dffd"
      }
    ]
  }
}
-->

# Data — what a product knows, stated once

**Source of truth:** the foundation's Support **Data** construct chapters and their capability chapters. Read this as the restatement; the book governs.

Data is the model every reader of a record shares: a backend, a screen, an agent and a check. A price, a status, a supplier and a series of figures all mean one thing in every one of them. **Read the refs in this folder before you write a field type, a record shape, a sample dataset or a chart's data, and before you build any list a platform may already hold.**

## The model is small; the stores are apart

The model is a set of contract states. The stores are separate: a folder in a repository, the copy of it a site serves, and a tenant's own tables. A change to the model is made once and every store follows. Data names no organization, no permission, no tag and no capability, and a lower subject never names a higher one: a value never names a field, a field never names a record, a record never names a dataset, a site or a login.

## The five refs, in reading order

| Ref | What it decides | Read it when |
| --- | --- | --- |
| [`values.md`](values.md) | a value's typed form for a reader, its raw form on disk, the one mapping, dates relative to a reference day, look hints, nesting | you write a record on disk, add a field type or show a value |
| [`fields.md`](fields.md) | the closed list of field types, a definition read at three depths, filter, sort, display, groups, a field never deleted and never retyped | you define a record type or add a column |
| [`records.md`](records.md) | a row, details and a line for every record type, search of active records, nothing deleted, SYSTEM or CUSTOM by one rule | you place a record type or build a list, a picker or a record page |
| [`datasets.md`](datasets.md) | a dataset's folder form and three layouts, the seam and its providers, nothing deleted, timelines, how a site reads, the `data` commands | you write sample data, a site's data or a tenant's custom types |
| [`shapes.md`](shapes.md) | chart data, graphs and trees a backend produces | you produce figures, a diagram or a tree |

Each is written in the words of the one before it; Shapes stands apart.

What runs today: a dataset's folder form in git, the file, fetch, storage and dataset-service providers, the dataset service (`DSETS`) and the `spnutils data` commands. A search-index provider is not built.

## Use what exists first

**Before a module declares a State, look at what Data and the platform already hold.** `.claude/saasplane/spn.apps.symbols.json` lists the common data a module may reuse and the Platform modules it may adopt. The platform's [Reference Data](../../platform/modules/reference-data.md) registers every record type, and [Records](../../platform/modules/records.md) gives any record its tags, comments, attachments, custom fields and history. The implement skill's contract step says what to state in a proposal.

## Who owns what

**Data is spn-apps' to restate, and the other plugins name these refs without a second copy.** What a value looks like once painted is Surface's, and the spn-surface plugin holds it. Analytics answers figures as chart data, and the spn-product plugin holds its refs.

## What Data refuses

Data does not say how a dataset is served, signed into, made public, indexed or counted: that belongs to its reader. It does not say how a look is painted: that is Surface's. It does not say how a tenant stores, permits and audits its own records: that is Platform's Records.
