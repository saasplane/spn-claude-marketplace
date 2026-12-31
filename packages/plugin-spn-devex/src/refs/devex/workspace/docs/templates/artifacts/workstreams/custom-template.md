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
        "seen": "17f755e6"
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
        "usual": [
          "PARAGRAPH",
          "TABLE",
          "LIST",
          "DIAGRAM",
          "QUOTE",
          "CALLOUT",
          "TABS",
          "ITEMS",
          "IMAGE",
          "CODE",
          "TREE"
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

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § Page templates · § Page kind templates
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- WRITTEN AND DRAWN. What you write is the Markdown of this outline, from its first heading on: the record's body.md, or a release's note.md. It may hold any block of the blocks reference; `usual` in the head above names the ones that most often fit, and refuses none. Everything else on the page, its head, its facts, its floating bar and the sections named as drawn, is drawn from the records and never written. `workstream overview write`, `workstream page write` and `data validate` read the written sections against this file. -->
<!-- A CUSTOM PAGE: a Page record whose `domain` is CUSTOM, its text the record's `body.md`, built with the CUSTOM page type every site has, from the reader's content blocks alone. The sidebar draws a Custom group after the domains and before Delivery, only when the workstream holds one. The page has no floating bar. -->
<!-- BEFORE YOU WRITE. Nothing in this comment is written into the page.
     THE RECORD holds the fields, set by `spn-devex workstream page add <workstream> --domain CUSTOM` and `page write <page>`, with `--file` for this body:
     - `--description`: the question the page answers, in one sentence. -->

<!-- WRITTEN. The writer's own headings, whatever the idea needs, in any block of the blocks reference: options side by side are a table, or `::::tabs` over `:::tab[Option]`; a page that was read is an image with its link; words somebody said are a quote. It never holds a deliverable's content, which is a contract's diff, a screen or a unit: that belongs on its domain's page, so the site refuses a `diff` fence and the `::surface-` blocks here. -->
