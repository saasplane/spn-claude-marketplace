<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/workstream/plan-template.md",
        "section": null,
        "seen": "29b6feeb"
      }
    ]
  },
  "template": {
    "pages": [
      "WORKSTREAM_PLAN"
    ],
    "head": null,
    "rail": false,
    "sections": [
      {
        "heading": "Traps — read before any row",
        "required": true,
        "note": "One line for each kind of work, naming its precedent, then each trap with what to do instead.",
        "depth": {
          "items": 1,
          "block": "list"
        }
      },
      {
        "heading": "Commands, and what green looks like",
        "required": false,
        "note": "Only where a row's acceptance needs more than its own line: one row for each check.",
        "depth": {
          "items": 1,
          "block": "table"
        }
      }
    ]
  },
  "page": null
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § Arc specification · § Row surfaces · § Documents first · § Order rules
     and docs/04-capabilities/02-support/04-apps/06-tests/README.md § Whole tier runs
     This file carries rules it does not own. The chapters above are the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- THE OLD SHAPE. A plan file belongs to a workstream of the old shape, an arc with its rows, and goes when the last one closes.
     A workstream kept as records writes none: its orders in their turn are the plan, `workstream go show` prints it, and a
     trap or a command goes in the brief of the order that meets it. -->
<!-- A PLAN IS OPTIONAL, AND WRITTEN AT THE GO. It keeps the traps and the commands only: the specification, the sets and
     moves, and what a change reaches live in the arc's change sheet, which `workstream sheet show` prints. An arc keeps a plan
     only when it has traps or commands to hold, and never while it is PROPOSED; the rows are the work,
     so no row writes a plan and nothing waits on one. Keep only the sections this arc needs and delete the rest. It
     holds no question: a question is a card on the approach page. It holds no status: the arc's rows do. It holds no
     fact: each fact is pinned in the arc's facts.jsonl by `workstream fact write`. -->
# {{arc}} — plan

## Traps — read before any row

**Read first:** {{one line for each kind of work the arc's rows do: `<kind>` — the references `spn-devex precedent find "<subject>" --work <kind>` prints for it}}

- **{{the trap}}.** {{What happens if you walk into it, and what to do instead.}}

## Commands, and what green looks like

<!-- Only where a row's acceptance needs more than its own line. Green is the exit code AND the count, never the runner's
     summary line alone. A test command is selective: its selection after `--`, written from the rows' files, and its green
     the named behaviour ids read as SUCCESS from the run's file. The whole tiers, the walks and the look are the arc's
     PROOF row's, once; no other row runs them. -->

| Check | Command (run from) | Green after |
| --- | --- | --- |
| {{name}} | `{{command}}` ({{folder}}) | {{exit 0 · exact count}} |
