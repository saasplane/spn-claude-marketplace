<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/docs/guides/guide-template.md",
        "section": null,
        "seen": "5a7a9f26"
      }
    ]
  },
  "template": {
    "pages": [
      "GUIDE_TOPIC"
    ],
    "head": "TOPIC",
    "rail": true,
    "sections": [
      {
        "heading": null,
        "required": false,
        "note": "The For line, and a sentence or two the guide opens on before its Overview."
      },
      {
        "heading": "Overview",
        "required": true
      },
      {
        "heading": "Before you start",
        "required": true
      },
      {
        "repeat": {
          "min": 1,
          "max": null
        },
        "heading": {
          "pattern": null,
          "from": "a stage, named for what is true when it ends"
        },
        "divide": {
          "one": "one stage: a state the reader reaches, with its steps",
          "split": "when a stage holds two outcomes, or more than about six steps",
          "merge": "a stage of one step joins the stage before it",
          "order": "the order the reader works"
        },
        "subsections": [
          {
            "repeat": {
              "min": 1,
              "max": null
            },
            "heading": {
              "pattern": null,
              "from": "a step, named for what the reader does"
            },
            "divide": {
              "one": "one thing the reader does and can then check",
              "split": "when it holds two actions, or runs past about five blocks",
              "merge": "a step of one sentence joins the step before it",
              "order": "the order the reader works"
            }
          }
        ]
      },
      {
        "heading": "Result",
        "required": false
      },
      {
        "heading": "If something fails",
        "required": false
      },
      {
        "heading": "Where to go next",
        "required": true
      },
      {
        "heading": "Related",
        "required": false
      }
    ],
    "exemplars": [
      "docs/guides/guide-sample.md"
    ]
  },
  "page": {
    "id": "{{ID}}",
    "title": "{{TASK}}",
    "type": "DOMAIN_CAPABILITY",
    "lenses": [],
    "status": "PLANNING",
    "summary": "{{OUTCOME}}",
    "keywords": []
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § Guide page · § Page templates
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- A GUIDE: one task, as stages of steps, as a `GUIDE_TASK` record of the guides items dataset, its text in the record's body file. You write that file;
     a guides site copies it word for word as a GUIDE page, and the site's page unit draws its head from
     the block below (the title, the For line from `readers`, the outcome, the level and the minutes).
     Keep only the stages the task has. A step numbers itself, so never type a number.
     Placeholders: {{TASK}} the task, named as the task · {{OUTCOME}} what you have at the end, in the
     reader's own terms · {{STAGE}} a stage, named for what is true when it ends · {{STEP}} a step, named
     for what you do. -->

<!-- Read one finished page first: guide-sample.md, beside this file. Its words are never copied. Any block of the blocks reference may be used, picked by its purpose. -->

# {{TASK}}

`For: {{who does this}}`

## Overview

<!-- What you have at the end, in your own terms, and how the guide runs, in a sentence or two. -->

## Before you start

<!-- What must be true first. Where each need has a command that checks it, write one row each, in a table; where it is one sentence, write the sentence. -->

| You need | Check it with |
| --- | --- |
| {{what}} | `{{command}}` |

## {{STAGE}}

<!-- One sentence: what this stage gets you. Then its steps. -->

### {{STEP}}

<!-- Divide: one step is one thing the reader does and can then check; split a step that holds two actions or runs past about five blocks; join a one-sentence step to the step before; run them in the order the reader works. The page's head is the `spn:doc` block below, drawn as a TOPIC head.
     Every part is free: use a table in Before you start where each need pairs with a command that checks it.
     Three things, in this order: why, in one sentence; the command, as you type it; what you see, the
     line, the file or the page that shows the step worked. -->

```bash
{{command}}
```

## Result

<!-- Optional. What the reader has at the end, and how they see it. -->

## If something fails

<!-- Optional. One short paragraph for each known problem: the symptom, what it means, and what to run. A warning that belongs to a step stands in the step: `> [!WARNING] Title`, then its text on the next `>` line. -->

## Where to go next

<!-- The next task the reader may have, and what to read when a step fails. -->

## Related

<!-- Optional. Pages to read for reference. -->
