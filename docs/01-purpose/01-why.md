<!-- spn:doc
{
  "id": "spn-claude-marketplace-purpose-why",
  "variant": "purpose",
  "title": "Why",
  "lenses": ["ARCHITECT"],
  "status": "DONE",
  "description": "Why the standards ship as plugins: a rule that lives only in a book chapter reaches nobody, because an agent session never opens the book.",
  "summary": "Why the standards ship as plugins: a rule that lives only in a book chapter reaches nobody, because an agent session never opens the book, and a partner holds no grant to read it.",
  "keywords": ["purpose", "why", "marketplace", "plugins", "delivery", "standards"]
}
-->

# Why

`For: Architect` · `Status: ✅ DONE`

## Overview

Why does SaaS Plane publish plugins? Its rules are written in the foundation book, and an agent session never opens that book: it reads what a runtime loaded when the window started. So a rule that lives only in a chapter reaches nobody, however well the chapter is written. This repository starts from one belief: the book is where a rule is written, and a plugin is how the rule reaches a session. This page holds the problem it ends, why it is public, and what having no channel would cost.

## Problem — what it ends

Without a delivery channel a standard is a thing people remember, and the cost lands in three places.

- **Drift, per repository.** Every team re-derives the same rule from the same chapter in its own words, so two repositories do the same thing differently and no check can see it.
- **Review burden.** The only thing holding the line is a person noticing in a pull request, so the same comment is written a hundred times and the hundred-and-first is missed.
- **A partner with no channel.** Somebody building on the platform holds no grant to the book. They guess, and the guess is discovered by the first thing that breaks.

## Repository — why it is public

A plugin is loaded by a runtime on your own machine, so you can reach it without anybody granting you anything. That is the whole reason this repository is public while the book is not. Installing the plugins puts real files into a session, so a rule fires where the work is, a skill carries its own steps, and a standard travels to people the team never meets.

## Cost — what having no channel would cost

A rule kept in a private book is a rule a partner has been decided never to follow. The standards would stay as true as they are today and reach nobody who could not read the book.

The whole story is on [This repository](README.md), and the model is in the [concept](../../CONCEPT.md). Next: [the vision](02-vision.md), then [the people](03-people.md) and [what you get](04-what.md).
