<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § The sources of a site — content, data and artifacts · § The templates — the pages, and the two seat files behind them
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- spn:template {
  "kinds": [
    "SURFACE_RULES"
  ],
  "head": "SAMPLE",
  "rail": true,
  "sections": [
    {
      "heading": null,
      "required": false
    },
    {
      "repeat": {
        "min": 1,
        "max": null
      },
      "heading": {
        "pattern": null,
        "from": "one part of the language the page states: a domain, a shared value, a category's Person, Navigation, Words, Pages or Flows, or one gap"
      },
      "divide": {
        "one": "one part the language states, as its own spdl.json states it",
        "split": "when a part holds two kinds of rule, such as words and navigation",
        "merge": "a part with one fact joins the part before it",
        "order": "the order spdl.json states them"
      }
    }
  ]
} -->
<!-- A SURFACE RULES PAGE: what a design language says: its domain, its shared values, and the person, words, pages and flows of each category. The live site draws it from the language, so a sample is how an arc proposes it by hand. Read this
     outline, collect, then write the page in an arc's sample set at
     workstreams/<workstream folder>/arcs/<arc>/samples/<set>/pages/NN-<page>.md, a SAMPLE page whose head names
     siteType SURFACE and pageType RULES. It is built as a Surface page under the arc's sample address.
     Placeholders: {{LANGUAGE}} the design language's name · {{PART}} one part the page states. -->

# Surface rules page

## Head

<!-- Keys of the head, `<!-- spn:page { "mtype": "SAMPLE", "siteType": "SURFACE", "pageType": "RULES", "fields": {} } -->`. The site's page unit
     draws the trail, the design language above the title, and the title. Never write them as blocks. -->

| Field | Holds |
| --- | --- |
| `title` | the page's subject, such as `Overview`, `Shared` or a category's name |
| `description` | what the page states, in one sentence |

## Collect

<!-- Read these before writing. A rules page restates `spdl.json` in words; it never adds a rule the file does not hold. -->

| Read | Gives |
| --- | --- |
| the language's `spdl.json` | its name, what it extends, its dataset, its domain, shared values, categories and gaps |
| the catalogue's category | the words the category's kinds use |

## Body

<!-- The body's blocks, in order. -->

### Opening

<!-- Heading: none. Blocks: a paragraph, or facts (`:::records{view=facts display=line}`): name, extends, dataset. Leave it out on a category page. Reader gets: which language and where it stands. -->

### Each part

<!-- Heading: {{PART}}, level 2: Domain, References, a shared value, Person, Navigation, Words, Pages, Flows, or a gap. Blocks:
     facts for a set of values; a table for pages (`Page | Record | As`) or flows (`Flow | Pages`); a paragraph for a source and a reason.
     Divide: one heading is one part the language states; split a part that holds two kinds of rule; join a part of one fact to the part before it;
     run them in the order spdl.json states them. Reader gets: what the language says about this part. -->
