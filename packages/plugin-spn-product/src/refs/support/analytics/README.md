<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/02-constructs/02-support/06-analytics/README.md",
        "seen": "f70155d3"
      }
    ]
  }
}
-->

# Analytics — the seam a product's numbers pass through

Read this before you write a goal, name a measure or ask what may be counted. Analytics is how a product counts what happens in it: which numbers matter, what each one means, and how every module reports them. This plugin carries Analytics' few refs for Product's sake, until the analytics workstream decides where they live: the shape of a figure, the record event, consent, and the standard measures.

**Analytics serves two moments.** The first is the people using the product, every day, through the numbers inside it: a hiring manager sees applications by stage. The second is the team, after each change ships, at Measure: the organization's KPIs are defined once in its catalogue, and each product's Goals page names the ones it moves.

**Read the Support area in lifecycle order, as a reading order and not a wall between domains.** Ideate reads Product. Design, within Ideate and Build, reads Surface. Build and Test read Apps. Deliver, Operate and Bootstrap read Infra. Measure reads Analytics. The stages are DevEx's Lifecycle, and Support supplies what each stage builds with.

**This domain states the seam, and the Analytics module (ANL) is planned and not built yet.** The contract's types are decided and a module's live figures need nothing more. History, saved dashboards, exports and the warehouse wait for the Analytics module (ANL), which comes in its own workstream after billing and is not built; this domain is the part every module uses today.

| Ref | Holds |
| --- | --- |
| [`shape.md`](shape.md) | a catalogue, a query, an answer in columns, and the chart, stat and blocks that draw it |
| [`events.md`](events.md) | what a module reports when one of its records changes |
| [`consent.md`](consent.md) | what may be counted about a person, and what is not decided |
| [`measures.md`](measures.md) | the standard measures, one word each with what it counts, which a goal names; the two readers, the team and the product's users; and how a team reads whether a change worked |

**Not carried here:** the sources' two hooks, what a module ships, and the warehouse provider. They concern a module being built, and the apps plugin holds them, in its `refs/support/analytics/README.md`. Analytics does not run a product analytics tool and does not watch servers: observability belongs to Infra, and billing's usage to billing's module.

A module being built wires Analytics through the `implement` skill of `spn-apps`. Read `shape.md` first, then the apps plugin's `refs/support/analytics/README.md`. A goal's measure is `measures.md`; `../product/goals.md` sets the target.
