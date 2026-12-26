<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/artifacts/workstreams/arc-follow-ups-template.md",
        "section": null,
        "seen": "a410437e"
      }
    ]
  },
  "template": {
    "pages": [
      "WORKSTREAMS_ARC"
    ],
    "head": "ARC",
    "rail": true,
    "sections": [
      {
        "heading": "Outcome",
        "required": true,
        "note": "Written at close: what shipped against the goal, what changed from the plan and why, one level-3 heading for each domain.",
        "subsections": [
          {
            "repeat": {
              "min": 1,
              "max": null
            },
            "heading": {
              "pattern": null,
              "from": "one domain the workstream shipped in, as one word from the domain list"
            },
            "blocks": [
              "PARAGRAPH",
              "LIST",
              "TABLE"
            ],
            "divide": {
              "one": "one domain: what shipped against the goal, then what changed from the plan and why",
              "split": "never: a domain is one heading",
              "merge": "a domain of one sentence joins the domain nearest to it",
              "order": "the domain list's order"
            },
            "depth": {
              "lines": 1
            }
          }
        ]
      }
    ]
  },
  "page": {
    "id": "template-workstreams-arc-follow-ups",
    "title": "Follow-ups arc page",
    "description": "The outline a follow-ups arc page is written to: its sections, in order, and the blocks each holds.",
    "status": "DONE"
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § The workstream page and the arc page, as page files
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- A FOLLOW-UPS PAGE: the follow-ups arc of a workstream, at workstreams/<workstream folder>/arcs/follow-ups/arc.md,
     an ARC page, written for the developer who reads it to decide whether the workstream can close. The HEADER and
     the AFTER containers are drawn from records and never written. The CONTENT is this Markdown: Outcome, written at
     close. Placeholders: {{NAME}} the arc's name · {{OUTCOME}} what the follow-ups arc leaves done, in one sentence. -->
# Follow-ups page

## Head

<!-- Keys of the head, `<!-- spn:page { "mtype": "ARC", "code": "follow-ups" } -->`. The head is drawn: the breadcrumb, the kind
     eyebrow (FOLLOW-UPS), the title and summary (the arc record's `title` and `goal`), and the badges: status,
     *Ready to close n of 6* and questions. -->

| Field | Holds |
| --- | --- |
| `title` | {{NAME}} |
| `description` | {{OUTCOME}} |
| `code` | `follow-ups` |

## Collect

<!-- Read these at close. -->

| Read | Gives |
| --- | --- |
| each arc's landed changes and the goal | what shipped, by domain |
| the approach page's What | what was planned, so what changed and why can be told |
| the close gate | what is ready and what is not |

## Body

<!-- One part is written, and only at close. -->

### Outcome

<!-- Heading: "Outcome", level 2, then one level-3 heading for each domain, in the order Product, Data, Server, Web, Infra, Surface, Analytics, DevEx. Blocks fit: PARAGRAPH, LIST, TABLE. Reader gets: what shipped against the goal, and what changed from the plan and why, in the words of the person it serves. It is written at close and never before. How to divide: one heading for each domain; the domains are the approach's domains. -->

### Drawn containers

<!-- Nothing here is written. The AFTER zone draws, in this order, from the records:
     Close      ▸ Done when · Rows · Decisions · Questions · KPIs · Releases, each ✓ or ✗ with one plain line. Done when is
                  the workstream's done-when with its proof; it is shown here and nowhere else.
     Leftovers  ▸ Fixes · Backlog · Dropped, each "from <arc> · <row>" by title.
     Releases   ▸ one row for each repository: version · date · tests; pending fixes fold under their release.
     Carried    ▸ one row for each carried row, and the arc that takes it.
     Questions  ▸ one row for each open question. -->
