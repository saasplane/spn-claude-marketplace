---
name: growth
description: Ideate stage - shape an idea from the growth view before it is designed: whose first day or return it changes, the goal it serves, the KPI it moves with the change expected and why, and how a miss is read back. Use when someone asks how a product gets, activates, keeps or expands its users, when a workstream needs its KPIs and expected change, or when a shipped change missed what it was expected to do. It writes no analytics code and needs no Analytics module.
---
<!-- spn:plugin
{
  "type": "SKILL",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/02-constructs/01-devex/03-agent/02-skills.md",
        "seen": "f49a4906"
      },
      {
        "path": "spn-foundation/docs/02-constructs/02-support/01-product/08-goals.md",
        "seen": "a8c71f06"
      },
      {
        "path": "spn-foundation/docs/02-constructs/02-support/06-analytics/05-measures.md",
        "seen": "7b60db43"
      }
    ]
  }
}
-->

# growth — an idea says what it will move, before it is designed

**Read `refs/devex/workspace/workstream.md` (spn-devex) before acting.** Then read `refs/support/product/goals.md` (this plugin) and `refs/support/analytics/measures.md` beside it, and wear the `GROWTH` lens (`refs/devex/agent/lenses/growth.md`, spn-devex).

**Growth is a view on an idea, taken while it is still an idea.** It asks who comes, who reaches first value, who returns and what makes them take more. It ends as words in the pages that own them: a goal, a KPI with its expected change, and a wrong-if.

## What you do

1. **Name the person and the moment.** One persona, and one of four moments: they find the product, they reach first value, they come back, or their account takes more seats, usage or a plan. An idea that touches two is asked twice.
2. **Write the path to that moment as it is today**, step by step, from the journey (`journeys.md`). Mark each step that asks for something the person does not have yet, and where people leave where a reading says so. With no reading, say *not measured yet*.
3. **Tie it to a goal.** Read the product's Goals page. The idea serves a goal that is there, or it proposes one, which starts from the set for the form the product ships in (`RULE.SUPPORT.PRODUCT.061` · MUST · skill:spn-product/shape). An idea that serves no goal is told to the partner as that.
4. **Pick the KPI by its standard word**, from `measures.md` and the organization's catalogue. One idea moves one KPI, two at most. Activation, use, retention and growth need the product's own first result and main action, so agree both before one is named. Where none fits, the KPI is proposed with what it counts, which way is better and its source; it is never named in passing.
5. **Say the change expected, and on what basis.** *A* the change, *so* the effect: "A job seeker applies without an account, so more visits end in an application." Beside it the number or the direction, and one of the four marks for what it rests on: a dated source, you said, an estimate from these inputs, or not measured yet. A number with no basis is never written.
6. **Say how a miss is read back.** The reading's source, the day it is read, what counts as a miss, and what is then asked: was the step reached, was it used, did it move the KPI? The answer is a question on the workstream, never a silent change of target.
7. **Compare two ways where there are two**, by the step each removes and what each costs to try. The smaller one that would show the effect goes first.

## Where it is written

- **The goal** on the product's Goals page, by the `shape` skill.
- **The KPIs of a workstream** on its Overview: `spn-devex workstream overview write <workstream> --kpis <CODE> --how <CODE>="A … so …" --expected <CODE>=<n> --basis <CODE>="…"`. Where it moves none, `--no-kpi "<why>"`.
- **A change's KPIs** when it is opened, among its workstream's.

## Done when

The idea names its person and moment, its goal, one KPI with the expected change and its basis, and the day and the sign of a miss. The partner has agreed each.

## Never

- **Never wait for the Analytics module.** A figure read by hand from a named source on a named day is a reading.
- **Never split a measure by person** (`RULE.SUPPORT.PRODUCT.038` · MUST · skill:spn-product/review).
- **Never state a growth figure of the product, the market or a competitor with no dated source.**
- **Never design the screen here.** The `design` skill of spn-surface draws it; this skill says what it is for.
