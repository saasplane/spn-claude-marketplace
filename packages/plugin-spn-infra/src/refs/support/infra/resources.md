<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/02-constructs/02-support/05-infra/04-resources.md",
        "seen": "1a9758d9"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/02-support/05-infra/04-resources/",
        "seen": "d822c20a"
      }
    ]
  }
}
-->

# Estate resources — what a node may declare, and what an app never asks for

**Source of truth:** the foundation book's `docs/02-constructs/02-support/05-infra/04-resources.md` and `docs/04-capabilities/02-support/05-infra/04-resources/`. Read this card as the restatement; the book governs.

## Three levels, one grammar

**Resources are declared at three levels, each keyed by its level** (`RULE.SUPPORT.INFRA.176` · MUST · skill:spn-infra/implement). The organization's file holds `resources.organization`; a platform's holds `resources.shared` and `resources.environment`, with the spaces inside the environment's. Anything not declared is not created.

| | Organization | Shared (once per workload) | Environment | Space |
| --- | --- | --- | --- | --- |
| declared in | `resources.organization` | `resources.shared` | `resources.environment` | `resources.environment.spaces[]` |
| stood | once, in the home region (`providers.cloud.home`) | once for each workload that has an environment, `np` and `prod`, in the home region | in every environment | in its environment |
| static pair | `{org}-s3-static[-private]` | `{org}-{spc}-{workload}-s3-static[-private]` | `{org}-{spc}-{env}-s3-static[-private]` | — |
| database | only when declared: `{org}-rds-main` | only when declared: `{org}-{spc}-{workload}-rds-main` | always, total with the other three engines | when the space declares one |
| baseline schemas | `migration` | `migration` | `migration`, `platform`, `product` | `migration` |
| key prefix | `{ORG}_` | `{SPC}_SHARED_` | `{SPC}_` | `{SPC}_{SPACE}_` |
| read by | the organization's apps and modules | the environments of that workload alone; an app adds the shared keys in its env file | that environment | rows with `space` |

The three levels stand in the accounts and clusters the estate already has; only the organization ever adds a cluster:

```text
level         account                            cluster                                  holds
────────────  ─────────────────────────────────  ───────────────────────────────────────  ─────────────────────────────────────────
organization  its internal account, home region  {org}-internal-{region} and {org}-obs,   static pair · database if declared ·
                                                 only with the first org app or module    apps.organization · modules.organization
shared np     {org}-{spc}-np, home region        the non-production cluster               np static pair · database if declared ·
                                                 (none of its own)                        apps.shared np copies
shared prod   {org}-{spc}-prod, home region      a production environment's cluster       prod static pair · database if declared ·
                                                 in the home region (none of its own)     apps.shared prod copies
environment   its workload's account             NP: the shared non-production cluster ·  static pair · engines · spaces ·
                                                 PROD: the environment's own              apps.environment
```

Read it down the cluster column: every level but the organization runs on a cluster a workload already pays for, so a shared level costs its pods and its pair, and a fresh organization costs no compute until its first app.

- **Each level's keys carry their own prefix.** An organization app reads `{ORG}_…` keys (`SPN_…` for SaaS Plane's). A platform's settings that point at the organization's static pair use `{SPC}_ORGANIZATION_STATIC_…`. The shared prefix `{SPC}_SHARED_…` resolves through each environment's composition to that environment's own workload's shared level, so one key name serves `np` and `prod`.
- **The template writes each level's `static` block**, and `infra validate` refuses a level without one; a database or any other family is added only for a need.
- **Boundaries hold** (`RULE.SUPPORT.INFRA.185` · MUST · skill:spn-infra/implement). The organization never routes to a platform; platforms share nothing; `NP` never writes into `PROD`; each environment keeps its own keys, roles and database; a shared store is read only by the environments of its own workload.
- **Hosting at the shared level:** under `np` with `CLUSTER` environments the shared database runs as pods in a `shared` namespace of the NP cluster, otherwise it is managed; under `prod` it is managed. The shared level adds no cluster.
- **Locally** every level stands on the machine: the organization's static pair on its own MinIO, a shared level's on the platform's, and a declared organization or shared database as a database of its own on the machine's Postgres, with no new port.

## What a resource is

A resource is a backing service that holds state: a database, a cache, a queue, or object storage. A running process can be restarted; a lost row cannot — that is why the estate treats resources differently from everything else it stands up.

**A platform declares which engine fills each family, and at what version — that is the whole ask.** The four engine families are the **platform baseline, total by contract**: every family is present, and no application selects among them (decision `DEC.SUPPORT.INFRA.050`). Declaring an engine buys its **baseline interior** — the invariant SaaS Plane ships with the blueprint: the role architecture and its per-application factory, the access model, the disabled default users, the naming policy. That interior versions with the blueprint pin and is identical on a laptop and in the cloud.

| Type (one family per key on `SPInfraEstateResourcesEnvironment`) | The estate supplies | The app's derived share |
| --- | --- | --- |
| `DATABASE` | the server; the platform, product and migration schemas; the default role groups | a role set at its own coordinate; its migrations own its DDL |
| `CACHE` | one instance, one logical database, read-write and read-only groups | a key prefix at its own coordinate |
| `QUEUE` | a broker, auto-create off | topics `{owner}-{noun}`, created by its own migrations |
| `STORAGE` | the default store `app`, a bucket private with no exception | an area for each module code under a root of the default store (`private/<module>/…`); documents through the one document system, never a key prefix |

**The secret store is on no row, because nobody declares it — every environment has one, so asking for it would be asking for something already there.** The set of four is closed and total: a fifth engine is a contract change, exactly the ceremony a baseline set should demand. Two more families are decided and not built yet (`RULE.SUPPORT.INFRA.163` · MUST · skill:spn-infra/implement): a columnar analytics store, ClickHouse by default, and a search engine, OpenSearch by default. Each is stood like the database, its default engine named `app` and never written, its tables or indexes carrying the module's prefix, with a restore proof and an owner's rebuild; an app never names an engine and reads through the stack's search and warehouse providers. They land in the estate's repositories with the next change to them, and the planned Search and Analytics platform modules are what will read them.

**An environment also stands a key for stored secrets, and nobody declares that either** (`RULE.SUPPORT.INFRA.109` · MUST · skill:spn-infra/implement). A product stores some secrets it must read back, such as a provider key an organization brings, and its service encrypts each one before it saves the row. That needs a master key held where the data is not, so the environment's blueprint creates one in each environment, at apply. **It is a key of its own** — not the key that encrypts the engines' data, so reading the data and opening a stored secret are two separate rights. **It carries a policy of its own**: only the role of an application whose row lists the `SEAL` grant may use it; the role that provisions the account may not, and no database role can. **It is one for each environment** — the platform and its spaces share it, so an application in a space that lists the grant seals with the same key. **The declaration gains nothing for it** — no row to write and no engine family to name. **The key service renews it every year.** The key is built and released in the blueprints. It has not been stood on a real cloud account yet.

**An application selects no engine and names no share — MUST NOT.** Every scheduled deployment receives a derived share scoped to its own coordinates: its role set from the factory, topics named for their owner, storage reached through its area under a root of the default store, its own configuration prefix. Nothing nameable crosses the seam in either direction, in either direction — that is what keeps the estate from ever reading a code repository. A new application is one reviewed row; a new version is no estate change at all.

## The grant purposes

Roles come from the baseline's factory in four purposes and only four. **Grants are fixed per purpose and never authored.**

| Purpose (`SPInfraEstateDataRoleType`) | Grants | Held by |
| --- | --- | --- |
| `ADM` | owns the schema — grant, revoke, alter ownership | the blueprint; published to no application |
| `MIG` | schema changes | migrations only |
| `RW` | the application's own reads and writes | runtime pods |
| `RO` | reads | reporting and tooling |

**Nothing that deploys ever holds `ADM` — MUST NOT.** One default group per purpose — `app_adm`, `app_migration`, `app_rw`, `app_ro` — covers every schema the platform did not isolate, so ten applications in one environment share one set and no role is ever named after an application. A cache has no shape to migrate, so it exports no migrate purpose; a queue's topics *are* created by a migration, so it does. The word means the same power wherever it appears.

**The tracking schema — what migrations have already run — is isolated without being asked.** A runtime able to rewrite that record could replay or skip a migration; only a grant makes that unreachable. The migration connection opens as a member of the default migration group, because running a migration means writing the record and changing the shape in one act.

## A platform may name a schema; an application never may

```ts
export interface SPInfraEstateResourceSchemaSpec {
  name: CDTString;        // recorded exactly as written — the migrations own this identifier
  isDedicated: CDTBoolean;  // always written, never inferred from an absent key
}
```

A shared schema joins the default group. **An `isDedicated` schema mints its own set of purpose roles and withholds the default group from it — an isolation posture inherited from an absent key is one nobody reviewed, which is why the flag is stated on every row rather than defaulted** (`DEC.SUPPORT.INFRA.077`). Both fields are always written; a declared schema or group adds to the baseline and never replaces it.

## Resource spaces — the second extension axis

Inside `resources.environment`, beside the environment's engines, a platform may declare named per-need data worlds in `spaces[]`:

```ts
export interface SPInfraEstateSpace {
  code: CDTString;                                 // names the space; the platform's code goes in front of it in every published name
  database: SPInfraEstateSpaceResourceDatabase | null;   // a family left out is simply not stood
  cache: SPInfraEstateResourceCache | null;
  queue: SPInfraEstateResourceQueue | null;
  storage: SPInfraEstateResourceStorage | null;
  isLocalOnly: CDTBoolean | null;                  // true stands the space on a laptop only; the cloud leaves it out; absent is false
}
```

**A space is per-need where the environment resources are total.** A family absent from a space is not stood at all. Its database family speaks the baseline's own grammar — the same `schemas` rows, the same `users` grant rows. A space's storage is the default store alone unless it names more, as `"storage": { "mtype": "OBJECT" }`. A space owns no applications, no accounts, no domains; an application binds to one by the `space` key on its registration row, and an absent key means the platform resources answer. A row that names a space may also keep the platform, and its deployment is then given both sets of settings. An application still declares no demand — selecting a space is passing a code.

**A space carries its platform's code** (`RULE.SUPPORT.INFRA.112` · MUST · skill:spn-infra/implement). Every name the estate publishes for a space starts with the platform's code and then the space's code.

| What | The platform's own | A space's |
| --- | --- | --- |
| The prefix of its published keys | `{SPC}_` | `{SPC}_{SPACE}_` |
| The world token in its host names | `{spc}` | `{spc}-{space}` |
| An example key | `DMO_RESOURCE_DB_APP_ENDPOINTS` | `DMO_SAS_RESOURCE_DB_APP_ENDPOINTS` |
| An example local host | `dmo-database.lc-spndemo.app` | `dmo-sas-database.lc-spndemo.app` |

A prefix is one word for a platform and two words for a space. A space's code must differ from the other spaces' codes of its platform; two platforms may use the same space code. The world token in a host name always matches the key prefix that carries it.

**On a machine, a space's engines take their ports from the five hundred the platform declares, and nobody writes them** (`RULE.SUPPORT.INFRA.062` · MUST · skill:spn-infra/implement). The first hundred of the range holds the engines, ten ports for each world: the platform's own take the first ten, and space *i*, counting from one in declaration order, takes the ten ports from `+10 × i`, with each family at the same offset it has in the platform's own engines. So a platform stands at most nine spaces locally. A space has engines and nothing else; an application that belongs to a space takes a service's port or a web application's port like any other.

**A space is one of two independent extension axes, and they never couple** (`RULE.SUPPORT.INFRA.085` · MUST · skill:spn-infra/implement). A space extends by **data**; a face (an app row's `domain` naming another of the organization's domains) extends by **face**. An application takes either, both or neither.

**The platform's own resources are a preset composition of the same blueprint functions a space composes** — database, schema, user, topic, bucket. There is no privileged path a space cannot take, and no capability the baseline has that a space cannot ask for.

## A module owns its own world

A module's resources are its own engine instances, in its own world, under the module's own purpose code — **never databases or schemas inside the platform's engines** (`RULE.SUPPORT.INFRA.053` · MUST · skill:spn-infra/implement). A module that migrates itself is structurally the administrator of *something*, so it owns the whole world its administrator role reaches. **The estate standardizes the boundary — the world code, its host labels, the local ports it derives inside the platform's declared range, its placement, a private configuration seat, a ledger seat, and the standing guardrails — and never the interior.** Which resources a module stands, and how its blueprint stands them, is the module's own business. A module's placement is `layer`, `after` and `hosting` on its `modules.{level}` entry; its config vocabulary is its own, free-form through the entry's `config: {}`, with no standardized module config variables and no estate-declared families, and a module never carries a `space` key. How a module reaches applications through the configuration plane is a separate topic, restated in the modules card.

**One space or one module comes up or goes down alone** (`RULE.SUPPORT.INFRA.171` · MUST · skill:spn-infra/run): the platform commands take `--space <code>` or `--module <code>`, and `down` names the apps that would lose the group.

## Hosting and size are independent axes

**Hosting selects the rendering family; the size selects the machines inside it, and the posture adds the safety.** A large cluster-hosted database and an extra-small managed one are both expressible, because how much an engine must carry and where it runs are unrelated questions. Cluster hosting exists because a managed service charges for existing rather than for being used — a control plane, a broker floor, an instance hour all arrive before the first query. **Cluster hosting is refused under the `PROD` workload rather than overridden.** The refusal governs the engine families, not everything that runs: a module's own workload is pods in every environment, which is what a hosted vendor has always been.

**Each data service takes its environment's size unless its row chooses its own** (`RULE.SUPPORT.INFRA.153` · MUST · skill:spn-infra/implement). A database or a cache may choose a size and a replica count per workload, a queue a size alone, each with an `envs` overlay for one environment, read in that order as `scale` on the service's row. A queue never chooses replicas, because its brokers are the posture's: two in `NP` and three in `PROD`, one for each zone, and a replica count on a queue is refused by name. The production posture's floors hold whatever is chosen: a production database or cache keeps at least one replica and recovery to a point in time.

## A version is written the way its provider names it

**An engine's declared `version` is the string its provider accepts, never a shorter one that reads the same to a person** — a version the provider refuses is found at apply, in the account, long after review. The contract fixes the form per engine: the database takes a major (`16`) or `major.minor`; the cache takes `major.minor` (`7.1`), because the managed caches refuse a bare major from 7 on; the queue takes `major.minor.patch`, or `major.minor.x` where the broker service names a line (`3.7.x`), because the managed broker refuses a two-part version. The contract refuses the wrong shape before a plan is attempted.

**A `CLUSTER` engine runs the local realization's own image, at that image's own tag, and the declared version is the managed service's.** The database's tag agrees with the declared version; the cache's and the queue's need not — the cache's image carries the newest release of its major because no `7.1` is published upstream, and the queue's image is the one the local stack pins, which may lag the declared line. So a `CLUSTER` environment proves the engine family, and the managed version is proven only where it runs — the first apply against an account, never a plan.

## Every family has one default engine, and a declaration lists the rest

**Each family gives a world one default engine, named `app` and never written — as a database gets its baseline schemas** (`RULE.SUPPORT.INFRA.124` · MUST · skill:spn-infra/implement), amending (`RULE.SUPPORT.INFRA.122` · MUST · skill:spn-infra/implement). A declaration lists only what goes beyond it: named engines with a reason, lifecycle rules for storage, and access groups beyond the application's own. **`app` is the one reserved name.**

| Family | Default (`app`) | Named entries | `isDedicated` gives | `need`, a closed set | Created by code |
| --- | --- | --- | --- | --- | --- |
| database | the baseline schemas | `schemas` | its own role group | none | tables |
| storage | the bucket `{code}-s3-app` | `stores` | its own access pair | `PUBLIC` · `OBJECT_LOCK` · `REGION` | folders |
| cache | the world's cache | `caches` | its own user | `PERSISTENT` · `ISOLATED` | keys |
| queue | the world's broker | `brokers` | its own user | `ISOLATED` · `REGION` | topics |

**The default store takes the two roots `private/` and `public/`, and so does a named store** (`RULE.SUPPORT.INFRA.125` · MUST · skill:spn-infra/implement). A module's area in the default store sits under a root (`private/<module>/…`) and is formed only by Support's `prepareStorageModuleAreaKey(root, moduleCode, areaKey)` over `prepareStorageKey(root, segments)`; a module writes only in its own area and composes no key in another's. The default store's `public/` root is served through the store host, so serving it moves no data. The platform's default `STORAGE` provider row is seeded from its own keys, and the document module reaches the default store through it, writing `{root}/doc/…` with the app's credentials like every module; it has no store of its own.

**A named engine is the same four fields in every family:** `name` (lowercase, never `app`, unique in its family); `isDedicated` (always written — true gives its own credentials the default group cannot reach, false shares the app's pair); `need` (from the family's set); `region` (an organization `regions[]` code, only with `REGION`, else null). Storage adds `lifecycle`. A named engine is added only for what the default cannot give — a need an area, a key prefix or a topic can meet gets no engine.

**A lifecycle rule** covers one key prefix and is off unless written: `prefix` (written with its root and ending in `/`, as `private/iam/privacy/exports/`), `expiryDays` (null never expires), `isDeleteRefused` (binds every group, the app's included), `isAccessRecorded` (reads and writes go to the estate's trail). The storage block carries the default store's rules at its root; each named store carries its own. A prefix not named keeps every object.

**A `users` entry is a group beyond the app's own, scoped by engine:** its group, purposes (`RO`/`RW`), the engines of its family it reaches (`app` is the default) and, for storage, the key prefixes. It gets its own credentials inside the blocks it reaches; people never receive them.

**One config block per engine:** `{SPC}_RESOURCE_{FAM}_{NAME}_…`, read in code as `providers.storages.{name}` (and `caches`, `queues`). The default store and a `PUBLIC` named store add `_PUBLIC_ENDPOINTS`, and each stands a store host `{env}-{world}-storage-{store}.{spd}` that serves its bucket scoped to `public/`. A resource's host reads family, then name: the bare family word is the default engine and a named entry adds its name (`cache-throttle`, `storage-app`). A store named `docs`, or the earlier `DOCS` and `APP` list, is refused with the new form in the refusal.

**Never declared:** what code creates at runtime — tables, folders, keys, topics — and a bucket's name, which is derived from the world's code and the store (`spn-dmo-s3-app`; in a cloud `…-s3-app`, and a named store's own word, such as `…-s3-ledger`); `infra validate` refuses a declaration whose longest derived bucket name passes 63 characters, naming the bucket, and no bucket name takes a random suffix (`RULE.SUPPORT.INFRA.170` · MUST · skill:spn-infra/implement).

**Caches and brokers are stated and built at first need.** Storage and the database are built now: contract, validators, a config block per store, the local realization.

**`infra validate` refuses by name:** a named engine called `app` or two with one name in a family; a `need` outside its family's set; `REGION` without a region, a region that is not an organization row, or a region on any other need; a prefix without its closing `/`, or an `expiryDays` of zero or less; a `users` entry naming an engine the world does not declare; the earlier store list naming `DOCS` and `APP`, with the new form in the refusal.

## Storage declares a capability; its provider is derived

Storage is the one engine whose *provider* is derived rather than declared — a platform declares the capability `OBJECT`, and which product answers falls out of where the environment runs.

| Realization | Hosting | What answers | Published provider |
| --- | --- | --- | --- |
| a laptop | — | a self-hosted object store, as a container | `MINIO` |
| the cloud | `CLUSTER` | the same, as a workload | `MINIO` |
| the cloud | `MANAGED` | the cloud's own object storage | the cloud's own provider token |

**Two vocabularies, two jobs.** The declared value (`mtype`) names what stays true across every rendering; the published provider (`_PROVIDER`) names what actually answered. For the other three engines they coincide — a Postgres container and a managed Postgres are both `POSTGRES`. Storage is the one place they part, and an application switches on the published value in its integrations layer, exactly as it already does for the others.

**A cluster-hosted engine a browser must reach is exposed by a route on a gateway of the environment, and never by another product.** Storage is the one engine with that need, because a presigned link is signed against a host the browser resolves — so a cluster-hosted environment carries a storage host of its own, a route to the engine's interface with transport security from the zone's wildcard certificate. Under managed hosting no such row exists, because the provider's own endpoint already answers. An environment is containers throughout or managed services throughout, never a mixture.

## A public store's key grammar

**In a public store, every object key leads with its access class — `public` or `private` — as the first segment, and those two roots are the only part of a key the estate ever reads** (`RULE.SUPPORT.INFRA.080` · MUST · skill:spn-infra/implement). The edge and the store's policy both scope by prefix; a class buried mid-key is one neither can see. Everything beneath the root belongs to the application layer, which is what lets a store be swapped without either side learning the other's vocabulary.

**A stored file cannot be reclassified — MUST NOT.** Its class is stamped at creation, and because the class *is* the file's location, changing it would mean moving bytes and invalidating every link already handed out. A file needing a different class is a different file, uploaded as one — the store's contract carries no move and no copy. **A key is derived, never authored.** What a person sees is a logical folder path of bounded slugs, so traversal is excluded by shape rather than by a check; the display name is a row, not part of the key.

**An application never learns the mechanism.** It asks for a connection, and whether a container or a managed service answered is not a fact it holds — same declaration, same baseline, same grants on a laptop and in a region. That is why a permission problem surfaces on a laptop rather than in a deployment.

## An engine is reached by its name, never by its endpoint

Every engine endpoint the configuration plane publishes is a record the estate owns, not the provider's own hostname — written once, when the environment stands, and untouched by any swap behind it.

| Engine | What its record covers |
| --- | --- |
| database, cache | the swap, fully — new connections land on the new resource |
| queue | bootstrap only — brokers advertise their own listeners, so a broker migration still cycles its clients |
| storage | out of scope — already named by its own key-grammar rows |

**What the name buys is that replacing an engine — a rebuild, a major-version migration, a hosting change — is a record flip plus a connection drain, never an application change and never a redeploy.** Three disciplines keep the claim true: records carry a low TTL; a swap ends by draining the old side, and pools follow the name only when they reconnect, which the migration forces; transport security verifies the provider's chain rather than the hostname, because a managed engine's certificate names its own endpoint rather than the estate's record.

## The replicas a service may read

**Each replica of a database is one estate record, `{env}-{host}-database-ro-{n}`, and the block lists them in `{PREFIX}_RESOURCE_DB_{WORLD}_READER_ENDPOINTS`** (`RULE.SUPPORT.INFRA.164` · MUST · skill:spn-infra/implement). `n` counts from 0, and `{host}` is the world's host token, so a name says which host it is and never which vendor serves it. The key sits beside `ENDPOINTS` as a comma separated list of `name:port` records, present only where the database has a replica, never on the migration block, and empty under `CLUSTER` hosting, so a laptop changes nothing and every read stays on the primary. Beside it the block publishes `{PREFIX}_RESOURCE_DB_{WORLD}_POSTGRESQL_READER_POOL_MAX`, the pool kept for each replica. Should a database move to an engine with one reader address, the list holds that one address and no service changes. Which of its reads may use a replica is the service's choice (`allowReplica`); the estate only names them.

## Hosted vendors — the one thing a company authors

Not everything a platform runs is something SaaS Plane wrote, and third parties arrive in two shapes that behave nothing alike.

| Reached | Is | Behind |
| --- | --- | --- |
| over the network — a payment processor, a mail sender | application configuration | a support seam; the estate never sees it |
| by running it yourself — an identity server, a search engine | a **module** | the vendor namespace (`VND`), internal only |

**A hosted vendor is a module whose purpose is a running thing, declared as a `modules.{level}` row so its existence is intent under review.** Its files are an estate package of its own (`infra-module-<code>`), and its purpose lives in the package name — `infra-module-idp`, never the product it renders — and in no second mechanism. It runs in the `VND` namespace, reachable internally and never publicly, and modules are that namespace's only writers. The estate hands it a credential at its coordinate and never learns what it creates inside.

**The blueprint's baseline machinery is exposed to module renderings as a library** — functions that mint a resource, a database, a host, that publish a fact, that apply the tag set. A module composes them rather than reimplementing any of it, so it is as capable as a blueprint step. **But the library is scoped by the caller's identity: a module mints only into its own world, and no function it holds reaches platform ground** — nothing alters a platform schema, joins a default group, overwrites an engine's published fact, or enters another module's world.

**The consequence is detachability as a checkable property.** Removing the row removes exactly the module's tagged footprint and refuses its data like every stateful teardown; any consumer still referencing a detached fact fails by name at the next render.

> Additive in its own space — always. Mutating platform ground — never, whatever the temptation. Needing to — a blueprint feature, not a module power.

**SaaS Plane provides the shape and never a catalogue — MUST NOT.** There is no per-vendor code anywhere in the tooling; a vendor you add is a `modules.{level}` row and a module package, and a vendor that requires a tooling release to add is a vendor a partner cannot add at all. Reached through a seam, replacing a vendor is a configuration change a caller never sees; reached through its own API directly, every caller is now coupled to a product the company does not own — an identity server placed behind an interface can be swapped by configuration, and the same server reached directly is vendor lock-in wearing an infrastructure costume.

## What a resource costs to change

- **Schema change is append-only and forward-compatible** — a running instance of the previous version must survive the new schema, because during a deploy both are running.
- **Data outlives every version of the code that wrote it** — a shape written today is one something must still read years from now.
- **Supply is declared once, at `PLATFORM`, and shares are never declared at all.** Provisioning reads the declaration and the coordinates, never a developer's memory; a missing engine fails at plan, by name.
- **Credentials are generated per environment, written to the secret store, and injected at runtime — never in a manifest, never in an image, never in a committed file.**

## What it makes checkable

| Defect | What it means |
| --- | --- |
| a share that was hand-named — a schema, a topic, a prefix | a derivation was bypassed, and it will drift |
| a connection string written by hand | the derivation was bypassed and will drift |
| a grant that exists in one realization only | the two are no longer one declaration |
| a credential in a manifest, image or committed file | the repository is now the leak |
| an application branching on which realization it is in | the mechanism leaked through the supply seam |
| an engine reached by its provider hostname | the record indirection was bypassed, and the next swap becomes a redeploy |
| per-vendor code anywhere in the tooling | a catalogue formed, and a partner can no longer add a vendor of their own |
| a caller naming a vendor's own API directly | the seam was bypassed and lock-in is now structural |
| a module writing outside its tagged space | the identity scoping failed, and detachment can no longer be checked |

Try it: `spnutils infra config render dmo in-dev PLATS` — it composes one application's environment and masks every secret.

## The static pair stands at each level, and the template writes it

**The organization, each platform's shared level and each platform environment hold a static pair, a public bucket and a private one, written by the template as the level's `static` block** (`RULE.SUPPORT.INFRA.166` · MUST · skill:spn-infra/implement). The block holds only each bucket's `lifecycle` rules; the names and hosts derive from the level's codes, and `infra validate` refuses a level without the block. No `providers.storages` entry names the pair. A platform's web apps and its artifacts share the environment's pair, and the environment's `app` bucket stays the default store of its services.

| Level | Bucket | Read by | Holds |
| --- | --- | --- | --- |
| Organization | `{org}-s3-static` | anyone, through its CDN at `static.{company domain}` | `public/artifacts/…`, `public/datasets/…` |
| | `{org}-s3-static-private` | staff on the organization's VPN, through the internal load balancer at `static.internal.{company domain}` | `private/artifacts/…`, `private/datasets/…` |
| Shared, for each workload | `{org}-{spc}-{workload}-s3-static` | anyone, through its CDN at `{workload}-{spc}-static.{spd}` | `public/artifacts/…`, `public/datasets/…` |
| | `{org}-{spc}-{workload}-s3-static-private` | the environments of that workload and staff, through the internal load balancer at `{workload}-{spc}-static.internal.{spd}` | `private/artifacts/…`, `private/datasets/…` |
| Platform environment | `{org}-{spc}-{env}-s3-static` | anyone, through its CDN at `{env}-{spc}-static.{spd}` | `public/webapps/…`, `public/artifacts/…` |
| | `{org}-{spc}-{env}-s3-static-private` | staff and apps on the platform network, through the internal load balancer at `{env}-{spc}-static.internal.{spd}` | `private/webapps/…`, `private/artifacts/…` |
| | `{org}-{spc}-{env}-s3-app` | the platform's services, and its `public/` root through the store host at `{env}-{world}-storage-app.{spd}` | every module's files, DOC included |
| Each space | `{org}-{spc}-{space}-{env}-s3-app` | that space's services | its modules' files |

Inside a static bucket a folder says what an object is, and every key leads with its root (`public` or `private`): `{root}/webapps/{app}/releases/{hash}/**` (retention: the last 10), `{root}/artifacts/sites/{code}/{version}/**`, `{root}/artifacts/datasets/{code}/{version}/**` and `{root}/artifacts/releases/{env}/{code}` for the pointers (a shared level's pointer names its workload), and `{root}/datasets/{code}/**` for a dataset kept in storage, with its `dataset.json` beside its records. An artifact is a path inside a static bucket, never a bucket of its own. A web app's pointer stays in the platform's route store (`{spc}-routes`, `releases/{env}/{app}`); only the origin changes, to the environment's `-s3-static` with the origin path `/public/webapps`, and under `CLUSTER` the storage route with the path `/<the static bucket>/public/webapps`.

Storage follows ownership and cost, never exposure: the organization's buckets are not counted under a platform's cost, a platform's own sites stay in its pair, and no network fronts another estate's bucket. The infra stands both pairs by default, and the public bucket is read only through its CDN's origin identity, never anonymously. Every bucket call names the owning account: the blueprints set the expected bucket owner on each bucket resource and the storage provider passes `ExpectedBucketOwner` on every read and write (`RULE.SUPPORT.INFRA.169` · MUST · skill:spn-infra/implement). Locally the pair is the machine's own MinIO, one for the organization (`spn-minio`) and one for each platform (`spn-dmo-minio`), answering at `static.lc-{company domain}` and `{spc}-static.lc-{domain}` with `.internal.` twins; a laptop stands one shared level beside its one environment, on the platform's MinIO. A workspace's files are answered by the host in the next section, which is for iterating and is not a store. Each bucket's endpoint is a configuration fact of the platform's own prefix: `{SPC}_ORGANIZATION_STATIC_PUBLIC_ENDPOINTS` and `_STATIC_ENDPOINTS`, `{SPC}_PLATFORM_STATIC_PUBLIC_ENDPOINTS` and `_STATIC_ENDPOINTS`, the shared level's `{SPC}_SHARED_STATIC_PUBLIC_ENDPOINTS` and `{SPC}_SHARED_STATIC_ENDPOINTS` (the shared prefix resolves through each environment's composition to its own workload's shared level, `np`'s or `prod`'s, carried as globals), and the app bucket's `{SPC}_RESOURCE_STORAGE_APP_…` with `_PUBLIC_ENDPOINTS`; a web app adds `VITE_` before each. The `_DOCS_` keys and `providers.storages.docs` are gone. Nothing migrates: stored data is reset, and the new buckets start empty.

**The cloud's test verdicts and run reports live in the private static buckets under `private/devex/proving/`, and only the runner's identity writes there** (`RULE.SUPPORT.INFRA.173` · MUST · skill:spn-infra/implement). A verdict, or a report with no deployed environment, is the organization's, in `{org}-s3-static-private` at `private/devex/proving/<repo>/verdicts/<tier>/<key>.json` and `private/devex/proving/<repo>/runs/<run>/`; a report against a deployed environment is that platform environment's, in its own private static bucket, and goes with the environment. Retention is a lifecycle rule on the prefix: verdicts have no expiry, report files a year, attachments 30 days and 90 for a failing case. A developer reads them through the private site hosting and its sign-in, and `repo prove show --cloud` reads the verdicts under a read-only role on the prefix. The bucket, the prefix, the lifecycle rules, the runner's key, the read-only role and the `--cloud` flag are planned, and `devex` is a new area name below `private/`, to be confirmed with the estate's naming.

## Locally, a workspace answers over HTTP from one host

While a site or a dataset is being written, the machine needs the files over HTTP, and building or copying them is not publishing them. The workspace has one ingress host for that, separate from the buckets.

| Question | Answer |
| --- | --- |
| The host | `workspace-static.lc-{company domain}`, one for the workspace, on the machine alone |
| What it maps | the workspace root: the URL path is the file's path in the workspace |
| What it answers | the paths the workspace's rules allow, `*/data/*` to start, where a `*` is one path segment, the repository |
| What it never answers | the fixed deny list, checked first, which no rule lifts: `.env*`, `.git/`, `.spndevex/`, `.claude/`, `node_modules/` and key and certificate files |
| Who reads it | a reader's key, `{APP}_REMOTE_SITE_{CODE}_ENDPOINTS` for a site or `{APP}_REMOTE_DATASET_{CODE}_ENDPOINTS` for a dataset, which takes the host plus the repository's folder as its local base URL, derived at configure |
| What fills it | the checkouts themselves: a site's and a dataset's folders as they are, a derived site's records as its last `data site refresh` wrote them, and nothing written to a bucket |

**Locally, one machine-only host, `workspace-static.lc-{company domain}`, maps the workspace root and answers only the paths the workspace's rules allow, after a fixed deny list that no rule lifts, and iterating writes nothing to a bucket** (`RULE.SUPPORT.INFRA.174` · MUST · skill:spn-infra/run). Anything no rule names is not answered. The word `workspace-static` is a reserved host word, like `static` and `{world}-static`, so the estate's subdomain check refuses a site row that takes it. A site and a dataset are each served from their own checked folder with no build, and the viewer reads each by its key. A reader's key takes the host plus the repository's folder as its local base URL, so a site's links stay relative and work under it as under a bucket's. Deploying into the local organization, shared or environment buckets, with their versions and pointers, and pointing a site's host at them stay an independent choice, made by `infra artifacts deploy` as in the cloud.
