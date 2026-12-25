<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/docs/capabilities/data-model-template.md",
        "section": null,
        "seen": "15455c32"
      }
    ]
  },
  "template": null,
  "page": {
    "id": "{{package}}-data-model",
    "type": "DOMAIN_CAPABILITY",
    "title": "Data Model — {{DOMAIN}}",
    "lenses": [
      "{{LENS}}"
    ],
    "status": "DONE",
    "summary": "{{One sentence: the tables the domain stores and the indexes beside them.}}",
    "keywords": []
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/03-tree.md § The web half maps what it does own · § Only the server half stores
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- ONE `data-model.md`: which contract term is stored in which table and column, and the rule the storage keeps. It sits
     in the capabilities seat, beside the migrations it mirrors and the `schema.sql` it explains:
     `04-capabilities/<domain>/<package>/data-model.md`. A domain that stores nothing writes none. An author writes it by
     hand and checks it against the migrations; it defines no term.
     Placeholders: {{DOMAIN}} the domain in capitals · {{package}} the package that owns `src/migrations` · {{LENS}} the
     derived lens · {{Term}} a contract term, written as the construct declares it · {{table}} · {{index}} the names
     the migrations give. -->

# Data Model — {{DOMAIN}}

`For: {{Actor}}` · `Status: ✅ DONE`

{{One paragraph: what this domain stores, where its migrations live, and whether a `schema.sql` sits beside this file.}}

## Tables
<!-- One row per table. `Stores` names the contract term each row of the table is, and any term held in a single column,
     with that column's name. -->
| Table | Stores | The rule it keeps |
| --- | --- | --- |
| `{{table}}` | `{{Term}}` — and `{{Term}}` in `{{column}}` | {{the rule the storage keeps}} |

## Indexes
<!-- One row per index. Say plainly when no query reads it. -->
| Index | Why it exists |
| --- | --- |
| `{{index}}` | {{the query that reads it}} |

## Seeds and order
<!-- OPTIONAL — delete the section when there is nothing to say. What the migrations seed, what must run first, and which
     step is destructive. -->
{{What the node seeds, what must migrate first, and which steps are destructive.}}
