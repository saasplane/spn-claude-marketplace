<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/docs/readmes/dataset-readme-template.md",
        "section": null,
        "seen": "a7cb4452"
      }
    ]
  },
  "agentInstructions": "Before writing. Open the dataset: its name and description, its record types, a few records of each, and what reads it. Read the README of the nearest dataset, so the two say the same things in the same order.\n\nWho reads it. A person or an agent about to add or change a record, who wants to know whether it belongs here and what must stay true. They will read it once, before their first change.\n\nThe opening. One or two sentences: what the records are and which page, product or test reads them. Too thin: the blog's data. Right: the posts of the academy's blog, with their categories, tags and authors; the blog site reads them from here.\n\nThe facts. One line each. The owner is the team or level that answers for the data. The reference date is the day the story is told from, or none with the reason, such as real days or no dates. Say it is private when nothing may serve it to the public, and leave that line out otherwise. Add a line for anything a writer would otherwise break: a list that is only ever added to, a figure that is kept elsewhere, two records that must agree.\n\nWhat it holds. One row for each record type: its code, and what one record is in the reader's words. Say what the records tell where they tell a story, such as which one shows the empty case. Leave out how many there are: the number is wrong at the next change.\n\nPictures still awaited. Only where a record waits for one: which record, and what the picture should show. Leave the section out when none waits.\n\nBefore saving. Every record type of the dataset has its row, every link opens, and no placeholder is left.",
  "page": {
    "id": "template-dataset-readme",
    "title": "README of a dataset or a site",
    "description": "Use it for the README beside a dataset's or a site's records, which says what the folder holds and what its data must keep to.",
    "keywords": [
      "dataset",
      "site",
      "readme",
      "record types",
      "reference date"
    ]
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § Page kind templates
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->

# {dataset-code}

{What the records are, and what reads them, in one or two sentences}

- **Owner.** {The team or level that answers for the data}
- **Reference date.** {The day the story is told from, or none and why}
- **Private only.** {Why nothing serves it to the public}
- **{What a writer must keep true}.** {The rule, and what breaks without it}

## What it holds

| Record type | One record is |
| --- | --- |
| `{RECORD_TYPE}` | {what it stands for, in the reader's words} |

## Pictures still awaited

- `{record-id}`: {what the picture should show}
