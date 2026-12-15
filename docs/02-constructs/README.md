<!-- spn:doc
{
  "id": "spn-claude-marketplace-constructs",
  "title": "Constructs — The Model This Repository Is About",
  "lenses": ["ARCHITECT", "SERVER_DEV", "WEB_DEV"],
  "status": "PLANNING",
  "description": "The model this repository is about — one file per construct under the domains its concept names, each domain's face carrying the glossary of its own terms."
}
-->

# Constructs — The Model This Repository Is About

`For: Architect · Backend developer · Web developer` · `Status: 🔮 PLANNING`

This seat is the model: one file per construct, saying what a thing is, what it is made of, what it depends on, and what it refuses. The behaviours seat and the capabilities seat are both written in these words — one in the consumer's spelling, one in the contract's — so neither can be written until the words exist here.

| Domain | What it holds |
| --- | --- |
| [spn-devex](01-devex/README.md) | The plugin every repository loads: the delivery folder, the code the runtime calls, the commands run by name, the page production, and the skills, restatements, viewpoints and personas a session reads |
| [spn-surface](02-surface/README.md) | What a person sees and touches: the one rule over the Figma connector's scripts, the design skill, the Surface refs, and the proof the plugin owes |
| [spn-apps](03-apps/README.md) | The apps world made concrete for TypeScript: the write-time rules only this stack has, the tools over its own registers, its skills, and the planning layer it ships |
| [spn-infra](04-infra/README.md) | The estate world: the single guard standing between an edit and an estate file, the skills that change what an estate is, and the cards holding its vocabulary |

**The glossary is on each domain's face, not here.** One row per term — the word a consumer uses, the term the contract uses, and what it means — with the term linked to the construct that declares it, generated from that domain's own `Terms` tables. It sits on the domain because that is where a term is decided, and a reader looking a word up is already in the domain that gives it meaning. A term defined twice in one domain is invariant 2's finding.

## From the concept: Domains — The domains it holds

**This repository is a monorepo of plugins, so it divides by plugin.** A monorepo divides by the
thing it holds many of, and what this one holds many of is Claude plugins for SaaS Plane. Each is a
domain, with a subsection here and one folder of the same name in every *What* seat.

| Domain | Ships | Instruments it carries |
| --- | --- | --- |
| **`spn-devex`** | the stack-agnostic plugin, loaded by every repository | all five kinds — plugins, hooks, skills, refs and agents |
| **`spn-surface`** | the surface domain, stack-agnostic | what a person sees and touches: the Surface refs, the design skill and the guard over the Figma connector |
| **`spn-apps`** | the apps domain, stack-agnostic with its stacks inside it | the model an application is built from, the platform a partner adopts, the rules a change must obey, and a parser per stack under `providers/` |
| **`spn-infra`** | the estate plugin | one guard, plus the skills and refs that change an estate |

