<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/artifacts/workstreams/workstream-template.md",
        "section": null,
        "seen": "cb7e17c2"
      }
    ]
  },
  "template": {
    "pages": [
      "WORKSTREAMS_WORKSTREAM"
    ],
    "head": "WORKSTREAM",
    "rail": true,
    "sections": [
      {
        "heading": "Why",
        "required": true,
        "source": "WRITTEN",
        "note": "The problem in plain words: who sees it and what it costs; never how it is built.",
        "usual": [
          "PARAGRAPH",
          "LIST",
          "TABLE",
          "QUOTE",
          "CALLOUT"
        ]
      },
      {
        "heading": "What",
        "required": true,
        "source": "WRITTEN",
        "note": "The outcome as one picture and its words, told once across every domain.",
        "usual": [
          "PARAGRAPH",
          "DIAGRAM",
          "LIST",
          "TABLE",
          "SURFACE_TREE"
        ]
      },
      {
        "heading": "How",
        "required": true,
        "source": "WRITTEN",
        "note": "Three to five lines, each a part in bold and what it is responsible for; a diagram only where how the parts talk is hard to say in words; never steps, and never the order the work lands in. Then `### What changes where`, one `tree` fence, folders only: each repository in the order a reader understands them, with one level of main folders under it, a few words after `new`, `changed` or `removed`; about 20 lines at most. Left out where the workstream changes no repository.",
        "usual": [
          "LIST",
          "TREE",
          "PARAGRAPH",
          "TABLE",
          "DIAGRAM"
        ]
      },
      {
        "heading": "Risks",
        "required": true,
        "source": "WRITTEN",
        "note": "What could go wrong, and what is done about it.",
        "usual": [
          "TABLE",
          "LIST",
          "PARAGRAPH"
        ]
      },
      {
        "heading": "Goals",
        "required": true,
        "source": "DRAWN",
        "note": "The goal, what done looks like, and each measure with its reading and its goal; a workstream that moves no measure says so.",
        "blocks": [
          "WORKSTREAM_GOALS"
        ]
      },
      {
        "heading": "Questions",
        "required": false,
        "source": "DRAWN",
        "note": "The open questions only, each one card with an amber edge: why it matters, two options or more with what each costs, and the one recommended. Three full cards for the decider, then \"and N more\". Left out when none is open.",
        "blocks": [
          "WORKSTREAM_QUESTIONS"
        ]
      },
      {
        "heading": "Deferred",
        "required": false,
        "source": "DRAWN",
        "note": "The parked suggestions, one accordion with an item for each domain. Left out when there are none.",
        "blocks": [
          "WORKSTREAM_DEFERRED"
        ]
      }
    ],
    "floatingBar": "WORKSTREAM_STRIP",
    "exemplars": [
      "artifacts/workstreams/workstream-sample.md"
    ]
  },
  "page": {
    "id": "template-workstreams-workstream",
    "title": "Overview page",
    "description": "The outline of a workstream's Overview: four written sections, then what the records draw.",
    "status": "DONE"
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § Page templates · § Page kind templates
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- WRITTEN AND DRAWN. What you write is the Markdown of this outline, from its first heading on: the record's body.md, or a release's note.md. It may hold any block of the blocks reference; `usual` in the head above names the ones that most often fit, and refuses none. Everything else on the page, its head, its facts, its floating bar and the sections named as drawn, is drawn from the records and never written. `workstream overview write`, `workstream page write` and `data validate` read the written sections against this file. -->
<!-- AN OVERVIEW: a workstream's home, written for the person who reads it to understand, decide and approve. The written Markdown holds exactly the four headings below, in this order. Read one finished page first: workstream-sample.md, beside this file. Its words are never copied. Placeholders: {{NAME}} the workstream's name · {{DESCRIPTION}} one sentence of what changes when it is done. -->
<!-- BEFORE YOU WRITE. Nothing in this comment is written into the page.
     THE RECORDS hold the fields. {{NAME}} is the workstream's own, given when it is opened; `spn-devex workstream overview write <workstream>` sets the rest, with `--file` for this body:
     - `--description`: {{DESCRIPTION}}
     - `--summary`: one or two sentences more, for a reader who stops there.
     - `--goal` and `--done-when`: what is true once it is done, and how anyone can tell. -->

## Why

<!-- WRITTEN. The problem in plain words: who sees it, what it costs, with the figures that are known; never how it is built. Usually a paragraph or two, a list, a table, or words somebody said as a quote. -->

## What

<!-- WRITTEN. The outcome as one picture and its words, across every domain. Words first, then the shape: plain words never mean leaving out the contract, the screen or the figure a decision needs. The picture is a `dg` figure, never arrows typed in a `text` fence:

```dg
{ "kind": "chain", "title": "{what the picture shows}", "caption": "{what to notice}",
  "boxes": [{ "id": "a", "label": "{first}", "note": "{in a few words}" }, { "id": "b", "label": "{then}", "em": true }] }
```
-->

## How

<!-- WRITTEN, then the tree below. Three to five lines, each a part in bold and what it is responsible for; a diagram only where how the parts talk is hard to say in words; never steps, and never the order the work lands in. -->

### What changes where

<!-- WRITTEN. One `tree` fence and never a `text` one. The whole change at a glance: every repository a page's "Where it lands" names, in the order a reader understands them. Under a repository, ONE level of main folders (docs, packages, apps, data). One level deeper only where a new package, module or app is created, naming it, or where two folders under one parent change for different reasons. Never a third level, never a file. A repository with one change is one line. About 20 lines at most: past that, merge folders before dropping a repository. A note is `new`, `changed` or `removed`, then what in a few words. When a page's "Where it lands" changes, this tree is brought in step in the same change. Leave the heading out where the workstream changes no repository.

```tree
spn-foundation/   changed · Search gets its own chapter
spn-support-ts/
  packages/       changed · search provider, record changes, matched words
  docs/           changed · the search family
spn-platform-ts/
  packages/       new · contract, server and web for Search
  apps/           changed · Search is mounted
```
-->

## Risks

<!-- WRITTEN. What could go wrong, and what is done about it. Usually a table of the two, or a list. -->

<!-- DRAWN after Risks, in this order, and never written:
     Goals · WORKSTREAM_GOALS: the goal, what done looks like, and each measure with its reading and its goal.
     Questions · WORKSTREAM_QUESTIONS: the open questions only, each one card with an amber edge: why it matters, two options or more with what each costs, and the one recommended. Three full cards for the decider, then "and N more". Left out when none is open. An answer is written into the Overview and each page it touches, as a plain statement of what will be, and its question leaves this section.
     Deferred · WORKSTREAM_DEFERRED: the parked suggestions, one accordion with an item for each domain. Left out when there are none. -->
