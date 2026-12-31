<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/02-constructs/02-support/02-data/04-datasets.md",
        "seen": "bab87c29"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/02-support/02-data/04-datasets/",
        "seen": "023d9b20"
      }
    ]
  }
}
-->

# Datasets — one model, one seam, one folder form

**Source of truth:** the foundation's **Datasets** construct (Data · 04) and its capability chapter. Read this as the restatement; the book governs.

A dataset is a named container of record definitions, the records written to them and the files those records use, in the way a Parse app holds classes and objects. **Sample data and a tenant's own records are the same kind of thing: one model with the stores apart.** A dataset is data and its shape and nothing about who reads it. A site, a check, a report and a tenant's page are readers, and the dataset names none of them.

## Codes, places and one writer

- **A code leads with its level's codes, is unique in the organization, and is its folder's name** (`RULE.SUPPORT.APPS.358` · MUST · skill:spn-devex/build): the organization's `{org}-{purpose}` (`spn-metrics`), a platform's `{org}-{spc}-{purpose}` (`spn-dmo-insights`), an environment's `{org}-{spc}-{env}-{purpose}` (`spn-dmo-in-dev-seed`). A site's code follows the same rule (`spn-foundation-docs`, `spn-support-docs`).
- **A dataset at the shared level takes the platform's code, `{org}-{spc}-{purpose}`, and the workload is never part of it.** The same code exists in the `np` shared store and in the `prod` one, and `--workload np|prod` picks the store a command works on: `spn-dmo-insights` is one code whichever workload holds it. So a link names no repository: `dataset:{code}/{record-type}/{id}`, `site:{code}/{page}`.
- **A dataset lives in one of three places, git by default** (`RULE.SUPPORT.APPS.359` · MUST · skill:spn-devex/build): git (`data/datasets/<code>/`, reviewed in pull requests, following branches); its level's storage (`{root}/datasets/<code>/` in the level's public or private static bucket, chosen at add or import with `--expose`); or the dataset service, `DSETS`, a shipped app turned on by an app row at the level that needs it (`RULE.SUPPORT.APPS.362` · MUST · skill:spn-infra/implement). In storage or the service nothing stays in git. Only a dataset published from a repository by version has an estate row, `artifacts.{level}.datasets`; a reader names any other, and where it lives, in its own `envs/<env>.env`, and `infra config` composes its key, `{APP}_REMOTE_DATASET_{CODE}_ENDPOINTS`, and its provider: `FILES`, the dataset's files over HTTP from a static pair, or `SERVICE`, the dataset service's generated client.
- **What stays in git** is data that follows branches: workstreams, site pages, definitions, a goals catalogue. Facts that grow (metrics, a worklog, runs) may move out, each row carrying its moment, its branch and its commit.
- **Commands are the one writer in every place** (`RULE.SUPPORT.APPS.360` · MUST · skill:spn-devex/build), and one command set works over all three through the one seam and its providers, git, storage and service (`RULE.SUPPORT.APPS.361` · MUST · skill:spn-devex/build). A hand edit of a record's JSON is refused, and the `record-write` hook of `spn-devex` refuses it at the write, naming the `spnutils data record …` command; a record's Markdown body stays hand-written and checked. A move between places is `data dataset import <code> --into storage|service`, then the readers' env lines, then `remove <code> --from git`; `export <code> --out <dir>` only writes the folder form to a directory of yours.

## What a dataset holds

The states live in `support-contract-ts`, in `states/models/dataset/`, and **Support's contract holds shapes only**.

| Term | Contract term | What it means |
| --- | --- | --- |
| Dataset | `SPDataset` | `code` (in a folder, its folder's name), `name`, `description`, `datasetType`, `referenceDate`, `owner` (the id of the team that owns its repository, a `WORKSPACE_TEAM`; `add` writes it, `set --owner` changes it), `isActive`, `version`, `createdAt` and `updatedAt` (written by the commands, never by hand), and `sources` on a derived dataset, which only `data site refresh` writes |
| Dataset type | `SPDatasetType` | who changes the record types: CONTRACT, the code that names them (the service refuses a type or field change in the app; records stay editable), or CUSTOM, a person in the app. Set when the dataset is made |
| Record definition | `SPDatasetRecordDefinition` | one named group of records of one shape: `code` (the record type its records name), `name`, `description`, `definitionType`, `contract`, `layout`, `partitionBy`, `bodyFields`, `fields`, `item` (how a record stands as one line), `isActive`, and the shape's `version` and `changes` |
| Dataset record | `SPDatasetRecord` | common data's row (`id`, `isActive`, `fields`) with `recordType`, `at`, `branch`, `commit` (what a fact was recorded on) and `definitionVersion` |
| Dataset asset | `SPDatasetAsset` | one file: `id` (what a record's file field holds), `path` (may change; records do not), `media`, `source`, `licence`, `caption`, `isActive` |
| Definition type | `SPDatasetRecordDefinitionType` | `definitionType`, said by every definition: CONTRACT, its records take the State `contract` names, or FIELD, its fields are written here (`contract` is null) |
| Layout | — | how a definition's records sit on disk: ARRAY (one file), PER_RECORD (a file for each record) or LOG (append-only part files) |
| Known dataset | — | a dataset whose purpose is known to the contract, such as organization, workspace or insights, each with a folder of record States |
| Known record | `SPDatasetKnownRecord` | what a store adds to a known dataset's record: `id` and `isActive` |
| Raw value | — | a record's member as it sits on disk ([`values.md`](values.md)) |
| Dataset link | — | `dataset:{code}/{record-type}/{id}`, the code unique in the organization and leading with its level's codes |

A **definition's schema is its fields, and it names nothing outside its dataset** (`RULE.SUPPORT.APPS.319` · MUST · skill:spn-apps/implement). A CONTRACT definition names its State in `contract`, and its `fields` may be left empty because the State is its schema. For records shaped as a module's State you may also write the fields once from it (`--from-state`), with the member names as field codes, and review the definition like any other. A record names its asset by id, so a file may move and no record changes.

## A dataset stays generic

**A dataset holds record definitions of one of two types, CONTRACT or FIELD, in one of three layouts, ARRAY, PER_RECORD or LOG, and it names no purpose of its own** (`RULE.SUPPORT.APPS.344` · MUST · skill:spn-apps/implement). A definition that leaves `definitionType` out is refused, never read as FIELD. What a dataset is for is never a member of `dataset.json` (`datasetType` says only who changes its record types): a reader that needs the purpose asks for a known dataset's States.

**A LOG definition is append-only: its records live in `records/<record-type>/<part>.jsonl`, split by one `partitionBy` field, each part sorted by id, and an update or a delete of one is refused** (`RULE.SUPPORT.APPS.345` · MUST · skill:spn-apps/implement). The fold of readings older than 12 months is the one exception: it appends a monthly summary and moves the folded parts whole into the dataset's archive (decision 53-goals-and-measures-d7). A LOG record type says by its layout that it only grows, so a reader knows a closed part is final and a writer knows it may only add. Only the file store knows the form: readers ask the dataset provider, and the writer gets an append on the manage provider.

**A write to a file is atomic: the provider writes a temporary file beside it, then renames it into place** (`RULE.SUPPORT.APPS.367` · MUST · skill:spn-devex/build). The commands note the hash of each file they write on this machine, outside the dataset and never committed, which is how the check tells a command's write from a hand edit. **Two writers of one git dataset never collide: a writer holds a claim on what it writes until the write is done** (`RULE.SUPPORT.APPS.368` · MUST · skill:spn-devex/build); a second writer waits or is refused by name. **One to three records are written by `data record` commands; a larger batch, and every script or generator, writes through `data record apply` or the library** (`RULE.SUPPORT.APPS.369` · MUST · skill:spn-devex/build).

## A dataset owns its version

**A dataset carries its own `version` in `dataset.json`, as a package does in `package.json`, and a released version never changes** (`RULE.SUPPORT.APPS.372` · MUST · skill:spn-devex/build). It is semver, `1.0.0` on day 0, and is bumped and released on its own, so a fix to a docs site's words ships with no code release; a site is a dataset and holds its version the same way. `spnutils data version bump <code> patch|minor|major` writes the next version, and `spnutils data release <code>` checks the dataset and tags it `<code>@x.y.z`, refusing a version already released. A dataset in the service keeps the field on its row, and its release writes that version's static copy.

Each place has its own release command. In git, `spnutils data version bump` raises the version and `spnutils data release` releases it. In the dataset service, `spnutils data publish <dataset>` does both, by a patch unless `--minor` or `--major` is given. A field is taken out of a record type with `spnutils data definition edit <dataset> <definition> --remove-field <field> --map <from:to>`, and `spnutils data definition upgrade <dataset>` stores the older records again at the current shape; a LOG entry stays as written.

**A record type carries a shape `version`, a record names the one it was written at, and a rename or a removal carries a mapping** (`RULE.SUPPORT.APPS.373` · MUST · skill:spn-devex/build). The service stamps it as `definitionVersion`; a change with no mapping, such as `level → audience`, is refused. Git needs none: the files' history is the shape's history, and a breaking change there is a Support major with its move guide. Platform's REC reports `null`.

**The dataset service is versioned like any app** (`RULE.SUPPORT.APPS.374` · MUST · skill:spn-infra/implement): its API moves with Support's release and its build is deployed by digest. A file reaches a service dataset in two calls, and its bytes never pass through the service: `requestAssetUpload` returns a short-lived signed address, and `confirmAsset` checks the hash of what arrived. A record's file field holds the asset's id, and the service's check refuses a record naming an asset the dataset does not hold.

## Ids and nesting

**Only a list of things with identity is its own record type; a value stays inline at any depth** (`RULE.SUPPORT.APPS.346` · MUST · skill:spn-apps/implement). An organization is one record with its values inside it, and each of its lists of teams, functions or repositories is a record type. A value that grows a life of its own, once other records name it, becomes an entity and gets an `id` then.

**An entity carries a required `id` as its one key, and a value never carries one; a store adds `id` and `isActive` through `SPDatasetKnownRecord`; a pointer is `<name>Id` and a list of pointers `<name>Ids`; a site's content keeps `code` and `slug`** (`RULE.SUPPORT.APPS.347` · MUST · skill:spn-apps/implement). So a State carries only its own members, and a second key on the same thing, such as a `code` beside an `id`, is never written. Nesting is common data's own: OBJECT groups fields one level deep, MANY repeats one field (never a MANY, an OPTION, a FILE or an IMAGE), and a MANY of OBJECT is a repeating group.

## Known datasets, and a command's output

**A known dataset has a folder of record States named `{Owner}DST{Dataset}{Record}` with record-type codes `{DATASET}_{RECORD}`, one typed reader each, and is made with `spnutils data dataset add <code> --known <dataset>`; the known datasets are twelve: organization, workspace, insights, worklog, workstreams, site, help, guide, changelog, blog, custom and surface** (`RULE.SUPPORT.APPS.348` · MUST · skill:spn-apps/implement) (`RULE.SUPPORT.APPS.353` · MUST · skill:spn-apps/implement). The folder's name is the contract's, so `data dataset add <code> --known help` makes a dataset of exactly the record types of that folder; a known record type is closed, and a partner's extra data is its own record type, linked by id. The States sit in `states/saasplane/datasets/<dataset>/` of `support-contract-ts` (a partner's own in `datasets/<dataset>/` of its contract package, with its own prefix in place of `SPDST`), such as `SPDSTInsightsReportRun` with the code `INSIGHTS_REPORT_RUN`. A site, a check or a refresh reads a known dataset by its typed reader, which reads through the dataset provider and casts each record to its State, and never by opening a file. A label, an option name or a record type name uses an end user's words, never kind, item, org, entity, record, type or id (`RULE.SUPPORT.APPS.355` · MUST · skill:spn-devex/build).

The record types each known dataset registers (the source is `known-support.ts` of `support-ts`; LOG types show their `partitionBy`):

| Known dataset | Record types |
| --- | --- |
| organization | `ORGANIZATION`, `ORGANIZATION_PRODUCT`, `ORGANIZATION_PERSONA`, `ORGANIZATION_PRODUCT_PERSONA`. An organization's published legal `address` may be null |
| workspace | `WORKSPACE_PERSON`, `_FUNCTION`, `_TEAM`, `_PRODUCT`, `_GOAL`, `_KPI`, `_CATALOGUE`, `_CATALOGUE_METRIC`, `_REPO`. A goal and a KPI each name their owning function in `functionId` |
| insights (one writer) | `INSIGHTS_TEST_RUN`, `_REPORT_RUN`, `_WORK_READING`, `_KPI_READING`, `_DELIVERY_READING` (LOG, `month`), `_REFRESH` (LOG, `caller`), `_RELEASE` (LOG, `repo`), `_REPORT_FAMILY` |
| worklog (one writer) | `WORKLOG_ENTRY` (LOG, `month`; needs `at`, `branch`, `commit`) |
| workstreams (one writer) | `WORKSTREAMS_WORKSTREAM`, `_OVERVIEW`, `_PAGE`, `_DELIVERABLE`, `_DECISION`, `_CHANGE`, `_RELEASE`, `_MEASURE`, `_SAMPLE`, `_ORDER`, `_ARC`, `_ROW`, `_SUGGESTION`, `_QUESTION`, `_SHEET`, `_SHEET_ENTRY` (PER_RECORD), `_FACT`, `_CORRECTION` (LOG, `workstreamId`), `_USAGE` (LOG, `login`) |
| site | `SITE_SETTINGS`, `SITE_PAGE`, `SITE_MENU`, `SITE_PART`, `SITE_LOGIN`, and a derived site's `SITE_DERIVED_PAGE`, `_PART`, `_FILE` |
| help, guide | `HELP_ARTICLE`, `HELP_CATEGORY`, `HELP_TAG`; `GUIDE_TASK`, `GUIDE_CATEGORY` |
| changelog, blog | `CHANGELOG_RELEASE`, `CHANGELOG_AREA`; `BLOG_POST`, `BLOG_CATEGORY`, `BLOG_TAG`, `BLOG_AUTHOR` |
| custom, surface | `CUSTOM_PAGE`; `SURFACE_FEATURE`, `SURFACE_ANALYTICS_CATALOGUE`, `SURFACE_ANALYTICS_ANSWER` |

**A command's output, such as `SPAppsTestRun` or `SPDevExReportRun`, stays a raw contract apart from the dataset record that holds a reading of it, and the insights dataset composes the raw contract** (`RULE.SUPPORT.APPS.349` · MUST · skill:spn-apps/implement). The command can change its output without the dataset's readers noticing. A data section, which a page kind of an Insights site lists, asks the typed reader for the records it draws.

The worklog holds the work readings as entries that carry the moment, branch and commit they were written from, kept apart from the metrics because it grows.

**A run's detail stays outside git, and the dataset keeps only its summary** (`RULE.SUPPORT.APPS.370` · MUST · skill:spn-devex/report). Detail, such as a full run file, a log or a trace, stays on the machine where the run happened, such as a test run's `tests/.output/`, or in its level's private storage once that level is hosted. Authored and reviewed data and collected readings stay in git, within the Measure stage's sizing; tenant data is the database's.

## Nothing is deleted

**A dataset, a record definition, a field, a record and an asset go inactive and back, and none is deleted** (`RULE.SUPPORT.APPS.318` · MUST · skill:spn-apps/implement). The fold of readings older than 12 months moves them to the dataset's archive and deletes none. **A field's type is fixed once it is saved** (`RULE.SUPPORT.APPS.321` · MUST · skill:spn-apps/implement) and **a code is never reused** (`RULE.SUPPORT.APPS.322` · MUST · skill:spn-apps/implement), so whatever an outside system stored by code stays true. A link to an inactive record keeps its copy and reads as no longer available; a picker offers active records only. **A lower subject never names a higher one** (`RULE.SUPPORT.APPS.320` · MUST · skill:spn-apps/implement): a dataset never names a site, an exposure, a login or an organization.

## The seam and its providers

**Every reader reads a dataset through `ISPDatasetProvider`, and only a store that writes implements `ISPDatasetManageProvider`** (`RULE.SUPPORT.APPS.323` · MUST · skill:spn-apps/implement). Both interfaces are typed and are declared in `support-ts` beside the providers, none in the contract. `ISPDatasetProvider` holds the reads: the dataset list, a dataset's details, a schema view, a record search, an aggregate, one record, a record type's raw records and the asset list. `ISPDatasetManageProvider` extends it with every write. The two hold typed reads and typed writes and nothing else: no raw record method and no check.

| Provider | Package | What it does |
| --- | --- | --- |
| `SPDatasetProviderFile` | `support-server-ts` | reads and manages the folder form on disk, built with its `root` or `roots`; beside the interfaces it has one public method of its own, `checkDataset(code)`, which validates every file and writes each back in its fixed form (sorted by id, stable keys, `ref` stamps kept); the agent's commands, the check, the build, local development and tests use it |
| `SPDatasetProviderFetch` | `support-ts` | reads the same layout by fetch in a browser, from the folders served as they are under its `base`; it has no write |
| `SPDatasetProviderStorage` | `support-ts` | reads and writes a dataset in its level's static pair, an S3-compatible bucket, holding a text as a value |
| `SPDatasetProviderService` | `support-ts` | reads and writes a dataset the dataset service holds, through its generated client |
| `SPDatasetProviderMemory` | `support-ts`, its test door | holds files in a map, for specs |

**The public surface is the two interfaces and the provider classes, with no exported base class.** Every provider shares one engine inside `support-ts`, reached by the file provider through a package-internal entry and composed, not extended: it parses, validates against definitions, maps raw to typed, resolves relative dates, and searches, filters, sorts, groups, aggregates and pages; the dataset service compiles the same query to SQL. A provider supplies only where the text lives. **A provider adds nothing on a write**: ids are given, `isActive` is data, and no audit stamp is made. In a tenant, REC has its own service ([below](#a-tenants-own-record-types)).

**A static site only reads.** No provider in a browser keeps a change, and a write route a site's client calls is answered as one it cannot answer.

## The folder form

**A dataset is a folder of `dataset.json`, `definitions.json`, `records/`, `assets/` and `assets.json`, and a record type's file name and address segment is its code in lowercase with dashes** (`RULE.SUPPORT.APPS.324` · MUST · skill:spn-apps/implement).

```text
data/datasets/<code>/
  dataset.json        SPDataset
  definitions.json    SPDatasetRecordDefinition[]
  records/<record-type>.json            ARRAY: flat raw records sorted by id
  records/<record-type>/<id>.json       PER_RECORD: a file for each record, for one two branches change at once
  records/<record-type>/<part>.jsonl    LOG: one record a line, append only, one file for each value of partitionBy
  records/<record-type>/files.jsonl     PER_RECORD and LOG: the folder's file names, sorted, one JSON string a line
  records/<record-type>/<id>/<field>.md a long text a record's field references
  archive/records/<record-type>/        the day readings a fold moved whole out of a LOG
  assets/             the files
  assets.json         SPDatasetAsset[]: id, path, source, licence, isActive
```

`CANDIDATE` gives `records/candidate.json`; `HIR_CANDIDATE` gives the address segment `hir-candidate`, so a link reads `dataset:spn-hrg-sample/hir-candidate/hannah-weiss`. Codes stay as they are in JSON, registries and commands. A command writes the folder, and the check refuses anything outside it and any hand edit of a record file. **The check rebuilds `files.jsonl` and refuses a missing, wrong or unsorted one, and `.gitattributes` merges it by union** (`RULE.SUPPORT.APPS.354` · MUST · skill:spn-apps/implement); an ARRAY type holds none. A browser reads a folder type through this list.

A record on disk is a plain object, member to raw value ([`values.md`](values.md) has each field type's raw form). **Every record carries its `id` and `isActive`**, true or false: a file that leaves `isActive` out is refused, and the same holds for each definition, each field entry and each asset. The check refuses a missing required member, a value of the wrong raw form, an option code not among its options, a linked id its record type does not hold, an asset id not in `assets.json` or a file that does not exist, and a member the definition does not know.

## Timelines: `referenceDate` and `ref` stamps

A dataset carries the date its timeline is written against, `referenceDate` (null for none). **Write each story date as a `ref` stamp and fix the real days**: `ref-24d`, `ref+2d@10:00`, `ref-6mo`, `ref-90min`. A real day such as a holiday or a launch stays a fixed date. The mapping resolves a stamp once, before validation and before any reader sees a row, so moving `referenceDate` moves the whole timeline. With it null, `ref` reads against the real day. A tenant's datasets hold real dates and leave it null.

## Tests read through a provider

A test reads sample records only through a provider, never by importing a record file, and **treats the dataset's `referenceDate` as now**, so relative dates and screenshots are the same on every run. A dataset a test reads always sets `referenceDate`.

## Scenarios: a dataset is sized by the stories it plays

**A dataset is sized by the scenarios its journeys play, in a fixed base layer for tests and named scenario layers for the demo, covering every state, variant, empty state and role, with no minimum row count, no filler rows and no test on demo rows** (`RULE.SUPPORT.APPS.356` · MUST · skill:spn-devex/build). List what is known before writing records, the contract's fields and states, the construct's rules and the people the dataset already holds, and let each item end in a record or be left out with a reason (`RULE.DEVEX.WORKSPACE.837` · MUST · skill:spn-devex/build); a finished set to read first is `records-sample.md`, in the `spn-devex` plugin's `refs/devex/workspace/docs/templates/artifacts/data/`. The product lead writes each journey's demo scenario and cast at shape, from the partner's own domain and before any record: a happy path and one blocked or empty path.

One source holds two layers. A small fixed **base layer** serves the tests, and every row in it exists to make a named case fail once. Named **scenario layers** serve the demo, and no test reads them. The Surface site reads both, so the site, the tests and the demo use one dataset. A dataset covers what the behaviours name:

- every lifecycle state the behaviours name, and every record variant;
- lists long enough to page and to filter;
- one persona with nothing, so the empty states are real;
- edge cases: long names, many tags, other languages, dates and currencies;
- dates spread over weeks, and totals that add up;
- one login for each role, including the least privileged.

**`gen` reports a state with no record, a dangling reference, a record nothing reads and a scenario layer with no named story, and never gates on them** (`RULE.SUPPORT.APPS.357` · GUIDE). A dataset refuses a minimum row count, filler rows, tests that read demo rows, and records that change between runs.

**Asked to prepare demo data, use the `shape` skill of spn-product.** It reads the industry brief, the people page and the journeys, asks only for what is missing (the business and industry, who uses the product, the journeys the demo plays with their happy and blocked paths, and the `referenceDate`), and writes records from the partner's own domain covering what those journeys show.

## Sites are datasets; a long text is a file

**A dataset, a site type, an artifact site and its release are four constructs, each with its own contract and door** (`RULE.SUPPORT.APPS.350` · MUST · skill:spn-apps/implement). A dataset names no site, and a site type names no store. A site is never built: its datasets are released by version and copied by deploy, and the one viewer reads them live.

A site is a dataset of the site contract, in `data/sites/<code>/`; every other dataset is in `data/datasets/<code>/`, and a site and a dataset never share a code in one repository. The artifact viewer reads every dataset only through `SPDatasetProviderFetch`, live, by dataset links. A content block draws records by `::dataset{source="dataset:{code}/{record-type}" view=table|rows|grid|facts columns=… sort=… limit=… filter=… latest=CODE:DATE_CODE}`, where `latest` keeps the newest record for each value of the field `CODE`, by the date field `DATE_CODE`. A site's settings name the datasets its slots read. A Surface site's live screens call the generated client and the web seam answers it from the datasets, marks what the dataset lacks and never invents it. A login is an `SPArtifactSiteLogin` record of the site's own dataset, holding permission codes in the open; keep one least-privileged login (`RULE.SUPPORT.APPS.325` · MUST · skill:spn-apps/implement).

**A long text is a RICH_TEXT field that a record on disk holds by reference, and the seam gives it inline** (`RULE.SUPPORT.APPS.351` · MUST · skill:spn-apps/implement). In git the row carries `"file:body.md"`, or `null` for no text, and the file sits in the record's folder, named by the field's code. The check refuses a reference with no file and a file no reference names, and it never rewrites a body. A post, a step, a release or a help article is one record and its `body.md`, never a page file apart from the data.

**Before a record type is made, say what grows and what is private:** private data is never exposed as `PUBLIC`, and a dataset in storage takes the public or private bucket when it is added.

**A definition's layout is ARRAY, PER_RECORD or LOG, and text files sit in the record's folder whatever it is** (`RULE.SUPPORT.APPS.352` · MUST · skill:spn-apps/implement). A record type that two branches change at once takes PER_RECORD, one that only grows takes LOG, and a short stable list stays ARRAY. A reader through the seam sees no difference. A record file is named for its record type's code in lowercase with dashes (`RULE.SUPPORT.APPS.324` · MUST · skill:spn-apps/implement), never for a plural.

Which definition answers a module's routes is decided by code: a definition holding records shaped as a module's State takes that record type's code, and a site whose datasets define one code twice is refused. Support's OpenAPI generator writes `x-spn-record-type` on each operation, and a handler carries **no capability list**: registering a handler makes a type served and searchable.

## A tenant's own record types

An organization's custom types live in Platform's REC, its own service in its own contract and not a provider plugged into Support. It is keyed by id (`datasetId`, `recordDefinitionId`, a record's `id`) and its state is `RecRecordDefinition`; elsewhere a record is `{ recordType, recordId }`. See Platform's [Records](../../platform/modules/records.md).

## The agent's commands

The agent works on datasets through `spnutils data`, which runs on the dataset seam the sites read, so a command never writes what a site cannot read. `repo` never holds content (`RULE.DEVEX.UTILS.544` · MUST · skill:spn-devex/build). Every `data` command works on a dataset in any of its three places, and `--in git|storage|service` names the place outright (`RULE.DEVEX.UTILS.545` · MUST · skill:spn-devex/build): left out, it is `git`, this checkout's `data/`. A storage write uses the level's writer role, a service write the dataset service's private API, and a hand edit of a record's JSON is refused in every place (`RULE.SUPPORT.APPS.360` · MUST · skill:spn-devex/build).

**spnutils carries the dataset service's client, `@saasplane/client-datasets-api-ts`, as a lockstep dependency; nothing is fetched at run time.** `--in service` derives the service from the estate: the code names its level, the command reads that level's `DSETS` row, and calls the private host, which the estate derives per zone and no code writes as a literal: `datasets.internal.lc-{domain}` locally or, with `--cloud`, `datasets.internal.{domain}` over the VPN (the public read host is `datasets.{domain}`, locally `datasets.lc-{domain}`); `--workload np|prod` picks the shared store and `--env <code>` an environment's; `--endpoint` or `SPN_DATASETS_ENDPOINT` overrides it. The CLI derives; an app or a site names the live dataset it reads in its own `envs/<env>.env`. While the service is in development the private API and its console, `DSETW`, have no sign-in: the private network is the gate, and sign-in is added before any cloud deploy.

Every `dataset`, `definition`, `field`, `record` and `asset` command takes `--in` (and `--expose`, `--cloud`, `--workload`, `--env`, `--endpoint`); `<definition>` is the record type.

| Command | Does |
| --- | --- |
| `data dataset list`, `show <dataset>`, `where <dataset>` | lists the datasets, shows one with its definitions, or says which places hold it |
| `data dataset add <dataset> [--known <name>] [--name] [--description] [--reference-date]`, `update`, `activate`, `deactivate` | writes a dataset; `--known` makes exactly the record types of a known dataset |
| `data dataset set <dataset> --owner <team>` | sets the owning team, refused for a team the organization's model does not hold |
| `data dataset export <dataset> --out <dir>`, `import <dataset> --into git\|storage\|service`, `remove <dataset> --from git\|storage\|service` | writes the folder form to your directory, copies it between places and compares, or takes it out of one place (refused where no other holds it) |
| `data dataset expose <dataset> PUBLIC\|PRIVATE --in storage\|service` | publishes or hides its reads |
| `data dataset snapshot <dataset> [--out <file>]`, `restore <dataset> --file <file>` | keeps a copy and puts it back |
| `data definition add <dataset> <definition> [--from-state <State>] [--layout ARRAY\|PER_RECORD\|LOG] [--partition-by <field>]` | adds a definition; ARRAY by default |
| `data definition update <dataset> <definition>`, `activate`, `deactivate` | name, description, the line view (`--title-field`, `--fact-fields` …); `--layout` lays the records out again (`--dry-run` shows it) |
| `data definition edit <dataset> <definition> --remove-field <field> --map <from:to>`, `upgrade <dataset>` | the service only: takes fields out with where their values go, and stores older records at the current shape |
| `data field add <dataset> <definition> <field> --type <type> --label <label> [--group] [--required\|--optional] [--options] [--source <record-type>]`, `update`, `activate`, `deactivate` | a definition's fields, never a field's type |
| `data record search <dataset> <definition> [--text] [--all] [--limit]`, `get <dataset> <definition> <id>` | active records unless `--all` |
| `data record add <dataset> <definition> --id <id> --set member=value …`, `update <dataset> <definition> <id> --set …`, `activate`, `deactivate` | one record; `null` clears, a date may be a `ref` stamp, a long text takes its words or `@<path>` |
| `data record append <dataset> <definition> --file <json\|jsonl>` | adds `{ id, isActive?, …members }` records to a LOG; a held id refuses the whole write |
| `data record apply <dataset> --file <json> [--dry-run]` | one all-or-nothing batch of `{ action: ADD\|UPDATE\|APPEND\|ACTIVATE\|DEACTIVATE, recordType, id, set \| records }` |
| `data record move <dataset> <definition> --to <dataset> [--as <definition>] [--file <members>]` | moves every entry of a LOG into another dataset's LOG |
| `data record fold <dataset> <definition> [--reference-date <day>] [--undo <month>] [--dry-run]` | folds KPI reading months older than twelve into monthly readings, the day readings moving to `archive/` |
| `data asset list <dataset>`, `add <dataset> [--id] [--file] [--path] [--source]`, `update <dataset> <id>`, `activate`, `deactivate` | files and where they came from; an asset is never deleted, it goes out of use and back; an id never changes |
| `data validate [<dataset or site>]` | everything the seam refuses, hand edits and the site rules included, writing each file back in its fixed form |
| `data version bump <code> patch\|minor\|major\|x.y.z`, `data release <code> [--dry-run]`, `data publish <dataset> [--minor\|--major]` | the version: bump and release for git (the release tags `<code>@x.y.z`, from a clean tree), publish for the service |
| `data site add <code> --type <site type> --main <dataset>`, `list`, `refresh [code]`, `page add <site> --kind <page type> --id <id> --title <title>` | a site is a dataset of the site contract, so the record and asset commands work on it |

A definition, a field and a record all change by command, because definitions, codes, links and stamps must stay consistent: a few records by `add` or `update`, many by `append` or `apply --file`. The check tells a command's write from a hand edit, so a record a command has just written is no finding and a file changed by hand is refused. A dataset with a single writer, such as the workstreams dataset or the Insights readings, takes its writer's command only (`RULE.DEVEX.WORKSPACE.732` · MUST · skill:spn-devex/build). A figure a dataset draws is an asset of that dataset, listed in `assets.json` and named by its asset id.

## Boundary

This ref says what a dataset is, the one seam that reads it and the one folder form that holds it. It does not say how a tenant's records are stored and audited (Platform's Records and Reference Data), how a handler is registered (Analytics sources), where a bundle is deployed or whether it is public (the estate), or how a site's pages are written (the Surface language).
