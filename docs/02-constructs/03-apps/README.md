<!-- spn:doc
{
  "id": "spn-claude-marketplace-constructs-spn-apps",
  "title": "spn-apps",
  "lenses": ["SERVER_DEV", "WEB_DEV"],
  "status": "PLANNING",
  "description": "The model behind the apps world made concrete for TypeScript — the write-time rules only this stack has, the tools that read its own registers, the skills…",
  "summary": "The model behind the apps world made concrete for TypeScript — the write-time rules only this stack has, the tools that read its own registers, the skills that build in it, and the planning layer it ships for a skill it does not own."
}
-->

# spn-apps

`For: Backend developer · Web developer` · `Status: 🔮 PLANNING`

The model for everything that can only be said about one stack. One file per construct, in an order where nothing appears before something it depends on.

Each construct here is the stack-concrete form of one in the core domain, so read its counterpart there first. The shape a check takes, what a tool is, and how a skill is matched are all settled in the core domain and are not restated in this one.

<!-- spn:generated constructs — do not edit inside these markers; `docs.ts face` writes it -->

| Construct | What it is |
| --- | --- |
| [The Plugin](01-plugin.md) | The one folder that makes spn-apps its own plugin, separate from every other. |
| [Hooks](02-hooks.md) | One moment wired, because every rule here is about a file about to change. |
| [Skills](03-skills.md) | The commands an apps repository can be asked to run, one folder each. |
| [Scripts](04-scripts.md) | Every file this plugin runs, sorted by what calls it and what stack it serves. |
| [Refs](05-refs.md) | The foundation book's rules, carried inside this plugin for a reader with no other copy. |
| [Providers](06-providers.md) | The one folder where a language may be named at all. |
| [Tests](07-tests.md) | How this plugin proves the rules it holds every other repository to. |
<!-- /spn:generated -->
