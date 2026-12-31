<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/02-constructs/02-support/01-product/08-goals.md",
        "seen": "b2a0dd52"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/02-support/01-product/08-goals/",
        "seen": "ba167c85"
      }
    ]
  }
}
-->

# Goals — a scorecard

Write or check a product's Goals page. A purpose says where a product is going. Goals read the way a leader presents a quarter: one north star, a few goals in order, and the KPIs that say whether each goal is working, so a miss is a fact and never an argument. A goal is data: a record in the workspace's goals dataset, shown on the product's Goals page by a part the docs build generates.

## Terms

| Term | Contract term | What it means |
| --- | --- | --- |
| KPI | — | a standing measure owned by one product or function, defined once in the catalogue |
| Goal | `SPOrgGoal` | what a product or a function aims for in a period, judged by its KPIs, each with a target, and by a wrong-if reading; a KPI sits in at most one goal a period; its title is a noun and its `aim` is one sentence |
| Level | `SPOrgGoal.level` | `ORGANIZATION` or `INTERNAL`: whether the goal reaches the organization's dashboard or stays with the node that holds it |
| Health goal | — | an INTERNAL goal that keeps a measure inside a bound, such as a failure rate under a ceiling; the bound is its target |
| North star | — | the one measure the product exists to move |
| Wrong-if | — | the reading that says a goal is wrong, such as a lead KPI flat for two releases after the work ships; people read it at the sync, no machine grades it and no card is raised on it |
| Measure | — | the number that says whether a goal is met; its word and definition are in `../analytics/measures.md` |
| Target | — | the value a measure should reach, and by when; written once, on the goal's record, and nowhere else; held only where a number is promised, and always on cost and margin |
| Tile | — | a dashboard stat on a KPI that a goal judges; the docs build copies that KPI's target from the goal into the stat's `target` |

## A goal and its KPIs

**A goal is what a product aims for in a period, judged by its KPIs with their direction, a target where a number is held, and a wrong-if reading** (`RULE.SUPPORT.PRODUCT.020` · MUST · skill:spn-product/brief).

**A goal refers to a measure by the word and definition Analytics gives it, and does not define one itself, and a target lives in goals, never inside a measure's definition** (`RULE.SUPPORT.PRODUCT.021` · MUST · skill:spn-product/brief). A release budget, which is no target, sits with the measure in the catalogue (decision 53-goals-and-measures-d9). The business part of Ideate, how the product earns and the measures that say it works, ends here as goals.

**A goal is written in the words a leader would use to describe where the product stands** (`RULE.SUPPORT.PRODUCT.022` · GUIDE).

## The blueprint, from day one

**The full scorecard exists from day one as a blueprint** (`RULE.SUPPORT.PRODUCT.045` · MUST · skill:spn-product/shape). It is the seven areas below across five levels: organization, function, team, product and repository. It shows how SaaS Plane helps run organizations and products whatever stage they are in. You propose it from SaaS Plane's own set, tune it with the industry brief, and the organization confirms it in Organization.

**Every KPI of the blueprint carries a definition, a direction, an owner, the stage it becomes active and its source** (`RULE.SUPPORT.PRODUCT.046` · MUST · skill:spn-product/shape). The stage is alpha, beta or open. The source is the work ledger, Analytics, Payments, a CRM, a tagged bill or monitoring. The owner is a function, named on the KPI's record by `functionId`.

**The stage decides what is measured and in front, not what exists** (`RULE.SUPPORT.PRODUCT.047` · MUST · skill:spn-product/shape). A KPI that is not active yet shows what it will be, such as "starts at beta, from Analytics", and is never an empty cell.

## Goals by shipped form

**A product's goals start from the set for its shipped form, picked from its scorecard, adapted to its purpose and never copied across forms** (`RULE.SUPPORT.PRODUCT.061` · MUST · skill:spn-product/shape). The scorecard holds every KPI a product may read, and the form a product ships in (see Ships) picks its starting set:

| Form | The starting set |
| --- | --- |
| `BOOK` | every engineering area has a standard; the standard is enforced and its findings and stale pages fall; trust is designed in; the docs read well; day one is fast |
| `PLUGINS` | the agent works cheaply and right: its cost, its rework, its share of value, its refusals and what it left unrecorded |
| `LIBRARIES` | standards are supported; every capability is proved; trust frameworks are carried; secure by default; speed of proofs, builds, the loop and the runtime; guided upgrades; adoption |
| `MODULES` | standards; trust frameworks met; proved packages; speed and safety of releases; API speed; its consumers stay green |
| `HOSTED_DEMO` | fresh and working; shows the platform; people try it, finish the story and it leads somewhere; runs like a real product |
| `SAAS` | the scorecard's seven areas, decided with the product |

**Goals follow the organization's stage** (`RULE.SUPPORT.PRODUCT.062` · MUST · skill:spn-product/shape). In alpha a goal reads from internal sources; a goal whose readings need partners, visitors or the cloud shows the stage it starts in, as a KPI not active yet does. **A trust goal says *supported* and never *certified* before an audit** (`RULE.DEVEX.FUNCTION.140` · MUST · skill:spn-devex/report): a framework reads supported when its control-map rows are met with a case, and certified waits for an audit in a running estate.

## The scorecard and the goals

Start from seven areas, in the order a leader reads them: the north star, growth (reach, activation, retention, trial to paid), revenue (recurring revenue, net revenue retention, expansion, churn), efficiency (cost to serve, gross margin, value share, agent cost per value), customers (tickets per customer, time to resolve, satisfaction), delivery (lead time, releases, change failure rate, time to restore) and reliability (availability, latency, error rate). Define only what the standard measures do not cover: the measures the product adds, the events behind them, the commercial lines they divide by and the cost tags.

**A product's goals are records in the workspace's goals dataset, and its Goals page shows them in a part the docs build generates from those records, never retyped** (`RULE.SUPPORT.PRODUCT.033` · MUST · skill:spn-product/shape). The workspace repository's `data/datasets/<org>-org` dataset holds them under the record type `WORKSPACE_GOAL`, in the shape `SPDSTWorkspaceGoal`, read through Support's dataset providers and written once. The page's kind declares the generated part, so the page's Markdown holds only the written parts, and no `:::items` or `::dataset` block is written by hand on a generated part.

A goal's record holds `node` (the product or function it sits at), `functionId` (the function that answers for it, by its code), `period` (such as `2027-Q1`), `title`, `aim` and `why`, `kpis` (each with a target where a number is held), `wrongIf`, and `level` and `status` (DRAFT, ACTIVE, MET, MISSED or DROPPED).

**A goal's title is a noun of one to three words, its `aim` is one sentence, and its `level` is `ORGANIZATION` or `INTERNAL`** (`RULE.SUPPORT.PRODUCT.054` · MUST · skill:spn-product/shape). A Goals page and a dashboard show the title with the aim beneath it. An INTERNAL goal never reaches the organization's dashboard.

**A KPI's code is `<PRODUCT>.<WORD>`, and its name, description, direction and unit are required** (`RULE.SUPPORT.PRODUCT.055` · MUST · skill:spn-product/shape). The word is one word; a second joins with `_` only against a clash, and at most 12 letters stand after the dot. Goals and KPIs are records in datasets and are never written into the book: a page names a code, and the build reads the record.

**A workspace KPI is `CATALOGUE.NAME` and names the collector it reads in `source`; an app measure is a source and its metric; no KPI code equals a source code; and only goal-named product totals reach the workspace** (`RULE.SUPPORT.PRODUCT.057` · MUST · skill:spn-product/shape). The catalogue is the group the KPI belongs to, such as `KPI`, and `source` names the collector it reads, such as `BOOK` or `CONFORMANCE` (decision 53-goals-and-measures-d1), so a KPI's question and its source's measurement can each be renamed alone. An app's own measure is a source and its metric and stays in the app: the workspace takes a product's total only when a goal names it, so a partner's figures are never copied across wholesale.

**A health measure is an INTERNAL goal that keeps, with a bound as its target, and a node holds one to three of them** (`RULE.SUPPORT.PRODUCT.056` · MUST · skill:spn-product/shape). A KPI sits in at most one goal in a period, so a health measure and a growth goal never share a KPI. A catalogue KPI that no active goal uses is a soft finding of the check, never a failure.

**A goal is not graded, and a page holds no number in its prose** (`RULE.SUPPORT.PRODUCT.034` · MUST · skill:spn-product/shape). A page names a source and a query, and the build fills the number. A goal's KPIs are written as the KPI's code in the organisation's catalogue, found in the product's own group first and then in the organisation's own groups, never in another product's group; a KPI the catalogue does not hold, or two goals of one period judged by the same KPI, fails the build. A dashboard tile on that KPI takes the goal's target into the stat's `target`.

**The organisation's Goals page is an index of its products and holds no goal of its own** (`RULE.SUPPORT.PRODUCT.035` · MUST · skill:spn-product/shape). For each product it links the product's Goals page and its Leadership dashboard.

The page's Markdown holds one north star, what the product refuses, and where the goals read; the generated part shows each goal's title and aim, its KPIs beside their targets, its why and its wrong-if.

## Read back

After a change ships, the Measure stage reads each KPI back and raises a card on a miss: a reading past a target. A wrong-if raises no card; people read it at the sync. A KPI with no source yet reads "not measured yet". The dashboards hold the readings, and a Goals page links to the product's Leadership dashboard in place of stating a reading.

## Where it stops

It does not define a measure or collect one (`../analytics/`) nor read it back (the Measure stage).
