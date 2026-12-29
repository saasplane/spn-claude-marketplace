---
name: document
description: Render a business document of a product - a pitch, a plan, a page for a customer - from its offer and its readings, dated and sourced. Use when a partner asks for a business plan, an investor narrative, a data-room index or any document about what the product sells and how it is doing, or when a source of an earlier document has changed and the document must be drawn again. It never invents a figure.
---
<!-- spn:plugin
{
  "type": "SKILL",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/02-constructs/01-devex/03-agent/02-skills.md",
        "seen": "d6afc946"
      },
      {
        "path": "spn-foundation/docs/02-constructs/02-support/01-product/13-documents.md",
        "seen": "d974a349"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/02-support/01-product/13-documents/",
        "seen": "0843c510"
      }
    ]
  }
}
-->

# document — draw the business from what is decided, never write it apart

**Read `refs/devex/workspace/workstream.md` (spn-devex) before acting.** Then read `refs/support/product/documents.md` (this plugin), and `offer.md` and `readings.md` beside it, the two sources a document is drawn from.

**A business document is a view of decisions already made.** It is rendered from the product's offer and its readings, carries its date, and names the source of each figure (`RULE.SUPPORT.PRODUCT.052` · MUST · skill:spn-product/shape). It is drawn again when a source changes and is never edited apart, so a document written by hand beside its sources is wrong the first time one moves.

## What you do

1. **Name the document and its reader.** A business plan, an investor narrative, a data-room index or a page for a customer. Ask who reads it and what they will decide from it.
2. **Read the sources, whole.** The offer (who pays, the plans, what each includes and costs), the purpose and goals pages of the product, and the readings with the source and date each carries. A source that is missing is a question to the partner, never a gap to fill.
3. **Draw the document from them.** Each figure carries one of four marks: *dated source*, *you said*, *estimate from these inputs* or *not measured yet* (`RULE.DEVEX.AGENT.199` · MUST · skill:spn-devex/ideate). The document carries its own date, and a reader can tell what is decided from what was read.
4. **Leave out what the pages do not hold, and ask.** Where a fact is not in the offer, the goals or the readings, the document says it is not measured yet or leaves it out, and you ask the partner for it.
5. **Hand it to `review`.** The review sweep refuses a figure that carries no mark of its source.

## Never

- **Never state revenue, traction, a customer name, a market size without a dated source, a forecast, runway, a valuation, a competitor's figures or a legal or securities claim that the pages and readings do not hold** (`RULE.SUPPORT.PRODUCT.053` · MUST · skill:spn-product/review).
- **Never edit a rendered document apart from its sources.** Change the source and draw the document again.
- **Never run the business.** SaaS Plane decides and records it and never takes a payment, keeps the books or runs a campaign (`RULE.SUPPORT.PRODUCT.048` · MUST · skill:spn-product/shape); those tools return readings through a seam.
- **Never decide for the partner.** A price, a plan or a claim the partner has not chosen is proposed with its reason and sourced, and written as not decided yet until answered.
- **Never name a past organization or product**; describe its shape.

## Where it is written

A business document is a page of the workspace repository, written through spn-devex's docs tooling; this plugin has no commands of its own. Keep to the page rules the `shape` skill follows: plain words, each thing said once at the highest owner, and no private link on a public page.
