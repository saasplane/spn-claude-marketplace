<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/06-blocks.md § A domain README is the overview
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- spn:template {
  "kinds": [
    "SEAT_DOMAIN_README"
  ],
  "head": null,
  "rail": false,
  "sections": [
    {
      "heading": null,
      "required": true,
      "note": "The head, the For line, then the intro and the promise: what the domain is for and what the reader can do once the path is read.",
      "depth": {
        "lines": 3
      }
    },
    {
      "heading": "Who this is for",
      "required": false,
      "note": "The people it serves, and the decisions they can take after it.",
      "depth": {
        "lines": 2
      }
    },
    {
      "heading": "If this is your first session",
      "required": false,
      "note": "What to know before, or the one thing to unlearn.",
      "depth": {
        "lines": 1
      }
    },
    {
      "heading": "Map",
      "required": false,
      "note": "A map or chain figure of the chapters in reading order.",
      "depth": {
        "lines": 3,
        "figure": true
      }
    },
    {
      "repeat": {
        "min": 1,
        "max": null
      },
      "heading": {
        "pattern": null,
        "from": "chapter, or a reading path holding chapters"
      },
      "note": "A short account of what the chapter says, then a Helps you decide line for what the reader settles there, then the link.",
      "divide": {
        "one": "one chapter, or a reading path holding chapters",
        "split": "when it holds two things a reader looks up separately",
        "merge": "a part of one sentence joins its neighbour",
        "order": "the order the reader works"
      },
      "depth": {
        "lines": 2
      },
      "subsections": [
        {
          "repeat": {
            "min": 0,
            "max": null
          },
          "heading": {
            "pattern": null,
            "from": "one chapter or topic of the group, linked"
          },
          "depth": {
            "lines": 2
          }
        }
      ]
    },
    {
      "heading": "Shared rules",
      "required": false,
      "note": "A table of the rules each chapter decides and others rely on, with where each is decided and relied on.",
      "depth": {
        "items": 1,
        "block": "table"
      }
    }
  ],
  "exemplars": [
    "docs/02-constructs/01-devex/05-workspace/README.md",
    "docs/02-constructs/02-support/05-surface/README.md"
  ]
} -->
<!-- A DOMAIN README is the domain's overview: one hand-written section for each chapter, moved in the same arc as the chapter. It lives at docs/<seat>/<NN-domain>/README.md. -->
# {{Domain}}

`For: {{Persona}}` · `Status: {{status}}`

{{The intro and the promise: what the domain is for, and what you can do once you have read the path.}}

## Who this is for

{{The people it serves, and the decisions they can take after it.}}

## If this is your first session

{{What to know before, or the one thing to unlearn.}}

## Map

```chain
{{the chapters in reading order}}
```

## {{Chapter}}

{{A short account of what the chapter says.}} **Helps you decide:** {{what you settle there}}. [{{Chapter}}]({{link}})

## Shared rules

| Rule | Decided in | Relied on in |
| --- | --- | --- |
| {{rule}} | {{chapter}} | {{chapter}} |
