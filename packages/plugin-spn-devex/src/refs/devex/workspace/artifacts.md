<!-- This file states no rule of the book: it is how the agent prepares and keeps an artifact site, written from the contract's `saasplane/devex/artifact.ts` and from what `spnutils repo artifacts` refuses. The book has no artifact-site chapter yet; when it has, this file restates it. -->
# Artifact sites — preparing one and keeping it current

An artifact site is the agent's presentation of what a repository knows, for one kind of reader: page files of blocks, in the shape its type takes. A person lists a site once as an entry in the repository's manifest (`sprepo.json` today); the agent does the rest. `spnutils repo artifacts` writes the folder and the generated files and checks; **the agent writes every page**, and a viewer draws them.

## The entry and the folder

```jsonc
// the manifest's "artifacts": { "sites": [ … ] }
{ "mtype": "GUIDE", "code": "guides", "type": "REPOSITORY", "audience": "DEVELOPERS", "apps": null, "expose": "PUBLIC", "publish": null }
```

`mtype` is the site's type (six, below). `type` is what it covers and so what the agent reads: `REPOSITORY` (the repository's own docs), `PRODUCT` (a product's apps, named in `apps`, which is null for every other type), `WORKSTREAMS`, `REPORTS`, `COMPANY`. `audience` is who reads it (`DEVELOPERS`, `USERS`, `VISITORS`) and so whose words and depth. `expose` is `PUBLIC` or `PRIVATE` and names the folder: `artifacts/<expose in lowercase>/<code>/`. `publish: null` keeps a site on the machine.

```
artifacts/public/<code>/
  spn.devex.artifact.site.json     the site: mtype, product, org, app (layout, nav, theme), seo
  data/                            categories.data.json (every type) · site.data.json (every type; a feed on CHANGELOG, BLOG)
                                   tags.data.json (HELP, BLOG) · authors.data.json (BLOG)
                                   written by `gen`, never by hand: urls · areas · pages · search (+ workstreams, workstream)
  pages/home.page.json             the home; every other page in the folder of its category
  assets/                          every file a page shows: logos, images, figures, surface trees
```

## Starting a site and the loop

1. Write the entry. 2. `spnutils repo artifacts add <code>` writes the folder from the type's defaults (it refuses a code with no entry and a folder that exists; it never writes into one). 3. Write the categories, then each page into its category's folder, then the nav as paths, then `site.data.json`; fill `org` in the site file (`check` says it is missing). 4. `spnutils repo artifacts gen <code>` writes the four generated files and refuses, naming each fault, before it writes anything. 5. `spnutils repo artifacts check [<code>]` says everything `gen` refuses, and the stale; it exits 1 on any finding. Run `gen` and `check` in the same change as any edit to a site.

The rules every type shares:

- A page's `code` is in capitals, unique in its site, fixed once saved. Its file is the code in lowercase with hyphens, `<code>.page.json`, in the folder of its category (`billing/invoices/`; categories nest by `parentCode`). `home.page.json` is the only home; its category is `ROOT`, as a page that stands alone at the top. `ROOT` and `HOME` are reserved. The slug (`standards-core`) makes the address and may change; the file never moves for it.
- A page's address is its category slugs from the top, then its slug. A category's OVERVIEW page (DOCS) stands at the category's own address (`/pipeline/`), one OVERVIEW to a folder. `search`, `tag`, `author`, `categories`, `tags`, `authors` are reserved and never a slug.
- **Links** are site-relative addresses with a leading `/`, each registered in `data/urls.data.json`; another site is `site:<code>/<path>`; outside is a full URL. **Assets** are file paths from the site's folder with no leading `/` (`assets/logo.svg`). Moving a page or changing a slug changes its address: rewrite every link and nav entry to it in the same change.
- **Only a WORKSTREAMS site holds areas.** Every other type groups pages by category folders; an `areas/` folder in one is refused.
- Every page is read by its site's own page type, picked by `mtype`: the page file's `mtype` is a kind of that type (below), and each kind carries its own fields beside the shared ones (`code`, `slug`, `name`, `status`, `categoryCode`, `language`, `title`, `description`, `tagCodes`, `authorCodes`, `keywords`, `subtitle`, `fields`, `restates`, `body`). Copy the shape from a sample; a field left null is written null.
- Words are the reader's: plain sentences, no repository path or book id on a visitor's or a user's page.

## The six types

Each step gives what the site is prepared from, its page kinds in order, the blocks each takes, its data files, its menu and its site file. A sample folder holds the type's site file and pages copied from an invented organization, Brightpath; change every name and fact, keep the shape. Samples are at `artifacts/samples/<type>/`; they are pages only (the generated data files, the logos and the large media are left out). **A page kind the agent writes by hand has a Markdown template, read before the page is written** (`RULE.DEVEX.WORKSPACE.621` · MUST · skill:spn-devex/report): every site's HOME at `docs/templates/artifacts/home-template.md`; HUB, OVERVIEW and REPORT at `.../artifacts/docs/`; ARTICLE at `.../help/`; RELEASE at `.../changelog/`; POST at `.../blog/`; WORKSTREAM, ARC and SAMPLE at `.../workstreams/`, each `<kind>-template.md`. A SEAT or a GUIDE page copies its doc, so its template is the doc's own, under `templates/docs/`, in the folder named for its seat. A template opens with **Head**, the fields the site's page unit draws and never a block, then **Collect**, what to read or run and what each output gives, then **Body**, each part with what feeds it, its blocks and whether it carries a heading; the sample is the finished example.

### DOCS

A book, a stack's or a product's docs, a repository's reports.

- **Prepared from** `CONCEPT.md` and `01-purpose/` (the hub), `02-constructs/<domain>/` (an overview page for each domain, then each seat file), `04-capabilities/` (the construct's chapters), and the report skill's measures (a REPORTS site). `type` is `REPOSITORY` or `REPORTS`.
- **Page kinds:** `HOME` (written by `add`: a short landing); `HUB` (the page a reader opens first, one a repository, from the root README and concept); `OVERVIEW` (one reading path, a domain's or a journey's, in reading order, at its category's address); `SEAT` (one doc copied word for word; `variant` is the doc's kind, `docStatus` its state; `readers` and `lenses` fill the head); `REPORT` (true of one day: `reportType` AUDIT, CODE, COVERAGE, DOCS or TESTS and `measuredAt`; the report skill writes it, one page for each type at `pages/reports/<type>.page.json`, which each run of that type writes again).
- **Blocks:** HUB: FACTS, CALLOUT, ARRANGE, GRID of CARDs and CARD_WIDGETs, PANEL, ACTIONS, ITEMS. SEAT: HEADING, PARAGRAPH, TABLE, CODE, JSON, TREE, DIFF, CALLOUT, DIAGRAM, SURFACE_PREVIEW, EQUATION. OVERVIEW: PARAGRAPH, LIST, DIAGRAM, TABS, ACCORDION. REPORT: HEADING, PARAGRAPH, FACTS, ANALYTICS, TABLE, CALLOUT, LIST. A report keeps one outline in HEADING blocks: `## Summary` (the verdict, FACTS or an ANALYTICS block where an answers file feeds the measure, then a CALLOUT of the top gaps), `## Findings` (a `###` TABLE for each of the type's own axes, one axis per table, a chart above its table where one draws it: coverage Repository · Apps · Packages; tests By tier first; audit By area and Plugins first; code By layer and By rule group first; docs Standards · Status · Rules), `## Records` (LIST, one item per file, each saying who decides, never a table), `## Measured` (`### Scope`, `### Measure again`, `### Not looked at`, each a LIST) and `## Recommendations` (`### Agent closes`, `### Closes and flags`, `### Needs you`, each a LIST); a section with nothing in it is left out.
- **Data:** categories, site. **Menu:** RAIL, theme RESOURCES, tool actions SEARCH, THEME, COPY_LINK. The nav: Home, the site's own pages (hub, concept), then each domain a SECTION whose first entry is its overview as "Overview" and whose children are groups (a group with no entries becomes a link); icons on the top level only; a nav entry for `/` is required.
- **Site file and samples:** `artifacts/samples/docs/spn.devex.artifact.site.json`; hub `pages/hub.page.json`; seat with a figure and every code block `pages/pipeline/pipeline-stage.page.json` (figure `assets/figures/pipeline-stage/move.svg`); seat with a screen `pages/pipeline/candidate-card.page.json` (trees `assets/trees/`); report `pages/reports/tests-2026-12-01.page.json`.

### GUIDE

Tasks, each named as the task.

- **Prepared from** `docs/05-guides/<category>/NN-<guide>.md`, each guide in its category folder; the guide's head gives its outcome, level and minutes. `type` is `REPOSITORY`.
- **Page kinds:** `HOME` (doors to the categories); `GUIDE` (one task, copied word for word; `readers` fills the For line).
- **Blocks:** PARAGRAPH, LIST (numbered steps), COMMAND, CODE, DIFF, JSON, TREE, CALLOUT, FILE (a file the reader downloads).
- **Data:** categories, site. **Menu:** RAIL, RESOURCES, SEARCH, THEME, COPY_LINK; Home, then a group for each category with its guides in the order a newcomer meets them.
- **Samples:** `artifacts/samples/guide/` — site file, `pages/home.page.json`, `pages/pipelines/create-a-pipeline.page.json` (COMMAND, CODE), `pages/start/import-your-candidates.page.json` (FILE; its `assets/files/` file).

### HELP

A product's help centre, for the people who use it.

- **Prepared from** the product's screens and behaviours, personas, plans and contacts, and `07-help/<category>/<topic>.md` where it exists; `type` is `PRODUCT` with `apps` naming the web apps, `audience` is `USERS`. Written in the product's platform repository. A behaviour says what the product does for the people who build it: it is not help; an article answers one question in a reader's words.
- **Page kinds:** `HOME` (search and the categories); `ARTICLE`. A category has its own page drawn from its record (its description is its lead); categories nest (`candidates/importing/`).
- **Blocks:** PARAGRAPH, LIST (steps), CALLOUT, IMAGE, VIDEO, ACCORDION, MARKDOWN.
- **Data:** categories, tags, site. **Menu:** TOPNAV, RESOURCES, SEARCH, THEME; the main menu holds a group for each category and an item for Tags.
- **Samples:** `artifacts/samples/help/` — site file, `pages/account/reset-your-password.page.json`, `pages/candidates/move-a-candidate.page.json` (VIDEO, IMAGE, ACCORDION; its image in `assets/images/`; the video file is left out).

### CHANGELOG

What each release changed, newest first.

- **Prepared from** `06-releases/<version>.md`, one note per version, written from the release's pull request; a release writes its page (below). `type` is `REPOSITORY` or `PRODUCT`.
- **Page kinds:** `HOME` (the latest releases); `RELEASE` (one version: what changed, for whom, what to do).
- **Blocks:** HEADING, LIST (one line per change), CALLOUT (a breaking change and its move), CODE, DIFF (a before and after), IMAGE.
- **Data:** categories, site with its **feed** (`title`, `description`, `size`, the newest pages first). **Menu:** TOPNAV; no side bar: an item for each release, newest first (the nav changes with each release).
- **Samples:** `artifacts/samples/changelog/` — site file, `pages/releases/v2-3-0.page.json` (DIFF, IMAGE, CALLOUT; its image in `assets/images/`).

### BLOG

What the organization ships and why, for anyone.

- **Prepared from** `08-posts/<category>/<date>-<post>.md`, drawing on the releases and the workstreams; `type` is `COMPANY`, `audience` `VISITORS`, never a private site. Written in the organization's workspace repository.
- **Page kinds:** `HOME` (the newest posts); `POST` (its author in `authorCodes`; every code must be in `data/authors.data.json`).
- **Blocks:** PARAGRAPH, QUOTE, CALLOUT, IMAGE, GALLERY, VIDEO, AUDIO, LIST, HTML.
- **Data:** categories, tags, authors, site with its feed. **Menu:** TOPNAV, theme MARKETING; groups for the categories, items for Authors and Tags.
- **Samples:** `artifacts/samples/blog/` — site file and three posts (QUOTE and VIDEO; AUDIO and GALLERY; GALLERY and HTML). Their cover images and media files are left out.

### WORKSTREAMS

The team's work: an area for each workstream.

- **Prepared from** each workstream's folder (its records, approach and arcs; its `notes/` are never drawn) by the workstream commands. `type` is `WORKSTREAMS` (the entry's `mtype` must be `WORKSTREAMS` too), private (`expose: PRIVATE`), `publish: null` or review copies only.
- **Page kinds:** `HOME` (every workstream by status); `WORKSTREAM` (a workstream's home: its approach, arcs, progress and open questions); `ARC` (`arcType` and, for a build arc, `arc`); `SAMPLE` (a design language's samples page).
- **Areas:** an area for each workstream (`areas/<workstream folder>/` with `spn.devex.artifact.site.area.json`: `code` equal to its folder, `path` its parent's path plus its code, `title`, `nav`, `parentCode`), and a sub-area for each design language's samples, with its own pages, nav and `assets/`. An asset or a tree sits in its own area's `assets/`, never another's.
- **Blocks:** the four `EXTENSION` blocks with `kind` `DEVEX.<NAME>` and `data.mtype` `<NAME>`: `WORKSTREAM_INDEX` (top home only), `WORKSTREAM_ARCS`, `WORKSTREAM_PROGRESS`, `WORKSTREAM_QUESTIONS` (the last two take `arcType` and `arc`, null for the whole workstream; QUESTIONS also `ids` and `status` OPEN or ALL). A block names no workstream and copies no card's words; it reads its area's generated `data/workstream.data.json`. Samples use SURFACE_PREVIEW and FILE.
- **Data:** categories, site, and `gen` writes `data/workstreams.data.json` and each area's `data/workstream.data.json` from the records; `gen` refuses a workstream with no area.
- **Menu:** RAIL; a workstream's rail replaces the site's inside its area.
- **Samples:** `artifacts/samples/workstreams/` — site file, the home, an area file and its home and an arc page, and a sub-area with its area file and a page of SURFACE_PREVIEW (its trees).

## Adding and moving

A page: write the file in its category's folder, add its nav entry, `gen`, `check`. A category: a record in `categories.data.json` (code, slug, label, `parentCode`, description) and its folder. Moving a page: `mv` the file with its category folder, fix `categoryCode` and every link, `gen`. A WORKSTREAMS area or sub-area: a folder under `areas/` or the parent area's `areas/` with its area file; moving an area changes its assets' paths, rewritten in the same change.

## Figures and their hash

A DIAGRAM block holds the `diagram` spec and a `url`, the drawn SVG at `assets/figures/<page code in lowercase>/<name>.svg`. The root `<svg>` carries `data-spec-hash`: the first 12 hex characters of the SHA-256 of the `diagram` written as JSON with its keys sorted at every level, no spaces, every null field written. Draw the spec with `spn-devex docs figure draw <spec.json>` (null fields removed), place its `<svg>` in the file and stamp the hash. Change the spec and the file goes stale: `gen` refuses a missing file and a hash that no longer matches. Each kind needs its body: MAP, CHAIN, FLOWCHART, ENTITIES `boxes`; SEQUENCE `boxes` and `links`; SYSTEM `layers`; SKELETON `frame` or `views`. SVG only. Sample: `artifacts/samples/docs/assets/figures/pipeline-stage/move.svg`.

## Surface previews

A screen is a SURFACE_PREVIEW block whose `cases` are each `{ key, title, url }`, never an inline `tree` on a site. `url` is a path from the site's folder to a file in the page's own area's `assets/`, named `<kind>-<case>.tree.json` in lowercase with hyphens, where `<kind>` is a kind of the surface catalogue and `<case>` one of that kind's cases, the case `key` being that case's name. The file is a surface tree and must read as one. Samples: `artifacts/samples/docs/pages/pipeline/candidate-card.page.json` and its `assets/trees/`.

## What gen refuses and check says

`gen` refuses, naming the page or file, and writes nothing. `check` says all of that and then what has gone stale.

| Message holds | Meaning, and the mend |
| --- | --- |
| the site's folder does not exist; the site has no site file | run `add`; write the site file |
| `spn.devex.artifact.site.json:` or a page `:` followed by field issues | a field is missing or wrong, or the page's `mtype` is no kind of this type: mend the field |
| the area folder has no area file; its code is not its folder's name; its path is not its parent's path and its code | fix the area file (WORKSTREAMS only) |
| a `<TYPE>` site holds no areas | move the pages under category folders; delete `areas/` |
| `data/<name>`: the site's type takes this file and it is not there | write the data file the type takes (tags for HELP and BLOG, authors for BLOG) |
| a category held twice; sits in a parentCode cycle; names a parentCode that is no category | mend `categories.data.json` |
| `'<slug>'` is a reserved word | rename the slug |
| the file is named X and its code names Y; the page's folder is X and its category is Y; its category is not in `categories.data.json`; HOME is in category ROOT, or is not `home.page.json` | rename or move the file, or fix `categoryCode` |
| an OVERVIEW at ROOT; a second OVERVIEW in a folder | one OVERVIEW to a category folder |
| the author code is not in `data/authors.data.json` | add the author or fix the code |
| two addresses alike | two pages share a path: change a slug |
| the link `'…'` reaches no address (a page or a nav) | fix the link to a registered address |
| the asset leaves the site's folder, is no file, or sits in another area's `assets/` | fix the path; keep an asset in its own area or the site's |
| a figure names no file, its file is no file, has no `data-spec-hash`, or is stale | draw and stamp the figure again |
| the DIAGRAM block does not read, or holds no body for its kind | write the body its kind needs |
| a case carries a tree; holds neither a url nor a tree; the tree is no path, leaves the folder, is no file, sits outside its area's `assets/`, is no surface tree | write the case as a `url` to a tree file in the right folder |
| the block kind names no workstream block; its `data.mtype` differs from its kind; WORKSTREAM_INDEX is not on a top page, or another block is on one | fix the block |
| the workstream has no area | add `areas/<workstream folder>/` with its area file |
| org is not filled in; the site file's `mtype` differs from its entry | fill `org`; make the two agree |
| no nav entry reaches the page; a file in `assets/` no page uses | add the entry; use or delete the file |
| the tree file is not named `<kind>-<case>.tree.json`; its name starts with no kind of the catalogue; the catalogue holds no such case; the case key differs from the file's | rename the file or the key to the catalogue's names |
| it restates a doc that is no file, or whose hash moved | read the doc again, update the page, write the doc's new hash |
| the generated file is missing or differs from a fresh run | run `gen` |
| no entry of the artifacts list names this site folder | list the site or remove the folder |

## Keeping a site current

- **As docs change.** A page prepared from a doc lists it in `restates`: `[{ "path": "docs/…md", "seen": "<git hash-object of the doc>" }]`, the full 40 characters. A change to a doc is the same change that refreshes the page that restates it, its nav entry and its `seen`; `check` lists each page whose doc moved. Never refresh `seen` without re-reading.
- **As an app changes.** A HELP site's articles about a changed screen are refreshed in the same change.
- **As a release ships.** The release's note goes to `06-releases/<version>.md` and, where a CHANGELOG is listed, its `RELEASE` page `pages/releases/v<major>-<minor>-<patch>.page.json` (code `V<major>_<minor>_<patch>`) with its nav item, newest first; then `gen` and `check`, so the feed re-sorts.
- **As a workstream moves.** `gen` rewrites the two workstream data files from the records; the area's pages are written from the same records.

## The content blocks

All 33 `SPContentBlockType` members, grouped as the contract groups them.

| Block | Use it for |
| --- | --- |
| HEADING | a section title; `id` is its anchor, `level` 1 to 6 (2 to 4 carry the copy link and the rail entry) |
| PARAGRAPH | a run of text, with strong and link parts |
| LIST | bullets, numbered steps, arrows or a checklist |
| QUOTE | a quotation with its source |
| CALLOUT | a note, a warning or a breaking change the reader must not miss |
| EQUATION | a formula the page explains |
| FACTS | labelled facts: a record's head, a few badges under one label |
| CODE | a code listing in one language |
| DIFF | before and after of a code or file change |
| COMMAND | a command the reader types |
| TREE | a file tree |
| JSON | a data sample, or a file's content |
| TABLE | rows and columns that compare or list |
| IMAGE | one picture, with its alt text |
| VIDEO | a film, with a poster |
| AUDIO | a recording |
| FILE | a file to download |
| GALLERY | several pictures to browse |
| DIAGRAM | a drawn figure: its spec and its SVG file |
| SURFACE_PREVIEW | a screen of the product from its tree files, with a case selector and numbered notes |
| TABS | the same thing in alternative forms (per tool, per language) |
| ACCORDION | answers a reader opens one at a time |
| ARRANGE | stands its children in a row or a stack and paints nothing |
| PANEL | a framed region with a title |
| CARD | one box with a title and body |
| CARD_WIDGET | a product-style card with a picture, price or action |
| ITEMS | a list of doors or rows, each with a title, a kicker and facts |
| FEATURE | a landing block: an eyebrow, a title, text and actions |
| ACTIONS | buttons and links that go somewhere |
| DIVIDER | a rule between sections |
| HTML | a rare embed no other block covers |
| MARKDOWN | text kept as a Markdown file, read from its `url` |
| EXTENSION | a block of an app's own kind; here the four `DEVEX.WORKSTREAM_*` blocks |
