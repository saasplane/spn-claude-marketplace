<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/docs/capabilities/surface-map-template.md",
        "section": null,
        "seen": "bbe5c7d4"
      }
    ]
  },
  "template": null,
  "page": {
    "id": "{{package}}-surface-map",
    "type": "DOMAIN_CAPABILITY",
    "title": "Surface Map — {{package}}",
    "lenses": [
      "{{LENS}}"
    ],
    "status": "DONE",
    "summary": "{{One sentence: what the package exports, grouped by folder, and the contract terms its surfaces serve.}}",
    "keywords": []
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/03-tree.md § The web half maps what it does own
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- ONE `surface-map.md`: every surface a web package's `ui/` exports, with the contract term it serves. It sits in the
     capabilities seat, in the web package's own folder: `04-capabilities/<domain>/<package>/surface-map.md`. An author writes
     it by hand and checks it against the package's barrel.
     Placeholders: {{package}} the web package · {{LENS}} the derived lens · {{folder}} a folder under `ui/` · {{Surface}}
     a name the barrel exports · {{Term}} the contract term the surface serves, or `—` where it is generic. -->

# Surface Map — {{package}}

`For: Web developer` · `Status: ✅ DONE`

{{One paragraph: what this file lists, which folders it is grouped by, and where a surface's own construct is stated.}}

## {{folder}}
<!-- One section per folder under `ui/`, each one table. `Kind` is `page`, `component`, `widget` or `hook`. A surface is
     what the package's barrel exports. -->
| Surface | Kind | Contract term | What it is for |
| --- | --- | --- | --- |
| `{{Surface}}` | component | {{Term}} | {{what it is for}} |
