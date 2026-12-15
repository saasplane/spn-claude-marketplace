<!-- spn:doc
{
  "id": "spn-claude-marketplace-constructs-spn-devex",
  "title": "spn-devex",
  "lenses": ["ARCHITECT", "SERVER_DEV"],
  "status": "PLANNING",
  "description": "The model behind the plugin every SaaS Plane repository loads — the folder that delivers it, the code the runtime calls, the commands run by name, the page…",
  "summary": "The model behind the plugin every SaaS Plane repository loads — the folder that delivers it, the code the runtime calls, the commands run by name, the page production, and the skills, restatements, viewpoints and personas a session reads."
}
-->

# spn-devex

`For: Architect · Backend developer` · `Status: 🔮 PLANNING`

The model for the plugin every repository loads, whatever world it declares. One file per construct, in an order where nothing appears before something it depends on.

Read the first two before anything else. The plugin is the container, and the hook is the shape every piece of running code here takes. Everything below them is one kind of thing that container can hold.

<!-- spn:generated constructs — do not edit inside these markers; `docs.ts face` writes it -->
**The stack-agnostic plugin, and the one every repository loads.** It holds what is true of every plugin: what an instrument of each of the five kinds is, the events a hook may run on, the grades it may return, and how the set a workspace loads is derived from that workspace's own claim.

| Construct | What it is |
| --- | --- |
| [The Plugin](01-plugin.md) | A plugin carries one of this repository's standards into a running session, in one folder: its manifest, its entry in the marketplace list, the installed copy a session actually reads, and the version field that names which bytes those are. |
| [Hooks](02-hooks.md) | A hook is code a plugin wires to a moment a session offers, so the runtime calls it and the rule is asked again on every single call. |
| [Refs](06-refs.md) | A ref is a markdown restatement of one or more foundation chapters, carrying a hash of the exact text it last read. |
| [Agents](03-agents.md) | An agent here is a named persona a session can call in the middle of a turn, for a second, independent read on a change. |
| [Skills](04-skills.md) | A skill is a named unit of work a session can be asked for — a folder holding a description that is matched against the work at hand, and the instructions that load only once that description matches. |
| [Scripts](05-scripts.md) | Scripts is the one folder that holds everything a plugin can execute — the checks a hook composes, the tools a person reaches by typing their path, and the library code both sides read. |
| [Providers](07-providers.md) | A provider is one folder per instance — one stack, or one cloud — holding everything about that instance that varies, inside a plugin that otherwise stays the same for every one of them. |
| [Tests](08-tests.md) | Tests is the folder a plugin proves itself from, arranged so a reader can find the suite that covers a script just by following that script's own path. |
<!-- /spn:generated -->

## devex

**A grammar shared by all four lives here, and the domain plugins restate none of it.**
The same hook grammar governs a check here and one in `spn-apps`, so a question about *what a
hook is* has one answer and one place: `spn-devex`'s hook set. A domain plugin's chapter says what its
own checks decide, never what a check is.

**That is what keeps the division by plugin from splitting one concept across four plugins.**
Dividing by delivery has one risk: a reader with a general question, such as *what is a hook?*, might
have to guess which plugin answers it. That risk does not arise here. A general answer is never in a
domain plugin; it is in the one every repository loads — for the hook, in
[`spn-devex`'s hooks construct](02-hooks.md).

### The five instrument kinds are a shape, not a seat

**Plugin · hook · skill · ref · agent are what an instrument can be**, and every one of them is
defined once, in `spn-devex`. They are a vocabulary the four domains are written in rather than a
division of the tree — which is why you will find *the hook set* as a chapter under `spn-devex` and
never as a folder of its own.

