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
**The TypeScript domain plugin.** It holds what only a stack can say: a check whose rule is true of one stack and nowhere else, a tool over that stack's own register, and the skills that can only be said in its own words. **A skill that is stack-agnostic stays in `spn-devex` and reaches a concrete step through a ref here**, rather than being copied.

| Construct | What it is |
| --- | --- |
| [The Plugin](01-plugin.md) | This plugin is the one folder everything in the apps domain ships from, and the folder an install copies whole. |
| [Hooks](02-hooks.md) | This plugin wires exactly one moment of a session — the point where a file is about to change — because every rule it holds is about what a file contains. |
| [Skills](03-skills.md) | A skill belongs to this domain when it describes work on a piece of an apps repository — scaffolding a project, building a capability, running the suites, proving a package, or publishing the repository. |
| [Scripts](04-scripts.md) | Scripts holds everything this plugin executes, divided by what calls each file — the wiring, the gate the wiring asks, the tools a person or agent runs by typing their path, and the libraries the others read. |
| [Refs](05-refs.md) | Refs carries, inside this plugin, the foundation-book rules a partner needs but has no checkout to read. |
| [Providers](06-providers.md) | Providers is the one folder in this plugin allowed to name a language, holding everything that varies with the language a project is written in, one folder per stack. |
| [Tests](07-tests.md) | This plugin ships rules that other repositories are held to, so it owes proof of its own, carried in a Tests folder built the same way this domain asks every project it governs to build one. |
<!-- /spn:generated -->
