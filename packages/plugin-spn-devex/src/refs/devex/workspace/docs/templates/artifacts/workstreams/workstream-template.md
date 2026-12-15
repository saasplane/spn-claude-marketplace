<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § The approach document — a workstream's, never a repository's · § The templates — the pages, and the two seat files behind them
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- A WORKSTREAM PAGE: a workstream's home on the workstreams site, at areas/<workstream folder>/pages/home.page.json,
     a WORKSTREAM page. It argues the change, as the approach page does, and the site draws its arcs, its
     progress and its questions from the generated data/workstream.data.json. A block names no workstream
     and copies no card's words. The finished example is the plugin's sample,
     artifacts/samples/workstreams/areas/001-structured-scorecards/pages/home.page.json.
     Placeholders: {{SUBJECT}} the workstream's subject, in plain words · {{GOAL}} what changes when it is
     done, in one sentence. -->
# Workstream page

## Head

<!-- Fields of the page file. The site's page unit draws them: the trail, "Workstream" and its number above
     the title, the title, and its status badge and opening date under it, read from the workstream's
     records. Never write any of them as a block, and never type the number or the status. -->

| Field | Holds |
| --- | --- |
| `title` | {{SUBJECT}} |
| `description` | {{GOAL}} |

## Collect

<!-- Read these before writing. The words come from the decisions; the state comes from the records and is
     never typed. -->

| Read | Gives |
| --- | --- |
| the workstream's `approach.html`, while it has one | the argument: why, what, how, what is deferred |
| `suggestions.jsonl`, `questions.jsonl` | what was decided, and what is open |
| `arcs/*/state.json` | the arcs and their rows, which the blocks draw |

## Body

<!-- The body's blocks, in order. Each part with a heading is a level-2 HEADING block. -->

### Opening

<!-- Heading: none. Blocks: PARAGRAPH, the change and who it is for, in one or two sentences. -->

### Why

<!-- Heading: "Why". Blocks: PARAGRAPH; a CALLOUT for the one cost of not doing it. Reader gets: the reason
     the work exists. -->

### What

<!-- Heading: "What". Blocks: PARAGRAPH and LIST; a DIAGRAM where the change is a shape; SURFACE_PREVIEW
     where it is a screen. Reader gets: what will be true when it is done. -->

### Arcs

<!-- Heading: "Arcs". Blocks: the EXTENSION block DEVEX.WORKSTREAM_ARCS, then DEVEX.WORKSTREAM_PROGRESS
     with `arcType` and `arc` null. Reader gets: the plan and where it stands. -->

### How

<!-- Heading: "How". Blocks: PARAGRAPH and LIST, the approach in the order it runs. -->

### Open questions

<!-- Heading: "Open questions". Blocks: the EXTENSION block DEVEX.WORKSTREAM_QUESTIONS with `arcType` and
     `arc` null and `status` OPEN. Reader gets: what waits for them. -->

### Deferred

<!-- Heading: "Deferred". Blocks: a LIST, one item per thing left out, each with what would bring it back.
     Leave it out when nothing is deferred. -->
