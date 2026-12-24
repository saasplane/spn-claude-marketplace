<!-- spn:doc
{
  "id": "spn-claude-marketplace-docs",
  "title": "Docs — spn-claude-marketplace",
  "lenses": ["ARCHITECT"],
  "status": "PLANNING",
  "description": "The docs tree of spn-claude-marketplace — its five seats, and what each answers."
}
-->

# Docs — spn-claude-marketplace

`For: Architect` · `Status: 🔮 PLANNING`

The public marketplace that delivers the instruments of the SaaS Plane agent. The foundation states the rules; this repository carries the machinery that reads them — and `plugins/` is source, so the capabilities seat mirrors it folder for folder.

## The map

**The numbers are the argument** — Why, then What, and *What* has three parts; How is the guide site beside the tree. Read the folder names top to bottom and you have read the framework.

| Seat | Answers |
| --- | --- |
| [01-purpose/](01-purpose/README.md) | **Why** — the six purpose pages, and one This repository page on its scope, what it holds and refuses, how it is built and proved, and the product it belongs to |
| [02-constructs/](02-constructs/README.md) | **What** — the model — the things this repository is about, and the word for each |
| [03-behaviors/](03-behaviors/README.md) | **What** — what a person can do, in the consumer's own words |
| [04-capabilities/](04-capabilities/README.md) | **What** — what must exist for those behaviours to be possible |

The tree has four seats. **How** is the repository's [guide site](../data/sites/guides/records/site-page.json), whose source is `data/sites/guides/`: [install the plugins](../data/datasets/foundation-guides/records/guide-task/01-install-the-plugins/body.md) and [run the suites](../data/datasets/foundation-guides/records/guide-task/02-run-the-hooks-tests/body.md).

Two folders sit beside the seats. They are **pockets**: you look something up in a pocket rather than read it from start to end, which is why the pockets carry no number. `registers/` holds this repository's own rules and decisions, and [`artifacts/`](artifacts/README.md) holds its overview and construct pages and the reports somebody asked for.

## From the concept: `packages/` is source

The capabilities seat is one chapter per construct, inside the one folder named for the plugin that
ships it — `01-devex/plugin-spn-devex/`, `02-surface/plugin-spn-surface/`, `03-apps/plugin-spn-apps/`, `04-infra/plugin-spn-infra/`. Here the package **is**
the plugin, so the domain holds exactly one such folder rather than one document per source folder.
When you add a checker and write no chapter for it, you have added a surface nobody documented, and
invariant 4 is what tells you so.

**What the book covers and what it does not.** The book names a checker under `packages/` only where
one of its rules cites that checker. Four checkers are not named in the book at all:
`contract-cycle`, `prose-triage`, `restate-drift` and `partner-shape`. Naming is not documenting: the rule belongs to the book and the
implementation belongs here.

