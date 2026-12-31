<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/docs/constructs/construct-template.md",
        "section": null,
        "seen": "6c9add79"
      }
    ]
  },
  "template": {
    "pages": [
      "DOCS_SEAT_CONSTRUCT"
    ],
    "head": "TOPIC",
    "rail": true,
    "sections": [
      {
        "heading": "Overview",
        "required": true,
        "depth": {
          "lines": 2
        }
      },
      {
        "heading": "Terms",
        "required": true,
        "blocks": [
          "TABLE"
        ],
        "depth": {
          "items": 3,
          "block": "table"
        }
      },
      {
        "heading": "Model",
        "required": true
      },
      {
        "heading": "Parts",
        "required": true,
        "blocks": [],
        "subsections": [
          {
            "repeat": {
              "min": 1,
              "max": null
            },
            "heading": {
              "pattern": null,
              "from": "a part, named exactly as the Model named it"
            },
            "divide": {
              "one": "one part the Model named, explained in full",
              "split": "when a part holds two ideas a reader meets apart",
              "merge": "a part of one sentence joins the part before it",
              "order": "the order the Model named them"
            },
            "depth": {
              "lines": 3
            }
          }
        ]
      },
      {
        "heading": "Boundary",
        "required": true,
        "depth": {
          "lines": 3
        }
      },
      {
        "heading": "Binds",
        "required": true,
        "depth": {
          "items": 1
        }
      }
    ],
    "exemplars": [
      "docs/constructs/construct-sample.md",
      "docs/02-constructs/01-devex/05-workspace/04-docs.md"
    ]
  },
  "page": {
    "id": "{{slug}}",
    "type": "DOMAIN_CONSTRUCT",
    "title": "{{NAME}}",
    "lenses": [
      "{{LENS}}"
    ],
    "status": "PLANNING",
    "dependsOn": [
      "{{id}}"
    ],
    "description": "{{One plain sentence of at most 160 characters: the promise, what is true for you once this thing exists.}}",
    "personaIds": [
      "{{PERSONA_ID}}"
    ],
    "summary": "{{One optional paragraph the head draws under the head facts: what it is, why you would read this page, how the page runs; leave the key out for none.}}"
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § The four page kinds · § Masthead and opening · § Derived construct status · 03-tree.md § Constructs seat
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- Read one finished page first: construct-sample.md, beside this file. Its words are never copied. Any block of the blocks reference may be used, picked by its purpose:
     a rule nobody may miss is `> [!IMPORTANT] Title`, a contract is a code fence, a state that turns is a `dg` figure of kind `flowchart`. -->
<!-- THE ONLY FILE AN AGENT AUTHORS for a construct. The file is the head block and then its sections: it opens on `## Overview`, with no `# Title`, no lead paragraph and no `For:` or `Status:` line (the For fact is `personaIds`, the Status chip the `status` key). `docs page write` produces the HTML page from it — one block per
     `##`, no block is forced and none is numbered. The block keeps eight keys: `id`, `variant`, `title`, `lenses`,
     `status`, `dependsOn`, `description`, `summary`. `description` is the construct's one-sentence promise and `summary` the optional paragraph under the
     head facts; both come from this block and never from the body, and both are plain language. `dependsOn` is the reading order and the only record of what this construct
     needs; the domain face renders it. `status` is rolled up by `docs status write` from the behaviour rows at this
     construct's own path — `03-behaviors/<same relative path>` — and is never typed. IN A `FOUNDATION` REPOSITORY THERE
     IS NO `status` KEY AND NO `Status:` CHIP: those rows are promises, and a promise has no proof state. -->
## Overview
<!-- WHY THIS CONSTRUCT EXISTS. What went wrong without it, what it changes, and what a reader should expect to
     believe by the end of the page. This is where the orientation that used to sit above the first heading now
     lives, including what a reader needs to know first. No first-time section is written on any page.
     It argues. It does not describe the shape — that is the Model, and repeating it here is how two descriptions of
     one thing start to disagree. -->
{{The problem, in the reader's own terms, before any SaaS Plane word is used to solve it.}}

{{What changes because this construct exists, and what a reader should believe by the end of this page.}}

## Terms
<!-- Second, because the Model uses these words and the Overview does not. A Term is a word SaaS Plane gives a
     meaning to — a contract term, or a word of its own such as estate or ring. A word every engineer already knows
     is not a Term, even when the page uses it.
     ONE DECLARATION PER TERM, PER REPOSITORY (Q249): this table declares only what THIS construct introduces, which
     is the construct whose own contract declares the symbol. A word another domain's contract owns is linked from
     Boundary and declared here by nobody.
     The site's Glossary is built from this table, so it is three columns, and a row that points somewhere else
     instead of explaining is not a definition. Rows are in the order a newcomer meets the words. -->
| Term | Contract term | What it means |
| --- | --- | --- |
| {{The word, capitalised}} | `{{ContractTerm}}` | {{one plain sentence}} |

## Model
<!-- WHAT IT IS. The whole shape before any piece of it: the general form, then its parts, then its kinds. A figure
     where seeing is faster than reading; none where it is not. It describes. The reason it exists is the Overview's,
     and a Model that argues is saying something twice. -->
{{Opens with its own overview: what you are looking at, in prose first.}}

```dg
{ "kind": "map",
  "boxes": [{ "id": "a", "label": "{{part}}", "note": "{{what it is}}" },
            { "id": "b", "label": "{{part}}" }],
  "links": [{ "from": "a", "to": "b", "label": "{{what flows}}" }] }
```

## Parts
<!-- THE DETAIL OF THE WHAT. One subsection per piece the Model named, in the order a reader needs them — so a
     reader who has read the Model already knows what these headings will be. Each part is explained in full where
     nothing else covers it, and stops where another construct continues: name that construct once and link it.
     A part that grows is not cut; it is a longer part. A part a reader meets on its own, with its own actor, is a
     construct of its own — a judgement about the concept, never a line count. -->
### {{Part name}}

{{Named exactly as the Model named it.}}

{{…}}

### {{Part}}
{{…}}

## Boundary
<!-- AFTER the parts: a reader judges an edge only once they have seen the shape. Prose, in plain words — what this
     page does not answer, and where that is answered. This is also where a term another domain owns is linked
     (Q249), so a reader who meets the word here can reach the one construct that declares it. -->
{{This page answers {{the question it answers}}. It does not answer {{the neighbouring question}} — that is [{{construct}}]({{path}}.md), and you read it next when {{the situation}}.}}

## Binds
<!-- ONE TABLE: the rules that hold this construct, each with what it decides and how much it binds. A rule stated
     elsewhere is cited here and never restated. NO REALIZATION TABLE: which package builds this is the capability
     chapter's answer, inside that package, and `04-capabilities/<domain>/<package>/` is the claim a check reads.
     In a repository that realizes a book construct, name the book's path in the Overview as a code span — never a
     link, and never an id, because an id is repo-local. -->
| Rule | What it decides | Weight |
| --- | --- | --- |
| `{{chapter or RD.X.NNN}}` | {{…}} | MUST |

Try it: `{{one command a partner can run}}`
