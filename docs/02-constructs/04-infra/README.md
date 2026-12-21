<!-- spn:doc
{
  "id": "spn-claude-marketplace-constructs-spn-infra",
  "title": "spn-infra",
  "lenses": ["INFRA", "ARCHITECT"],
  "status": "PLANNING",
  "description": "The model behind the plugin every estate repository loads — the single guard standing between an edit and an estate file, the skills that change what an…",
  "summary": "The model behind the plugin every estate repository loads — the single guard standing between an edit and an estate file, the skills that change what an estate is, and the cards holding the estate's own vocabulary."
}
-->

# spn-infra

`For: DevOps engineer · Architect` · `Status: 🔮 PLANNING`

The model for the estate world, whatever cloud sits behind it. One file per construct, in an order where nothing appears before something it depends on.

The estate domain is the smallest of the four domains, and the boundary is what holds it together: nothing here changes a cloud. The guard refuses, the cards explain, and each skill names the tool's command that does the work through the tool's own doors.

<!-- spn:generated constructs — do not edit inside these markers; `docs.ts face` writes it -->

| Construct | What it is |
| --- | --- |
| [Plugin](01-plugin.md) | The one folder that carries this repository's infrastructure rules into a working session. |
| [Hooks](02-hooks.md) | One moment wired, because every rule here is about a file about to be written. |
| [Skills](03-skills.md) | The commands that change what a piece of infrastructure declares itself to be. |
| [Scripts](04-scripts.md) | The gate that catches what should never be written into an infrastructure declaration. |
| [Refs](05-refs.md) | This domain's own words, explained for a reader who has never opened the book. |
| [Providers](06-providers.md) | One folder per cloud, holding only what changes between them. |
| [Tests](07-tests.md) | How this plugin proves the rules it refuses a bad file on. |
<!-- /spn:generated -->
