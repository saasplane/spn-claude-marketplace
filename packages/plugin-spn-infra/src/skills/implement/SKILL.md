---
name: implement
description: Author an estate node - locate it, write the choices a person actually makes into its manifest, and build out a lifecycle module package end to end. Use when adding or changing an environment, an app grant row, a module row, a region, a schema, a size, a hosting or a deploy trigger; and when a platform needs a lifecycle plug-in - a vendor you run, a warehouse, a search engine, anything attached at a layer step. Not for scaffolding a node that does not exist yet (new skill), not for reading a plan back (review skill), and not for publishing (release skill).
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

# implement — locate the node, write the choices, build the module

**Read `refs/devex/workspace/workstream.md` (spn-devex) before acting.** It holds the loop this skill runs inside: how a prompt is read, where a new ask goes, what a prompt does while work runs, and how a reply closes.

**The estate declares; it never implements what it declares.** A change to what exists is an edit to a `src/spn.infra.estate.json` (or a `spn.infra.package.json`), and the whole change must read back as the small set of choices it makes. Read `refs/support/infra/packages.md`, in this plugin, for the manifest shapes and the locator rules; `refs/support/infra/README.md` (the estate laws) for the lines no edit may cross; `refs/support/infra/apps.md` for app rows by level and shipped apps; `refs/support/infra/modules.md` for what a module is and where it may attach.

## 1 · Locate the node

Find the node root by `spn.infra.package.json` and read the type from `src/spn.infra.estate.json` — never infer it from the folder name. Organization-scoped choices (regions, packages, blueprint pin, and the `organization` level of `resources`, `apps`, `modules` and `artifacts`) belong to the `ORGANIZATION` node; platform-scoped ones (environments, and the `shared` and `environment` levels of the same four lists) to the `PLATFORM` node. An edit landing in the wrong scope, or in the wrong level, is the first finding.

**Pick the level before the row** (`RULE.SUPPORT.INFRA.176` · MUST · skill:spn-infra/implement). Each level declares `resources`, `apps`, `artifacts` and `modules` in one grammar, and anything not declared is not created:

| Level | Lists | Stood | Names lead with |
| --- | --- | --- | --- |
| organization | `resources.organization` · `apps.organization` · `modules.organization` · `artifacts.organization` | once, in the home region; its cluster and `{org}-obs` only with its first app or module | `{org}-` |
| shared | `resources.shared` · `apps.shared` · `modules.shared` · `artifacts.shared` | once for each workload that has an environment, `np` and `prod`, in the home region, on the existing clusters | `{org}-{spc}-{workload}-` |
| environment | `resources.environment` (with `spaces[]` inside) · `apps.environment` · `modules.environment` · `artifacts.environment` | in every environment | `{org}-{spc}-{env}-` |

Something every environment of one workload reads alike (a product-wide bundle, a dataset service for the product) goes to `shared`; something the whole company reads goes to `organization`; everything that follows one environment stays in `environment`.

## 2 · Edit — a person writes choices, and nothing else

| May be typed | Never typed |
| --- | --- |
| codes, regions, `networkIndex` values, environments, sizes, hosting, deploy triggers, schema rows, module rows, app grant rows, a shipped app's `source` pin, package refs, ports, a static bucket's `lifecycle` rules | derived names or addresses · discovered identifiers · secrets, ARNs, account ids · provider strings outside a cloud entry |

- **`src/spn.infra.estate.json` opens on `mtype`**, with that type's own fields beside it. **`spn.infra.package.json` names the publishable artifact** — `name` · `version` (the semver) · `description` · `author` · `license` — and an infra tree holds no `package.json` (`RULE.SUPPORT.INFRA.066` · MUST · skill:spn-infra/implement).
- **`networkIndex` is append-only, forever** — a freed index is never reused. An index places its region, platform or environment in the cloud address plan and says nothing about local ports.
- **Every local port sits inside the five hundred the platform declares in `providers.local.ports: { first, last }`, in the part of it that holds its kind of listener** (`RULE.SUPPORT.INFRA.062` · MUST · skill:spn-infra/implement) — engines `+000`–`099` (the platform at `+000`, each space ten more), services `+100`–`149`, health at the service's port plus 50, remote at plus 100, web apps `+300`–`399`, modules and vendors `+400`–`449`. Module and space ports derive, so type one only as an override. `infra validate` refuses a port outside the range or in the wrong part of it.
- **The organization and shared levels take ports by the same parts.** Organization apps and modules take the organization's range, `9500`–`9999`: services from `9600`, web apps from `9800`, modules from `9900`. Shared apps and modules take the platform's range, each port declared on its `apps.shared` or `modules.shared` row. A shared or an organization database is a database on the local Postgres, with no new port.
- A module row's `source` is a `{ package, version }` locator: a path while iterating (`version: null`), a scoped package + semver once published. Keep `hosting` `null` unless there is a real pin to make.
- **The `apps.{level}` rows are the cloud grant list** — deploy requires claim (`code` in `spn.apps.kind.json`) ∧ grant (`kindCode`). Granting an app is a declaration change here, never anything in the app's own repo. One row shape at every level: `kindCode`, its source, `domain`, `grants`, `deployments`. `domain` is required: an organization app binds the company domain, and a shared or an environment app binds `{spd}` unless its `domain` names another of the organization's domains (`refs/support/infra/apps.md` § *The row*).
- **A row names its source one way, never both** (`RULE.SUPPORT.INFRA.179` · MUST · skill:spn-infra/implement): `repo`, one of the organization's own repositories, built by its pipeline; or `source: { package, version }`, an app SaaS Plane ships (`DSETS`, `DSETW`, `ARTFW`, `SMPLS`), pulled by version. `source` is the partner's form; SaaS Plane's own estate names these apps by `repo`, since it builds them. `infra validate` checks a `source` row against the shipped app's manifest (deployment types, the schema its level must declare, its settings keys). Shipped kinds are reserved to the repository that defines them. The renderer is an `apps.environment` row for `ARTFW` with `source`; there is no `artifacts.renderer`.
- **SaaS Plane's signer is derived, never written.** The organization layer's admission always trusts the organization's own pipeline and SaaS Plane's release signer, whose public key ships with the blueprints package version the organization pins (`RULE.SUPPORT.INFRA.183` · MUST · skill:spn-infra/implement). Nothing about either is written in the estate and bootstrap sets nothing, so a `source` row needs no trust edit.
- **An image no repository of yours builds is the partner's choice**: an app row with `source` when it is a shipped app that speaks the app contract, or a module (`infra-module-<purpose>`, pinned by digest, in `vnd`, `PRIVATE` or `INTERNAL`) when it must be adapted. Never an app row for an external image. See *Authoring a lifecycle module* below and `refs/support/infra/modules.md` § *An image you do not build*.
- **The template writes each level's `static` block** (`{ "public": { "lifecycle": [] }, "private": { "lifecycle": [] } }`); `infra validate` refuses a level without it. A database at the organization or shared level is added only for a need, with its schemas (a shipped app's schema, such as `datasets`, among them).
- **`artifacts.{level}` lists only what deploy copies from a repository**: `sites: [{ repo, code, expose, subdomains, port }]` and `datasets: [{ repo, code, expose }]`, each `code` leading with its level's codes. Data kept in storage or the dataset service has no row; its readers name it in their env files.
- **Ask whether the product is an installed library or a hosted one, before the row of a docs, guides or Surface site is written.** People stay on an older major of a library, so its site keeps two: `"versions": { "keep": 2 }` on its row. Everyone who uses a hosted product is on its current version, so its row leaves `versions` out and one version is served.
- **`np` and `prod` are reserved** (`RULE.SUPPORT.INFRA.177` · MUST · skill:spn-infra/implement): never an environment's `setup`, because they name the shared level. A platform writes no `region`; the shared level stands in `providers.cloud.home`, and `infra validate` refuses an `apps.shared` row when no production environment stands in the home region.
- **A renamed or removed name or field is removed in the same change** (`RULE.DEVEX.FUNCTION.129` · MUST · skill:spn-devex/build): no `@deprecated` alias and no alias kept for a major version, and stored data is reset, not migrated.
- `setup` is free text and **nothing derives from it** — never encode posture in a name; posture is `workload`.

The declaration change rides a pull request — **PRs plan, merges apply** (see `refs/support/infra/README.md`, plan-is-the-review). Before asking anyone to look at it, run the `verify` skill, then present it with the `review` skill's one-line-per-choice form.

---

# Authoring a lifecycle module

**A module is a package attached to the layer lifecycle** — the estate's one extension point. It consumes only the outputs published at its named step, runs under that scope's credentials, and publishes into `/environments/{env}/modules/{code}/*` and the config plane. Its supply reaches apps as configured values, never as new vocabulary. The tri-law binds everything below (`refs/support/infra/README.md` §6).

A vendor reached over the network is **not** a module — that is application configuration behind a support seam, and the estate never sees it.

## 3 · Name by purpose, scaffold

The code is a **purpose, never a product** — `idp`, not a vendor name — so swapping the product changes no consumer. Use the `new` skill: `spnutils infra scaffold module <code>`.

## 4 · The identity-only manifest

`src/spn.infra.estate.json` is `{ "mtype": "MODULE", "name": "<name>" }`; `spn.infra.package.json` gives `name: "@{org}/infra-module-{code}"` with `version` the module's **semver**, plus `description` · `author` · `license` — and no `package.json` beside it (`RULE.SUPPORT.INFRA.066` · MUST · skill:spn-infra/implement). **Usage stays on the referencing `modules.{level}` row** — the module defines its variables; the declaring row values them. Nothing about a consumer ever enters the module.

## 5 · Renderings derive from the tree

`src/local/` (the compose rendering) first — local-first is the loop; `src/{cloud}/` where a cloud rendering ships, the code being the one the estate declares rather than one typed here. **A rendering absent is absent, not stubbed** — its folder's presence is exactly what the hosting-pin check reads. A module shipping one rendering runs that one; shipping both, it follows the environment unless its row pins one.

## 6 · Compose the library — never reimplement it

The baseline's machinery is exposed to renderings as identity-scoped functions; a module composes them and is as capable as a blueprint step:

| Function | Mints | The scoping |
| --- | --- | --- |
| `publishFact` | a `{SPC}_{CODE}_*` key in the globals | key composed from the caller's purpose code — off-grammar keys impossible |
| `mintDatabase` | `{spc}_{module}` owned by `{module}_adm` | the vendor-DB narrowing — never a platform schema |
| `registerHost` | `{env}-{purpose}.{spd}` / the local vhost | the DNS grammar, composed |
| `mintManagedResource` | full coordinates + the required tag set | detach = the reverse of the tagged footprint, data refused |

You never pass a key or a name — the library composes them. A module's workload lands in the `VND` namespace, internal only; modules are that namespace's only writers. **No function reaches platform ground** — a module that cannot live without changing platform ground is asking the blueprint for a capability, and that request travels as a declaration change.

## 7 · Wire the consuming row — path locator while iterating

On the consuming level's list — `modules.environment` (or `modules.shared`, or the organization's `modules.organization`): `code` · `layer` · `after` (a named step that publishes outputs) · `source: { package: "./packages/infra-module-<code>", version: null }` · `hosting: null` unless a real pin · `config` values. That edit is §1 and §2 above.

**An image you do not build** follows the same steps: the package pins it by digest, never `latest`; its renderings map the module's variables to the image's own names (compose `environment:` locally, the deployment's environment in the cloud), so the image never reads the stores; its release copies, scans and attests the image so admission accepts it.

## 8 · Prove

```text
spnutils infra validate module        # tree to type, manifest to contract
spnutils infra test <run> <package>   # the render harness — templates plan against fixtures
spnutils infra organization up --plan     # the organization level, locally
spnutils infra platform up <spc> --plan   # the shared and environment levels, locally
```

**Every level is realized locally before the cloud sees it**: the organization's and a shared level's static pair, database and apps stand on the machine — organization rows on `9500`–`9999`, shared rows on the platform's range, each level's database on the local Postgres with no new port — and a shipped app runs as its pinned image in Docker, resolved from the local registry first (`refs/support/infra/providers/local/06-organization.md`).

**A cloud plan refuses the path-resolved ref by name — that is the correct gate**, not a failure to fix around; it opens when the pin exists. See the `verify` skill for what each green run proves.

## 9 · Release, then flip the pin

Use the `release` skill (bump `version` in `spn.infra.package.json` → `spnutils infra release <package>`, to the org's registry pair). Then flip the consuming row: `source: { package: "@{org}/infra-module-<code>", version }`, the version a semver — and run `spnutils infra platform up <spc> --plan --cloud` to see the gate open. Refs flip at each consumer's own pace.

## Hand-off

`verify` to prove the edit; `review` when a plan output or a declaration diff needs a verdict; `release` when a package must publish; `new` when the change turned out to need a node that does not exist yet.

## The rules this step holds

<!-- Generated by the plugins build from `spn-devex/src/refs/rules.json`. Change the book, never these lines. -->

- **The warehouse sits behind one provider seam with ClickHouse as the first engine, and only the analytics module reads it** (`RULE.SUPPORT.ANALYTICS.027` · MUST · skill:spn-infra/implement)
- **The dataset service is one app that Support ships, `DSETS`, turned on by an app row at the level that needs it, and its public deployment reads public datasets through a database role that cannot see a private row** (`RULE.SUPPORT.APPS.362` · MUST · skill:spn-infra/implement)
- **The dataset service is versioned like any app: its API moves with Support's release, and its build is deployed by digest** (`RULE.SUPPORT.APPS.374` · MUST · skill:spn-infra/implement)
- **SCM and CLOUD are the two ports a blueprint library fills** (`RULE.SUPPORT.INFRA.007` · MUST · skill:spn-infra/implement)
- **A capability is either typed and created by SaaS Plane, or it sits outside the estate completely. There is no third answer** (`RULE.SUPPORT.INFRA.012` · MUST · skill:spn-infra/implement)
- **shipped, not authored** (`RULE.SUPPORT.INFRA.013` · MUST · skill:spn-infra/implement)
- **There is no architecture template, and no syntax for one** (`RULE.SUPPORT.INFRA.014` · MUST · skill:spn-infra/implement)
- **You write choices, and you never write an identifier** (`RULE.SUPPORT.INFRA.022` · MUST · skill:spn-infra/implement)
- **A layer boundary earns itself only where the two sides differ in blast radius or in cadence** (`RULE.SUPPORT.INFRA.023` · MUST · skill:spn-infra/implement)
- **The estate declaration keeps only the choices a person makes** (`RULE.SUPPORT.INFRA.027` · MUST · skill:spn-infra/implement)
- **A hosted vendor's local lifecycle is the platform's own, driven by `modules[]`, with no vendor command group, and `mod` is not a namespace token** (`RULE.SUPPORT.INFRA.028` · MUST · skill:spn-infra/implement)
- **Realization follows (account × region)** (`RULE.SUPPORT.INFRA.030` · MUST · skill:spn-infra/implement)
- **No application segment exists, because an application never composes a key** (`RULE.SUPPORT.INFRA.035` · MUST · skill:spn-infra/implement)
- **Org-singular governance gets its own two seats** (`RULE.SUPPORT.INFRA.039` · MUST · skill:spn-infra/implement)
- **An immutable, versioned artifact stream is installed once at organization scope and consumed by pin, and an instrument that runs with state belongs to the platform** (`RULE.SUPPORT.INFRA.040` · MUST · skill:spn-infra/implement)
- **two stores, split by audience rather than by sensitivity** (`RULE.SUPPORT.INFRA.041` · MUST · skill:spn-infra/implement)
- **The CORS origin regex is an authored key** (`RULE.SUPPORT.INFRA.044` · MUST · skill:spn-infra/implement)
- **present-but-empty marker** (`RULE.SUPPORT.INFRA.046` · MUST · skill:spn-infra/implement)
- **Storage rides the same pair grammar** (`RULE.SUPPORT.INFRA.047` · MUST · skill:spn-infra/implement)
- **The health port is `{APP}_DEPLOYMENT_HEALTH_PORT`** (`RULE.SUPPORT.INFRA.048` · MUST · skill:spn-infra/implement)
- **One world-marking rule covers every service hostname class** (`RULE.SUPPORT.INFRA.052` · MUST · skill:spn-infra/implement)
- **The sequence can never be declared** (`RULE.SUPPORT.INFRA.054` · MUST · skill:spn-infra/implement)
- **`ENDPOINTS` is a per-connection-block fact** (`RULE.SUPPORT.INFRA.055` · MUST · skill:spn-infra/implement)
- **Module facts keep their three-way placement** (`RULE.SUPPORT.INFRA.057` · MUST · skill:spn-infra/implement)
- **browser-reachable under every hosting** (`RULE.SUPPORT.INFRA.060` · MUST · skill:spn-infra/implement)
- **A platform declares the five hundred local ports it owns, and writes both ends: `providers.local.ports: { first, last }`, where `first` is a multiple of 500 and `last` is `first + 499`** (`RULE.SUPPORT.INFRA.062` · MUST · skill:spn-infra/implement)
- **A key never names a bucket** (`RULE.SUPPORT.INFRA.063` · MUST · skill:spn-infra/implement)
- **So an environment is derived, and only what its own row declares may vary** (`RULE.SUPPORT.INFRA.064` · MUST · skill:spn-infra/implement)
- **singular for the whole company** (`RULE.SUPPORT.INFRA.065` · MUST · skill:spn-infra/implement)
- **an estate repository carries no `package.json`** (`RULE.SUPPORT.INFRA.066` · MUST · skill:spn-infra/implement)
- **A resource world's schemas are its own named baseline plus what it declares, which adds and never replaces, and no resource passes from the environment resources to a space's** (`RULE.SUPPORT.INFRA.077` · MUST · skill:spn-infra/implement)
- **Every object key leads with `public/` or `private/`** (`RULE.SUPPORT.INFRA.080` · MUST · skill:spn-infra/implement)
- **A customer's hostname is issued and bound when the request to serve it arrives, through the edge seam, and never by an apply** (`RULE.SUPPORT.INFRA.084` · MUST · skill:spn-infra/implement)
- **Every declared domain stands a public zone `{domain}` and a private zone `internal.{domain}`. The private zone is a child name, never the apex** (`RULE.SUPPORT.INFRA.086` · MUST · skill:spn-infra/implement)
- **Each declared domain gets one `{lc-domain}`, its own certificates from the machine's root CA, and an answer from the machine's local resolver** (`RULE.SUPPORT.INFRA.087` · MUST · skill:spn-infra/implement)
- **A signing secret rotates without signing anybody out** (`RULE.SUPPORT.INFRA.095` · MUST · skill:spn-infra/implement)
- **One tenant edge, stood by the platform layer, serves the customer hosts of every environment** (`RULE.SUPPORT.INFRA.104` · MUST · skill:spn-infra/implement)
- **The resolver's one configuration is written with one privileged prompt, and then nothing else on the machine needs a privilege to serve a host** (`RULE.SUPPORT.INFRA.106` · MUST · skill:spn-infra/implement)
- **`CLUSTER` mirrors the local realization, one engine at a time** (`RULE.SUPPORT.INFRA.108` · MUST · skill:spn-infra/implement)
- **Three labels belong to the grammar and never to a deployment** (`RULE.SUPPORT.INFRA.119` · MUST · skill:spn-infra/implement)
- **The gateway's rate limit store is published beside them** (`RULE.SUPPORT.INFRA.120` · MUST · skill:spn-infra/implement)
- **Each resource family in a world gets one default engine, named `app` and never written, as a database gets its baseline schemas. A declaration lists only what goes beyond it** (`RULE.SUPPORT.INFRA.124` · MUST · skill:spn-infra/implement)
- **A prefix is one word for a platform and two words for a space** (`RULE.SUPPORT.INFRA.127` · MUST · skill:spn-infra/implement)
- **An application deploys because a row grants it, and never because the code exists** (`RULE.SUPPORT.INFRA.128` · MUST · skill:spn-infra/implement)
- **A row carries keys of both kinds, they look alike, and telling them apart is what keeps a review honest** (`RULE.SUPPORT.INFRA.129` · MUST · skill:spn-infra/implement)
- **A deployment's shape decides what it adds, never what it may omit** (`RULE.SUPPORT.INFRA.130` · MUST · skill:spn-infra/implement)
- **Which edge a deployment answers on, which zone it sits in, and whether it stands on the public attack surface at all are one declared fact** (`RULE.SUPPORT.INFRA.131` · MUST · skill:spn-infra/implement)
- **The estate half answers every requirement the foundation states, in writing, in its own repository, and never in prose inside the book** (`RULE.SUPPORT.INFRA.137` · MUST · skill:spn-infra/implement)
- **There is one folder per category, its instances beneath it, and the local realization beside them** (`RULE.SUPPORT.INFRA.138` · MUST · skill:spn-infra/implement)
- **Everything a provider knows lives in its instance** (`RULE.SUPPORT.INFRA.139` · MUST · skill:spn-infra/implement)
- **The local realization fills no category and binds nothing** (`RULE.SUPPORT.INFRA.140` · MUST · skill:spn-infra/implement)
- **A layer an instance has not implemented is absent, and never present as something that accepts a call and does nothing** (`RULE.SUPPORT.INFRA.143` · MUST · skill:spn-infra/implement)
- **Where a rule reaches both realizations it is written once and rendered twice, and never left to a configuration file both read** (`RULE.SUPPORT.INFRA.144` · MUST · skill:spn-infra/implement)
- **The acting role trusts the estate repository's pipeline role by name, and no other principal becomes it** (`RULE.SUPPORT.INFRA.145` · MUST · skill:spn-infra/implement)
- **The deployments layer is applied by the pipeline alone, from a push, by digest** (`RULE.SUPPORT.INFRA.146` · MUST · skill:spn-infra/implement)
- **Domains and mail are declared under `providers` and checked, never built** (`RULE.SUPPORT.INFRA.147` · MUST · skill:spn-infra/implement)
- **A burstable size is refused in production** (`RULE.SUPPORT.INFRA.149` · MUST · skill:spn-infra/implement)
- **The organization owns the catalog, and each platform chooses from it** (`RULE.SUPPORT.INFRA.150` · MUST · skill:spn-infra/implement)
- **An environment's size is the default and the floor** (`RULE.SUPPORT.INFRA.151` · MUST · skill:spn-infra/implement)
- **A deployment is told who it is and where its traces go** (`RULE.SUPPORT.INFRA.154` · MUST · skill:spn-infra/implement)
- **An application is given a module's settings only when its row names the module** (`RULE.SUPPORT.INFRA.157` · MUST · skill:spn-infra/implement)
- **The estate publishes whether an environment is production, and only a non-production one may let a request simulate time** (`RULE.SUPPORT.INFRA.158` · MUST · skill:spn-infra/implement)
- **The edge and the app split a web app's headers: the edge sends transport and framing, and the app sends the content policy** (`RULE.SUPPORT.INFRA.159` · MUST · skill:spn-infra/implement)
- **The prefix says the level, and only `RESOURCE` has two** (`RULE.SUPPORT.INFRA.161` · MUST · skill:spn-infra/implement)
- **The organization keeps its name and a structured legal part** (`RULE.SUPPORT.INFRA.162` · MUST · skill:spn-infra/implement)
- **Each replica is one estate record, `{env}-{host}-database-ro-{n}`, in the private zone** (`RULE.SUPPORT.INFRA.164` · MUST · skill:spn-infra/implement)
- **A size also sets the pool a pod keeps to the database** (`RULE.SUPPORT.INFRA.165` · MUST · skill:spn-infra/implement)
- **Each level also holds a static pair, a public bucket and a private one, and the template writes its `static` block** (`RULE.SUPPORT.INFRA.166` · MUST · skill:spn-infra/implement)
- **An estate lists, at each level, the sites and datasets that deploy copies from a repository into that level's static pair, and a bundle's hosting has no owner** (`RULE.SUPPORT.INFRA.167` · MUST · skill:spn-infra/implement)
- **For its network the organization declares only `home`, one code of its `regions`, and `providers.local.ports { first: 9500, last: 9999 }`, and `infra organization up` stands the rest** (`RULE.SUPPORT.INFRA.168` · MUST · skill:spn-infra/implement)
- **No bucket name takes a random suffix** (`RULE.SUPPORT.INFRA.170` · MUST · skill:spn-infra/implement)
- **A bundle's exposure is a fact of the estate row, never of the bundle: each row says `expose`, `PUBLIC` or `PRIVATE`, and a `PUBLIC` row is refused for a dataset or a site that holds a field classed PII, PHI or RESTRICTED** (`RULE.SUPPORT.INFRA.172` · MUST · skill:spn-infra/implement)
- **The cloud's test verdicts and run reports live in the private static buckets under `private/devex/proving/`, and only the runner's identity writes there** (`RULE.SUPPORT.INFRA.173` · MUST · skill:spn-infra/implement)
- **An estate declares what it runs at three levels, and each level speaks one grammar** (`RULE.SUPPORT.INFRA.176` · MUST · skill:spn-infra/implement)
- **`np` and `prod` are reserved, and no environment's `setup` may take either** (`RULE.SUPPORT.INFRA.177` · MUST · skill:spn-infra/implement)
- **The organization and shared levels stand in the layers that already own their accounts, and only the organization may add a cluster** (`RULE.SUPPORT.INFRA.178` · MUST · skill:spn-infra/implement)
- **A row names its source as `repo`, one of the organization's own repositories, or as `source: { package, version }`, an app SaaS Plane ships, and never both** (`RULE.SUPPORT.INFRA.179` · MUST · skill:spn-infra/implement)
- **An image that speaks the app contract is an app row; an image that does not is wrapped in a module, and which one an image becomes is the partner's choice** (`RULE.SUPPORT.INFRA.180` · MUST · skill:spn-infra/implement)
- **An app row sits in `apps.organization`, `apps.shared` or `apps.environment`, one row shape at every level, and the level decides where the app runs and how it reaches production** (`RULE.SUPPORT.INFRA.181` · MUST · skill:spn-infra/implement)
- **The config tree has a seat for every level an app or a module runs at, and an environment's composition carries its workload's shared facts as globals** (`RULE.SUPPORT.INFRA.182` · MUST · skill:spn-infra/implement)
- **An organization's admission always trusts exactly two signers, its own pipeline and SaaS Plane's release signer, and both are derived, never written** (`RULE.SUPPORT.INFRA.183` · MUST · skill:spn-infra/implement)
- **Only what deploy copies from a repository has a row** (`RULE.SUPPORT.INFRA.184` · MUST · skill:spn-infra/implement)
- **A shared store is read only by the environments of its own workload, and no level reaches across the boundaries the levels draw** (`RULE.SUPPORT.INFRA.185` · MUST · skill:spn-infra/implement)
- **A released version of a dataset or a site is an unchanging snapshot under `{root}/artifacts/{sites,datasets}/{code}/{version}/`, read by its exact version or through the pointer `releases/{env}/{code}`** (`RULE.SUPPORT.INFRA.187` · MUST · skill:spn-infra/implement)
- **A docs, guides or Surface site opts in to a menu of its majors with `"versions": { "keep": 2 }` on its estate row, and deploy writes `versions.json` beside the pointer** (`RULE.SUPPORT.INFRA.188` · MUST · skill:spn-infra/implement)
- **A dataset or a site ships by a bump, a release, a deploy and, when it must, a rollback, and no step of it is a code release** (`RULE.SUPPORT.INFRA.189` · MUST · skill:spn-infra/implement)
- **The organization owns every domain, registered once, and a domain outlives any platform** (`RULE.SUPPORT.INFRA.190` · MUST · skill:spn-infra/implement)
- **The three scopes stand state at three levels, and each level's names carry exactly its own codes** (`RULE.SUPPORT.INFRA.191` · MUST · skill:spn-infra/implement)
