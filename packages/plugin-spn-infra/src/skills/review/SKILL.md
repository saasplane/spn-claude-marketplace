---
name: review
description: Read an estate plan or a declaration diff back before anything applies - what a plan must name, what it must never contain, and how a declaration change is presented as one line per choice. Use before any --apply or --approve, when a plan output needs a verdict, or when checking that a declaration change renders exactly what was intended and nothing more.
---
<!-- spn:plugin
{
  "type": "SKILL",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/02-constructs/01-devex/03-agent/02-skills.md",
        "seen": "24100fd8"
      },
      {
        "path": "spn-foundation/docs/02-constructs/01-devex/01-lifecycle/03-build.md",
        "seen": "79fee9f9"
      }
    ]
  }
}
-->

# review — the plan is the review

**Read `refs/devex/workspace/workstream.md` (spn-devex) before acting.** It holds the loop this skill runs inside: how a prompt is read, where a new ask goes, what a prompt does to a running arc, and how a reply closes.

**Review plans from the checkout — unpublished changes must plan; merge publishes; an apply fetches the published version and applies that, never a checkout.** Treat the plan, therefore, as the one artifact a human judges. A plan comes from `spnutils infra <layer> up --plan` (add `--cloud` for the cloud form, `--json` for a machine-readable one); a teardown's plan comes from `down --plan`. Hold it to both lists below and give a named verdict.

## Mode: a declaration diff

Present a manifest change as **one line per choice** — what was chosen, at which scope, and what will derive from it:

```text
+ environment in-stg (region in, NP, size XS, CLUSTER, deploys from branch develop)
    → derives network spn-dmo-in-stg, namespaces in-stg-*, records in-stg-*.internal.spndemo.app
+ app grant splt: API (PRD, 9101) + PROCESSOR (PRD)
+ shared app DSETS from @saasplane/service-datasets-ts 30.1.0: api PUBLIC, api-private PRIVATE
    → derives np-datasets.spndemo.app and prod-datasets.spndemo.app, with .internal. twins; needs resources.shared.database schema datasets
    → monthly cost, as the plan prices it: pods on the existing nodes ≈ 0–30 USD a workload; the shared database ≈ 5–10 USD under np, ≈ 125 USD under prod (one zone)
+ organization database (schemas datasets)
    → derives spn-rds-main; the first organization app stands the organization cluster and spn-obs, ≈ 210 USD a month
```

**A line that adds compute or a database names its monthly cost**, read from the plan's pricing at on-demand rates and checked in the provider's calculator before any apply; the figures above are the shape of the line, not prices to quote.

Name the **level** on every line (`organization`, `shared`, `environment`), because the level decides where a row runs, what it costs and how it is promoted.

Never present a raw JSON dump as the review, and never bury a choice inside a reformat. Check each line against the typed/never-typed split in the `implement` skill — a derived name, a discovered identifier, a secret, an ARN, an account id or a provider string outside a cloud entry is a finding, not a detail. The declaration change rides a pull request (`refs/support/infra/README.md`, plan-is-the-review).

## Mode: a plan — what it MUST name

- **Every resource in grammar form** — `{org}[-{spc}][-{workload}|-{env}]-{noun}` (`refs/support/infra/shape/naming.md`, in this plugin): `{org}-` at the organization, `{org}-{spc}-{np|prod}-` at a shared level, `{org}-{spc}-{env}-` in an environment. A name that cannot be composed is a defect, not a style issue.
- **The full 12-tag set on every creation** — deny-on-missing holds; a resource planned without the set will be refused at apply, so flag it now.
- **Where each layer's declaration resolved from** — `spnutils infra show <spc>`: PINNED @ version, or a path. A cloud plan must show pins.
- **Exactly the declared scope, nothing more.** The organization plan names root + the internal seats (`cc` · `log` · `audit`) + the registry pairs + zones + guardrails + the organization's static pair — and, only when declared, its database, and with its first app or module the organization cluster and `{org}-obs`, with their cost. A shared level's plan names its static pair and, when declared, its database, once for each workload, and no cluster. An environment plan builds network → resources → compute, in order. An unexplained extra resource blocks.
- **A shipped app's deployment by digest** — the version resolved to a digest, SaaS Plane's signature checked, the image copied into the organization's registry, the migration job, then each deployment.
- **The engine records** — `{env}-database` · `{env}-cache` · `{env}-queue` into `internal.{spd}` — on an environment plan, pointing at whatever the hosting rendered.

## Mode: a plan — what it must NEVER contain

- **A bare hostname** — the grammar is uniform; PROD keeps `{env}` like every environment.
- **A provider hostname in a published fact** — facts use the engine-record names; the provider endpoint stays behind the record.
- **A secret, an ARN, an account id, or any identifier a person typed** — identifiers are discovered at apply and land in resolved state, never in a plan's inputs.
- **A write to the app plane** — `/environments/{env}/apps/{app}` and the deployment seats beneath it are dev-authored; blueprints and modules write globals only.
- **An off-grammar or untagged resource** — including anything a module minted outside its own purpose-coded space.
- **An `{env}` in an organization or shared name** — that level's state would go with one environment.
- **An external image by tag, or a `PUBLIC` deployment in `vnd`** — a module pins its image by digest and is `PRIVATE` or `INTERNAL`.
- **A stateful destroy inside an ordinary down** — data destruction is a separate, named, confirmed act, asked for with `--clean`.

## Refusals are the gate working

A cloud plan refusing a **path-resolved declaration by name**, or a **missing layer below by name**, is correct behavior. Fix it by publishing and pinning, or by standing the layer below — never by working around the refusal.

## The verdict

Use one of two closing forms, each row citing the plan line and the rule:

```text
APPROVE — every resource composed and tagged; scope exact; resolution pinned per layer.
BLOCK   — <resource / line>: <which rule above>, <what must change before --apply>.
```

Approval itself is a human act — this skill produces the verdict, never the `--apply --approve`.
