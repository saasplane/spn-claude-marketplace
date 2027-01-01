<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/02-constructs/02-support/05-infra/08-operate.md",
        "seen": "39e48650"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/02-support/05-infra/08-operate/",
        "seen": "3ca8a5d8"
      }
    ]
  }
}
-->

# Operate — what a running estate owes

A running estate owes what a deployment must derive rather than have authored, what it must expose to be observable, what it must refuse, and what recovery looks like when the declaration and the running estate disagree. Nobody writes a deployment by hand, one artifact is built once and promoted forward, and a difference between what is declared and what is running is reported rather than corrected quietly in either direction.

## Terms

| Term | Contract term | What it means |
| --- | --- | --- |
| Trigger | `SPInfraEstateDeploy` | what starts a deployment into one environment: a branch, an approved tag, or a person |
| Promotion | `SPInfraEstateDeployTagApproval.promotesFrom` | moving an already-proven artifact to the next environment, skipping no rung |
| Health listener | — | the separate port a long-running process answers probes on, never the serving port |
| Released version | — | one stored version of a dataset or a site, which never changes once written |
| Versions file | `versions.json` | what deploy writes beside the pointer for a docs, guides or Surface site that opts in with `versions.keep` |
| Edge seam | — | the one door that makes a hostname serve: it issues the certificate, binds it at the edge and writes the host's route |
| Web releases store | — | an environment's own store of immutable web releases |
| Declared state | — | what the manifests say should exist |
| Actual state | — | what the provider holds right now |
| Drift | — | a difference between declared and actual, reported rather than corrected without a decision |
| Reconciliation loop | — | a controller that reads desired state continuously; it changes who acts, never what is deployed |
| `FILES` | — | the provider a dataset reader gets when the dataset is files: it reads them over HTTP from a static pair, a published version through its pointer or a storage folder |
| `SERVICE` | — | the provider a dataset reader gets when the dataset is held by the level's dataset service: it reads through the service's client |

## Nothing about a deployment is authored

Every field a deployment needs already lives somewhere a person reviewed. If you are about to write one of these by hand, stop — it is derived.

| Where it comes from | What it contributes |
| --- | --- |
| the code node's kind | the claim: which code this folder is |
| the platform's application row | the grant: its deployments, each typed `API` · `WEB` · `PROCESSOR` |
| the deployment's own row (`ns`, `expose`) | its namespace and its exposure — both **declared**, not derived |
| the environment | the workload's posture, and the capacity its size resolves to |

**A deployment type is the estate's word, mapped to a stack's run modes by that stack's adapter — one artifact, every way in.** An `API` serves behind an edge. A `PROCESSOR` consumes with no inbound surface at all. A `WEB` row ships a bundle with no process. An `API` and its `PROCESSOR` are one digest, so promotion moves them together and they can never version-skew against each other.

**There is no values file per environment.** A file per environment is a place for two environments to drift apart, so nothing of that shape exists to drift.

## How a deployment is exposed

**An environment has one load balancer and one gateway for each reach, and a deployment is a route on a gateway** (`RULE.SUPPORT.INFRA.115` · MUST · skill:spn-infra/implement). A deployment has no load balancer of its own.

| Exposure | Load balancer | Gateway, inside the cluster | Registered as |
| --- | --- | --- | --- |
| `PUBLIC` | one, facing the internet | the public gateway | a route for its host |
| `PRIVATE` | one, internal, admitting `operatorCidrs` and the cluster's own nodes | the private gateway | a route for its internal host |
| a remote port | the internal one | the private gateway | a route, always, whatever `expose` is |
| `INTERNAL` | none | none | no route; other workloads use its service address |

- **The two gateways are kept apart**, so a wrong route cannot make a private surface answer on the internet.
- **HTTPS ends at the load balancer**, with the zone's wildcard certificate, which covers the internal hosts too.
- **One cluster serves one environment**, with namespaces `prd`, `plt` and `vnd`.
- **Hosting does not change the pair.** Under `CLUSTER` the storage engine's own address is one more route.
- **Each gateway has a host of its own**, `{env}-gateway.{spd}` and `{env}-gateway.internal.{spd}`. A route's host is given a record that points at it, so no route names a load balancer, and the labels `gateway` and `workspace-static` (the local workspace's host) are never a deployment's (`RULE.SUPPORT.INFRA.119` · MUST · skill:spn-infra/implement).
- **The estate publishes how many proxies stand in front of each listener.** `{APP}_DEPLOYMENT_API_TRUSTED_PROXIES` is `2` for a deployment that has a route and `0` for an `INTERNAL` one. `{APP}_DEPLOYMENT_API_REMOTE_TRUSTED_PROXIES` is `3` for every remote port: the calling service, the internal load balancer and the private gateway.
- **The book names no gateway product where it states the rule.** The provider's chapter says what is installed (`providers/aws/08-environment.md`).

**A remote port is always `PRIVATE`** (`RULE.SUPPORT.INFRA.114` · MUST · skill:spn-infra/implement). `expose` describes the main port only; the remote port's reach is a rule and not a field. Its address is `https://{env}-{app}-remote.internal.{spd}`, where `{app}` is the application's `kindCode`, so no deployment's label may end `-remote`. A calling pod reaches it by the same private HTTPS host an operator's machine uses, which is why the internal load balancer admits the cluster's nodes.

**A deployment may ask three things of its route** (`RULE.SUPPORT.INFRA.116` · MUST · skill:spn-infra/implement): a rate limit, a timeout and a largest body, in a `gateway` block on its row. The manifest names the need, never the gateway's own field. The gateway's limit counts calls to the whole deployment from one address. Its window is `1`, `60`, `3600` or `86400` seconds, and it is one count across every proxy pod, kept in the environment's own cache (`RULE.SUPPORT.INFRA.118` · MUST · skill:spn-infra/implement) (`RULE.SUPPORT.INFRA.120` · MUST · skill:spn-infra/implement). A route's own limit is declared in code and counts calls to one route from one caller.

**The public load balancer carries one web firewall** (`RULE.SUPPORT.INFRA.117` · MUST · skill:spn-infra/implement), covering every public deployment behind it. The blueprint builds it on every cluster's public load balancer, as it builds the two gateways and the two load balancers. It stands in every environment, and no estate file declares it. It holds three rule groups, each counting only. Nothing is attached to the internal load balancer, and a public web application is not covered.

## Namespace is a blast radius; exposure is declared with the namespace as its ceiling

A namespace is never an organizational boundary — teams do not get namespaces, service namespaces do.

| `ns` | Holds |
| --- | --- |
| `PRD` | the adopting team's own business logic |
| `PLT` | the shared modules every product service builds on |
| `VND` | third-party software the estate runs itself |

**Exposure is declared on the deployment's own row, and the namespace is its ceiling — MUST, never derived from `(mtype, ns)`.**

| `SPInfraEstateExposeType` | Answers on |
| --- | --- |
| `PUBLIC` | the internet — the product namespace only |
| `PRIVATE` | the internal zone, reachable from the cluster and by an operator arriving through the platform's own ranges |
| `INTERNAL` | inside the cluster only, with no route standing for it at all |

Only `PRD` may declare `PUBLIC` — a `PLT` or `VND` deployment claiming `PUBLIC` **MUST** be refused at resolve, by name, before any plan runs. A `PROCESSOR` has no inbound surface to name, so `INTERNAL` is the only value that describes one; a processor declaring anything else **MUST** likewise be refused. Naming the exposure this way is what makes the old failure unwritable rather than merely checked-against: a service can no longer land on the internet quietly because of where it happened to sit, because `PUBLIC` is a value someone has to type on the one namespace where it is legal.

A service domain is a separate, explicit choice inside whichever exposure the row already declared. A public surface lands on `{env}-{app}.{domain}`; an internal one lands under `internal.{domain}`. A binding is supplied explicitly or not at all — a driver that stops passing one **MUST** be named as awaiting its input, never resolved quietly to no ingress or to the platform domain.

## Health is a contract, never a configuration

A long-running process serves its liveness and readiness surfaces from a **separate health listener**, on its own port, in every long-running run mode. It is never a route on the serving port, and a one-shot run mode serves no probes at all. The blueprint renders the probes from the deployment's posture — nothing about them is declared on the application.

**Liveness is never lag.** A process that is slow is not a process that is dead, and confusing the two restarts exactly what was already struggling. Readiness reports reachability, not throughput: a consumer that is connected and behind its queue is still ready, because a probe derived from how busy something is removes a service for being busy rather than for being broken. A resource that answers a request is reachable even when it refuses one — only a transport failure is not. A permanent misconfiguration (a wrong credential, an absent bucket) **MUST** fail at boot, not at a probe; anything a probe reports forever is a pod withdrawn from service that nothing will ever heal, so a crash stays visible and a quiet unready state does not stay invisible.

## Build once, promote a digest

An image is built exactly once, from one commit, and the same digest is what reaches production. That is true of every `API` and `PROCESSOR`.

**A rebuild is a new artifact, and a new artifact invalidates every test that ran against the old one — an image MUST NOT be rebuilt per environment.** Tags are labels applied to a digest over time; they never change what the artifact is. So *what is running in production* gets a one-word answer, and that word traces to one commit, one build, one test run and one approval — the same chain the trust model states.

**A `WEB` bundle is the exception.** It carries its environment's values, built in (`DEC.SUPPORT.APPS.063`), so it is built once per environment. A web promotion moves a build rather than a name, and the bundle that passed non-production is not the bundle production runs.

## An app SaaS Plane ships

**The deployments layer deploys it in five steps, and a `version` bump is the only change that moves it** (`RULE.SUPPORT.INFRA.186` · MUST · skill:spn-infra/run). For a row with `source: { package, version }`: resolve the version to a digest in SaaS Plane's registry; check SaaS Plane's signature, and stop if it is missing or wrong; copy the image into the organization's registry by digest; run the migration job; roll out each deployment. The cluster pulls only from the organization's registry.

## Promotion is declared, not worked out

Because a setup name is a label and nothing derives from it, no central table could map a branch to an environment. **Each environment declares its own trigger.**

| Trigger | What starts the deployment |
| --- | --- |
| a branch | a merge into the named branch |
| an approved tag | an approved release, naming the environment the digest must already be running in |
| a person | somebody starts it |

A branch **MUST** be claimed by at most one environment per platform — otherwise a merge fans out and *what is running where* stops having an answer. A tag carries no such limit, which is how one approved release reaches every production region at once. A tag whose digest is not already running in the environment it promotes from **MUST** be refused: **there is no path to production that skips a rung**, and an urgent fix travels the same rungs, only faster.

**Production is gated by a tag, and the gate is a ruleset** (`RULE.SUPPORT.INFRA.156` · MUST · skill:spn-infra/run). A `v*` tag deploys an environment whose trigger is an approved tag, and the repository host's tag ruleset lets only the platform's reviewing teams create one. Required reviewers are an enterprise-plan feature the estate does not depend on.

## The serving contract is dynamic

Routing is data: a new customer surface is a row, never a release. **A customer's hostname is issued and bound when the request to serve it arrives, through the edge seam, and never by an apply** (`RULE.SUPPORT.INFRA.084` · MUST · skill:spn-infra/implement). The application that owns identity lists the `EDGE` grant on its row, in `grants`, and the estate grants it a scoped identity at the edge. The serving layer's certificate set changes as hosts are bound, not as infrastructure is applied. A customer subdomain rides the declared domain's wildcard certificate; a customer's own domain rides the certificate the seam issued for it. A domain is active only when it is serving: a provider that terminates traffic itself binds the host at issuance, one that only issues certificates binds it on the second call, and the records an owner publishes are the union of what both steps ask for, each carrying its purpose.

**A host the system creates carries `{env}` in every cloud environment, production included, and none locally.** **The running platform writes routes and never DNS**, and a customer-owned domain's DNS is the customer's.

| Writer | Owns |
| --- | --- |
| the estate | the zones, the edge certificates, one record per `{env}-{app}` host, the zone's `*` record, the tenant edge and the route store |
| the service publisher | one private record per exposed deployment |
| the running platform | `sites/{host}` — the route `{env, app, orgCode, orgName}`, where `app` is the app row's kind code, which names the release that serves the site |
| the deploy | `releases/{env}/{app}` — the release one application serves in one environment |

Each writer's scope is disjoint, so nothing races on a name (`RULE.SUPPORT.INFRA.105` · MUST · skill:spn-infra/run). The runtime never writes `releases/` and the deploy never writes `sites/`, so a rollback cannot lose a tenant and a signup cannot repoint a release. **No infrastructure change per customer, and none per customer-owned domain.**

**One tenant edge per platform serves every environment's tenant hosts** (`RULE.SUPPORT.INFRA.104` · MUST · skill:spn-infra/implement). The platform layer stands it with the alias `*.{spd}`, the zone's `*` record and one route store. Its function reads `sites/{host}` → `{env, app}`, then `releases/{env}/{app}`, and switches its origin to that environment's store; any miss answers 404. An environment's own distribution serves only its `{env}-{app}` hosts, because a wildcard alias can sit on one distribution only. **Not yet proven on an account** — the origin switch across environments and one store read by several distributions have not been run. Locally the same routes become ingress registrations (`RULE.SUPPORT.INFRA.106` · MUST · skill:spn-infra/implement). Every declared domain stands its own pair of zones (`RULE.SUPPORT.INFRA.086` · MUST · skill:spn-infra/implement), and the private zone is always the child name, never the apex.

**Observability is not something anybody opts into** (`RULE.SUPPORT.INFRA.155` · MUST · skill:spn-infra/run). An application is observable because it was deployed, and nothing depends on somebody remembering to wire it. Each workload's stack, `{org}-{spc}-{workload}-obs`, stands before the first environment, in non-production and production alike: Loki, Mimir, Tempo and Grafana, behind one gateway address. A collector in every cluster ships lines, numbers and traces to its workload's stack over a peering, with no provider's log service on the path. Grafana signs people in with the company account on a private name reached from `operatorCidrs`; its ten dashboards sit in three folders (Apps, Environment, Evidence) under one set of filters, and a team's role reaches its folders. It reports what the system says about itself, never what customers do and never a number about a person. Alerts sit on the same labels and go to the platform owner. A laptop runs the same Grafana from the same blueprints.

## Web delivery is a store and a pointer

A publicly exposed web deployment ships a bundle with no process, so its delivery never moves through the cluster. Every environment's web store is its static pair, under either hosting (`{org}-{spc}-{env}-s3-static`, the same bucket on its own storage engine under `CLUSTER`), with one layout under the bucket's `public/webapps/` root:

```text
public/webapps/{app}/releases/{hash}/**     immutable — the whole build, one upload per release
```

The pointer stays in the platform's route store, `{spc}-routes`, at `releases/{env}/{app}`, so the tenant edge, customer hosts and custom domains route as they always have; only the origin changes, to the environment's `-s3-static` with the origin path `/public/webapps`.

| Act | What happens |
| --- | --- |
| **deploy** | copies the release into the environment's own store, verified by hash; writes `releases/{env}/{app}`, invalidates only the short-lifetime class |
| **promote** | builds the release again with the next environment's values, then deploys it |
| **rollback** | writes an earlier release of the same environment to `releases/{env}/{app}`, with no other environment involved |

Files that are publicly readable version by riding the release, so a rollback restores exactly the assets that shipped with that build. **Retention is declared, not accumulated** — the store keeps a stated number of releases, so the rollback window is a number somebody wrote down and growth is bounded by it.

## Artifacts are an estate row

**An estate lists what its deploy copies from a repository, and a bundle's hosting has no owner** (`RULE.SUPPORT.INFRA.167` · MUST · skill:spn-infra/implement). A repository builds a bundle and the estates that list it serve it, so each carries the deployment and the cost, and one bundle may be listed by several estates. A bundle no estate lists is local only. **Each level lists its own sites and datasets, and serves them from its own static pair**, the public or the private bucket by `expose` (`RULE.SUPPORT.INFRA.184` · MUST · skill:spn-infra/implement):

| Level | Lists | Served from, and when |
| --- | --- | --- |
| Organization | `artifacts.organization.sites` and `.datasets` | the organization's pair |
| Shared | `artifacts.shared.sites` and `.datasets`: product-wide bundles that follow no one environment (masters, a brand kit) | each workload's shared pair: np on a push to develop, prod on an approved tag |
| Environment | `artifacts.environment.sites` and `.datasets` | each environment's pair, on the environment's own `deploy` trigger |

A site row is `{ repo, code, expose, subdomains, port }`: it is served at each of its subdomains by its level's host grammar (an organization site at `{subdomain}.{domain}`, a shared one at `{workload}-{subdomain}.{domain}`) and under `{root}/artifacts/sites/{code}/{version}/`. A dataset row is `{ repo, code, expose }`: a dataset published by version, served by path at `{root}/artifacts/datasets/{code}/{version}/` with a release pointer, and never a subdomain. A row always names its `repo`, and a `code` leads with its level's codes (`spn-foundation-docs`). `infra artifacts deploy`, run by each listing estate's pipeline role, copies the bundle into the pair, writes the pointer `{root}/artifacts/releases/{env}/{code}` (a shared level's names its workload), invalidates the CDN path and writes an audit line; `infra artifacts rollback` writes an earlier pointer. A subdomain two rows claim, a row that names no repository and a subdomain on a dataset are refused. **There is no `artifacts.renderer`:** the renderer every site is drawn by, `ARTFW`, is an app SaaS Plane ships, declared as an `apps.environment` row with `source: { package, version }`, so one pin serves both. **Data written directly into storage, or kept in the dataset service, has no row**: it is data, as an app's records are, and the `spnutils data` commands or the service's API manage it.

**A bundle's exposure is a fact of the estate row, never of the bundle: each row says `expose`, `PUBLIC` or `PRIVATE`, and a `PUBLIC` row is refused for a dataset or a site that holds a field classed PII, PHI or RESTRICTED** (`RULE.SUPPORT.INFRA.172` · MUST · skill:spn-infra/implement). A bundle may be public in one estate and private in another, so `expose` leaves `site.json` and `dataset.json`. The estate check reads the data class of each field a listed dataset holds, and refuses a `PUBLIC` listing before anything is copied.

**A released version of a dataset or a site is an unchanging snapshot under `{root}/artifacts/{sites,datasets}/{code}/{version}/`, read by its exact version or through the pointer `releases/{env}/{code}`** (`RULE.SUPPORT.INFRA.187` · MUST · skill:spn-infra/implement). The version is the one `dataset.json` names. Deploy copies it into the level's static pair and moves the pointer; a deploy of a version whose content differs from what is stored is refused, and `--version` is for a rollback or an exact redeploy of a stored one.

**A dataset or a site ships by a bump, a release, a deploy and, when it must, a rollback, and no step is a code release** (`RULE.SUPPORT.INFRA.189` · MUST · skill:spn-infra/implement). `infra artifacts rollback --version <stored version>` writes the earlier version to the pointer, with no copy. A fix to an older major is made on `release/<major>.x`, and only that major's entry in the menu moves.

**A docs, guides or Surface site opts in to a menu of its majors with `"versions": { "keep": 2 }` on its estate row, and deploy writes `versions.json` beside the pointer** (`RULE.SUPPORT.INFRA.188` · MUST · skill:spn-infra/implement), as the sibling key `releases/{env}/{code}.versions.json`. `keep` counts majors only, the current one included; a new major drops the oldest kept one from the menu and its files stay stored. A row without `versions` serves one current version, and `infra validate` refuses `versions` on a site of any other type, and on one that holds no version.

**A published dataset is read by its path, through its reader's link key, and has no host of its own.** A reader of a dataset, such as the workstreams site that builds its navigation from the workspace's private dataset, owes the key `{APP}_REMOTE_DATASET_{CODE}_ENDPOINTS`, and its value is the dataset's pointer `{root}/artifacts/releases/{env}/{code}` on the level's static host, the internal host for a `PRIVATE` row and the public host for a `PUBLIC` one, with no subdomain and no port. The reader reads the pointer for the version and the dataset's checked folder at `{root}/artifacts/datasets/{code}/{version}/`; a value that names a version folder pins that version. A dataset kept in storage (`{root}/datasets/{code}/` in its level's pair) or in the level's dataset service has no row: its reader names the dataset, and where it lives, in its own env file, and `infra config` gives it the endpoint key and the provider: `FILES`, the dataset's files over HTTP from a static pair, or `SERVICE`, the dataset service's generated client.

The cache contract derives from the tree and is rendered twice, never configured:

```text
/_assets/*   immutable, cached indefinitely   only hashed names can exist there
/*           short lifetime, invalidated      the entry document, public files
```

**The edge and the app split a web app's headers: the edge sends transport and framing, and the app sends the content policy** (`RULE.SUPPORT.INFRA.159` · MUST · skill:spn-infra/implement). The edge sends `strict-transport-security`, `x-content-type-options: nosniff`, `referrer-policy`, `permissions-policy` and the `frame-ancestors` answer, the same for every web app. The content policy is the app's, written by its build from its own values, because only the app knows its API origins; an edge policy with `connect-src 'self'` would block every console's API calls. The blueprints' behaviour rows BLU.HEAD.01 and BLU.HEAD.02 state both halves.

**No environment's edge reads another environment's store.** Each environment's distribution fronts its own store, in its own account, under its own key. The tenant edge is the one reader that crosses environments, and it reads only the store a route names. A web release reaches another environment only by promotion, never by a shared origin.

## What exists, what should exist, and where they disagree

Every name derives from coordinates and every layer publishes its outputs, so these three questions have decidable answers rather than opinions. The same holds at every level: the organization's and each shared level's resources, apps and artifacts resolve, compare and report drift exactly as an environment's do, and a shipped app is compared by the digest its `version` resolved to.

| State | Is |
| --- | --- |
| declared | what the manifests say should exist |
| resolved | what the estate model computed and discovered, never typed by hand |
| actual | what the provider holds right now |

**Drift is a report, not an investigation, and its resolution runs in exactly one direction: either the declaration is right and the estate is reconciled to it, or the declaration was wrong and changing it is a reviewed act.** A drift silently corrected in the provider console is not resolved — it is hidden. There is no third path where somebody fixes it by hand and moves on.

## The actor may change; the artifact may not

Deployments begin by being **pushed** — one cluster per environment and a handful of environments do not justify installing and upgrading a controller to watch them continuously. That cost is stated honestly: cluster state is only as correct as the last job that succeeded.

At a larger scale, a reconciliation loop reads desired state continuously and notices drift as it happens.

| | Push | Pull |
| --- | --- | --- |
| Who acts | the pipeline job | a controller in the cluster |
| Drift detected | at the next deploy | continuously |
| Cost | none beyond the job | an operator to install, upgrade and watch |

**Moving from one to the other changes the actor, never the artifact** — the same digest, the same derived values, the same scoped identity. Nothing about the manifests, the promotion rules or the trust chain is written against the push model, which is why deferring the move is cheap rather than a debt.

## What you can answer, and what you must report as unknown

Operate an estate from its declarations, never from inference. Answer against **resolved state**, not by reading a provider console and interpreting what you see there. Reconcile documents with what is actually running, and where they disagree, record the conflict rather than editing either side — drift runs in both directions, and the estate is not automatically the correct one.

**What you could not establish, you MUST report as unknown, never fill with a guess presented as fact.** A confident wrong answer about infrastructure is worse than no answer, because it gets acted on.

**Engineering indicators — deployment frequency, lead time, change failure rate, recovery time — are future scope.** A platform whose facts are all derived has the substrate for them, but claiming them today would describe an intention as a capability. Say plainly that they are not available yet rather than approximate one.

## What it makes checkable

| Defect | What it means |
| --- | --- |
| a hand-written deployment | something was configured that should have been derived |
| a per-environment values file | two environments now have somewhere to drift apart |
| a namespace named for a team | a blast-radius boundary was used as an org chart |
| `PUBLIC` exposure outside the `PRD` namespace | the namespace ceiling was bypassed |
| a `PROCESSOR` declaring anything but `INTERNAL` | a fact about the deployment was written as a choice |
| an image rebuilt for an environment | the tested artifact is not the shipped one |
| a branch claimed by two environments | a merge fans out and running state has no single answer |
| a tag promoted past a rung it never ran in | the path to production skipped a step |
| a serving layer with an enumerated host list | a customer touchpoint became a release |
| a second mutable object in a web store | the release stopped being immutable, and rollback stopped being a repoint |
| a web store read by another environment's edge | the store boundary broke — only the tenant edge crosses environments, and only by a route |
| a DNS record written by the running platform | a tenant became an infrastructure change |
| a route written by the deploy, or a release pointer by the runtime | a rollback can lose a tenant, or a signup repoint a release |
| a drift corrected in a provider console | the declaration is no longer the source of truth |
| an estate claim asserted with no source | inference was presented as fact |

## Artifacts, once more

**An estate lists what its deploy copies from a repository, level by level** — the full statement, its table, the row shapes and the pointer, is [*Artifacts are an estate row*](#artifacts-are-an-estate-row) above, which holds both rules it states.
