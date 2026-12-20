<!-- spn:doc
{
  "id": "spn-claude-marketplace-purpose-how",
  "variant": "purpose",
  "title": "How",
  "lenses": ["ARCHITECT"],
  "status": "DONE",
  "description": "How the marketplace works: the foundation states and this repository delivers, an instrument restates a chapter and names it, and a change reaches a session in four moves.",
  "summary": "How the marketplace works: the foundation states and this repository delivers, an instrument restates a chapter and names it, and a change reaches a session in four moves from an edit to a fresh window.",
  "keywords": ["purpose", "how", "way", "restate", "install", "release"]
}
-->

# How

`For: Architect` · `Status: ✅ DONE`

## Overview

How does the marketplace think and work? It works the SaaS Plane Way as the foundation states it, and does not narrow it: [The SaaS Plane Way](https://foundation.saasplane.ai/purpose/how). In practice that shows as three habits and one way of releasing.

## Habits — three you can see in a plugin

| Habit | What it looks like here |
| --- | --- |
| The foundation states, this repository delivers | Every rule here restates a chapter of the foundation book and adds none of its own |
| A restatement names its chapter | Each restated file is stamped with the version of the chapter it last saw, so a checker can tell when the two part company |
| The machinery is the repository's own | What this repository owns is the code that reads a rule, the events it runs on and the shape each instrument takes |

## Release — how a change reaches a session

This repository is both the source and the marketplace, so publishing it is pushing it, and there is no build step between the two. A change is four moves: edit, install, sync and a fresh window. A hook script is live on its next run, and everything else waits for the install, so an edit on disk and a change in behavior are two different events. Each plugin's manifest carries its own version.

Where the marketplace meets a case no rule covers, it leans the way [the SaaS Plane Way](https://foundation.saasplane.ai/purpose/how) leans.
