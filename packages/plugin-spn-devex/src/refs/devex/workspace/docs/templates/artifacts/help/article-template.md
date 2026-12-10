<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § The docs site — drawn from the seats by one map · § The templates — the pages, and the two seat files behind them
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- A HELP ARTICLE: one question a person who uses the product asks, answered in their words. Read this
     outline, collect, then write artifacts/public/help/pages/<category>/<slug>.page.json, an ARTICLE page,
     in the product's platform repository. The finished example is the plugin's sample,
     artifacts/samples/help/pages/candidates/move-a-candidate.page.json.
     Placeholders: {{QUESTION}} the task as the reader names it, such as "Move a candidate to another
     stage" · {{ANSWER}} the one sentence that answers it. -->
# Help article

## Head

<!-- Fields of the page file. The site's page unit draws them: the trail of categories, the title and the
     tags. Never write any of them as a block. -->

| Field | Holds |
| --- | --- |
| `title` | {{QUESTION}} |
| `description` | {{ANSWER}}, which search and the category page show |
| `categoryCode`, `tagCodes` | where it is filed, from `data/categories.data.json` and `data/tags.data.json` |

## Collect

<!-- Read these before writing. A behaviour says what the product does for the people who build it, so it
     is a source and never the article: the article answers a reader's question in the reader's words. -->

| Read | Gives |
| --- | --- |
| the app's screen, running, at a phone and a desktop width | the names on the screen, the steps, the pictures |
| `docs/03-behaviors/` rows for the task | what the product does, and what it refuses |
| `docs/07-help/<category>/<topic>.md`, where it exists | words already agreed |
| personas, plans and contacts | who asks, what their plan allows, where to get help |

## Body

<!-- The body's blocks, in order. An article has no heading blocks: it reads top to bottom. -->

### Answer

<!-- Heading: none. From: the behaviour and the screen. Blocks: PARAGRAPH, the answer in a sentence or
     two. Reader gets: the answer before the steps. -->

### Steps

<!-- Heading: none. From: the screen, as the reader sees it. Blocks: a numbered LIST, one step an item,
     using the screen's own names; an IMAGE or a VIDEO where a step is easier seen than read. Reader gets:
     the task done. -->

### When it does not work

<!-- Heading: none. From: what the behaviour refuses. Blocks: an ACCORDION, one item per thing that stops
     the task, each saying why and what to do; a CALLOUT where a plan or a role decides it. Reader gets:
     unstuck without writing to support. -->
