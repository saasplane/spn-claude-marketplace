<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/artifacts/workstreams/workstream-template.md",
        "section": null,
        "seen": "76bb2d0b"
      }
    ]
  },
  "template": {
    "pages": [
      "WORKSTREAMS_WORKSTREAM"
    ],
    "head": "APPROACH",
    "rail": true,
    "sections": [
      {
        "heading": "Why",
        "required": true,
        "note": "The problem, one level-3 heading for each domain the work touches, named by the domain alone (Product, Data, Server, Web, Infra, Surface, Analytics, DevEx).",
        "subsections": [
          {
            "repeat": {
              "min": 1,
              "max": null
            },
            "heading": {
              "pattern": null,
              "from": "one domain the work touches, as one word from the domain list"
            },
            "blocks": [
              "PARAGRAPH",
              "LIST",
              "TABLE",
              "QUOTE",
              "CALLOUT"
            ],
            "divide": {
              "one": "one domain: what is wrong in it today, who sees it and what it costs, with the number or the words it comes from",
              "split": "never: a problem that spans two domains is told in the one that pays most and named in the other",
              "merge": "a domain with one sentence of problem joins the domain nearest to it",
              "order": "the domain list's order: Product, Data, Server, Web, Infra, Surface, Analytics, DevEx"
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
        "heading": "What",
        "required": true,
        "note": "The outcome, the same level-3 headings as Why, in the same order. The domains of What equal the domains of Why, and together they equal the union of the domains of the arcs.",
        "subsections": [
          {
            "repeat": {
              "min": 1,
              "max": null
            },
            "heading": {
              "pattern": null,
              "from": "the same domain as its Why heading"
            },
            "blocks": [
              "PARAGRAPH",
              "LIST",
              "TABLE",
              "DIAGRAM",
              "SURFACE_PREVIEW",
              "QUOTE"
            ],
            "divide": {
              "one": "one domain: what is true when the work is done, told once across every arc, at the altitude of a summary",
              "split": "never: a domain is one heading, and the arcs that change it are drawn in the Plan",
              "merge": "a domain with one sentence of outcome joins the domain nearest to it",
              "order": "the same order as Why"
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
      ".spndevex/workstreams/backlog/041-improvements/approach.html (its Why and What)"
    ]
  },
  "page": {
    "id": "template-workstreams-workstream",
    "title": "Workstream page",
    "description": "The outline a workstream page is written to: its sections, in order, and the blocks each holds.",
    "status": "DONE"
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § The approach document — a workstream's, never a repository's · § The workstream page and the arc page, as page files
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- A WORKSTREAM PAGE: a workstream's home on the workstreams site, at workstreams/<workstream folder>/approach.md,
     an APPROACH page. It is written for the developer who reads it to understand, decide and approve, and it has
     three zones. The HEADER and the AFTER containers are drawn from the workstream's records and are never
     written. The CONTENT is this Markdown, wrapped whole, and it holds only Why and What, each with one
     level-3 heading for each domain. Nothing drawn sits inside it, and it holds no masthead and no data.
     Placeholders: {{SUBJECT}} the workstream's subject, in plain words · {{GOAL}} what changes when it is
     done, in one sentence. -->
# Workstream page

## Head

<!-- Keys of the head, `<!-- spn:page { "mtype": "APPROACH", "code": … } -->`. The head is drawn, never written: the
     breadcrumb, the kind eyebrow, the title and summary (the workstream record's `name` and `goal`), the badges
     (status, owner, opened, questions), then a second band with the facts grid (Products, Areas, Functions,
     Updated, Repositories) and GOALS, set apart by the design language's section gap. GOALS is one card for each
     goal (two across on a wide screen, stacked on a phone): the code eyebrow, the noun title, the aim and a
     Dashboard link, then a row for each KPI with its name and direction, the expected change in bold and one
     short basis line with the full basis in a tooltip, then one closed How fold for each goal. Status is not in
     the head or the side column: it is a floating bar at the bottom of the page, and the side holds only Contents. Areas are read from the
     arcs' content headings. There is no Done when in the head; it is shown once, in the follow-ups Close. -->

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
| the workstream's `approach.html`, while it has one | the argument: why and what |
| `suggestions.jsonl`, `questions.jsonl` | what was decided, and what is open |
| `arcs/*/state.json` | the arcs and their rows, which the drawn containers show |

## Before you write

<!-- What to gather first. A page written from memory comes out thin. -->

| Gather | Where it lives | It feeds |
| --- | --- | --- |
| the goal in the developer's words, and who it serves | the workstream's first suggestion and its question cards; the workspace's goals | every Why heading |
| what is wrong today, seen and measured | the developer's words in the cards, a report of the repository, a run of the running app | each Why heading |
| the domains the work touches | the arcs' content headings, and the book's construct pages | the headings of Why and of What |
| what will be true when it is done | the decided suggestions and answered cards | each What heading |

<!-- Write Why, then What. The header, GOALS, How, Deferred, Plan and Questions are drawn from the records:
     How from the arcs' repositories in release order, one table (repository, kind, arcs, rows, ships), Deferred from the parked suggestions and the backlog
     leftovers by domain, Plan from the arcs and rows, Questions from the open cards. Write nothing into them. -->

## Body

<!-- The body has two parts, in this order, under exactly these names. A heading is a noun of one or two words,
     never a sentence; an unknown heading, a heading for a data section and a heading with a verb are refused,
     and a missing written section is reported. -->

### Why

<!-- Heading: "Why", level 2, then one level-3 heading for each domain the work touches, in the order Product, Data, Server, Web, Infra, Surface, Analytics, DevEx. Blocks fit: PARAGRAPH for the problem in the reader's words, LIST for the things seen, TABLE for numbers, QUOTE for the developer's words, CALLOUT (`> [!NOTE]`) for the one cost of not doing it. Reader gets: what is wrong in each domain and what it costs. How to divide: one heading for each domain and no more; a domain with one sentence joins its nearest neighbour; a problem that spans two domains is told where it costs most. The arcs' domains and these headings are the same set. -->

### What

<!-- Heading: "What", level 2, then the same level-3 headings as Why, in the same order. Blocks fit: PARAGRAPH, LIST, TABLE of real values, DIAGRAM where the change is a shape, SURFACE_PREVIEW where it is a screen, QUOTE. Reader gets: what will be true when the work is done, told once across every arc and never as code, paths or a diff, which the arcs show. How to divide: the same as Why; a domain no arc changes is not listed. A decision still open is not written here: its card is drawn under Questions. -->
