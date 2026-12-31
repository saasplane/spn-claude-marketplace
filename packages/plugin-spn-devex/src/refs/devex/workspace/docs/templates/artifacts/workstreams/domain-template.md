<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/artifacts/workstreams/domain-template.md",
        "section": null,
        "seen": "eec47b27"
      }
    ]
  },
  "template": {
    "pages": [
      "WORKSTREAMS_DOMAIN"
    ],
    "head": "DOMAIN",
    "rail": true,
    "sections": [
      {
        "heading": "Today",
        "required": true,
        "source": "WRITTEN",
        "note": "What exists now, in plain words with real names; then the contract, the screen or the figure as it is, where the proposal changes it.",
        "usual": [
          "PARAGRAPH",
          "TABLE",
          "LIST",
          "CODE",
          "IMAGE",
          "DIAGRAM"
        ]
      },
      {
        "heading": "Proposed",
        "required": true,
        "source": "WRITTEN",
        "note": "One ### for each thing the page delivers, a noun; under it what it becomes and why, in words; then the shape a decision needs, the contract, the screen or the figure; then a link to where it is written in its repository. Never a copy of a docs page or of a whole file. On a Surface page, a ::surface-tree while the thing is only ideated, and the live screen's link once it runs.",
        "usual": [
          "PARAGRAPH",
          "CODE",
          "DIFF",
          "TABLE",
          "DIAGRAM",
          "SURFACE_TREE",
          "LIST",
          "CALLOUT",
          "TREE",
          "JSON",
          "COMMAND"
        ],
        "repeat": {
          "min": 1,
          "max": null
        },
        "repeatsBy": "DELIVERABLE"
      },
      {
        "heading": "Where it lands",
        "required": true,
        "source": "WRITTEN",
        "note": "One line a repository and what happens there, then its tree, a `tree` fence and never a `text` one: a folder or file a line, each folder of a deep path on its own line, `new`, `changed` or `removed` and what; its docs inside its tree.",
        "usual": [
          "PARAGRAPH",
          "TREE",
          "LIST"
        ]
      },
      {
        "heading": "On the Surface site",
        "required": false,
        "source": "DRAWN",
        "note": "Surface pages only. Every Surface deliverable, of any layer: title, stage, layer, new or changed, and its page on the Surface site.",
        "blocks": [
          "WORKSTREAM_SURFACE_SITE"
        ],
        "domains": [
          "SURFACE"
        ]
      },
      {
        "heading": "Questions",
        "required": false,
        "source": "DRAWN",
        "note": "The open questions only, each one card with an amber edge: why it matters, two options or more with what each costs, and the one recommended. Those about this page. Left out when none is open.",
        "blocks": [
          "WORKSTREAM_QUESTIONS"
        ]
      }
    ],
    "domains": {
      "PRODUCT": {
        "deliverableKinds": [
          "purpose",
          "domain",
          "construct",
          "journey",
          "goals"
        ]
      },
      "SURFACE": {
        "deliverableKinds": [
          "language",
          "layout",
          "flow",
          "screen",
          "page",
          "container",
          "widget",
          "component",
          "overlay"
        ]
      },
      "APPS": {
        "deliverableKinds": [
          "module",
          "app",
          "package"
        ]
      },
      "INFRA": {
        "deliverableKinds": [
          "node"
        ]
      },
      "ANALYTICS": {
        "deliverableKinds": [
          "dashboard",
          "report",
          "source"
        ]
      }
    },
    "floatingBar": "WORKSTREAM_STRIP",
    "exemplars": [
      "artifacts/workstreams/domain-sample.md"
    ]
  },
  "page": {
    "id": "template-workstreams-domain",
    "title": "Domain page",
    "description": "The outline of a page of a domain in a workstream: what exists today, what is proposed as one noun for each deliverable, and where it lands. One template serves Product, Surface, Apps, Infra and Analytics.",
    "status": "DONE"
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § Page templates · § Page kind templates
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- WRITTEN AND DRAWN. What you write is the Markdown of this outline, from its first heading on: the record's body.md, or a release's note.md. It may hold any block of the blocks reference; `usual` in the head above names the ones that most often fit, and refuses none. Everything else on the page, its head, its facts, its floating bar and the sections named as drawn, is drawn from the records and never written. `workstream overview write`, `workstream page write` and `data validate` read the written sections against this file. -->
<!-- A DOMAIN PAGE: one page of a domain of a workstream, a Page record whose `domain` is PRODUCT, SURFACE, APPS, INFRA or ANALYTICS. The one template serves every domain. The order of the domains in the sidebar is Product · Surface · Apps · Infra · Analytics. Read one finished page first: domain-sample.md, beside this file. Its words are never copied. Placeholders: {{STORY}} the page's title · {{THING}} the title of a deliverable. -->
<!-- BEFORE YOU WRITE. Nothing in this comment is written into the page.
     THE RECORD holds the fields, set by `spn-devex workstream page add <workstream>` and `page write <page>`, with `--file` for this body:
     - `--title`: {{STORY}}, the page's story (Waitlist and deposits), never a name from the docs' tree.
     - `--description`: what is different once the page's deliverables are in use, in one sentence.
     A `###` UNDER PROPOSED is one of the kinds of its domain, and the last column names the blocks that usually fit:

| Domain | A `###` is one | Blocks that usually fit |
| --- | --- | --- |
| Product | purpose · domain · construct · journey · goals | behaviours before → after; the contract as a diff; a journey as a diagram; a goal now → then |
| Surface | language · layout · flow · screen · page · container · widget · component · overlay | a `::surface-tree` while ideated; a flow as a diagram; states and records as a table |
| Apps | module · app · package | the contract, server and web changes as diffs; a new file as code; the cases as a list |
| Infra | node | the manifest as a diff; values as a table; what an apply does; never a secret's value |
| Analytics | dashboard · report · source | metrics as a table; a source's shape as code |
-->

## Today

<!-- WRITTEN. What exists now, in plain words with real names; then, where the proposal changes a contract, a screen or a flow, that thing as it is today. Usually a paragraph and a table, a short code block or a picture. -->

## Proposed

<!-- WRITTEN. One ### for each thing the page delivers, a noun. Under each, in this order: what it becomes and why, in words; the shape a decision needs; a link to where it is written in its repository. Words first, then the shape: plain words never mean leaving out the contract, the screen or the figure a decision needs. The page is read by the person who decides and by the people who build, so it carries both. A page whose proposal changes a contract or a screen and shows neither gets a note when it is written. Never a copy of a docs page or of a whole file. What is still open is said to be open, with the option proposed.

A contract that is new is a code fence with its language. One that changes is a `diff` fence of the lines that change; name the file in the sentence above it:

```diff lang=ts
 interface {Name} {
-  {what goes}: string;
+  {what comes}: string;
 }
```

A screen that is only ideated is drawn, `::surface-tree[{Title}]{src=…}`, and one that runs is linked. A built unit or screen (`::surface-unit`, `::surface-screen`) is drawn only on a site of its own repository. A flow that turns is a `dg` figure of kind `flowchart`; a flow between services is a `sequence`. A rule nobody may miss is `> [!IMPORTANT] Title`, then its text. The states of a screen are a table: the state, and what the person sees.
-->

### {{THING}}

## Where it lands

<!-- WRITTEN. One line a repository and what happens there, then its tree, a `tree` fence and never a `text` one: a folder or file a line, each folder of a deep path on its own line, `new`, `changed` or `removed` and what; its docs inside its tree:

```tree
{repository}/
  src/
    {module}/
      {file}.ts  changed · {what}
  docs/
    {page}.md    new · {what}
```
-->

<!-- DRAWN after Where it lands, in this order, and never written:
     On the Surface site · WORKSTREAM_SURFACE_SITE, on a Surface page only: every Surface deliverable, of any layer: title, stage, layer, new or changed, and its page on the Surface site.
     Questions · WORKSTREAM_QUESTIONS: the open questions only, each one card with an amber edge: why it matters, two options or more with what each costs, and the one recommended. Those about this page. Left out when none is open. An answer is written into the Overview and each page it touches, as a plain statement of what will be, and its question leaves this section. -->
