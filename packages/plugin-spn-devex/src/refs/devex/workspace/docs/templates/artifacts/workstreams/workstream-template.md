<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § The approach document — a workstream's, never a repository's · § The templates — the pages, and the two seat files behind them
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- spn:template {
  "kinds": [
    "WORKSTREAMS_WORKSTREAM"
  ],
  "head": "APPROACH",
  "rail": true,
  "sections": [
    {
      "heading": null,
      "required": true
    },
    {
      "heading": "Why",
      "required": true,
      "subsections": [
        {
          "repeat": {
            "min": 1,
            "max": null
          },
          "heading": {
            "pattern": null,
            "from": "one theme of why the work exists, named in one or two words"
          },
          "divide": {
            "one": "one theme: one kind of cost or one kind of limit, with its details under it",
            "split": "when a theme holds two kinds of cost, or two readers who pay it differently",
            "merge": "a theme with one sentence joins the theme nearest to it",
            "order": "the theme that costs the reader most first, and the limits of the work last"
          },
          "subsections": [
            {
              "free": true,
              "min": 1,
              "note": "Each detail is a level-4 heading: what was seen, who sees it, what it costs, and where it was read.",
              "divide": {
                "one": "one detail: one thing seen, with the number or the person it comes from",
                "split": "when a detail names two causes, or runs past about four blocks",
                "merge": "a detail of one sentence joins its neighbour",
                "order": "the detail the reader meets first in daily work first"
              }
            }
          ],
          "depth": {
            "lines": 1
          }
        }
      ],
      "depth": {
        "lines": 1
      }
    },
    {
      "heading": "What",
      "required": true,
      "subsections": [
        {
          "repeat": {
            "min": 1,
            "max": null
          },
          "heading": {
            "pattern": "{domain} · {area}",
            "from": "one area of a domain the work touches, as the book names them, such as DevEx · Workspace"
          },
          "divide": {
            "one": "one area of one domain: its one-sentence change, then each construct changed in it",
            "split": "when two constructs of the area change for different reasons or ship in different repositories",
            "merge": "an area with one construct and one sentence joins the area it is a part of",
            "order": "the domains in the order the book lists them, the areas inside each in the order the arcs run"
          },
          "subsections": [
            {
              "repeat": {
                "min": 1,
                "max": null
              },
              "heading": {
                "pattern": "{area} · {construct}",
                "from": "one construct changed, as its construct page names it, such as Workstreams · Presence and windows"
              },
              "divide": {
                "one": "one construct: what changes in it and why, across every arc, told once",
                "split": "when the construct changes in two unrelated ways, each with its own reason",
                "merge": "two constructs that change together for one reason, under the one that owns the change",
                "order": "the construct the others depend on first"
              },
              "depth": {
                "lines": 1
              }
            }
          ],
          "depth": {
            "lines": 1
          }
        }
      ],
      "depth": {
        "lines": 1
      }
    },
    {
      "heading": "Arcs",
      "required": true,
      "blocks": [
        "EXTENSION:DEVEX.WORKSTREAM_ARCS",
        "EXTENSION:DEVEX.WORKSTREAM_PROGRESS"
      ],
      "depth": {
        "lines": 1
      }
    },
    {
      "heading": "How",
      "required": true,
      "subsections": [
        {
          "repeat": {
            "min": 1,
            "max": null
          },
          "heading": {
            "pattern": null,
            "from": "one repository the work touches, named as the workspace names it, or The workspace"
          },
          "divide": {
            "one": "one repository: what changes there, which constructs it carries, what it ships and what it waits on",
            "split": "when a repository holds two apps that release apart",
            "merge": "a repository with a docs-only change joins the one that releases it",
            "order": "the order the releases run, the book first and the apps that read it last"
          },
          "depth": {
            "lines": 1
          }
        }
      ],
      "depth": {
        "lines": 1
      }
    },
    {
      "heading": "Open questions",
      "required": false,
      "blocks": [
        "EXTENSION:DEVEX.WORKSTREAM_QUESTIONS"
      ],
      "depth": {
        "lines": 1
      }
    },
    {
      "heading": "Deferred",
      "required": false,
      "subsections": [
        {
          "repeat": {
            "min": 1,
            "max": null
          },
          "heading": {
            "pattern": null,
            "from": "one group of things left out, named for what they have in common"
          },
          "divide": {
            "one": "one group: the things left out for one reason, each with what would bring it back",
            "split": "when two things in a group come back on different events",
            "merge": "a group of one thing joins the group nearest it",
            "order": "the group that comes back soonest first"
          },
          "depth": {
            "lines": 1
          }
        }
      ],
      "depth": {
        "lines": 1
      }
    }
  ],
  "exemplars": [
    ".spndevex/workstreams/backlog/041-improvements/approach.html (its Why, What, How, Open and Deferred)"
  ]
} -->
<!-- A WORKSTREAM PAGE: a workstream's home on the workstreams site, at workstreams/<workstream folder>/approach.md,
     an APPROACH page. It argues the change, as the approach page does, and the site draws its arcs, its
     progress and its questions from the workstream's records. A block names no workstream and copies no
     card's words. The page is as deep as the developer's approach pages are: Why in themes with their
     details, What in the areas of each domain with a construct under each, How in a part for each repository.
     Placeholders: {{SUBJECT}} the workstream's subject, in plain words · {{GOAL}} what changes when it is
     done, in one sentence. -->
# Workstream page

## Head

<!-- Keys of the head, `<!-- spn:page { "mtype": "APPROACH", "code": … } -->`. The site's page unit draws them: the trail, "Workstream" and its number above
     the title, the title, and its status badge and opening date under it, read from the workstream's
     records. Never write any of them as a block, and never type the number or the status. -->

| Field | Holds |
| --- | --- |
| `title` | {{SUBJECT}} |
| `description` | {{GOAL}} |
| `code` | the workstream's folder, such as `001-academies` |

## Collect

<!-- Read these before writing. The words come from the decisions; the state comes from the records and is
     never typed. -->

| Read | Gives |
| --- | --- |
| the workstream's `approach.html`, while it has one | the argument: why, what, how, what is deferred |
| `suggestions.jsonl`, `questions.jsonl` | what was decided, and what is open |
| `arcs/*/state.json` | the arcs and their rows, which the blocks draw |

## Before you write

<!-- What to gather first, and where each thing lives. A page written from memory comes out thin; a page written
     from these reads as deep as the developer's own approach pages. Gather all of it, then write. -->

| Gather | Where it lives | It feeds |
| --- | --- | --- |
| the goal in the developer's words, and the readers | the workstream's first suggestion and its question cards in `suggestions.jsonl` and `questions.jsonl`; the goal row of the workspace's goals | the opening, and every theme under Why |
| the people the work serves, and who runs it | the people table and the teams of the product's `data/`, and the workstream's owner | the opening, and the readers a theme names |
| what is wrong today, seen and measured | the developer's words in the cards, a report of the repository, a run of the running app | each detail under Why |
| the domains and constructs the work touches | the book's construct pages under `docs/02-constructs/`, one for each construct, and the chapter that owns each | each area and each construct under What |
| the repositories the work changes | the workspace map (`sprepo.json` of each repository, and `spnutils workspace status`) and each arc's change sheet | each part under How |
| the arcs and what each one carries | `arcs/*/state.json`: each arc's rows, its status and its kind | What's constructs, and How's order |
| the questions that block, and what was left out | `questions.jsonl` (cards with options) and `suggestions.jsonl` (parked and dropped) | Open questions and Deferred |

<!-- Write the page in this order: the opening, Why, What, How, then Deferred. The Arcs and Open questions parts
     are drawn by the site from the records, so write nothing into them but their one block. -->

## Body

<!-- The body's blocks, in order. Arcs and Open questions are extension blocks because the site draws them from the workstream's records; every other part is free: write any block the content fits, and the blocks reference carries the use-when guidance for each. Each part with a heading is a level-2 HEADING block. -->

### Opening

<!-- Heading: none. Blocks: PARAGRAPH, two or three plain sentences: who the work is for, and the one-sentence change that is true when it is done. Reader gets: whether this page is theirs to read. Divide: the opening is one paragraph; a second paragraph is a theme and belongs under Why. -->

### Why

<!-- Heading: "Why". Blocks: a PARAGRAPH that names the cost in the reader's own words, then one level-3 heading for each theme. A theme is one kind of reason, named in one or two words (Polish, Reach, Limits); under it one level-4 heading for each detail, each saying what was seen, who sees it and what it costs, with the quote, number or link it comes from, and a CALLOUT for the one cost of not doing it. Reader gets: why the work exists, in kinds of reason. How to divide: a theme splits when it holds two kinds of cost or two readers who pay differently; two themes merge when one has a single sentence; always write a theme for the limits of the work, what it will not do and what it waits on; every theme has at least one detail, and a detail that cannot name where it was seen is cut. -->

### What

<!-- Heading: "What". Blocks: a PARAGRAPH for the whole change in one sentence, then one level-3 heading for each area of a domain the work touches, named "<Domain> · <Area>" as the book names them (DevEx · Workspace, Support · Surface), with one sentence of what changes in the area. Under it one level-4 heading for each construct changed, named "<Area> · <construct>" as its construct page names it (Workstreams · Presence and windows), saying what changes in it and why, told once across every arc, with the real values it names. Blocks inside a construct: PARAGRAPH, LIST, TABLE, DIAGRAM where the change is a shape, SURFACE_PREVIEW where it is a screen, QUOTE for the developer's words. Reader gets: what will be true when it is done, by construct. How to divide: an area is one part of one domain; a construct splits when it changes in two unrelated ways, each with its own reason; two constructs merge when they change together for one reason; a construct no arc changes is not listed; a decision that is still open says which question holds it and goes in Open questions. -->

### Arcs

<!-- Heading: "Arcs". Blocks: the EXTENSION block DEVEX.WORKSTREAM_ARCS, then DEVEX.WORKSTREAM_PROGRESS
     with `arcType` and `arc` null. The arcs are the plan: one row for each, ideate first and follow-ups last, drawn from the arcs' state. Reader gets: the plan and where it stands. -->

### How

<!-- Heading: "How". Blocks: a PARAGRAPH for the order the releases run, then one level-3 heading for each repository the work touches, named as the workspace names it (spn-foundation, atelier-platform), and a last one, The workspace, for the workstream's own pages, notes and samples where they apply. Each says what changes there, names the constructs it carries from What, and states what it ships (the release and its kind, or nothing) and what it waits on. Blocks: PARAGRAPH, LIST, TABLE. Reader gets: what changes in each place, and in what order. How to divide: a repository takes its own part as soon as it ships on its own or holds a construct no other repository holds; a repository with a docs-only change joins the repository that releases it; list the repositories in release order, never in the order the arcs run. -->

### Open questions

<!-- Heading: "Open questions". Blocks: the EXTENSION block DEVEX.WORKSTREAM_QUESTIONS with `arcType` and
     `arc` null and `status` OPEN. Reader gets: what waits for them. Leave the part out when no card is open. -->

### Deferred

<!-- Heading: "Deferred". Blocks: one card for each group of things left out, written `:::card[Group]` and named for what the things have in common (Support web apps, Agent and plugins), and in it one `:::records{view=rows}` block, a row for each thing: its title in bold and two facts under it, `Why:` a plain sentence of why not now (a parked suggestion says "parked as a suggestion") and `Needed for:` the event that brings it back, a decision or a release and never "later". Example: `:::card[Pricing]`, `:::records{view=rows}`, `- **Season discount for a whole academy**`, `  - Why: an academy price below the sum of its workshops is not built`, `  - Needed for: a decision, once academies ask for it`, `:::`, `:::`. Reader gets: what was parked on purpose, and what would bring it back. How to divide: a group splits when two things come back on different events; a group of one thing joins the nearest group. Leave the part out when nothing is deferred. -->
