<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/02-constructs/02-support/01-product/02-purpose.md",
        "seen": "55f45cd0"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/02-support/01-product/02-purpose/",
        "seen": "fea6cd3e"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/02-document.md",
        "section": "The Purpose pages",
        "seen": "393b746a"
      }
    ]
  }
}
-->

# Purpose — why a product exists, in the words used everywhere

Write or check a purpose page: the one every other page of a product leans on, written first and cited by the rest. A vague purpose makes the journeys wander and leaves the goals nothing to measure.

## Terms

| Term | Contract term | What it means |
| --- | --- | --- |
| Title | — | the one line that says what the product lets a person do |
| Description | — | a sentence that sits under the title |
| Statement | — | the longer line that says what the product is, kept fixed once chosen |
| Vision | — | what becomes possible for the people it serves |
| Outcome | — | a change a person can see, which a goal later measures |
| Org pages | — | the purpose pages of the org itself, with who it is and who it serves |

## What a purpose holds

**An org and each of its products carry a title, a description and a statement, written in the words their owners chose** (`RULE.SUPPORT.PRODUCT.004` · MUST · skill:spn-product/brief). The words are the developer's or the partner's: propose, never replace. The same words reach the site's hero, the concept's first line and the footer, so write them to be read in all three places.

**A purpose names the vision, the goals it hopes to reach and the outcomes a person would notice** (`RULE.SUPPORT.PRODUCT.005` · MUST · skill:spn-product/brief). A purpose with no outcomes cannot be measured. The goals are only named here; `goals.md` says how each is measured.

**Brand, legal and contact facts are held once, in the org's node in the estate, and a page reads them** (`RULE.SUPPORT.PRODUCT.006` · MUST · skill:spn-product/brief). Legal name, address, contacts and social profiles are never retyped on a page.

A purpose also says what sets the product apart from what a person could use instead, and who pays for it, which may differ from who uses it. Map the partner's industry onto these words from named, dated sources and propose them. What is sold, in which plans and at what price is not written here: it is the product's offer, which the Product domain's Offer chapter holds.

**The industry brief proposes defaults, each with its source** (`RULE.SUPPORT.PRODUCT.063` · MUST · skill:spn-product/brief): the contract's states and terms, the design language's variants and styles, the business model, and drafts of the legal pages. A default is a proposal the partner changes, never a stated fact, and a legal draft says it is a draft that a lawyer reads before it is published.

## The levels, and the template each takes

**Purpose is written at three levels, and a level exists only when it says something its parent does not** (`RULE.DEVEX.WORKSPACE.736` · MUST · skill:spn-product/shape). The level of a repository is read from its manifest (the workspace repository's `spn.devex.repo.json`) and from the product records (the lead repository and the parts of each product); there is no seat type for a level, and it is never declared twice. The level picks the template, which lives in `refs/devex/workspace/docs/templates/docs/purpose/` (spn-devex):

| Level | Lives in | Pages, each from its own template | Starts from |
| --- | --- | --- | --- |
| Organization | the workspace repository, a private docs site, once there are two or more products | README · Why · Vision · Who · What · How · Goals | the workspace starter README |
| Product | each product's lead repository; with one product this is the only set | README · Why · Vision · Who · What · How · Goals | `starter-template.md` |
| Repository | every other repository | README · Why · What · How (Who, Vision and Goals link up) | a starter README that links up |

Each template gives every section a coverage list for each level, marked core or optional, with its block named; check the coverage, never the headings. How a purpose gets written, by case:

- **A new platform:** the bootstrap skill's organization workstream writes the workspace starter README and Why › Industry; the `brief` skill writes the industry from named, dated sources.
- **The first product:** `spnutils repo create` and the `shape` skill write the lead repository's starter README. With one product this is the one set, and the workspace README links to it.
- **A part repository:** `spnutils repo create` writes a repository starter README that links up.
- **A second product:** `shape` lifts what both share (Why's industry and belief, the Vision and the Who) into the workspace as the Organization set.
- **A section outgrows a screen:** it moves to its own file and the README keeps a link; the split command that does it is not built yet.
- **Any change to a purpose page:** the docs build writes `CONCEPT.md` again; it is never written by hand (`RULE.DEVEX.WORKSPACE.742` · MUST · skill:spn-devex/build).

Rules that hold at every level: each thing is said once, at the highest level that owns it (`RULE.DEVEX.WORKSPACE.740` · MUST · skill:spn-product/shape); the core sections (Overview, Why, Who, What, Start here) are always written and the rest when they are real (`RULE.DEVEX.WORKSPACE.741` · GUIDE); a public page never links to a private one (`RULE.DEVEX.WORKSPACE.743` · MUST · skill:spn-product/shape); the persona kinds are `CUSTOMER` and `BUILDER` (`RULE.DEVEX.WORKSPACE.746` · GUIDE).

## Where it stops

It does not say who the product serves (`people.md`) nor how a goal is measured (`goals.md`), nor what it sells and for how much (the Offer chapter).
