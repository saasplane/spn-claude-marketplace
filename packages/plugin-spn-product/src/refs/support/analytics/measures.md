<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/02-constructs/02-support/06-analytics/05-measures.md",
        "seen": "7b60db43"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/02-support/06-analytics/05-measures/",
        "seen": "00590af2"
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

**A measure whose source has not landed reads not measured yet and raises no card, as `RULE.DEVEX.FUNCTION.110` says** (`RULE.SUPPORT.ANALYTICS.022` · MUST · skill:spn-devex/report). The Analytics module (ANL) is planned and not built yet, so a measure whose numbers wait for it reads not measured yet too.

**A target lives in goals, as `RULE.SUPPORT.PRODUCT.021` says, and never in a measure's definition** (`RULE.SUPPORT.ANALYTICS.023` · MUST · skill:spn-devex/build).

**An organisation defines every KPI once, in one catalogue** (`RULE.SUPPORT.ANALYTICS.037` · MUST · skill:spn-devex/report). The catalogue is one record type, `WORKSPACE_KPI` of the workspace's own dataset, with a file for each KPI under its `records/workspace-kpi/` folder, and no version and no archive folder. Each entry holds the KPI's `name`, a `description` where the name does not say what it measures, its `unit`, its `direction` (`UP` or `DOWN`), its owning function `functionId`, the stage it becomes active `activeStage`, and its collector: the `source` it reads, its `interval` and its `audience`, and a `budget` where a release bound is held. A release budget is no target, so it sits in the catalogue and never in a goal (53 D9). How a figure is counted and the dimensions it splits by stand on the catalogue and its metrics, not on the KPI.

**A KPI's catalogue entry names its collector** (`RULE.SUPPORT.ANALYTICS.042` · MUST · skill:spn-devex/report): the `source` it reads, the `interval` it is read on and the `audience` its readings describe, and a measure with a performance or accessibility budget states the `budget` there. A reading carries its `audience` and its build origin in `build`: a real release, `LOCAL` or `LOCAL_DIRTY`. An entry whose collector is not built is still written, its `source` reading *None yet*, and the check flags it as unsourced rather than letting a number stand in.

**A reading is compared with its target and budget as they stand, and a change of counting is a break** (`RULE.SUPPORT.ANALYTICS.038` · MUST · skill:spn-devex/report). The catalogue grades no reading. A reading is compared with the goal's target and the KPI's `budget`, each as it stands now. Each run line records a count digest for every KPI it measured. Where a digest differs from the current catalogue's, that KPI alone has a break. No page draws the break yet: a trend runs on across it.

**A source code names its family, and REPO, NODE and TEAM are dimensions** (`RULE.SUPPORT.ANALYTICS.039` · MUST · skill:spn-devex/report). DevEx measures use `DVX.PROGRESS`, `DVX.SETUP`, `DVX.CODE`, `DVX.DOCS`, `DVX.TEST_RUNS`, `DVX.DELIVERY` and `DVX.WORK`, a product's KPI keeps its module's code, and a KPI the organisation defines for a function starts with the reserved `KPI.`. REPO, NODE and TEAM are dimensions in the DevEx group of the standard catalogue. `DVX.WORK` and `DVX.DELIVERY` are built from the usage lines of the workstream chapter, each one day, person and stage with the workstream's id and the deliverable the work served, kept in the shared dataset of the organization's workstreams; `report refresh` reads them. Their totals, time open, agent hours and cost, show on the Insights site only, cut by workstream, deliverable and stage, and no workstream page shows them. Team, function, product and goal are joined from the organization model when a reading is made and never stored on a line.

## What reaches the workspace, and the naming split

**A workspace KPI is `CATALOGUE.NAME` and names the source it reads, an app measure is a source and its metric, and the two never share a code** (`RULE.SUPPORT.PRODUCT.057` · MUST · skill:spn-product/shape). An app keeps its own measures in its own words. The workspace takes a product's total only when a goal names it, so a partner's figures are never copied across wholesale.

**Above an organization an answer holds aggregates only, never a record, and no cell is shown from fewer than 5 records** (`RULE.SUPPORT.ANALYTICS.030` · MUST · skill:spn-apps/review). The source applies the rule when it answers, and the browser never does. Per-organization and per-record views stay with the organization's own apps.

## The standard set

The definition is the one a product starts from. Each organisation confirms it in its catalogue, where a product fills in its own **first result**, such as a first job posted, and its **main action**, such as reviewing an application. Ask the developer for both before a goal names activation, use, retention or growth, and never guess them.

| Measure | What it counts | Better | Source | Lens |
| --- | --- | --- | --- | --- |
| reach | the people who opened the product at least once in a month | up | analytics: product events | Product |
| activation | the share of a month's new customers who got their first result within 7 days of signing up | up | analytics: product events | Product |
| use | the people who did the product's main action at least once in a month | up | analytics: product events | Product |
| retention | the share of customers who did the main action in a month and did it again in the next | up | analytics: product events | Product |
| growth | the change in customers doing the main action, against the month before | up | analytics: product events | Product |
| feature use | the share of the customers offered a feature who used it within 30 days of its release | up | analytics: product events | Product |
| revenue | everything invoiced for a month, taxes and refunds left out | up | billing | Finance |
| recurring revenue | the part of a month's revenue that repeats under a subscription | up | billing | Finance |
| cost to serve | the running cost of the platform for a month, divided by its active customers | down | the estate | Finance |
| gross margin | the share of a month's revenue left after the cost of running the platform and supporting it | up | not decided yet | Finance |
| trial to paid | the share of the trials that ended in a month and became paying customers | up | billing | Sales |
| average deal | the first-year value of the deals won in a quarter, divided by their number | up | not decided yet | Sales |
| sales cycle | the median days from a first conversation to a signed deal | down | not decided yet | Sales |
| churn | the share of the paying customers at the start of a month who had left by its end | down | billing | Business |
| expansion | the recurring revenue added in a month by customers who already paid | up | billing | Business |
| net revenue retention | what the customers of 12 months ago pay now, as a share of what they paid then | up | not decided yet | Business |
| tickets per customer | the tickets opened in a month, divided by active customers | down | a support provider through a connector | Support |
| time to resolve | the median time from a ticket opened to a ticket closed | down | a support provider through a connector | Support |
| satisfaction | the share of answered surveys that rate the help good | up | a support provider through a connector | Support |
| lead time | the median time from a change's first commit to its release | down | the delivery record | Engineering |
| releases | the releases that reached production in a month | up | the delivery record | Engineering |
| failures | the releases in a month that were rolled back or fixed by a hotfix | down | the delivery record | Engineering |
| value share | the Build share of the minutes of landed work | up | the delivery record, with each workstream's value file (🔮 planned) | Engineering |
| agent cost per value | the agent's priced cost on Build work, for each landed Build minute | down | the delivery record's agent telemetry, with each workstream's value file (🔮 planned) | Engineering |
| availability | the share of a month in which the service answered | up | observability | DevOps |
| latency | the time within which 95 of 100 requests are answered | down | observability | DevOps |
| error rate | the share of requests that failed because of the service | down | observability | DevOps |
| time to restore | the median time from a failure noticed to the service answering again | down | observability | DevOps |
| change failure rate | the share of a month's releases followed by an incident they caused | down | observability | DevOps |
| open vulnerabilities by severity | the known vulnerabilities not fixed yet, split by severity | down | not decided yet | Security |
| time to fix a critical | the median time from a critical vulnerability found to its fix released | down | not decided yet | Security |
| secrets found | the secrets found in code or history in a month | down | not decided yet | Security |
| trust gates failing | the trust gates that fail now | down | not decided yet | Security |

Value share and agent cost per value wait on the value file, which is planned. A measure whose source is not decided yet reads "not measured yet" until one is named. QA, Design, Data and AI each add their own measures to the standard set, in a table with the same columns. That observability is a source, read from Operate, and DevOps the lens that names its measures, is proposed: the developer confirms or changes it.

## Two readers

Analytics serves the team that builds the product, which reads its KPIs on the workspace's Insights site, and the people who use the product, who read its figures inside it. One definition serves both, so say which reader a figure is for before you place it.

## Whether a change worked

Each question is a standard measure asked in a certain way, never a new kind of number.

- **Did the goal move?** Compare the goal's KPI in the period before the release with the period after it. Write the starting reading down before the release: a number with no reading before it cannot show a change. The history behind it comes with the Analytics module (ANL), which is planned.
- **Is the new feature used?** Read `feature use`, 30 days after its release (planned, with product events).
- **Which version works better?** Split the same measure by the version each customer was shown, over the same days (planned; who is shown which version is not decided yet).
- **Where do people stop?** Read a journey of the product as a FUNNEL, its steps the journey's own in its order. Over one record type's stages it works on a live source today; across record types it is planned.

## Read back

After a change ships, the Measure stage reads each measure from its source and raises a card when one misses its target, naming the measures a change moves and which way, in the lenses' words.
