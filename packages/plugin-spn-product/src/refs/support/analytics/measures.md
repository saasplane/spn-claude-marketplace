<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/02-constructs/02-support/06-analytics/05-measures.md",
        "seen": "f83c7181"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/02-support/06-analytics/05-measures/",
        "seen": "531f54cb"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/02-support/06-analytics/07-providers/",
        "seen": "9dce6e16"
      }
    ]
  }
}
-->

# Measures — one word for each standard figure

Read this before you write a goal, a lens file or a report. Teams use words like churn and lead time without agreeing what they count, so there is one word for each measure, and each organisation defines every one of its KPIs once, in one catalogue.

## Terms

| Term | Contract term | What it means |
| --- | --- | --- |
| Measure | a metric's `code` in a catalogue | one standard figure with one word |
| Target | a goal's number | what a measure should reach, set in `../product/goals.md` |
| Direction | `better` | UP, DOWN or NONE: which way a change is good news |
| Catalogue | `SPAnalyticsCatalogue` | the organisation's one list of KPIs, each defined once |
| Count digest | — | a short fingerprint of how a KPI was counted (its counting and unit), written on each run line |
| Break | — | the point where a KPI's counting changed, so the readings before it are not compared with those after |
| Lens | — | the viewpoint that names a measure, as its lens file does: Finance, Sales, Support and Business are lenses |

## The rules

**Every standard measure has one word, used by lenses, goals and reports alike** (`RULE.SUPPORT.ANALYTICS.020` · MUST · skill:spn-devex/build).

**A measure's catalogue entry states its unit, its direction and how it is counted** (`RULE.SUPPORT.ANALYTICS.021` · MUST · skill:spn-apps/implement). Two units are never added: every figure in a metric's column shares one unit, and rows held in different currencies are split by currency or converted to one reporting currency before they are counted.

**A measure whose source has not landed reads not measured yet and raises no card, as `RULE.DEVEX.FUNCTION.110` says** (`RULE.SUPPORT.ANALYTICS.022` · MUST · skill:spn-devex/report). No Analytics module (ANL) exists in 042, so a measure whose numbers wait for one reads not measured yet too; the module is planned, not built.

**A target lives in goals, as `RULE.SUPPORT.PRODUCT.021` says, and never in a measure's definition** (`RULE.SUPPORT.ANALYTICS.023` · MUST · skill:spn-devex/build).

**An organisation defines every KPI once, in one catalogue** (`RULE.SUPPORT.ANALYTICS.037` · MUST · skill:spn-devex/report). The catalogue is one record type, `WORKSPACE_KPI` of the workspace's own dataset, with a file for each KPI under its `records/workspace-kpi/` folder, and no version and no archive folder. Each entry holds the KPI's `name`, a `description` where the name does not say what it measures, its `unit`, its `direction` (`UP` or `DOWN`), its owning function `functionId`, the stage it becomes active `activeStage`, and its collector: the `source` it reads, its `interval` and its `audience`, and a `budget` where a release bound is held. A release budget is no target, so it sits in the catalogue and never in a goal (53 D9). How a figure is counted and the dimensions it splits by stand on the catalogue and its metrics, not on the KPI.

**A KPI's catalogue entry names its collector** (`RULE.SUPPORT.ANALYTICS.042` · MUST · skill:spn-devex/report): the `source` it reads, the `interval` it is read on and the `audience` its readings describe, and a measure with a performance or accessibility budget states the `budget` there. A reading carries its `audience` and its build origin in `build`: a real release, `LOCAL` or `LOCAL_DIRTY`. An entry whose collector is not built is still written, its `source` reading *None yet*, and the check flags it as unsourced rather than letting a number stand in.

**A reading is compared with its target and budget as they stand, and a change of counting is a break** (`RULE.SUPPORT.ANALYTICS.038` · MUST · skill:spn-devex/report). The catalogue grades no reading. A reading is compared with the goal's target and the KPI's `budget`, each as it stands now. Each run line records a count digest for every KPI it measured. Where a digest differs from the current catalogue's, that KPI alone has a break. No page draws the break yet: a trend runs on across it.

**A source code names its family, and REPO, NODE and TEAM are dimensions** (`RULE.SUPPORT.ANALYTICS.039` · MUST · skill:spn-devex/report). DevEx measures use `DVX.PROGRESS`, `DVX.SETUP`, `DVX.CODE`, `DVX.DOCS`, `DVX.TEST_RUNS`, `DVX.DELIVERY` and `DVX.WORK`, a product's KPI keeps its module's code, and a KPI the organisation defines for a function starts with the reserved `KPI.`. REPO, NODE and TEAM are dimensions in the DevEx group of the standard catalogue. `DVX.WORK` and `DVX.DELIVERY` are built from the usage lines of the workstream chapter, each one day, person and stage with the workstream's id and the deliverable the work served, kept in the shared dataset of the organization's workstreams; `report refresh` reads them. Their totals, time open, agent hours and cost, show on the Insights site only, cut by workstream, deliverable and stage, and no workstream page shows them. Team, function, product and goal are joined from the organization model when a reading is made and never stored on a line.

## What reaches the workspace, and the naming split

**A workspace KPI is `CATALOGUE.NAME` and names the source it reads, an app measure is a source and its metric, and the two never share a code** (`RULE.SUPPORT.PRODUCT.057` · MUST · skill:spn-product/shape). An app keeps its own measures in its own words. The workspace takes a product's total only when a goal names it, so a partner's figures are never copied across wholesale.

**Above an organization an answer holds aggregates only, never a record, and no cell is shown from fewer than 5 records** (`RULE.SUPPORT.ANALYTICS.030` · MUST · skill:spn-apps/review). The source applies the rule when it answers, and the browser never does. Per-organization and per-record views stay with the organization's own apps.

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
| value share | the delivery record, with each workstream's value file (planned) | Engineering |
| agent cost per value | the delivery record's agent telemetry, with each workstream's value file (planned) | Engineering |
| open vulnerabilities by severity · time to fix a critical · secrets found · trust gates failing | not decided yet | Security |
| availability · latency · error rate · time to restore · change failure rate | observability | DevOps |

Value share is the Build share of the minutes of landed work, and agent cost per value is the agent's priced cost on Build work for each landed Build minute; both wait on the value file, which is planned, and read "not measured yet" until then. QA, Design, Data and AI each add their own measures to the standard set, in the same table. Gross margin, average deal, sales cycle and net revenue retention have no source yet and read "not measured yet" until one is named. That observability is a source, read from Operate, and DevOps the lens that names its measures, is proposed: the developer confirms or changes it.

not decided yet: the exact definition of each measure, such as what churn counts and over which period.

## Read back

After a change ships, the Measure stage reads each measure from its source and raises a card when one misses its target, naming the measures a change moves and which way, in the lenses' words.
