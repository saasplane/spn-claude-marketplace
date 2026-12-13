<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § What an overview and a hub hold, section by section · § The templates — the pages, and the two seat files behind them
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- A HUB PAGE: the page a reader opens first, one to a repository. Read this outline, collect, then write
     artifacts/public/docs/pages/hub.page.json, a HUB page. The finished example is the plugin's sample,
     artifacts/samples/docs/pages/hub.page.json.
     Placeholders: {{REPOSITORY}} the repository's name · {{FIRST_READ}} the page a newcomer opens first ·
     {{DOMAIN}} one domain of the repository's concept. -->
# Hub page

## Head

<!-- Fields of the page file. The site's page unit draws them: the trail, "Overview" above the title, the
     title, the For line from `readers`, and the outline. Never write any of them as a block. -->

| Field | Holds |
| --- | --- |
| `title` | The {{REPOSITORY}} hub |
| `description` | what the page is for, in one sentence: the page to open first |
| `readers` | who builds on it, from the concept, such as Engineer and Product manager |
| `lenses` | the views it is written for |

## Collect

<!-- Read these before writing. Every sentence comes from one of them; a hub says nothing they do not. -->

| Read | Gives |
| --- | --- |
| `CONCEPT.md` | what the repository is, who it serves, what it refuses, its domains |
| `docs/README.md` | the seats and where to start |
| `docs/01-purpose/` | why it exists |
| `docs/02-constructs/<domain>/README.md`, each domain | one line for each domain's card |
| `artifacts/public/docs/pages/` | the overview page of each domain, for the cards' links |

## Body

<!-- The body's blocks, in order. -->

### Opening

<!-- Heading: none. From: CONCEPT.md. Blocks: PARAGRAPH, what it is and who it serves; then a CALLOUT,
     "Read in this order", linking {{FIRST_READ}}. Reader gets: what this is, and where to start. -->

### Where each part lives

<!-- Heading: "Where each part lives", level 2. From: the domains in CONCEPT.md, in its order. Blocks:
     ARRANGE holding a GRID, one CARD per {{DOMAIN}}: its name, one sentence of what it holds, ACTIONS
     opening its overview; a CARD_WIDGET with ITEMS where a domain lists its parts. Reader gets: which door
     to open. -->

### Who reads it

<!-- Heading: none. From: the readers the concept names. Blocks: a PANEL holding FACTS, one line per reader
     and what they come for. Reader gets: whether this is for them. -->
