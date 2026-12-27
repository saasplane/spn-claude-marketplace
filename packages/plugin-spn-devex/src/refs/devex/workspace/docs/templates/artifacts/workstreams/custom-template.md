<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/artifacts/workstreams/custom-template.md",
        "section": null,
        "seen": "4b0ea992"
      }
    ]
  },
  "template": {
    "pages": [
      "WORKSTREAMS_PAGE"
    ],
    "head": "CUSTOM",
    "rail": true,
    "sections": [
      {
        "heading": "Body",
        "required": true,
        "source": "WRITTEN",
        "note": "Whatever the idea needs, under the reader's own headings: open ideation whose shape is not clear yet, a study, options compared, a reference read, a review round's summary. Named by its story, owned by one person. It never holds a part's content (behaviours, a contract diff, a screen, a module, a manifest): that belongs in its domain, and the check refuses it. A custom page may graduate: when the idea firms up, move what it says into parts of the right domains and link them here, or retire the page with the link.",
        "blocks": [
          "PARAGRAPH",
          "LIST",
          "TABLE",
          "DIAGRAM",
          "QUOTE",
          "CALLOUT",
          "CODE",
          "TREE",
          "DIFF",
          "SURFACE_TREE"
        ]
      }
    ],
    "floatingBar": "WORKSTREAM_STRIP",
    "isOpen": true
  },
  "page": {
    "id": "template-workstreams-custom",
    "title": "Custom page",
    "description": "The outline of a custom page of a DOMAINS workstream: free content blocks, drawn after the domains and before Delivery.",
    "status": "DONE"
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § The templates — the pages, and the two seat files behind them · § Each page kind, and the template it starts from
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- SECTIONS ARE WRITTEN OR DRAWN. A WRITTEN section is Markdown in the file the page reads (overview.md, body.md, a part's today.md or proposed.md, a release's note.md), and only the blocks its row lists. A DRAWN section is never written: the site build draws it from the records, each as an EXTENSION block whose data the build counts and stores nowhere else. `workstream part write`, `workstream overview write` and `repo artifacts check` read the written sections against this file. -->
<!-- A CUSTOM PAGE: a page record with `domain: null` and `kind: CUSTOM`, its text `<id>/body.md`, built with the CUSTOM page type every site has, from the reader's content blocks alone (RULE.DEVEX.WORKSPACE.723). The sidebar draws a Custom group after the domains and before Delivery, only when the workstream holds one. -->
# Custom page

## Head

<!-- The head is drawn: the page's story as the title. The floating bar draws the workstream's strip: changes shipped of all with running, landed and shipped, and anchors to Delivery and Needs you. -->

## Body

## Body

<!-- WRITTEN · PARAGRAPH, LIST, TABLE, DIAGRAM, QUOTE, CALLOUT, CODE, TREE, DIFF, SURFACE_TREE. Whatever the idea needs, under the reader's own headings: open ideation whose shape is not clear yet, a study, options compared, a reference read, a review round's summary. Named by its story, owned by one person. It never holds a part's content (behaviours, a contract diff, a screen, a module, a manifest): that belongs in its domain, and the check refuses it. A custom page may graduate: when the idea firms up, move what it says into parts of the right domains and link them here, or retire the page with the link. -->


