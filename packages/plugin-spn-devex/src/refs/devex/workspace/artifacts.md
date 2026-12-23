<!-- This file states no rule of the book: it is how the agent prepares and keeps an artifact site, written from the contract's `saasplane/devex/artifact.ts` and from what `spnutils repo artifacts` refuses. The book's pages chapter holds the shape (§ The sources of a site), and this file restates it. -->
# Artifact sites — preparing one and keeping it current

An artifact site is the presentation of what a repository knows, for one kind of reader. Its source is a folder of Markdown pages and a few record files, `content/<code>/`; **the agent writes the pages, and gen builds the site**. A site is a `content/<code>/` folder that holds a `site.json`: there is no list of sites in the repository's manifest (`sprepo.json` carries no `artifacts` block). `spnutils repo artifacts` writes the source folder, builds `artifacts/` from it and checks. Nobody edits a built file: `check` finds a hand edit.

## The entry, the source and the build

```jsonc
// content/<code>/site.json
{ "mtype": "GUIDE", "expose": "PUBLIC" }     // + "language": "<name>" for a SURFACE site
```

**Each folder holds one thing.** `docs/` holds the book's seats and specs (a design language's `docs/specs/surface/languages/<name>/spdl.json`), never records, samples or pages; `data/<code>/` holds datasets only; `content/<code>/` holds sites only; `artifacts/` is what `gen` builds, kept out of git; `apps/` holds only what ships inside the app. A code is unique across `data/` and `content/` in one repository; a site's code defaults to its kind's word for the first site of that kind, a second is named, and a code never repeats the repository's name. The kind is written once, as `mtype`; every site is hosted, and `expose` (`PUBLIC` or `PRIVATE`) says who may read it. The old `type`, `audience`, `apps` and `publish` fields are gone, and `check` names each one that survives, with what replaces it.

The site's `mtype` is its kind (seven, below), the only place a kind is written, and `expose` names the built folder, `artifacts/<expose in lowercase>/<code>/`. The kind says what the agent reads and so whose words and depth; a site built from the repository's docs, a product's apps or a workstream list is told by its kind, not by a second field.

```
content/<code>/
  site.json                    the site: mtype, product (a code, or null), app (themes, layout, footer groups), seo, marketingSection,
                               and by type: pages · categories · tags · authors · picks · feed (each null when unset)
  pages/home.md                head only, mtype HOME, no body
  pages/<category>/<page>.md   a folder is a category (kebab case), a file is a page; an NN- prefix orders and is dropped
  data/categories.data.json    { "categories": [...] }   DOCS, GUIDE, HELP, BLOG
  data/tags.data.json          { "tags": [...] }         HELP, BLOG
  data/authors.data.json       { "authors": [...] }      BLOG
  assets/                      copied as is: covers/<slug>.*, images/<slug>.*
data/product/                             the repository's products as a dataset: a record for each brand in records/brands.json; pictures in assets/
data/<code>/                              any other dataset: index.json (with expose), types.json, records/, assets/ (sources.json, LICENSES.md)
<workspace>/data/saasplane/ and data/saasplane-workspace/   the company's records (org, legal, contact, policies, locale), public and private; read by every site
artifacts/<expose>/<code>/                built by gen; never edited
```

`site.json` has **no company and no address**: `product` is the code of a brand record or `null` for the default, and `seo` has no base address. **A product is not a company.** The footer's policy links are the product's own where it has them, else the company's. **A built page carries no address**: the viewer builds each page's head (title, description, canonical link, social card) from the address it is served at. A DOCS site of a book has `site.json` and no `pages/`: gen reads `docs/`. Personas are never written: gen builds them from the People table of `docs/01-purpose/` through its `Code` column, so add that column where a site cites persona codes.

## Starting a site and the loop

1. Choose the kind. 2. `spnutils repo artifacts add site <code>` writes `content/<code>/` with its `site.json` (`mtype`, `expose`, and `language` for SURFACE); `add dataset <code>` writes `data/<code>/`; `add site <code> --page <name>` adds one page from its kind's template; `repo artifacts list` names what the repository holds. 3. Write the categories, then each page into its category's folder. 4. `spnutils repo artifacts gen <code>` builds the site and refuses, naming the file to edit, what it cannot build. 5. `spnutils repo artifacts check [<code>]` says everything gen refuses, and each built file a hand edit changed. Run `gen` and `check` in the same change as any edit to a site. `--workspace <dir>` names the workspace repository whose company file is read when it is not the sibling.

## Writing a page: start from its kind's template

**A page is started from the template of its kind and never from an empty file or a copied neighbour.** The command is `spnutils repo artifacts add <site> --page <path> --kind <KIND>` (add `--template <name>` where a kind has more than one, and `--title`). It writes the head and each required section as a heading saying what goes there. `spnutils repo artifacts add --help` lists the kinds.

1. **Start it.** Run `add` with the kind the table below gives for the site's type.
2. **Read the template's `spn:template` block** before writing a word: its sections in order, each run's heading pattern and `min`, and each `divide` note. The `divide` note is how the page is cut into sections: `one` says what one section holds, `split` when to make two, `merge` when a small one joins its neighbour, `order` how they are ordered. A section's `depth`, where it has one, says how much it holds: lines, items or a block, and whether a figure is expected.
3. **Fill each heading and keep the order.** Text the template does not declare goes inside a free run, or inside the section it belongs to; it never opens a section of its own.
4. **A refit of an existing page reads the same template** and moves its text into the sections, and drops none.
5. **Close with `gen` and `check`,** as the loop above says. While you write, the write-time check reads a source page against its template and tells you, as advice and never a refusal, which section is missing, which run is short and which section is thin, so `gen` finds nothing new at the end.

| Site type | Page kinds | Template, under `docs/templates/artifacts/` unless marked |
| --- | --- | --- |
| DOCS | `DOCS_HOME` | `home-template.md` |
| | `DOCS_CATEGORY_INDEX` | `category-template.md` (a record in `categories.data.json`) |
| | `DOCS_TOPIC` | `docs/overview-template.md`; the first page of every docs site is the Concept page, drawn from `CONCEPT.md` through `docs/concept/concept-template.md`; a construct seat is `docs/constructs/construct-template.md` (from `docs/templates/`) |
| | `DOCS_SEARCH` | none: the viewer draws it |
| GUIDE | `GUIDE_HOME` | `home-template.md` |
| | `GUIDE_CATEGORY_INDEX`, `GUIDE_CATEGORY` | `category-template.md` |
| | `GUIDE_TOPIC` | `docs/guides/guide-template.md`, `docs/guides/move-template.md` (a page under `moves/`), `docs/guides/test-and-verify-template.md` (from `docs/templates/`) |
| | `GUIDE_SEARCH` | none: the viewer draws it |
| HELP | `HELP_HOME` | `home-template.md` |
| | `HELP_CATEGORY_INDEX`, `HELP_CATEGORY` | `category-template.md` |
| | `HELP_TOPIC` | `help/article-template.md` |
| | `HELP_SEARCH` | none: the viewer draws it |
| CHANGELOG | `CHANGELOG_HOME` | `home-template.md` |
| | `CHANGELOG_TOPIC` | `changelog/release-template.md` |
| BLOG | `BLOG_HOME` | `home-template.md` |
| | `BLOG_CATEGORY_INDEX`, `BLOG_CATEGORY` | `category-template.md` |
| | `BLOG_AUTHOR_INDEX`, `BLOG_AUTHOR` | `blog/author-template.md` (a record in `authors.data.json`) |
| | `BLOG_TOPIC` | `blog/post-template.md` |
| | `BLOG_SEARCH` | none: the viewer draws it |
| SURFACE | `SURFACE_HOME` | `surface/home-template.md` |
| | `SURFACE_GROUP` | `surface/group-template.md` |
| | `SURFACE_FLOW` | `surface/flow-template.md` |
| | `SURFACE_PAGE` | `surface/page-template.md`, a `<name>.surface.json` file; a sample page of an arc is `workstreams/sample-template.md` |
| | `SURFACE_SEARCH` | none: the viewer draws it |
| INSIGHTS | `INSIGHTS_HOME`, `INSIGHTS_DASHBOARD`, `INSIGHTS_REPORT`, `INSIGHTS_RUN`, `INSIGHTS_SEARCH` | none: each is a data page, whose kind lists data sections that read typed records through a known dataset's reader; the agent writes the records and never the page (`RULE.DEVEX.WORKSPACE.719` · MUST · skill:spn-devex/build) and the fill-in templates do not exist (`RULE.DEVEX.WORKSPACE.720` · MUST · skill:spn-devex/build) |
| WORKSTREAMS | `WORKSTREAMS_HOME` | `home-template.md` |
| | `WORKSTREAMS_WORKSTREAM` | `workstreams/workstream-template.md` |
| | `WORKSTREAMS_ARC` | `workstreams/arc-template.md` |
| | `WORKSTREAMS_SEARCH` | none: the viewer draws it |
| any | `COMMON_CUSTOM` | `common/custom-template.md` |
| | `COMMON_NOT_FOUND`, `COMMON_POLICY`, `COMMON_SUPPORT` | none: the viewer draws them from the site and the company's records |

Every template of the table is in this plugin's `refs/devex/workspace/docs/templates/`, a copy of the book's, so no kind has a gap. The pages that are not a site's (`CONCEPT.md`, a README, a seat chapter, a register, a workstream's plan, handover and order) have their templates in the same folder, and `writing-a-page.md` has a row for each.

After a major change to a page, read it once as its reader does, section by section and subsection by subsection: whether each holds the detail its template's `depth` asks for, and whether each figure and table earns its place. The write-time check finds a missing, short or thin section; only a read finds one that is present and says little.

## A page: the head and the body

A page opens with one head, the same form as the book's `spn:doc`, strict JSON in an HTML comment, keyed by `mtype`. A key left out takes its empty value (`null`, `[]`), so write only what you decide.

```
<!-- spn:page
{
  "mtype": "TOPIC",
  "title": "Reset your password",
  "description": "…"
}
-->
```

| `mtype` | Adds to `title`, `description`, `summary`, `keywords` | Used by |
| --- | --- | --- |
| `HOME` | nothing; no body | `pages/home.md` of every site |
| `TOPIC` | `name`, `tagCodes`, `personaCodes`, `relatedCodes` | DOCS content pages, GUIDE, HELP; a report |
| `POST` | the topic's keys, `authorCodes`, `published` (YYYY-MM-DD) | BLOG |
| `RELEASE` | the topic's keys, `version`, `published` | CHANGELOG |
| `APPROACH`, `ARC` | `code` | a workstream's approach page, an arc page |
| `SURFACE_PAGE` | `tree`, a file under the page's `assets/trees/` | a sample page of an arc's sample set, a Surface page |

Gen derives and you never write: `code` and `slug` (the file name), `categoryCode` (the folder), `language` (the company's locale), `name` (the title when null), `updatedAt` (the file's last commit), `publishedAt` (`published`, else `updatedAt`), the cover and banner (from `assets/`), the reading time, and the built page's `mtype`.

**The body is Markdown in the one dialect the book is written in** (`docs/blocks.md` holds each block's one spelling): headings, paragraphs, lists, quotes, tables, code, images and rules are Markdown; every other block is a colon container (`:::records`, `:::panel[Title]{…}`, `::::tabs`), a leaf directive (`::video[Title]{src=…}`) or a fence (`dg`, `ext`, `chart`, `tree`, `json inspect`). One reader, `support-ts` `utils/markdown.ts`, reads it for gen, the showcase and the viewer, and gen refuses an unread spelling with its file and line. A mermaid fence is refused and names `dg`; the old `:::KIND {json}` containers and the `catalog`, `next` and tilde `tabs`, `group` and `fold` fences are retired. A callout is `> [!NOTE]`, `TIP`, `IMPORTANT`, `WARNING` or `CAUTION`, a figure row is FACTS and a chart is ANALYTICS. A site's one band is `marketingSection` in `site.json`. The table at the end of this file says which block to reach for.

Rules every type shares:

- A page's address is its category slugs from the top, then its slug; a category's own page stands at the category's address. `search`, `tag`, `author`, `categories`, `tags`, `authors` are reserved and never a slug.
- **Links** are site-relative addresses with a leading `/`; another site is `site:<code>/<path>`; outside is a full URL. **Assets** are paths from the site's folder with no leading `/` (`assets/images/mark.svg`). Moving a page or changing a slug changes its address: rewrite every link in the same change.
- Words are the reader's: plain sentences, no repository path or book id on a visitor's or a user's page.

## The site kinds

Each gives what the site is prepared from, its page heads, its data files and its menu.

- **DOCS** (`type` REPOSITORY, INSIGHTS or PRODUCT): a book, a stack's or a product's docs, a repository's reports. A book's pages are `docs/` read by one map and need no `pages/`; a site with its own pages (reports) writes TOPIC pages and keeps its numbers in `content/insights/data/`. Data: categories. Menu: RAIL, RESOURCES, SEARCH, THEME, COPY_LINK.
- **GUIDE** (REPOSITORY): tasks, each named as the task, from `content/guides/pages/<category>/<guide>.md`. TOPIC pages. Data: categories, personas from the People table. Menu: RAIL, a group for each category.
- **HELP** (PRODUCT, `audience` USERS): a product's help centre, written in the product's platform repository from its screens and behaviours; a behaviour is not help, an article answers one question in the reader's words. TOPIC pages. Data: categories, tags. Menu: TOPNAV.
- **CHANGELOG** (REPOSITORY or PRODUCT): what each release changed, newest first, from `docs/releases/versions/<version>.md`. RELEASE pages. `site.json` carries the `feed`. Menu: TOPNAV, an item for each release.
- **BLOG** (COMPANY, `audience` VISITORS, never private): what the organization ships and why. POST pages with `authorCodes` from `data/authors.data.json`. Data: categories, tags, authors; `feed`. Menu: TOPNAV, theme MARKETING.
- **WORKSTREAMS** (WORKSTREAMS, private): the team's work. `content/workstreams/site.json` has the shared core only; pages come from each workstream's `approach.md` (APPROACH) and `arcs/<arc>/arc.md` (ARC). An arc's sample set is `arcs/<arc>/samples/<set>/` with `pages/NN-<page>.md` (SURFACE_PAGE, built as page kind SAMPLE), `assets/trees/<page>.tree.json`, and in a language arc the draft `spdl.json`. Folders under `pages/` are content groups; there is no area file, no nav file and no HTML. An IDEATE or follow-ups arc with no `arc.md` has no side bar entry. A sample page is drawn full page.
- **SURFACE**: an ordinary content site whose pages are written, never built by a generator. `site.json` names one design language (`language`) and the site may read one dataset or several. The agent writes the pages from the templates home, group, flow and page; a page is Markdown that may hold `::surface-preview{page=… records="dataset:…"}`, or a surface page, a whole screen written as `<name>.surface.json` (`kind: "SURFACE"`, `title`, `description`, `page`, `records`). For each app the site holds one sidebar group of three parts, Overview, Flows and Screens (only the base site groups by catalogue category); a screen names a page key and the app, and generation fills its kind, records and frame from the app's symbol file and the module's `PAGE` entry. The design language is a spec in `docs/specs/surface/languages/<name>/spdl.json` and holds no samples file and no dataset field. Screens are drawn into `artifacts/` and never saved in `content/`.

## Which sites are private

A site is private when its words are for the team: Platform's and Support's docs, Platform's guides and surface, the reports and the workstreams. A product's help, a blog and a changelog are public; Foundation builds all its sites public. `expose` is the site's own, in its `site.json`, and the built folder follows it.

## Adding and moving

A page: write the file in its category's folder, `gen`, `check`. A category: a record in `categories.data.json` (code, slug, label, `parentCode`, description) and its folder. Moving a page: `mv` the file with its category folder and rewrite every link to it, `gen`. A product: a brand record in `data/product/records/brands.json` and `product` set to its code in `site.json`; a missing product record is refused, naming its path.

## Figures and surface previews

A figure is a `dg` fence, and gen places the SVG the drawer made. An AUTHORED figure, one no `dg` kind draws, is an SVG you put in the site's figure folder and place with an image line; it is never a MAP standing in for it. A DIAGRAM block names the drawn SVG at `assets/figures/<page code in lowercase>/<name>.svg` and holds its `diagram` spec; the root `<svg>` carries `data-spec-hash`, the first 12 hex characters of the SHA-256 of the spec as sorted-key JSON. Draw it with `spn-devex docs figure draw <spec.json>`; a missing file or a stale hash is refused. A screen is a SURFACE_PREVIEW container whose cases are each `{ "key", "title", "url": "assets/trees/<file>.tree.json", "tree": null }`: `url` names a file of the site, `tree` stays null, and a case that names no file is refused. A tree's page kind and a Surface page's `pageKind` are read against the catalogue.

## What gen refuses and check says

`gen` refuses, naming the page or file, and writes nothing. `check` says all of that and then what a hand edit changed.

| Message holds | Meaning, and the mend |
| --- | --- |
| the company dataset is not there | clone the workspace repository beside this one, or pass `--workspace` |
| the product record is not there | write the brand in `data/product/records/brands.json` |
| a page head does not read, or its `mtype` is no head of this type | mend the head's keys |
| a category held twice, in a cycle, or with no parent | mend `categories.data.json` |
| `'<slug>'` is a reserved word; two addresses alike | rename the file |
| an author, tag or persona code that is in no data file | add it or fix the code |
| the link reaches no address; an asset leaves the site or is no file | fix the link or the path |
| a figure names no file, or its hash is stale | draw and stamp the figure again |
| a SURFACE_PREVIEW case names no file of the site, or its tree is no surface tree | write the case as a `url` to a tree file under `assets/trees/` |
| a Surface page's `pageKind`, or a tree's category, is not in the catalogue | fix the name to the catalogue's |
| an ANALYTICS block's answers file is missing or does not read | write the file the block names |
| an arc with no `arc.md` is linked from the plan | write the arc page, or drop the link |
| a built file differs from a fresh run | run `gen`; never edit `artifacts/` by hand |

## Keeping a site current

- **As docs change.** A site prepared from a doc is rebuilt in the same change as the doc: `gen`, `check`.
- **As an app changes.** A HELP site's articles about a changed screen are refreshed in the same change.
- **As a release ships.** The release's record goes to `docs/releases/versions/<version>.md` and, where a CHANGELOG is listed, its RELEASE page to `content/changelog/pages/releases/`; then `gen` and `check`, so the feed re-sorts.
- **As a workstream moves.** The approach and arc pages are the workstream's own files; `gen` rebuilds the site from them.

## The content blocks

The content blocks a source page writes, from the contract's `SPContentBlockType`, each in the one spelling `docs/blocks.md` gives it. The arrangement blocks (PANEL, CARD, TABS, ACCORDION, ARRANGE, FEATURE) are written in the body too; PANEL takes over CONTAINER, CARD and WIDGET, so a box that leads somewhere is a panel with `frame=card` and an `href`.

| Block | Use it for |
| --- | --- |
| HEADING | a section title; `id` is its anchor, `level` 1 to 6 (2 to 4 carry the copy link and the rail entry) |
| PARAGRAPH | a run of text, with strong and link parts |
| LIST | bullets, numbered steps, arrows or a checklist |
| QUOTE | a quotation with its speaker (`speaker`, `speakerUrl`) |
| CALLOUT | a note, a warning or a breaking change the reader must not miss: NOTE, TIP, IMPORTANT, WARNING or CAUTION |
| FACTS | labelled facts: a record's head, a few badges under one label |
| CODE | a code listing in one language, with a path, marked lines or a fold |
| DIFF | before and after of a code or file change |
| COMMAND | one command a line with its result under it; `run=claude` marks a step asked of the agent |
| TREE | a file tree |
| JSON | a data sample, or a file's content |
| TABLE | rows and columns that compare or list |
| IMAGE | one picture, with its alt text |
| VIDEO | a film, with a poster |
| AUDIO | a recording |
| FILE | a file to download |
| GALLERY | several pictures to browse |
| DIAGRAM | a drawn figure: its spec and its SVG file, or an AUTHORED asset |
| SURFACE_PREVIEW | a screen of the product from its tree files, with a case selector and numbered notes |
| ACCORDION | detail a reader opens, a long table folded |
| ITEMS | a set of things as rows, a grid, a table, facts or a pager, each with a title, a line, facts and a link |
| PANEL | a named set with its head, description and count, or a card that leads somewhere |
| CARD | one thing marked by its state, with an `accent` |
| TABS | whole alternatives, or one block in several forms |
| ARRANGE | two or three columns side by side |
| FEATURE | words, items and a call, at the top of a page |
| ACTIONS | buttons and links that go somewhere |
| ANALYTICS | a chart or a figure drawn from an answer, `block` an `SPAnalyticsBlock` |
| DIVIDER | a rule between sections |
| HTML | a rare embed no other block covers |
| MARKDOWN | text kept as a Markdown file, read from its `url` |
| EXTENSION | a block of an app's own kind; here the four `DEVEX.WORKSTREAM_*` blocks |

- **An icon is any lucide name**, in any spelling; a name lucide lacks is refused by `repo artifacts check`.
