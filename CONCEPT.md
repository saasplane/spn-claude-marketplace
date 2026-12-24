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

Read the six [Purpose](docs/01-purpose/01-why.md) pages for the whole story, and [This repository](docs/01-purpose/README.md) for its scope.

## Problem

A rule that lives only in a book chapter reaches nobody, because an agent session never opens the book.

Read [Scope](docs/01-purpose/README.md#scope) for the gap and why this repository authors no rule of its own.

## Vision

The standard arrives in the session itself, as hooks, skills and references a runtime loads.

Read [Holds](docs/01-purpose/README.md#holds) for what a marketplace changes.

## The Way

This repository works the SaaS Plane Way as the foundation states it, and does not narrow it.

Read [The Way](https://foundation.saasplane.ai/purpose/how).

## Approach

It restates the book as installable instruments, and it holds a boundary.

- Five kinds of instrument: plugins, hooks, skills, references and agents.
- It owns the instruments, how one is shaped, what it may refuse, and how the set reaches a workspace.
- It refuses to author a rule: a rule true of every repository belongs in the foundation book.
- It is public because a runtime loads an instrument on your machine, with no grant.
- It declares a world with no stack, so a tool run here must tolerate the absence of nodes.

Read [Holds](docs/01-purpose/README.md#holds) for the five plugins, the five kinds and what it refuses to be.

## People

Two kinds of reader consume it, and only one is a person: the developer and the `spnutils` CLI that installs the set.

Read [People](docs/01-purpose/03-people.md) for the builder, the partner and who it is not for.

## Goals

A restated rule never drifts from its chapter, and a checker compares every file that carries one against the book.

Read [Refuses](docs/01-purpose/README.md#refuses) for why authoring no rule keeps it true.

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

Read [Install the plugins](data/datasets/foundation-guides/records/guide-task/01-install-the-plugins/body.md), [Run the hook tests](data/datasets/foundation-guides/records/guide-task/02-run-the-hooks-tests/body.md) and the [book's map](docs/README.md).

