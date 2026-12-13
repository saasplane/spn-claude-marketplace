<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § The docs site — drawn from the seats by one map · § The templates — the pages, and the two seat files behind them
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- A SITE'S HOME PAGE: pages/home.page.json, at the site's root, one to a site. `spnutils repo artifacts add`
     writes it with an empty body; you fill the body from the part below for the site's type, and keep the
     rest of the file as add wrote it. Its mtype is the type's HOME.
     Placeholders: {{SITE}} what the site is, in the reader's words · {{WHO}} who reads it. -->
# Home page

## Head

<!-- Fields of the page file. A home page has no trail and no kind line: the site draws the title and the
     description as the page's opening, and nothing else. Never write either as a block. -->

| Field | Holds |
| --- | --- |
| `title` | the site's name, such as the product's name and "Help" |
| `description` | {{SITE}}, for {{WHO}}, in one sentence |

## Collect

<!-- Read these before writing. A home page sends the reader on; it says nothing the pages below do not. -->

| Read | Gives |
| --- | --- |
| `spn.devex.artifact.site.json` | the site's type, its menu, who it is for, and which pictures its records carry |
| `data/categories.data.json` | the doors, in the menu's order |
| the pages under `pages/` | the first page of each category, and the newest pages |

## Body

<!-- The body's blocks, by the site's type. A home page has no heading blocks. -->

### Docs

<!-- Blocks: PARAGRAPH, one or two sentences of what the site holds; a CALLOUT linking the hub as the page
     to open first. -->

### Guides

<!-- Blocks: a FEATURE whose ITEMS are one door per category, its name and one sentence of the tasks in it,
     in the order a newcomer meets them. -->

### Help

<!-- Blocks: PARAGRAPH, one sentence on what to search for; then ITEMS, one door per category. The site
     draws the search bar itself. -->

### Changelog

<!-- Blocks: PARAGRAPH, one sentence of what the releases cover. The site lists the releases from its feed,
     newest first, so no block lists them. -->

### Blog

<!-- Blocks: PARAGRAPH, one sentence of what the blog is about. The site lists the newest posts from its
     feed, so no block lists them. -->

### Workstreams

<!-- Blocks: PARAGRAPH, one sentence of whose work this is; then the EXTENSION block DEVEX.WORKSTREAM_INDEX
     (data.mtype WORKSTREAM_INDEX), which lists every workstream by status. It is the only page that holds
     that block. -->
