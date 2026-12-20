<!-- spn:doc
{
  "id": "spn-claude-marketplace-purpose-goals",
  "variant": "purpose",
  "title": "Goals",
  "lenses": ["ARCHITECT"],
  "status": "DONE",
  "description": "How we know the marketplace works: a restated rule never drifts from its chapter, and each promise a plugin makes has a test behind it.",
  "summary": "How we know the marketplace works: a restated rule never drifts from its chapter, each promise a plugin makes has a test behind it, and every plugin installs and proves in a fresh window.",
  "keywords": ["purpose", "goals", "proof", "drift", "suites"]
}
-->

# Goals

`For: Architect` · `Status: ✅ DONE`

## Overview

How do we know the marketplace works? A restated rule does not drift from its chapter without a checker saying so, each promise a plugin makes has a case behind it, and a plugin installs and proves itself in a fresh window. The outcomes of SaaS Plane as a whole are [Goals](https://foundation.saasplane.ai/purpose/goals).

## North star

**A restated rule never drifts from its chapter unnoticed.** It is held by the drift checker, which compares every restated rule with the chapter it names and which only a builder, holding both trees, can run.

## Bets

| Bet | We believe | Wrong if |
| --- | --- | --- |
| Authoring no rule keeps it true | A second copy of a rule is a second source, and the copy is the one that drifts | A rule appears here that no chapter of the book states |
| A promise is a row with a test | A behaviour row whose test passes is a promise a user can plan against | A plugin changes behaviour and no suite fails |
| What you read is what you install | With no build step between source and marketplace, the installed copy can be compared file by file | An installed plugin differs from its source and nothing reinstalls it |

## Measures

The measures are read from the plugins' own suites and the repository's reports in the workspace: the coverage and tests reports read the behaviour rows and the cases that prove them, and the audit, code and docs reports read setup, source and documents. No target number is held, and nothing here is estimated.
