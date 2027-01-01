---
name: run
description: Realize the estate - bring a layer up, take it down, read its status, and register an app into the local realization. Use when the ask is to start, stop, restart or check the local stack, to stand a cloud layer up, or to bootstrap an app's schemas, certificates and ingress. Not for reading a plan back before an apply (review skill) and not for the validate and test gates (verify skill).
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
        "path": "spn-foundation/docs/02-constructs/01-devex/01-lifecycle/03-build.md",
        "seen": "0b26ea5f"
      }
    ]
  }
}
-->

# run — layers as nouns, local by default

**Read `refs/devex/workspace/workstream.md` (spn-devex) before acting.** It holds the loop this skill runs inside: how a prompt is read, where a new ask goes, what a prompt does while work runs, and how a reply closes.

**The layers are nouns and they come up in order** — `organization` → `platform` → `environment`, with `app` registered on top of a running local platform. A lower layer missing is the usual reason a higher one will not start. The estate model behind these commands is `refs/support/infra/shape/README.md`, in this plugin; read it rather than reasoning from the command names.

## Two flags decide everything

- **`--local` is the default; `--cloud` is never implicit.** The target that provisions real accounts must be named.
- **Every `up` and `down` names its mode, and there is no default** (`RULE.SUPPORT.INFRA.094` · MUST · skill:spn-infra/implement). Say exactly one of `--plan` or `--apply`. Naming neither, or both, is refused. A command that plans when you forget a flag is a command doing another command's job.
- **A cloud apply also takes `--approve`** — deliberately not the default.

Run `--plan` first, hand the output to the `review` skill, and only then `--apply`.

## The commands

```text
spnutils infra organization up   [--cloud] --plan|--apply [--approve] [--json] [--reset-certs]
spnutils infra organization down [--cloud] --plan|--apply [--approve] [--clean]
spnutils infra organization status [--cloud] [--json]
spnutils infra organization trust-ca

spnutils infra platform up   <spc> [--cloud] --plan|--apply [--approve] [--json] [--space <code>|--module <code>]
spnutils infra platform down <spc> [--cloud] --plan|--apply [--approve] [--clean] [--space <code>|--module <code> [--force]]
spnutils infra platform status <spc> [--cloud] [--json]

spnutils infra environment up   <spc> <env> --cloud --plan|--apply [--approve] [--json]
spnutils infra environment down <spc> <env> --cloud --plan|--apply [--approve] [--clean]
spnutils infra environment status <spc> <env> --cloud [--json]

spnutils infra app up   <package>
spnutils infra app down <package> [--clean]
```

**A platform-scoped command names its platform first, as an argument** (`RULE.DEVEX.UTILS.072` · MUST · skill:spn-devex/build): `<spc>` comes straight after the verb, and `<env>` after it. No environment entry selects a platform. The organization layer takes none, because a repository has at most one organization. In an apps repository the `<spc>` is checked against the `spn.devex.repo.json` pin, and one that differs is refused.

| Noun | Locally | In the cloud |
| --- | --- | --- |
| `organization` | the machine's trust bootstrap — the CA, its one trust prompt, the shared ingress — then the organization level: its static pair, its database when declared, and its `apps.organization` and `modules.organization` rows on its ports (9500–9999) | accounts, root guardrails, registry pairs, zones, the organization's static pair; its database when declared; its cluster and `{org}-obs` with its first app or module |
| `platform` | the container group — engines plus each module's local rendering — for the one environment a laptop stands and one shared level beside it (its database as its own database on the local Postgres, its `apps.shared` on the platform's ports); converges the org-local prerequisites first | containers, workload accounts, policies, zone, instruments; each shared level, `np` and `prod`, in the home region |
| `environment` | **no local form exists** — the machine is one environment, and targeting it locally is refused by name | network → resources → compute, in order |
| `app` | the app's derived converge — schemas, certificates, the ingress vhost; no `/etc/hosts` line, because the local resolver answers every local domain | — deploys ride the pipeline |

**Every level is realized locally.** A shipped app (a row with `source`) runs as its pinned image in Docker on its level's ports, resolved from the local registry first, its schema created on the local Postgres and its `lc-` hosts registered, so the partner tries it before anything reaches the cloud.

**Which port a level's app takes locally:**

| Level | Range | Parts |
| --- | --- | --- |
| organization apps and modules | the organization's, `9500`–`9999` | the platform part map: services from `9600` (health plus 50, remote plus 100), web apps from `9800`, modules from `9900` |
| shared apps and modules | the platform's own five hundred | the same parts, each port declared on its `apps.shared` or `modules.shared` row |
| a shared or an organization database | none | a database of its own on the local Postgres, with no new port and no new container |

`infra artifacts deploy` runs the pipeline's steps locally at every level, and each artifact site then answers at its own `{subdomain}.lc-{domain}` host from the level's local static pair (`refs/support/infra/providers/local/06-organization.md`).

`infra artifacts up`, run in the estate's repository, points those hosts at the checkouts instead, so an edited site shows when its page is loaded again. A later deploy copies into the pair and leaves the hosts on the checkouts, unless it is run with `--serve`. A docs site also draws records made from its pages, so after an edit to a page run `spnutils data site refresh <code>` yourself; the developer only reloads.

`--reset-certs` belongs to the local `organization up` and is for one situation: the machine CA was lost. `trust-ca` trusts that CA in the system keychain on its own — what `up` already does as part of its bootstrap.

## Down never takes the data

**A layer operation never destroys a stateful resource.** `down` removes network and compute and refuses the data. Destroying data is a separate act: `--clean` takes the volumes and the rendered stack locally, and the stateful resources in the cloud. Run it only on an explicit instruction against a named target — never as part of a restart, and never to clear a failure you have not diagnosed.

`app down --clean` is the narrow form: it also removes the app's certificates.

## Reading what is running

```text
spnutils infra show <spc> [--json]                  # which declaration reaches here, and PINNED @ version per layer
spnutils infra platform status <spc> [--cloud]      # what is running; organization status takes no <spc>
spnutils infra logs tail <spc> [service] [--cloud]  # tail the realization, optionally one service
```

When a layer will not come up, `show` first: a path ref that resolves on one machine and not in CI, or a pin that is not what you thought, explains more failures than the logs do.

## Never

**`tofu apply` and `tofu destroy` are never hand-run.** Cloud mutation goes through these commands, which carry the plan gate, the approval gate and the tag set. A hand-run apply has none of them.

## Hand-off

`review` for the plan's verdict before any apply; `verify` for the validate and test gates; `implement` when the run revealed a declaration that is wrong.

## The rules this step holds

<!-- Generated by the plugins build from `spn-devex/src/refs/rules.json`. Change the book, never these lines. -->

- **The layer nouns a person types are `ground`, `organization`, `platform`, `environment` and `deployments`; `app` is not among them** (`RULE.DEVEX.FUNCTION.051` · MUST · skill:spn-infra/run)
- **`infra config` is keyed by an app's code, and `infra config check` compares a key list with the cloud** (`RULE.DEVEX.UTILS.538` · MUST · skill:spn-infra/run)
- **A binding is supplied explicitly or not at all** (`RULE.SUPPORT.INFRA.089` · MUST · skill:spn-infra/run)
- **An application on a developer's machine is its own tree, and the estate is not consulted** (`RULE.SUPPORT.INFRA.132` · MUST · skill:spn-infra/run)
- **A cloud act's check reads the provider the estate declared, expects that provider's session values, and refuses by naming that provider when they are absent** (`RULE.SUPPORT.INFRA.141` · MUST · skill:spn-infra/run)
- **Production is gated by a tag, and the gate is a ruleset** (`RULE.SUPPORT.INFRA.156` · MUST · skill:spn-infra/run)
- **One space or one module of a platform comes up or goes down alone** (`RULE.SUPPORT.INFRA.171` · MUST · skill:spn-infra/run)
- **Locally, one machine-only host, `workspace-static.lc-{company domain}`, maps the workspace root and answers only the paths the workspace's rules allow, after a fixed deny list that no rule lifts, and iterating writes nothing to a bucket** (`RULE.SUPPORT.INFRA.174` · MUST · skill:spn-infra/run)
- **The deployments layer deploys an app SaaS Plane ships in five steps, and a version bump is the only change that moves it** (`RULE.SUPPORT.INFRA.186` · MUST · skill:spn-infra/run)
