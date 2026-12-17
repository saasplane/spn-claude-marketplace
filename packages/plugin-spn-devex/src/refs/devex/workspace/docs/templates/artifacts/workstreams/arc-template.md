<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § The approach document — a workstream's, never a repository's · § The templates — the pages, and the two seat files behind them
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- spn:template {
  "kinds": [
    "WORKSTREAMS_ARC"
  ],
  "head": "ARC",
  "rail": true,
  "sections": [
    {
      "heading": null,
      "required": true
    },
    {
      "heading": "Overview",
      "required": true
    },
    {
      "heading": "Today",
      "required": true,
      "subsections": [
        {
          "free": true,
          "min": 1,
          "note": "Each is a level-3 heading: what exists, what goes wrong, where it sits. Show the thing as it is, with real names, values and paths.",
          "divide": {
            "one": "one thing as it is today: what exists, or what goes wrong with it, or where it sits in the repositories",
            "split": "when a part shows two things, or runs past about six blocks",
            "merge": "a part of one sentence joins the part it explains",
            "order": "what exists first, what goes wrong next, where it sits last"
          }
        }
      ]
    },
    {
      "heading": "Proposed",
      "required": true,
      "subsections": [
        {
          "repeat": {
            "min": 1,
            "max": null
          },
          "heading": {
            "pattern": null,
            "from": "one area the arc changes, such as Shape, Surface or Plugins"
          },
          "divide": {
            "one": "one area: one layer, one domain or one kind of change, with its items under it",
            "split": "when an area changes in two layers that ship apart",
            "merge": "an area with one item joins the area it belongs to",
            "order": "Shape first, then the layers in the order they build: server, web, surface, plugins, estate"
          },
          "subsections": [
            {
              "repeat": {
                "min": 1,
                "max": null
              },
              "heading": {
                "pattern": null,
                "from": "one item of change in the area, named as a topic"
              },
              "divide": {
                "one": "one item: its title, one or two sentences, then its block or figure, a surface preview, a diff or a file, and nothing after it",
                "split": "when an item changes two files for two reasons",
                "merge": "two items in one file that change for one reason",
                "order": "the order the changes connect, each item after the one it depends on"
              }
            }
          ]
        }
      ]
    },
    {
      "heading": "Where it lands",
      "required": true,
      "subsections": [
        {
          "heading": "By repository",
          "required": true,
          "subsections": "free"
        },
        {
          "free": true,
          "min": 0,
          "note": "Further parts the arc needs, such as What proves it and How it ships.",
          "divide": {
            "one": "one question about the landing: what proves it, or how it ships",
            "split": "when a part lists two kinds of proof",
            "merge": "a part of one line joins By repository",
            "order": "By repository, then what proves it, then how it ships"
          }
        }
      ]
    },
    {
      "heading": "Open questions",
      "required": false,
      "blocks": [
        "EXTENSION:DEVEX.WORKSTREAM_QUESTIONS"
      ]
    }
  ]
} -->
<!-- AN ARC PAGE: one arc of a workstream, at workstreams/<workstream folder>/arcs/<arc>/arc.md,
     an ARC page. The site draws its rows and its questions from the arc's records. It shows what the arc
     changes, so the reader can decide it: Overview, Today, Proposed, Where it lands. It argues nothing
     the approach page argues; the reasons stay there.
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

## Before you write

<!-- What to gather first, and where each thing lives. The arc page is the one a reviewer decides from, so it shows
     every file and every value the change touches, as real ones. -->

| Gather | Where it lives | It feeds |
| --- | --- | --- |
| the workstream's goal, and the arc's row in its Plan | the workstream's `approach.md`, its Arcs part and the `goal` of the row | the opening and the Overview |
| the people the arc serves and the screen or the command they meet | the people table of the product's `data/`, the app's pages and the surface language | Today and each item of Proposed |
| the constructs the arc changes | the book's construct pages under `docs/02-constructs/` and the chapter that owns each | the areas of Proposed |
| the files that change, and what each holds today | `arcs/<arc>/sheet.json` (an entry for each file operation), and the files themselves, read at their commit in `facts.jsonl` | Today, the diffs and files of Proposed, By repository |
| the repositories and the order they release in | the workspace map, `spnutils workspace status`, and the approach page's How | Where it lands |
| the arc's rows, the proof each one carries | `arcs/<arc>/state.json` | Where it lands, What proves it |
| the questions this arc raises, and the answers kept | `questions.jsonl` (cards with this arc's number), `suggestions.jsonl` | Open questions, and the options an item shows |

<!-- Write Today before Proposed, from facts read at their commit and never from memory. An ideate arc shows the
     options it asks the developer to decide; a build arc shows the decided change; a follow-ups arc shows what
     the builds left and what each leftover needs. -->

## Body

<!-- The body's blocks, in order. Open questions is an extension block because the site draws it from the arc's records; every other part is free: write any block the content fits, and the blocks reference carries the use-when guidance for each. -->

### Opening

<!-- Heading: none. Blocks: PARAGRAPH, the arc's outcome in one sentence, then the EXTENSION block DEVEX.WORKSTREAM_PROGRESS with this arc's `arcType` and `arc` where the page shows its rows. Reader gets: what the arc leaves done. -->

### Overview

<!-- Heading: "Overview", level 2. Blocks: PARAGRAPH, plain sentences: what the arc changes and why, what the reader is asked to decide or to look at first, and what is not final. Reader gets: what the arc does, and where it stands. How to divide: the Overview is a few paragraphs; a part that shows a thing belongs in Today or Proposed. -->

### Today

<!-- Heading: "Today", level 2, then one level-3 heading for each part: what exists, what goes wrong, where it sits (for example "The samples homes", "What went wrong", "Where it sits"). Blocks: PARAGRAPH, TABLE, LIST, CODE of a file as it is now, TREE of the folders it sits in, SURFACE_PREVIEW of a screen as it is. Reader gets: the thing as it is, with real names, values and paths. How to divide: one part for each thing that exists, one for what goes wrong with it (the failing check, the cost, the developer's words), and one for where it sits in the repositories; a part splits when it shows two things or runs past about six blocks; a part of one sentence joins the part it explains. -->

### Proposed

<!-- Heading: "Proposed", level 2, then one level-3 heading for each area the arc changes (Shape, Surface, Plugins, or a domain), and under each one level-4 heading for each item of change, named as a topic of at most five words. Each item is its title, one or two sentences, then its block and nothing after it: a SURFACE_PREVIEW for a screen, a DIFF for today's code beside the proposed, CODE or a TREE for a new file shown whole, a TABLE for values, a DIAGRAM for a path or who speaks to whom. Where a decision is open, the item shows its options side by side and names the question. Reader gets: the thing as it will be. How to divide: an area is one layer, one domain or one kind of change; Shape comes first and holds no code; an item is one change in one file or one screen; two items in one file that change for one reason merge; an area with a single item joins the area it belongs to. -->

### Where it lands

<!-- Heading: "Where it lands", level 2, then the level-3 heading "By repository": a TABLE with one row for each repository (the repository, the files or folders that change, the constructs they carry, what it ships), or one level-4 subsection for each repository where a repository's change needs its own tree. Then, where the arc needs them, level-3 parts "What proves it" (each repository with its tiers, tests and case ids) and "How it ships" (the release order, linking the approach page's How). Reader gets: every file that changes, by repository, and how it is proved. How to divide: a repository takes its own subsection once its change is more than a table row; list the repositories in the order they release. -->

### Open questions

<!-- Heading: "Open questions", level 2. Blocks: the EXTENSION block DEVEX.WORKSTREAM_QUESTIONS with this arc's
     `arcType` and `arc` and `status` OPEN. Reader gets: what in this arc still waits for them. An answer takes
     the card off the page; it is kept in the workstream's records. Leave the part out when nothing is open. -->
