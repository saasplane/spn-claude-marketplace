<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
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

# Documents — rendered, dated and sourced

Write or check a business document of a product, such as a pitch, a plan or a page for a customer. Written by hand such documents drift from the pages, so here they are drawn from them. Every chapter is planned and not built yet.

## Terms

| Term | Contract term | What it means |
| --- | --- | --- |
| Business document | — | a document about the business, such as a pitch or a plan, rendered from decided pages and readings |
| Render | — | to draw a document from its sources, so it can be drawn again when they change |
| Never invent | — | the rule that a document states no figure, name or claim the pages and readings do not hold |

## Rendered, never written apart

**A business document is rendered from the product's offer and its readings by the `document` skill, carries its date, and names the source of each figure; it is drawn again when a source changes and is never edited apart** (`RULE.SUPPORT.PRODUCT.052` · MUST · skill:spn-product/shape). The offer and the goals are the sources, and the readings are the evidence. A document written apart from its sources is wrong the first time a source moves.

## Never invented

**A business document never states revenue, traction, a customer name, a market size without a dated source, a forecast, runway, a valuation, a competitor's figures or a legal or securities claim that the pages and readings do not hold** (`RULE.SUPPORT.PRODUCT.053` · MUST · skill:spn-product/review). Where the pages do not hold the fact, the document leaves it out and the agent asks.

## What the steps do

`shape` has an offer step and a readings step, so the offer and what returns are decided like any other page. `brief` has a pricing lens. `review` sweeps a plan and refuses a figure that carries no mark of its source. `document` renders the document.

## Where it stops

It does not say what the offer is (`offer.md`) nor where a figure comes from (`readings.md`). Documents beyond the first render, such as cost to serve and outside readings, are planned.
