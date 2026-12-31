<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/docs/registers/register-template.md",
        "section": null,
        "seen": "afe9d93a"
      }
    ]
  },
  "template": {
    "pages": [
      "DOCS_SEAT_RULES",
      "DOCS_SEAT_DECISIONS"
    ],
    "head": "TOPIC",
    "rail": false,
    "sections": [
      {
        "heading": "Overview",
        "required": true,
        "note": "One paragraph: which node this register governs and what lands in it.",
        "depth": {
          "lines": 2
        }
      },
      {
        "repeat": {
          "min": 0,
          "max": null
        },
        "heading": {
          "pattern": null,
          "from": "place: open cards, then one section for each place in the construct tree, then parked items"
        },
        "note": "A table of rows (Decision, Why, Date) for a place; a card holds its context, options and recommendation.",
        "divide": {
          "one": "one place: open cards, then one section for each place in the construct tree, then parked items",
          "split": "when it holds two things a reader looks up separately",
          "merge": "a part of one sentence joins its neighbour",
          "order": "the order the reader works"
        }
      }
    ]
  },
  "page": {
    "id": "decisions",
    "title": "Decision Register — {{NODE}}",
    "type": "DOMAIN_CAPABILITY",
    "lenses": [
      "ARCHITECT"
    ],
    "description": "{{One sentence: what this register holds for the node.}}",
    "summary": "{{One optional paragraph: which node it governs and what lands in it.}}",
    "keywords": []
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/09-registers.md § Decisions register layout · § Writing a row · § What the pocket holds
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- ONE WRITTEN REGISTER: a decisions register is `DOCS_SEAT_DECISIONS` and a register of rules is `DOCS_SEAT_RULES`; neither names a For or Status fact.
     ONE DECISIONS REGISTER: `docs/registers/decisions.md` on a governing node. It keeps only what a chapter cannot hold: a
     choice weighed against another, a reversal, and a conflict between the book and the code. A person decides a row; the
     agent drafts it. Naming and conformance registers are not covered here.
     Placeholders: {{NODE}} the node the register governs · {{DOMAIN}} and {{SUBDOMAIN}} the place, in capitals and without
     numbers (in a repository that is not the foundation, the domain it declares and the group) · {{NNN}} the zero-padded number
     from `spn-devex docs id take` · {{YYYY-MM}} the month it was decided. -->

## Overview

{{One paragraph: which node this register governs and what lands in it.}}

<!-- Open cards come first, each in a section of its own, each headed with the id its row will take, carrying context, the
     real options and a recommendation. The chapter names no heading for that section, so none is written here. A card
     compresses to a row the moment it is decided. -->

## {{DOMAIN}}.{{SUBDOMAIN}}
<!-- One section per place, in the order of the construct tree, rows in number order. A place with no rows has no section.
     The id is the row's first cell. The decision is the ruling and nothing else, one ruling to a row. Why is the reason it
     was needed. A row states present truth and names no surface. -->
| # | Decision | Why | Date |
| --- | --- | --- | --- |
| DEC.{{DOMAIN}}.{{SUBDOMAIN}}.{{NNN}} | {{the ruling, in bold: what is now true}} | {{the reason it was needed}} | {{YYYY-MM}} |

<!-- Parked items come last, in a section of their own, each holding a position and the trigger that reopens it. The
     chapter names no heading for that section, so none is written here. -->
