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
        "seen": "373096f4"
      }
    ]
  },
  "template": {
    "pages": [
      "CUSTOM_CUSTOM"
    ],
    "head": "CUSTOM",
    "rail": true,
    "sections": [
      {
        "heading": "Body",
        "required": true,
        "source": "WRITTEN",
        "note": "The writer's own headings, whatever the idea needs: open ideation whose shape is not clear yet, a study, options compared, a reference read, a review round's summary. Named by its story, owned by one person. It never holds a deliverable's content (behaviours, a contract diff, a screen, a module, a manifest): that belongs on its domain's page, and the check refuses it. When the idea firms up, its words move into deliverables of the right domains and this page links them, or is retired with the link.",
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
    "isOpen": true
  },
  "page": {
    "id": "template-workstreams-custom",
    "title": "Custom page",
    "description": "The outline of a custom page of a workstream: the writer's own headings, any content block, drawn after the domains and before Delivery.",
    "status": "DONE"
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § The templates — the pages, and the two seat files behind them · § Each page kind, and the template it starts from
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- SECTIONS ARE WRITTEN OR DRAWN. A WRITTEN section is Markdown in the record's body.md (an Overview's, a page's, a release's note.md), and only the blocks its row lists. A DRAWN section is never written: the site build draws it from the records, each as an EXTENSION block whose data the build counts and stores nowhere else. `workstream overview write`, `workstream page write` and `data validate` read the written sections against this file. -->
<!-- A CUSTOM PAGE: a Page record whose `domain` is CUSTOM, its text the record's `body.md`, built with the CUSTOM page type every site has, from the reader's content blocks alone. The sidebar draws a Custom group after the domains and before Delivery, only when the workstream holds one. The page has no floating bar. -->
# Custom page

## Head

<!-- The head is drawn: Custom as the eyebrow, the page's story as the title, the description, the facts line (Status · Lead, the page's owner · Opened · Updated) and the summary. Never write a status or a fact. -->

## Body

<!-- WRITTEN · PARAGRAPH, LIST, TABLE, DIAGRAM, QUOTE, CALLOUT, CODE, TREE, DIFF, SURFACE_TREE. The writer's own headings, whatever the idea needs. It never holds a deliverable's content: that belongs on its domain's page. -->
