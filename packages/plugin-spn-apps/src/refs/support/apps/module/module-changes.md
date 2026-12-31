<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/04-capabilities/02-support/04-apps/01-shape/03-architecture.md",
        "seen": "aee60215"
      },
      {
        "path": "spn-foundation/docs/registers/conformance.md",
        "seen": "64011d50"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/02-support/04-apps/03-module/01-server/01-contract/01-states.md",
        "seen": "7cb890e9"
      }
    ]
  }
}
-->

# Changing a published contract — the review gate

Use these rules as the review gate for any SaaS Plane contract surface, in any stack. Source of truth: the foundation book, `docs/04-capabilities/02-support/04-apps/03-module/01-server/01-contract/01-states.md` (constructs), `docs/04-capabilities/02-support/04-apps/01-shape/03-architecture.md` (evolution and the generation chain), and `docs/registers/conformance.md` in `spn-foundation`. Apply these to every API change; a rule that fails blocks the change until it is fixed or recorded as a versioned, planned exception.

## The chain

A contract is a chain of six constructs: **Contract** → **Services** → **Methods** → **Command** / **State** → **Events**. **Contract** is one per module — the public behavioral surface of one domain boundary. **Services** are cohesive capability groups; the execution boundary for policy and transactional integrity. **Methods** are one action each, **Command** is intent in, **State** is outcome out, and **Events** are side-effect records. Nothing outside the contract is public.

## States and commands discipline

- **One method = one Command in, one State out.** Never two inputs, never a bare scalar out, never a shape that varies by code path.
- **Commands are forward-compatible and idempotent.** New optional fields may be added; a server accepts commands from older clients unchanged. Retrying the same command yields the same outcome — writes crossing a network boundary carry an idempotency key.
- **Context the runtime already authenticated never rides the command body.** The caller's organization and the caller's own identity come from the auth context. (Deliberate system-path exceptions — where the full actor rides the command — are documented at the contract, not assumed.)

- **A command carries the caller's intent only — never the entity's stored configuration shape.** Server-derived data (masked displays, provider selection, minted secrets and their parameters) is computed server-side and never appears on a command. A client stubbing placeholder values for such fields is the signal the command shape is wrong. Where the input varies by variant, the command family itself is discriminated, each variant carrying only that operation's fields. Shapes designed as pure write input (input types; authored configurations whose secrets ride the write-only half) may embed.
- **A state names and types its fields by a few set forms.** A field that is on or off is a boolean read `is`, `has` or `can` plus the word, and a status enum never stands in for it in the naming chapter (`RULE.SUPPORT.APPS.232` · MUST · check:read-verb-naming); the job schedule's `isActive` carries pause, so it has no CANCELLED state. A field that may be absent is `T | null`, never optional. A shared shape is read before a field is written: `SPDataAddress` or `SPDataAddressRegion`, `SPCurrencyCodeType`, `SPCountryCodeType`, `SPLanguageCodeType`, from `support-contract-ts/src/contract/states/common` and `models`, searched before a second type is written (`RULE.SUPPORT.APPS.275` · MUST · skill:spn-apps/implement). A value that comes in kinds is a base plus `mtype` plus one carrier for each kind, never two nullable fields. A field that holds a person's data ends in one of the closed forms (`RULE.SUPPORT.APPS.225` · MUST · skill:spn-apps/implement), and an audit actor is never null.
- **States are backward-compatible.** Once published, a field is never removed, retyped, or repurposed. New optional fields may be added at any time. Keep one consistent shape for success, failure, and effects.
- **A file, a stored record and a value each say their kind in one fixed place** (`RULE.SUPPORT.APPS.375` · MUST · skill:spn-apps/implement): `mtype` at the root of a `spn.*.json` file, `<entity>Type` on a row or a dataset record, and `mtype` on a value. What only some kinds of a stored entity have sits in `config`.
- **A polymorphic family is a base plus extending variants, never a union.** A new variant is additive. An unknown `mtype` fails validation, so consumers take the new contract before a producer emits it.
- **Events are immutable, minimal, append-only.** Past-tense names (`<Concern>Event`); identifiers, timestamps, type, correlation — never a snapshot, which is wrong the moment its source changes. Write corrections as new events. The queue carries events only — never commands, never states.
- **Enums are stable and additive.** New values may be added; existing values are never renamed or reused; consumers tolerate unknown values from a newer producer.
- **Reuse shared command primitives** (get, bulk get, key lookup, active toggle) before minting a bespoke command for a single id or field.
- **Constants have their own surface at the contract root.** Put contract-grade literals — manifest and artifact file names, markers, error codes, fixed maps — in a dedicated constants file beside the states, never inside a states file. A validator never consumes one: states carry shapes and enums only. The import edge runs one way: constants may read the states' enums, and a states file never reads back. The contract carries no logic anywhere: resolution, derivation and predicates belong to the layer that realizes the contract, never the layer that states it.

## The error model

- Every error is a **structured state**: a stable namespaced machine code (`ERROR.STD.*` or `ERROR.<MOD>.<NAME>`), a message, and a public structured `data` object. Codes are contract constants, never invented at a call site.
- **Category → HTTP status is mapped exactly once.** Services never write raw status numbers; two services cannot report the same condition differently.
- **Retryability is classified, not guessed** — clients branch on code and category, never message text.
- **Anti-enumeration:** an id outside the caller's scope resolves to NOT_FOUND, never UNAUTHORIZED; a failed login is one generic UNAUTHENTICATED regardless of whether the handle exists or which factor failed. Existence itself is the secret.
- **Nothing internal goes outward:** no stack traces, no internal field names, no secrets in `data`.

## Secrets discipline

**Rule zero: nothing retrievable that is secret.** A secret that is never stored cannot leak; a secret that cannot be read back cannot be exfiltrated through the API.

- Keep passwords only as memory-hard hashes — never encrypted, never reversible.
- **Delivered one-time codes are challenge-based:** the challenge stores only a hash of the code, verification atomically checks and burns it, and no delivered code is ever kept as a credential.
- Recovery/backup codes: minted server-side, revealed exactly once at creation in a dedicated response state, persisted only as hashes; each burns on use; regenerating a set invalidates the old one.
- Passkeys: only verified public material persists — never the raw attestation.
- Session tokens, and the two are not one rule. A refresh token the server **stores** rotates, with hashed storage — every refresh burns the old one, so a leaked token dies on next use. A renewal token the server does **not** store is short-lived, signed, and **names its use**; every check refuses a token whose use does not match (`RULE.SUPPORT.APPS.090` · MUST · skill:spn-apps/implement) (`RULE.SUPPORT.APPS.095` · MUST · skill:spn-apps/implement). Nothing revokes an unstored token, so ending the session is what ends it. Follow the same hash-only rule for device-trust secrets.
- **Storage ≠ retrievability — write-only internals.** Some secrets must be stored to be used (authenticator seeds, raw delivery targets, BYOK provider keys). For these, every contract read returns a **masked** state. Unmasked access exists only as an internal server-side capability — never registered as a route — consumed solely by the delivery or verification path. **A secret that must be stored MUST NOT be returnable by any API.** A design that requires reading a secret back out is a wrong design.
- **A secret that must be read back MUST be stored sealed** (`RULE.PLATFORM.CORE.041` · MUST · skill:spn-apps/implement) (`RULE.SUPPORT.APPS.166` · MUST · skill:spn-apps/implement). A mask protects what leaves through the API. It does not protect the row, so a copy of the database would hold the secret as it was typed. Sealed means the service encrypts the whole `internal` sub-object before it saves the row, under a data key made for that value alone; a key service holds the master key, apart from the key that encrypts the database, and only the running service may use it. A server-side read opens the value for use, and the read model still masks it. The seal is built: the repository seals the `internal` sub-object before the row is saved, and opens it on every read.

## Evolution and versioning

These apply to a **published** surface: released, or deployed where another team can call it. Before that it is a draft, and it is renamed, retyped or deleted freely; an open branch is still a draft.

- **Additive by default.** New optional command fields, new state fields, new enum values, new events, new methods, a new optional option on a command in `cli/commands.json` — an additive change must not break any existing consumer.
- **Breaking** = removing or renaming a command, option, option value or positional in `cli/commands.json` (`RULE.SUPPORT.APPS.311` · MUST · skill:spn-apps/implement), removing/renaming a field, changing a type, changing the meaning of a published field or code, tightening validation on an existing command field, flipping an optional command field to required, removing or reusing an enum value, permission code or error code, and changing an error code's category.
- Treat a breaking change as a **planned, versioned event**: announced ahead, shipped alongside the old version, documented with a migration path, removed only after consumers move. Semantic versioning governs every contract artifact; compatibility is enforced in CI, not remembered.

## The generation chain

The hand-written contract states are the **only** hand-written artifact of the API surface. Validators, the contract's methods as data (one entry for each method of each service interface, naming the validators of what goes in and what comes out), the published API spec, the API client, and agent tool schemas are all generated — and generated files are never edited; regeneration is the only edit path. There is no second hand-written client. The generator that produces the methods writes inside the contract folder and nowhere else, and refuses, by name, a method that is not one command in and one state out (`RULE.SUPPORT.APPS.169` · MUST · skill:spn-apps/implement).

**The published specification keeps the ladder** (`RULE.SUPPORT.APPS.219` · MUST · skill:spn-apps/implement). A client generated from a specification that writes every level flat cannot tell that `RoleInfo` is `RoleMeta` and more. So the specification composes each level from the one below it: the level is the reference to its base and its own fields beside it, joined by `allOf`, and a client reads `RoleInfo = RoleMeta & {…}` with the same fields it had before, so no caller changes.

- **Each level is open where it is declared, and closed where it is used.** A level is also the base of the next, so every component leaves its fields open, and every place that uses a level, a response, a container such as `RoleMetas` or `RoleList`, or a branch of a union, closes it beside the reference with `unevaluatedProperties: false`. A component read alone accepts a stray field, by design, since no payload is a bare component.
- **A level that re-declares a field of its base stays flat**, because composed it would state the field twice and the two could disagree.
- **A variant of a polymorphic family composes on its base in the same way**, except a base that holds no field besides `mtype`, whose variants stay flat.

## Boundary rule

**Pass cross-module calls through contracts, never internals.** This is what makes the monolith/microservice choice reversible: callers depend on the contract, not the deployment. A module is either mounted in a service or held remotely, where only its contract is present and the call crosses to the service that mounts it, by the API entry's remote route, by module, service, method and command. A service that holds a module remotely **MUST NOT** be able to name its inner services. A person's public token stops at the first service; from there the caller travels as the passport the identity module signed, with the calling service's own credential on every call. What a call may do is decided by the method's own check and nothing at the route.

**On the web, reach a service through that service's client** (`RULE.SUPPORT.APPS.201` · MUST · skill:spn-apps/implement). Each service has a client of its own, and the client holds the service's address. A second service means a second client. No page and no container is given an address to call. A web module exports its pages, its containers, its widgets, its hooks, and its routes as data, so that a partner can take a whole page, place a container, place a smaller piece, or build their own (`RULE.SUPPORT.APPS.180` · MUST · skill:spn-apps/implement) (`RULE.SUPPORT.APPS.181` · MUST · skill:spn-apps/implement). The four ways as a set are proposed. `shape.md` in this plugin states them, with the provider a partner mounts to place a container.

## The review card

| # | Check |
| --- | --- |
| 1 | One Command in, one State out per method |
| 2 | Commands idempotent + forward-compatible; auth context never in the body |
| 2a | Commands carry intent only — no stored config shapes, no client-stubbed server-derived fields |
| 3 | States single-object + backward-compatible |
| 4 | Events immutable, minimal, past-tense, append-only; queue carries events only |
| 5 | Errors: namespaced codes, category mapped once, structured public `data` |
| 6 | Anti-enumeration: scope failures reveal nothing |
| 7 | No stack traces / internal names / secrets outward |
| 8 | Change is additive — or versioned with a migration path |
| 9 | No hand edits to generated artifacts |
| 10 | No cross-module reach past a contract |
| 11 | No raw secret at rest; no stored secret returnable by any API; OTPs challenge-based; reveal-once flows use dedicated states |
