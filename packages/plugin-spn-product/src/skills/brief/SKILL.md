---
name: brief
description: Ideate stage - research a partner's industry lens by lens from named, dated sources, and write the industry brief into the purpose part of the workspace repository; refresh a part that has gone stale. Use when a partner describes its business and no brief exists yet, before the boundary of a concept is drawn, when a lens needs an industry fact the brief does not hold, when a goal needs a measure or a research source, or when a part of the brief is older than the work leaning on it.
---
<!-- spn:restates
{
  "docs": [
    {
      "path": "spn-foundation/docs/02-constructs/01-devex/03-agent/02-skills.md",
      "seen": "32ed2d95"
    },
    {
      "path": "spn-foundation/docs/04-capabilities/02-support/01-product/02-purpose/",
      "seen": "4bb27889"
    },
    {
      "path": "spn-foundation/docs/04-capabilities/02-support/01-product/10-providers/",
      "seen": "bebd1d35"
    }
  ]
}
-->

# brief — learn the industry once, write it down with its sources

**Read `refs/devex/workspace/workstream.md` (spn-devex) before acting.** It holds the loop this skill runs inside. Then read `refs/support/product/README.md` (this plugin), and `purpose.md`, `people.md`, `goals.md` and `providers.md` beside it as the part you write calls for.

**On a partner platform, the lenses write the industry brief before the boundary is drawn** (`RULE.DEVEX.AGENT.099` · MUST · skill:spn-devex/ideate). The partner describes its business in its own words and never learns the constructs to do it; this skill is that bridge. The `ideate` skill hands the product parts here.

## What you do

1. **Read what is already written.** Open the partner's purpose part in the workspace repository first. A part that exists and is current is read, never researched again.
2. **Go lens by lens.** Each lens learns its share of the industry for its own discipline. `refs/devex/agent/lenses.md` (spn-devex) says which lens learns what, and its file says what that lens knows. Wear one lens at a time; a view that must be able to block is a fresh `spn-panel`.
3. **Research from named sources.** Look the industry up on the internet and read a source whole before relying on it. A research source is a name, what it said and the date it was read.
4. **Map it onto the constructs.** The domain model becomes domains and modules, a rule becomes a control, a workflow becomes a journey, a measure becomes a goal's measure, an industry word becomes a term. Say where each lands.
5. **Write it once, in the partner's purpose part:** the industry, its people and buyers, its workflows and words, its data and exchange standards, its rules and its usual systems. **Each fact names its source and the date it was read** (`RULE.SUPPORT.PRODUCT.028` · MUST · skill:spn-product/brief).
6. **Refresh, never rewrite.** When a part is stale, refresh the part your lens owns, keep the older source beside the newer one where they differ, and say what moved.

## What the parts must hold

- **A title, a description and a statement for the org and each product, in the owners' words** (`RULE.SUPPORT.PRODUCT.004`). Propose; never replace what the partner chose.
- **A vision, the goals it hopes to reach and the outcomes a person would notice** (`RULE.SUPPORT.PRODUCT.005`).
- **Brand, legal and contact facts read from the org's node in the estate, never retyped** (`RULE.SUPPORT.PRODUCT.006`).
- **The industry, each audience and the job each comes to do** (`RULE.SUPPORT.PRODUCT.007`), and **the deciders of each area, by GitHub login** (`RULE.SUPPORT.PRODUCT.008`).
- **A goal that names a measure and a target** (`RULE.SUPPORT.PRODUCT.020`), the measure by the word `refs/support/analytics/measures.md` gives it (`RULE.SUPPORT.PRODUCT.021`), in words a leader would use (`RULE.SUPPORT.PRODUCT.022`).

## Never

- **The brief is a source, never an agreement.** What the concept takes from it still goes through the gates of `ideate`, one block at a time. Where the industry and the SaaS Plane way meet badly, raise it rather than bending either.
- **Never state an industry fact without its source and date.** A fact you cannot source is a question for the partner.
- **Never name a past organization or product** from earlier work; describe its shape.
- **Never define a measure.** Use Analytics' word; where none fits, say so as a question.
- **Never write the shape** (domains, journeys, requirements): that is `shape`. Hand it the brief and stop.
