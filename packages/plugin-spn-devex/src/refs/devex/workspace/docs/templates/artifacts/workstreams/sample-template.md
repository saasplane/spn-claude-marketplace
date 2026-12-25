<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/artifacts/workstreams/sample-template.md",
        "section": null,
        "seen": "eb1aad5d"
      }
    ]
  },
  "template": {
    "pages": [
      "SURFACE_TOPIC"
    ],
    "head": "SAMPLE",
    "rail": false,
    "sections": [
      {
        "repeat": {
          "min": 1,
          "max": null
        },
        "heading": {
          "pattern": null,
          "from": "one case of the kind, by its code"
        },
        "blocks": [
          "SURFACE_TREE",
          "FILE"
        ],
        "divide": {
          "one": "one case of the kind, drawn once, with its download",
          "split": "never; two cases are two sections",
          "merge": "never; a case stays its own section even when it looks like its neighbour",
          "order": "the order the language's samples.json lists the cases"
        }
      }
    ]
  },
  "page": {
    "id": "template-workstreams-sample",
    "title": "Sample page",
    "description": "The outline a sample page is written to: its sections, in order, and the blocks each holds.",
    "status": "DONE"
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § The surface preview · § The templates — the pages, and the two seat files behind them
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- A SAMPLE PAGE: one page of a design language's samples, in a workstream arc's sample set,
     at workstreams/<workstream folder>/arcs/<arc>/samples/<set>/pages/NN-<page>.md, a SAMPLE head naming siteType SURFACE,
     pageType TOPIC and the fields {"pageKind", "tree"}, the tree a file under the set's assets/trees/. It is built as a
     Surface page under the arc's sample address.
     Placeholders: {{KIND}} the kind of unit the page samples, such as "Cards" · {{CATEGORY}} the surface
     category · {{CASE}} one case of the kind, by its code. -->
# Sample page

## Head

<!-- Keys of the head, `<!-- spn:page { "mtype": "SAMPLE", "siteType": "SURFACE", "pageType": "TOPIC", "fields": { "pageKind": …, "tree": … } } -->`. The site's page unit draws them: the trail, the design language above the
     title, and the title. Never write them as blocks. -->

| Field | Holds |
| --- | --- |
| `title` | {{KIND}} |
| `description` | which units of the {{CATEGORY}} category the page samples, in one sentence |

## Collect

<!-- Read these before writing. A sample shows the live page's composition; it never invents a case. -->

| Read | Gives |
| --- | --- |
| the design language's `spdl.json` and `samples.json` | the kinds it picks, and each kind's cases |
| the language's `data/` and `assets/` | the words and the media each case shows |
| the catalogue's kind | the cases a kind has, and their codes |

## Body

<!-- The body's blocks, in order: one part for each case. -->

### Each case

<!-- Heading: {{CASE}}, level 2. Blocks: a SURFACE_TREE of the case's tree, from the set's assets/trees/ (`url`, with `tree` null);
     a `::file[Title]{src=…}` line where the reader downloads the case. Divide: one case is one section and never splits or merges; the cases run in the order the language's samples.json lists them.
     Reader gets: the case as it will look, with its notes. -->
