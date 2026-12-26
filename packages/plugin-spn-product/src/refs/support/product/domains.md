<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/02-constructs/02-support/01-product/04-domains.md",
        "seen": "e479e832"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/02-support/01-product/04-domains/",
        "seen": "62116f67"
      }
    ]
  }
}
-->

# Domains — how a product is split, and how the split is written

Write or check a domain map. A product is too big to hold in one head, so it is split; a **domain** is one part with a clear job. The map shapes the module packages, the contract's states, the constructs and behaviours docs, and the behaviour ids tests carry.

## Terms

| Term | Contract term | What it means |
| --- | --- | --- |
| Domain | — | one part of a product with its own job and its own records |
| Record | — | a thing a domain owns and keeps |
| Door | — | the one way a domain lets another reach its records |
| Domain map | — | the page that lists every domain, its records and its doors |

## The map

**A domain map names each domain of the product, the records each owns, and the doors between domains** (`RULE.SUPPORT.PRODUCT.010` · MUST · skill:spn-product/shape).

**A map may begin from an idea, a reference the team reads whole, or a migration of an existing system, and reads the same afterward** (`RULE.SUPPORT.PRODUCT.011` · MUST · skill:spn-product/shape). From an idea, the team describes the product and the agent proposes domains. From a reference, the product the team points at is read whole. From a migration, the system that exists must move.

**Each record has one owning domain, and every other domain reaches it through that domain's door** (`RULE.SUPPORT.PRODUCT.012` · MUST · skill:spn-product/shape). A domain never reaches into another's records; that is what lets one change inside without the rest noticing.

not decided yet: how the map is drawn on the page, and the form a door takes before its contract exists.

## Where it stops

It does not say how a module is built (the apps plugin) nor how a journey crossing domains reads (`journeys.md`).
