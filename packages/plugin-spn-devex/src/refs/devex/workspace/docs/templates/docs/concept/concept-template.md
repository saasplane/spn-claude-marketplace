<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/docs/concept/concept-template.md",
        "section": null,
        "seen": "f7c2e6ea"
      }
    ]
  },
  "template": {
    "pages": [
      "DOCS_CONCEPT"
    ],
    "head": null,
    "rail": false,
    "sections": [
      {
        "heading": "Overview",
        "required": true,
        "note": "The one idea the rest unpacks: a lead sentence, a short paragraph on why it matters, and one link to the Purpose pages.",
        "depth": {
          "lines": 2
        }
      },
      {
        "heading": "Problem",
        "required": true,
        "note": "What goes wrong without the node: a lead sentence, a short paragraph in the reader's words, and one link to where it is argued.",
        "depth": {
          "lines": 2
        }
      },
      {
        "heading": "Vision",
        "required": true,
        "note": "What is true once the node is in use: a lead sentence, a short paragraph, and one link.",
        "depth": {
          "lines": 2
        }
      },
      {
        "heading": "The Way",
        "required": true,
        "note": "How it is done, in the order a reader meets the steps: a lead sentence, a short paragraph, at most one figure, and the link to the book's page.",
        "depth": {
          "lines": 2
        }
      },
      {
        "heading": "Approach",
        "required": true,
        "note": "What it owns and what it refuses, as one short list, and its place in the chain: a lead sentence, a short paragraph, the list, and one link.",
        "depth": {
          "items": 3,
          "block": "list"
        }
      },
      {
        "heading": "People",
        "required": true,
        "note": "Who it serves: a lead sentence, a short paragraph, and one link to the People page.",
        "depth": {
          "lines": 2
        }
      },
      {
        "heading": "Goals",
        "required": true,
        "note": "What it is measured by: a lead sentence, a short paragraph, at most one small table, and one link to where each is measured.",
        "depth": {
          "lines": 2
        }
      },
      {
        "heading": "Domains",
        "required": true,
        "note": "What the node holds: a lead sentence, one map of the domains, and one card for each domain with its one line and its link. Where the node divides into areas, each area is a ### section with its sentence and its cards.",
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
            "divide": {
              "one": "one area of the node",
              "split": "when it holds two things a reader looks up separately",
              "merge": "an area of one sentence joins its neighbour",
              "order": "the order the reader works"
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
        "note": "Where to read next, by reading path: the two or three pages to read first, as links.",
        "depth": {
          "lines": 1
        }
      },
      {
        "free": true,
        "min": 0,
        "note": "The shipping block the node owes (Release, What it publishes to an agent, Conformance, Known deviations, Sample), then one closing section kept whole (Carried forward, Declared gaps or Open).",
        "divide": {
          "one": "one thing the node ships, or its unfinished business",
          "split": "when it holds two",
          "merge": "a section of one sentence joins its neighbour",
          "order": "after Start here: the shipping block, then the closing section"
        }
      }
    ],
    "exemplars": [
      "CONCEPT.md (the foundation)",
      "CONCEPT.md (spn-claude-marketplace)"
    ]
  },
  "page": {
    "id": "concept",
    "title": "{{The punchline: what the reader gets, in the words a reader would say.}}",
    "type": "DOMAIN_CAPABILITY",
    "description": "{{The statement: what the node is, in one sentence.}}",
    "summary": "{{One paragraph: what the node holds, why to read on, how the page is laid out.}}",
    "personaCodes": [
      "{{PERSONA_CODE}}"
    ]
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/01-corpus.md § What a concept is made of · 05-pages.md § The masthead, and the opening · and skills/ideate § Outline
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- CONCEPT.md: the node's concept, at the repository root. It opens on its first ## after the head block: no # Title, no lead paragraph, no For or Status line. The head block carries the title (the punchline), the description (the statement, one sentence) and the summary (one paragraph: what the node holds, why to read on, how the page is laid out).
     Each section is an overview: a lead sentence, a short paragraph or two on why it matters, at most one figure and one list or small table, and one link to the pocket that holds the depth. Domains holds what the node's kind makes it hold (skills/ideate, Outline). -->
<!-- COLLECT: read these before writing.
     | Read | Gives |
     | --- | --- |
     | the repository's docs/01-purpose/ pages | the Overview, Problem, Vision, People and Goals leads |
     | the repository's docs/02-constructs/ domain READMEs | the Domains map and one card for each domain |
     | the repository's release and conformance records | the shipping block |
-->

## Overview

{{A lead sentence: the one idea the rest unpacks.}}

{{A short paragraph: why it matters.}} Read [{{Purpose}}]({{link}}).

## Problem

{{A lead sentence: the gap, in the reader's words.}}

{{A short paragraph on what goes wrong without the node.}} Read [{{Scope}}]({{link}}).

## Vision

{{A lead sentence: what is true once the gap is closed.}}

{{A short paragraph.}} Read [{{Holds}}]({{link}}).

## The Way

{{A lead sentence: how the node works the SaaS Plane Way, in the order a reader meets the steps.}}

{{A short paragraph, and at most one figure.}} Read [The Way](https://foundation.saasplane.ai/purpose/how).

## Approach

{{A lead sentence: what the node owns and what it refuses, and its place in the chain.}}

- {{What it does.}}
- {{What it owns.}}
- {{What it refuses.}}

Read [{{Approach page}}]({{link}}).

## People

{{A lead sentence: who consumes the node and who it is not for.}}

{{A short paragraph.}} Read [People]({{link}}).

## Goals

{{A lead sentence: the measure of success.}}

| Goal | Measured by |
| --- | --- |
| {{goal}} | {{measure}} |

Read [{{Goals}}]({{link}}).

## Domains

{{A lead sentence: what the node divides into.}}

```map
{{one map of the domains}}
```

```cards
{{Domain}} | {{its one line}} | {{link}}
```

## Start here

Read [{{page}}]({{link}}) and [{{page}}]({{link}}).
