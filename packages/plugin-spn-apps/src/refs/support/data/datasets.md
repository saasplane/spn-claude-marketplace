<!-- spn:restates
{
  "docs": [
    {
      "path": "spn-foundation/docs/02-constructs/02-support/02-data/04-datasets.md",
      "seen": "05a426fc"
    },
    {
      "path": "spn-foundation/docs/04-capabilities/02-support/02-data/04-datasets/",
      "seen": "6594ffc4"
    }
  ]
}
-->

# Datasets — one model, one seam, one folder form

**Source of truth:** the foundation's **Datasets** construct (Data · 04) and its capability chapter. Read this as the restatement; the book governs.

A dataset is a named container of record definitions, the records written to them and the files those records use, in the way a Parse app holds classes and objects. **Sample data and a tenant's own records are the same kind of thing: one model with the stores apart.** A dataset is data and its shape and nothing about who reads it. A site, a check, a report and a tenant's page are readers, and the dataset names none of them.

## What a dataset holds

The states live in `support-contract-ts`, in `states/models/dataset/`, and **Support's contract holds shapes only**.

| Term | Contract term | What it means |
| --- | --- | --- |
| Dataset | `SPDataset` | a code (in a folder, its folder's name), a name, `referenceDate` and `isActive` |
| Record definition | `SPDatasetRecordDefinition` | one named group of records of one shape; its schema is its fields, its `code` is the record type its records name, and an `item` line view says how a record stands as one line |
| Dataset record | `SPDatasetRecord` | common data's row with `id`, `isActive`, `fields` and the `recordType` |
| Dataset asset | `SPDatasetAsset` | one file: `id` (what a record's file field holds), `path` (may change; records do not), `media`, `source`, `licence`, `isActive` |
| Definition type | `SPDatasetRecordDefinitionType` | CONTRACT, fields written once from a contract State, or FIELD, fields written by hand |
| Layout | — | how a definition's records sit on disk: ARRAY (one file), FILES (a file for each record) or LOG (append-only part files) |
| Known dataset | — | a dataset whose purpose is known to the contract: organization, product, workspace or insights, each with a folder of record States |
| Known record | `SPDatasetKnownRecord` | what a store adds to a known dataset's record: `id` and `isActive` |
| Raw value | — | a record's member as it sits on disk ([`values.md`](values.md)) |
| Dataset link | — | `dataset:{repo}/{code}/{record-type}/{id}` |

A definition's **schema is always its fields and it names nothing outside its dataset** (`RULE.SUPPORT.APPS.319` · MUST · skill:spn-apps/implement). For records shaped as a module's State, write the fields once from that State with the member names as field codes and leave no link behind; the definition is then reviewed like any other. A record names its asset by id, so a file may move and no record changes.

## A dataset stays generic

**A dataset holds record definitions of one of two types, CONTRACT or FIELD, in one of three layouts, ARRAY, FILES or LOG, and it carries no kind of its own** (`RULE.SUPPORT.APPS.344` · MUST · skill:spn-apps/implement). A CONTRACT definition has its fields written once from a contract State, and a FIELD definition has fields written by hand; both read the same way. What a dataset is for is never a member of `dataset.json`: a reader that needs the purpose asks for a known dataset's States.

**A LOG definition is append-only: its records live in `records/<record-type>/<part>.jsonl`, split by one `partitionBy` field, each part sorted by id, and an update or a delete of one is refused** (`RULE.SUPPORT.APPS.345` · MUST · skill:spn-apps/implement). The dataset says `isAppendOnly` in `dataset.json`, so a reader knows a closed part is final and a writer knows it may only add. Only the file store knows the form: readers ask the dataset provider, and the writer gets an append on the manage provider.

## Ids and nesting

**Only a list of things with identity is its own record type; a value stays inline at any depth** (`RULE.SUPPORT.APPS.346` · MUST · skill:spn-apps/implement). An organization is one record with its values inside it, and each of its lists of teams, functions or repositories is a record type. A value that grows a life of its own, once other records name it, becomes an entity and gets an `id` then.

**An entity carries a required `id` as its one key, and a value never carries one; a store adds `id` and `isActive` through `SPDatasetKnownRecord`; a pointer is `<name>Id` and a list of pointers `<name>Ids`; a site's content keeps `code` and `slug`** (`RULE.SUPPORT.APPS.347` · MUST · skill:spn-apps/implement). So a State carries only its own members, and a second key on the same thing, such as a `code` beside an `id`, is never written. Nesting is common data's own: OBJECT groups fields one level deep, MANY repeats one field (never a MANY, an OPTION, a FILE or an IMAGE), and a MANY of OBJECT is a repeating group.

## Known datasets, and a command's output

**A known dataset has a folder of record States named `{Owner}DST{Dataset}{Record}` with record-type codes `{DATASET}_{RECORD}`, one typed reader each, and is made with `spnutils data dataset add <code> --known <dataset>`; the known datasets are organization, product, workspace and insights** (`RULE.SUPPORT.APPS.348` · MUST · skill:spn-apps/implement). The States sit in `states/saasplane/datasets/<dataset>/` of `support-contract-ts` (a partner's own in `datasets/<dataset>/` of its contract package, with its own prefix in place of `SPDST`), such as `SPDSTInsightsReportRun` with the code `INSIGHTS_REPORT_RUN`. A site, a check or a refresh reads a known dataset by its typed reader, which reads through the dataset provider and casts each record to its State, and never by opening a file. `dataset add --known` is the book's command; Support 27.2.0 does not carry it yet, so a known dataset is made with `data dataset add` and its definitions until it does.

**A command's output, such as `SPAppsTestRun` or `SPDevExReportRun`, stays a raw contract apart from the dataset record that holds a reading of it, and the insights dataset composes the raw contract** (`RULE.SUPPORT.APPS.349` · MUST · skill:spn-apps/implement). The command can change its output without the dataset's readers noticing. A data section, which a page kind of an Insights site lists, asks the typed reader for the records it draws.

## Nothing is deleted

**A dataset, a record definition, a field, a record and an asset go inactive and back, and none is deleted** (`RULE.SUPPORT.APPS.318` · MUST · skill:spn-apps/implement). **A field's type is fixed once it is saved** (`RULE.SUPPORT.APPS.321` · MUST · skill:spn-apps/implement) and **a code is never reused** (`RULE.SUPPORT.APPS.322` · MUST · skill:spn-apps/implement), so whatever an outside system stored by code stays true. A link to an inactive record keeps its copy and reads as no longer available; a picker offers active records only. **A lower subject never names a higher one** (`RULE.SUPPORT.APPS.320` · MUST · skill:spn-apps/implement): a dataset never names a site, an exposure, a login or an organization.

## The seam and its providers

**Every reader reads a dataset through `ISPDatasetProvider`, and only a store that writes implements `ISPDatasetManageProvider`** (`RULE.SUPPORT.APPS.323` · MUST · skill:spn-apps/implement). Both interfaces are typed and are declared in `support-ts` beside the providers, none in the contract. `ISPDatasetProvider` has the six reads: the dataset list, a dataset's details, a schema view, a record search, one record and the asset list. `ISPDatasetManageProvider` extends it with every write. The two hold typed reads and typed writes and nothing else: no raw record method and no check.

| Provider | Package | What it does |
| --- | --- | --- |
| `SPDatasetProviderFile` | `support-server-ts` | reads and manages the folder form on disk, built with its `root`; beside the interfaces it has one public method of its own, `checkDataset(code)`, which validates every file and writes each back in its fixed form (sorted by id, stable keys, `ref` stamps kept); the agent's commands, the check, the build, local development and tests use it |
| `SPDatasetProviderFetch` | `support-ts` | reads the same layout by fetch in a browser, from the files a site build copies beside its pages, built with its `base`; it has no write |
| `SPDatasetProviderMemory` | `support-ts`, its test door | holds files in a map, for specs |

**The public surface is the two interfaces and the three provider classes, with no exported base class.** Every provider shares one engine inside `support-ts`, reached by the file provider through a package-internal entry and composed, not extended: it parses, validates against definitions, maps raw to typed, resolves relative dates, and searches, filters, sorts and pages in memory. A provider supplies only where the text lives. **A provider adds nothing on a write**: ids are given, `isActive` is data, and no audit stamp is made. In a tenant, REC has its own service ([below](#a-tenants-own-record-types)). A storage or index provider comes later, if a dataset outgrows a served folder.

**A static site only reads.** No provider in a browser keeps a change, and a write route a site's client calls is answered as one it cannot answer.

## The folder form

**A dataset is a folder of `dataset.json`, `definitions.json`, `records/<record-type>.json`, `assets/` and `assets.json`, and a record type's file name and address segment is its code in lowercase with dashes** (`RULE.SUPPORT.APPS.324` · MUST · skill:spn-apps/implement).

```text
data/<code>/
  dataset.json        SPDataset
  definitions.json    SPDatasetRecordDefinition[]
  records/<record-type>.json            ARRAY: flat raw records sorted by id
  records/<record-type>/<id>.json       FILES: a file for each record, for a large definition
  records/<record-type>/<part>.jsonl    LOG: one record a line, append only, one file for each value of partitionBy
  assets/             the files
  assets.json         SPDatasetAsset[]: id, path, source, licence, isActive
```

`CANDIDATE` gives `records/candidate.json`; `HIR_CANDIDATE` gives the address segment `hir-candidate`, so a link reads `dataset:spn-hiring-ts/spnhiring/candidate/hannah-weiss`. Codes stay as they are in JSON, registries and commands. A command writes the folder, the check refuses anything outside it, and a hand edit ends with the check.

A record on disk is a plain object, member to raw value ([`values.md`](values.md) has each field type's raw form). **Every record carries its `id` and `isActive`**, true or false: a file that leaves `isActive` out is refused, and the same holds for each definition, each field entry and each asset. The check refuses a missing required member, a value of the wrong raw form, an option code not among its options, a linked id its record type does not hold, an asset id not in `assets.json` or a file that does not exist, and a member the definition does not know.

## Timelines: `referenceDate` and `ref` stamps

A dataset carries the date its timeline is written against, `referenceDate` (null for none). **Write each story date as a `ref` stamp and fix the real days**: `ref-24d`, `ref+2d@10:00`, `ref-6mo`, `ref-90min`. A real day such as a holiday or a launch stays a fixed date. The mapping resolves a stamp once, before validation and before any reader sees a row, so moving `referenceDate` moves the whole timeline. With it null, `ref` reads against the real day. A tenant's datasets hold real dates and leave it null.

## Tests read through a provider

A test reads sample records only through a provider, never by importing a record file, and **treats the dataset's `referenceDate` as now**, so relative dates and screenshots are the same on every run. A dataset a test reads always sets `referenceDate`.

## Sites read; content sites keep pages

The artifact viewer reads every bundle only through `SPDatasetProviderFetch`, by dataset links. **A site lists one or more datasets in `site.json`**, and the first is its default. A Surface site's live screens call the generated client and the web seam answers it from the datasets, marks what the dataset lacks and never invents it. A login is an `SPArtifactSiteLogin` in the site's own `logins.data.json`, holding permission codes in the open; keep one least-privileged login (`RULE.SUPPORT.APPS.325` · MUST · skill:spn-apps/implement).

**Content sites (help, blog, guides, changelog) keep pages and their own lists; they are not datasets.** A post, a step or a release is a page under `content/<site>/pages/`, and a site's authors, categories and tags are artifact lists in `content/<site>/data/<name>.data.json`. Do not move a content site's pages or lists into a dataset. A site's own records may live in `content/<site>/datasets/<code>/`, read only by the site through `dataset:./<code>/…`; when others need one it moves to `data/`.

Which definition answers a module's routes is decided by code: a definition holding records shaped as a module's State takes that record type's code, and a site whose datasets define one code twice is refused. Support's OpenAPI generator writes `x-spn-record-type` on each operation, and a handler carries **no capability list**: registering a handler makes a type served and searchable.

## A tenant's own record types

An organization's custom types live in Platform's REC, its own service in its own contract and not a provider plugged into Support. It is keyed by id (`datasetId`, `recordDefinitionId`, a record's `id`) and its state is `RecRecordDefinition`; elsewhere a record is `{ recordType, recordId }`. See Platform's [Records](../../platform/modules/records.md).

## The agent's commands

The agent works on datasets through `spnutils data` (`dataset`, `definition`, `field`, `record`, `asset`), which runs on `SPDatasetProviderFile`, the seam the sites read, so a command never writes what a site cannot read. These are the names `spnutils data` ships; the group was `repo dataset` before.

| Command | Does |
| --- | --- |
| `data dataset list`, `show <code>` | lists the datasets, or shows one dataset's details |
| `data dataset add`, `update`, `activate`, `deactivate <code>` | writes a dataset; `update <code> --reference-date <date>` moves a timeline |
| `data definition add <dataset> <code> [--from-state <State>]` | adds a definition; with a State, its fields are written once from it |
| `data definition update`, `activate`, `deactivate` | a definition's name, description and line view |
| `data field add`, `update`, `activate`, `deactivate` | a definition's fields (`--group` names the field's `groupName`), never a field's type |
| `data record search`, `get`, `add`, `update`, `activate`, `deactivate` | records, typed by their definition and written in the fixed form; a command writes real values and needs the id, and a relative date is written by editing the file, then `data dataset check` |
| `data record append <dataset> <type> --file <json|jsonl>` | adds records to a LOG record type, a part file for each value of its `partitionBy`; an id already held is refused and nothing is written on a refusal |
| `data asset list`, `add`, `update`, `activate`, `deactivate` | assets and their sources; `add` takes `--id` or defaults it from the file name before the provider is called; `update` changes the path, source, licence and caption and never the id |
| `data dataset check [<code>]` | everything the seam refuses, hand edits too, writing each file back in its fixed form |

A definition or a field changes by command, because definitions, codes and links must stay consistent. Records change either way: a command for a few, a hand edit or a script for many. **Finish every hand edit and every script with `data dataset check`.**

## Boundary

This ref says what a dataset is, the one seam that reads it and the one folder form that holds it. It does not say how a tenant's records are stored and audited (Platform's Records and Reference Data), how a handler is registered (Analytics sources), where a bundle is deployed or whether it is public (the estate), or how a site's pages are written (the Surface language).
