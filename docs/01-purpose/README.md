<!-- spn:doc
{
  "id": "spn-claude-marketplace-purpose",
  "variant": "purpose",
  "title": "This repository",
  "lenses": ["ARCHITECT"],
  "status": "DONE",
  "description": "What spn-claude-marketplace is for, holds, refuses, builds and proves, and the product it belongs to.",
  "summary": "What spn-claude-marketplace is for, holds, refuses, builds and proves, and the product it belongs to: the plugins that carry Foundation's standards into an agent's session.",
  "keywords": ["purpose", "marketplace", "scope", "holds", "refuses", "built", "proved", "product"]
}
-->

# This repository

`For: Architect` · `Status: ✅ DONE`

## Overview

spn-claude-marketplace is the plugin marketplace and the source of the plugins it lists. It realizes part of a product, the way Foundation's standards reach an agent's session, so this one page says what the repository is, and the product's own purpose is written in its lead repository, [spn-foundation](https://github.com/saasplane/spn-foundation/blob/HEAD/docs/01-purpose/README.md). [Who it's for](03-people.md) says who consumes the plugins and who authors them.

## Scope

SaaS Plane writes its rules down. They live in the foundation book, one chapter per subject, argued at length. And an agent session never opens that book: it reads what a runtime loaded for it when the window started. So a rule that lives only in a chapter reaches nobody at all, however well the chapter is written. This repository closes that gap. The book is where a rule is written, and this repository is how the rule reaches a session, as instruments a runtime loads: hooks, skills, reference cards, lenses and agent briefs.

Without a delivery channel, a standard is a thing people remember, and the cost lands in three places.

| You pay | Because | It shows up as |
| --- | --- | --- |
| Drift, per repository | Every team re-derives the same rule from the same chapter, in their own words | Two repositories doing the same thing differently, and no check able to see it |
| Review burden | The only thing holding the line is a person noticing in a pull request | The same comment written a hundred times, and the hundred-and-first missed |
| A partner with no channel | Somebody building on your platform holds no grant to the book | They guess, and the guess is discovered by the first thing that breaks |

The third is the sharpest, because a partner is outside the team that owns the platform and holds only their own repository and the packages they installed. A rule kept in a private book is a rule you have decided they will never follow. An instrument is loaded by a runtime on your own machine, which is the whole reason this repository is public while the book is not: you can reach it without anybody granting you anything. Installing it puts real files into your session, so a rule fires where the work is, a skill carries its own steps, and a standard travels to people you never meet.

## Holds

The marketplace ships five plugins. Which of them a repository loads follows from what that repository declares about itself, so nobody picks by hand.

| Plugin | Carries | Loaded by |
| --- | --- | --- |
| `spn-devex` | The stage skills, the day-zero walk, the engineer persona, the review panel and its lenses, the document checks, the cross-repo protocol, and the orientation a window opens with | Every repository |
| `spn-product` | What a product is, written before any code: the skills that research an industry, shape a product's pages and review them before Build | Every repository, beside `spn-devex` |
| `spn-surface` | The design skill, the surface standards and the specs a page starts from, and the guard over the Figma connector's scripts | An `APPS` repository |
| `spn-apps` | The apps skills (new, implement, review, run, verify, release), their step files, and the write-time guards over enablement grammar, naming and what proves a change | An `APPS` repository claiming `TS` |
| `spn-infra` | The estate skills, the manifest and naming cards, the estate laws, and the guard over secrets and account identifiers | An `INFRA` repository |

**A plugin is how delivery is divided, and not how understanding is divided.** The same hook grammar governs a check in `spn-devex` and a check in `spn-apps`, and a general question, such as what a hook is, is always answered in `spn-devex`, the plugin every repository loads.

Everything a plugin folder holds is one of five instruments, and a plugin carries any mix of them.

| Instrument | What it is | When you meet it |
| --- | --- | --- |
| A hook | Code the runtime calls for you, wired to a moment in the session | At the moment a write would land, when a window opens, when a turn ends |
| A skill | A stage's steps, loaded once the work matches its description | When you ask for the thing it covers, or name it directly |
| A ref | A chapter restated as markdown, stamped with the version it last saw | When a skill loads it, or when you read one for the vocabulary |
| A lens | One reviewer's viewpoint, with the authority that viewpoint carries | When a review is convened at a gate |
| An agent brief | A persona a session can convene, bound by the tools it declares | When work is delegated to a fresh context |

Beside them sit the checkers and tools: programs that read a repository and report on it. They cover document readability, the docs tree, contract cycles, restatement drift, and the shape a partner's copy is in.

## Refuses

- **Not a place a rule is authored.** A rule true of every repository belongs to the foundation book. What sits here is a restatement that names its chapter, so a checker can tell you when the two have parted company. A second copy of a rule is a second source, and the one that drifts is always the copy.
- **Not a package anything runs on.** Nothing here is imported by a service or shipped to a consumer. The `@saasplane` packages, the platform modules and the blueprint library travel through granted registries, separately.
- **Not a repository with nodes.** It declares `CLAUDE_MARKETPLACE` in `sprepo.json`, a world with no stack in it, holds no apps and no packages, and answers to no stack. The apps and estate commands decline it by name, which is the correct answer and not a gap. A tool finds its docs tree by the `docs/` folder on disk and never by what a manifest declares (Q107, 2026-09-20).
- **Not a second copy of the book.** You get the rules as far as a session needs them. Where you want the full argument, the ref names the chapter and you read it there.

What this repository owns is the machinery: the code that reads a rule, the events it runs on, the shape each instrument takes, and the path by which the set reaches a workspace.

## Built

This repository is both the source and the marketplace, so publishing it is pushing it. There is no build step between the two, and what you install is what you can read here, folder for folder. A change is four moves: edit, install, sync, fresh window. A hook script is live on its next run and everything else waits for the install, so an edit on disk and a change in behavior are two different events, and the version field is what tells them apart. Each plugin's manifest carries its own version, and none is derived from another; the latest release is tagged `v0.166.0`.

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

The version in `plugin.json` cannot find a stale copy on its own, because it names what is published and does not move while you edit. So `spnutils` compares the installed copy against this checkout file by file and reinstalls whatever differs. The tasks you perform are written up as guides: [installing the plugins](../../data/datasets/foundation-guides/records/guide-task/01-install-the-plugins/body.md) and [running the suites](../../data/datasets/foundation-guides/records/guide-task/02-run-the-hooks-tests/body.md).

## Proved

The plugins' own suites are the runner. A case whose title carries a behavior row's id becomes a result, the results become an artifact in the pocket, and the writer puts what the run found into the `Status` and `Updated at` cells. Every row reads `PLANNED` until a run says otherwise, and a row whose tier a run covered and whose case the run never reached reads as pending afterwards. The one program that reads across both the book and this repository is the drift checker, `spn-devex restates check`, which compares every restated rule with the chapter it names and which only a builder, holding both trees, can run. The [behaviors seat](../03-behaviors/README.md) lists each promise.

## Product

This repository realizes part of Foundation. Its lead repository is [spn-foundation](https://github.com/saasplane/spn-foundation), which carries Foundation's six purpose pages: [Purpose](https://github.com/saasplane/spn-foundation/blob/HEAD/docs/01-purpose/README.md). Which repositories realize Foundation, which domains each holds and what it builds on are on [Foundation in the product map](https://github.com/saasplane/spn-workspace/blob/HEAD/docs/02-constructs/01-products/01-foundation.md).
