<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/artifacts/workstreams/domain-product-template.md",
        "section": null,
        "seen": "d8104849"
      }
    ]
  },
  "template": {
    "pages": [
      "WORKSTREAMS_PAGE",
      "WORKSTREAMS_PART"
    ],
    "head": "DOMAIN",
    "rail": true,
    "sections": [
      {
        "heading": "Each part",
        "required": true,
        "source": "REPEAT",
        "note": "One part for each PURPOSE, DOMAIN, CONSTRUCT, JOURNEY, GOALS the page changes, by `order`; its heading is the part's title (a noun of at most three words). Each part holds, in this order: PART_HEAD (drawn: kind, group, place, new or changed, nearest, owner, status), Today (written, today.md), Proposed (written, proposed.md), the part's open decisions in full (drawn), Samples (drawn: the first three, the rest folded).",
        "blocks": [
          "WORKSTREAM_PART_HEAD",
          "WORKSTREAM_DECISIONS",
          "WORKSTREAM_SAMPLES"
        ],
        "repeat": {
          "min": 1,
          "max": null
        },
        "subsections": [
          {
            "heading": "Today",
            "required": false,
            "source": "WRITTEN",
            "note": "What the part is now, in the order Purpose, Behaviours (before, by id, in the words of the person each is for), Construct with its contract. A construct that is new has no Today; say what the nearest construct does instead.",
            "blocks": [
              "PARAGRAPH",
              "LIST",
              "TABLE",
              "TREE"
            ]
          },
          {
            "heading": "Proposed",
            "required": true,
            "source": "WRITTEN",
            "note": "The part as it will read, in the same order: Purpose, Behaviours (after, by id), Construct with its contract as a DIFF of the contract's fields. A new construct is the whole page as the docs site will draw it, never a summary; on landing an ADD entry writes the file from this text. A GOALS part shows a TABLE of the KPI or goal as the product's goals say it now and as it will say it.",
            "blocks": [
              "PARAGRAPH",
              "LIST",
              "TABLE",
              "DIFF",
              "TREE",
              "DIAGRAM",
              "CODE"
            ]
          }
        ]
      },
      {
        "heading": "Lands in",
        "required": true,
        "source": "DRAWN",
        "note": "Each part's place and the repository and commit of the order that put it there, from the orders' ledgers and the parts' places; a part not landed shows its place alone.",
        "blocks": [
          "WORKSTREAM_LANDS_IN"
        ]
      },
      {
        "heading": "Decided and open",
        "required": true,
        "source": "DRAWN",
        "note": "Every decision that names a part of this page: the open ones in full, the decided ones with your words, who decided, when and where each landed. A decision that names parts on two pages shows on both.",
        "blocks": [
          "WORKSTREAM_DECISIONS"
        ]
      }
    ],
    "domain": "PRODUCT",
    "partKinds": [
      "PURPOSE",
      "DOMAIN",
      "CONSTRUCT",
      "JOURNEY",
      "GOALS"
    ],
    "floatingBar": "WORKSTREAM_STRIP"
  },
  "page": {
    "id": "template-workstreams-domain-product",
    "title": "Product page",
    "description": "The outline of a Product page of a DOMAINS workstream: its parts, each with its Today and Proposed, then where they land and what was decided.",
    "status": "DONE"
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § The templates — the pages, and the two seat files behind them · § Each page kind, and the template it starts from
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- SECTIONS ARE WRITTEN OR DRAWN. A WRITTEN section is Markdown in the file the page reads (overview.md, body.md, a part's today.md or proposed.md, a release's note.md), and only the blocks its row lists. A DRAWN section is never written: the site build draws it from the records, each as an EXTENSION block whose data the build counts and stores nowhere else. `workstream part write`, `workstream overview write` and `repo artifacts check` read the written sections against this file. -->
<!-- A PRODUCT PAGE: one page of the Product domain of a DOMAINS workstream, a DOMAIN page whose `type` is PRODUCT, named by its story (Waitlist and deposits), never by the docs' tree. Its parts are the Part records of the page, by `order`; each part's words are `<part>/today.md` and `<part>/proposed.md`. Part kinds here: PURPOSE, DOMAIN, CONSTRUCT, JOURNEY, GOALS. A part's place is the docs path (docs/02-constructs/…, docs/01-purpose/…) of the workspace repository or the product's lead repository. Placeholders: {{STORY}} the page's title · {{PART}} a part's title. -->
# Product page

## Head

<!-- The head is drawn: the domain as the eyebrow, the page's story as the title, the page's primary facts on one line (Status · Lead, the page's owner · Progress, parts landed of all · Opened · Updated), then one facts grid of the others (Groups touched as tags, New parts, Changed parts, Open decisions). The floating bar draws the strip: parts landed of all with draft, decided and landed, and anchors to Delivery and Open (the page's open decisions, count). The rail lists the page's parts. Never write a status or a count. -->

## Body

## Each part

<!-- REPEAT · WORKSTREAM_PART_HEAD, WORKSTREAM_DECISIONS, WORKSTREAM_SAMPLES. One part for each PURPOSE, DOMAIN, CONSTRUCT, JOURNEY, GOALS the page changes, by `order`; its heading is the part's title (a noun of at most three words). Each part holds, in this order: PART_HEAD (drawn: kind, group, place, new or changed, nearest, owner, status), Today (written, today.md), Proposed (written, proposed.md), the part's open decisions in full (drawn), Samples (drawn: the first three, the rest folded). -->

### {{PART}} · Today

<!-- WRITTEN · PARAGRAPH, LIST, TABLE, TREE. What the part is now, in the order Purpose, Behaviours (before, by id, in the words of the person each is for), Construct with its contract. A construct that is new has no Today; say what the nearest construct does instead. -->

### {{PART}} · Proposed

<!-- WRITTEN · PARAGRAPH, LIST, TABLE, DIFF, TREE, DIAGRAM, CODE. The part as it will read, in the same order: Purpose, Behaviours (after, by id), Construct with its contract as a DIFF of the contract's fields. A new construct is the whole page as the docs site will draw it, never a summary; on landing an ADD entry writes the file from this text. A GOALS part shows a TABLE of the KPI or goal as the product's goals say it now and as it will say it. -->

## Lands in

<!-- DRAWN · WORKSTREAM_LANDS_IN. Each part's place and the repository and commit of the order that put it there, from the orders' ledgers and the parts' places; a part not landed shows its place alone. -->

## Decided and open

<!-- DRAWN · WORKSTREAM_DECISIONS. Every decision that names a part of this page: the open ones in full, the decided ones with your words, who decided, when and where each landed. A decision that names parts on two pages shows on both. -->


