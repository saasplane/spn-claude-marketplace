<!-- spn:doc
{
  "id": "plugin-set",
  "variant": "construct",
  "title": "The Plugin",
  "lenses": ["ARCHITECT", "LEAD"],
  "status": "PLANNING",
  "dependsOn": [],
  "description": "One folder holds everything a rule needs to reach a running session.",
  "summary": "A plugin carries one of this repository's standards into a running session, in one folder: its manifest, its entry in the marketplace list, the installed copy a session actually reads, and the version field that names which bytes those are.",
  "keywords": ["plugin", "marketplace", "manifest", "version", "install", "plugin root"]
}
-->

# The Plugin

`For: Architect · Engineering leader` · `Status: 🔮 PLANNING`

A plugin carries one of this repository's standards into a running session, in one folder: its manifest, its entry in the marketplace list, the installed copy a session actually reads, and the version field that names which bytes those are. Read this page before you edit a manifest, or when a change does not seem to take effect. It names the three files involved, then walks through what each one holds and how they connect.

## Overview

A rule an agent cannot load is a rule it cannot follow, however well the rule is written. So this folder is one small manifest and one entry in a list this repository keeps by hand, and every other construct in this domain sits inside it as a folder of its own.

The last of the three — the installed copy — is what costs people an afternoon. A session never reads this checkout. It reads an installed copy, and that copy is found by the plugin's name together with the version its manifest carries. So an edit here is not yet a change in behaviour, and a version that has not moved is a version whose installed copy an edit can sit silently behind.

This construct realizes the book's `01-devex/02-agent/04-plugins`.

## Terms

| Term | Contract term | What it means |
| --- | --- | --- |
| a plugin | `plugin.json` | one folder under `packages/`, named for what it serves, carrying `.claude-plugin/plugin.json` and any mix of the constructs below it |
| the marketplace | `marketplace.json` | the one file at `.claude-plugin/marketplace.json` naming every plugin this repository ships, and the folder each one lives in |
| the version | `version` | the field in a manifest saying which bytes are published; the count moves after a release, never before |
| the plugin root | `CLAUDE_PLUGIN_ROOT` | the installed folder a session reads, and the base every wired command path is written against |
| a construct | — | one folder a plugin may ship: `hooks/`, `agents/`, `skills/`, `scripts/`, `refs/`, `providers/` or `tests/`. A plugin holds any mix and owes none |

## Model

Three files carry a plugin from an author's edit to the session that reads it, and confusing any two of them is where the afternoon goes. Read them left to right: `marketplace.json` names a plugin, `plugin.json` is what a plugin claims about itself, the plugin root is where its bytes end up, and a session is who reads them there.

```dg
{ "kind": "map",
  "caption": "No arrow reaches a session from this checkout; only the installed copy is ever read.",
  "boxes": [
    { "id": "a", "label": "marketplace.json", "note": "one entry per plugin — its name, its folder, its description" },
    { "id": "b", "label": "plugin.json", "note": "the plugin's own claim — name, version, description, author" },
    { "id": "c", "label": "the plugin root", "note": "the installed copy, found by name and version" },
    { "id": "d", "label": "a session", "note": "reads the installed copy and never this checkout" }
  ],
  "links": [
    { "from": "a", "to": "b", "label": "names the folder" },
    { "from": "b", "to": "c", "label": "an install copies it" },
    { "from": "c", "to": "d", "label": "loaded from" }
  ] }
```

The last arrow is the one to remember: a session reads the installed copy, so editing either file changes nothing until an install runs again.

## Parts

### The manifest

Each plugin folder carries one manifest at `.claude-plugin/plugin.json`, holding:

- a `name`;
- a `version`;
- a `description`;
- an `author`.

The description is long on purpose. It is matched against the work at hand rather than browsed by a person, so it states in full what the plugin carries.

### Version — The version names what is published

This repository releases at the version a plugin already carries, then moves the number. So the field answers *which bytes are installed*, and not *what am I building*. The four plugins carry one version and move together: a release moves all four, changed or not (rule RULE.CLAUDE_MARKETPLACE.DEVEX.007).

### The marketplace entry

One file at the repository root, `.claude-plugin/marketplace.json`, carries a `plugins` array. Each entry names the plugin, the relative `source` folder holding it, and a description a listing can show without opening the folder. Nothing generates the file: a generator would need a source, and that source would be a second list able to disagree with this one. The price of writing it by hand is that the two descriptions can drift, and one pair has.

### Installed copy — The installed copy, and what a wired path names

Installing reads an entry, copies that plugin's folder, and stores it where a session can read it. Everything a plugin wires names that folder through `CLAUDE_PLUGIN_ROOT` rather than through a path in this checkout, so a plugin works wherever it was installed. A command of the plugin is typed by the plugin's own name, because the plugin ships a launcher under that name in `bin/`, and no one types a path to the entry file. A plugin with a command line declares the tier of each command group in `tiers.json`.

### Contents — What a plugin may hold, and what it owes

A plugin folder holds any mix of the constructs this domain names, and owes none of them. Each construct is named by its own page, and none of them is described here. The folders to open are these:

:::records{view=rows name=Plugin}
- **`spn-devex`** — every construct except `providers/`, which is why it is the folder to open to see what a full plugin looks like
- **`spn-apps` and `spn-infra`** — a `providers/` folder each, and no `agents/`
:::

## Boundary

This page answers what a plugin is made of, how it is listed, and what an installed copy is. It does not answer which plugins a given repository is entitled to load — that is derived from the repository's own manifest, and the foundation's delivery chapter rules it. It also does not answer what any one construct is: each has its own page, and you read the one you need next.

| Owns | Refuses | Who owns that instead |
| --- | --- | --- |
| the shape of `plugin.json`, the shape of one `marketplace.json` entry, and what a version field means | which plugin set a repository loads, and what is granted rather than published | the foundation's Agent Plugins construct |
| that an edit is live only after an install, and that a wired path is written against the plugin root | when a particular construct becomes readable after that install | [Hooks](02-hooks.md) · [Skills](04-skills.md) · [Refs](06-refs.md) · [Agents](03-agents.md) |

## Binds

| Rule | What it decides | Weight |
| --- | --- | --- |
| `RULE.DEVEX.UTILS.019` | the plugins are authored and delivered in one public repository, and publishing is pushing it | MUST |
| `RULE.DEVEX.WORKSPACE.176` | a repository with no nodes still declares a world and still earns a docs tree, which is why this model is written here at all | MUST |
| the foundation's `02-delivery.md` § The set a repo gets is derived from its own claim | a workspace never types a plugin name; the set comes from the consuming repository's own manifest | MUST |
| DEC.CLAUDE_MARKETPLACE.DEVEX.006 | the manifest is the current description, and a marketplace entry that disagrees with it is the stale side | MUST |
| the foundation's plugins construct § The shape of a plugin, and its `04-plugins/02-shape.md` | the Node realization of this construct's own shape — source beside a committed build, and a shared folder never installed on its own | MUST |

Try it:

```sh
spn-devex plugin partner check
```
