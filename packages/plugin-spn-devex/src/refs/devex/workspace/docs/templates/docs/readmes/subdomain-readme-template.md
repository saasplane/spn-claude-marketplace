<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/06-blocks.md § A domain README is the overview (the grouped form, a ## heading for each reading path)
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- spn:template {
  "kinds": [
    "SEAT_SUBDOMAIN_README"
  ],
  "head": null,
  "rail": false,
  "sections": [
    {
      "heading": null,
      "required": true,
      "note": "The head, the For line, and a lead of what this part of the domain holds and who reads it.",
      "depth": {
        "lines": 3
      }
    },
    {
      "heading": "Who this is for",
      "required": false,
      "note": "Who reads this area and what each reads it for.",
      "depth": {
        "lines": 1
      }
    },
    {
      "heading": "If this is your first session",
      "required": false,
      "note": "The one page to open first, and why.",
      "depth": {
        "lines": 1
      }
    },
    {
      "repeat": {
        "min": 1,
        "max": null
      },
      "heading": {
        "pattern": null,
        "from": "reading path, or chapter"
      },
      "note": "The chapters of one path as level-3 sections, each with two to four paragraphs, its Helps you decide line and its link.",
      "divide": {
        "one": "one reading path, or chapter",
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
      "note": "A table of the rules the chapters here decide and others rely on.",
      "depth": {
        "items": 1,
        "block": "table"
      }
    }
  ],
  "exemplars": [
    "docs/02-constructs/01-devex/README.md"
  ]
} -->
<!-- A SUBDOMAIN README is the overview of one part of a domain: its chapters fall into reading paths, each a ## heading with its chapters beneath as ###. It lives at docs/<seat>/<NN-domain>/<NN-part>/README.md. -->
# {{Part}}

`For: {{Persona}}` · `Status: {{status}}`

{{What this part holds, and who reads it.}}

## {{Reading path}}

### {{Chapter}}

{{Two to four paragraphs on what the chapter says.}}

**Helps you decide:** {{what you settle there}}. [{{Chapter}}]({{link}})

## Shared rules

| Rule | Decided in | Relied on in |
| --- | --- | --- |
| {{rule}} | {{chapter}} | {{chapter}} |
