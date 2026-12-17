<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § The sources of a site — content, data and artifacts · § The templates — the pages, and the two seat files behind them
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- spn:template {
  "kinds": [
    "SURFACE_WORLD"
  ],
  "head": "SAMPLE",
  "rail": true,
  "sections": [
    {
      "heading": null,
      "required": true
    },
    {
      "repeat": {
        "min": 0,
        "max": null
      },
      "heading": {
        "pattern": null,
        "from": "one business model, or one kind of record"
      },
      "blocks": [
        "TABLE",
        "PARAGRAPH"
      ],
      "divide": {
        "one": "one business model, or one kind of record with its records in a table",
        "split": "when a kind holds more than about thirty records, it gets its own page",
        "merge": "a kind with a handful of records joins the kind it is read with",
        "order": "the order the dataset's types.json lists the kinds"
      }
    }
  ]
} -->
<!-- A SURFACE WORLD PAGE: the made-up records a design language's screens read: the dataset's overview, or one kind of record. The live site draws it from the language, so a sample is how an arc proposes it by hand. Read this
     outline, collect, then write the page in an arc's sample set at
     workstreams/<workstream folder>/arcs/<arc>/samples/<set>/pages/NN-<page>.md, a SAMPLE page whose head names
     siteType SURFACE and pageType WORLD. It is built as a Surface page under the arc's sample address.
     Placeholders: {{LANGUAGE}} the design language's name · {{PART}} one part the page states. -->

# Surface world page

## Head

<!-- Keys of the head, `<!-- spn:page { "mtype": "SAMPLE", "siteType": "SURFACE", "pageType": "WORLD", "fields": {} } -->`. The site's page unit
     draws the trail, the design language above the title, and the title. Never write them as blocks. -->

| Field | Holds |
| --- | --- |
| `title` | the dataset's domain for the overview, or the kind of record, such as `Items` |
| `description` | the dataset's line, or how many records of the kind it holds |

## Collect

<!-- Read these before writing. A world page shows the dataset as it is; it never invents a record. -->

| Read | Gives |
| --- | --- |
| `data/datasets/<name>/index.json` | the domain, its line, today's date, the currency and the business models |
| `data/datasets/<name>/types.json` | each kind, its file and the roles of its columns |
| `data/datasets/<name>/records/<file>.json` | the records of one kind |

## Body

<!-- The body's blocks, in order. Each model or kind is a table because the records are the page; the opening is free. -->

### Opening

<!-- Heading: none. Blocks: a paragraph, the dataset's line or how many records of the kind there are; facts (today, currency) on the overview; a table of the records on a kind's page. Reader gets: what the world is. -->

### Each model or kind

<!-- Heading: {{PART}}, level 2: "Business models" on the overview, with a table `Model | Reads`. Blocks: a table, one row for each record,
     columns from the kind's roles. Divide: one heading is one business model or one kind of record; a kind of more than about thirty records gets its own page;
     a kind of a handful joins the kind it is read with; they run in the order types.json lists them. Reader gets: the records behind the screens. -->
