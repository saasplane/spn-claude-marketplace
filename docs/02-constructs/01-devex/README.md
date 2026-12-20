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

| Construct | What it is |
| --- | --- |
| [The Plugin](01-plugin.md) | One folder holds everything a rule needs to reach a running session. |
| [Hooks](02-hooks.md) | A hook is how a rule gets asked again, every single time, instead of trusted from memory. |
| [Refs](06-refs.md) | A copy of a rule that says the moment it has fallen behind. |
| [Agents](03-agents.md) | A second reader, convened for just one turn, who holds only what its own file grants it. |
| [Skills](04-skills.md) | A skill only loads when the work in front of you actually matches it. |
| [Scripts](05-scripts.md) | Every file a plugin can run lives in one folder, sorted by what calls it. |
| [Providers](07-providers.md) | Everything that changes with a stack or a cloud lives in one folder, and nowhere else. |
| [Tests](08-tests.md) | A suite sits at the same path as the file it proves, so nothing has to be searched for. |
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

