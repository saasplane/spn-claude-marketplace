<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md",
        "section": "Site sources",
        "seen": "bc50504c"
      }
    ],
    "decisions": [],
    "files": null
  }
}
-->

<!-- This file states no rule of the book: it is how the agent prepares and keeps an artifact site, written from the contract's `saasplane/devex/artifact.ts` and from what `spnutils artifacts` refuses. The book's pages chapter holds the shape (§ Site sources), and this file restates it. -->
# Artifact sites — preparing one and keeping it current

An artifact site is the presentation of what a repository knows, for one kind of reader. **A site is a dataset of the site contract**, kept in `data/sites/<code>/`, and **the agent writes records, and the site draws itself from them** (`RULE.DEVEX.WORKSPACE.725` · MUST · skill:spn-devex/build). There is no list of sites in the repository's manifest (`spn.devex.repo.json` carries no `artifacts` block): the sites are the folders of `data/sites/`. `spnutils data site` starts and checks the site's dataset, `spnutils data record` and `data asset` write its records, and nothing is built: the viewer compiles a site from its site dataset and the datasets its settings name, each served as its checked folder. A Docs or a Surface site names its `source`, and `spnutils data site refresh <code>` writes its derived records from it; `data validate` refuses a derived site whose sources changed since its refresh. Every `data` command works on a dataset in any of its three places, and `--in git|storage|service` names the place outright (`RULE.DEVEX.UTILS.545` · MUST · skill:spn-devex/build); without it the command finds the dataset from the workspace's env lines, and `git` is this checkout's `data/`.

## The entry, the source and the build

**Each folder holds one thing.**

```text
docs/                  the book, unchanged (the design languages in docs/specs/surface/languages/)
data/sites/<code>/     one folder for each site, a dataset of the site contract
data/datasets/<code>/  every other dataset: the site's items, the organization, the workspace, insights, an app's samples
```

`docs/` holds the book's seats and specs, the drawings of its `dg` blocks in `docs/assets/figures/<hash>.svg` and its pictures in `docs/assets/images/`, and never records, samples or pages; `data/sites/<code>/` holds a site and no items dataset; `data/datasets/<code>/` holds every other dataset; nothing is built; `apps/` holds only what ships inside the app. The folders `content/` and `data/product/` are gone, and a product's brand is a record of the organization's dataset.

**A site keeps its code, and a site and a dataset never share a code in one repository** (`RULE.DEVEX.WORKSPACE.721` · MUST · skill:spn-devex/build). A site's bundle path, its addresses and every estate deployment row name its code, so the folder it sits in changes none of them. A site's code defaults to its type's word for the first site of that type, a second site of the type is named, and a code never repeats the repository's name.

**A site has two levels of type, the site's `siteType` and the page's `pageType` within it** (`RULE.DEVEX.WORKSPACE.722` · MUST · skill:spn-devex/build). The site's `siteType` is its type (`HELP`) and a page's `pageType` is its page type (`TOPIC`), one page enum for each site type, and the shared page types are named alike in every site type. The flat kind the design system's catalogue keys on, such as `HELP_TOPIC`, is a code generated from the two levels and never typed (`RULE.SUPPORT.SURFACE.712` · MUST · skill:spn-surface/design). The site's type is written once, in its `SITE_SETTINGS` record, and the estate's deployment row says who may read it (`expose`, `PUBLIC` or `PRIVATE`). A release copies what it publishes into a static store, `{root}` being `public` or `private` from the row's `expose`: a dataset at `{root}/artifacts/datasets/{code}/{version}/`, a site's dataset at `{root}/artifacts/sites/{code}/{version}/`, and the pointer an environment serves at `{root}/artifacts/releases/{env}/{code}`.

**Each site type states the contract its items take, and `CUSTOM` builds every page from content blocks** (`RULE.DEVEX.WORKSPACE.723` · MUST · skill:spn-devex/build). The items are known datasets, made with `spnutils data dataset add <code> --known help`, a dataset of exactly the record types of its contract; a known record type is closed, and a partner's extra data is its own record type, linked by id.

| Site type | Its items' contract, or its sources |
| --- | --- |
| HELP | `HELP_ARTICLE`, `HELP_CATEGORY`, `HELP_TAG` |
| GUIDE | `GUIDE_TASK`, `GUIDE_CATEGORY` |
| CHANGELOG | `CHANGELOG_RELEASE` |
| BLOG | `BLOG_POST`, `BLOG_CATEGORY`, `BLOG_TAG`, `BLOG_AUTHOR` |
| CUSTOM | `CUSTOM_PAGE` |
| DOCS | the book, in its own form, and the workspace's dataset, nullable |
| SURFACE | the design language, in its own form, and the apps' datasets in its `screens` slot |
| INSIGHTS | the workspace's and the insights datasets |
| WORKSTREAMS | the workstreams dataset, `<org>-workstreams`, and the `workspace` slot |

A site's own dataset holds four record types (`RULE.DEVEX.WORKSPACE.725` · MUST · skill:spn-devex/build): `SITE_SETTINGS` (one: the site's `siteType`, its product and brand, the dataset slots `datasets {org, main, deps}`, the look, the marketing band, the footer and the search choice; one settings type whose `config` has a variant for each site type, named by its `mtype`, the record's `siteType`), `SITE_PAGE` (a framing page, the home required), `SITE_MENU` (only where the derived nav or footer is overridden) and `SITE_PART` (only where a default is overridden); a Surface site's sign-ins are `SITE_LOGIN` records. Nothing in a site copies another record: a reference is the other record's id. A site names its datasets in `datasets`: `org` is exactly one organization dataset, which `data site add` fills from the workspace; `main` is exactly one and is what the site is about (the items, the readings, the workstreams or the demo data); `deps` holds the others. A record type is defined in exactly one of the three, and the check refuses a site with no `org` or `main`, a record type defined twice, a `config.mtype` that does not match `siteType`, and links that do not resolve. A page's source is its type's: the site's own records, the items dataset, another dataset, or a store in its own form (the book for DOCS, the design language for Surface's language pages, the estate's declarations for a Compass, a run's report for an Insights run page). Policy links, the company line and the contact come from the organization's dataset and are never a page. A DOCS site gives each file of the book one page, by the kind in the file's own header (never by its folder), and draws its pages and categories from the book, an INSIGHTS or WORKSTREAMS site from its datasets, and an area is drawn by the site type from records, never stored (`RULE.DEVEX.WORKSPACE.728` · MUST · skill:spn-devex/build).

**A long text is a file, by reference** (`RULE.SUPPORT.APPS.351` · MUST · skill:spn-apps/implement). A page of a written site is one record and its body is Markdown: a `SITE_PAGE` or an item such as a help article is a row and a `body.md` in the record's folder, `records/<record-type>/<id>/body.md`, named for the record type's code in lowercase with dashes. The body carries no head. The slug, the category and the update time are fields or are derived by the build, and the check refuses a reference with no file and a file no reference names.

**An app never reads a site's pages** (`RULE.DEVEX.WORKSPACE.727` · MUST · skill:spn-devex/build). It links to the site, or it reads the items dataset by `VITE_{APP}_REMOTE_DATASET_{CODE}_ENDPOINTS`. It may render the artifact units over those records, and **DevEx reads Artifact while Artifact never reads DevEx** (`RULE.DEVEX.WORKSPACE.768` · MUST · skill:spn-devex/build).

**Each site has one purpose, and the repository's kind decides what it covers** (`RULE.DEVEX.WORKSPACE.730` · MUST · skill:spn-devex/build). A site's tool `SITES` opens a switcher drawn at build from the estate's deployment rows (`RULE.DEVEX.WORKSPACE.729` · MUST · skill:spn-surface/design); a type's SEARCH page names what it searches and a result has one shape, static or live (`RULE.DEVEX.WORKSPACE.724` · MUST · skill:spn-devex/build).

**Every artifact site is a single-page app drawn live by `DSArtifactSite`** (`RULE.DEVEX.WORKSPACE.726` · MUST · skill:spn-devex/build). Given the site's key and a base path, it reads the site and every dataset its slots name by their keys and draws the pages below the base path with the host app's router. Nothing is built: a dataset is served as its checked folder, locally, or as its copy beside the viewer on a site's host, and an edit shows on the next reload. `ArtifactSiteApp` is only the hosted app's root, an app around `DSArtifactSite` at `/` for a site on a subdomain of its own (`RULE.DEVEX.WORKSPACE.734` · MUST · skill:spn-devex/build). A Docs or Surface site's pages are refreshed from their source by `data site refresh`; no site is built. A page only places units: each section is a container of the Artifacts package, named `DSArtifact<Thing>Container`, such as `DSArtifactIntroContainer` (`RULE.DEVEX.WORKSPACE.735` · MUST · skill:spn-surface/design).

**Versions and delivery.** A bundle is stamped `X.Y.Z-dev.N` on develop, `-rc.N` for each qa or uat round and `X.Y.Z` at release, and the release is the candidate copied and never rebuilt (`RULE.DEVEX.WORKSPACE.655` · MUST · skill:spn-devex/deliver). A pull request previews its site or dataset privately with a `-pr` stamp, removed when the request closes or after 14 days (`RULE.DEVEX.WORKSPACE.659` · MUST · skill:spn-devex/deliver). A docs site that opts in with `versions.keep` shows a menu of its kept majors, `/` the current one and `/30/…` an older one (`RULE.DEVEX.WORKSPACE.785` · MUST · skill:spn-devex/build). A public site links only public data and reads a release, never `latest`.

**Each site has one key, `{APP}_REMOTE_SITE_{CODE}_ENDPOINTS`, and each dataset one, `{APP}_REMOTE_DATASET_{CODE}_ENDPOINTS`, a base URL `spnutils` writes at configure**; the code is unique in the organization and leads with its level's codes, so the key needs no repository. Locally the host is `workspace-static.lc-{company domain}`, one machine-only host that maps the workspace root and answers only the paths the workspace's rules allow, `*/data/*` to start, after a fixed deny list no rule lifts (`.env*`, `.git/`, `.spndevex/`, `.claude/`, `node_modules/`, key and certificate files) (`RULE.SUPPORT.INFRA.174` · MUST · skill:spn-infra/run). A site's host serves the viewer beside a copy of the site's datasets, with env lines, `spn.env`, naming the site (`VITE_ARTFW_SITE`) and each dataset's address; `infra artifacts deploy` writes them. In the cloud the key's value is a static pair's endpoint plus the path and pointer: `{SPC}_ORGANIZATION_STATIC_PUBLIC_ENDPOINTS`, `{SPC}_SHARED_STATIC_PUBLIC_ENDPOINTS` or `{SPC}_PLATFORM_STATIC_PUBLIC_ENDPOINTS`. Each level's keys carry their own prefix: an organization app reads `{ORG}_…` keys (`SPN_…` for SaaS Plane's); a platform's settings that point at the organization's static pair use `{SPC}_ORGANIZATION_STATIC_…`; and the shared prefix `{SPC}_SHARED_…` resolves through each environment's composition to that environment's own workload's shared level, `np`'s for an `NP` environment and `prod`'s for a `PROD` one, so one key name serves both. `data validate` checks the site and `data site refresh` refuses what it cannot make, naming the file to edit.

**Personas are records, and a page names them.** The organization's people stay private in the workspace dataset. `ORGANIZATION_PERSONA` (who the organization's own sites and documents serve) and `ORGANIZATION_PRODUCT_PERSONA` (a product's end-user roles) are records of the organization's public dataset, and a page names those of its own level in `personaIds`. The `For` fact draws them after the description, in the facts grid with the page's other facts. A People table is a `::dataset` block filtered to the repository's own personas, never a table typed by hand. Lenses are the agent's review viewpoints and are never personas.

**A live dataset is named by its reader.** A dataset kept in storage or the dataset service has no estate row: an app or a site names it, and where it lives, in its own `envs/<env>.env`, and `infra config` composes the provider, `FILES` (files over HTTP from a static pair) or `SERVICE` (the dataset service's generated client). The CLI is the one that derives the service from the estate, through the client spnutils carries as a lockstep dependency, so nothing is fetched at run time. While the dataset service is in development its private API and its console have no sign-in, and the private network is the gate.

**A dataset is written by command, never by hand** (`RULE.SUPPORT.APPS.360` · MUST · skill:spn-devex/build); the `record-write` hook refuses a hand edit of a record's JSON, in a dataset or a site, and `data validate` refuses one it finds. A record's Markdown body stays hand-written. A dataset with a single writer, the workstreams dataset and the Insights readings, is written by its command only: the workstream commands write the one, and `data record append <dataset> <record-type> --file <json|jsonl>` appends the other's readings. A drawn figure of a dataset is an asset: the SVG sits in the dataset, is listed in `assets.json` and is named by its asset id.

## Starting a site and the loop

1. Choose the type. 2. `spnutils data site add <code> --type HELP` writes `data/sites/<code>/` as a dataset of the site contract with its settings and its home page; `data dataset add <code> --known help` makes the items dataset; `data site page add <site> --kind TOPIC` adds one page record from its page type's template; `data site list` names what the repository holds. A code that exists in `data/sites/` or `data/datasets/` is refused, and so is a site type the repository's kind does not take. 3. Write the pages, the items, the categories and the other records the type takes, by `data record add` or by hand, and end every hand edit with `spnutils data validate`. 4. For a Docs or a Surface site, `spnutils data site refresh <code>` writes its derived records from the source its settings name, refusing what it cannot make: a section whose props the design system does not accept, a case that names no record of the site, a link whose target is gone. 5. `spnutils data validate [<code>]` says what a site lacks: a record type the site's type needs and its dataset lacks, a private dataset in a public site, a derived site whose sources changed since its refresh, and each old field or path that survives, with what replaces it. Run it in the same change as any edit to a site; `data site refresh --workspace <dir>` names the workspace repository whose organization dataset a site reads when it is not the sibling.

## Writing a page: start from its page type's template

**A page is started from the template of its page type and never from an empty file or a copied neighbour.** The commands are `spnutils data site page add <site> --kind <page type>` for a framing page of a site, and `spnutils data record add <dataset> <record type>` for an item such as a help article or a guide task. Each seeds the record's `body.md` from the page type's template, which the book keeps in `docs/04-capabilities/01-devex/05-workspace/04-docs/templates/` and this plugin copies; it writes each required section as a heading saying what goes there.

1. **Start it.** Run the command with the page type the table below gives for the site's type.
2. **Read the template's `spn:template` block** before writing a word: its sections in order, each run's heading pattern and `min`, and each `divide` note. The `divide` note is how the page is cut into sections: `one` says what one section holds, `split` when to make two, `merge` when a small one joins its neighbour, `order` how they are ordered. A section's `depth`, where it has one, says how much it holds: lines, items or a block, and whether a figure is expected.
3. **Fill each heading and keep the order.** Text the template does not declare goes inside a free run, or inside the section it belongs to; it never opens a section of its own.
4. **A refit of an existing page reads the same template** and moves its text into the sections, and drops none.
5. **Close with `data site refresh` for a Docs or a Surface site, then `data validate`,** as the loop above says. While you write, the write-time check reads a source page against its template and tells you, as advice and never a refusal, which section is missing, which run is short and which section is thin, so the check finds nothing new at the end.

| Site type | Page kinds (the generated flat code of the site type and the page type) | Template, under `docs/templates/artifacts/`; a path starting `docs/` is under `docs/templates/` |
| --- | --- | --- |
| DOCS | `DOCS_HOME` | `home-template.md` |
| | `DOCS_CONCEPT` | `docs/concept/concept-template.md`: the first page of every docs site, drawn from `CONCEPT.md` |
| | `DOCS_CATEGORY_INDEX` | none: generated; its records are written from `category-template.md` |
| | `DOCS_CATEGORY` | `docs/readmes/section-readme-template.md`, `area-readme-template.md`, `domain-readme-template.md` or `subdomain-readme-template.md`, by the category's depth |
| | `DOCS_SEAT` | by the seat's type: `docs/constructs/construct-template.md`, `docs/purpose/*-template.md`, `docs/behaviors/behaviors-template.md`, `docs/compass/compass-*-template.md`, `docs/registers/register-template.md` (from `docs/templates/`); a glossary seat is generated |
| | `DOCS_SEARCH` | none: the viewer draws it |
| GUIDE | `GUIDE_HOME` | `home-template.md` |
| | `GUIDE_CATEGORY_INDEX`, `GUIDE_CATEGORY` | none: generated; its records are written from `category-template.md` |
| | `GUIDE_TOPIC` | `docs/guides/guide-template.md`, `docs/guides/move-template.md` (a guide in a `moves/` folder), `docs/guides/test-and-verify-template.md` |
| | `GUIDE_SEARCH` | none: the viewer draws it |
| HELP | `HELP_HOME` | `home-template.md` |
| | `HELP_CATEGORY_INDEX`, `HELP_CATEGORY` | none: generated; its records are written from `category-template.md` |
| | `HELP_TOPIC` | `help/article-template.md` |
| | `HELP_SEARCH` | none: the viewer draws it |
| CHANGELOG | `CHANGELOG_HOME` | `home-template.md` |
| | `CHANGELOG_RELEASE` | `changelog/release-template.md` |
| | `CHANGELOG_RELEASE_INDEX`, `CHANGELOG_SEARCH` | none: generated |
| BLOG | `BLOG_HOME` | `home-template.md` |
| | `BLOG_CATEGORY_INDEX`, `BLOG_CATEGORY` | none: generated; its records are written from `category-template.md` |
| | `BLOG_AUTHOR_INDEX`, `BLOG_AUTHOR` | none: generated; its records are written from `blog/author-template.md` (a `BLOG_AUTHOR` record) |
| | `BLOG_POST` | `blog/post-template.md` |
| | `BLOG_SEARCH` | none: the viewer draws it |
| SURFACE | `SURFACE_HOME` | `surface/home-template.md` |
| | `SURFACE_LANGUAGE` | none: derived from the design language |
| | `SURFACE_TOPIC` | `surface/module-template.md`, `surface/app-template.md` or `surface/flow-template.md`; a sample page of an arc is `workstreams/sample-template.md` |
| | `SURFACE_UNIT`, `SURFACE_SCREEN`, `SURFACE_SEARCH` | none: generated or drawn live |
| INSIGHTS | `INSIGHTS_HOME`, `INSIGHTS_DASHBOARD`, `INSIGHTS_REPORT`, `INSIGHTS_SEARCH` | none: each is a data page, whose kind lists data sections that read typed records through a known dataset's reader; the agent writes the records and never the page (`RULE.DEVEX.WORKSPACE.719` · MUST · skill:spn-devex/build) and the fill-in templates do not exist (`RULE.DEVEX.WORKSPACE.720` · MUST · skill:spn-devex/build) |
| WORKSTREAMS | `WORKSTREAMS_HOME` | `workstreams/home-template.md` |
| | `WORKSTREAMS_WORKSTREAM` | `workstreams/workstream-template.md` |
| | `WORKSTREAMS_DOMAIN` | `workstreams/domain-<domain>-template.md`, by the page's domain |
| | `WORKSTREAMS_DELIVERY` | `workstreams/delivery-template.md`: a data page |
| | `WORKSTREAMS_ARC` | `workstreams/arc-ideate-template.md`, `arc-build-template.md` or `arc-follow-ups-template.md` (old shape only) |
| | `WORKSTREAMS_SEARCH` | none: the viewer draws it |
| any | `CUSTOM_CUSTOM` | `workstreams/custom-template.md`: a page of content blocks alone, written freely |
| | `<SITE>_NOT_FOUND` | none: the viewer draws it |
| | `CUSTOM_SUPPORT` | `common/support-template.md` (the support page of a site) |

Every template of the table is in this plugin's `refs/devex/workspace/docs/templates/`, a copy of the book's, so no kind has a gap. The pages that are not a site's (`CONCEPT.md`, a README, a seat chapter, a register, a workstream's plan, handover and order) have their templates in the same folder, and `writing-a-page.md` has a row for each.

After a major change to a page, read it once as its reader does, section by section and subsection by subsection: whether each holds the detail its template's `depth` asks for, and whether each figure and table earns its place. The write-time check finds a missing, short or thin section; only a read finds one that is present and says little.

## A page: the record and the body

A page is a record, and its text is its `body.md`. The record's row holds the page type (`pageType`), slug, title, description and summary; the body is Markdown by reference and carries **no head** (`RULE.SUPPORT.APPS.351` · MUST · skill:spn-apps/implement). A field left out takes its empty value, so write only what you decide.

| Page type | Its record | Used by |
| --- | --- | --- |
| `HOME` | the site's home `SITE_PAGE`; no body | every site |
| `TOPIC` | a `SITE_PAGE`, or an item of the items dataset (`HELP_ARTICLE`, `GUIDE_TASK`) | DOCS content pages, GUIDE, HELP |
| `POST`, `RELEASE` | `BLOG_POST`, `CHANGELOG_RELEASE` | BLOG, CHANGELOG |
| `WORKSTREAM`, `DOMAIN`, `DELIVERY`, `ARC` | the `WORKSTREAMS_WORKSTREAM`, domain, delivery and arc records of the workstreams dataset (`ARC` is the old shape only) | WORKSTREAMS |
| `REPORT`, `DASHBOARD` | data pages drawn from the insights records (a test run is a `REPORT` of type `TEST_RUN`) | INSIGHTS |

The viewer derives and you never write: the slug where it is derived, the category's address, the update time, the cover and banner (from the dataset's assets), the reading time, and the drawn page's `mtype`.

**The body is Markdown in the one dialect the book is written in** (`docs/blocks.md` holds each block's one spelling): headings, paragraphs, lists, quotes, tables, code, images and rules are Markdown; every other block is a colon container (`:::items`, `:::panel[Title]{…}`, `::::tabs`), a leaf directive (`::video[Title]{src=…}`, `::dataset{source=…}` for the records of a dataset) or a fence (`dg`, `ext`, `chart`, `tree`, `json inspect`). One reader, `support-ts` `utils/markdown.ts`, reads it for the refresh, the showcase and the viewer, and the refresh and the check refuse an unread spelling with its file and line. A mermaid fence is refused and names `dg`; the old `:::KIND {json}` containers, `:::records` (now `:::items`) and the `catalog`, `next` and tilde `tabs`, `group` and `fold` fences are retired. A callout is `> [!NOTE]`, `TIP`, `IMPORTANT`, `WARNING` or `CAUTION`, a figure row is FACTS and a chart is ANALYTICS. **A code fence checklist** (`RULE.DEVEX.WORKSPACE.638` · MUST · check:doc-check): **Views name drawings** — a fence that shows a contract (an exported interface or enum, a service interface, an `_ENV_KEYS` list, a provider interface with its classes) names its view, and a plain fence shows source as text; **Whole bodies** — a fence with a view holds the code it draws in its own body, from the contract file that `file=` names. A site's one band is the marketing band of its `SITE_SETTINGS` record. The table at the end of this file says which block to reach for.

Rules every type shares:

- A page's address is its category slugs from the top, then its slug; a category's own page stands at the category's address. `search`, `tag`, `author`, `categories`, `tags`, `authors` are reserved and never a slug.
- **Links** are site-relative addresses with a leading `/`; another site is `site:<code>/<path>`; outside is a full URL. **Assets** are the dataset's assets, named by id; a site's own pictures, such as a hero or a sharing image, are the site dataset's assets, and an item's pictures are the items dataset's assets. Moving a page or changing a slug changes its address: rewrite every link in the same change.
- Words are the reader's: plain sentences, no repository path or book id on a visitor's or a user's page.

## The site types

Each gives what the site is prepared from, its page types and its menu.

- **DOCS**: a book, a stack's or a product's docs. A book's pages are `docs/` read by one map, so the site's dataset holds its settings, its home's overrides and its figures, and its pages and categories come from the book. A DOCS site gives each file of the book one page, by the kind in its own header. Menu: RAIL, RESOURCES, SEARCH, THEME, COPY_LINK.
- **GUIDE**: tasks, each named as the task, as `GUIDE_TASK` records and their bodies in the guides items dataset, under `GUIDE_CATEGORY` records. TOPIC pages. Personas are persona records of the organization's dataset. Menu: RAIL, a group for each category.
- **HELP**: a product's help centre, written in the product's platform repository from its screens and behaviours; a behaviour is not help, an article answers one question in the reader's words. `HELP_ARTICLE`, `HELP_CATEGORY` and `HELP_TAG` records. Menu: TOPNAV.
- **CHANGELOG**: what each release changed, newest first, as `CHANGELOG_RELEASE` records. The foundation's changelog is the standard's changes: an entry for every merge that changes a rule (`RULE.DEVEX.WORKSPACE.731` · MUST · skill:spn-devex/deliver). Menu: TOPNAV, an item for each release.
- **BLOG**: what the organization ships and why, as `BLOG_POST`, `BLOG_CATEGORY`, `BLOG_TAG` and `BLOG_AUTHOR` records; never private. Menu: TOPNAV, theme MARKETING.
- **INSIGHTS**: the workspace's, drawn from the workspace and insights datasets as data pages; the agent writes records and never the page.
- **WORKSTREAMS** (private): the team's work, drawn from the workstreams dataset `<org>-workstreams`, whose records only the workstream commands write (`RULE.DEVEX.WORKSPACE.732` · MUST · skill:spn-devex/build). The side bar is drawn from the `WORKSTREAMS_WORKSTREAM` records by status and the arc sections from the arcs in order (ideate, the build arcs by number, follow-ups), with each arc's page and sample groups beneath it; a bundle holds no area file.
- **SURFACE**: one design language, then the apps and modules its owner lists, drawn live on sample data (`RULE.DEVEX.WORKSPACE.652` · MUST · skill:spn-devex/build). The settings' `config` names `language`, `apps` and `modules` by node identity, in sidebar order, and lists only the product's own modules. The pages are `SURFACE_HOME`, `SURFACE_LANGUAGE` (derived from the design language), `SURFACE_TOPIC` (written: a module's or app's overview, a flow), and `SURFACE_UNIT` and `SURFACE_SCREEN`, generated from the code and never written. **You write only the words and run the check** (`RULE.DEVEX.WORKSPACE.689` · MUST · skill:spn-surface/design): overviews, flows, an introduction and normal pages, then `data site refresh` and `data validate`. A built unit or screen is drawn with `::surface-unit` or `::surface-screen` in its own repository, and a design not built yet with `::surface-tree` on any site; `::surface-preview` is gone.
- **CUSTOM**: every page, the home included, built from content blocks; a partner's marketing page, an app's tour or a one-off notice is a `CUSTOM_PAGE` record of the site's own dataset and no new type.

## Which sites are private

A site is private when its words are for the team: Platform's and Support's docs, Platform's guides and surface, the Insights and the workstreams. A product's help, a blog and a changelog are public; Foundation builds all its sites public. Who may read a site is the estate row's `expose`, and a `PUBLIC` row is refused for a site whose datasets hold a field classed PII, PHI or RESTRICTED.

## Adding and moving

A page: `data site page add` or `data record add`, write the body, `data validate`, and `data site refresh` for a Docs or Surface site. A category: a category record of the items dataset. Moving a page changes its slug and so its address: rewrite every link to it in the same change, then `data validate`. A product: a record of the organization's dataset (`SPDSTOrganizationProduct`, which holds its brand and its policies), named by its code in the site's settings; a missing product record is refused, naming its path.

## Figures and surface blocks

A figure is a `dg` fence, and the viewer places the SVG the drawer made, which `spn-devex docs figure draw --book` writes into `docs/assets/figures/<spec-hash>.svg`. An AUTHORED figure, one no `dg` kind draws, is an SVG you put in the same folder and place with an image line; it is never a MAP standing in for it. A DIAGRAM block names the drawn SVG and holds its `diagram` spec; the root `<svg>` carries `data-spec-hash`, the first 12 hex characters of the SHA-256 of the spec as sorted-key JSON. Draw it with `spn-devex docs figure draw <spec.json>`; a missing file or a stale hash is refused. A screen is never a figure: a Surface block draws it live from the dataset, and a design not built yet is a tree file under `assets/trees/` named by `::surface-tree{src=…}`. A block takes its data only from the dataset, and an ask it cannot answer adds a row (`RULE.DEVEX.WORKSPACE.692` · MUST · skill:spn-surface/design). A tree's page kind and a Surface page's `pageKind` are read against the catalogue.

## What the refresh refuses and the check says

`data site refresh` refuses, naming the record or file to edit, and writes nothing. `data validate` and `data validate` say all of that, and then what has gone stale.

| Message holds | Meaning, and the mend |
| --- | --- |
| the organization dataset is not there | clone the workspace repository beside this one, or pass `--workspace` |
| a product record is not there | write the product in the organization's dataset |
| a private dataset in a public site | name a public dataset, or make the site private |
| a record type the site's type needs and its dataset lacks | add the record type with `data dataset add <code> --known <contract>` or `data definition add` |
| a section whose props the design system does not accept | mend the section's props |
| a category held twice, in a cycle, or with no parent | mend the category records |
| `'<slug>'` is a reserved word; two addresses alike | rename the record's slug |
| an author, tag or persona that is in no record | add it or fix the id |
| the link reaches no address; an asset leaves the site or is no file | fix the link or the asset id |
| a body reference with no file, or a file no reference names | add the file or the reference; the check never rewrites a body |
| a figure names no file, or its hash is stale | draw and stamp the figure again |
| a Surface block names no unit, page, tree file or record, or an attribute its layer does not take | fix the name or the attribute; a tree is a file under `assets/trees/` |
| a Surface page's `pageKind`, or a tree's category, is not in the catalogue | fix the name to the catalogue's |
| a derived site whose sources changed since its refresh | run `data site refresh <code>`; nothing is built, so there is no built file to edit |

## Keeping a site current

- **As docs change.** A site derived from the book is refreshed in the same change as the doc: `data site refresh`, then `data validate`.
- **As an app changes.** A HELP site's articles about a changed screen are refreshed in the same change.
- **As a release ships.** The release's `CHANGELOG_RELEASE` record goes in the changelog's items dataset, whether or not a CHANGELOG site is on; then `data validate`; the viewer re-sorts the feed as it draws it.
- **As a workstream moves.** The workstream commands write its records, and the viewer draws the site from them.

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
| SURFACE_UNIT, SURFACE_SCREEN, SURFACE_TREE | a built unit, a routed screen, or a design not built yet, drawn on the dataset with its case selector and notes |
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

- **An icon is any lucide name**, in any spelling; a name lucide lacks is refused by `data validate`.
