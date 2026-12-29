<!-- spn:doc
{
  "id": "spn-claude-marketplace-constructs-spn-surface",
  "title": "spn-surface",
  "lenses": ["UX", "WEB_DEV"],
  "status": "PLANNING",
  "description": "What a person sees and touches, made concrete for an agent: the Figma write rule, the design skill, the Surface refs and the proof the plugin owes.",
  "hue": "PINK",
  "icon": "PALETTE",
  "summary": "The model behind what a person sees and touches made concrete for an agent: the one write-time rule over the Figma connector, the design skill, the Surface refs, and the proof the plugin owes."
}
-->

## Overview

The model for everything a plugin can say about what a person sees and touches before a stack is chosen. One file per construct, in an order where nothing appears before something it depends on.

Each construct here is the Surface form of one in the core domain, so read its counterpart there first. The shape a check takes, what a skill is, and how a ref is stamped are all settled in the core domain and are not restated in this one.

<!-- spn:region {"type":"GENERATED","kind":"constructs","by":"docs.ts face"} -->

| Construct | What it is |
| --- | --- |
| [The Plugin](01-plugin.md) | The one folder that makes spn-surface its own plugin, separate from every other. |
| [Hooks](02-hooks.md) | One moment wired, because the one rule here is about a script about to run. |
| [Skills](03-skills.md) | The command a page, a flow or a mock is asked for, in one folder. |
| [Scripts](04-scripts.md) | Every file this plugin runs, sorted by what calls it. |
| [Refs](05-refs.md) | The foundation book's Surface rules, carried inside this plugin for a reader with no other copy. |
| [Tests](06-tests.md) | How this plugin proves the check and the scripts it ships. |
<!-- /spn:region -->

## surface

**It names no stack.** What only a stack can say, how a block is built in TypeScript and where a web module's files sit, stays in `spn-apps`, and a Surface ref points at it by name.

