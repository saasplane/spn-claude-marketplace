<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/04-capabilities/03-platform/01-core/01-tenancy/03-people-access.md",
        "seen": "be4cbc22"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/03-platform/01-core/01-tenancy/03-people-access.md",
        "section": "Enablement: what an organization's category is offered",
        "seen": "f625f76d"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/02-support/04-apps/10-providers/ts/06-service.md",
        "section": "`@SPAuthorize` + the module `_AUTHZ` table",
        "seen": "6f3d3f50"
      }
    ]
  }
}
-->

# Permission or enablement — the first question

**For the agent adding a module, a state or a gate**, in any stack. You reach this file at the moment you write the gate, not afterwards. Get the answer wrong and you bake a product decision into code, gate a read, or mint a command nobody else uses. All three have happened in this estate, and each one is named below with the file it happened in.

Source of truth: the foundation book's people-and-access chapter and rules RULE.PLATFORM.CORE.033 · RULE.PLATFORM.CORE.034 in `spn-foundation`. This file restates them for use at the seat and adds no rule of its own. Where the two disagree, the book wins and this file is regenerated.

## The first question

Ask what the answer varies by. That one question separates the three axes.

| Does the answer vary… | Then it is |
| --- | --- |
| per **person** inside one organization | a **permission** |
| per **org category**, the same for every org of it | an **enablement** |
| per **plan or subscription** | **neither** — that is billing, a separate axis that composes with org type and never overloads it |
| …and does it gate a **read**? | then it is **never** an enablement |

**Every new module capability or page answers the gate check at design, before it is built** (`RULE.PLATFORM.CORE.081` · MUST · skill:spn-apps/implement). The check has three questions, and one answer each:

| Question | The answer is | It is written in |
| --- | --- | --- |
| Does it vary per person? | a permission | the module's permission definitions |
| Does it vary per organization category? | an enablement, offered down the category tree and narrowed, never widened | the page's `needs.enablements` and the module's enablement definitions |
| Does it vary by amount? | a limit on an enablement, checked with `PlatformService.assertWithinLimit` | the same enablement, as a `NUMBER` |

A capability that varies by none of the three says so in one line, so the next reader knows the question was asked and not skipped. The check runs for every capability and page, not only where a change adds or moves an authorization gate, because a capability built without an enablement cannot be switched off for a category afterwards without moving its pages and its tests. Records' datasets show the three answers: `REC_LIMIT_DATASETS` is a `NUMBER` in a `STANDING` window, how many datasets an organization of the type may keep. A value of 0 means the type is not offered datasets, so the Records and Datasets pages are hidden for it, and creating a dataset past the limit is refused with `COMMON_NOT_ENABLED`. Who may create a dataset inside the offer is a permission.

Two of these rows carry a trap. A plan feature looks like an org type when the estate has one plan, so you fold it into the enablement and the two dimensions become one. And a read gated by an offer refuses a module doing work on an organization's behalf. That module still stores the file, writes the audit row and sends the notification, whoever the customer is.

Outside identity, what an organization may configure follows ownership and never its type: a thing scoped to the organization is its to change, for every organization type alike (`RULE.PLATFORM.CORE.028` · GUIDE).

**A permission and an enablement never substitute for each other.** A permission is app-specific and says who may act. An enablement is cross-cutting and says what the caller's organization is offered at all, by its org type and category. A gate passes when both hold.

### A gate's `appScope` is neither, and pins one value only

Inside one `appPermissions` entry you may also narrow by `appScope` — which application the caller is in. **That is a third thing, and it is never a stand-in for an enablement.** A gate names an app scope for exactly one reason: to pin `PLATFORM`, guarding a platform master. Deciding what an organization type may reach is the enablement cell's job, never the scope's. The values of `appScope` are four, and a gate on `ENTERPRISE` would admit every enterprise category's staff alike, so an organization's staff are narrowed by the permission codes of the app. **A gate never names an app id, ever** — an id is minted per install, so it would mean a different thing in every environment. Nothing is lost by leaving it out: the session already carries `appId` beside `appScope`, and permissions resolve against it at mint (`RULE.PLATFORM.CORE.034` · MUST · skill:spn-apps/implement).

## If it is an enablement

**Enablement is a construct, and it is modelled where every construct is.** It lives at `02-constructs/<iam>/enablement.md`, beside permission, and it depends on authorization and on organization type. It is realized the way a permission is: a module hands IAM its enablement definitions in its migration contributions (`src/migrations/contributions.ts`), as it hands its permissions. The session carries `enablements` as it carries `permissions`, and a module's services and screens read `session.enablements` to decide what to offer. The chapter states the rule; the construct states the model, and this file restates neither more than once.

**A module states its ceilings and defaults by org type and never reads a category's code** (`RULE.PLATFORM.CORE.065` · MUST · skill:spn-apps/implement).

**Enablement narrows and never widens** (`RULE.PLATFORM.CORE.070` · MUST · skill:spn-apps/implement). An org can pass on only what it holds, so a parent's answer caps its children's, and a child's cell is never read alone. The enablement console shows, beside a parent's cell, the child categories that lose the offer when it is switched off.

### Two answers means two codes

Apply one operational test: **can you name a category whose answers differ?** Name one and you have two codes. Name none and you have one.

Never widen an existing code to carry a second meaning. That is how a cell stops answering the question its console label asks, and no reader can tell which half is off.

The test is not a count. IAM owns eight of the estate's codes, because IAM owns the organization record and every org-shaped question lands there. An earlier heuristic said four or more codes on one module means permissions in disguise. It was drawn from a sample of similar modules and does not hold.

### The grammar is two forms

```
{MOD}_MANAGE_{NOUN}        the offer. boolean names the area; selection names the options
{MOD}_LIMIT_{NOUN}         a limit. a number
{MOD}_{FAMILY}_{TIER}      a permission, for contrast
```

`MANAGE` or `LIMIT` in the second position is what tells an enablement from a permission. Hold it and a reader classifies any code on sight.

- **A boolean names the area.** `IAM_MANAGE_MEMBERS` — on or off. A code is on when its value is a boolean that is true or a selection that is not empty.
- **A selection names the options.** `NTF_MANAGE_CHANNELS` — a list of channels, set per category.
- Name a selection after its area and the console shows *Customization* holding a list of record types. Whoever flips that cell cannot tell what they are choosing.
- **A limit is a number.** A `NUMBER` definition caps what an org may create, such as `HIR_LIMIT_OPEN_JOBS`. Empty means no limit. The module that owns it checks it with `assertWithinLimit` for a counted total or `assertValueWithinLimit` for one value, and states how it is counted. A plan still decides the price; the limit is the cell the plan sets.

The code's first segment is its owning module's prefix, always. That is what keeps two modules' codes from colliding in one catalog.

### Placement

| Put the term | When |
| --- | --- |
| on the **gate** | that gate's methods are cohesive — every one of them is the same offer |
| in the **service body** | the gate is shared with unrelated methods, or the answer is a value (`assertAllows`) |

`IAM.CONFIG_MANAGE` covers twenty unrelated methods, so the app-site and policy terms sit in the bodies of the six writes that need them. Put the term on that gate instead and you refuse eighteen methods nobody meant to gate.

A value-checked code needs a matching narrowing on the surface. Where the body calls `assertAllows`, the picker offers only the keys the cell carries — otherwise the screen offers a choice the API refuses.

### The ceiling answers one question

The ceiling is the list of organization types a definition may be set for. It answers **could this question ever sensibly apply to this type**, and nothing else.

The ceiling is not an exemption mechanism. A type inside the ceiling with the answer `false` is governed and off. A type outside the ceiling was never asked. Reaching for the ceiling to grant something is the move that makes one column mean two things.

### The platform is governed like every other organization

The platform's category sits in every ceiling where the question applies, with an authored row of its own. Most of its answers are `true`, and `true` is a value rather than an exemption. The value is one answer per category whose org type is inside the ceiling, and the master answers the same cells every other category does.

**Never write an exemption branch.** A resolver that answers on for one type carries a rule the console cannot show and the seed cannot state. The master gets one protection, and it is a refusal in `updateOrgTypeEnablement`. A `PLATFORM` boolean cannot be set to false. Provisioning runs with platform authority, so turning one off bricks onboarding.

The rare type genuinely outside a ceiling is outside because the question does not apply. `HIR_MANAGE_JOBS` excludes `PLATFORM` because the platform has no job screens.

### `[]` means nothing granted, never resolution failed

Every consumer session legitimately carries an empty list. So an empty list can never be a failure default.

Code defending against an absent list turns a mint bug into *nothing is enabled*. Every gated write is then refused estate-wide. It fails closed, and it reaches you as a permissions puzzle rather than an error. Type the field required and let the type work. Where a malformed principal is genuinely reachable, throw.

### An app-owned module owns its own questions

A module owns a question, or it contributes an option to someone else's. The two halves are seeded differently.

| The module… | Seeds |
| --- | --- |
| **owns** the question | its own definition, under its own prefix — the field config, the ceiling and every value |
| **contributes** an option to another module's question | a selection key in its own contribution: the definition's code and the key, which starts with its own code |

**IAM merges the key; the module never writes the cell.** Two modules that add to one cell land in either order, and neither removes the other's key.

## What a hook checks, and what it cannot

`spn-apps` carries `providers/ts/scripts/checks/_src/enablement-grammar.ts`. It refuses four shapes at write time:

| # | Refused |
| --- | --- |
| 1 | a code whose prefix is not its own module's |
| 2 | a code whose second segment is not `MANAGE` |
| 3 | a multi-value definition named after a generic area |
| 4 | a hardcoded set of organization types in a service, or a category code in a ceiling |

**One rule is deliberately not hooked.** *Every gated method is a write* needs the decorator-to-method map, which a write-time hook cannot build from one file. It belongs in the module's own `tests/unit/enablement/authz.spec.ts`, where the gate table and the methods are both in scope. Write that spec when you add the module; a module whose gates nothing checks is the module that breaks the rule silently.

## Three traps, each one real

### 1 · A module gates by org type on its own authority

`packages/module-server-iam-ts/src/app/services/IAMOrgService.ts` in `spn-platform-ts` carried this:

```ts
const SUBDOMAIN_OWNER_ORG_TYPES: ReadonlySet<OrgType> = new Set([
  OrgType.ENTERPRISE,
]);
// …inside updateOrgSubdomain:
if (!SUBDOMAIN_OWNER_ORG_TYPES.has(org.orgType)) {
  return throwErrorUnAuthorized();
}
```

That set is a product decision — *which organizations may own a subdomain* — written as code. It is the exact shape RULE.PLATFORM.CORE.033 forbids. The console cannot show it, a platform operator cannot change it, and the type means one thing here and another in the next module. The comment above it argued the product position at length, which is the tell: an argument about what customers get belongs in a cell.

The fix folded the method under `IAM_MANAGE_APP_SITES` and deleted the set. A product that later sells subdomains to merchants flips a cell instead of buying a release.

### 2 · An enablement term left on a read gate

`apps/service-platform-ts/src/modules/project/app/utils/authz.ts`:

```ts
JOB_VIEW: anyOf([P.JOB_VIEW, P.JOB_MANAGE, P.JOB_ADMIN], [E.MANAGE_JOBS]),
```

A read gate carrying an offer. Turn the cell off and the organization's existing jobs stop resolving — for its own staff, and for any module reading a project on its behalf. The offer governs the screens and the writes behind them; it never stops a record already created from being read.

Note where this one lived. `HIR` is an **app-owned** module under `apps/…/src/modules/`, not under `packages/module-server-*`, so every sweep that globbed the packages directory missed it. When you sweep gates, glob both trees.

### 3 · A foundation module hardcodes a sample module's identifier

The record module's authz setup migration, written before the module took the record names, seeded its selection like this:

```ts
const EXTENDABLE_ENTITY_TYPES = ['HIR_JOB'];
```

`ENT` is a foundation module and `HIR_JOB` belongs to the hiring module. Naming it there points the dependency the wrong way. The layer everyone builds on now knows one product's vocabulary. A partner's module cannot be added without editing `ENT`.

The fix leaves every cell empty in `ENT`'s definition. `HIR` adds `HIR_JOB` as a selection key in its own contribution, and IAM adds it to each category whose app carries both modules. The options were never a list in the seed anyway — they resolve live from the entity-type registry, so registering the type is what makes it offerable at all. Only the value is the contributing module's to write.

## The card

| # | Check |
| --- | --- |
| 1 | The answer varies per person → permission; per org category → enablement; per plan → billing |
| 2 | No enablement term on a read gate, ever |
| 3 | You can name a category whose answers differ — otherwise it is one code |
| 4 | The code reads `{MOD}_MANAGE_{NOUN}` or `{MOD}_LIMIT_{NOUN}`, prefixed by its owning module |
| 5 | A boolean names the area; a selection names the options, never the area |
| 6 | A limit is a `NUMBER` definition, checked with `assertWithinLimit` for a counted total or `assertValueWithinLimit` for one value; empty means no limit |
| 7 | The term sits on a cohesive gate, or in the body where the gate is shared |
| 8 | Every value-checked code has a matching narrowing on the surface |
| 9 | The ceiling says *could this apply*, never *is this granted* |
| 10 | `PLATFORM` carries an authored row wherever the question applies — no exemption branch |
| 11 | `[]` is a legal answer and never a failure default |
| 12 | An owned question gets its own definition; a contributed option is a selection key, merged by IAM |
| 13 | No hardcoded set of organization types in a service |
