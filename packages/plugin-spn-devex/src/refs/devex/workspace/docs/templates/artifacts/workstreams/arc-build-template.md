<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/artifacts/workstreams/arc-build-template.md",
        "section": null,
        "seen": "fa87d16f"
      }
    ]
  },
  "template": {
    "pages": [
      "WORKSTREAMS_ARC"
    ],
    "head": "ARC",
    "rail": true,
    "sections": [
      {
        "heading": "Today",
        "required": true,
        "note": "What exists now, one level-3 heading for each domain the arc touches (two to four), as an explanation in plain words with no code.",
        "subsections": [
          {
            "repeat": {
              "min": 1,
              "max": 4
            },
            "heading": {
              "pattern": null,
              "from": "one domain the arc touches, as one word from the domain list"
            },
            "blocks": [
              "PARAGRAPH",
              "LIST",
              "TABLE"
            ],
            "divide": {
              "one": "one domain: what exists, what goes wrong and where it sits, in plain words, with at most one block and no code",
              "split": "never: a domain is one heading",
              "merge": "a domain of one sentence joins the domain it explains",
              "order": "the domain list's order"
            },
            "depth": {
              "lines": 1
            }
          }
        ]
      },
      {
        "heading": "Proposed",
        "required": true,
        "note": "The change, by domain, only the domains changed, in the order Product, Data, Server, Web, Infra, Surface, Analytics, DevEx; under each one level-4 heading for each change, a noun.",
        "subsections": [
          {
            "repeat": {
              "min": 1,
              "max": 8
            },
            "heading": {
              "pattern": null,
              "from": "one domain the arc changes, as one word from the domain list"
            },
            "divide": {
              "one": "one domain: its changes, each a noun with its block",
              "split": "never: a domain is one heading",
              "merge": "a domain with one change joins no other; it stands with its one change",
              "order": "Product, Data, Server, Web, Infra, Surface, Analytics, DevEx"
            },
            "subsections": [
              {
                "repeat": {
                  "min": 1,
                  "max": null
                },
                "heading": {
                  "pattern": null,
                  "from": "one change, a noun of at most three words (Booking, Payout job, Course page)"
                },
                "blocks": [
                  "DIFF",
                  "CODE",
                  "TREE",
                  "SURFACE_PREVIEW",
                  "TABLE",
                  "DIAGRAM",
                  "LIST"
                ],
                "divide": {
                  "one": "one change: one or two sentences, then its block (a diff, a new file, a screen, a table of values or a figure) and nothing after it",
                  "split": "when a change touches two files for two reasons",
                  "merge": "two changes in one file that change for one reason",
                  "order": "the order the changes connect, each after the one it depends on"
                }
              }
            ]
          }
        ]
      }
    ]
  },
  "page": {
    "id": "template-workstreams-arc-build",
    "title": "Build arc page",
    "description": "The outline a build arc page is written to: its sections, in order, and the blocks each holds.",
    "status": "DONE"
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § The workstream page and the arc page, as page files
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- A BUILD PAGE: one build arc of a workstream, at workstreams/<workstream folder>/arcs/N<nnn>/arc.md, an ARC
     page, written for the developer who reads it to decide and approve. It has three zones. The HEADER (breadcrumb,
     ARC <n> eyebrow, title, summary, badges) and the AFTER containers (Landing, Questions) are drawn from records
     and never written. The CONTENT is this Markdown, wrapped whole: Today and Proposed under exactly those names.
     It argues nothing the approach page argues. Placeholders: {{NAME}} the arc's name, such as "Course booking" ·
     {{OUTCOME}} what the arc leaves done, in one sentence. -->
# Build page

## Head

<!-- Keys of the head, `<!-- spn:page { "mtype": "ARC", "code": … } -->`. The head is drawn: the breadcrumb, the kind
     eyebrow (ARC <n>), the title and summary (the arc record's `title` and `goal`), and the badges: status, *n of m rows*,
     KPIs and questions. Never write them as a block and never type a status or a count. -->

| Field | Holds |
| --- | --- |
| `title` | {{NAME}} |
| `description` | {{OUTCOME}} |
| `code` | the arc's number such as `N001` |

## Collect

<!-- Read these before writing. -->

| Read | Gives |
| --- | --- |
| the arc's row on the approach page, and its decisions | what the arc does, and the domains it touches |
| `arcs/<arc>/sheet.json` | each file operation, so a diff is copied from its entry and checked against it |
| `arcs/<arc>/facts.jsonl` | what each file holds today, pinned to its commit |

## Before you write

<!-- A reviewer decides from this page, so it shows every change as a real one. -->

| Gather | Where it lives | It feeds |
| --- | --- | --- |
| the people the arc serves and what they do today | the people of the product's data, the app's pages | each Today heading |
| the files that change, and what each holds today | the change sheet's entries, and the files read at their commit | the Today explanations, and each diff or new file |
| the behaviours before and after | the behaviours files of the book, and the person each is for | Product |
| the metrics and goals the arc moves | the workstream's value file and the KPI catalogue | Product and Analytics |

## Body

<!-- The body has two parts, in this order, under exactly these names. A heading is a noun of one or two words. -->

### Today

<!-- Heading: "Today", level 2, then one level-3 heading for each domain the arc touches, two to four. Blocks fit: PARAGRAPH, at most one TABLE or LIST. It is an explanation in plain words, with real names and values, and no code: a diff or a file belongs in Proposed. Reader gets: the thing as it is, by domain. How to divide: one heading for each domain; a domain of one sentence joins the domain it explains. -->

### Proposed

<!-- Heading: "Proposed", level 2, then one level-3 heading for each domain the arc changes, in the order Product, Data, Server, Web, Infra, Surface, Analytics, DevEx, and only the domains changed. Under each, one level-4 heading for each change, a noun, then one or two sentences and its block. Blocks fit by domain: Product shows behaviours before and after in the words of the person they are for, a journey step as a DIAGRAM, a KPI added or a goal changed as a TABLE of values; Data a DIFF of the contract or the schema; Server a DIFF or a new file as CODE; Web a SURFACE_PREVIEW of the screen; Infra a TABLE of values; Surface a SURFACE_PREVIEW or a TABLE; Analytics a TABLE of the metric; DevEx a LIST or a TREE of the command or the file. A diff is copied from its change-sheet entry and checked against it. Each change lands in the repository that owns it, which Landing shows. Reader gets: the thing as it will be. How to divide: a change is one noun and one block; two changes in one file for one reason merge; a domain with no change has no heading. -->

### Drawn containers

<!-- Nothing here is written. The AFTER zone draws, in this order, from the records:
     Landing    ▸ one group for each repository, in release order: version · after · files · generated files folded ·
                  BEHAVIOURS (the sentence, its id small) · TESTS · AFFECTS.
     Questions  ▸ one card for each open question. -->
