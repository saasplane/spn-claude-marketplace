<!-- spn:doc
{
  "id": "spn-claude-marketplace-purpose-how",
  "type": "PURPOSE_HOW",
  "title": "How",
  "lenses": ["ARCHITECT"],
  "status": "DONE",
  "description": "How the marketplace works: the foundation states, this repository delivers, and every restatement is stamped with what it read.",
  "summary": "How the marketplace works: the foundation states and this repository delivers, each restatement is stamped with what it read, and a change reaches a session in four moves from an edit to a fresh window.",
  "keywords": ["purpose", "how", "mindset", "shape", "delivery", "release", "next"]
}
-->

## Overview

How does the marketplace think and work? It works the SaaS Plane Way as the foundation states it, and does not narrow it: [The SaaS Plane Way](https://foundation.saasplane.ai/purpose/how). This page holds the mindset that shows in a plugin, the shape of the repository, how a change is delivered and what comes next.

## Mindset

The product's and the organization's mindset hold here: [The SaaS Plane Way](https://foundation.saasplane.ai/purpose/how). Two habits are visible in any plugin.

- **A plugin restates the book and never invents a rule.** Every rule here restates a chapter of the foundation book and adds none of its own.
- **A restatement is stamped with what it read.** Each restated file names its chapter and the version it last saw, so a checker can tell when the two part company.

## Shape

The repository has layers, and each layer has one job.

| Layer | What it holds |
| --- | --- |
| `packages/` | The five plugins and the code they share; the built copy of each plugin is committed beside its source |
| `.claude-plugin/` | The marketplace list that names each plugin and the folder it lives in |
| `scripts/` | The build and release scripts |
| `data/` | The guides and the docs sites of this repository |
| `docs/` | The seats that say what the repository is, does and promises |

The machinery is the repository's own: the code that reads a rule, the events it runs on and the shape each instrument takes.

## Delivery

A change reaches a session in four moves: edit, install, sync and a fresh window. A hook script is live on its next run, and everything else waits for the install, so an edit on disk and a change in behavior are two different events. Each plugin's manifest carries its own version, and the five plugins release together at one version.

```dg
{
  "kind": "chain",
  "title": "A change reaches a session in four moves",
  "caption": "Look at the first and last: an edit on disk is not yet a change in behavior, and only a fresh window loads what the install put there.",
  "boxes": [
    {
      "id": "edit",
      "label": "Edit"
    },
    {
      "id": "install",
      "label": "Install"
    },
    {
      "id": "sync",
      "label": "Sync",
      "note": "file by file"
    },
    {
      "id": "window",
      "label": "Fresh window",
      "note": "the session loads it",
      "em": true
    }
  ]
}
```

The version in `plugin.json` cannot find a stale copy on its own, because it names what is published and does not move while you edit. So `spnutils` compares the installed copy against the checkout file by file and reinstalls whatever differs.

The plugins' own suites are the proof. A case whose title carries a behavior row's id becomes a result, and the writer puts what the run found into the row's status. The one program that reads across both the book and this repository is the drift checker, `spn-devex restates check`, which a builder holding both trees runs before a release. The [behaviors seat](../03-behaviors/README.md) lists each promise.

## Next

The set grows by plugin, and a plugin carries any mix of the five instruments. What comes next is more of the book reaching the session: each chapter that gains a rule gains its restatement and its check here, in the same pass.

Where the marketplace meets a case no rule covers, it leans the way [the SaaS Plane Way](https://foundation.saasplane.ai/purpose/how) leans.
