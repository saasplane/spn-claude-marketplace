<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/docs/guides/move-template.md",
        "section": null,
        "seen": "aa408817"
      }
    ]
  },
  "template": {
    "pages": [
      "GUIDE_TOPIC"
    ],
    "areas": [
      "moves",
      "move-to-a-release"
    ],
    "head": "TOPIC",
    "rail": true,
    "sections": [
      {
        "heading": null,
        "required": false,
        "note": "The version this guide carries an app to, and what it carries, in a sentence or two."
      },
      {
        "heading": "Who must read this",
        "required": true
      },
      {
        "heading": "What changes",
        "required": true
      },
      {
        "free": true,
        "min": 1,
        "note": "The move itself: how to move, or each step in order, and any part the move needs to name, such as a before and after, what does not change, or what to do when a step fails.",
        "divide": {
          "one": "one step of the move, or one part of the change the reader must read before the next step",
          "split": "when it holds two actions, or runs past about five blocks",
          "merge": "a step of one sentence joins the step before it",
          "order": "the order the reader works"
        }
      },
      {
        "heading": "Result",
        "required": true
      },
      {
        "heading": "Related",
        "required": false
      }
    ]
  },
  "page": {
    "id": "{{ID}}",
    "title": "Move to {{SUBJECT}}",
    "type": "DOMAIN_CAPABILITY",
    "lenses": [],
    "status": "PLANNING",
    "summary": "{{WHAT BREAKS}}",
    "keywords": [
      "migration",
      "upgrade",
      "breaking change"
    ]
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § The guide page — stages, and steps that number themselves · § The templates — the pages, and the two seat files behind them
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- A MOVE GUIDE: one app carried past one breaking release, as a `GUIDE_TASK` record of the guides items dataset, in its Moves category, with slug <version>-<subject>
     (or move-to-a-release/ in a platform). You write this file; a guides site copies it word for word as a
     GUIDE_TOPIC page in its Moves group. Its shape is not a task guide's: it opens on the release, not on a task.
     Four things, in this order: who must move, what the release changes, the steps that carry the app across,
     and how you check it worked. A page may keep a before-and-after, a "What does not change" and an
     "If something fails" among its steps, because they are part of the move.
     Placeholders: {{VERSION}} the release · {{SUBJECT}} what it changes, named for the change. -->

# Move to {{SUBJECT}}

`For: {{who moves}}`

<!-- The release and what it carries the app past: a sentence or two. -->

## Who must read this

<!-- Who must move, and who may skip it: what a reader owns that makes the move theirs. -->

## What changes

<!-- The version, and what breaks: each old name or shape beside its new one, as a table where there are several. -->

## How to move

<!-- The steps, in the order the reader works. Each says what to do, and what you see when it worked. -->

1. **{{STEP}}.** {{what to do, and what you see}}

## Result

<!-- How you check the move worked: the command to run and what it prints, or the state the app is in. -->

## Related

<!-- The guide before this one, the guide after, and where to read more. -->
