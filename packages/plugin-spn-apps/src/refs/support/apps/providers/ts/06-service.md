<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/04-capabilities/02-support/04-apps/10-providers/ts/06-service.md",
        "seen": "05d99ecb"
      }
    ]
  }
}
-->

# Service — the canonical service

**Source of truth:** the foundation's `10-providers/ts/06-service.md`. Read this as the restatement; that chapter governs, and it carries the worked code this ref summarizes.

**Every module service takes one shape.** Learn it once and you can read any of them. Generate a new service to this template, and refactor an existing one toward it.

## The contract triple

**Each entity has these parallel files, the same in every module.**

| File | Holds |
| --- | --- |
| `contract/services/I<MOD><X>Service.ts` | the interface the implementation class implements |
| `contract/states/<entity>.ts` | read levels, wrappers, commands, enums, events |
| `contract/validators/<entity>.ts` | the schemas mirroring every state — generated, never hand-edited |

**A state and its validator must not drift.** The schema is what the API enforces and what the generated client sees, so a change to the state alone is invisible at runtime.

**Command in, state out.** Every contract method takes exactly one command and returns a state or a wrapper. Reuse the shared primitives before minting a bespoke command. A tenant command never carries `orgId` or an actor field, because those come from the execution context.

## Polymorphic states

**One question settles whether a state may vary: is there a row behind it?**

| The state is | Polymorphic | Where variance lives |
| --- | --- | --- |
| entity-backed — a state with a matching entity | never | a nested carrier, usually `<X>Config`: an `mtype` base with `extends` variants, persisted to one JSONB column |
| virtual — a flow outcome, a challenge, a declaration, with no row | may be | the state itself |

**A row has exactly one shape, so pushing the variance inward is the only way to keep the table single-shape and still vary.**

**The carrier is named for its role on the host, not always `Config`.** The rule is the placement rather than the word.

**A variant's write-only half rides under `internal`**, typed as a companion. Those fields are persisted, then nulled by the read mapper or dropped wholesale.

**The entity carries a denormalized, indexable `<noun>_type` column written in sync with the carrier's `mtype`**, and a write-path guard rejects a mismatch.

## The interface and the class

**Declare only what a controller or another module calls.** Group by state, one banner per entity, with the details read after its sub-state methods.

**Keep the internal cached-read tier public on the class but out of the contract**, unless a cross-module caller needs it. Keep the mappers private.

**The implementation class is ordered mappers, then cached reads, then contract methods, then writes.** Every private member takes a leading underscore.

**The registry exposes each service twice**, usually as one instance: `services.contract.<x>Service` typed as the interface, and `services.impl.<x>Service` typed as the class. The implementation registry is the sanctioned internal surface. Reaching into another module's implementation for anything not designed as internal surface bypasses gates. **`services.impl` exists only where the module is mounted.** A service that holds a module remotely has `services.contract` and nothing else, so a call into `impl` does not compile there; a module's inner services are reachable in the same process only.

**A service reaches its repositories and its siblings through the module singleton at call time**, never through constructor wiring. That is what makes the pattern cycle-proof.

**A module's runtime manager answers every method the interface names.** A module has a typed interface (`SPModule<MOD>`, extending `SPServiceAppRuntimeModule`, with a member of its own such as an SDK client declared on that type), a runtime manager `<MOD>RuntimeModuleManager` (`moduleConfig`, `initModule`, `getEntities`, `getMigrations`, `getMigrationContributions`, `getMigrationContributionHooks`, `getAPIControllers`, `getAPIRemoteServices`, `getQueueListeners`, `getTransactionHandlers`, `getTransactionCollectHandlers`, `getAnalyticsHandlers`, `getRecordHandlers`, `getCLIControllers`, `getOpenAPIDocument`, `shutdownModule` — all mandatory), and a remote manager `<MOD>RemoteModuleManager` in `remote/`. A module with no CLI commands returns an empty list, stating the absence rather than omitting the key, and a module that accepts no contribution returns `null` from `getMigrationContributionHooks`. `moduleConfig` is the module's own `<MOD>_MODULE_CONFIG`, and `initModule(app)` takes no config.

**A module hands the framework two hooks beside its queue listeners: `getAnalyticsHandlers` for its figures and `getRecordHandlers` for everything about each record type it owns.** Each returns a list, and `[]` where the module has none; the module scaffold writes both returning `[]`, and a platform module overrides only what it answers. A record type's handler (`ISPRecordHandler`) is plain functions that call the owning module's service under its own gates, and it writes four methods: `getSchemaView(orgId)`, the type's fields as a reader's list and filters see them; `searchRecords(command)`, its rows with the chosen columns, under the module's own list gate; `getEventFields(orgId, entityIds)`, the field values that may ride on a lifecycle event, with the classes `PII`, `PHI` and `RESTRICTED` left out by the owner; and `getOptions(entityIds)`, the records as options, where the platform's reference-data module registers the type as an option source. **A method for a capability the type does not offer is written, and throws not implemented** (`throwErrorNotImplemented({ entityType })`), because the framework calls a method only for what the type offers, so the throw guards a wrong call and is never the normal path. A module's event base extends `SPEventRecord`, and its `mtype` is the module's own `<Mod>EventType` enum.

**A key the service reads is declared in its group.** A module exports `<MOD>_ENV_KEYS`, a list of `SPEnvKeyGroup` in the order its env file holds them, and reads no key it does not list. A key is `CONFIG` (read at boot and while the service runs) or `SEED` (written into the database once, by the first-run migration). A group is `PLAIN` where its keys are read together, and `CASES` where a provider is picked: its type key names the case, the type key's allowed values are the cases' values, and each case adds its own keys. A key the estate publishes is in no module's list.

### The three managers

`support-server-service-ts` has three manager classes, each in its own file under `src/app/module/`. `SPServiceAppModuleManager<TModule>` is the base boot starts and stops (`moduleConfig`, `initModule`, `shutdownModule`). `SPServiceAppRuntimeModuleManager<TModule>` is for a module mounted in this service, and its abstract methods are those above bar `moduleConfig` and `shutdownModule`. `SPServiceAppRemoteModuleManager<TModule>` is for a module that lives in another service: it writes `getRemoteServices` alone, and its `initModule` and `shutdownModule` are written once in the class. It declares `moduleConfig` as the runtime manager does, and each proxy sends that code, so the two services name one module by one code. Boot asks the runtime questions only of a runtime manager, and tells the kinds apart by one type guard.

**The runtime manager lists the module's contract services** in `getAPIRemoteServices`, whether or not the service opens a remote listener. Each entry is `{ name, methods, impl }` — the service's name, its interface as data (`I<MOD><Entity>ServiceMethods`, produced) and what implements it — written `satisfies SPAPIRemoteService<I<MOD><Entity>Service>`, so a registration does not compile when the implementation does not fit the interface or the methods object misses or adds a method.

**The remote manager names the module's code and its contract services**, and its base does the rest: `getRemoteServices(): SPModuleRemoteServices<SPModule<MOD>Remote>` returns one methods object for each contract service, and the type refuses a list that misses a service or names one the contract does not have. The base's `initModule` reads where the module lives from `{CODE}_{MODULE}_REMOTE_ENDPOINTS` (a missing, empty or multi-address value is refused at boot by the key's name), builds one HTTP client over `SPHttpClientAxiosAPI`, makes one proxy for each contract service with `prepareRemoteProxy`, and returns the module with `moduleType: SPAppModuleType.REMOTE` and `services.contract` alone.

**The proxy has one function for each method the contract lists**, and no other. Each parses the command with the method's validator, posts `{ module, service, method, command }` to `API_REMOTE_ROUTE_PATH`, and parses the reply with the result's validator; a refusal is turned back into the standard error and thrown. A call that gets no answer fails after `{CODE}_REMOTE_TIMEOUT_MS` (ten seconds unless set), with no second try, as `DOWNSTREAM_ERROR` (`ERROR.STD.504`) naming the module. A breaker stands in front of each remote module (`RULE.SUPPORT.APPS.381` · MUST · skill:spn-apps/implement): five unanswered calls in thirty seconds open it for fifteen, a call then throws the same error at once and sends nothing, and one trial call goes through after the pause. A refusal the other service sent never counts.

**A line of a service's module list names a manager and nothing else**: `{ moduleManager: new DOCRuntimeModuleManager() }` for a mounted module (served at `/doc`, from its code), and `{ moduleManager: new IAMRemoteModuleManager() }` (imported from `…/remote`) for a held one. The manager answers the module's code and config (`moduleConfig`), so the start file never repeats them. Boot derives the API path and the CLI namespace from the code, and it refuses a code off the grammar and two managers that answer one code, before anything starts, MIGRATE included. A remote module's address is its own setting. A caller writes the same line either way (`iamModule.services.contract.principalService…`), and one check of `moduleType` (`SPAppModuleType.RUNTIME` or `REMOTE`) tells the compiler whether `services.impl` exists.

## Controllers stay thin

**A handler holds no logic**: it returns the contract service's method call and nothing else. Authorization, validation, transactions and caching all live below.

**A controller is hand-written, one for each state family, and declares no method and no path**: decorate each handler `@SPAPIRoute(I<Mod><X>ServiceMethods.<method>)`, and the route and the command schema come from the method data the generator wrote from the contract package. The method and the path are written once, as the `@route` tag on the service interface's method, so a controller cannot disagree with the document. `spnutils apps validate` refuses, naming the method: a routed method with no controller, a method taken by two controllers, and the decorator on a method with no `@route` tag. **A route that is not one command in and one state out keeps the plain form**, `@SPAPIRoute(method, path, options?)`, for an SSO assertion or a webhook callback; boot lists it in the merged document by method and path, with no schema, and it is not checked against the method data.

**A service keeps its module list in `src/modules.ts`, which creates the runtime module managers and has no side effect at import** (`RULE.SUPPORT.APPS.306` · MUST · skill:spn-apps/implement). Boot reads it, and so does `spnutils apps openapi emit`. Each runtime manager answers `getOpenAPIDocument()` from its contract package's `./openapi.json`; at boot Support merges the mounted modules' documents with the framework's own routes (`prepareOpenAPIDocument`) and adds `servers` from the deployment; the Fastify provider serves it with `@fastify/swagger` in `mode: 'static'`, and `@fastify/swagger-ui` at `/docs`, with `/docs/json` in every environment. The framework registers `{field}` as `:field`, and `prepareRequestPayload` merges the path with the query (`GET`, `DELETE`) or the body (`POST`, `PUT`, `PATCH`) into the command.

**Command binding follows the verb** — a read binds from the querystring, a write from the body. An array field on a read has two wire forms, so test both.

**A pre-auth route carries no authorization**, so nothing charges the caller for reaching it. Declare rate limiting and a captcha challenge on the route instead, as counts of seconds rather than phrases. The count is kept by `SPFastifyRateLimitCacheStore`, over the service's default cache, so a declared limit is one limit however many pods serve the route, and a count the store could not make lets the call through. Declare the number that is right in production: `{CODE}_API_RATE_LIMIT_THRESHOLD_FACTOR` scales every declared threshold per deployment (never a window), so a threshold is never edited to reach a browser or a test suite; the factor may be below or above one, and the scaled count rounds up.

**`getOpenAPIDocument` answers the module's OpenAPI document from its contract package**, where the generated `openapi/openapi.json` is committed and shipped through the `./openapi.json` door. The named schemas come from the contract's validators, so the generated client emits typed interfaces instead of anonymous inline shapes: keep the `export const <Name>Schema` discipline, because a validator not exported from its module file never becomes a named schema.

**A public route's options are the decorator's last argument, `@SPAPIRoute(methodData, options?)`**: `{ ttl?, rateLimit?, captcha? }` (`SPAPIRouteOptions`), serving choices that never enter the contract. `ttl` is optional, so a route may declare limits and no cache lifetime. `rateLimit` is `{ max, windowSeconds }` (`SPAPIRouteRateLimit`) and `captcha` is `{ challengeAfter, windowSeconds }` (`SPAPIRouteCaptcha`); a window is **seconds as a number**, never `'10 minutes'`, since a number needs no parser and cannot be spelled two ways. Declare the number that is right in production: the threshold factor scales both dials and never a window, and it floors at one because the first attempt is free by design (`RULE.SUPPORT.APPS.080` · MUST · skill:spn-apps/implement). The entry manager counts per route and per caller address in its own store, and the first attempts past the threshold are the ones challenged. `SPAPIManagerFastify` walks every declared route at boot and refuses to start when one asks for a protection the app never wired.

**Declaring a captcha obliges your application's IAM handler to answer `getCaptchaConfig(request)`**, which is required and returns an `SPCaptchaConfig`, never `null`. The identity module's ready handler already answers it; to choose another captcha, replace that one answer in the `AppManager`. The server refuses to start when a route asks for a protection the application never wired, so you find out at boot. **The framework counts; a service verifies.** On a challenge the manager throws `throwErrorCaptchaRequired(config)` (`COMMON_CAPTCHA_REQUIRED`, `ERROR.STD.409`); the client resends the command with `captcha` populated; the method that receives it asks the service that owns the captcha to check the solution — for the platform's captcha, `iamModule.services.contract.sessionService.verifyCaptchaInput({ captchaInput: command.captcha })`, which works from any service. The solution's `mtype` chooses the verifier, and a kind the deployment has no verifier for throws `CAPTCHA_INVALID`; a deployment that names no captcha answers the local kind from `getCaptchaConfig`, so a local solution is checked by the local stand-in. The auth provider serves the route and a service does the checking (`RULE.SUPPORT.APPS.174` · MUST · skill:spn-apps/implement), and a method that was sent no solution does not call it. The person's address is read from the call's own context and is not a member of the command. A partner's own captcha is chosen in the handler by route, and its own method checks the solution. `SPCaptchaConfig`, `SPCaptchaInput` and `SPCaptchaResult` each carry `mtype` alone, and live in `support-server-service-ts` `contract/states/`; the config is what the page needs to show the widget, the input is what the person sends back inside a command, and the result is what the vendor said about a solution. A public command carries `captcha: <Mod>CaptchaInput | null`, nullable so the first call may omit it, and a module extends all three with its own vendor enum, base plus `mtype`, never a union alias.

## Authentication — the Issuer and the Verifier

A server app is given its sign-in support as one provider, `serviceApp.providers.auth`, typed `ISPAuthProvider`; layers use the interface and never a class. **Only the identity module says whose token this is and whether the session is alive, and every service asks it — MUST.** So there are two roles: the **Issuer** in the service that mounts the identity module, and the **Verifier** in every other service.

| Interface | Methods | Who has it |
| --- | --- | --- |
| `ISPAuthProvider` | `prepareAuthSession`, `authorize`, `prepareAuthPassport`, `prepareAuthUser`, optional `getCaptchaConfig` | every auth provider |
| `ISPAuthSessionIssuer` | `saveAuthSession`, `clearAuthSession` | only a service that signs people in |

**Which class a service builds — MUST.**

| The service | Builds |
| --- | --- |
| mounts the identity module, or signs people in | `SPAuthProviderIAMIssuer` |
| holds the identity module remotely | `SPAuthProviderIAMVerifier` |
| has no identity module | `SPAuthProviderDefault` |
| has an identity system of its own | its own class |

The Issuer verifies a token and reads the session cache itself. It signs tokens and a passport's proof, and it checks one. The Verifier's `prepareAuthSession` asks the identity module, one remote call for each request that carries a token. A request with no token asks nobody. `SPAuthProviderIAM` is the abstract base both share.

The Verifier cannot save or end a session, and its config has no place for a secret, so no service signs by mistake. A service that mounts the identity module with any other provider refuses to start. A newly scaffolded service builds `SPAuthProviderDefault`, and the step that adds the identity module writes the Issuer or the Verifier in its place.

**Handlers.** `support-server-service-ts` cannot import the identity module, so each class is given a handler, and **the identity module's package ships both handlers ready: a service writes none of its own.** `prepareIAMAuthProvider` builds the class with its handler, and the door it is imported from decides which: `prepareIAMAuthProvider(config)` from `@saasplane/module-server-iam-ts` is the Issuer, in the service that mounts the module, and `prepareIAMAuthProvider()` from `@saasplane/module-server-iam-ts/remote` is the Verifier, where each answer is a remote call. The app manager stays the service's own and places the result in its own `app` object. A service with a rule of its own replaces that one answer of `prepareIAMAuthProviderHandler()` and passes the handler in, as the second argument at the main door and the first at the remote one. **A service at the remote door that serves a `PUBLIC` update always replaces `prepareDataReachScope`**: it refuses the update first with `assertPublicUpdateNotFromPublicSite` of `@saasplane/support-server-domain-ts`, then asks the answer it replaced, or a visitor of the platform's own `www` could write as the platform's organization. `ISPAuthProviderIAMHandler` holds `verifyAuthPassport`, which throws when refused, `getCaptchaConfig`, and two it may leave out, `prepareDataReachScope` and `recordDataReachRead`. `ISPAuthProviderIAMIssuerHandler` extends it with `resolveAuthUserPrincipal` and `resolveAuthUserIdentity`. `ISPAuthProviderIAMVerifierHandler` extends it with `verifyAuthToken`. The Issuer's config is `{ jwtSecret, jwtSecretFallback, cachePrefix, cacheTTL, handler }`. The Verifier's config is `{ handler }`.

The identity module's contract offers these methods:

- `verifyAuthToken` answers `AuthTokenVerification`. Its `authSession` is the live session behind the token, or `null` when the token or the session is no longer good. The Verifier's handler reads that member.
- `verifyAuthPassport` throws `COMMON_UNAUTHENTICATED` when the signature fails or the caller is no longer allowed. It never answers nothing.
- `getCaptchaConfig` and `verifyCaptchaInput` are on `IIAMSessionService`.
- `getSystemAuthUser` is on `IIAMPrincipalService`.

**A signed passport** says the identity module confirmed this caller and nobody has changed it since. The proof is `SPIAMAuthPassportProof` (`issuedAt`, `evidenceId`, `sessionId`, `signature`); the passport types are `SPIAMAuthPassport` (base), `SPIAMAuthPassportPrincipal` (a caller acting in an organization: adds `principalId`, `orgId`, `orgCategoryCode`) and `SPIAMAuthPassportIdentity` (the person alone), and `SPIAMAuthUserUnsigned` is a caller before its proof is signed. Nobody signed the system caller in, so it has no session to save: the Issuer signs it with `signAuthUser(authUser: SPIAMAuthUserUnsigned): SPIAMAuthUser`, which caches nothing and which only the identity module calls.

- **Only the identity module signs a passport and checks the signature — MUST**, with the secret it holds; no key goes to any other service.
- **A proof is signed when a session is made**, at sign-in and when a person switches organization, not on every request; a renewal keeps the session's proof unless the cache entry is gone.
- **The signed set names the pool, the category and the site, and not the org type.** The proof signs `identityPoolCode`, `orgCategoryCode` and `orgAppSiteId` with the identity and application ids. An org's category is fixed at birth and names one org type, so the signed category already pins the type, and the service that rebuilds the caller reads `orgType` from the org.
- **A caller rebuilt from a passport keeps that passport's proof**, so a chain of work keeps the proof of the request that started it.
- **A passport has no age limit.** Whether the person is still allowed is decided when the work runs. When the signing secret changes, the old secret stays accepted for as long as work can wait in a queue; an event with no proof is refused.
- **The passport header is base64url JSON** (`formatAPIRemotePassport`, `parseAPIRemotePassport`), encoded and not encrypted.

**The calling service's credential.** A remote call also proves which service is calling, through `serviceApp.providers.remoteCredential`, behind `ISPRemoteCredentialProvider` (`prepareCredential()`, `resolveCaller(credential)`, `close()`). `SPRemoteCredentialProviderKubernetes` (`KUBERNETES`) uses the token the cluster writes to a file in the pod, read ahead and again every minute, checked against the cluster's public keys, issuer, audience and expiry, with a subject of `system:serviceaccount:<namespace>:<app>` in one of the platform's own namespaces. `SPRemoteCredentialProviderLocal` (`LOCAL`) uses a short note naming the service, signed with one fixed local secret. The settings are in `10-configuration.md`.

## Reads

**One terminal cached bulk reader per entity and level, and everything else delegates to it.** The single read, the level reads, the by-code read, search, and both mutation returns all funnel through it.

**Keep `_prepare*` a pure mapper, reached only through the cached readers.** A mapper whose body performs a read is not a mapper. A mapper that reaches into a repository breaks the batching discipline — pass its dependencies in.

**Meta, Info and the state extend; details compose.**

| Level | Built by | Content |
| --- | --- | --- |
| `<X>Meta` | the chain root | a navigable label — id, scope, code or name, active flag |
| `<X>Info` | extends Meta | Meta plus description-class fields |
| `<X>` | extends Info | Info plus timestamps and resolved audit actors |
| `<X>Details` | fields, never `extends` | the state under a named field, with its dependent sub-states beside it |
| `<Anchor>Summary` | fields, never `extends` | a listing line: the anchor, never null, and each related state the line shows, `null` when none or an array |

**Details composes because it aggregates other entities.** Extending the state would make the aggregate a subtype of one member and force every sub-state into that chain. Composition keeps each member independently nullable, independently versioned, and carried at whatever level the page needs.

**A listing line that pairs entities is a Summary, which composes for the same reason.** The anchor sits under its own name at the level the line needs and is never null (`label: LabelMeta`); each related state sits under its own name, `null` when there is none (`translation: LabelTranslation | null`) or an array where there can be many. It is returned by its own search, `search<Anchor>Summaries`, routed `POST /<entity>/summary/search`, and the service builds each line from the bulk readers.

**Only the full state is universal.** Skip a level an entity genuinely lacks, and never invent one to complete a set.

**The plural is a keyed map and the List is ordered.** Reading it the other way round is the easy mistake, because English suggests the plural is the sequence. Returning a List says the server decided the order and the client must keep it.

| Verb | Command | Bounded by |
| --- | --- | --- |
| `get<X>` · `get<X>By<Parent>` | one id or key | one row |
| `get<X><Level>s` | an id list | the caller's list — returns a map |
| `getAll<X>List` | none | nothing |
| `get<X>List` | none | the caller the auth context names |
| `get<X>ListBy<Scope>` | the scope's id | one parent |
| `search<X>s` | a search command | filter and page |
| `search<Anchor>Summaries` | a search command for the anchor, plus what the related states add | filter and page |

**`getAll` is unbounded and that is a commitment.** It is correct only for a closed reference set the platform controls, and wrong for anything a tenant can grow. Choose search when in doubt, because a `getAll` that outgrows its assumption fails in production rather than in review.

### `internal` never leaves on a public read

| | Public read | The `*Internal` read |
| --- | --- | --- |
| Returns `internal` | never — masked to null, or the carrying field omitted | yes, unmasked |
| Reachable from a controller | yes | no — server-side callers only |

**The masking is in the read path, not the caller**, so a new controller or a forgotten select cannot leak it. **The unmasked read has a different name**, so the audit question becomes who calls the `*Internal` method, which you can grep for.

**An integration's constructor config holds credentials in plain, for use, and stays flat.** The stored entity's `internal` is one sealed string. The service opens it with the seal before it builds that config, and seals it again before it saves the row.

## Search

**The repository resolves which rows match and returns ids with a total; the service hydrates them through the cached readers.** Search never duplicates the mapper or the cache.

- **The record order is the repository's id order.** Mapping over the hydrated map's values discards it.
- **Give each entity twin methods**: the state search that powers admin listings, and the Info search that powers pickers and embedded lists.
- **Never cache a search result.** Only the per-id hydration is cached; totals and orderings stay fresh.
- **Give a search command an explicit active filter** with a null meaning all, rather than silently dropping inactive rows.

## Mutations

**A create takes no purge.** It warms the cache on commit, and a rolled-back create would orphan an unreachable key.

**An update or delete purges the exact key.** Where the cache key is not on the command, load the entity first and hand it to a private save or delete method that carries the purge, so the decorator reads the natural key off the entity's own fields. Wildcard-clearing a whole scope prefix from an id-only mutation is a smell.

**A service sets the dates it writes for a business record from the trusted simulated time, or the real time when there is none** (`RULE.SUPPORT.APPS.267` · MUST · skill:spn-apps/implement). A create sets `createdAt` and `updatedAt` from `resolveContextSimulatedAt()`, an update sets `updatedAt` from it, and the repository saves them and decides no date. The reader never throws and is never null; `tryContextSimulation()` is the raw read, `null` when the request is not simulating. `SPAppExecutionContextSimulation` is `{ at: Date }`, held by the execution context beside its preferences, and no contract state carries it. `publishQueueOnTransactionCommit` carries the trace and the simulation as the message's headers on its own, and a publisher that calls the queue directly passes `prepareQueueHeaders()`. A date is never set from `new Date()`.

**Every mutation returns through the fresh read**, never by mapping the saved entity. The client then cache-fills with canonical data, and denormalized and actor fields are correct.

**Null means leave unchanged in a partial update.** Never spread a command into an entity. This makes null unusable as a clear-this-field signal, so a clearable field needs an explicit sentinel or its own command.

**Toggle active rather than deleting.** A hard delete is for a junction or owned-child row and for wholesale set replacement. Match the row's nature: revoking an access grant deactivates and keeps the history, while a plain junction row is deleted.

**Replace a multi-select set wholesale from the command**, not by deltas. Validate every incoming id against the caller's scope before inserting, and dedupe the list.

**Seeded platform rows are created and maintained only by migrations.** The API authors the tenant-scoped tier alone, and a guard rejects a write to any other tier — on every write path, including the active toggle. A seeded row is shared across tenants, so letting one mutate it is a cross-tenant leak.

**One service owns each entity's writes.** Nobody else calls that repository's save, update or delete, so the owning method's purge always fires. A trusted internal writer may write through a dedicated method, and must still purge the affected prefix.

**A migration that writes what a cached reader serves clears that reader's family once its writes commit** (`RULE.SUPPORT.APPS.266` · MUST · skill:spn-apps/implement). A migration hook is a writer like a service: after its last write it calls `ctx.bootState.providers.caches.default.clear('<namespace>:<prefix>:')`. A deploy migrates under services still running, and one may rebuild an entry from rows read before the commit, so a cache a migration rewrites keeps a TTL that bounds that race: a read made on every session mint takes the tenant minute, never the master-data hour.

## Authorization

**Authorize at the service method, never at the controller**, so a queue or internal caller passes through the same gate.

**Keep the vocabulary in one frozen per-module table** built from the module's permission enum. A gate has two terms: the permission term, a list of ways in of which one must hold, and the offer term, codes of which one must be enabled for the caller's organization. Both must hold, and the offer sits on the gate rather than inside one way in.

**A gate names a scope only to pin the platform master**, never to decide what an org category may reach. The values of `appScope` are four, and a gate on `ENTERPRISE` would admit every enterprise category's staff alike, so an organization's staff are narrowed by the permission codes of the app. A gate never names an application id, because an id is minted per install and would mean something different in every environment.

**Tiers are cumulative, and the cumulativeness is encoded at the gate.** A view gate lists every code in the family, a manage gate lists manage and admin, an admin gate lists admin alone. Forgetting the higher tiers in a view gate silently locks out administrators.

| Method | Gate |
| --- | --- |
| a state search, and a details read | the view tier |
| every by-id, by-code, Meta and Info read, and the Info search | authenticated only |
| a create, update or activate | the manage tier |
| a destructive or configuration-critical operation | the admin tier |

**A pre-auth method carries no gate at all**, not an empty one.

**An authenticated-only read is still scope-filtered in the repository.** The gate proves a caller signed in; the scope predicate prevents a cross-tenant read.

**Pin the scope inside the method, not in the gate.** An administrative gate accepts many scopes, so forgetting to resolve the scope turns manage your own organization into manage any organization.

**The sudo gate requires a recent interactive authentication** on top of authorization, for the most sensitive self-service actions. A system actor can never satisfy it, so never put it on anything a queue or provisioning path must call.

### What the session names

A session names its membership, its org with the org's type and category, its pool, its app and its org app site. A partner's gate and handler read these fields:

| Field | Holds |
| --- | --- |
| `orgType` | one of `PLATFORM`, `ENTERPRISE` and `CONSUMER` |
| `orgCategoryCode` | the code of the org's category |
| `identityPoolCode` | the code of the pool the person signed in through, such as `GLOBAL` or `PLATFORM_ENTERPRISE` |
| `appScope` | one of `IDENTITY`, `PLATFORM`, `ENTERPRISE` and `CONSUMER` |
| `orgAppSiteId` | the org app site the caller came in by, or `null` |

The context's accessors follow the fields: `getContextOrgType()` returns one of three, and `getContextOrgCategoryCode()`, `getContextIdentityPoolCode()` and `tryContextOrgAppSiteId()` join it. The handler `verifyAuthPassport` builds the caller from these fields, and an offer is read by org and not by category.

## Transactions, cache and the decorator order

**One transaction per service operation**, with nested calls joining the ambient one. A delegating one-liner omits it.

**The order matters, outermost first**: authorize, then the sudo gate, then the cache decorators, then the transaction. Purges run around the transactional body, and queue publishing must not fire inside the transaction window unless deferred.

**Cache the prepared read model, never the entity**, and cache each read level as its own validated entry. The validator on a cache hit is what makes a shape change deploy-safe: an entry that no longer parses is ignored and rebuilt.

**Keep the key shape uniform**: a namespace, a prefix, the key parameters, then an optional suffix that tiers the levels under one base key. A tenant-scoped entry leads with the caller's organization, so tenants can never share an entry.

**A purge must reproduce the build key exactly.** Any drift silently stops invalidation. Put a purge on the write method or the single save point, never on a read.

**Use one time-to-live constant per module** — short for tenant data, long for migration-seeded master data, which changes only by migration.

## Queues

**Publish after commit.** Never emit a cross-module event for work that may still roll back, and never block the request on a slow broker. The publish is kept with the transaction, done after commit and retried until it succeeds, so a broker failure delays the event and does not lose it.

**The queues carry the writes a module asks for and does not wait on; a write it needs the answer of goes through the owning module's contract service.** An audit record is not one of them: it is kept in the caller's transaction and written before the commit. A module that asks for a notification or a schedule never calls that module's services to write it. It publishes a request event on a platform queue and the owning module consumes it. The producer gets fire-and-forget; the consumer owns the record.

**Every request event carries a request key, and the consumer looks it up before writing.** That is what makes at-least-once delivery safe. Choose a semantic key for a once-per-fact send and a fresh identifier where each attempt is its own fact. A key that is too broad suppresses a legitimate resend; one that is too narrow double-sends on redelivery.

**Let the listener rehydrate the originating actor** through the auth provider's `prepareAuthUser`, so authorization, context reads and audit stamping behave as they do online. The queue carries the base passport, so either kind of caller travels, a person acting in an organization or a person outside any, and a passport the identity module does not vouch for throws. Use the plain listener for a system topic with no actor.

**A topic is made first by the consuming module's `*-queue-topics` migration, as a table is.** The service app's boot builds the queue provider with `allowAutoTopicCreation` set to `false`, and the broker does not create a topic either, so nothing makes a missing topic. Publishing or subscribing to a topic that does not exist is an error that names the connection and the topic (`RULE.SUPPORT.APPS.178` · MUST · skill:spn-apps/implement). The subscriber id is part of the consumption contract — renaming it redelivers the retained backlog to a new group.

**The queue re-enters the module through a deliberately ungated handler** that delegates to the private implementation, because the producer already authorized at request time. Keep it off the API surface, and say in a comment why it is ungated — an unexplained ungated public method reads as a security bug.

**Run gated work with no session under an explicit system actor.** Batch several writes inside one such callback rather than opening a context per call. `runAsOrgSystem` takes a function, and a function cannot cross between services, so a module in a service that holds the identity module remotely asks for the caller with `iamModule.services.contract.principalService.getSystemAuthUser(command)` and runs its work under it locally; that method has no permission gate and no public route, and the remote route's check of the calling service guards it.

## Audit

**An authenticated mutation records audit after the fresh read**, so the recorded target reflects the final state. The caller supplies what happened, the result and the target; who and where come from the contexts.

**Where no usable session exists, use the explicit-actor form** and supply every field. Never fake a context to reach the ordinary one.

**A full-state read model exposes its audit actors as resolved Meta objects, batched and deduped.** Use the system resolver for an actor lookup, because a scope-filtered read would fail on a cross-organization system actor.

**Apply audit Metas only where they earn their keep** — states with a search. A seed, system, self-managed, sub-state or junction row drops them from the state while keeping the columns.

## Guards, errors and masking

**Name every business invariant as a private assert helper**, so a write flow reads as a checklist. A helper throws and never returns a boolean.

**Utilities are static and may not call services.** A common helper that must call a service or read context belongs on the module's base service.

**Declare a module error code once with its category, and throw it through one helper.** The expected-against-unexpected judgement is made once per code, so a call site never picks a raw status. The code rides in the response body for branching and localization, and the error data is a client contract — never an internal field name or a secret.

**A cross-tenant or cross-owner probe gets not-found, never forbidden.** Existence itself is the secret. Reserve forbidden for a permission failure on an entity the caller may know exists.

**Secret material never reaches a read model, and masking is the mapper's job.** There is no column hiding at the ORM level.

- an entity that is never mapped out at all, such as a stored credential
- a polymorphic config whose secrets sit under `internal`, nulled before return
- a display-masking helper for a challenge response

**Put a new secret field under `internal` from the first day**, so the standard masking covers it. A reveal-once secret is returned exactly once at creation in a dedicated state, never by unmasking the stored config.

**A masking mapper that switches on the parent discriminator must gain a branch per nesting level.** A fall-through branch that returns the config untouched will pass a new variant through unmasked.

## Repositories

**A repository owns all ORM access, takes and returns entities, and never calls a service or reads execution context.** It is a thin class over an entity manager that is already transaction-aware, so it never begins or commits a transaction itself.

- **The tenant scope is the first parameter**, and the by-id read filters on it too. An optional scope parameter is the tell of a scoping bug.
- **The bulk get throws on any missing id**, so the single get is a delegating one-liner with no query and no throw of its own. Every bulk get has a paired single get, added even where nothing calls it yet.
- **Search returns ids and a total**, never entities or states. The service hydrates those ids through its cached reader.
- **A nullable single read is the exception** — a dedup or availability lookup — and is a separately named method rather than a weakening of the bulk contract.
- **Always parameter-bind in a where or sort helper**, and put an enum-driven sort through an exhaustive switch.

## The checklist

- One terminal cached bulk reader per entity and level; everything else delegates to it.
- Pure chained mappers, reached only through the cached readers.
- Meta, Info and the state extend; details compose. Only the full state is universal.
- The plural is a map keyed by id; the List is ordered and claims the server chose the sequence.
- A read returning a List is named for it, and there is no bulk verb.
- A public read never returns `internal`; the unmasked read is a separately named method no controller routes.
- An entity-backed state is never polymorphic; variance goes in its nested carrier.
- A mutation returns through the fresh read, never through the saved entity.
- Create takes no purge; update and delete purge the exact key.
- A business date is set from `resolveContextSimulatedAt()`, never from `new Date()`.
- Search: the repository returns ids and a total, the service hydrates in that order.
- Authorize every contract method, and give a pre-auth method no gate at all.
- Decorator order: authorize, sudo, cache purge, transaction, data reach; a cache build or get sits beneath data reach.
- A cross-module write nobody waits on rides the request queues with key-based idempotency, published on commit; one that needs an answer goes through the owning contract service.
- Toggle active rather than deleting; null skips in a partial update; a junction set is replaced wholesale.
- Repositories take and return entities, scope first, throwing bulk gets, no service calls.
- Not-found for a cross-tenant probe; forbidden only for a known entity.
