# product

The product each site of this repository names: its name, logos, link and policies.

It is a dataset in the folder form the book states in [Datasets](../../docs/02-constructs/02-support/02-data/04-datasets.md): `dataset.json`, `definitions.json`, `records/` (an array file `<record-type>.json` for a short list, a file for each record `<record-type>/<id>.json` for pages, articles, tasks, posts and releases, and a log `<record-type>/<part>.jsonl` for readings), `assets/` and `assets.json`.

- **Reference date.** None: the data holds no story dates.
- **Private only.** No: an estate decides where it is served and whether publicly (`artifacts.deployments`).
- **Ids and activeness.** Every record, definition, field and asset says its `isActive`; nothing is generated and no audit stamp is added.

## Record types

| Record type | Records |
| --- | --- |
| `PRODUCT` | 2 |
