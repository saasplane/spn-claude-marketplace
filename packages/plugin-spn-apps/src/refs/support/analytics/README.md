<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      { "path": "spn-foundation/docs/02-constructs/02-support/06-analytics/04-sources.md", "seen": "5cb6d5b7" },
      { "path": "spn-foundation/docs/02-constructs/02-support/06-analytics/06-ships.md", "seen": "0849f805" },
      { "path": "spn-foundation/docs/02-constructs/02-support/06-analytics/07-providers.md", "seen": "bda7a9e9" }
    ]
  }
}
-->

# Analytics — what a module being built wires in

Read this before you give a module a figure, a record type or a page of blocks, or before you choose a warehouse engine. The shape of a figure, the record event, consent and the standard measures are the spn-product plugin's analytics refs; this file holds the three things a builder writes: sources, what a module ships, and the warehouse seam.

**The Analytics module (ANL) is planned and not built.** A module's live sources and its pages work without it. History, saved pages, exports and facts wait for it, so never write code that expects them.

## Sources: two hooks

`<MOD>RuntimeModuleManager` answers two hooks, and the scaffold writes both as `return []`.

| Hook | Returns | Refused |
| --- | --- | --- |
| `getAnalyticsHandlers` | one `ISPAnalyticsHandler` for each source: its `code`, and `getCatalogue` and `searchData`, calling the module's own gated service | a code outside the module's prefix, or one two modules register |
| `getRecordHandlers` | one `ISPRecordHandler` for each record type the module owns, naming its `recordType` | two handlers for one type |

- A source code is the module's code, a dot and an UPPER_SNAKE name, from `<Mod>AnalyticsSourceType`.
- The framework collects every module's hooks at boot, answers an unknown code by name, and mounts `GET /analytics/catalogues/:sourceCode`, `POST /analytics/data/search` and the `/records/...` routes only where something was collected. A service changes nothing.
- A record handler declares no capability list. `searchRecords` and `getRecord` serve the type. Write `getSchemaView` when a real reader needs it, `getOptions` only where the line view and search are not enough, and `getEventFields` only where events are sent; it leaves PII, PHI and RESTRICTED fields out.
- A module whose record types are made at run time registers one `ISPRecordHandlerResolver` for the codes under its `recordTypePrefix` (`<moduleCode>_` by default). An exact handler wins.
- A save of a record type is marked with `publishRecordChangeOnTransactionCommit`, and the framework publishes the event after commit.
- The caller comes from the execution context, never a parameter, and the organization from the caller's principal, never the request. The gate is the owning service method's own authorization.
- An option's `data` is filled by its owner when the value is read. It is never stored in the value's copy, and an export writes the words only.

**You pick one of four kinds of source.** *Live* is a count of now: the owner's own faceted search, built into an answer by `prepareSPAnalyticsFacetResult`. *SQL* states the module's table, joins and each dimension and metric as an `SPAnalyticsSqlSource`, served by `prepareSPAnalyticsSqlHandler(code, source, catalogue)`, one parameterized query filtered by organization first. *Facts* (history) belong to ANL and never read a live table. *External* (a vendor) is planned and has no provider.

## Ships: pages as data

- The server ships sources. It holds no page: no page hook, route or check.
- A module's web ships each page as a typed constant, `SPAnalyticsPageDetails` (the page and its body), parsed by the contract's validator at build. `DSAnalyticsPage` draws it; a module with its own layout puts `DSAnalyticsBlock` for each stored block inside `DSAnalyticsBlocks`. Records and cards that are not figures stay the module's own components.
- Each web app's boot maps a source code's prefix to the API client that serves it (`ISPAnalyticsClient`, with `searchData` and `getCatalogue`). A prefix nobody registered is refused by name.

Check every shipped page before you call it done, each file one `SPAnalyticsPageDetails` as JSON:

```bash
spnutils apps analytics validate --page <file...> --catalogue <file...>   # --module <folder...> reads a module against its own types
```

It refuses a code the catalogue lacks, a filter code owned at two levels (page, container, widget), a `follows` code no filter above names, a filter (a range excepted) none of its following figures' sources holds, a box inside a WIDGET, a CONTAINER inside a CONTAINER, and a TABS block inside a tab.

## Providers: the warehouse

Facts live in a warehouse behind one seam, `ISPWarehouseProvider` (`write`, `writeRecordState`, `query`, `erase`), read by ANL alone. ClickHouse is the first engine. Another engine is the estate declaring it for the analytics family plus a provider, and no module, query or page changes.

- Every read and write names its organization first. A write is idempotent by event id. An erase removes a record's facts and state.
- An engine qualifies only when the provider's contract tests pass: a planted foreign fact, a repeated write, an erase, time buckets in a timezone, totals, a comparison range, count distinct, a parent organization's reach. The p95 budget and the local rendering are not in the suite yet. The ClickHouse case skips where `SPN_TEST_CLICKHOUSE_URL` is unset.
- An engine refuses by name a query it does not answer. ClickHouse does not yet answer a `RANGE` or `OHLC` metric, a `DERIVED` aggregation or a date preset, and does not yet apply the small-count threshold, the "other" member, `maxPoints` widening, a `level` roll-up or an organization's own timezone.
- Above an organization (reach `PARENT_ORG`) an answer is aggregates only, never a record, and no cell comes from fewer than 5 records, counted on the rows behind it. The source applies this, never the browser.
- A product analytics vendor is a provider category beside email and SMS, answering an external source. None is chosen.
