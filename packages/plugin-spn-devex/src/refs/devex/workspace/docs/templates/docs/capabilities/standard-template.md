<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/docs/capabilities/standard-template.md",
        "section": null,
        "seen": "36ce3dc8"
      }
    ]
  },
  "template": {
    "pages": [
      "SEAT_CAPABILITY"
    ],
    "head": "TOPIC",
    "rail": false,
    "exemplars": [
      "docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md",
      "docs/04-capabilities/01-devex/05-workspace/04-docs/06-blocks.md"
    ],
    "sections": [
      {
        "heading": null,
        "required": true,
        "note": "The opening: what the chapter states and who it binds, in a short paragraph.",
        "depth": {
          "lines": 2
        }
      },
      {
        "repeat": {
          "min": 1,
          "max": null
        },
        "heading": {
          "pattern": null,
          "from": "one standard the chapter states"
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
              "from": "one rule, case or part of the standard"
            },
            "depth": {
              "lines": 3
            }
          }
        ],
        "divide": {
          "one": "one standard, stated once",
          "split": "when a standard holds two kinds of rule, its parts become ### sections",
          "merge": "a standard of one sentence joins the one before it",
          "order": "the order a builder meets them"
        }
      }
    ]
  },
  "page": {
    "type": "DOMAIN_CAPABILITY"
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/03-tree.md § What — capabilities: the standard here, a chapter per construct everywhere else
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- A STANDARD CHAPTER: a capability chapter of the foundation, which states the standard itself rather than one package's realization. Each ## is one standard; a standard that holds several rules or cases splits them into ### sections. A package's own chapter starts from the capability template instead. -->
# {{Standard}}

{{What the chapter states and who it binds.}}

## {{One standard}}

{{The standard, in the reader's words.}}

### {{One rule or case}}

{{What it asks, and the case that shows it.}}
