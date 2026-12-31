<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/04-capabilities/02-support/05-infra/01-shape/02-coordinates.md",
        "seen": "40866481"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/02-support/05-infra/06-modules/02-config.md",
        "section": "The published vocabulary",
        "seen": "4a4d621f"
      },
      {
        "path": "spn-foundation/docs/02-constructs/02-support/05-infra/06-modules.md",
        "section": "The rungs",
        "seen": "88803e82"
      }
    ]
  }
}
-->

# Names, DNS and the published vocabulary — quick reference

**Source of truth:** the foundation's `docs/04-capabilities/02-support/05-infra/01-shape/02-coordinates.md`, `docs/04-capabilities/02-support/05-infra/06-modules/02-config.md` and `docs/02-constructs/02-support/05-infra/06-modules.md`. Read this card as a restatement; the book governs. Examples use SPN Demo — org `spn`, platform `dmo`, domain `spndemo.app` — the only sample platform.

**Compose every name from coordinates; a name that cannot be composed is a defect.** Nothing is ever derived from a setup name — `{env}` = `{region}-{setup}` is a label; posture comes from `{workload}` (`PROD` · `NP`) alone. The provider's own region is a **mapping on the cloud entry, never a coordinate**.

## The resource name grammar

```text
{org}[-{spc}][-{workload}|-{env}]-{noun}      coordinates in scope order, the noun last
```

**Each level's names carry exactly its own codes** (`RULE.SUPPORT.INFRA.191` · MUST · skill:spn-infra/implement): the organization's lead with `{org}-` (`spn-s3-static`, `spn-rds-main`, `spn-obs`); a platform's shared level, stood once for each workload, leads with `{org}-{spc}-{workload}-`, the workload lowercased to `np` or `prod` in place of an environment (`spn-dmo-np-s3-static`, `spn-dmo-prod-rds-main`); an environment leads with `{org}-{spc}-{env}-` (`spn-dmo-in-dev-s3-static`). **`np` and `prod` are reserved** (`RULE.SUPPORT.INFRA.177` · MUST · skill:spn-infra/implement): no environment's `setup` takes either, so a reader of `np-dmo-static` never has to open the declaration to tell a shared level from an environment. A shared or organization name that carries an `{env}` is a defect: the level's state would be lost or copied when that environment is replaced.

1. Put coordinates in scope order, the noun last.
2. A name carries the coordinates of its **sharing boundary** — nothing more, nothing less.
3. Use typed separators: `-` joins coordinates, `_` joins data-plane tokens, `/` nests. The substrate picks the rendering; coordinates and order never change.
4. A coordinate drops **only inside a sealed substrate** (namespace, broker, database interior). A cloud account is not sealed — cloud resources always carry full coordinates.

Worked examples: network `spn-dmo-in-dev` · NP cluster `spn-dmo-np-in` · bucket `spn-dmo-in-live-s3-app` (every bucket composes `…-s3-{name}`: the default store's word is `app`, a named store takes its own, such as `ledger`, and the static pair is `static` and `static-private`; the word is derived, never typed) · KMS alias `spn-dmo-in-live`. More of them: IAM role `spn-dmo-in-dev-splt` · log group `/spn-dmo-in-dev/prd/splt` · registry pair `spn-infra-public|-private`. Note the governance seats: `spn-mgmt` · `spn-internal-cc` · `spn-internal-log` · `spn-internal-audit`.

**A namespace is the sealed substrate rule 4 names, so it drops `{env}` entirely — plain `{ns}`, never `{env}-{ns}`.** One cluster per environment already seals it, so the coordinate would be redundant rather than merely dropped: `prd` · `plt` · `vnd`, never `in-dev-prd`. A `CLUSTER`-hosted engine inside that namespace is one `StatefulSet` and one `Service`, named `{world}-{family}` — `dmo-database` · `sas-cache` · `dmo-storage` — because a world holds its own engines and the name already carries it.

## The DNS grammar — uniform `{env}`, no bare hostnames ever

```text
internal service   {env}-{ns}-{app}-{stype}.internal.{domain}
engine records     {env}-{world}-{engine}.internal.{spd}   database · cache · queue, the family's default engine — low TTL
named engine       {env}-{world}-{engine}-{name}.internal.{spd}   a cache or a broker the world declares beside its default, such as cache-throttle
consumer app       {env}-{app}.{domain}         every environment — PROD included
remote port        {env}-{app}-remote.internal.{spd}   {app} = the application's kindCode — the platform's private zone, always
gateway            {env}-gateway.{spd} · {env}-gateway.internal.{spd}   each gateway's own host; a route's host points at it
module services    {env}-{module}-{service}.{spd}   the estate owns the namespace; the module names its services
store              {env}-{world}-storage-{store}.{spd}   a store's public root, the default store's being storage-app; locally {world}-storage-app.lc-{domain}
environment static {env}-{spc}-static.{spd} · {env}-{spc}-static.internal.{spd}   the environment's static pair: the CDN, and the internal load balancer
shared static      {workload}-{spc}-static.{spd} · {workload}-{spc}-static.internal.{spd}   a shared level's static pair, {workload} = np or prod
organization static static.{company domain} · static.internal.{company domain}   the organization's static pair
shared app         {workload}-{subdomain}.{domain} · {workload}-{subdomain}.internal.{domain}   an apps.shared deployment, one copy for each workload
organization app   {subdomain}.{domain} · {subdomain}.internal.{domain}   an apps.organization deployment; the organization has one copy
storage API        {env}-{world}-storage.{spd}  CLUSTER only — the engine's S3 API, a route on a gateway, TLS from the zone wildcard
tenant             {env}-{tenant}.{spd}         canonical; a pretty name is a site entry; a route, never a record
custom domain      customer-owned               outside the zone, its own certificate
```

- **`{domain}` is the zone an app's row binds, by its required `domain` code**: an organization app binds the company domain; a shared or an environment app binds `{spd}` unless its row's `domain` names another of the organization's domains. Engine records, the store host and the storage API belong to a **world**, and a world has no domain: they stay on `{spd}` however many service domains the platform declares.
- **Every declared domain stands a public zone `{domain}` and a private zone `internal.{domain}`, and the private zone is always a child name — never the apex** (`RULE.SUPPORT.INFRA.086` · MUST · skill:spn-infra/implement). A private zone takes precedence for its whole namespace inside every network it joins, so a private zone on the apex would make the platform's own public hosts unresolvable from inside the cluster.
- **One world-marking rule covers every service hostname class** (`RULE.SUPPORT.INFRA.052` · MUST · skill:spn-infra/implement): the world token is the platform's `{spc}`, a space's `{spc}-{space}`, or a module's code — **no unmarked default world exists**. A space that stands its own engine gets its own records (`in-dev-dmo-sas-database…`), which is why unmarked records would be ambiguous, not merely inconsistent. The world token always matches the key prefix of the facts carrying the hostname.
- **Locally** (`RULE.SUPPORT.INFRA.079` · MUST · skill:spn-infra/implement): `{world}-{service}.{lc-domain}` for every service, engines included — `dmo-storage-app` · `dmo-sas-storage-app` · `idp-auth` · `dmo-database.lc-spndemo.app:9000` · `dmo-sas-cache.lc-spndemo.app:9011`. The machine's resolver answers the host with `127.0.0.1`, so nothing is proxied and no engine protocol is intercepted. The port still tells transports apart, and the hostname carries the world. Each port comes from the five hundred the platform declares (`RULE.SUPPORT.INFRA.062` · MUST · skill:spn-infra/implement); see `../providers/local/04-addressing.md`. Server certificates are minted per `{world}-{family}`, so an engine presents a certificate for the name you dial.
- **A module is addressed like an application**: its row's code is the purpose word, and it answers at `{env}-{code}.internal.{spd}` in an environment, `{code}.internal.{spd}` for a platform and `{code}.internal.{company domain}` for the organization; a further surface is `{code}-{surface}` in the same places. Locally its compose project is `{org}-{spc}-mod-{code}` and its main address `{code}.{local domain}`.
- **Module namespaces are validated** (`RULE.SUPPORT.INFRA.056` · MUST · skill:spn-infra/implement): no kindCode may equal a declared module code or begin with one plus a hyphen.
- **Three labels belong to the grammar and never to a deployment** (`RULE.SUPPORT.INFRA.119` · MUST · skill:spn-infra/implement): `gateway`, which is each gateway's own host, any label that ends `-remote`, which is an application's remote port, and `workspace-static`, the local workspace host, reserved as `static` and `{world}-static` are. `spnutils infra validate` refuses a deployment whose `subdomains` hold any of them, and names the row; the blueprint refuses a deployment label `gateway` as well, because it would take the record every route's host points at.
- **Engine records**: the environment apply writes them into the private zone, pointing at whatever the hosting rendered. Use these names in published endpoint facts, **never provider hostnames** — an engine swap flips a record, and every consumer follows.
- **An organization or shared app follows the same flat grammar**: `datasets.{company domain}` for the organization's dataset service, `np-datasets.{spd}` for a platform's shared one. A label is checked against every level's hosts at once, so an organization app's `datasets` and an environment's `{env}-datasets` never meet. The organization's internal network has no public entry until a `PUBLIC` organization app is declared, and that declaration adds one.
- **PROD keeps `{env}` like every environment.** A bare name never exists as grammar, so published facts, config documents and minted URLs are env-pinned always.
- One single-level wildcard per zone covers every present and future name — adding an environment, app, space, or module service never issues a certificate. Adding a service domain issues exactly that domain's own pair.

## The published vocabulary — one format, in the shape the app opens (RULE.SUPPORT.INFRA.043)

Written by blueprints into each **resource world's own seat**. **Every configuration rung ends in the same leaf segment, `vars`** (`RULE.SUPPORT.INFRA.054` · MUST · skill:spn-infra/implement) — the platform world at `/environments/{env}/vars`, a space at `/environments/{env}/spaces/{code}/vars`, a module's private seat at `/environments/{env}/modules/{code}/vars` (a platform-scope module's at `/platform/modules/{code}/vars`, an organization-scope one's at `/organization/modules/{code}/vars`), with `/organization/vars`, `/platform/vars` and the workload's `/shared/{workload}/vars` above them. **A deployment is given a module's seat only when its application's row names the module** (`RULE.SUPPORT.INFRA.157` · MUST · skill:spn-infra/implement), in the order organization, platform, environment, each after its own level's settings. The app plane — `/environments/{env}/apps/{app}/vars` and one seat per deployment beneath it at `/environments/{env}/apps/{app}/deployments/{deployment}/vars` — is dev-authored (`RULE.SUPPORT.INFRA.054` · MUST · skill:spn-infra/implement). Identity facts flat; resources as connection blocks the support shell reads directly. **Plus each installed module's purpose code** — `DMO_IDP_URL` names the purpose as the environment stands it, never the product that renders it.

```text
{APP}_DEPLOYMENT_CODE                               which running shape of the app this is (`api`, `processor`, `web`), its row's deploymentCode: rendered, never authored in a seat; on a laptop the app's env file carries a copy, checked by `infra app up`. `{APP}_DEPLOYMENT_PLATFORM` is rendered beside it
{APP}_DEPLOYMENT_SPACE                              the resource space the deployment's app is bound to; blank for the platform's world — rendered, never authored (`RULE.SUPPORT.INFRA.154` · MUST · skill:spn-infra/implement)
{APP}_DEPLOYMENT_VERSION                            what is running: the commit on a push, the tag on a promotion; blank on a laptop
{SPC}_PLATFORM_OBSERVABILITY_TRACES_ENDPOINT        the OTLP/HTTP address of the collector in the deployment's own cluster, published in each environment's store by the platform's world; on a laptop it points at the local observability module when it runs
{SPC}_PLATFORM_*                                    {SPC}_PLATFORM_CODE · _NAME · _DOMAIN · _ENV · _WORKLOAD (`PROD` or `NP`, derived from the environment's declared workload) · _APPS_{APP}_SUBDOMAIN · _OWNER_EMAIL (the owner's email alone: the estate publishes no legal fact and no other name of the owner; an app seeds its own, from `{PLATFORM}_SEED_*` keys)
{SPC}_RESOURCE_{FAM}_{WORLD}_ENDPOINTS              per connection block (RULE.SUPPORT.INFRA.055): DB_APP · DB_MIGRATION ·
                                                    DB_{SCHEMA} · CACHE_{NAME} · QUEUE_{NAME} · STORAGE_{NAME}
                                                    (one block per engine, `APP` the default; the default store and a `PUBLIC` store add _PUBLIC_ENDPOINTS; the static pairs publish {SPC}_PLATFORM_STATIC_… and {SPC}_ORGANIZATION_STATIC_…)
{SPC}_RESOURCE_{FAM}_{WORLD}_PROVIDER               connection worlds: APP everywhere (`app` is the one reserved engine name); db adds MIGRATION + one {SCHEMA} block per custom schema
{SPC}_RESOURCE_{FAM}_{WORLD}_{PROVIDER}_{FACT}      e.g. DMO_RESOURCE_DB_APP_POSTGRESQL_HOST · _SCHEMAS · _USER_RW
{SPC}_{MODULE}_{FACT}                               module boundary fact, plain half — DMO_IDP_URL
{SPC}_{MODULE}_{APP}_{FACT}                         per-consumer minted pair, secret half — DMO_IDP_SPLT_CLIENT_ID (RULE.SUPPORT.INFRA.057)
```

**Two senses of "world", ruled** (glossary). The **connection world** is the `{WORLD}` token above — APP · MIGRATION · {SCHEMA}, what a connection opens. The **resource world** is the prefix/hostname token — `{spc}` · space code · module code, who owns the engines. A space's family publishes under the space's own prefix, which is the platform's code and then the space's (`DMO_SAS_RESOURCE_DB_*` for the space `sas` of `dmo`, `RULE.SUPPORT.INFRA.112`), same format, its seat's path.

Pairs per purpose the engine stands — db and queue `USER_RW`/`_RO`/`_MIGRATION`, cache `RW`/`RO`. Values are `{group}_{purpose}` full-word: `app_rw` · `app_ro` · `app_migration`, the migration block `migration_*`, a dedicated schema `{schema}_*`. Which pair a connection opens is the service's choice at boot. `ADM` is ledger-held, published to no application. Storage adds `PUBLIC_ENDPOINTS` (the public read path — the access class, never `CDN`-spelled). The seal block (`RULE.SUPPORT.INFRA.109` · MUST · skill:spn-infra/implement) carries `{SPC}_RESOURCE_SEAL_APP_PROVIDER` and `_{PROVIDER}_KEY_ID` and nothing else: the key id is plain and read from the cloud by the apply, no pair and no `ENDPOINTS` publish, and locally the block is the selector alone, `LOCAL`. A block whose engine's certificate the estate issued also names the authority it chains to (`RULE.SUPPORT.INFRA.126` · MUST · skill:spn-infra/implement): `_POSTGRESQL_SSL_CA_FILE`, `_REDIS_TLS_CA_FILE` and `_KAFKA_SSL_CA_FILE`, each beside its family's `_SSL` or `_TLS` key and holding a path inside the pod, `/var/run/secrets/spn/engines-ca/ca.pem`. They publish under `CLUSTER` and none under `MANAGED`, because the provider's certificates chain to an authority the client already trusts. `SEAL` is one of the `connections` tokens, and an application whose estate row lists the `SEAL` grant receives the block (`RULE.SUPPORT.INFRA.110` · MUST · skill:spn-infra/implement).

- A published key never spells a product, a rendering, an app token, or a module of the code that reads it (`RULE.SUPPORT.INFRA.111` · MUST · check:subjects): the tenant edge's facts publish as `{SPC}_PLATFORM_EDGE_*`, and the identity module reads its own `{APP}_IAM_EDGE_*`, under the code of the app that mounts it. A key that would repeat identically in every environment's rung belongs one rung up. A key a machine wants to write into the app plane belongs in a rung above, under a grammar name.
- **A published fact is always a literal**; only dev-authored app-plane values carry `${…}` references — one direction, one pass, unknown references refuse by name. A published endpoint is **write-once**.

## Tags — the queryable rendering of the coordinates

Stamped as provider default-tags from the declaration, never hand-typed; **creation without the full set denies**. Write keys PascalCase, values lowercase declared facts — never a secret, never a person:

`Name` · `Org` · `Platform` · `Environment` · `Region` · `Setup` · `Workload` · `Ns` · `App` (the owning unit — a kindCode, or a module code in `vnd`) · `Layer` · `Category` · `DataClass`
