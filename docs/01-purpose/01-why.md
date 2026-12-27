<!-- spn:doc
{
  "id": "spn-claude-marketplace-purpose-why",
  "type": "PURPOSE_WHY",
  "title": "Why",
  "lenses": ["ARCHITECT"],
  "status": "DONE",
  "description": "Why the standards ship as plugins: a rule that lives only in a book chapter reaches nobody, because an agent session never opens the book.",
  "summary": "Why the standards ship as plugins in a repository of their own: a rule that lives only in a book chapter reaches nobody, and a partner holds no grant to read the book.",
  "keywords": ["purpose", "why", "marketplace", "plugins", "delivery", "standards"]
}
-->

## Overview

Why does SaaS Plane publish plugins? Its rules are written in the foundation book, and an agent session never opens that book: it reads what a runtime loaded when the window started. This repository starts from one belief: the book is where a rule is written, and a plugin is how the rule reaches a session. This page holds the industry it works in, the problem it takes on, what having no channel would cost and why it is a repository of its own.

## Industry

The industry is software delivery with an AI agent in the editor: a team builds a product with an agent that follows what its runtime loaded when the window opened, and its engineering standards sit in documents and reviews outside that window. Teams that write standards meet the same gap everywhere. The organization's own reading of the industry is [Why SaaS Plane](https://foundation.saasplane.ai/purpose/why).

## Problem

Without a delivery channel a standard is a thing people remember, and the cost lands in three places.

- **Drift, per repository.** Every team re-derives the same rule from the same chapter in its own words, so two repositories do the same thing differently and no check can see it.
- **Review burden.** The only thing holding the line is a person noticing in a pull request, so the same comment is written a hundred times and the hundred-and-first is missed.
- **A partner with no channel.** Somebody building on the platform holds no grant to the book. They guess, and the guess is discovered by the first thing that breaks.

## Cost

A rule kept in a private book is a rule a partner has been decided never to follow. The standards would stay as true as they are today and reach nobody who could not read the book.

## Bet

A plugin is loaded by a runtime on your own machine, so you can reach it without anybody granting you anything. That is why this repository is public while the book is not, and why it is a repository of its own: installing the plugins puts real files into a session, so a rule fires where the work is, a skill carries its own steps, and a standard travels to people the team never meets.

The whole story starts at [This repository](README.md). Next: [what you get](04-what.md), then [how it works](05-how.md).
