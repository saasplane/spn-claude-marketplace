<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/artifacts/workstreams/arc-ideate-template.md",
        "section": null,
        "seen": "b34bce21"
      }
    ]
  },
  "template": {
    "pages": [
      "WORKSTREAMS_ARC"
    ],
    "head": "ARC",
    "rail": true,
    "sections": []
  },
  "page": {
    "id": "template-workstreams-arc-ideate",
    "title": "Ideate arc page",
    "description": "The outline a ideate arc page is written to: its sections, in order, and the blocks each holds.",
    "status": "DONE"
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § The workstream page and the arc page, as page files
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- AN IDEATE PAGE: the ideate arc of a workstream, at workstreams/<workstream folder>/arcs/ideate/arc.md, an ARC
     page, drawn whole. It has no written section: the direction is written once, on the approach page, and the
     suggestions, the finds and the decisions the arc collects are shown from the records. The page is for the developer
     who reads it to decide. Placeholders: {{NAME}} the arc's name, such as "Academy shape" · {{OUTCOME}} what the
     arc leaves decided, in one sentence. -->
# Ideate page

## Head

<!-- Keys of the head, `<!-- spn:page { "mtype": "ARC", "code": "ideate" } -->`. The head is drawn: the breadcrumb, the kind
     eyebrow (IDEATE), the title and summary (the arc record's `title` and `goal`), and the badges: status, *Settled n of m suggestions*
     and questions. -->

| Field | Holds |
| --- | --- |
| `title` | {{NAME}} |
| `description` | {{OUTCOME}} |
| `code` | `ideate` |

## Collect

<!-- The page has no Markdown to write, so there is nothing to read first beyond the records the containers draw. -->

| Read | Gives |
| --- | --- |
| `suggestions.jsonl` | the suggestions: decided, under way, parked and dropped, with the developer's words quoted and dated |
| `questions.jsonl` | the decisions, each with the docs page that took it, and the open questions with their options |
| the arc's samples | the finds, each a screenshot and its drawn fix |
| the arc's proposals | the planned arcs, each with the suggestions and decisions it carries |

## Body

<!-- The CONTENT zone is empty: the direction is written once, on the approach page, and a second statement of it here would be two arguments. Write nothing in this page's Markdown. -->

### Drawn containers

<!-- Nothing here is written. The AFTER zone draws, in this order, from the records:
     Suggestions ▸ Decided · Under way · Parked · Dropped: the developer's words quoted, dated, and where each went.
     Finds      ▸ one card for each find: the screenshot, then the drawn fix.
     Decisions  ▸ one row for each decision, with the docs page that took it.
     Arcs       ▸ "None yet · N questions open", or one row for each planned arc, with the suggestions and decisions it carries.
     Questions  ▸ one card for each open question, its options side by side, the recommended one starred. -->
