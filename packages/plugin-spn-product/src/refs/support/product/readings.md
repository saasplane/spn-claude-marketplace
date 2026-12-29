<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/02-constructs/02-support/01-product/12-readings.md",
        "seen": "c0afa845"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/02-support/01-product/12-readings/",
        "seen": "95cdcf38"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/03-agent/01-agent/01-agent.md",
        "seen": "ba6f28ec"
      }
    ]
  }
}
-->

# Readings — what comes back, with its source

Write or check what a running product and its business return to the pages. A decision is only as good as what is read back from it. The pages hold what is decided, and what runs returns as readings. Every chapter is planned and not built yet.

## Terms

| Term | Contract term | What it means |
| --- | --- | --- |
| Reading | — | a figure that came back from a running thing, with its source and the date it was read |
| Source | — | where a reading came from: the work ledger, Analytics, Payments, a CRM, a tagged bill or monitoring |
| Seam | — | the connection through which a tool that operates something returns its readings |
| Decided ground | — | everything already decided, which each turn of work starts from and never contradicts |

## A reading names its source and its date

**A reading names the source it came from and the date it was read, and a figure with no source is never stated on a page** (`RULE.SUPPORT.PRODUCT.050` · MUST · skill:spn-product/review). A figure with no source cannot be told apart from one that was made up. The `review` skill refuses an unmarked figure. Every figure carries one of four source marks, *dated source*, *you said*, *estimate from these inputs* or *not measured yet* (`RULE.DEVEX.AGENT.199` · MUST · skill:spn-devex/ideate).

| Source | What it returns |
| --- | --- |
| Work ledger | delivery figures |
| Analytics | usage figures |
| Payments | revenue figures |
| CRM | customer figures |
| Tagged bill | cost |
| Monitoring | availability and speed |

## What runs returns to the decided ground

**What runs returns as readings, and a missed measure raises a question whose answer joins the decided ground; each turn of work starts from what is decided and never asks twice or contradicts it** (`RULE.SUPPORT.PRODUCT.051` · MUST · skill:spn-product/shape). Decided ground leads to purpose, domains, constructs, contract, units, service and release; what runs returns as readings, and readings, missed measures and decisions return to the decided ground. A change enters at the highest level that owns it and flows down, so the ground grows with the business and a later change stays as easy as the first.

## Operations stay outside

Payments, books, CRM, campaigns, legal and the support desk are operated by tools made for them. They connect through a seam and return readings. SaaS Plane reads them to measure, and does not run them.

## Where it stops

It does not define a measure (`../analytics/measures.md`), nor say which measures a product reads (`goals.md`), nor how a business document is rendered from them (`documents.md`).
