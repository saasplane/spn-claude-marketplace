---
name: shape
description: Ideate stage - write a product's purpose, people, domains, journeys, requirements and goals as pages in the org's workspace repository, one agreed page at a time. Use when a product or a new part of one is being decided, when a requirement needs a new domain or a moved boundary, when a requirement needs to become planned rows, when the domain map begins from an idea, a reference or a migration, or when the developer asks what the product is, who it serves or what its journeys are.
---
<!-- spn:restates
{
  "docs": [
    {
      "path": "spn-foundation/docs/02-constructs/01-devex/03-agent/02-skills.md",
      "seen": "32ed2d95"
    },
    {
      "path": "spn-foundation/docs/04-capabilities/02-support/01-product/",
      "seen": "63ed65d6"
    }
  ]
}
-->

# shape — write a product down before any code

**Read `refs/devex/workspace/workstream.md` (spn-devex) before acting.** Then read `refs/support/product/README.md` (this plugin) and the ref of the page you write: `purpose.md`, `people.md`, `domains.md`, `journeys.md`, `requirements.md`, `design.md`, `goals.md`, `ships.md` and `providers.md`. The `ideate` skill hands the product parts here.

**An org holds its products, and each product is written as a set of pages, one for each kind of decision** (`RULE.SUPPORT.PRODUCT.001` · MUST · skill:spn-product/shape). The pages live in the org's workspace repository and a code repository holds none (`RULE.SUPPORT.PRODUCT.002`). **Each decision is written at one page and every other page cites it** (`RULE.SUPPORT.PRODUCT.003`).

## The order, one page at a time

**You do not draft every page and present them.** Each page is a gate: you write one, the person reviews it, and only then do you go on. Read the industry brief first (`brief`); if none exists, run `brief` before the first page.

1. **Purpose** — the words, the vision, the goals named, the outcomes (`purpose.md`; `brief` owns the research, you write what the partner agrees).
2. **People** — the industry, each audience and its jobs, the deciders of each area (`people.md`).
3. **Domains** — the domain map: each domain, the records it owns and the doors between (`RULE.SUPPORT.PRODUCT.010`). Start it from an idea, a reference read whole or a migration (`RULE.SUPPORT.PRODUCT.011`); each record has one owning domain (`RULE.SUPPORT.PRODUCT.012`).
4. **Journeys** — one journey for one audience naming its surfaces (`RULE.SUPPORT.PRODUCT.013`); each step reaches a behaviour row (`RULE.SUPPORT.PRODUCT.014`).
5. **Requirements** — the original words kept beside the planned rows they became (`RULE.SUPPORT.PRODUCT.015`), and what counts as accepted, stated by the product (`RULE.SUPPORT.PRODUCT.016`).
6. **Design** — a screen new or changed is designed first (`RULE.SUPPORT.PRODUCT.017`, `RULE.SUPPORT.PRODUCT.018`); the drawing itself is the surface plugin's `design` skill.
7. **Goals** — each names a measure by Analytics' word and a target (`RULE.SUPPORT.PRODUCT.020`).

## Where it is written

- In the workspace repository, from the starting files its scaffold wrote; never overwrite a file already there (`RULE.SUPPORT.PRODUCT.023`). `ships.md` lists them.
- Work is tracked through the provider, GitHub first, and a page names no tracker's own words above that line (`RULE.SUPPORT.PRODUCT.026`, `RULE.SUPPORT.PRODUCT.027`).
- Write docs through spn-devex's docs tooling; this plugin has no commands of its own.

## Never

- **Never decide for the partner.** Propose with the reason; a choice the book does not make is asked, and written as not decided yet until answered.
- **Never retype brand, legal or contact facts** (`RULE.SUPPORT.PRODUCT.006`); read them from the org's node.
- **Never define a measure inside a goal** (`RULE.SUPPORT.PRODUCT.021`).
- **Never call a page approved.** Approval is `review`'s, by the deciders the area names.
- **Never name a past organization or product**; describe its shape.
