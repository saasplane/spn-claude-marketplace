<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § The sources of a site — content, data and artifacts · § The docs site — drawn from the seats by one map · § The templates — the pages, and the two seat files behind them
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- A SITE'S HOME PAGE: content/<code>/pages/home.md, one to a site. `spnutils repo artifacts add`
     writes it as a head and no body, and a home keeps no body: the site draws its picks, its feed and its
     doors from `site.json` and the record files. Its head's `mtype` is HOME.
     Placeholders: {{SITE}} what the site is, in the reader's words · {{WHO}} who reads it. -->
# Home page

## Head

<!-- Keys of the head, `<!-- spn:page { "mtype": "HOME", … } -->`. A home page has no trail and no kind line: the site draws
     the title and the description as the page's opening, and nothing else. Never write either as a block. -->

| Field | Holds |
| --- | --- |
| `title` | the site's name, such as the product's name and "Help" |
| `description` | {{SITE}}, for {{WHO}}, in one sentence |

## Collect

<!-- Read these before writing. A home page sends the reader on; it says nothing the pages below do not. -->

| Read | Gives |
| --- | --- |
| `content/<code>/site.json` | the site's type, its menu, its picks and feed, and its product's code |
| `content/<code>/data/categories.data.json` | the doors, in the menu's order |
| the pages under `content/<code>/pages/` | the first page of each category, and the newest pages |

## Body

<!-- A home page has no body. The file is its head and nothing after it; what the reader sees below the
     opening comes from the site, by its type. -->

| Site type | The home draws, from `site.json` and the record files |
| --- | --- |
| DOCS, GUIDE | a door for each category, in the menu's order |
| HELP | the search bar, the categories and the `picks` |
| CHANGELOG, BLOG | the newest pages, from the `feed` |
| WORKSTREAMS | every workstream by status |
| SURFACE | an area for each language |
