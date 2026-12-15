<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § The approach document — a workstream's, never a repository's · § The templates — the pages, and the two seat files behind them
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- AN ARC PAGE: one arc of a workstream, at workstreams/<workstream folder>/arcs/<arc>/arc.md,
     an ARC page. The site draws its rows and its questions from the arc's records.
     Placeholders: {{NAME}} the arc's name, such as "N001 · Scorecard weights" · {{OUTCOME}} what the arc
     leaves done, in one sentence. -->
# Arc page

## Head

<!-- Keys of the head, `<!-- spn:page { "mtype": "ARC", "code": … } -->`. The site's page unit draws them: the trail, the arc's kind above the title,
     the title, and its status and rows landed under it, read from the arc's state. Never write any of them
     as a block, and never type a status or a count. -->

| Field | Holds |
| --- | --- |
| `title` | {{NAME}} |
| `description` | {{OUTCOME}} |
| `code` | the arc's number such as `N001`, or `ideate` or `follow-ups` |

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

### Open questions

<!-- Heading: "Open questions", level 2. Blocks: the EXTENSION block DEVEX.WORKSTREAM_QUESTIONS with this arc's
     `arcType` and `arc` and `status` OPEN. Reader gets: what in this arc still waits for them. An answer takes
     the card off the page; it is kept in the workstream's records. Leave the part out when nothing is open. -->
