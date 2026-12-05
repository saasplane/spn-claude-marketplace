---
name: review
description: Ideate stage - read a product's shape back against the book before Build takes the approved pages. Use when the pages of a product are written and about to be approved, when someone asks whether a product is ready for Build, when a decision is about to enter its register, or when a design tree is about to enter the build.
---
<!-- spn:restates
{
  "docs": [
    {
      "path": "spn-foundation/docs/02-constructs/01-devex/03-agent/02-skills.md",
      "seen": "32ed2d95"
    },
    {
      "path": "spn-foundation/docs/04-capabilities/02-support/01-product/09-ships/",
      "seen": "80f54f53"
    }
  ]
}
-->

# review — the last part of Ideate, before Build

**Read `refs/devex/workspace/workstream.md` (spn-devex) before acting,** then `refs/support/product/ships.md` and the ref of each page you read back. The review is the last part of Ideate.

**Build starts from approved pages, and never from a page still being written** (`RULE.SUPPORT.PRODUCT.024` · MUST · skill:spn-product/review). **A page is reviewed in the workspace repository by the deciders its area names** (`RULE.SUPPORT.PRODUCT.025`), and **a decision reaches its register by pull request** (`RULE.SUPPORT.PRODUCT.009`). **Only an approved design tree enters the build** (`RULE.SUPPORT.PRODUCT.019`).

## What you read, page by page

Read each page against the ref that states it, and report a finding only where a ref's rule is broken or a page is missing.

| Page | Check |
| --- | --- |
| purpose | title, description and statement in the owners' words; vision, goals, outcomes; brand, legal and contact facts read, not retyped; industry facts carry a source and a date |
| people | industry, each audience and its jobs; deciders by GitHub login per area |
| domains | each record has one owning domain; others reach it through a door |
| journeys | one audience each; surfaces named; each step reaches a behaviour row |
| requirements | original words beside the planned rows; acceptance stated by the product |
| design | each new or changed screen has an approved tree |
| goals | each names a measure by Analytics' word and a target; none defines a measure |
| repository | the starting files are there; the pages sit in the workspace repository and no code repository holds a purpose |

Every decision is written at one page and cited elsewhere: a decision repeated on two pages is a finding (`RULE.SUPPORT.PRODUCT.003`).

## The verdict

**Open with one of three words: Pass, Pass with advice or Blocked,** then the findings, each naming the page, the rule and what to change. Blocked means a MUST is broken. You report; the writing context fixes and the named deciders approve. **You never approve a page yourself, never edit a page, and never invent a rule**: a finding with no ref behind it is a question for the developer.

A reading that must be able to block is a fresh `spn-panel` convened with the PRODUCT lens (and PARTNER for a partner platform), handed the pages and this table and not your own opinion.
