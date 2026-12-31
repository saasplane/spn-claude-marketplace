<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/02-constructs/02-support/01-product/11-offer.md",
        "seen": "ef954109"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/02-support/01-product/11-offer/",
        "seen": "deb69d4a"
      }
    ]
  }
}
-->

# Offer — what a product sells, and the one place it is written

Write or check what a product sells, to whom, in which plans and at what price. A product is built for people, and somebody pays for it. The offer is where that is written once, so a plan, a price and a claim are never typed in two places. Nothing in this domain moves money, and every chapter is planned and not built yet.

## Terms

| Term | Contract term | What it means |
| --- | --- | --- |
| Offer | — | what a product sells, to whom, in which plans and at what price |
| Commercial spine | — | the one place the offer is written; every business document is rendered from it |
| Who pays | — | the person or organization that pays, which may differ from the person who uses the product |
| Plan | — | a named bundle of what a payer gets, with its price |
| Subscriptions | — | a planned module that would bill recurring plans on top of Payments; it is planned, not built |

## SaaS Plane decides and records, and never operates

**SaaS Plane decides and records the business tied to a product and measures what the product and its team do; it never operates it** (`RULE.SUPPORT.PRODUCT.048` · MUST · skill:spn-product/shape). Payments, books, CRM, campaigns, legal and the support desk are run by other tools that connect through seams and return readings (`providers.md`). A tool that decides and also operates has to be trusted with both, and a decision kept apart from its operation can be changed without touching the money.

## The offer is written once, as the commercial spine

**A product's offer, who pays, its plans, what each includes and what each costs, is written once in its pages, and every plan, price and claim elsewhere is read from it** (`RULE.SUPPORT.PRODUCT.049` · MUST · skill:spn-product/shape). The plans and prices a site shows, the entitlements a plan grants and the figures in a business document are read from that one place, so a price changes in one page. A price typed in two places is two prices after the next change.

An offer is a small set of decisions: who pays, which plans exist, what each plan includes and what each costs. The industry brief informs them, the developer or partner confirms them, and the Goals page measures how they do.

## The pricing lens

The `brief` skill briefs a pricing lens from named, dated sources before a price is proposed, and the `shape` skill proposes plans and prices as sourced proposals. The developer or partner decides, and the agent never replaces their words.

## Subscriptions, planned

Recurring billing is a planned module, Subscriptions, optional and built on Payments. Until it exists the offer only records the plans and prices a product intends, and no page claims a plan is billed.

## Where it stops

It does not say how a payment is taken or a plan is billed, which a payments provider and the planned Subscriptions module would do, nor how the offer reads back (`readings.md`).
