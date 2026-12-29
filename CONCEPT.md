# spn-claude-marketplace — Concept

**Your agent session loads the SaaS Plane standards, instead of waiting for you to read them.**

The public Claude plugins that carry the SaaS Plane rules into your workspace.

This repository holds the plugins that deliver the SaaS Plane agent to a workspace: the hooks, skills, reference cards and briefs a Claude session loads. Read this page to see what it owns, what it refuses and which plugin to open. Each area below links to its own page.

<!-- concept-note: A concept is the whole idea of a repository read at a glance, under RULE.DEVEX.WORKSPACE.080. Each section
is one lead sentence, at most one small list, table or figure, and a link to the pocket that holds the depth: the Purpose
pages, each plugin's overview and the guides. It may link to those pockets and to the outside world. Every section is
DRAFT. For authors and agents only; a site never draws this note. -->

## Overview

The public marketplace that delivers the instruments of the SaaS Plane agent. **The foundation states; this repository delivers.** Every rule here restates a chapter of the foundation book and adds none of its own — so what is genuinely this repository's is not the rules but the machinery: the code that reads them, the events it runs on, and the shape each instrument takes.

Read the four [Purpose](docs/01-purpose/README.md) pages for the whole story, and [What](docs/01-purpose/04-what.md) for its scope.

## Why

A rule that lives only in a book chapter reaches nobody, because an agent session never opens the book.

Read [Why](docs/01-purpose/01-why.md) for the problem, what having no channel would cost and why the plugins are public.

## What

Five plugins that carry the standards into a session as hooks, skills, references, lenses and agent briefs.

- Five kinds of instrument: hooks, skills, references, lenses and agent briefs.
- It owns the instruments, how one is shaped, what it may refuse, and how the set reaches a workspace.
- It refuses to author a rule: a rule true of every repository belongs in the foundation book.
- It declares a world with no stack, so a tool run here must tolerate the absence of nodes.

Read [What](docs/01-purpose/04-what.md) for the five plugins, the five kinds and what it refuses to be.

## How

It works the SaaS Plane Way as the foundation states it, and does not narrow it: [The Way](https://foundation.saasplane.ai/purpose/how). A plugin restates the book and never invents a rule, and each restatement is stamped with what it read.

Read [How](docs/01-purpose/05-how.md) for the mindset, the shape of the repository and how a change reaches a session.

## Domains

This repository is a monorepo of plugins, so it divides by plugin.

```cards
spn-devex | the stack-agnostic plugin every repository loads | docs/02-constructs/01-devex/README.md
spn-surface | what a person sees and touches: the surface references and the design skill | docs/02-constructs/02-surface/README.md
spn-apps | the model an application is built from, with a parser per stack | docs/02-constructs/03-apps/README.md
spn-infra | the estate plugin: one guard, plus the skills that change an estate | docs/02-constructs/04-infra/README.md
```

## Start here

Install the plugins first, then run the hook tests.

Read [Install the plugins](data/datasets/spn-claude-marketplace-guides/records/guide-task/01-install-the-plugins/body.md), [Run the hook tests](data/datasets/spn-claude-marketplace-guides/records/guide-task/02-run-the-hooks-tests/body.md) and the [book's map](docs/README.md).

