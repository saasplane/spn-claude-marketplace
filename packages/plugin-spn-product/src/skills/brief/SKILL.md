---
name: brief
description: Ideate stage - research a partner's industry lens by lens from named, dated sources, and write the industry brief where it is owned: the organization's in the workspace repository, a product's own segment in its lead repository; refresh a part that has gone stale. Use when a partner describes its business and no brief exists yet, before the boundary of a concept is drawn, when a lens needs an industry fact the brief does not hold, when a goal needs a measure or a research source, or when a part of the brief is older than the work leaning on it.
---
<!-- spn:plugin
{
  "type": "SKILL",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/02-constructs/01-devex/03-agent/02-skills.md",
        "seen": "f49a4906"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/02-support/01-product/02-purpose/",
        "seen": "fea6cd3e"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/02-support/01-product/10-providers/",
        "seen": "4896028d"
      }
    ]
  }
}
-->

# brief — learn the industry once, write it down with its sources

**Read `refs/devex/workspace/workstream.md` (spn-devex) before acting.** It holds the loop this skill runs inside. Then read `refs/support/product/README.md` (this plugin), and `purpose.md`, `people.md`, `goals.md` and `providers.md` beside it as the part you write calls for.

**On a partner platform, the lenses write the industry brief before the boundary is drawn** (`RULE.DEVEX.AGENT.099` · MUST · skill:spn-devex/ideate). The partner describes its business in its own words and never learns the constructs to do it; this skill is that bridge. The `ideate` skill hands the product parts here.

## What you do

1. **Read what is already written.** Open the organization's purpose in the workspace repository, and the product's in its lead repository (`RULE.SUPPORT.PRODUCT.002` · MUST · skill:spn-product/shape), first. A part that exists and is current is read, never researched again.
2. **Go lens by lens.** Each lens learns its share of the industry for its own discipline. `refs/devex/agent/lenses.md` (spn-devex) says which lens learns what, and its file says what that lens knows. Wear one lens at a time; a view that must be able to block is a fresh `spn-panel`.
3. **Research from named sources.** Look the industry up on the internet and read a source whole before relying on it. A research source is a name, what it said and the date it was read.
4. **Map it onto the constructs.** The domain model becomes domains and modules, a rule becomes a control, a workflow becomes a journey, a measure becomes a goal's measure, an industry word becomes a term. Say where each lands.
5. **Write it once, in the partner's purpose part, at the level that owns it:** on a new platform the brief is Why › Industry of the workspace's starter README (the template in `refs/devex/workspace/docs/templates/docs/purpose/`, picked by level as `purpose.md` says); a product's own Why holds only its segment and a line linking up. The brief holds the industry, its people and buyers, its workflows and words, its data and exchange standards, its rules and its usual systems. **Each fact names its source and the date it was read** (`RULE.SUPPORT.PRODUCT.028` · MUST · skill:spn-product/brief).
6. **Refresh, never rewrite.** When a part is stale, refresh the part your lens owns, keep the older source beside the newer one where they differ, and say what moved.

**A partner's own lists map to CUSTOM record types.** When the brief names the lists the partner keeps for itself (suppliers, assets, members), record each as a candidate CUSTOM record type, beside the standard workflows that become journeys; `shape` places it by the SYSTEM or CUSTOM rule (`refs/support/data/records.md`, spn-apps) and never makes a module of it.

**A pricing lens comes before any price is proposed.** Research how the industry prices what the partner sells, from named, dated sources: who pays, which plans similar products offer, what each includes and what it costs (`offer.md`). Write it into the brief as sourced facts and hand `shape` the proposals for its offer step; a price is the partner's to decide, and a figure you cannot source is a question, never a guess (`RULE.SUPPORT.PRODUCT.028` · MUST · skill:spn-product/brief).

## Defaults to propose

**The brief proposes defaults, each with its source** (`RULE.SUPPORT.PRODUCT.063` · MUST · skill:spn-product/brief). The partner answers yes or no to a proposal rather than start from an empty page. Propose four: the contract's states and terms, each record's states in their order and the industry's word for each thing; the design language's variants and styles, the states a variant draws, the density, the tone and the words; the business model, who pays, for what, and the model options; and drafts of the legal pages. Each default names a research source and the date it was read, or says that it is your own reading and why. A default is a proposal the partner changes, never a fact stated for them. A legal draft says on the page that it is a draft and that a lawyer reads it before it is published.

## What the parts must hold

- **A title, a description and a statement for the org and each product, in the owners' words** (`RULE.SUPPORT.PRODUCT.004` · MUST · skill:spn-product/brief). Propose; never replace what the partner chose.
- **A vision, the goals it hopes to reach and the outcomes a person would notice** (`RULE.SUPPORT.PRODUCT.005` · MUST · skill:spn-product/brief).
- **Brand, legal and contact facts read from the org's node in the estate, never retyped** (`RULE.SUPPORT.PRODUCT.006` · MUST · skill:spn-product/brief).
- **The industry, each audience and the job each comes to do** (`RULE.SUPPORT.PRODUCT.007` · MUST · skill:spn-product/brief), and **the deciders seated per function in the organization model, by GitHub login** (`RULE.SUPPORT.PRODUCT.008` · MUST · skill:spn-product/brief).
- **The scorecard blueprint, tuned to the industry**: the brief names which of the seven areas matter most for the partner's industry and which source and stage each KPI would take, so `shape` can propose the blueprint (`RULE.SUPPORT.PRODUCT.045` · MUST · skill:spn-product/shape); the organization confirms it.
- **A goal that names its measures, their direction and a wrong-if, with a target where a number is held** (`RULE.SUPPORT.PRODUCT.020` · MUST · skill:spn-product/brief), the measure by the word `refs/support/analytics/measures.md` gives it (`RULE.SUPPORT.PRODUCT.021` · MUST · skill:spn-product/brief), in words a leader would use (`RULE.SUPPORT.PRODUCT.022` · GUIDE).

## Never

- **The brief is a source, never an agreement.** What the concept takes from it still goes through the gates of `ideate`, one block at a time. Where the industry and the SaaS Plane way meet badly, raise it rather than bending either.
- **Never state an industry fact without its source and date.** A fact you cannot source is a question for the partner.
- **Never name a past organization or product** from earlier work; describe its shape.
- **Never define a measure.** Use Analytics' word; where none fits, say so as a question.
- **Never write the shape** (domains, journeys, requirements): that is `shape`. Hand it the brief and stop.

## The rules this step holds

<!-- Generated by the plugins build from `spn-devex/src/refs/rules.json`. Change the book, never these lines. -->

- **An org and each of its products carry a title, a description and a statement, written in the words their owners chose.** (`RULE.SUPPORT.PRODUCT.004` · MUST · skill:spn-product/brief)
- **A purpose names the vision, the goals it hopes to reach and the outcomes a person would notice.** (`RULE.SUPPORT.PRODUCT.005` · MUST · skill:spn-product/brief)
- **The brand, legal and contact facts of an org and a product are held once, in the org's node in the estate, and a page reads them.** (`RULE.SUPPORT.PRODUCT.006` · MUST · skill:spn-product/brief)
- **A product names its industry, each audience it serves, and the job each audience comes to do.** (`RULE.SUPPORT.PRODUCT.007` · MUST · skill:spn-product/brief)
- **Deciders are read as [RULE.DEVEX.TEAM.008](../../../../02-constructs/01-devex/02-team/02-roles.md) says: the workspace repository's organization model seats them, each by GitHub login, on the function each area belongs to, found by climbing the function tree toward LEADERSHIP.** (`RULE.SUPPORT.PRODUCT.008` · MUST · skill:spn-product/brief)
- **A goal is what a product aims for in a period, judged by its KPIs with their direction, a target where a number is held, and a wrong-if reading.** (`RULE.SUPPORT.PRODUCT.020` · MUST · skill:spn-product/brief)
- **A goal refers to a measure by the word and definition Support › Analytics › Measures gives it, and does not define one itself. A target lives in Goals and never inside a measure's definition, and a release budget, which is no target, sits with the measure (decision 53-goals-and-measures-d9).** (`RULE.SUPPORT.PRODUCT.021` · MUST · skill:spn-product/brief)
- **An industry fact on a page cites a research source by name and the date it was read.** (`RULE.SUPPORT.PRODUCT.028` · MUST · skill:spn-product/brief)
- **The industry brief proposes defaults, each with its source** (`RULE.SUPPORT.PRODUCT.063` · MUST · skill:spn-product/brief)
