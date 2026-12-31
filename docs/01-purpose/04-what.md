<!-- spn:doc
{
  "id": "spn-claude-marketplace-purpose-what",
  "type": "PURPOSE_WHAT",
  "title": "What",
  "lenses": ["ARCHITECT"],
  "status": "DONE",
  "description": "What you get from the marketplace: five plugins, each a mix of five kinds of instrument, installed from one public repository.",
  "summary": "What you get from the marketplace: five plugins, each a mix of five kinds of instrument (hooks, skills, references, lenses and agent briefs), the checkers that read a repository, and what the repository refuses to hold.",
  "keywords": ["purpose", "what", "plugins", "hooks", "skills", "refs", "lenses"]
}
-->

## Overview

What do you get from the marketplace? Five plugins that your agent loads, and the checkers that read a repository and report on it. This page holds what that gives you, the plugins and the five kinds of instrument, and what the repository refuses to hold.

## Benefits

- **The standard is in the session.** A rule fires at the moment a write would land, when a window opens or when a turn ends, because a hook is wired to that moment.
- **A skill carries its own steps.** It loads when the work matches its description, so the standard for a task is in front of the agent when the task starts.
- **A restated rule does not drift unnoticed.** A checker compares every file that carries one against the book.
- **A partner is served the same way.** Every instrument reaches a partner through the public repository, with no grant to the book.

## Domains

The repository divides by plugin, and each plugin has its constructs in the [constructs](../02-constructs/README.md) seat.

### Plugins

This plugin table holds five plugins.

| Plugin | Carries | Loaded by |
| --- | --- | --- |
| `spn-devex` | The stage skills, the review panel and its lenses, the document checks and the orientation a window opens with | Every repository |
| `spn-product` | The skills that research an industry, shape a product's pages, render its business documents and review the pages before Build | Every repository, beside `spn-devex` |
| `spn-surface` | The design, language and review skills, the surface standards and the guard over the Figma connector's scripts | An `APPS` repository |
| `spn-apps` | The apps skills and the write-time guards over naming and what proves a change | An `APPS` repository claiming `TS` |
| `spn-infra` | The estate skills, the manifest and naming cards, and the guard over secrets and account identifiers | An `INFRA` repository |

Which plugins a repository loads follows from what it declares in `spn.devex.repo.json`, so nobody picks by hand. The `spnutils` command line reads the marketplace, installs the plugins and keeps the installed copies matching the source.

### Instruments

Instruments come in five kinds.

A plugin carries any mix of a hook, a skill, a reference, a lens and an agent brief.

| Instrument | What it is | When you meet it |
| --- | --- | --- |
| A hook | Code the runtime calls for you, wired to a moment in the session | When a write would land, when a window opens, when a turn ends |
| A skill | A stage's steps, loaded once the work matches its description | When you ask for the thing it covers, or name it directly |
| A ref | A chapter restated as Markdown, stamped with what it read | When a skill loads it, or when you read one for the vocabulary |
| A lens | One reviewer's viewpoint, with the authority that viewpoint carries | When a review is convened at a gate |
| An agent brief | A persona a session can convene, bound by the tools it declares | When work is delegated to a fresh context |

Beside them sit the checkers: programs that read a repository and report on it, such as the document checks, the contract cycle check and the restatement drift check.

### Guides

[Install the plugins](../../data/datasets/spn-claude-marketplace-guides/records/guide-task/01-install-the-plugins/body.md) puts the set into a workspace and proves it, and [Run the suites](../../data/datasets/spn-claude-marketplace-guides/records/guide-task/02-run-the-hooks-tests/body.md) runs the suites that prove the plugins.

## Boundary

- **Not a place a rule is authored.** A rule true of every repository belongs to the foundation book. What sits here restates a chapter and names it, so a checker can tell you when the two part company.
- **Not a package anything runs on.** Nothing here is imported by a service or shipped to a consumer. The `@saasplane` packages, the platform modules and the blueprint library travel through granted registries.
- **Not a repository with nodes.** It declares `CLAUDE_MARKETPLACE` in `spn.devex.repo.json`, a world with no stack in it, so the apps and estate commands decline it by name, which is the right answer and not a gap.
- **Not a second copy of the book.** A session gets the rules as far as it needs them; for the full argument a ref names the chapter and you read it there.

It is for developers, who meet the plugins through their agent and never have to open them, and for `spnutils`, which reads the marketplace as a machine. It is not for somebody looking for the standards themselves, who reads the foundation book, nor for a team that wants to run SaaS Plane code, nor for a repository outside a SaaS Plane workspace.
