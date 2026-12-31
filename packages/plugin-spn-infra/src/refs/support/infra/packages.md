<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/02-constructs/02-support/05-infra/02-packages.md",
        "seen": "01cd7382"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/02-support/05-infra/02-packages/01-manifests.md",
        "seen": "a79ed12a"
      }
    ]
  }
}
-->

# Estate manifests — quick reference

**Source of truth:** the foundation book's `docs/02-constructs/02-support/05-infra/02-packages.md` and `docs/04-capabilities/02-support/05-infra/02-packages/01-manifests.md`. Read this card as the restatement; the book governs.

## Two files per node

Every estate node is a package. **Find its root by `spn.infra.package.json`; read its type from `src/spn.infra.estate.json`** — never infer either from the folder name (the family-first name is *checked against* the manifest).

```jsonc
// spn.infra.package.json — infra's own package file, at the node root
{ "name": "@spn/infra-platform-dmo",
  "version": "0.11.0",
  "description": "The SaaS Plane Demo platform node — its environments, resource spaces, modules and apps.",
  "author": "SaaS Plane Demo",
  "license": "UNLICENSED" }
```

- `name` is authoritative; the folder is validated against it. Its scope, matched against the org's `packages` lists, routes the publish.
- **`version` is the artifact's semver.** This is the manifest naming a *publishable artifact*, and the bump is a reviewed edit — the bump commit is the reviewed act (see the `release` skill). The file carries no envelope integer and no `release` key: its one version is `version`. A version named to the release is written into it after the gates and before the stage, and the manifest keeps it between releases; a version that is not a semver is refused by name before anything runs (`RULE.SUPPORT.INFRA.068` · MUST · skill:spn-infra/implement).
- `description` · `author` · `license` are the descriptive fields, optional in the tree. With them this file fills a package manifest's slot completely, so **an infra repository carries no `package.json` at all** (`RULE.SUPPORT.INFRA.066` · MUST · skill:spn-infra/implement). One appearing in an estate tree is a defect, not metadata.
- Read by the packaging machinery alone — release and ref-resolution — never by a layer. Position is not part of the type: a node is the same type nested under an organization or alone in a repository, and the nearest `spn.infra.package.json` walking up governs (`RULE.SUPPORT.INFRA.025` · MUST · skill:spn-infra/release).

```jsonc
// src/spn.infra.estate.json — declares a node, publishes nothing; mirrors the kind manifest's shape
{ "mtype": "PLATFORM", "name": "…", … }
```

- **`mtype` opens the file, and that type's own fields sit beside it.** `spn.devex.repo.json` and `spn.apps.kind.json` carry the same shape, a root `mtype` with no `config` block; the `spn:doc` block opens on `id`.
- Keep the declaration under `src/` because **what publishes is source**; a declaration node's `src/` is the manifest alone.

## The four types

| Type | Package name | What it declares | `src/` |
| --- | --- | --- | --- |
| `SUPPORT` | `@saasplane/infra-<group>` — `infra-blueprints` first | `mtype` · `name` — a readable name and nothing else; it builds estates and declares none (`RULE.SUPPORT.INFRA.099` · MUST · skill:spn-infra/release) | `spn.infra.estate.json` + renderings, **seam, then provider, then layer, then step** (`RULE.SUPPORT.INFRA.101` · MUST · skill:spn-infra/release) |
| `ORGANIZATION` | `@{org}/infra-organization` — at most one per repo | `name` · `org` · `blueprint` pin · `packages` · `legal` (`SPOrgLegal`) · `regions` · `providers` (with `domains` and `email`) · the `organization` level of `resources` · `apps` · `modules` · `artifacts` | the manifest alone |
| `PLATFORM` | `@{org}/infra-platform-{spc}` | `org` · `spc` · `name` · `domain` (a code from the organization's `providers.domains`: the `{spd}` every host derives from, never the marketing domain; a platform declares no records) · `owner` · `network` · **declaration**, at two levels: `resources` (`shared` + `environment`, the spaces inside the environment's) · `apps` · `modules` · `artifacts`, each keyed `shared` and `environment` · **realization**: `providers` (scm · cloud environments · local) — DEC.SUPPORT.INFRA.051 | the manifest alone |
| `MODULE` | `@{org}/infra-module-{code}` — **purpose code, never a product** (`idp`, not a vendor name) | `mtype` · `name` — identity only; usage stays on the referencing `modules.{level}` row | `spn.infra.estate.json` + `aws/` + `local/` renderings — a rendering ships iff its folder exists |

Keep `docs/`, `tests/`, `README.md` repo-internal, always. `infra validate` holds every tree to its type's shape. `tests/` holds one folder per tier the node's kind owes — `contract/` always, `unit/` for `SUPPORT` alone, `integration/` for every kind — the folder naming the tier and the file's kind naming the engine; see `blueprints.md` § *What proves an estate change* for the ladder and `02-tests.md` in the foundation for the tree itself.

**The blueprint tree orders seam, then provider, then layer, then step** (`RULE.SUPPORT.INFRA.101` · MUST · skill:spn-infra/release) — `src/{seam}/{provider}/{layer}[/{step}]`:

```text
src/common/                               naming, tags, profiles, config — shared by every layer
src/scm/github/{ground,platform}
src/cloud/aws/{ground,organization,platform,environment,deployments,functions}
```

Provider-innermost would put one provider's folder inside every step, so adding a cloud would touch every path in the tree. Provider-second adds a sibling folder and touches nothing.

## The shapes that get edited

The organization file, the essentials:

```jsonc
{
  "name": "SaaS Plane",                                                             // readable; `org` is a token, not a sentence
  "org": "spn",
  "blueprint": { "package": "@saasplane/infra-blueprints", "version": "0.2.1" },    // verified SUPPORT on fetch
  "packages": { "scopes": { "public": ["saasplane"], "private": ["spn"] },
                "stacks": [{ "code": "TS", "external": [] }], "infra": { "external": [] } },
  "legal": { "legalName": "…", "countryCode": "IN",                                 // SPOrgLegal: the company in law, for provisioning that names it
             "address": { /* SPDataAddress */ }, "registrationNumber": null },       // (a domain's registrant, a certificate); published to no app

  "regions": [{ "code": "in", "networkIndex": 0 }],                                 // R — appended forever, never reused
  "providers": { "domains": [{ "code": "company", "domain": "example.com",          // every domain, registered once, by code
                               "mtype": "AWS_ROUTE53", "records": [] }],
                 "email": { "mtype": "GOOGLE_WORKSPACE", "domain": "company" },     // every account address derives from its domain
                 "scm": { "mtype": "GITHUB", "org": "saasplane" },                  // the one account every platform's repositories live under
                 "cloud": { "mtype": "AWS", "home": "in",
                            "regions": [{ "code": "in", "region": "ap-south-1" }],  // the ONLY place a provider region is spelled
                            "sizes": null },
                 "local": {} },
  // the organization level: the four lists, each keyed by its level
  "resources": { "organization": { "static": { "public":  { "lifecycle": [] },        // written by the template; validate refuses a level without it
                                               "private": { "lifecycle": [] } } } },  // a database is added only for a need, with its schemas
  "apps":      { "organization": [] },        // the first organization app stands the organization cluster and {org}-obs
  "modules":   { "organization": [] },        // org-scoped lifecycle plug-ins
  "artifacts": { "organization": { "sites": [], "datasets": [] } }   // what deploy copies from a repository into the static pair
}
```

**You write choices and never an identifier; one shape of provider resource name is spared** (`RULE.SUPPORT.INFRA.123` · MUST · skill:spn-infra/release). An identifier a provider assigned is discovered by a tool holding the credential, and a value copied out of a console into a declaration is a defect. The spared shape is S3's resource-name form with an empty region and an empty account, which names only a bucket the same file already names and is how MinIO, which borrows S3's policy language, must name a resource. Every other provider resource name, and any name carrying a region or an account, stays refused at every path.

The platform file, part by part (manifest grammar laws — DEC.SUPPORT.INFRA.050/051). A platform declares `org` beside `spc`, so it states its own full `{org}-{spc}` coordinate, and `resolveFrom` refuses, by name and before anything renders, a coupling whose platform `org` differs from the resolved organization's. **`domain` is the platform's home** — a code naming one of the organization's `providers.domains`, whose domain is the `{spd}` every host derives from; the organization registers every domain and owns its records. **`owner`** is the platform owner as infra knows them — `email` alone, where every alert goes. The platform service seeds its own owner at its first run, from its `PLATFORM_SEED_OWNER_*` keys, and the estate publishes no other name of the owner. The email MUST be deliverable, on the organization's mail domain or on a domain whose declaration carries MX (`RULE.SUPPORT.INFRA.093` · MUST · skill:spn-infra/release). **`network` carries two facts** (`RULE.SUPPORT.INFRA.100` · MUST · skill:spn-infra/implement): `index`, the platform's slot in the cloud address plan, appended forever, which says nothing about local ports; and `operatorCidrs`, the ranges an operator of this platform arrives from — admitted, never created. It sits on the platform because one organization may run several, and the answer does not change between an environment and its sibling. **declaration vs realization** — `resources` · `apps` · `modules` say what the platform *is*; `providers` say where it *runs*. `resources.environment` names the total four: database · cache · queue · storage — secrets never declared, every environment has one — beside the environment's `static` pair. Inside it `resources.environment.spaces[]` holds per-need data worlds: `code` names the space and follows the platform's code in every published name (`{SPC}_{SPACE}_`) · families each optional · db declares `schemas` `{name, isDedicated}` rows and `users` `[{group, purposes, schemas}]` grants. `apps.environment[]` rows sit at the root of the file, and `apps.shared[]` rows take the same shape (`kindCode` — claim ∧ grant · `repo` or `source: { package, version }`, exactly one · optional **bindings**: **`space`** (which space holds its data; absent = the environment resources), **`hasPlatformSettings`** (`true` only, only on a row that names a space: the platform's settings beside the space's; refused on a row with no `space`, on a web app, and as `false` — RULE.SUPPORT.INFRA.113) and **`domain`** (required: a code from the organization's domains; the app's hosts root there) · optional **`isLocalOnly`** (the app stands on a laptop only, and the cloud leaves it out) · optional **`grants`**, the cloud services the runtime may call as itself, from the closed list `SPInfraEstateAppGrantType`: `SEAL` (the key for stored secrets, RULE.SUPPORT.INFRA.109), `EDGE` (tenant custom domains, for the app that owns identity) and `STATIC_READ` (read the organization's artifact folders, write nothing, RULE.SUPPORT.INFRA.166); absent = none, a value outside the list is refused, and a grant is not restricted by `space` — RULE.SUPPORT.INFRA.110 · optional **`framedBy`**, `NONE` (absent) or `PLATFORM`: a web host of an app whose row says `PLATFORM` answers `frame-ancestors https://*.{spd}`, every other host answers `'none'`, and a host on a service domain or a customer's own domain answers `'none'` whatever the row says — RULE.SUPPORT.INFRA.121 · `deployments[]`). `environments[]` rows sit under `providers.cloud` (`setup` free text — nothing derives from it · `region` · `networkIndex` append-only · `workload` `PROD|NP` · `size` — `XS` and `SM` are refused under `PROD`, so a production environment sits at `MD` or above · `hosting` — `CLUSTER` refused under `PROD` · `deploy` trigger; no key declares the web firewall, which the blueprint builds on every cluster's public load balancer, RULE.SUPPORT.INFRA.117); an environment declares **neither `env` nor the provider's region string** (`RULE.SUPPORT.INFRA.098` · MUST · skill:spn-infra/implement). `providers.local` mirrors the declaration **thing-first**: `domains` joined by code · `ports: { first, last }`, the five hundred local ports the platform owns (`first` a multiple of 500, `last` = `first + 499`), both ends written (`RULE.SUPPORT.INFRA.062` · MUST · skill:spn-infra/implement) · `resources.environment` ports, with `spaces` inside it, and `modules` as **maps keyed by declared code**. Declare in arrays, realize in maps; an orphan key is a validate ERROR, and absent = derived. **One fact once**: realizations carry no `mtype` — the declared engine selects the realization schema.

**Every deployment declares four facts, and exposure is one of them** (`RULE.SUPPORT.INFRA.103` · GUIDE). The base carries `mtype` (`API` · `WEB` · `PROCESSOR`), a mandatory `deploymentCode` — the token that distinguishes one deployment of an application from another in every name and every config path — `ns`, and `expose` (`PUBLIC` · `PRIVATE` · `INTERNAL`). The namespace is the **ceiling** rather than the source: a `plt` or `vnd` deployment claiming `PUBLIC` is refused at resolve, and a processor is refused anything but `INTERNAL`. An API adds `port` · `healthPort` · `remotePort` (null serves no contract to other services; always private whatever `expose` says; at most one deployment of an app declares it — RULE.SUPPORT.INFRA.114) · `hasWebsocket` · `scale` · `subdomains` · `gateway` (`rateLimit` · `timeoutSeconds` · `maxBodyMegabytes`, each left out takes the gateway's default; refused on a deployment with no route — RULE.SUPPORT.INFRA.116; `rateLimit.windowSeconds` is `1`, `60`, `3600` or `86400` and any other number is refused — RULE.SUPPORT.INFRA.118); no label in `subdomains` is `gateway`, is `workspace-static` or ends `-remote`, because the first is each gateway's own host, the second the local workspace host and the third an application's remote port at `{env}-{app}-remote.internal.{spd}` — RULE.SUPPORT.INFRA.119; a web deployment adds `port` (null where nothing listens) and `subdomains`. Every declared port sits inside the platform's `providers.local.ports` range, in its own part of it — an API at `+100`–`149`, its `healthPort` fifty above, its `remotePort` a hundred above, a web app at `+300`–`399` — and `infra validate` refuses a port outside the range, a port in the wrong part, and two platforms whose ranges overlap (`RULE.SUPPORT.INFRA.062` · MUST · skill:spn-infra/implement). A publicly exposed web deployment is a bundle and stands no workload; a privately exposed one is a process and needs one.

A module row, in `modules.environment` (or `modules.shared`, `modules.organization`):

```jsonc
{ "code": "idp", "layer": "ENVIRONMENT", "after": "compute",
  "source": { "package": "./packages/infra-module-idp", "version": null },  // a locator — see below
  "hosting": null,                            // null = follow the environment; a pin needs both renderings
  "config": {} }                              // the module defines its variables; this row values them
```

## Three levels, one grammar

**Both files declare by level, and the four lists speak one grammar at every level** (`RULE.SUPPORT.INFRA.176` · MUST · skill:spn-infra/implement). The organization's file holds the `organization` level; a platform's file holds the `shared` and `environment` levels. A level holds only what it needs, and anything not declared is not created.

| List | Organization | Shared, once for each workload (`np`, `prod`) | Environment |
| --- | --- | --- | --- |
| `resources` | `resources.organization`: `static`, and a `database` when declared | `resources.shared`: `static`, and a `database` when declared | `resources.environment`: the four engines, total, with `static` and `spaces[]` |
| `apps` | `apps.organization` | `apps.shared` | `apps.environment` |
| `modules` | `modules.organization` | `modules.shared` | `modules.environment`, each row with `layer` and `after` |
| `artifacts` | `artifacts.organization.sites` and `.datasets` | `artifacts.shared.sites` and `.datasets` | `artifacts.environment.sites` and `.datasets` |
| names lead with | `{org}-` | `{org}-{spc}-{workload}-` | `{org}-{spc}-{env}-` |

- **The template writes each level's `static` block**, and `infra validate` refuses a level without one; every other family is added only for a need. The shared level and the organization stand in the organization's home region (`providers.cloud.home`), so **a platform carries no `region`**.
- **`np` and `prod` are reserved** (`RULE.SUPPORT.INFRA.177` · MUST · skill:spn-infra/implement): no environment's `setup` takes either, because in a name the two words mean a shared level (`spn-dmo-np-s3-static`, `np-dmo-static.{spd}`).
- **An app row names its source one way, never both** (`RULE.SUPPORT.INFRA.179` · MUST · skill:spn-infra/implement): `repo`, one of the organization's own repositories, built and deployed by its pipeline; or `source: { package, version }`, an app SaaS Plane ships (`DSETS`, `DSETW`, `ARTFW`, `SMPLS`), pulled from SaaS Plane's registry by version — the partner's form; SaaS Plane's own estate names these apps by `repo`, since it builds them. `infra validate` reads the shipped app's manifest for that version and checks the row against it. Shipped kind codes are reserved to the repository that defines them. Every row carries the required `domain`: an organization app binds the company domain, and a shared or an environment app binds `{spd}` unless its `domain` names another of the organization's domains (`apps.md` § *The row*). **`artifacts` carries no `renderer`**: the renderer `ARTFW` is an `apps.environment` row with `source`.
- **An image no repository of yours builds, and that does not speak the app contract, is a module, never an app row** — the partner's choice per image (`infra-module-<purpose>`, the image pinned by digest, `vnd` namespace; see `modules.md`).
- **Data kept in storage or in the dataset service has no row.** `artifacts.{level}.datasets` lists only a dataset deploy copies from a repository by version; a reader names any other in its own env file.

**An earlier estate file reads into this form one key at a time.** One script rewrites a file; no alias of an earlier key is kept, and `infra validate` refuses an earlier key by naming the one that replaced it.

| Earlier key | Key |
| --- | --- |
| `resources.platform` | `resources.environment`, with the same engines |
| `resources.spaces` | `resources.environment.spaces` |
| `apps: [ … ]`, `modules: [ … ]` on a platform | `apps.environment`, `modules.environment`, the same rows |
| `modules: [ … ]` on the organization | `modules.organization` |
| `artifacts.deployments` | `.sites` and `.datasets` of `artifacts.organization` or `artifacts.environment`, each row in the list its kind names |
| `artifacts.renderer` | an `apps.environment` row for `ARTFW` with `source: { package, version }` |
| `providers.local.resources.platform`, `.spaces` | `providers.local.resources.environment`, with `spaces` inside it |
| a site or dataset `code` such as `docs` | a code that leads with its level's codes, such as `spn-foundation-docs` |

## Locator rules

- **Every package reference is role-keyed `{ package, version }`, scoped.** `@saasplane/*` is what SaaS Plane ships; `@{org}/*` is the org's own.
- **`@`-prefixed = published; semver required.** Anything else is a **path** (a sibling in the estate repo, while iterating) — `version` is ignored and written `null`. There is no `file:` prefix, no environment-variable override, and no hand-copied package.
- **A blueprint pins no modules.** Every organization's `modules.organization` starts empty, and the blueprint library declares how a module attaches, never which modules exist (`RULE.SUPPORT.INFRA.073` · MUST · skill:spn-infra/release).
- **A consumer resolves the blueprint its organization node's pin names**, never the working tree beside it, so a blueprint change is unreachable until the organization is released carrying the new pin, and the release is the last step of the change.
- **A shipped app's row is a reference too:** `source: { package, version }` on an `apps.{level}` row names an app SaaS Plane ships, always `@saasplane/*` and a semver, and the deploy pulls its image by that version (§ *Three levels, one grammar*).
- References verify by type on fetch: the org's `blueprint` against `SUPPORT`, a `modules.{level}[].source` against `MODULE`. A fetched type contradicting its role key refuses before anything renders.
- **A path ref resolves only where the sibling checkout exists** — every machine in the standard workspace layout, and deliberately not CI. The day a pipeline needs the pin is the day it gets published. An apply fetches the published version and applies *that*, never a checkout.
- Scoped refs resolve **the cloud pair when bound, else the machine store, else refused by name**; a local pin names the store outright, so a bound workspace never shadows it (decision 52-local-store-d2). A release publishes to the registry pair, and a local release goes to the machine store (`RULE.SUPPORT.INFRA.067` · MUST · skill:spn-infra/implement): `infra release --local` stages the dist into `~/.saasplane/state/store/<org>/estate/<name>/<version>/` with its `release.json`, the one machine store every stack shares, and the result says plainly that nothing left the machine. A staged artifact is not a published one, and a version already present never changes, in the store too. A release dry run lists every refusal, and a publish on the commit of a green dry run shows its verdict again; `--run-gates` runs the tests anyway.

## The artifact

`dist/` = `spn.infra.package.json` + `src/**`, nothing else — staged by the build, published whole. **Packing is structural, never declared**: what `src/` lacks, the artifact lacks. Documentation never ships, and **dist/ is never hand-edited** (the plugin's hook denies it).
