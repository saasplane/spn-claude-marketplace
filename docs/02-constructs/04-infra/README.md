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
**The estate plugin** holds what changes an estate: one shell script standing between an estate edit and the file it would write, the skills that change what an estate is, and the estate's own vocabulary restated for a reader who may never open the book.

| Construct | What it is |
| --- | --- |
| [Plugin](01-plugin.md) | This plugin carries this repository's estate standard — the rules for the infrastructure a product runs on — into a session that is working on one, in one folder. |
| [Hooks](02-hooks.md) | This plugin wires exactly one moment of a session — the point just before a write happens — because every rule it holds is about what a file contains. |
| [Skills](03-skills.md) | The skills here are how an estate — the infrastructure a product runs on — gets changed: by editing what it declares itself to be, then letting a tool render and apply that declaration. |
| [Scripts](04-scripts.md) | Scripts holds the gate that catches what must never appear in an estate declaration — a credential, an identifier a tool should discover for itself, a cloud provider's own string outside the one entry allowed to hold it — before it is written. |
| [Refs](05-refs.md) | Refs is where the estate's own vocabulary — the words for the infrastructure a product runs on — is restated in full, as cards, for a reader who may never open the foundation book. |
| [Providers](06-providers.md) | This plugin serves every cloud an estate can run on, and everything that varies between clouds sits in one folder per cloud under Providers. |
| [Tests](07-tests.md) | This plugin proves its own gate — the rules that refuse a file — in a Tests folder arranged so moving a source file moves its test with it. |
<!-- /spn:generated -->
