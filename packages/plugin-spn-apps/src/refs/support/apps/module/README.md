<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/02-constructs/02-support/04-apps/03-module.md",
        "seen": "b54298cd"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/02-support/04-apps/03-module/",
        "seen": "b7a685b2"
      }
    ]
  }
}
-->

# The module contract chain

Read this before you touch a module's `contract/`, `app/`, `entry/`, `migrations/` or `config/` folder. It tells you what a module is, what it publishes, how its three layers divide the work, and how one module reaches another.

**This is stack-agnostic.** Markers are rendered in each language's own morphology; the reference stack spells them `Command`, `Event`, `Service`, `Repository`, `Entity`, `Type`. A stack whose idiom differs renders the same markers its own way, and you never drop them just because the stack does not spell them that way.

## What a module is

When you open a module, you are looking at **one business domain** — users, orders, billing — carried as contract, implementation, entries and migrations in one self-contained folder. Delete the folder and you have removed the capability completely, schema history included. A module lives on one runtime, and the runtime decides which realization of the layer model it carries; read the layering the same way on either one — what changes per runtime is the realization, never the layering itself.

You will sometimes meet two modules describing one domain from two runtimes — a server module and a web module both realizing IAM. They share the domain's docs seats, but each stays its own folder, its own contract, its own deletion boundary. Do not merge them into one.

## The layer model

One rule generates the whole shape: business logic lives in `app/`; everything transport-specific lives in `entry/`. The seam between them is `contract/`. A Command goes in, a State comes out.

| Layer | Holds | Visible to |
| --- | --- | --- |
| `contract/` | States (Commands, States, Events, constants) as pure JSON-representable data, the service interfaces, their generated validators and method data, and the OpenAPI document. Where the module's contract is a package of its own (`module-contract-<code>-ts`, kind `CONTRACT`), it is that package's `src/contract/` and `openapi/openapi.json`, and it holds no function (`RULE.SUPPORT.APPS.304` · MUST · skill:spn-apps/implement) (`RULE.SUPPORT.APPS.305` · MUST · skill:spn-apps/implement) | Everyone — another module, an entry adapter, an API client, an agent tool |
| `app/` | The implementation: services owning the business logic, plus repositories, entities, support classes, utilities | This module only |
| `entry/` | Transport adapters — one per transport on the server (`api` · `queue` · `cli`), one on the web (`ui`, because the transport is the person) | The application's composition; each further transport is a sibling adapter |

You can replace the three layers independently. `contract/` publishes alone, and **MUST compile with `app/` absent** — that single property is what lets a caller build against a module it does not host, and lets a client ship to another runtime with no implementation behind it. You can rewrite `app/` behind an unchanged contract. You can add an `entry/` adapter without touching either, and switch it on per deployment as configuration.

**The dependency runs one way.** Nothing in `contract/` MAY reference `app/` or `entry/`. `app/` implements the contract, `entry/` consumes it, and a contract that reaches back into either has stopped being publishable. Treat every downstream artifact you see — a route, a validator, an API client, an agent tool schema — as a *projection* of `contract/`, never a second source of truth. If you find yourself about to edit one directly, stop: you would be making it describe a contract that does not exist.

The server module's five code seats — `contract/` · `app/` · `entry/` · `migrations/` · `config/` — each carry the code they need, and no more. A missing queue entry means no `entry/queue/`; no support classes means no `app/support/`. But when a part does exist, it lives in its one canonical seat — never invent a second home for it elsewhere.

## What a module publishes — the contract

### A state is data, never logic

The states seat holds Commands, States, Events, enums and constants, and it MUST be complete on its own — you should be able to compile an API client against it with `app/` absent.

| Construct | Carries | Compatibility |
| --- | --- | --- |
| **Command** | the caller's intent, in | forward-compatible — a new optional field may arrive at any time |
| **State** | the answer, out | backward-compatible — a published field is never removed, retyped or repurposed |
| **Event** | an immutable side-effect record, past-tense | append-only |
| **Enum** | a closed vocabulary, `UPPER_SNAKE_CASE` string values | additive only |

A state **MUST** be a single structured object — one consistent shape for success, failure and effects, never a bare scalar and never a shape that varies by code path. A state **MAY** list its effects (events emitted, notifications queued, tasks scheduled) so a caller sees the whole consequence of a command.

A command **MUST** carry the caller's intent only. Never write context the runtime already authenticated — the caller's own identity, their organization — into the command body; read it from the execution context instead. Write commands carry ids, never codes. Command handling **MUST** be idempotent, so retrying the same command yields the same outcome.

### Fields: how a state names and types them

**A field that is on or off is a boolean, and a status enum never stands in for it.** The naming chapter names three kinds of yes or no: a state reads `is`, `has` or `can` plus the word, an instruction stays a verb phrase, and the lifecycle is `isActive` over the column `active`. The job module's schedule says it in code: "Pause/disable is carried by `isActive`, so there is no separate CANCELLED state" (`module-server-job-ts/src/contract/states/schedule.ts`). The naming rule is `RULE.SUPPORT.APPS.232`.

**A field that may be absent is `T | null`, and never optional.**

**A shared shape is read before a field is written.** An address is `SPDataAddress`, or `SPDataAddressRegion` where a country and a city are all it holds; a currency is `SPCurrencyCodeType`, a country `SPCountryCodeType`, a language `SPLanguageCodeType`. They sit under `support-contract-ts/src/contract/states/common` and `models`, and a field of the same meaning takes their type.

**A value that comes in kinds is a base plus `mtype` plus one carrier for each kind**, such as a fee that is a percent (`CDTDecimal`) or a fixed amount (an amount and `SPCurrencyCodeType`), and never two nullable fields.

**A field that holds a person's data ends in one of the closed forms** (`RULE.SUPPORT.APPS.225` · MUST · skill:spn-apps/implement), and **an audit actor is never null**: the service chapter converts only when `createdBy` and `updatedBy` are both set.

### The read ladder — one entity at four richnesses

You model an entity at escalating richness so a consumer fetches exactly what it renders.

| Level | Built by | For |
| --- | --- | --- |
| `{State}Meta` | the chain root | the navigable label — id, scope, code or name, whether it is active |
| `{State}Info` | extends Meta | Meta plus description-class fields — card views, embedded lists |
| `{State}` | extends Info | Info plus timestamps and resolved audit actors — admin listings, detail reads |
| `{State}Details` | composed from fields, never extension | a detail page's whole payload: the full state plus its dependent sub-states |
| `{Anchor}Summary` | composed from fields, never extension | one line of a listing: the anchor plus the related states the line shows |

**Keep the extension chain strict** — a level that stops extending its parent breaks substitutability, and it breaks the one-mapper-per-level reuse the implementation is built on. Compose `Details` rather than extend it, because it aggregates; extending the state would force every sub-state into one inheritance chain.

**The published specification keeps the ladder** (`RULE.SUPPORT.APPS.219` · MUST · skill:spn-apps/implement). It composes each read level from the one below, the reference to its base and its own fields joined by `allOf`, so a client reads `RoleInfo = RoleMeta & {…}` with the fields it had before and no caller changes. Every component stays open, and a place that uses a level, a response, a container or a branch of a union, closes it with `unevaluatedProperties: false`. A level that re-declares a field of its base stays flat, and so does a variant whose base holds only `mtype`.

**A listing line that pairs entities is a `{Anchor}Summary`** (`RULE.SUPPORT.APPS.217` · MUST · skill:spn-apps/implement). The anchor's read model sits under the anchor's own name and is never null. Each related state sits under its own name, `null` when there is none and an array where there can be many, at the level the line needs. It is returned by `search{Anchor}Summaries` as a `{Anchor}SummarySearchResult`, and it maps to no table: the service builds each line from the bulk readers. Only the full state is universal — treat Meta, Info and Details as each optional, chosen independently, and never invent one to complete a set an entity genuinely lacks.

### Collection shapes — the plural is keyed, the List is ordered

| Shape | Carries | Use when |
| --- | --- | --- |
| `{State}s` | a map keyed by id | the caller looks entities up by id |
| `{State}List` | an ordered array | order is part of the answer |

Nest a wrapper's collection under a named field, never a bare top-level map or array. Search results carry their own shape — the ordered rows and the total, together — and if you iterate a map while depending on its order, you have written a bug that will not reproduce.

**A read returning the ordered `{State}List` is named for that type, never as a plural** (`DEC.SUPPORT.APPS.104`). A plural name promises the keyed map; write verbs are not governed.

### The service interface is the only seam a caller sees

Every method you declare takes exactly one Command and returns exactly one State (or a collection wrapper) — no positional scalars, no shape that varies by code path. Declare on the interface only what callers call. Keep implementation-internal readers and mappers off it, and promote a method a cross-module caller genuinely needs onto it deliberately — never let a caller reach around it. The interface holds no logic, imports no implementation, and **MUST** compile with `app/` absent.

### The method families are a closed set

Every entity, every module, every stack gets the same families. Spell a capability in these before you invent a verb, and generate only what a caller actually uses.

| Family | Shape | Returns |
| --- | --- | --- |
| get | `get{State}` | the full state |
| bulk get | `get{State}s` | the keyed map |
| Meta / Info reads | `get{State}Meta` · `get{State}Metas` · `get{State}Info` · `get{State}Infos` | that level, single or keyed plural |
| all | `getAll{State}List` · `get{State}List` · `get{State}ListBy{Scope}` | the ordered list |
| search | `search{State}s` · `search{State}Infos` · `search{Anchor}Summaries` | rows plus a total |
| details | `get{State}Details` | the composed payload |
| key lookup | `get{State}ByCode` · `…ByToken` · `…ByHost` | the full state |
| create · update | `create{State}` · `update{State}` | the full state |
| active toggle | `update{State}Active` | the full state |
| delete | `delete{State}` | the boolean result |
| junction set ops | `create{State}{Y}s` · `delete{State}{Y}s` | the boolean result, or the parent state |

There is no `bulk` verb — write a many-read as the plural of its read level. `getAll` is unbounded, and that is a commitment: reach for it only for a closed reference set the platform itself controls, and use `search` — which can page — for anything a tenant can grow. Search comes in twins — state rows for permission-gated admin listings, info rows for authenticated pickers. Return the canonical read shape from a mutation, the same state a fresh read would return.

The commands behind these families are a **closed set of reusable primitives** — the empty command, single get, bulk get, key lookup, active toggle, the boolean result. Reuse a primitive before you define a bespoke command; a bespoke command for "get by id" is a defect you are introducing, not a style choice.

### The generated client — one entry for each module

**A generated client has one entry for each module, and each operation in it is named by its contract method** (`RULE.SUPPORT.APPS.314` · MUST · skill:spn-apps/implement). A caller reaches `searchRoles` in the IAM module's entry and `getCountry` in the master-data module's, never a name that carries the module twice.

- The module is the operation's tag in the OpenAPI document. An operation with no tag, a route the framework serves, is grouped under an entry of its own.
- The name is the method's name in the stack's own naming style. The module's code leaves the name, because the entry already says it.
- Names are unique within a module, and codegen refuses a duplicate, naming both operations. The same name in two modules is fine: each module is its own entry.
- The document is never changed for the client's sake. The operation id stays `<code>_<method>` (`iam_searchRoles`), which keeps it unique across the merged document, and the client reads the module from the tag.
- A generated client is deterministic: the same document gives the same entries.
- A state, a command or an enum the contract names is written once in the document under the name the contract gives it, and every use refers to it, so a client carries each by that name and its types come from the contract. A schema that reads differently going in and coming out is written once for each, and the input form takes `Input` after its name. Two contracts that publish one name for two different shapes are refused, naming both.

`providers/ts/11-generation.md` shows how the TypeScript stack renders each entry.

### Enums, permission codes and error codes are contract constants

Enum values are stable and additive; tolerate unknown values from a newer producer rather than rejecting them. Permission codes form families — `<MOD>_<FAMILY>_<TIER>`, tiers `VIEW` · `MANAGE` · `ADMIN`, cumulative. Error codes are namespaced — `ERROR.STD.*` or `ERROR.<MOD>.<NAME>` — each carrying a category mapped to an HTTP status exactly once, and a public structured `data` object that carries nothing internal.

**Anti-enumeration is a MUST**: resolve an id outside the caller's scope to NOT_FOUND, never UNAUTHORIZED; return one generic UNAUTHENTICATED for a failed login regardless of which factor failed.

### Polymorphic shapes are a base plus extending variants

Declare one discriminator, `mtype`, on a polymorphic family's base, typed as the family's closed enum, and redeclare `mtype` as its own literal on each variant. `mtype` is required and immutable for the life of the value — treat a change of kind as a new value, never a mutation. Select the variant schema named by `mtype` and validate the whole value against it before you treat it as that variant; fail validation on an unknown `mtype`, never let it pass through. Declare a family as a base plus extending variants — never a union alias listing the variants side by side, which gives generation nothing to name and leaves a consumer no shape to hold while the kind is still unknown.

**A file, a stored record and a value each say their kind in one fixed place** (`RULE.SUPPORT.APPS.375` · MUST · skill:spn-apps/implement). A kind a database filters on is a column of its own.

- **A `spn.*.json` file says its kind in `mtype` at the root**, with that kind's fields beside it. It holds no `config`, `type` or `kind`.
- **A database row or a dataset record says its kind in `<entity>Type`**, a plain column (`datasetType`, `siteType`, `pageType`).
- **What only some kinds of a stored entity have sits in `config`**, a family of variants extending one base by `mtype`. Kinds that share every field have no `config`; a kind with no field of its own holds `mtype` alone, or a null `config` where the contract declares it nullable.
- **A value inside a file, a record or a request says its kind in `mtype`.**

## What only this module sees — the app layer

`app/` is module-private. What crosses in is a Command; what crosses out is a State returned by a contract service. Two seams run through it, and they are the whole of its structure: **one seam out** — the contract services the module implements — and **one seam down** — the repositories, the only code touching storage. Read entities, utils and support as internal parts of one of those two.

`app/` is module-private with exactly two exceptions (`RULE.SUPPORT.APPS.032` · MUST · skill:spn-apps/implement); the boot registering every module's entities with the shared data layer is the one visibility exception, and the entities folder is the only `app/` seat it may reach (`RULE.SUPPORT.APPS.010` · MUST · skill:spn-apps/implement). **The authorization gate sits on the contract service method, never on the entry** (`RULE.SUPPORT.APPS.046` · MUST · skill:spn-apps/implement), so every transport passes the same gate; a pre-authentication method carries none, and an asynchronous re-entry authorized when its event was produced is deliberately ungated and documented as such. Services own the asynchronous re-entry (`RULE.SUPPORT.APPS.012` · MUST · skill:spn-apps/implement): nothing else in `app/` consumes from a queue.

| Concern | Service | Repository |
| --- | --- | --- |
| Business rules | owns every guarantee, named as explicit checks | none — trusts its calling service |
| Storage access | never queries storage directly | owns every query and persistence op |
| Shapes | maps entities to contract states | entities in, entities out — never contract states |
| Transactions | opens one per contract operation | joins the ambient transaction, never begins one |
| Authorization | gates every contract method | none — every call arrives already gated |
| Cache | builds and invalidates the read model | none |

**Route every write to a module's storage through the owning service** — that is what keeps authorization, invariants, cache invalidation, audit and events from being skipped. Never list a repository in a contract, and never call one from an entry or from another module — only the owning module's own services call it.

**A handler is called for every transaction the framework closes** (`RULE.SUPPORT.APPS.224` · MUST · skill:spn-apps/implement). Work that belongs to every transaction, such as recording what changed, needs no call site: a module or the app registers handlers once, at boot, through `getTransactionHandlers`, and the framework calls them for every transaction it closes. Each module's handlers run in boot order, then the app's, so the app acts on what the modules left. A producer never names its handler: it collects what it wants handled under a typed key, and a handler takes what it handles from the transaction by that key, so a module mounted here, remote or absent changes no producer. Work collected under a key is handled by a keyed handler, which a manager answers through `getTransactionCollectHandlers` in the same way. A handler runs inside the transaction before it commits, and its throw rolls the transaction back. Work that may be lost, such as clearing a cache, uses the transaction's hooks; work that must not be lost uses a key with the phase `AFTER_COMMIT`.

Work that is part of the save and work that must follow it are told apart by one question: must this succeed for the save to succeed? **A collect key fixes its phase, `BEFORE_COMMIT` or `AFTER_COMMIT`, and one keyed handler per key does the work** (`RULE.SUPPORT.APPS.224` · MUST · skill:spn-apps/implement). A `BEFORE_COMMIT` key is performed before the commit, and a throw rolls the save back. An `AFTER_COMMIT` key is kept with the transaction, performed after the commit, and retried until it succeeds. One handler shape serves both, so there is no second kind of handler for kept work. These rules hold it (`RULE.SUPPORT.APPS.260` · MUST · skill:spn-apps/implement):

1. **The key fixes the phase.** A producer reads at its call site what it is promised, and a key's phase is the same in every service.
2. **Kept work is data, never a function.** Only a key and an item can be stored and found again by a process that never saw the transaction.
3. **A key with no handler fails the save.** The framework's handler throws before commit, so nothing collected vanishes unseen.
4. **A module's handler for a key outranks the app's.** The module mounted beside the producer writes in the transaction, and the app's handler is the fallback. Two handlers at one level are refused at boot.
5. **After-commit work is safe to do twice.** It is done at least once: in the request, then by the restart pass and the timer, each claim leased.
6. **A kept item is a stored format.** A row written by one release is done by the next, so an item only gains fields, and a key is never renamed. A breaking change takes a new key.
7. **There is no order between items.** The queue promises none, so nothing kept needs a version.
8. **The store is the app's.** Kept items live in `platform.{app}_transaction_bound_write`, made by the `MIGRATE` run. The store's owner is the app code, not the service, so services that share an app code share its one table, and a key name is unique within an app. A service drops a key's handler only once that key's rows are gone or parked, and a pass parks every row past the default maximum age whatever its key. This is the one stated exception to every table belonging to one module, and to the module prefix every schema object carries (`RULE.SUPPORT.APPS.254` · MUST · skill:spn-apps/implement), because the table and its enum start with the app's code.

**A transaction of its own is for a write that must outlive its caller — SHOULD** (`RULE.SUPPORT.APPS.229` · MUST · skill:spn-apps/implement). It runs before the caller's transaction opens and never inside it, and a write that must never run inside a transaction declares `NEVER`.

When you write a service method, compose the same nine steps, in order, each one declared line rather than hand-written control flow: gate → transaction open (writes) → data reach (the kind the method declares with `@SPDataReach`; a method that declares nothing is `ORG`) → cached read (reads) → repository work → cache invalidation → post-commit publish (work that must not be lost is kept with the transaction by key; only work that may be lost uses a plain after-commit function) → audit → canonical re-read. Omit the steps a method does not need; never reorder them.

**What leaves this layer — exactly two exceptions**, named here so you do not have to decide case by case:

| Folder | Published | Why |
| --- | --- | --- |
| `services/` · `repositories/` · `support/` | no | this is how the module works; a consumer coupling to it couples to a decision meant to change |
| `entities/` | yes | another module's repository may need to express a declared cross-schema join, and a join needs the key it joins on |
| `utils/` | yes | a pure function exposes no interior — publishing a service would leak how the module works; publishing input-to-output leaks nothing |

An entity's join keys and a pure function's signature are stable by construction; treat everything else in `app/` as not. Reach the rest through the module's contract services — never reach into this layer directly, whichever module you are working from.

### Support — by area, then by kind of file

`app/support/` is the internal toolkit behind the services. Organize it the same way in a module and in an app. Give each subject of the toolkit one **area**: a folder directly under `support/`, named with a full word. Put no file directly in `support/`, so every file has an area that owns it. An area may hold a sub-area, laid out the same way.

| Kind | What it is | Where it sits in its area |
| --- | --- | --- |
| **Manager** | a class that runs a lifecycle, such as create, start, stop and sync, or that owns the providers of a seam | the top of the area |
| **Provider** | a class that implements a seam's interface for one vendor or one stack | the area's `providers/` folder |
| **Simple class** | a class that holds values through its constructor and uses them across its methods, and is neither a manager nor a provider | the top of the area |
| **Util** | an independent function: input in, output out. It works by itself or through other utils | the area's `utils/` folder, in a file named for its subject |
| **Types** | the area's interfaces and types, a seam's interface included | the area's one types file |
| **Constants** | the area's constants | the area's one constants file |

A **seam** is one interface with an implementation behind it for each vendor or stack. A service calls a manager or a util. A provider is built by a service or by a manager. A util calls other utils. It never builds a provider, and never calls a service or a manager.

- **Write a util as an independent function: input in, output out.** It is a low-level building block that works by itself or by calling other utils. It may read a file, run a command or read the environment. Never call a service or a manager from a util, and never build a provider in one. A util builds no class of the area and calls none, a simple class included. Keep a helper that only one util file uses private to that file.
- **Let a util read the app's global object where it needs to**: the app's configuration, and a provider the app set up at boot, such as the logger. The object is a standard every app has, so a util of the module's own `app/utils/` may read it too. That is using what the app already holds, not building a provider. Through that object a util still never reaches a service or a manager.
- **Do not read a support area's utils as the module's own `app/utils/`.** A util of `app/utils/` reads no file, runs no command and reaches no resource, and that folder is published. A util of a support area is internal, like everything in support.
- **Make a class only for a lifecycle, or for values held through its constructor and used across its methods.** A simple class is right for the second reason: an object holds values, and several of its methods use them.
- **Never make a class only to hold functions.** Here is the test. A class that has no constructor, extends no class, implements no interface and holds only functions is a group of static functions. That is a util module. Write it as one file in the area's `utils/` folder that holds those functions, the private ones too, and never as a class.
- **Make a function a method only where it is part of a manager's or a provider's own job**: a step of its lifecycle, or work on the values or the providers the object holds. A method of a simple class uses the values that class holds. Every other function is a util.
- **Export one class from a class file, and nothing else.** A file named for a class promises that class to every file that imports it. Move a function a class file would export to the area's utils.
- **Pick a provider where the knowledge to pick it is**: in a manager that owns the seam, or in the service itself. Think of a service that processes a file. It reads the file's type, and builds the parser for that type. The value that decides arrives with the call, so nothing at boot could have picked the parser. A util never builds a provider. A class that abstracts a vendor follows the provider seam: one interface, an `mtype`-selected implementation per vendor, configuration as data.
- **Give every class and every exported type its area as a prefix**: the area, then the subject, then the word for its kind, such as manager, store or reader. A provider ends with its vendor or its stack. A sub-area uses its own name, in the singular, and never the parent's before it. A seam's interface carries the area too, and the seam's subject where an area has more than one seam. An area declares its prefix, and it may be a short code where the area's name is long; the app states each area's prefix once. In a module the module's code is the prefix, and the area follows it only where the module's support holds more than one area.
- **Build a class as an object.** A manager and a provider hold their own state, and a static method never stands in for a function.
- **Put the tests in the same areas**: one folder for each area, under the area's own name.

How a kind is declared, and what its file is called, belong to the stack. For TypeScript, read `providers/ts/03-structure.md` and `providers/ts/02-naming.md` in this same plugin.

## How the outside reaches it — entry

Every adapter you write is the same equation: **parse** the transport's input into a Command, **execute** the matching contract service method, **render** the returned State back in the transport's terms. Put nothing else into an adapter — no branching on business conditions, no storage, no composition across services. A guarantee you enforce at an entry is a guarantee the other transports do not have, so put authorization, invariants, audit, transactions and cache on the contract service method, never the adapter.

**The set of server transports is closed at three** — HTTP API, queue listener, CLI. Do not treat a scheduler as a fourth: it fires and calls an entry, as any caller does, so a cron-triggered run arrives as `CLI` and a durable job as `QUEUE`. Which of a module's declared entries actually start is deployment configuration, not something you decide in code.

Follow one grammar for every API route you add — `/{module}/{entity}[/{sub-entity}][/{suffix}]` — module-prefixed, singular kebab-case nouns, GET for every read, POST for every write and every search, no version prefix, and a path parameter only as a `{field}` of the route tag that is also a field of the command. A method has a public route only when its JSDoc carries one `@route METHOD /path/{field}` tag (`RULE.SUPPORT.APPS.302` · MUST · skill:spn-apps/implement); a method with no tag is internal and is reached on the remote route only. A controller declares no method and no path: each handler is `@SPAPIRoute(methodData, options?)`, and the plain form `@SPAPIRoute(method, path, options?)` keeps a route that is not one command in and one state out (`RULE.SUPPORT.APPS.303` · MUST · skill:spn-apps/implement). Stack read levels as suffixes: `/X` (state) · `/X/meta` · `/X/info` · `/X/details`, each with `/bulk`, `/all` or `/search` where the entity needs it. A Summary search is routed as `POST /{module}/{entity}/summary/search`. A route names a state and an operation on it and never who calls it: one path serves every caller, and the gate behind it decides who may call, so a role, audience or app is never a segment of the path. A parent's act on its child is on the child's routes (`/org/child/update`, `/org/child/active`, `/org/child/search`), and the platform calls them as any parent does.

**The API entry also serves a module's contract services to the other services of the platform, on the remote route.** It is the HTTP API and not a fourth entry. The module's manager lists its contract services (name, methods as data, what implements it), boot registers each, and the entry mounts one route for all of them, which reads the module, the service and the method from the request: `POST /remote` with the passport header and the calling service's credential header. The order **MUST** hold: check the calling service first (a good credential naming one of the platform's trusted services), before the body is read; find the contract service among those registered; find the method among those the methods data lists; validate the command; build the execution context from the passport (a passport that cannot be read or is refused ends the call as unauthenticated, and no passport runs with no caller); run the method; validate the result. The route listens on a port of its own (`{CODE}_DEPLOYMENT_API_REMOTE_PORT`; no port, no listener), keeps no list of who may call what (authorization stays on the service method), answers as the public API does, and keeps the passport and the service credential out of logged headers. A contract may hold methods that carry no `@route` tag, such as one that returns an opened secret to another module, so no public call can reach them. A person's address is counted from the right of the forwarded-address header, by the number of proxies in front of each listener (`{CODE}_API_TRUSTED_PROXIES`, `{CODE}_API_REMOTE_TRUSTED_PROXIES`), and a route's rate limit is counted in the service's shared cache, so it is one limit however many instances serve the route.

**The remote route listens on a port of its own** (`RULE.SUPPORT.APPS.172` · MUST · skill:spn-apps/implement): `{CODE}_DEPLOYMENT_API_REMOTE_PORT`. A service that sets none opens no remote listener and serves no contract to others. The set of entries stays three (`RULE.SUPPORT.APPS.005` · MUST · skill:spn-apps/implement).

**A remote call never waits past its timeout, is never sent twice, and meets a breaker once the other service stops answering** (`RULE.SUPPORT.APPS.381` · MUST · skill:spn-apps/implement). After five unanswered calls in thirty seconds a module's breaker opens for fifteen, and a call then fails at once with the same `DOWNSTREAM_ERROR` and sends nothing; when the fifteen are over one trial call goes through, and its success closes the breaker. A refusal the other service sent is an answer and never counts. The numbers are `{CODE}_REMOTE_BREAKER_FAILURES`, `_WINDOW_SECONDS` and `_OPEN_SECONDS` (5, 30 and 15, each a whole number above 0). A caller shows a degraded state where the module can run without the other, and fails the request where it is core.

**The person's address is counted from the right of the forwarded-address header** (`RULE.SUPPORT.APPS.176` · MUST · skill:spn-apps/implement). Each listener is told how many proxies stand in front of it, `{APP}_DEPLOYMENT_API_TRUSTED_PROXIES` for the public one and `{APP}_DEPLOYMENT_API_REMOTE_TRUSTED_PROXIES` for the remote one, each `0` unless set.

**A route names a state and an operation on it, and never who calls it** (`RULE.SUPPORT.APPS.261` · MUST · skill:spn-apps/implement). One path serves every caller, and the gate behind it decides who may call; a caller's role, audience or app is never a path segment. A parent's act on its child is on the child's routes, `/org/child/update`.

**A public route declares its defenses on the route itself, beside the command it accepts** (`RULE.SUPPORT.APPS.078` · MUST · skill:spn-apps/implement), in two independent dials. **The framework counts, and never verifies** (`RULE.SUPPORT.APPS.177` · MUST · skill:spn-apps/implement): you never write the counter, it is kept in the service's shared cache so a limit is one limit across instances, and verifying a solution is the application's own vendor call.

A queue listener you write consumes a message, parses it into the contract Event, rehydrates the recorded actor into a fresh execution context, then hands the work to a service — never business logic of its own. Make handling idempotent through the event's request key, and run it under a real principal — the originating actor or an explicit system actor, never context-free. Subscribe only to topics your module's migrations made. The migration runs first, as it does for a table, because nothing creates a missing topic: a subscribe or a publish to a topic that does not exist is an error that names the topic (`RULE.SUPPORT.APPS.178` · MUST · skill:spn-apps/implement).

**A request may run as if at another moment, only where the deployment is non-production and trusts it** (`RULE.SUPPORT.APPS.268` · MUST · skill:spn-apps/implement). The API entry reads `x-spn-simulate-at`, an ISO 8601 time with its offset, under an `NP` workload with `{CODE}_API_SIMULATION_TRUSTED` `true`, ignores it anywhere else, and refuses a value it cannot use. A service whose workload is `PROD` and whose setting is `true` refuses to start. The service then sets the dates it writes for a business record from the trusted simulated time, or the real time when there is none (`RULE.SUPPORT.APPS.267` · MUST · skill:spn-apps/implement), and the repository only saves them. What grants, limits, bills or proves access never follows it, and nor does an audit row. The simulation travels to another service as a header beside the passport, and on the queue as a header of the message beside its trace, never in the event's body. Each receiver applies its own trust, and a value it cannot use is treated as absent, so retries and delivery deadlines run on the real clock.

**Naming a topic.** A topic is named `{module}[-{usecase}]-{kind}`, a pattern the modules keep and no framework checks. The kind is one of four: `events` (what happened; the module writes, any module reads), `requests` (work given to the module; any module writes, the module reads), `answers` (a reply to something that expects one; the one asked writes, the asker reads) and `tasks` (the module's own background work, `{module}-{usecase}-tasks`; no other module reads or writes it, except JOB firing that module's own schedule onto it, and its types stay out of the remote barrel). To choose: an answer needed now is a service call, telling others is `events`, asking a module is its `requests`, and a module's own background work is `tasks`. The default `{module}-events` is polymorphic by `mtype`; a `{module}-{usecase}-events` topic serves a busy, sensitive or differently retried case. An event is named in the past tense, carries ids and minimal context, and is published after commit, and a reader ignores an `mtype` it does not know. A reader's subscriber id is `{reader}-{topic}`; a module's own `tasks` topic already leads with the module's code, so its own name stands for it. Three facts describe the code today: the error topic is the pair `{topic}-error`, made by the queue provider with the main topic and named by no module; a topic name carries no environment, because each environment has its own broker; and the provider sets no message key, so a reader dedupes on the event's `requestKey` and relies on no order between records.

A CLI controller declares one command per contract service method, its flags derived from the Command contract. Keep the run one-shot: it executes once, and the outcome becomes the process exit code.

**A command's words and options are declared in the contract, by the `@cli` tag, and the controller takes them from there** (`RULE.SUPPORT.APPS.309` · MUST · skill:spn-apps/implement). The words, the positionals, the options and the result schema come from the method data the generator writes, as a route does for `@SPAPIRoute(I<Mod><X>ServiceMethods.<method>)`, so the flag surface is never a twin. Today `SPCLIController` and `@SPCLICommand` stay valid with the command written on the decorator; once the framework's CLI manager reads the method data, `@SPCLICommand(I<Mod><X>ServiceMethods.<method>)` takes the words and schemas from it. A command with a secret field prompts at a terminal and, with none, reads the variable the manifest names or fails naming it. A contract's `cli/commands.json` is generated, committed and shipped beside its OpenAPI document, and refused stale or missing (`RULE.SUPPORT.APPS.310` · MUST · skill:spn-apps/implement).

**A contract imports only contracts, and the graph between them has no cycle** (`RULE.SUPPORT.APPS.308` · MUST · skill:spn-apps/implement). A breaking change to a state is breaking for every contract naming it, an import is pinned by range, and a shared contract holds only the states no module owns. A contract holds enums, states, commands, events and results, service interfaces with `@route` and `@cli` tags, generated validators and method data, and constants that are plain data; never a function, a class or a decorator outside generated files.

## Migrations travel with the module

Treat `migrations/` as the module's only schema-change path — never run DDL by hand and never rely on ORM auto-sync, anywhere including local. Write files timestamped and **append-only**: once a migration has run anywhere, it is immutable, so write a correction as a new migration rather than editing an old one. The runner merges every module's migrations into one global ascending order by numeric version, ties by module code, tracked by module and version per application, so two modules that share a version both run. A migration writes only its own module's tables; rows that belong to another module (permissions, roles and enablements to IAM, labels and entity types to MDM) travel as a contribution that the owner applies, and a changed frozen migration stops the run at preflight. Implement `up` on every migration, and implement `down` where the change is reversible. Runs happen over the migration connection only, the only DDL-capable credential the application ever holds, in a run mode that starts no entries.

**While the stage is ALPHA, the migration that owns a table is edited in every repository, instead of adding a migration or an `ALTER`, and the stack is reset clean before testing** (`RULE.SUPPORT.APPS.246` · MUST · skill:spn-apps/implement). The move to beta collapses a repository's migrations into one baseline before the first append-only migration, so the append-only rule above holds from then on. A module's migrations write only its own tables; what a module has for another module travels as a contribution the owner applies. **A contribution for an owner held in another service travels on `POST /remote-migration`, a route of the framework's own, and is never a contract method** (`RULE.SUPPORT.APPS.256` · MUST · skill:spn-apps/implement). It sits beside the remote route on the same listener, behind the same service credential check, and the owner's own migration hooks apply it under the owner's lock.

## Config is one namespace the module carries with it

A module's configuration is one namespace, declared by the module and populated once at boot from the environment. Read it thereafter through the module reference, never by reading the environment directly — a variable you read anywhere but boot is an undeclared dependency, invisible to validation and impossible to supply in a test that stands the module up with no environment at all. Stay inside your own `{CODE}_{MODULE}_*` prefix; never read outside it. When your setting is a fact the estate publishes, the estate's key carries no module's name, and the application's own settings write your key as a `${…}` reference to it (`RULE.SUPPORT.INFRA.111` · MUST · check:subjects).

**Code never branches on the name of an environment, and it reads a setting named for what it does** (`RULE.SUPPORT.APPS.233` · MUST · skill:spn-apps/implement). The estate sets that setting for each environment, so a new environment needs no change in the code. Two variables are unprefixed, `APP_ENV` (the setup whose env file loads) and `APP_MODE` (the run mode that filters which declared entries start); both are launcher facts, set by the operator or the command line and never inside an env file (`RULE.SUPPORT.APPS.056` · MUST · skill:spn-apps/implement). No manifest lists an app's run modes.

## How one module reaches another

Treat cross-module composition as service composition. Ask the owning module's contract services for what another module needs — **never reach into its internals, and never call its repositories.** That is what keeps the monolith/microservice choice reversible: a caller depends on the contract, not on the deployment.

Two narrow exceptions let data cross the boundary without a service call:

- **Declared entity joins.** You may reference another module's rows by id, and join them in a read, only along a dependency your own manifest declares. Never join into a module you do not depend on, and route every *write* through the owning module's contract services regardless.
- **Asynchronous events.** Send a cross-module write request that nobody waits on as a queue event carrying an idempotency key, so at-least-once delivery is safe to act on. The queue carries events only, never Commands or States, and you publish post-commit — rolled-back work emits nothing. Work that must not be lost after commit is kept with the transaction by key.

Hold both paths to the same discipline as a direct call: route every read and write on the asynchronous path through services, so you never skip a guarantee just because the call crossed a queue instead of a method signature.

## Naming across stacks — one grammar, every language

Contract names live at two altitudes. **Wire names are identical on every stack, byte for byte** — enum values, permission and error codes, JSON keys, the `mtype` discriminator. **Declaration names render a foundation concept in a stack's own idiom** — the reference stack marks an enum vocabulary with the `Type` suffix; a snake_case stack renders the same marker as `_type`. Never drop the marker, vary it per module, or touch the wire values behind it, whichever stack you are in.

## The web module — the same layers, a person as the transport

A web module carries the same three layers, but expect most modules to never earn more than `entry/ui/` — the thin form, and the default. The generated API client is already the contract-derived client of the platform surface, so wrap it in a local service only when the module owns genuine client-side domain logic (offline operation, local persistence, a complex editor evaluating without a round trip). That is the full form, and it brings a local contract with it — states and service interfaces under the same seam discipline the server follows, but carrying **no permission codes**: authorization is decided on the server, so cite the server's permission code rather than declaring a second one.

`entry/ui/` holds `pages` (routes and composition), `containers` (the framed parts a page is assembled from), `components` (props in, events out, no data fetching of their own), `hooks` (the only layer that calls the generated client, one hook per concern) and `utils` (pure presentational helpers — label lookups, formatting, never a business rule). It holds `widgets` where the module ships embeddable units.

**A web prop is typed by a contract state, command or result as it is, or as a union narrowed with `in`, and never by `Partial`, `Pick`, `Omit` or an intersection of it** (`RULE.SUPPORT.APPS.243` · MUST · skill:spn-apps/implement). The prop then keeps the shape the contract promises.

**A module's shared list and record page take the app's own additions: columns on a list, sections on a record page** (`RULE.SUPPORT.APPS.265` · MUST · skill:spn-apps/implement). The module draws an addition after its own fields and never drops one of its own, and it never learns which module an addition comes from: the app passes it in as props. A stored extra field stays a custom field of the platform's extensible-records module.

A web module also declares the units it offers a Surface site, by layer, in `<MOD>_WEB_UNITS`; the Surface chapter on how a web module declares its units says how (`RULE.SUPPORT.SURFACE.718` · MUST · skill:spn-surface/design).

### A page, its key and its address

A page owns one screen and is the only thing an address lands on. It reads the address, places containers, and carries no business logic. Hold a page to these rules. A rule marked proposed is one the developer has not confirmed.

- **A web module ships its pages as one typed constant, `<MOD>_WEB_UNITS`, and ships no path, no menu entry and no link builder** (`RULE.SUPPORT.APPS.186` · MUST · skill:spn-apps/implement). Each page has a key (`IAM_WEB_UNITS.PRINCIPAL_LIST`), `load` (`null` while designed and not built), `needs` (`authz`, `enablements`), `params` and a required `surface`. A page publishes its key, its `needs` and its `params`, and `surface` is advisory (`RULE.SUPPORT.APPS.288` · MUST · skill:spn-apps/implement). A page says what it needs (`RULE.SUPPORT.APPS.187` · MUST · skill:spn-apps/implement).
- **The menu is the app's own list, and an entry names a page by its key** (`RULE.SUPPORT.APPS.190` · MUST · skill:spn-apps/implement). Its order, groups, labels and icons are the app's.
- **The entry in view is the one whose address the current address is at or under** (`RULE.SUPPORT.APPS.191` · MUST · skill:spn-apps/implement). So the page of one record marks the entry of its list.
- **An app picks one base for each module it mounts, and every page of the module stands under it** (`RULE.SUPPORT.APPS.204` · MUST · skill:spn-apps/implement). The first word of an address is the app's choice, and an address never carries its place in the menu (`RULE.SUPPORT.APPS.192` · MUST · skill:spn-apps/implement). A module gives no name for itself; the app writes each page's full address in its own row (`APP_MOUNTS`, `prepareAppPages`).
- **A module's page may declare itself public with an address of its own, outside the base of its mount** (`RULE.SUPPORT.APPS.316` · MUST · skill:spn-apps/implement). Its entry is marked `isPublic`, carries the absolute address and has no `needs`. The app lists it by key in its public group, nowhere else and at no other address.
- **An app's own page, such as Home, takes a plain word of the app's own.** It may not put one of its own pages under the base of a mounted module.
- **A Home is the app's own page, and a module takes no part in it beyond the reads it exports as hooks.** The app draws the page from them.
- **An address that changes answers with a redirect** (`RULE.SUPPORT.APPS.193` · MUST · skill:spn-apps/implement). The redirect is the app's own, a `{ from, page }` entry in the list the app passes, checked at start-up.
- **On a `RECORD_HOME` page with its `GROUPS` case, the swap of the items for the groups changes the address** (`RULE.SUPPORT.SURFACE.079` · MUST · skill:spn-surface/design).
- **An address has two parts** (`RULE.SUPPORT.APPS.194` · MUST · skill:spn-apps/implement). The path names the page. The part after `#` names an overlay any page can have, so a link to it works from every page. That part is never sent to a server.
- **The app's navigation seam changes only the part after `#` where an address begins with `#`. Proposed** (`RULE.SUPPORT.APPS.197` · MUST · skill:spn-apps/implement).
- **How a screen is shown is the choice of whoever builds the page, and nothing is configured for it** (`RULE.SUPPORT.APPS.198` · MUST · skill:spn-apps/implement). A page places a container on itself, or in a dialog or a sheet.
- **Show an overlay through the overlay context, and never place one in the page's own tree** (`RULE.SUPPORT.APPS.195` · MUST · skill:spn-apps/implement). One host draws every overlay of the app.
- **An overlay that has an address is shown while the address matches, and removed when it does not. Proposed** (`RULE.SUPPORT.APPS.196` · MUST · skill:spn-apps/implement). Closing it moves to the address of the page beneath. The app's own router says whether the address matches. Not every overlay needs an address: a confirmation opens by the page's own state.

What a page knows and what a container takes, the four ways a partner builds on the web, and the provider a partner mounts are in `../shape.md` in this plugin.

## What this does not cover

The rules for *changing* a published contract — additive versus breaking, the secrets discipline, the compatibility review gate — are the review gate rather than the model. Find them in `module-changes.md` in this same plugin; reach for it when the question is whether a change you are making is safe to ship.
