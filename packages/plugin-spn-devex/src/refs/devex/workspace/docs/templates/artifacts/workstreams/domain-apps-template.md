<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/artifacts/workstreams/domain-apps-template.md",
        "section": null,
        "seen": "cdc50803"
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
        "note": "One part for each MODULE, APP, PACKAGE the page changes, by `order`; its heading is the part's title (a noun of at most three words). Each part holds, in this order: PART_HEAD (drawn: kind, group, place, new or changed, nearest, owner, status), Today (written, today.md), Proposed (written, proposed.md), the part's open decisions in full (drawn), Samples (drawn: the first three, the rest folded).",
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
            "note": "What the module, app or package holds now: its methods and routes (TABLE), its pages and files (TREE), the tests that prove it.",
            "blocks": [
              "PARAGRAPH",
              "LIST",
              "TABLE",
              "TREE",
              "CODE"
            ]
          },
          {
            "heading": "Proposed",
            "required": true,
            "source": "WRITTEN",
            "note": "What it will hold: methods and routes as a TABLE, files as a TREE, a change as a DIFF, a new file as CODE. A DIFF is copied from its order's patch entry and checked against it.",
            "blocks": [
              "PARAGRAPH",
              "LIST",
              "TABLE",
              "TREE",
              "DIFF",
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
    "domain": "APPS",
    "partKinds": [
      "MODULE",
      "APP",
      "PACKAGE"
    ],
    "floatingBar": "WORKSTREAM_STRIP"
  },
  "page": {
    "id": "template-workstreams-domain-apps",
    "title": "Apps page",
    "description": "The outline of an Apps page of a DOMAINS workstream: its parts, each with its Today and Proposed, then where they land and what was decided.",
    "status": "DONE"
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § The templates — the pages, and the two seat files behind them · § Each page kind, and the template it starts from
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- SECTIONS ARE WRITTEN OR DRAWN. A WRITTEN section is Markdown in the file the page reads (overview.md, body.md, a part's today.md or proposed.md, a release's note.md), and only the blocks its row lists. A DRAWN section is never written: the site build draws it from the records, each as an EXTENSION block whose data the build counts and stores nowhere else. `workstream part write`, `workstream overview write` and `repo artifacts check` read the written sections against this file. -->
<!-- A APPS PAGE: one page of the Apps domain of a DOMAINS workstream, a DOMAIN page whose `type` is APPS, named by its story (Waitlist and deposits), never by the docs' tree. Its parts are the Part records of the page, by `order`; each part's words are `<part>/today.md` and `<part>/proposed.md`. Part kinds here: MODULE, APP, PACKAGE. A part's place is the code path (apps/<app>/src/modules/<mod>, packages/<package>) of the repository that owns it. Placeholders: {{STORY}} the page's title · {{PART}} a part's title. -->
# Apps page

## Head

<!-- The head is drawn: the domain as the eyebrow, the page's story as the title, the page's primary facts on one line (Status · Lead, the page's owner · Progress, parts landed of all · Opened · Updated), then one facts grid of the others (Groups touched as tags, New parts, Changed parts, Open decisions). The floating bar draws the strip: parts landed of all with draft, decided and landed, and anchors to Delivery and Open (the page's open decisions, count). The rail lists the page's parts. Never write a status or a count. -->

## Body

## Each part

<!-- REPEAT · WORKSTREAM_PART_HEAD, WORKSTREAM_DECISIONS, WORKSTREAM_SAMPLES. One part for each MODULE, APP, PACKAGE the page changes, by `order`; its heading is the part's title (a noun of at most three words). Each part holds, in this order: PART_HEAD (drawn: kind, group, place, new or changed, nearest, owner, status), Today (written, today.md), Proposed (written, proposed.md), the part's open decisions in full (drawn), Samples (drawn: the first three, the rest folded). -->

### {{PART}} · Today

<!-- WRITTEN · PARAGRAPH, LIST, TABLE, TREE, CODE. What the module, app or package holds now: its methods and routes (TABLE), its pages and files (TREE), the tests that prove it. -->

### {{PART}} · Proposed

<!-- WRITTEN · PARAGRAPH, LIST, TABLE, TREE, DIFF, CODE. What it will hold: methods and routes as a TABLE, files as a TREE, a change as a DIFF, a new file as CODE. A DIFF is copied from its order's patch entry and checked against it. -->

## Lands in

<!-- DRAWN · WORKSTREAM_LANDS_IN. Each part's place and the repository and commit of the order that put it there, from the orders' ledgers and the parts' places; a part not landed shows its place alone. -->

## Decided and open

<!-- DRAWN · WORKSTREAM_DECISIONS. Every decision that names a part of this page: the open ones in full, the decided ones with your words, who decided, when and where each landed. A decision that names parts on two pages shows on both. -->


