<!-- spn:restates
{
  "docs": [
    {
      "path": "spn-foundation/docs/02-constructs/02-support/05-analytics/05-measures.md",
      "seen": "6a018c9f"
    },
    {
      "path": "spn-foundation/docs/04-capabilities/02-support/05-analytics/05-measures/",
      "seen": "8c8de884"
    }
  ]
}
-->

# Measures — one word for each standard figure

Read this before you write a goal, a lens file or a report. Teams use words like churn and lead time without agreeing what they count, so there is one word for each measure.

## Terms

| Term | Contract term | What it means |
| --- | --- | --- |
| Measure | a metric's `code` in a catalogue | one standard figure with one word |
| Target | a goal's number | what a measure should reach, set in `../product/goals.md` |
| Direction | `better` | UP, DOWN or NONE: which way a change is good news |
| Lens | — | the viewpoint that names a measure, as its lens file does: Finance, Sales, Support and Business are lenses |

## The rules

**Every standard measure has one word, used by lenses, goals and reports alike** (`RULE.SUPPORT.ANALYTICS.020` · MUST).

**A measure's catalogue entry states its unit, its direction and how it is counted** (`RULE.SUPPORT.ANALYTICS.021` · MUST). Two units are never added.

**A measure whose source has not landed reads not measured yet and raises no card, as `RULE.DEVEX.FUNCTION.110` says** (`RULE.SUPPORT.ANALYTICS.022` · MUST).

**A target lives in goals, as `RULE.SUPPORT.PRODUCT.021` says, and never in a measure's definition** (`RULE.SUPPORT.ANALYTICS.023` · MUST).

## The standard set

| Measure | Source | Lens |
| --- | --- | --- |
| revenue · recurring revenue | billing | Finance |
| cost to serve | the estate | Finance |
| gross margin | not decided yet | Finance |
| trial to paid | billing | Sales |
| average deal · sales cycle | not decided yet | Sales |
| tickets per customer · time to resolve · satisfaction | a support provider through a connector | Support |
| churn · expansion | billing | Business |
| net revenue retention | not decided yet | Business |
| activation · use · retention · reach · growth | analytics: product events | Product |
| lead time · releases · failures | the delivery record | Engineering |
| availability · latency · error rate · time to restore · change failure rate | observability | DevOps |

Gross margin, average deal, sales cycle and net revenue retention have no source yet and read "not measured yet" until one is named. That observability is a source, read from Operate, and DevOps the lens that names its measures, is proposed: the developer confirms or changes it.

not decided yet: the exact definition of each measure, such as what churn counts and over which period.

## Read back

After a change ships, the Measure stage reads each measure from its source and raises a card when one misses its target, naming the measures a change moves and which way, in the lenses' words.
