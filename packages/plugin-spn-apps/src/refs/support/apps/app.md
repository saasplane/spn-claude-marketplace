<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/02-constructs/02-support/04-apps/05-app.md",
        "seen": "1afdd2df"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/02-support/04-apps/05-app/",
        "seen": "f7fd9c45"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/02-support/04-apps/03-module/02-web/03-entry/01-pages.md",
        "section": "Screen addresses",
        "seen": "9cfef21f"
      }
    ]
  }
}
-->

# The application — what it is, how it boots, and what it ships

Source of truth: the foundation's application-lifecycle construct (`docs/02-constructs/02-support/04-apps/05-app.md`) and its capability chapters (`docs/04-capabilities/02-support/04-apps/05-app/`).

An application is the final runtime. Contracts, modules and support packages are all means to an end; the thing a platform actually runs is an application. **An app is `config + providers + modules`.** A module never carries that shape — a module has no providers of its own and boots nothing. Reach for this file when you compose an application, decide what boots before what, or work out what an application owes on release that a module never owes.

## What an application is, and what a module never is

Every application, on every runtime, is the same three-part shape (illustrative — the stack names the concrete types):

```ts
interface App {
  config: AppConfig;       // identity + settings, loaded once at boot
  providers: AppProviders; // infrastructure — app-wide by definition
  modules: AppModules;     // domain — keyed by module code
}
```

**Providers are infrastructure; modules are domain.** When you place a capability, follow one rule: app-wide goes in `providers`, domain-specific goes in the owning module. Never put a service, a client or a repository at the app root — if you find one there, beside the process entry, the app manager, the app reference and the interface, it is a module you have not given a folder yet.

A module mirrors the shape one level down: its `config`, its kind, and `services.contract` (the public interface). A module is one of two kinds in an app. A **mounted** module runs in this app, so it also holds `services.impl` (the concrete implementation), and on a server it adds `repositories` (its own data access). A **remote** module lives in another service, so only its contract is here. A member a module needs of its own, such as a client for an external SDK that domain alone uses, is declared on its own type. **A module owns a capability and no seam of its own.** It ships no shell: its services need an application's configuration, resources and entries before they can run, and its components need an application's providers, session and routing. Neither can be stood up alone — which is exactly what an application is for.

Providers vary by runtime, because a browser provisions no infrastructure at all:

| Runtime | Providers |
| --- | --- |
| universal | `logger` |
| web | `logger`, `auth` |
| server | `logger`, `caches`, `databases`, `queues`, `lock`, `error`, `auth` |

## Configuration is code, read once at the edge

Read the environment exactly once, at boot, and nowhere else. When a service, a repository or an entry adapter needs a setting, read it from the typed configuration you built at boot, never from the process environment directly. That inversion buys three things: a node can be simulated with declared values and no environment at all; local and cloud become one declaration with two sources; and a read outside boot becomes an undeclared dependency — invisible to validation, and the reason a deployment works on one machine and fails on the next.

A value unreachable through configuration is **not configurable**, whatever the environment happens to hold. Configuration is contract-typed and validates on load like any other contract value, so a bad setting **MUST** fail boot rather than a request.

Every variable follows one naming grammar, so its owner is predictable from its name alone:

```text
APP_ENV · APP_MODE                              bootstrap — unprefixed
{APP}_LOG_* · {APP}_API_* · {APP}_AUTH_*     app-shell namespaces — where a capability has
                                                implementations, _PROVIDER selects and the
                                                chosen one's keys nest beneath it
{INFRA}_RESOURCE_{FAMILY}_{WORLD}_*             resource blocks — estate-published; the same
                                                selection rule, per block
{SPC}_ORGANIZATION_* · {SPC}_PLATFORM_*         identity facts — estate-published
{SPC}_{MODULE}_* · {APP}_{MODULE}_*             module namespaces: an estate module's published facts (and a code module's seed keys) under the platform; every code module the app mounts or calls under the app
```

**The prefix is a bootstrap input, never typed inline.** An app's code is five capitals, four of its stem then `S` for a service or `W` for a web app (`HIRES`), unique in its platform; a platform's is three, so the first segment never reads ambiguously. The code a deployment passes is what a node reads, normalized. That is what keeps one module portable: it reads one deployment's prefix in one place and another's in the next, with no line changing.

`APP_ENV` and `APP_MODE` are the only unprefixed variables, because they exist before the configuration they select: one names which setup's values load, the other names which entries wake up. Both are set by the operator or the deployment — **never** inside a committed file.

**Every variable has exactly one owning layer**, which defines the name, the type, the default and the documentation; the deployment supplies only the value.

| Layer | Owns | Value set by |
| --- | --- | --- |
| Launcher | the two unprefixed bootstrap variables | the operator or the deployment, never a file |
| App shell | logging, the api entry, auth defaults, connection lists | the shell defines; the deployment values |
| Module | its own namespace | the module defines; the deployment values |
| Application | the prefix itself, the environment files, the platform identity facts | the application author |

**No layer may define a variable in another layer's namespace, and a module may not read outside its own prefix.** Commit configuration files, one per setup, at the project root — a deployment's accepted variables are documentation, and documentation outside the repository is folklore. One rule is absolute when you write one of these files: **never put a secret value in it.** Give a secret an empty value and an annotation naming where the real one comes from.

Where a capability group has more than one implementation, **which one runs is a configuration value, never a code path.** The group declares one selection variable from a closed vocabulary, and the chosen implementation's keys nest beneath it:

```text
{APP}_EMAIL_PROVIDER=SES            the selection — a closed vocabulary, not free text

{APP}_EMAIL_SES_REGION=eu-west-1    the chosen implementation's keys
{APP}_EMAIL_SES_SENDER=

{APP}_EMAIL_SMTP_HOST=              the other implementation's keys — declared, unset
{APP}_EMAIL_SMTP_PORT=
```

Declare every implementation's keys, not only the active one, so a reader sees what a deployment could switch to without finding the code. **Validate the selection at boot** and fail naming the group and the unrecognized value — never fall back silently. Give most groups one selection variable; give the connection families **named instances** instead, because a service genuinely needs several credentials of one kind at once.

## Boot: an order the application owns end to end

A server application is a process that has to be built before it can answer anything. Nothing it needs exists when it starts — no configuration, no connections, no modules, no routes — and it constructs every one of them in an order it owns end to end.

| Phase | Produces | Fails when |
| --- | --- | --- |
| Config | typed configuration, read once from the environment | a value is missing, mistyped, or names an unknown selection |
| Providers | the capability groups, with implementations selected and connected | a resource is unreachable, or a selection is unrecognized |
| Modules | every composed module registered, its own configuration contributed | a module declares a dependency nothing provides |
| Entries | the transports this run mode activates, listening | a route, topic or command collides with one already claimed |

**Every phase MUST fail loudly and stop.** A process that boots halfway accepts traffic it cannot serve, and the failure then surfaces as a request error at three in the morning rather than a deploy error at noon. There is no partial boot.

Everything composed into the build is present after the module phase. What differs between one running instance and another is only which entries wake up — the run mode selects a subset from one composed build, never a second layout and never a second image.

**Shutdown is the same list, reversed.** Stop accepting first — an entry stops taking new work before anything else is released, so in-flight work completes against providers that are still alive. Release in the reverse order of acquisition: entries, then modules, then providers. And a shutdown that cannot complete **MUST** be bounded, then reported — it does not hang forever, and it does not exit silently pretending it drained.

### The module manager contract

Plug a module into the application through a manager class. **A module offers two managers from one base — MUST**: a runtime manager for the service that mounts it, and a remote manager for a service that calls it in another service. Boot starts and stops both the same way, and asks the runtime questions only of a runtime manager, so a remote manager is never asked for tables or routes it does not have. Register the module as exactly one entry in the app's module list, and stop there — nothing else at the app root may know the module exists. The entry names a manager and nothing more, because the manager answers the module's config itself.

```ts
{ moduleManager: new UserRuntimeModuleManager() },   // mounted here, served at /user from its code
{ moduleManager: new StockRemoteModuleManager() },   // lives in another service
```

- **A module names itself.** Its one code names its tables, permissions, labels, env keys, API path and CLI namespace, and is the code sent over the network when another service calls it. Boot derives the API path and the CLI namespace from the code, in lower case, so the start file cannot mount one module under two paths.
- **The line names no service.** A remote module reads its address under its own prefix, and the service's settings write that key as a reference to the address the estate publishes, so moving a module to another service is a change of one settings line and no code.
- **A service that has more than one address for a remote module refuses to boot**, and names the key.
- **A breaker stands in front of each remote module**: after five unanswered calls in thirty seconds a call fails at once for fifteen seconds, then one trial call goes through, and a refusal the other service sent never counts. The settings are `{APP}_REMOTE_BREAKER_FAILURES`, `{APP}_REMOTE_BREAKER_WINDOW_SECONDS` and `{APP}_REMOTE_BREAKER_OPEN_SECONDS`.
- **A service names itself and the callers it accepts.** `{APP}_DEPLOYMENT_CODE` is the app row's kind code, which the estate renders and without which boot refuses to start, and `{APP}_DEPLOYMENT_REMOTE_CREDENTIAL_SERVICES` lists the kind codes of the platform's server apps, so a call from any other service is refused.

What every manager answers:

| Method | Returns | When it runs |
| --- | --- | --- |
| `moduleConfig` | the module's own config: its code, name, description and owner, declared in the server package's `src/remote/` | boot, before anything starts |
| `initModule` | the module, built from the app alone | boot phase 2 |
| `shutdownModule` | teardown | shutdown, reverse order |

What a runtime manager also answers:

| Method | Returns | When it runs |
| --- | --- | --- |
| `getEntities` | ORM entities the module owns | database init (phase 1) |
| `getMigrations` | schema migrations the module owns | the `MIGRATE` run mode |
| `getMigrationContributions` | what the module hands to other modules' owners: permissions, roles, labels and the like | `MIGRATE` mode, step 3 |
| `getMigrationContributionHooks` | the hooks that apply what other modules hand this one (validate, before, after); null for a module that accepts none | `MIGRATE` mode, steps 1 and 3 |
| `getAPIControllers` | HTTP controllers, mounted under the module's API base path | HTTP entry start |
| `getAPIRemoteServices` | the module's contract services: each one's name, its methods as data, and what implements it | HTTP entry start, for the remote route |
| `getCLIControllers` | command surfaces the module contributes | CLI entry start |
| `getQueueListeners` | queue consumers | queue entry start |
| `getTransactionHandlers` | the handlers the module registers for every transaction the framework closes; an empty list for none | boot phase 2, once; the framework calls each handler before every commit |
| `getTransactionCollectHandlers` | the collect handlers the module registers for every transaction the framework closes; required, and an empty list for none | boot phase 2, once; the framework runs each one after the transaction's handlers before every commit |
| `getOpenAPIDocument` | the OpenAPI document its contract package carries (`./openapi.json`), which Support merges for the mounted modules and serves at `/docs/json` | before HTTP entry start |

What a remote manager also answers, which is one thing:

| Method | Returns | When it runs |
| --- | --- | --- |
| `getRemoteServices` | each contract service of the module, with its methods as data | boot phase 2, to build one proxy for each |

**The app manager answers `getTransactionHandlers` and `getTransactionCollectHandlers` too — MUST.** Boot hands every handler to the framework once: each module's, in boot order, then the app's, so the app's run after the modules'. A manager with nothing to handle answers an empty list, so no manager leaves one out by accident.

A remote manager is written by hand and is small, because its base does the work: it names every contract service the module has, no fewer and no more, it declares the same `moduleConfig` the runtime manager does, because boot reads the code from the module and never from the start file, and the base reads where the module lives from the module's own settings and builds the proxies.

The split of ignorance is the point: the boot manager never knows business domains, only the providers it built; the app manager never knows modules, only app-wide concerns; a module manager never knows other modules, only its own slice. Adding a domain costs one folder plus one line; deleting it is the reverse.

**Entries MUST mount only after every module has initialized.** The HTTP entry mounts each mounted module's controllers, and registers its contract services to serve other services on the remote route, on a listener of its own; a remote module contributes no entry. An entry executes contract services, and nothing it invokes may still be assembling. Before the HTTP entry starts, boot collects every module's contract schemas and publishes each Command and State as a named OpenAPI component — the source the generated API clients read.

**Migrations never run beside serving traffic.** They execute in a run mode of their own: boot phases 1 and 2 run identically, no entry starts, the run works over the migration connection — the only DDL-capable credential the application ever holds — in four steps: preflight (each owner validates the contributions it receives, checksums of frozen migrations are compared, all findings reported together), the pending migrations of every module, each owner applying its contributions (an owner held remotely receives them on the framework's `POST /remote-migration` route, never as a contract method), and a stamp of the contributions, which API boot compares and refuses on a mismatch. An unchanged stamp skips the apply, but an owner held remotely is sent its contribution on every run, since only it knows what it has applied, and a rollback clears the stamp, so the next run applies the contributions again. Then the process exits. **A module's code is exactly three capital letters for a SaaS Plane module and exactly four for a partner's, starts with a letter and has no underscore — MUST**; boot refuses a code off the grammar and two managers that answer one code, `MIGRATE` included. A key that only the first run reads is named `{SPC}_PLATFORM_SEED_*` — MUST.

### Cross-module collaboration goes through contracts

```ts
app.modules.order.services.contract.orderService  // the public seam
app.modules.order.services.impl.orderService      // never — private implementation
app.modules.order.repositories.order              // never — another domain's data access
```

The `contract` slot is deliberately narrower than `impl`, so one module structurally cannot reach another's internals. Where module A is remote, the other two lines do not exist at all: a remote module has no `impl` and no repositories, so a module's inner services are reachable in the same process only. Every collaboration crosses that seam, so swapping the implementation behind it changes nothing for callers — which is what keeps *where a module runs* a deployment decision rather than a rewrite.

### Schema ownership is part of what an app decides

One application talks to one logical database, partitioned into schemas as ownership boundaries. The default set exists before any application code runs:

| Schema | Owned by | Holds |
| --- | --- | --- |
| `platform` | the installed platform modules | platform capabilities' tables — one module prefix per module |
| `product` | the application's own app-owned modules | the product's business tables |
| `migration` | the migration runner | which versions ran, when, with what outcome |
| *additional schemas* | the declaring application | embedded infrastructure, or a dataset with a different access profile |

**Schemas are provisioned, never migrated.** A migration **MUST NOT** create or drop a schema — it creates tables inside schemas that provisioning already owns. Every table belongs to exactly one module, and every schema has exactly one owning side. Both platform and app-owned modules mount on the same `default` connection, so cross-schema joins stay cheap; migrations **MUST** still name their schema explicitly rather than rely on the search path, which is what keeps a later extraction mechanical. A module **MAY** reference another module's rows by id only along a dependency its manifest declares — every write still goes through the owning module's own service.

Modules come in two flavors, distinguished by ownership and schema, never by API surface — the boot manager treats both identically:

| Flavor | Ships from | Owns tables in |
| --- | --- | --- |
| Platform module | a platform-stack package, installed as a dependency | `platform` schema |
| App-owned module | the application itself | `product` schema |

One app-owned module is the platform's product module, which declares the pools, categories and apps the platform sells.

**An app-owned module's contract is still a package of its own, and only its halves live in the app** (`RULE.SUPPORT.APPS.307` · MUST · skill:spn-apps/implement). The server half moves to a `module-server-<code>-ts` package when a second app mounts it, and the web half to a `module-web-<code>-ts` package when a second app shows its pages; boot and pages that have no contract stay in the app. `spnutils apps promote <app>/<module> --half server|web` moves one half and keeps every name.

## The commands a node answers, derived rather than listed

Ask any node the same five questions — build it, run it, prove it, check it, publish it. What differs between two nodes is never the question, only the answer, and the answer is not yours to invent: what a kind publishes, stores and generates decides which commands exist for that node at all.

| Command | Takes | Refuses when |
| --- | --- | --- |
| `build` · `lint` · `format` · `clean` | the node | the node is not in this repository |
| `test` | the node, a tier | the tier is neither owed by the kind nor carried by the node |
| `release` | the repository | a node is named instead of the repository |
| `dev` · `start` · `stop` | the node, optionally a mode | the kind declares no such mode, or nothing was built |
| `migrate` | the node, an operation | the kind owns no schema |
| `gen` | the node, what to generate | the kind generates nothing from a published surface |

A stack that has not realized a command **MUST** refuse by name, so a missing realization reads as missing rather than as a command that quietly succeeded at nothing.

**The command is the script; the variant is the argument.** A node declares one line per command, never one line per variant — a tier, a flavour, a run mode is an argument you pass, never a second command you invent. Writing the variant into the command's own name spells one fact three times, and the day two of the three disagree, nothing says which is the node's real answer.

**Release is the repository's command, never a node's.** Versioning is lockstep within a repository, so asking one node to release is refused, with the reason stated. A node's own release line is the per-package step the repository's release runs, in order, for every package it publishes.

## Deployment: one build, many shapes

Never build a second variant of the application for a second deployment shape. A deployment is the application, told which entries to start, and the unprefixed `APP_MODE` bootstrap variable, read at boot, is what tells it:

| Mode | What starts |
| --- | --- |
| `ALL` | every declared serving entry — the default when no mode is configured |
| `API` | the HTTP entry only |
| `QUEUE` | the queue listeners only |
| `MIGRATE` | no entries — the run does its four steps (preflight, the pending migrations, the contributions, the stamp), then the process exits |
| `CLI` | the CLI entry only — one command runs, then the process exits |

**Two modes serve and two run-and-exit, and `ALL` never reaches the second pair.** `MIGRATE` and `CLI` are how an application is *invoked* rather than how it is *served*, so a mode activates them explicitly or not at all. **A run-and-exit act MUST NOT be folded into the mode that serves everything** — folding it in means a restart silently re-runs it. Running a migration therefore uses the same build that was tested, reached by a declared value rather than by a second image.

**Contract**

```text
SPAppsKindAppModeType  ALL · API · QUEUE · MIGRATE · CLI
```

Declare the full entry set in code regardless of how the application is deployed — a serving mode never changes what was composed; the mode filters only which entries phase 3 starts. Choose which entries a deployment activates with configuration, never with a code change. The same build ships as, for example, the `api` and `processor` deployments of the `{app}-{deployment}` pattern, each scaled and sized for its own workload:

```text
one build {app} → {app}-api   HTTP entry, scaled for request load
                → {app}-processor   queue listeners, scaled for queue load
```

**Every deployment shape runs the same artifact.** An API deployment and its queue sibling cannot drift: one build, one contract, one boot. An application runtime keeps no state in process memory, so any instance is replaceable and a shape scales by adding instances — failover is a restart, not a recovery procedure. Vertical scaling **MAY** cover a short-term need; a shape **MUST** stay horizontally scalable as the plan.

## Delivery, and the one stamped version behind it

Release a change and every node's output goes one of three ways, decided by its kind: **published** to a registry, **deployed** to an estate, or **regenerated** from something else that shipped.

| Kind | Delivered as |
| --- | --- |
| `TOOLCHAIN` | published configuration, consumed by path at build time |
| `CONTRACT` · `SUPPORT_*` · `MODULE_*` | published libraries, carrying their symbol index |
| `CLIENT_API` | regenerated from the released service's published surface, then published |
| `APP_SERVER` | a deployed image — migrations first, then serving entries by run mode |
| `APP_WEB` | a deployed static bundle behind declared entries |
| `APP_UTILITY` | published and installed, never deployed |

**Delivery follows the dependency direction**: toolchain, then the contracts (a contract publishes before anything that imports it), then support (universal first, then server and web), then modules, then the clients regenerated from what those services publish, then the applications that compose them. Invert that order and an application ships against a package that does not exist yet. **A task mode runs before a serving mode**, so migrations complete before any entry accepts traffic. **A client is downstream of its service by construction** and cannot be released first. And **a module living inside an application ships inside its host** — it has no delivery of its own.

**A build marks its output.** Every build writes `dist/spn-build.json`, in every stack, holding the flavour, the environment and `builtAt`, the one stamp a release sets aside when it compares a build with its candidate (`RULE.SUPPORT.APPS.317` · MUST · skill:spn-apps/implement).

A repository releases as one version, and every project it holds carries that version. Any two artifacts on the same version were built and tested together, which is what makes a client regeneration safe and a partner's report reproducible.

**Never store the version in the source tree.** Write a placeholder in the manifest, use the workspace protocol for an internal dependency, and let the release stamp the repository's real version into every artifact at publish — into the artifact, never into the tree:

```text
in the tree                          at publish
version        0.0.0                 →   2.4.0
internal dep   workspace:*           →   2.4.0
```

The tag is the only record of the version, so releasing edits no file and a long-lived branch never conflicts over a number nobody typed. A release **MUST** run from a clean tree at the commit it tags; a source manifest still holding a real version stops the run before anything is built.

**A release can be made at any time.** The registry is asked one thing: is the version the release plans free for every package? A free version is released whole. A version a halted release used for some packages is spent, carries no tag, and is named in one sentence and left behind by the next release. What the registry holds as newest never decides whether a release passes, and a scaffolded application is proven against this repository's own packages as built in the same run. A publish the network drops is tried again, three tries in all, and a version the registry already holds for that package is not an error on the retry.

## The web application

A web application asks the same two questions a server does — how does it come alive, and how does it ship — and each has a short answer. Left undocumented, a web project grows a boot manager because the server has one, and a run mode for the same reason, and a deployment shape for a thing that is a file. **Each of those is a faithful port of machinery whose whole purpose was to solve a problem the browser does not have.**

**There is no boot manager, because there is nothing for one to build.** Its sequence is shorter, and several of its steps are ordered for reasons that stay invisible until the order breaks:

| Phase | Produces | Fails when |
| --- | --- | --- |
| Failure handling | the surface-wide handlers for what nothing else caught | installed after the first import evaluates — a failure *during* loading is then lost |
| Presentation | the style layers, in cascade order | the order is wrong, and a layer that should win is silently overridden |
| Config | typed configuration, resolved at build rather than read at start | a required value was never supplied to the build |
| Providers | the capability groups this surface composes | a selection is unrecognized, or a provider needs something not yet built |
| Reference | the typed handle the rest of the code reaches the surface through | something reads it during composition, before it exists |
| Teardown | the hook that flushes and cancels when the surface goes away | registered after the surface is already interactive |
| Mount | the root rendered into its host | the host is absent — and it fails loudly rather than rendering nowhere |

**Presentation is a boot phase, and only here** — style layers resolve by load order, so a correct set loaded in the wrong sequence is wrong in a way no single layer's own test catches. There is no migration step, because a web application owns no schema. There is **no module registration** — a web surface's modules are composed by its router, so composition happens at navigation rather than at startup. And configuration is already resolved when it starts, arriving as build-time values rather than being read — which is why a web surface cannot be reconfigured without rebuilding it.

**Assembly is import order, not a phased boot.** The app manager assembles the typed app config and the web providers (logger, auth) at page load — the values its app declares are built into the bundle, so nothing is fetched first. **Composition by import**: the app composes UI module packages by importing their pages, the router mounts module screens lazily, each at the address the app's own mounts row gives, and registering a module is an import plus a mount entry — nothing else in the app knows it exists. **The shell is a module too** — the router, the composition root, the app context and navigation live in the application's own `boot` module, so the `src` root stays the frame. **One client**: every data call flows through the API client; a web app never hand-writes an HTTP client and never talks to storage directly. Sessions arrive through the platform's session transport; the app consumes it and never implements it.

**Teardown is best-effort and cannot be awaited.** The exit signal fires both when a surface is closed and when it is navigated away and cached, so nothing may block on the work it starts. **A web surface never boots into a privileged state** — everything it can do it could do from a reload, so the guard is the server refusing the call, never the boot order.

### The web build has two sources, and its output goes one of two ways

A web project's tree carries two source folders, and the build treats them differently:

```text
src/      compiles → dist/_assets/**      hashed names — the system's output
public/   copies verbatim → dist root     stable names — the author's chrome
```

`_assets/` is reserved so the cache contract can depend on only hashed names living there; `public/` is chrome — well-known files and small media — never product content, which belongs to the platform's own document store.

**The bundle carries its environment.** It is built once per environment, and the values its app declares are build-time values. A module states what it needs when an app uses it, and the app declares those values in its own config; the platform's modules need three, `apiBaseUrl` (the surface's backend), `authBaseUrl` (the platform's auth service) and `authHubUrl` (the platform's auth hub). They sit in one committed file per environment, holding no credentials, which a value from the shell or the pipeline overrides. **Everything built in is public by definition**, so a secret never reaches the bundle. A required value that is missing, whether the platform's or one a module states, stops the page at start and names the key, rather than falling back to a plausible default. The cost is stated in `DEC.SUPPORT.APPS.063`: the bundle that passed non-production is not the bundle production runs. A deployed web application builds no image at all: its artifact is the bundle, whole, delivered as a copy into the environment's static bucket, under `public/webapps/{app}/releases/{hash}/`, and a pointer move — never a second horizontal-scaling decision, because static serving scales by the host rather than by the app.

### An app mounts a module's pages, writes its menu, and answers links

**An app composes the modules it uses, and every part of that composition is data the app writes and start-up checks**: the mounts and their bases, the pages it lists, its own pages and its own `load` for a module's page, its menu and links, its extra gates on a mount and on a row, its redirects, and each mounted module's setup (`RULE.SUPPORT.APPS.313` · MUST · skill:spn-apps/implement), which is written beside the base as two fields on the mount, `setup` (the module's own setup type, what it needs to run, such as its providers) and `config` (the values the app hands it), and which the module reads with `useWebModuleConfig(code)`, so a module takes no value from a global.

**An app lists each module it mounts with a base it picks, and every page it serves is one full row** (`RULE.SUPPORT.APPS.289` · MUST · skill:spn-apps/implement) (`RULE.SUPPORT.APPS.290` · MUST · skill:spn-apps/implement). `APP_MOUNTS` is `[{ mount: IAM_WEB_UNITS, path: 'people' }]`; `prepareAppPages(translate)` writes each row as `{ page, path, label, icon, load?, needs? }` with the full address, a translate call for the label and no default; `prepareAppNav(translate)` is the app's own menu, an entry naming a page it lists. A page the app does not list is not mounted. The app stops at start-up when a row misses a value or lists a page whose `load` is `null` (`RULE.SUPPORT.APPS.291` · MUST · skill:spn-apps/implement), and seven fixed rules hold (`RULE.SUPPORT.APPS.292` · MUST · skill:spn-apps/implement): module pages under their mount's base; no two mounts share a base; no own page under a mount's base; no two pages share an address; a gate adds and never removes, and it is three parts added together, the module's `needs` for the page, the mount's and the row's `needs` (a row `needs` naming a permission or an enablement no mounted module declares stops start-up, and a menu entry whose gate the person does not meet is absent); `/link` is reserved; and a redirect is a `{ from, page }` entry of the list the app passes, which start-up refuses when `from` equals or falls under a live address or under `/link`, when `page` is one the app does not list, or when `from`'s params do not cover the page's. Labels are translate calls (`RULE.SUPPORT.APPS.300` · MUST · skill:spn-apps/implement). The category of a page comes from the app: its router wraps each group of rows sharing a category once in `DSPageCategory`.

**A module links to a page only by asking the app's rows for its address** (`RULE.SUPPORT.APPS.312` · MUST · skill:spn-apps/implement): the app root provides the resolved rows, `useAppPageAddress(page, params)` returns the full address or `null` when the app does not list the page, and `prepareAppPageAddress(rows, page, params)` is the pure form. A link whose address is `null` is absent, not disabled; a param the page declares and the call omits is an error in development and draws no link; there is no global register of addresses. A page's own address stays the module's `<MOD>_WEB_UNITS` entry, and an address that changes answers with a redirect from the app's list.

**A link names a record, and the app decides what opens** (`RULE.SUPPORT.APPS.293` · MUST · skill:spn-apps/implement) (`RULE.SUPPORT.APPS.294` · MUST · skill:spn-apps/implement) (`RULE.SUPPORT.APPS.295` · MUST · skill:spn-apps/implement) (`RULE.SUPPORT.APPS.296` · MUST · skill:spn-apps/implement) (`RULE.SUPPORT.APPS.297` · MUST · skill:spn-apps/implement). Open is `/link/<record-code>/<id>`; act is `/link/<record-code>/<id>/<verb>#token=…`, the token after `#` and sent in a body after one click, `values` for display only. `APP_LINKS` maps the records an app opens and each verb of a mounted module to a page, or declines a verb with `null`, and an app stops at start-up when a verb is neither. A link to a declined verb, or to a record the app maps to no page, lands on home with a notice. Codes, verbs and value names are never renamed or reused. A notification template writes `{{link.<name>}}`.

### The public pages of a web app are its own pages

**A public page is the app's own page, and one table decides any page's address from who it is for and whether it is signed in.**

| The page is for | Signed in? | Its address |
| --- | --- | --- |
| A person of the organization, every day | Yes | `/<base>/<rest>`, under the base of a mounted module |
| Anyone, found by a search engine or a shared link | No | `/<plain word of the site>/<rest>`, the app's own page |

A public address differs from a module's signed-in address in one way: the signed-in address begins with the module's base, and a public address begins with the site's own plain word, so no page of the app's own stands under the base of a mount. A module's page may declare itself public with an address of its own, outside its mount's base, such as a sign-in or a reset page whose address an email or a vendor fixes; its entry in the module's pages is marked public and carries that absolute address and no `needs`, and the app lists it by key in its public group and nowhere else (`RULE.SUPPORT.APPS.316` · MUST · skill:spn-apps/implement). Its words come from the site's information architecture, and it uses a module's units (its states, reads and components). The app picks each base (`RULE.SUPPORT.APPS.204` · MUST · skill:spn-apps/implement), an address never carries its menu place (`RULE.SUPPORT.APPS.192` · MUST · skill:spn-apps/implement), and a changed address answers with a redirect (`RULE.SUPPORT.APPS.193` · MUST · skill:spn-apps/implement).

**You state the site's hierarchy and the use case first, and you propose an address only after.** Name the site's levels, such as portal, collection, record; name what a person is doing there (browsing, searching, following a link); decide which levels earn a page; and only then choose the words. The public-sites chapter of the web app seat covers six uses, each with its own hierarchy and addresses: a job portal, a careers site on a company's own host, an ecommerce store, a marketplace, a content or help site, and a directory of listings.

- **An id stays out of a public address; a code is its stable key.** An address ends in `-<code>`, only the code is looked up, a changed title never breaks the address, and the code is lower case. Segments are nouns, plural for a collection, with hyphens between words. A category or place that earns its own page goes in the path; a filter or a sort stays in the query.
- **A page has one canonical address,** and every other address answers with a redirect to it or names it. A changed address answers with a permanent server redirect, `301` or `308`, and what must never change is the code.
- **Each page carries a distinct title and description,** and the four share-preview properties `og:title`, `og:type`, `og:image` and `og:url`, where `og:url` is the canonical address.
- **Structured data follows the kind:** `JobPosting` for a job, `Product` with an `Offer` for a product, and the markup matches the visible page.
- **A sitemap lists the canonical addresses.** robots.txt controls crawling and `noindex` controls indexing, and the two are not used on one address. A demo site, a preview environment and any signed-in page are never indexed.
- **A closed job** carries a past `validThrough` or answers 404 or 410; **a sold-out item that will return** stays with `OutOfStock`; **one that will not return** answers 410 or redirects to its nearest page, never the home page.
- **The shell holds the default head, and each public page sets its own through the stack's one head hook when it loads** (`RULE.SUPPORT.APPS.269` · MUST · skill:spn-apps/implement). The shell carries the language, the default title and description, the theme colours, the icons, the share preview, `robots` and the content policy the build writes, and the structured data, and carries no canonical link and no `og:url`. A page sets its title, description, canonical link and share preview, and `noindex` off production; a public site ships `robots.txt` and `sitemap.xml`, and a privacy notice where it states a privacy commitment.
- **The app shell and its server host mount the one head context, an artifact page sets its head through the same hook, and one head builder serves the viewer and the build of a published site** (`RULE.SUPPORT.APPS.315` · MUST · skill:spn-apps/implement). Every artifact page carries its own title, description, canonical address and share tags both in the browser and in the built file, and a site stores no base address.
- **How the app serves the page to a crawler is not settled.** A web app is a static bundle with one `index.html`, one title and one description for every address, so a public page that must carry its own title, markup and status needs a server answer that the deployment chapter does not provide yet. The choice between pre-rendering at build, a rendering edge and a rendering service is the product's to make.

## What an application owns that a module never does

- **A running process (or, on the web, a mounted page).** A module ships no shell; it is composed into one.
- **Its Home.** A Home is the app's own page, and a module takes no part in it beyond the reads it exports as hooks; the app draws the page from them.
- **Every provider.** Infrastructure is app-wide by definition; a module reaches it, never provisions it.
- **The boot and shutdown order**, and the entries that boot's last phase mounts.
- **Its full entry set and its deployment shapes.** Which entries wake up is a deployment's selection over one build a module cannot make on its own.
- **The database connection and the schema set**, including which schema each module it hosts writes into.
- **Its own delivery and its own stamped version.** A hosted module ships inside its host and has no delivery of its own.
- **The commands `dev`, `start`, `stop`, `migrate` and `release` at the repository level** — a module answers `build`, `lint`, `format`, `clean` and `test` alone.

## What this file leaves out

The rules for how a support package's capability groups are structured, and how a module's own contract, services and repositories are shaped, are the module's own model — ask for `module.md` in this plugin. Which tiers a node owes as proof, and how a behaviour row is joined to the case proving it, are a separate subject — ask for `tests.md`.
