<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/06-blocks.md § A domain README is the overview (CONCEPT.md is kept current the same way) · and skills/ideate § Outline
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- spn:template {
  "kinds": [
    "SEAT_CONCEPT"
  ],
  "head": null,
  "rail": false,
  "sections": [
    {
      "heading": null,
      "required": true,
      "note": "The head: the punchline in bold, the statement, and the description, each one sentence.",
      "depth": {
        "lines": 3
      }
    },
    {
      "heading": "Overview",
      "required": true,
      "note": "What the node is and what it owns, in a short paragraph and a link to the Purpose pages.",
      "depth": {
        "lines": 2
      }
    },
    {
      "heading": "Problem",
      "required": true,
      "note": "The gap this node closes, in the reader's words, and a link to where it is argued.",
      "depth": {
        "lines": 2
      }
    },
    {
      "heading": "Vision",
      "required": true,
      "note": "What is true once the gap is closed, in a sentence or two, and its link.",
      "depth": {
        "lines": 2
      }
    },
    {
      "heading": "The Way",
      "required": true,
      "note": "How the node works the SaaS Plane Way, and the link to the book's page.",
      "depth": {
        "lines": 2
      }
    },
    {
      "heading": "Approach",
      "required": true,
      "note": "What it does and what it refuses, as a short list.",
      "depth": {
        "items": 3,
        "block": "list"
      }
    },
    {
      "heading": "People",
      "required": true,
      "note": "Who consumes it and who it is not for, in a sentence and a link.",
      "depth": {
        "lines": 2
      }
    },
    {
      "heading": "Goals",
      "required": true,
      "note": "The measures of success, each one line, with a link to where each is measured.",
      "depth": {
        "lines": 2
      }
    },
    {
      "heading": "Domains",
      "required": true,
      "note": "What the node divides into, one row for each domain with its one line and its link, as a table or a cards block. Where the node divides into areas, each area is a ### section with its sentence and its cards.",
      "depth": {
        "lines": 3
      },
      "subsections": [
        {
          "repeat": {
            "min": 0,
            "max": null
          },
          "heading": {
            "pattern": null,
            "from": "one area, when the node divides into areas"
          },
          "depth": {
            "lines": 2,
            "block": "cards"
          }
        }
      ]
    },
    {
      "heading": "Start here",
      "required": true,
      "note": "The two or three pages to read first, as links.",
      "depth": {
        "lines": 1
      }
    },
    {
      "free": true,
      "min": 0,
      "note": "The shipping sections the node owes, and a closing section.",
      "divide": {
        "one": "one thing the page needs",
        "split": "when it holds two",
        "merge": "a section of one sentence joins its neighbour",
        "order": "after the sections the template fixes"
      }
    }
  ],
  "exemplars": [
    "CONCEPT.md (the foundation)",
    "CONCEPT.md (spn-claude-marketplace)"
  ]
} -->
<!-- CONCEPT.md: the node's concept, at the repository root. Each section is a glance: a lead sentence, at most one list, small table or figure, and one link to the pocket that holds the depth. Domains holds what the node's kind makes it hold (skills/ideate, Outline). -->
# {{node}} — Concept

**{{The punchline: what the reader gets, in one sentence.}}**

{{The statement: what the node is.}}

{{The description: what it owns, and where to read on.}}

## Overview

{{What the node is and owns.}} Read [{{Purpose}}]({{link}}) for the whole story.

## Problem

{{The gap, in the reader's words.}} Read [{{Scope}}]({{link}}).

## Vision

{{What is true once the gap is closed.}} Read [{{Holds}}]({{link}}).

## The Way

This node works the SaaS Plane Way as the foundation states it, and does not narrow it. Read [The Way](https://foundation.saasplane.ai/purpose/how).

## Approach

- {{What it does.}}
- {{What it owns.}}
- {{What it refuses.}}

## People

{{Who consumes it.}} Read [People]({{link}}).

## Goals

{{The measure of success.}} Read [{{Goals}}]({{link}}).

## Domains

| Domain | What it holds | Where |
| --- | --- | --- |
| {{domain}} | {{one line}} | [{{seat}}]({{link}}) |

## Start here

Read [{{page}}]({{link}}) and [{{page}}]({{link}}).
