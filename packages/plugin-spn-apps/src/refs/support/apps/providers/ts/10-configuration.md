<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/04-capabilities/02-support/04-apps/10-providers/ts/10-configuration.md",
        "seen": "eaff6657"
      }
    ]
  }
}
-->

# Configuration — how configuration and environment are read

**Source of truth:** the foundation's `10-providers/ts/10-configuration.md`. Read this as the restatement; that chapter governs.

**Every application variable is `{APP}_<NAMESPACE>_<KEY>` (the app code, five capitals), or `{SPC}_<NAMESPACE>_<KEY>` (the platform's code, three) for what the estate publishes, built left to right from the owning layer.**

```
APP_ENV / APP_MODE / NODE_ENV                 ← bootstrap, unprefixed
{APP}_LOG_*                                  ← app shell: logging
{APP}_TELEMETRY_*                            ← app shell: where the service's signals are sent
{APP}_DEPLOYMENT_*                           ← estate-rendered: what this running deployment is
{APP}_API_*                                  ← app shell: the API entry
{APP}_AUTH_*                                 ← app shell: auth defaults
{APP}_REMOTE_*                               ← app shell: remote calls — the credential, the timeout, where each service is
{INFRA}_RESOURCE_{FAM}_{WORLD}_*               ← estate-published connection blocks
{SPC}_ORGANIZATION_* · {SPC}_PLATFORM_*     ← estate-published identity, read at the point of use
{SPC}_REMOTE_SERVICE_*                       ← estate-published: where each service is reached
{SPC}_{MODULE}_* · {APP}_{MODULE}_*           ← module namespaces: a platform module's, and one the app owns
```

**Derive `{APP}` from the application's declared code** (five capitals, ending in `S` for a service), uppercased with hyphens replaced by underscores. Apply the same normalization to every segment built from a name. **Never hardcode a prefix that could be derived.** The code also namespaces runtime resources, so two applications sharing one cache never collide.

**Each app passes its own code**, five capitals, for the keys it owns (`RULE.SUPPORT.APPS.271` · MUST · skill:spn-apps/implement): the platform service passes `'PLATS'` and the sample service `'SMPLS'`. **What the estate publishes, and what a platform module reads, keep the platform's code**, and a space adds its own code after it, joined by an underscore: the sample service, in the space `sas` of `dmo`, reads its resources under `DMO_SAS_` (`RULE.SUPPORT.INFRA.112` · MUST · skill:spn-infra/implement) and learns the platform and the space from `{APP}_DEPLOYMENT_PLATFORM` and `{APP}_DEPLOYMENT_SPACE`. So a key's first word says whose it is: the app's, or the platform's world. The kind code names the deployment and its store path, and it is the app's code.

**Boot refuses a key left under its retired name**, saying the new one: `_DEPLOYMENT_KIND_CODE` is now `_DEPLOYMENT_CODE`, and `{APP}_API_PORT`, `_API_HOST`, `_API_REMOTE_PORT`, both `…_TRUSTED_PROXIES`, `_HEALTH_PORT` and `_REMOTE_CREDENTIAL_SERVICES` moved under `{APP}_DEPLOYMENT_`.

**A service in a space whose row keeps the platform is given both layers.** It reads its own settings under `{SPC}_{SPACE}_`, and its settings file names a platform key by reference, as for a second queue connection that points at the platform's queue: `DMO_SAS_RESOURCE_QUEUE_CONNECTIONS=APP,PLATFORM` and `DMO_SAS_RESOURCE_QUEUE_PLATFORM_ENDPOINTS=${DMO_RESOURCE_QUEUE_APP_ENDPOINTS}`.

## The bootstrap variables

**Read these without the prefix, because they exist before — and select — the application config.**

| Variable | Default | Meaning |
| --- | --- | --- |
| `APP_ENV` | `local` | which `envs/<APP_ENV>.env` file to load, and the environment stamped into the config as `env`, a label for the logger's env tag; no behaviour branches on it |
| `APP_MODE` | `ALL` | what the process runs — everything, the API, the queue, one CLI command, or the migration runner. Normalized on read, so lowercase reaches the same branch |
| `NODE_ENV` | — | `production` disables debug. It is the runtime's and the bundler's build mode, never an environment's name, so comparing it is allowed |

**Set these on the command line or by the deployment, never in an environment file** — the file has not been loaded when `APP_ENV` is read.

**Code never branches on an environment's name** (`RULE.SUPPORT.APPS.226` · MUST · skill:spn-apps/implement). It never compares `env` or `APP_ENV` with a string, because an environment's name is a dynamic value and a new environment would silently take the wrong branch. `NODE_ENV` is the build mode, the same in every environment a release runs in, so `isDebug = NODE_ENV !== 'production'` is correct. A behaviour that differs by environment is a setting with a meaning-named key, such as `{APP}_API_COOKIE_SECURE`, valued by the `envs/` file or the deployment, and code reads the setting. The environment's name selects which `envs/` file loads and labels a log line, and does nothing else; TLS strictness never derives from it.

## The `envs/` convention

**An application carries an `envs/` folder with one file for the local run, `envs/local.env`, and one key list for each cloud environment, `envs/<env>.keys`.** The local file is loaded if it exists. The entry reads `APP_ENV` through `getEnvGeneric`, like every bootstrap variable, and never through `process.env` (`RULE.SUPPORT.APPS.136` · MUST · skill:spn-apps/implement). The file is optional by design, because a cloud deployment reads real environment variables from the parameter store.

- **The local file is generated against the application's local infrastructure registration**, and its ports come from the five hundred local ports the platform declares (`RULE.SUPPORT.INFRA.062` · MUST · skill:spn-infra/implement): the service's own port at `+100`–`149` from the range's first port, its health port at that port plus 50 (`+150`–`199`), its remote port at that port plus 100 (`+200`–`249`), and the engines of its world in that world's ten of the first hundred — the platform's at `+000`–`009`, a space's at `+010`–`099`.
- **`envs/<env>.keys` is what a cloud environment needs**: the key names, one a line, with no value. No loader reads it. `spnutils infra config check <spc> <env> <code>` checks each listed key against the cloud's parameter and secret stores and says set or unset, never a value.
- **A comment carries the rationale for every non-obvious value.**

## Reading

**Read the environment only through the helpers, never the raw process environment.** That includes migrations.

| Helper | Reads |
| --- | --- |
| `getEnvPrefix` | the prefixed key, throwing where it is required and missing |
| `getEnvGeneric` | an unprefixed key — only for the bootstrap variables |
| `getEnvString` · `getEnvInt` · `getEnvBool` | one typed value with a default |
| `getEnvArray` | a comma-separated list, trimmed, with empties dropped |

**A comma-separated list is the grammar's only collection form** — connection lists, schema lists, broker lists and topic lists all use it.

## Provider selectors

**A selector value is `UPPER_SNAKE_CASE`**, because it names a platform-owned choice like any other defined code. The loader trims and upper-cases on read, so a file written before the rule keeps deploying unchanged.

**A value an external system defines is exempt** and must be spelled the way that system requires. The queue's authentication mechanism is the live case, and the loader normalizes it downward.

**Every selector is validated into an enum at boot, never cast.** A value outside the accepted set fails immediately, naming the key, the value and what was accepted. Casting would let a typo through as a valid-typed lie and surface later somewhere deep in boot.

| Family | Accepted | Has `NONE` |
| --- | --- | --- |
| log | `BUNYAN` · `CONSOLE` | no — a running application always logs |
| database | `POSTGRESQL` | no — the migration connection requires one |
| cache | `REDIS` | yes |
| queue | `KAFKA` | yes |
| seal | `AWS_KMS` · `LOCAL` | no — a service that seals nothing leaves the family out of its declaration |
| API | `FASTIFY` | yes |
| CLI | `COMMANDER` | yes |

**An unset selector is not `NONE`.** A missing key fails at boot naming the key and listing what is accepted. Defaulting it would collapse two different states into one: somebody forgot the variable, and somebody decided this application has no cache. Only the second is a decision.

## The app-shell namespaces

**These belong to the service-application shell.** An application inherits them by using the boot manager and never redeclares them.

- **Logging** takes a provider, and an unset provider fails boot naming the key.
- **The API entry** carries the provider alone; the listener, CORS, rate-limit and cookie fields live on the provider-specific variant, because a base naming one implementation's needs makes `NONE` unrepresentable. The API reads its token from the authorization header alone, and every cookie a handler writes is host-only and unsigned.
- **The health listener binds its own port**, read once before any entry starts, and never as routes on the serving port. It answers `/healthz`, `/readyz` and `/metrics`, the service's numbers in the Prometheus text format, with no setting of its own. Unset means no health server, and a deployment receives the published default from the deploy render rather than a code default. Liveness reads no resource, and readiness means composition is complete and every owed connection is open, read from client state and never by a query per probe. A one-shot mode serves no probes, and its exit code is its verdict.
- **`{APP}_UI_*` is a web app's entry**, under the world's prefix (`DMO` for the dmo platform's web apps, `DMO_SAS` in the sas space), a laptop's only, and never `VITE_`: `{APP}_UI_PORT`, `{APP}_UI_ALLOWED_HOSTS` (a comma list) and `{APP}_UI_ENDPOINTS`. Each is a copy of the app's row in the estate, which `infra app up` checks; the toolchain reads the port and the hosts through `readUIServing(configDir)` from `@saasplane/toolchain-ts/vite`.
- **`{APP}_LOCAL_POSTURE` says the process runs on a developer's machine**, and reads `false` unless set. A laptop's `envs/local.env` sets it to `true`; a deployed environment never does. Boot refuses `{INFRA}_RESOURCE_SEAL_APP_PROVIDER=LOCAL` and `{APP}_REMOTE_CREDENTIAL_PROVIDER=LOCAL` without it, because both stand on a secret written in the code, and the refusal names the selector key, the posture key and what a deployment selects instead (`RULE.SUPPORT.APPS.230` · MUST · skill:spn-apps/implement). It is a switch of its own and not debug, because `NODE_ENV` is a build mode and says nothing about where the process runs.
- **The listeners are deployment facts.** `{APP}_DEPLOYMENT_API_PORT` and `_HOST` say how the public listener binds, `{APP}_DEPLOYMENT_HEALTH_PORT` the health listener. `{APP}_DEPLOYMENT_API_REMOTE_PORT` is the remote listener, which serves the mounted modules' contract services to the platform's other services (unset: no remote listener opens, and the service serves no contract to others); `{APP}_DEPLOYMENT_API_TRUSTED_PROXIES` and `{APP}_DEPLOYMENT_API_REMOTE_TRUSTED_PROXIES` say how many proxies stand in front of each listener, so the person's address is the entry that many places from the right of the forwarded-address header (default `0`). `{APP}_API_SIMULATION_TRUSTED` says whether a request may ask to run at another moment with `x-spn-simulate-at`; it is read as `simulationTrusted`, beside `trustedProxies`, defaults to `false`, and `infra config render` writes `true` locally. `{SPC}_PLATFORM_WORKLOAD` is `PROD` or `NP`, from the environment's declared workload, `NP` locally, and a missing or unreadable value reads `PROD`. The service reads it once, at boot, as the config's own `workload`, and the boot refuses `PROD` beside a `{APP}_API_SIMULATION_TRUSTED` of `true` (`RULE.SUPPORT.APPS.268` · MUST · skill:spn-apps/implement).
- **Auth is in two parts.** Every service reads the first: the auth cache and the sudo-mode freshness windows. Only a service that signs people in sets the issuer's part, read into `config.auth.issuer`: the signing secret (`{APP}_AUTH_JWT_SECRET`, which signs tokens and every passport's proof), its rotation fallback, the cache prefix and the lifetime. **The four are set together or not at all.** A service that sets none has `config.auth.issuer` as `null`: it signs no token and holds no secret. A service that builds `SPAuthProviderIAMIssuer` refuses to start by the key's name when it is `null`; one that builds the Verifier or the default provider sets none of them.
- **`{APP}_DEPLOYMENT_CODE` names the app the deployment belongs to**, rendered into a deployment by the estate; on a laptop it is carried in `envs/local.env` as a copy of the app row's `kindCode`, which `infra app up` checks, and boot refuses without it.
- **What the deployment is sits under `{APP}_DEPLOYMENT_`, and where its signals go under `{APP}_TELEMETRY_`.** `{APP}_DEPLOYMENT_VERSION` is the build that runs, supplied by the deploy render and empty on a laptop; `{APP}_DEPLOYMENT_SPACE` is the space a space app belongs to, supplied by the estate's config render and empty for a platform app; `{APP}_TELEMETRY_TRACES_ENDPOINT` is the collector's OTLP/HTTP address, joined in a deployment's settings file to the fact the estate publishes once the collector stands (`DMO_TELEMETRY_TRACES_ENDPOINT=${DMO_PLATFORM_OBSERVABILITY_TRACES_ENDPOINT}`), and unset sends no traces. Boot reads the deployment once and hands the same identity to the logger and to telemetry, so every log line carries it flat at its root and every number carries it as labels, under six names: `deployment_platform`, `deployment_env`, `deployment_app`, `deployment_space`, `deployment_version` and `deployment_mode`. A value a deployment does not have is an empty label, never a missing one.
- **`{APP}_REMOTE_*` is remote calls**, the service's own block under no entry, so a service whose `{APP}_API_PROVIDER` is `NONE` reads it too: `_CREDENTIAL_PROVIDER` (`KUBERNETES` · `LOCAL`; unset means the service makes no remote call and serves none, and there is no `NONE`), `_CREDENTIAL_KUBERNETES_TOKEN_PATH` · `_AUDIENCE` (`spn-remote`) · `_NAMESPACES` (`prd,plt,vnd`) · `_ISSUER` (all required under `KUBERNETES`), `{APP}_DEPLOYMENT_REMOTE_CREDENTIAL_SERVICES` (the kind codes of the platform's Platform server apps, such as `api,hiring`; read under `KUBERNETES` and `LOCAL` alike, so a remote call from any other service is refused, and a leftover `{APP}_{MOD}_MIGRATION_SENDERS` key is refused at construction, naming this key; a service that opens a remote listener and finds it empty refuses to boot, naming the key), `_TIMEOUT_MS` (default `10000`), `_BREAKER_FAILURES` · `_BREAKER_WINDOW_SECONDS` · `_BREAKER_OPEN_SECONDS` (defaults 5 · 30 · 15, each a whole number above 0, refused by the key's name), `{SPC}_REMOTE_SERVICE_{NAME}_ENDPOINTS` (published by the estate) and `{APP}_{MODULE}_REMOTE_ENDPOINTS` (where a module held remotely lives; required for each, and refused when it lists more than one address). A missing fact is refused at boot by the key's name. A service that publishes its modules' contracts sets the remote port; one that consumes another's sets one `_REMOTE_ENDPOINTS` line for each module it holds remotely, written as a reference to what the estate publishes (`SMPLS_IAM_REMOTE_ENDPOINTS=${DMO_REMOTE_SERVICE_API_ENDPOINTS}`), so moving a module to another service is a change of one settings line and no code (`RULE.SUPPORT.INFRA.111` · MUST · check:subjects). A worker that only reads the queue sets `{APP}_API_PROVIDER=NONE` and no remote port. On a machine the provider is `LOCAL` and the address is plain HTTP on the service's local host and remote port.

**A signing secret rotates without signing anybody out.** A rotation is two deployments: first set the fallback to the old secret and the secret to a new one, then empty the fallback once every token the old secret signed has expired. A passport's proof is signed with the same secret and work can wait in a queue longer than a token lives, so keep the fallback for as long as work can wait there.

## Resource blocks

**Connections arrive as published blocks, and no connection-name list exists.** The loader opens the application world in every family, the migration world in the database family, and one block per custom schema the application declares.

**Provider selection runs through each block's own selector, and provider keys nest beneath it.** An unrecognized provider fails boot for an expected block.

- **Which credential pair a connection opens is the service's choice at boot** — the migration pair for a migrate run, the read-only pair for reporting, the read-write pair otherwise. The store says what exists and never chooses.
- **The database block's schema list is the grant published as data.** The first entry is the primary schema and the rest are appended to the search path, so unqualified reads resolve. An empty list fails boot with an explicit error.
- **The application cache block also backs the lock provider.**
- **The queue's client id derives from the declared code, and a queue connection lists no topics** — no environment variable names either. Each module makes its topics by its own `*-queue-topics` migration, and each topic the migration makes gets a paired error topic. No setting turns automatic topic creation on: the service app's boot builds the provider with it off, so publishing or subscribing to a topic that does not exist is an error that names the topic (`RULE.SUPPORT.APPS.178` · MUST · skill:spn-apps/implement).
- **Each store has its own storage block**: `{INFRA}_RESOURCE_STORAGE_{NAME}_ENDPOINTS` is the signed path, browser-reachable under every hosting, and `APP` is the default store; `{INFRA}_RESOURCE_STORAGE_{NAME}_PUBLIC_ENDPOINTS` is the public read base, on the default store `APP`, whose public host serves its `public/` root, and on a PUBLIC named store. The environment's and the organization's static pair is the infra's and no resource: `{SPC}_PLATFORM_STATIC_PUBLIC_ENDPOINTS` / `_STATIC_ENDPOINTS` (its CDN and its internal load balancer) and `{SPC}_ORGANIZATION_STATIC_PUBLIC_ENDPOINTS` / `_STATIC_ENDPOINTS`, which a web app reads with `VITE_` before it. No bucket fact publishes, and under `AWS_S3` the provider passes the owning account on every call as `ExpectedBucketOwner` (`RULE.SUPPORT.INFRA.169` · MUST · skill:spn-infra/implement).
- **No bucket fact publishes for storage.** The bucket is the store's derived name, and a key never names one.
- **Encryption is the default** (`RULE.SUPPORT.APPS.231` · MUST · skill:spn-apps/implement). `_POSTGRESQL_SSL`, `_REDIS_TLS` and `_KAFKA_SSL` read `true` when the key is absent, so only a key written `false` connects in the clear. With TLS on, the server's certificate and its name are always checked, against the `…_CA_FILE` authority where the estate published one (`RULE.SUPPORT.INFRA.126` · MUST · skill:spn-infra/implement).

**The seal block is a selector and, in the cloud, one key id** (`RULE.SUPPORT.APPS.166` · MUST · skill:spn-apps/implement). The seal is the family that encrypts a stored secret before the row is saved.

```
{INFRA}_RESOURCE_SEAL_APP_PROVIDER=AWS_KMS
{INFRA}_RESOURCE_SEAL_APP_AWS_KMS_KEY_ID      # the id of the environment's key for stored secrets — plain, not a secret

{INFRA}_RESOURCE_SEAL_APP_PROVIDER=LOCAL      # a machine: the selector is the whole block
```

- **The key id is published, never typed.** The environment apply reads it from the cloud and publishes it (`RULE.SUPPORT.INFRA.109` · MUST · skill:spn-infra/implement). On a machine the block is one line in the service's own `envs/local.env`.
- **No credential pair and no endpoints key publish.** In the cloud the service calls the key service as its own workload role; `LOCAL` uses a fixed constant inside the local provider, and boots only beside `{APP}_LOCAL_POSTURE=true`.
- **The block is opened only for a service that lists `SEAL` in its `connections`.** A service that lists it and has no block fails boot by the missing key's name.
- **A wrong setting stops boot** — a selector outside the accepted set, a missing `KEY_ID` under `AWS_KMS`, or a key the service's role may not use. Boot checks that the service can use its key before the service takes traffic.

## Module namespaces

**A module reads its own variables under the application code followed by the module code**, both normalized the same way. That is what lets the same module class run under any application code.

**Module configuration is contributed at boot by the module itself.** The shell never enumerates module variables, and which variables a module reads is that module's own documentation.

**A module's key whose value the estate publishes is listed under the module's own name in `envs/<env>.keys`** (`RULE.SUPPORT.INFRA.111` · MUST · check:subjects). The estate's key carries no module's name, the module reads its own key, and the two are joined where the value is decided, in the estate and the cloud's stores. One comment above the block says who publishes the facts:

```text
# The estate publishes the six facts of the tenant edge. The identity module reads its own keys.
PLATS_IAM_EDGE_TYPE
PLATS_IAM_EDGE_TARGET
```

`envs/local.env` carries the module's own keys as literals, because no estate publishes an edge on a machine. The module's code reads `{APP}_IAM_EDGE_*` in both files and never the published key.

## The platform namespace

**Platform-namespace variables are bootstrap and setup values read at the point of use** by seed migrations and module bootstrap, never parsed into structural configuration. The loader does not read them at all.

- **Runtime code never reads them directly.** The one read is the composition-root parse into the application config, and everything else consumes that config. A migration is the deliberate exception, because a migration must stay self-contained.
- **The prefix is never hardcoded.** A platform package derives it at runtime, so one migration seeds every deployment from its own values.
- **A migration fails fast with an explicit error** on a missing required value, and an optional field falls back to its default.

## Secrets

- **A committed file carries no secret value.** Give a secret variable an empty value and a comment saying it is required in the shell profile locally, and injected from the secret store in the cloud.
- **The secret variables in the standard namespaces** are the signing secret, its rotation fallback, and every user and password pair in a resource block.
- **No secret has a default.** An empty signing secret fails boot by name in a service that sets any of the issuer's four keys (a service that signs nobody in sets none and holds no secret), because a default would be a secret everyone who reads the source holds.
- **Non-secret configuration and secrets follow the same path scheme in the cloud**, and only the backing store differs.
