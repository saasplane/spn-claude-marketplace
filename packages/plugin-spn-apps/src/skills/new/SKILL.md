---
name: new
description: Scaffold SaaS Plane TS artifacts. Use when the user wants to create something new - a workspace root (repo), a project of one of the supported kinds (toolchain, support-universal, support-server, support-web, contract, module-server, module-web, app-server, app-web, app-utility, client-api), or an app-owned module inside an existing app. Takes a kebab-case target naming what to scaffold.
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
        "path": "spn-foundation/docs/02-constructs/01-devex/01-lifecycle/05-deliver.md",
        "seen": "6c692a6a"
      }
    ]
  }
}
-->

# new — scaffold by target

**Read `refs/devex/workspace/workstream.md` (spn-devex) before acting.** It holds the loop this skill runs inside: how a prompt is read, where a new ask goes, what a prompt does while work runs, and how a reply closes.

Every node declares exactly **one kind**, in `spn.apps.kind.json` at its root — `{ "mtype": "<kind>", "name": "<name>" }`. A kind's own fields sit beside `mtype`: `code` carries the mnemonic for module kinds and the app code for app kinds. Everything derivable from the kind (runtime, toolchain profile, structure profile) is never declared again. Scaffolds write the kind automatically; a project without it is unfinished.

**Read the repository's `CONCEPT.md` first** (a concept belongs to the repository root), because the scaffold writes into the shape it decided and a kind it does not name is a question to settle before anything is created. **Never invent layout.** `spnutils apps scaffold` writes the structure the kind requires, and `spnutils apps validate` reports where a project disagrees with its own kind. Run the scaffold, then the validator, rather than hand-building a folder tree. The stack is never typed: it comes from the repo's claim in `spn.devex.repo.json`. Where a workspace already holds a project of the same kind, match it; where it does not, the kind registry's structure profile is the authority. Keep tests under `tests/`, always — never in `src/`.

## Target: repo

A new platform monorepo — the workspace root, which declares `spn.devex.repo.json` `{ "mtype": "APPS" }` with the stack claim and the infra couplings (roots are never nodes, so the root carries `spn.devex.repo.json` alone). **A new platform starts from the foundation workstream, never from this target alone** — the **spn-devex plugin's `bootstrap` skill** writes it and walks it (cross-plugin pointer; it ships alongside this plugin from the `saasplane` marketplace). Its rounds settle the apps, the domains and the stack before anything is created, and the manifests are typed from its answers.

Then:

1. **Create the repository**: `spnutils repo create <name>` — creates it in the bound SCM if absent, then converges it to the standard (branches, protections, the checks its world requires, team access). Idempotent. It sets up all four permanent branches, `develop`, `qa`, `uat` and `main`, and their rules; nothing declares which of them a team uses, because the path to `main` is chosen at each promotion with `spnutils repo promote`, and a required `promotion-source` job refuses any other head into `qa`, `uat` or `main`.
2. **Mint the workspace**: `spnutils apps scaffold repo --stack ts --organization <package[@version]> [--platform <package[@version]>]`. It writes `spn.devex.repo.json` with the stack claim and couplings — the organization coupling is never optional, and `platform: null` means nothing deploys. Then it writes the workspace skeleton: `apps/` · `packages/` · `docs/` (the repository's one docs tree — the shape below; a node scaffolded afterwards carries no docs tree of its own) · `tests/` + `package.json`, `pnpm-workspace.yaml`, `nx.json`. No `tasks/` tree — designs live in the docs as 🔮 rows (`RULE.DEVEX.FUNCTION.007` · MUST · skill:spn-devex/ideate). pnpm only, never npm/yarn; Nx discovers projects from each `package.json`'s `nx` block.
3. **Agent wiring**: `spnutils repo agent-sync` (alias `as`). The marketplace source follows the mode the place implies, so nothing is passed — a builder wires the checkout, a partner does not hold, and writes `.claude/settings.local.json` instead). It registers the `saasplane` marketplace, enables `spn-devex@saasplane` + `spn-apps@saasplane`, maintains the managed `CLAUDE.md` block, and generates `.claude/saasplane/rules.md`.
4. **Local infra**: `spnutils infra organization up --apply` (once per machine) → `spnutils infra platform up <spc> --apply`, where `<spc>` is the platform code `spn.devex.repo.json` pins — see the `run` skill local mode.

## Target: one of the supported kinds

**A kind decides its test folders, so nothing is chosen when you scaffold.** `unit/` and `integration/` mirror `src/` path for path. A `CLIENT_API`'s `contract/` follows the service's modules, since those are what it drives. `fixtures/`, `helpers/` and `setup/` are flat siblings any kind adds when it needs them. A folder a kind does not carry is not an omission to fill in. (● where the tier exists, ○ if used.)

| Kind | `unit/` | `component/` | `integration/` | `contract/` | journeys |
| --- | :--: | :--: | :--: | :--: | :--: |
| `TOOLCHAIN` | ● (`node:test`, mirrors `src/`) | — | — | — | — |
| `CONTRACT` | ● | — | — | — | — |
| `SUPPORT_UNIVERSAL` | ● | — | — | — | — |
| `SUPPORT_SERVER` | ● | — | ○ | — | — |
| `SUPPORT_WEB` | ● | ● | — | — | — |
| `MODULE_SERVER` | ● | — | — | — | — |
| `MODULE_WEB` | ● (jsdom, and a browser where only paint shows it) | — | — | — | cited from the composing app |
| `CLIENT_API` | ● | — | — | ● | — |
| `APP_SERVER` | ● | — | ● | — | — |
| `APP_WEB` | ● | ● | — | — | ● over its own surfaces |
| `APP_UTILITY` | ● | — | ● | — | — |

**A domain module ships no shell, so it proves at unit and cites the application above it.** A server module cites the composing application's contract suite; a web module cites its journey. **An application owns both faces of what it composes**: the API face through its published client, the UI face in a browser. Neither substitutes for the other.

| Target | Kind | Runtime | What gets created | Commands after creation |
| --- | --- | --- | --- | --- |
| `repo` | `spn.devex.repo.json` `{ mtype: APPS }` — a repo type, not a kind | — | The workspace root — see **Target: repo** above | — |
| `toolchain` | `TOOLCHAIN` | universal | `packages/toolchain-ts` — the tsconfig bases, flat lint config, test presets, bundler factory, release bins. Publishes **files consumed by path**, so no barrel and no symbol index. Singleton, one per stack | — |
| `contract` | `CONTRACT` | universal | `packages/support-contract{-usecase}-ts` or `packages/module-contract-<mod>-ts` — a contract as a package of its own: `spn.apps.kind.json` (`code` the module's code, or `null` for Support's or a shared contract), the barrel and an `openapi/` folder, with `src/contract/{constants.ts, states/, services/}` written by hand and `methods/`, `validators/`, `openapi/openapi.json` and, where a method carries `@cli`, `cli/commands.json` produced. Pure: no function, imports only `CONTRACT` packages. Run `spnutils apps scaffold kind contract -c <CODE>` | `spnutils apps gen validators <pkg>` · `gen barrel <pkg>` |
| `support-universal` | `SUPPORT_UNIVERSAL` | universal | Capability-group package under `packages/`, runtime-agnostic (`src/<group>/…`, root barrel) | `spnutils apps gen barrel <pkg>` |
| `support-server` | `SUPPORT_SERVER` | server | Same shape, server-only | `spnutils apps gen barrel <pkg>` |
| `support-web` | `SUPPORT_WEB` | web | Same shape, browser-only; `ui/` sits at the **source root**, because there it is the published surface rather than a module's adapter to it | `spnutils apps gen barrel <pkg>` |
| `module-server` | `MODULE_SERVER` | server | `packages/module-server-<mod>-ts`, scaffolded together with its contract package `module-contract-<mod>-ts` — the app and entry layers (the contract is that package, and the server package holds no `src/contract/`) + `migrations/` + module wiring (`interface.ts`, `<mod>Module.ts`, `<MOD>RuntimeModuleManager.ts`, and a `remote/` folder holding `<MOD>RemoteModuleManager.ts`) + a `README.md`; its mirrors, `data-model.md` and `schema.sql` land in the repository's own tree under its domain (see **Target: app-module § Docs**) | `spnutils apps gen validators <pkg>` (after states) · `gen barrel <pkg>` |
| `module-web` | `MODULE_WEB` | web | `packages/module-web-<mod>-ts` — `src/entry/ui/{pages,containers,components,hooks,utils}`, with `widgets/` where the module ships embeddable units, and a sibling `assets/` (the browser is a transport, so the UI is the module's **entry**; `contract/` and `app/` arrive beside it only once the module owns client-side rules), named exports only | `spnutils apps gen barrel <pkg>` |
| `client-api` | `CLIENT_API` | universal | `packages/client-<usecase>-api-ts` — the **shell** is scaffolded like any kind (manifest, tsconfigs, lint, tests, generator config, hand-written barrel). Only `src/generated/` is emitted, from the document `spnutils apps openapi emit` writes for the service; hand edits there are lost by design | `spnutils apps gen client <client>` |
| `app-server` | `APP_SERVER` | server | `apps/service-<usecase>-ts` — bootstrap `index.ts`, `<CODE>AppManager.ts`, `interface.ts`, `modules/`, `envs/` (`local.env`, and a key list `<env>.keys` for each cloud environment — no secrets), the platform declaration's `apps.environment` row | `spnutils infra app up <app>` · `pnpm migrate up` |
| `app-web` | `APP_WEB` | web | `apps/web-<usecase>-ts` — root holds only `index.tsx` · `interface.ts` · `<code>App.ts` · `<CODE>AppManager.ts`, with its stylesheets in `src/assets/styles/` (the entry is `assets/styles/index.css`); the shell (`AppRouter`, `nav`, app context) lives in `src/modules/boot/entry/ui/`, and vite carries per-module `manualChunks` | `spnutils infra app up <app>` |
| `app-utility` | `APP_UTILITY` | server | `apps/utility<-usecase>-ts` — the layers of a module, the frame of an app; `src/index.ts` is the executable a user invokes (`#!/usr/bin/env node`), so **never run `gen barrel` against it** | — |
| `app-module` | (the module's own) | — | A module folder inside an app — see **Target: app-module** below | |

**Targets are kebab-case, and derived rather than tabled**: a target is its kind lowercased with `_` → `-`, so `MODULE_SERVER` is `module-server`. A superseded spelling is an **unknown** target, never a mapped one (`RULE.SUPPORT.APPS.027` · MUST · skill:spn-apps/implement) — it fails at the door.

**Two arguments, and they are different facts.** `--usecase` builds the *name*; `--code` is the value `spn.apps.kind.json` carries as `code`. They coincide for modules and diverge for apps — `utility-ts` carries the code `utilities`.

```bash
spnutils apps scaffold kind module-server -u ord            # code defaults to ORD
spnutils apps scaffold kind contract -c ORD                 # → module-contract-ord-ts, the contract package
spnutils apps scaffold kind app-server    -u sample -c SPN
spnutils apps scaffold kind support-server                  # → support-server-ts, the family base
spnutils apps scaffold kind support-server -u service       # → support-server-service-ts
spnutils apps scaffold kind client-api     -u sample        # → client-sample-api-ts
```

A kind that carries no `code` — `TOOLCHAIN`, `SUPPORT_*`, `CLIENT_API` — **refuses `--code` by name** rather than ignoring it; so does the `repo` target, which is not a kind at all.

**A new module never takes a code SaaS Plane's own modules hold.** A module's code is exactly three capitals for a SaaS Plane module and exactly four for a partner's, starting with a letter, with no underscore (`RULE.SUPPORT.APPS.272` · MUST · skill:spn-apps/implement), and `IAM`, `ORG`, `MDM`, `NTF`, `CMP`, `DOC`, `LNG`, `JOB` and `REC` are reserved. When the code you are asked for is one of the nine, refuse it and say it is held by a SaaS Plane module, then ask for another. The code names the module's whole surface (its tables, permissions, labels, env keys, API path and CLI namespace), so two modules on one code would collide everywhere at once.

**Name grammar** (`RULE.SUPPORT.APPS.037` · MUST · skill:spn-apps/implement): every project name leads with its family token — `toolchain-{stack}` · `support{-usecase}-{stack}` · `support-server{-usecase}-{stack}` · `support-web{-usecase}-{stack}` · `module-server-{mod}-{stack}` · `module-web-{mod}-{stack}` · `service-{usecase}-{stack}` · `web-{usecase}-{stack}` · `utility{-usecase}-{stack}` · `client-{usecase}-api-{stack}`. The `APP` family is named by delivery form, `UNIVERSAL` is the unmarked runtime, and `{stack}` is appended by tooling and never typed. A downstream platform uses its own npm scope with the same folder grammar. **`domain-` and `ui-` are retired.**

**Versioning** (DEC.SUPPORT.APPS.034): a scaffolded manifest carries the placeholder `0.0.0` and internal deps use `workspace:*`. The real version is stamped into the artifact at publish and the git tag is the source of truth — never edit a version into source. The release tag is the only record of the version, and a working tree reads as a development version.

### What a scaffold writes into docs — one tree per repository, never one per node

**A repository has ONE docs tree, at the repository root — never one per node** (foundation
decision DEC.DEVEX.WORKSPACE.070). The `repo` target above writes it once, at scaffold time. Every kind
scaffolded afterwards — an app, a package, an app-module — carries **`README.md` and no seats of
its own** (`RULE.DEVEX.WORKSPACE.088` · MUST · skill:spn-devex/build): about twenty-five lines saying what the node is, what it is for,
and linking into the seats it realizes. Read `refs/devex/workspace/docs/doc-sets.md` in the **spn-devex** plugin before
writing a word into either.

```text
<repository>/docs/
├── README.md              the tree's face — the seats, and the map
├── 01-purpose/            WHY — six pages: 01-why · 02-vision · 03-who · 04-what · 05-how · 06-goals,
│                          each opening on `## Overview`; 03-who.md (Who) draws the one people table (Kind · Who · Group)
├── 02-constructs/         WHAT, the model — one file per construct, under a folder per domain
├── 03-behaviors/          WHAT, as product — rows under a folder per domain, in the consumer's
│                          own words, each carrying an id and a status
├── 04-capabilities/       WHAT, as engineering — one mirror per source folder that earns one,
│                          hung by domain then by package; `data-model.md` and `schema.sql` sit
│                          in the package owning src/migrations. Derived, not chosen (RULE.DEVEX.WORKSPACE.083)
├── registers/             pocket — the repository's own rules and decisions
└── artifacts/             pocket — the overview and construct pages, and deliberate reports
```

- **The guides are a guide site, never a seat of this tree** (`RULE.DEVEX.WORKSPACE.074` · MUST · skill:spn-apps/new). Their source is a guides site, `data/sites/<code>/`, over a guides items dataset in `data/datasets/<code>/` — a `GUIDE_CATEGORY` record for each category, a `GUIDE_TASK` record and its `body.md` for each guide, named as the task — started by `spnutils data site add <code> --type GUIDE --main <dataset>` and `spnutils data dataset add <dataset> --known guide`, and drawn by the viewer from those records, with nothing built (`spn.devex.repo.json` carries no site list: the sites are the folders of `data/sites/`).

- **What a scaffolded node contributes lands under the domain it belongs to, in the repository's
  own tree** — never in a tree beside the node. A new module's rows go into
  `03-behaviors/<domain>/` and `04-capabilities/<domain>/<layer>/`, exactly as **Target: app-module
  § Docs** below states for the app-owned case.
- **The seats are folders, always, and every seat folder carries a `README.md`** — pockets
  included. Never a `purpose.md`, `capabilities.md`, `behaviors.md`, or `guides/getting-started.md`
  file: a seat holding nothing but its face is the compact state, not a defect.
- **A capability mirror or a guide is absent only where the source folder truly cannot answer that
  question**, and the owning face says so. `CLIENT_API` carries no mirror, because it is proven by
  the contract tests of the service that generated it. An **app-module** contributes no guide of
  its own, because it ships inside its host and the host's guide covers running it.
- **New rows start `🔮`/`🚧`, never `✅`** — a status claims running reality, and nothing runs yet.

## Target: app-module

A module owned by one app, such as `WSP` — a scaffold target rather than a workspace project, but **still a node**. It carries its own `spn.apps.kind.json`, so it is documented, validated and scaffolded exactly like the packaged form (`RULE.SUPPORT.APPS.029` · MUST · skill:spn-apps/implement). Living inside an app is a packaging decision, not a different kind of thing. The platform's product module, named by the platform's code, is one of these, and it is the only module that declares pools, categories and apps.

- **Backend**: `apps/<service-app>/src/modules/<code>/` mirroring the module skeleton — `spn.apps.kind.json`, `interface.ts`, `<code>Module.ts`, `<CODE>RuntimeModuleManager.ts`, `constants.ts`, `app/` (entities, repositories, services, utils), `entry/api/controllers/` (and `entry/queue/listeners/` where it consumes a queue), `migrations/`, and a `remote/` folder, with the app's `tests/unit/<folder>/` beside it. **The module folder holds no `contract/`**: the scaffold writes the contract as a package of its own, `packages/module-contract-<code>-ts`, and adds it to the app's dependencies. Add **one line** to the app's module list to register it.
- **Frontend** (if it has a surface): `apps/<web-app>/src/modules/<code>/entry/ui/` with `components/`, `hooks/`, `utils/`, `setup.tsx` and `surface/pages.ts`, which holds the module's pages as data (`<CODE>_WEB_UNITS`), and its own vite `manualChunks` claim. The app writes each page's address, label and menu entry, as for any module.
- **Docs**: the module carries **`README.md` and no docs tree** (`RULE.DEVEX.WORKSPACE.088` · MUST · skill:spn-devex/build). About twenty-five lines — what it is, what it is for, and links into the seats it realizes — using **none of the house words** (`RULE.DEVEX.WORKSPACE.125` · GUIDE). What it contributes sits in **the repository's one tree**, under the domain it belongs to: the domain's constructs in `02-constructs/<domain>/`, the rows for what a person can do in `03-behaviors/<domain>/`, and one mirror per source folder that earns one in `04-capabilities/<domain>/<layer>/`, with `data-model.md` and `schema.sql` where the module owns storage. A behaviour row belongs to the domain that would have to change, never to the package that happens to serve it.
- Commands: `spnutils apps gen validators module-contract-<code>-ts` after writing its `contract/states/**`; do **not** run `gen barrel` on apps (their `index.ts` is a bootstrap, not a barrel).

**The scaffold writes the gate table; it cannot answer the question behind it.** Every new module gets an `app/utils/authz.ts`, and its permissions travel in its migration contributions. Before you fill either, decide what varies the answer: a person, an org category or a plan. `refs/platform/core/tenancy/permission-vs-enablement.md` in this plugin carries that question, the `{MOD}_MANAGE_{NOUN}` grammar, `{MOD}_LIMIT_{NOUN}` for a limit, and the selection key a module adds to another module's question. This plugin's `providers/ts/scripts/checks/_src/enablement-grammar.ts` refuses the checkable mistakes as you write them.

## Depth

The kind registry, structure profiles, and toolchain rules are restated in this plugin and are the authority at the seat. Their owning chapters are the foundation provider set (`docs/04-capabilities/02-support/04-apps/10-providers/ts`: `kinds.md`, 02-structure, 08-toolchain) — cited for provenance, **not as a lookup**. The book is not delivered, so never send anyone there to finish a task. If something you need is missing from the restatement, that is a regeneration owed, not a checkout to go find. Read `refs/devex/workspace/docs/doc-sets.md` in the **spn-devex** plugin for the node grammar in full. After scaffolding, hand off to the `implement` skill.

## The rules this step holds

<!-- Generated by the plugins build from `spn-devex/src/refs/rules.json`. Change the book, never these lines. -->

- **So the file exists and answers** (`RULE.DEVEX.WORKSPACE.179` · MUST · skill:spn-apps/new)
- **A module manager answers `getAnalyticsHandlers` for its figures, each handler carrying its own code, and `getRecordHandlers` for everything about each record type it owns, each handler naming its own type, and the scaffold writes both returning an empty list** (`RULE.SUPPORT.ANALYTICS.014` · MUST · skill:spn-apps/new)
- **The module scaffold writes both hooks empty, and each web app's boot maps a source code's prefix to the API client that serves it** (`RULE.SUPPORT.ANALYTICS.026` · MUST · skill:spn-apps/new)
