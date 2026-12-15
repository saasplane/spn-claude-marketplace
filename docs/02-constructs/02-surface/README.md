<!-- spn:doc
{
  "id": "spn-claude-marketplace-constructs-spn-surface",
  "title": "spn-surface",
  "lenses": ["UX", "WEB_DEV"],
  "status": "PLANNING",
  "description": "The model behind what a person sees and touches made concrete for an agent: the one write-time rule over the Figma connector, the design skill, the Surface…",
  "summary": "The model behind what a person sees and touches made concrete for an agent: the one write-time rule over the Figma connector, the design skill, the Surface refs, and the proof the plugin owes."
}
-->

# spn-surface

`For: UX designer · Web developer` · `Status: 🔮 PLANNING`

The model for everything a plugin can say about what a person sees and touches before a stack is chosen. One file per construct, in an order where nothing appears before something it depends on.

Each construct here is the Surface form of one in the core domain, so read its counterpart there first. The shape a check takes, what a skill is, and how a ref is stamped are all settled in the core domain and are not restated in this one.

<!-- spn:generated constructs — do not edit inside these markers; `docs.ts face` writes it -->
**The stack-agnostic plugin for what a person sees and touches.** It holds the Surface refs (the standards of content and interaction, the patterns, the names, and the design system with its library and its delivery), the specs a page starts from, the `design` skill that states a page as a tree of named blocks, and the one guard that reads a script before the Figma connector runs it. A different act needs different instructions, and drawing a page is not wiring a web module, so it is a plugin of its own beside `spn-apps`.

| Construct | What it is |
| --- | --- |
| [The Plugin](01-plugin.md) | This plugin is the one folder everything in the Surface domain ships from, and the folder an install copies whole. |
| [Hooks](02-hooks.md) | This plugin wires exactly one moment of a session, the point where the Figma connector is about to run a script, and one tool, because its one rule is about what that script says. |
| [Skills](03-skills.md) | A skill belongs to this domain when it describes work on what a person sees and touches before any code is written, which today is one skill: design. |
| [Scripts](04-scripts.md) | Scripts holds everything this plugin executes, divided by what calls each file: the entry the wiring names, the check it asks, the command line a person types, and the libraries the others read from the shared support folder. |
| [Refs](05-refs.md) | Refs carries, inside this plugin, the Surface rules a partner needs but has no checkout to read: the standards, the patterns, the architecture of the design system, its library and its delivery, and the specs a page starts from. |
| [Tests](06-tests.md) | This plugin ships a rule that runs on a person's design file, so it owes proof of its own: one tier, mirrored on its source, behind a runner that walks and judges on an exit code. |
<!-- /spn:generated -->

## surface

**It names no stack.** What only a stack can say, how a block is built in TypeScript and where a web module's files sit, stays in `spn-apps`, and a Surface ref points at it by name.

