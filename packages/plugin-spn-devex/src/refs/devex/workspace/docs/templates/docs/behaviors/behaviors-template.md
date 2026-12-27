<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/docs/behaviors/behaviors-template.md",
        "section": null,
        "seen": "293b9c21"
      }
    ]
  },
  "template": {
    "pages": [
      "DOCS_SEAT_BEHAVIORS"
    ],
    "head": "TOPIC",
    "rail": false,
    "sections": [
      {
        "heading": "Overview",
        "required": true,
        "note": "One sentence naming the construct whose promises the page lists.",
        "depth": {
          "lines": 1
        }
      },
      {
        "heading": "Promises",
        "required": true,
        "note": "The one table of promises: Id, Who, Does, Sees, Type, Tier, Status, Updated at.",
        "depth": {
          "items": 1,
          "block": "table"
        }
      },
      {
        "free": true,
        "min": 0,
        "note": "Sections after the table, such as the retired ids.",
        "divide": {
          "one": "one thing the page needs",
          "split": "when it holds two",
          "merge": "a section of one sentence joins its neighbour",
          "order": "after the sections the template fixes"
        }
      }
    ]
  },
  "page": {
    "id": "behaviors-{{domain}}-{{name}}",
    "title": "{{Topic}} — What It Promises",
    "type": "DOMAIN_BEHAVIORS",
    "lenses": [
      "{{LENS}}"
    ],
    "status": "PLANNING",
    "description": "{{One sentence: the promises this topic makes.}}",
    "summary": "{{One optional paragraph: who the promises are for and what the table holds.}}",
    "personaCodes": [
      "{{PERSONA_CODE}}"
    ],
    "keywords": []
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/03-tree.md § What — behaviors · 02-document.md § Personas are one table per repository · doc-sets.md § What each seat holds
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- ONE BEHAVIOURS FILE: the rows of one topic, in `docs/03-behaviors/<domain>/<name>.md`, beside the construct of the same
     number. An author writes it by hand. In a foundation a row is a promise: `Type` reads `PROMISE` and there is no
     status. Every behaviour table takes the same eight columns; in a foundation `Tier`, `Status` and `Updated at` read `—`, and a built
     repository's run writes them.
     Placeholders: {{Topic}} the construct's name · {{ID_PREFIX}} the domain that would have to change if the behaviour
     changed · {{TOPIC}} the topic in capitals · {{LENS}} the lenses · {{Persona}} a ROLE, PERSON or SYSTEM row of `01-purpose/03-who.md`. -->

## Overview

[{{Construct}}]({{relative path to the construct file}}.md) makes the promises listed below. Each row says what somebody can do and what they see when they do it.

## Promises

<!-- One table, one row for each promise. Every `Who` resolves to a ROLE, PERSON or SYSTEM row of `01-purpose/03-who.md`, never a CUSTOMER or BUILDER row. Every noun
     resolves to the glossary. A file with no rows is honest wherever the product is not built. -->
| Id | Who | Does | Sees | Type | Tier | Status | Updated at |
| --- | --- | --- | --- | --- | --- | --- | --- |
| {{ID_PREFIX}}.{{TOPIC}}.01 | {{Persona}} | {{what they can do}} | {{what they see when they do it}} | PROMISE | — | — | — |
