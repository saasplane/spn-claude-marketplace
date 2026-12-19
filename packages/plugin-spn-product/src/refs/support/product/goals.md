<!-- spn:restates
{
  "docs": [
    {
      "path": "spn-foundation/docs/02-constructs/02-support/01-product/08-goals.md",
      "seen": "8f01378c"
    },
    {
      "path": "spn-foundation/docs/04-capabilities/02-support/01-product/08-goals/",
      "seen": "01f93769"
    }
  ]
}
-->

# Goals — a scorecard of bets

Write or check a product's Goals page. A purpose says where a product is going. Goals read the way a leader presents a quarter: one north star, three to five bets in order, and the measures that say whether each bet works, so a miss is a fact and never an argument.

## Terms

| Term | Contract term | What it means |
| --- | --- | --- |
| Goal | — | a bet the product makes: one belief with the measures that read it |
| North star | — | the one measure the product exists to move |
| Wrong-if | — | the reading that says a bet is wrong, such as a lead KPI flat for two releases |
| Measure | — | the number that says whether a goal is met; its word and definition are in `../analytics/measures.md` |
| Target | — | the value a measure should reach, and by when; held only where a number is promised, and always on cost and margin |

## A goal and its measure

**A goal is a bet that names the measures that read it, which way each is better, and the reading that proves it wrong; it holds a target where a number is held** (`RULE.SUPPORT.PRODUCT.020` · MUST · skill:spn-product/brief).

**A goal refers to a measure by the word and definition Analytics gives it, and does not define one itself, and a target lives in goals, never inside a measure's definition** (`RULE.SUPPORT.PRODUCT.021` · MUST · skill:spn-product/brief). The business part of Ideate, how the product earns and the measures that say it works, ends here as goals.

**A goal is written in the words a leader would use to describe where the product stands** (`RULE.SUPPORT.PRODUCT.022` · GUIDE · skill:spn-product/brief).

## The scorecard and the bet

Start from seven areas, in the order a leader reads them: the north star, growth (reach, activation, retention, trial to paid), revenue (recurring revenue, net revenue retention, expansion, churn), efficiency (cost to serve, gross margin, value share, agent cost per value), customers (tickets per customer, time to resolve, satisfaction), delivery (lead time, releases, change failure rate, time to restore) and reliability (availability, latency, error rate). Define only what the standard measures do not cover: the measures the product adds, the events behind them, the commercial lines they divide by and the cost tags.

**A product's bets live only in its Goals page, as one `:::records` block** (`RULE.SUPPORT.PRODUCT.033` · MUST · skill:spn-product/shape). Owner is a seat, or a team code once the workspace declares teams.

**A bet is not graded, and a page holds no number in its prose** (`RULE.SUPPORT.PRODUCT.034` · MUST · skill:spn-product/shape). A page names a source and a query, and the build fills the number. A bet's Lead KPI is written as the KPI's name in the organisation's catalogue, found in the product's own group first and then in the organisation's own groups, never in another product's group. A dashboard tile on that KPI takes the bet's target into the stat's `target`.

**The organisation's Goals page is an index of its products and holds no bet of its own** (`RULE.SUPPORT.PRODUCT.035` · MUST · skill:spn-product/shape). For each product it links the product's Goals page and its Leadership dashboard.

The page holds one north star, three to five bets in order, and a line for what the product is not betting on. Each bet carries its belief, why, journey and persona, lead KPI with drivers, counter KPI, the plan it moves or *free on purpose*, an owner, who may say it in public, the claims it backs, its wrong-if and, only where a number is promised, a target.

## Read back

After a change ships, the Measure stage reads each measure back and raises a card on a miss: a reading past a target. A wrong-if raises no card; people read it at the sync. A measure with no source yet reads "not measured yet". The dashboards hold the readings, and a Goals page links to the product's Leadership dashboard in place of stating a reading.

not decided yet: the contract shape of a bet; `SPProduct` holds no goals today.

## Where it stops

It does not define a measure or collect one (`../analytics/`) nor read it back (the Measure stage).
