<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § The approach document — a workstream's, never a repository's · § The templates — the pages, and the two seat files behind them
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- AN ARC PAGE: one arc of a workstream, at areas/<workstream folder>/pages/arcs/<arc>.page.json, an ARC page,
     with `arcType` and, for a build arc, `arc`. The site draws its rows and its questions from the
     generated data/workstream.data.json. The finished example is the plugin's sample,
     artifacts/samples/workstreams/areas/001-structured-scorecards/pages/arcs/n001.page.json.
     Placeholders: {{NAME}} the arc's name, such as "N001 · Scorecard weights" · {{OUTCOME}} what the arc
     leaves done, in one sentence. -->
# Arc page

## Head

<!-- Fields of the page file. The site's page unit draws them: the trail, the arc's kind above the title,
     the title, and its status and rows landed under it, read from the arc's state. Never write any of them
     as a block, and never type a status or a count. -->

| Field | Holds |
| --- | --- |
| `title` | {{NAME}} |
| `description` | {{OUTCOME}} |
| `arcType`, `arc` | BUILD and its number, or IDEATE or FOLLOW_UPS with `arc` null |

## Collect

<!-- Read these before writing. -->

| Read | Gives |
| --- | --- |
| the arc's row on the approach page, and its preview | what the arc does, and the decisions it holds |
| `arcs/<arc>/state.json`, `sheet.json` | its rows and its changes, which the blocks draw |

## Body

<!-- The body's blocks, in order. -->

### Overview

<!-- Heading: none. Blocks: PARAGRAPH, what the arc changes and why, in plain sentences; then the EXTENSION
     block DEVEX.WORKSTREAM_PROGRESS with this arc's `arcType` and `arc`. Reader gets: what the arc does,
     and where it stands. -->

### Questions

<!-- Heading: "Questions", level 2. Blocks: the EXTENSION block DEVEX.WORKSTREAM_QUESTIONS with this arc's
     `arcType` and `arc` and `status` ALL. Reader gets: what was asked in this arc, and what is still open. -->
