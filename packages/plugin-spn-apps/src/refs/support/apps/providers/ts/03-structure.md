<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/04-capabilities/02-support/04-apps/10-providers/ts/03-structure.md",
        "seen": "8f149388"
      }
    ]
  }
}
-->

# Structure — the folders a repository, a project and a `src/` have

**Source of truth:** the foundation's `10-providers/ts/03-structure.md`. Read this as the restatement; that chapter governs.

**Stand at the root of any TypeScript repository here and you already know where everything is.** That predictability is what the layout buys, and it is standardized at the repository, the project root and the `src/` interior. Only the innermost varies with the kind.

## The repository

**Every stack repository is an nx monorepo over pnpm workspaces**, with these root folders:

| Folder | Holds |
| --- | --- |
| `docs/` | the repository's one docs tree |
| `apps/` | executables — service apps, web apps, the CLI |
| `packages/` | pluggables — libraries that only ever run inside something else's process |
| `tests/` | repository-level end-to-end suites only |

**The axis is pluggable against executable, not published against unpublished.** Publishability is a separate fact carried by the kind. The CLI lives in `apps/` and still publishes; a service app lives there and ships an image nothing installs. Read what a project publishes from its kind, never from its folder.

**A new folder needs no registration.** `pnpm-workspace.yaml` globs `packages/*` and `apps/*`, and nx discovers a project from the `nx` block in its `package.json`.

**Every unit and integration test lives inside its owning project.** The root `tests/` is for suites that cross projects.

**The root `tsconfig.json` compiles no sources of its own**, and Rollup configuration is per package with no root config.

## The project root

**A project owns its own `tsconfig.json`, its lint, test and build configuration, and its `README.md`.** It never carries a `docs/` of its own, because the repository has one.

```
packages/<name>/
├── src/                → source
├── tests/              → unit/ · integration/ · helpers/ · fixtures/ · setup/
├── dist/               → build output, gitignored
├── package.json
├── tsconfig.json       → plus tsconfig.build.json and tsconfig.test.json
├── eslint.config.cjs
├── jest.config.ts      → web packages use vitest.config.ts instead
└── rollup.config.js    → the web design system builds with Vite
```

**Tests live in a top-level `tests/` folder and never beside `src/`.** Which tiers a kind owes is `13-tests.md`; the folder layout is this chapter's.

**An application adds two things**: an `envs/` folder of per-environment non-secret files, and its platform declaration row. A package has neither.

## The `src/` interior

### The contract, app and entry triad

**A node that exposes a contract surface is built from the contract, app and entry layers under `src/`.**

| Layer | Holds | Visible to |
| --- | --- | --- |
| `contract/` | states, service interfaces, validators, methods, constants — contract types only, no logic | everyone |
| `app/` | services, repositories, entities, support classes, utils | this module, except `entities/` and `utils/` |
| `entry/` | transport adapters that a host mounts — `api`, `queue`, `cli` on the server, `ui` on the web | nothing; it is mounted, not consumed |

**Leave a layer a node does not need absent, never empty.** A module wiring file set sits at the package root (`interface.ts`, `<code>Module.ts`, `<CODE>RuntimeModuleManager.ts`), beside a `remote/` folder and a `migrations/` folder where the module owns storage.

### One server module, one package, two doors

A server module is one folder, one kind and one published package, and the package has two doors; a service chooses a door by what it imports. The main door, `import { IAMRuntimeModuleManager } from '@saasplane/module-server-iam-ts'`, reaches the whole of `src/` and is used by the service that mounts the module. The `/remote` door, `import { IAMRemoteModuleManager } from '@saasplane/module-server-iam-ts/remote'`, reaches `src/remote/` and the contract package `module-contract-iam-ts` and nothing else, and gives the remote manager and `<code>Module` typed with the contract only; a service that calls the module in another service uses it, and a service that needs only the module's types takes them from the contract package. The main door reaches the whole of `src/` and the contract package it imports.

```
packages/module-server-iam-ts/
├── package.json                        names both doors in `exports`, each pointing at source
├── rollup.config.js                    one line that asks the toolchain for the build
├── remote/package.json                 three lines, for the type checker: its entry is ../src/remote/index.ts
└── src/
    ├── remote/                         by hand: index.ts, interface.ts, IAMRemoteModuleManager.ts, iamModule.ts
    ├── app/  entry/
    ├── migrations/                     migration files only, and support/ (contributions.ts: IAM_MIGRATION_CONTRIBUTIONS, what this module hands to others; hooks.ts: the three hooks, for a module that owns tables others contribute to; IAMContributionStore.ts: the store the hooks write through; utils/audit.ts: the contribution audit)
    ├── interface.ts  iamModule.ts
    ├── IAMRuntimeModuleManager.ts      extends the runtime manager; lists its contract services
    └── index.ts                        the main door
```

- **The command produces validators and methods inside the contract package's `src/contract/`, and nothing outside it — MUST.** Everything in the server package, the `remote/` folder too, is written by hand.
- **The contract package and `src/remote/` MUST NOT import from the rest of the module**, so the second door loads no implementation. The toolchain's check refuses such an import, as it refuses logic in `src/contract/`.
- **`remote/interface.ts` MUST NOT import the module's own `src/interface.ts`**, which names the inner services and repositories. A mounted module has to fit the contract type where the framework hands it out, so the two cannot drift apart unseen.
- **A contract that uses another module's types imports them from that module's remote door**, never the main door.
- **A module that may run in a service where another module is remote imports that module's `<code>Module` from its remote door.** There `services.impl` does not exist, so the compiler holds the rule that a module's inner services are reachable in the same process only.
- **The scaffold gives a new server module its `remote/` folder and its door.**
- **`src/migrations/` holds migration files only.** `src/migrations/support/` holds what supports them: `contributions.ts`, which hands the module's contributions to other modules; `hooks.ts`, only if the module owns tables that others contribute to; the contribution store, named for its class (`IAMContributionStore.ts`), because a file with one class is named for it; and `utils/audit.ts`. The contribution state sits in the contract package's `src/contract/states/migration.ts`, because the validator generator reads states only from `contract/states/`. The contract package's `src/contract/constants.ts` holds `<MOD>_MODULE_CODE` and `<MOD>_MODULE_CONFIG`.
- **The door is a folder** because a module's manifest carries no entry-point map and server code resolves a package by path: inside the repository it points at the source, in the published package at the built files. A package's dependencies belong to the package and not to a door, so a module's manifest lists the libraries the module imports and no others.

**What each layer folder may hold is a rule, not a habit.**

- **`app/services/`, `app/repositories/` and `app/entities/` hold classes only** — one class per file, named after the class. A helper one class needs is a private method; a helper several need goes to `app/utils/` or an installed support package.
- **`app/support/` is the internal toolkit of a module or an app, organized by area and then by kind of file.** It is the one area of `app/` organized by feature before role. An area is a kebab-case folder named with a full word, and no file sits directly in `support/`. The kinds are `module/README.md` in this plugin; each has a TypeScript form:
  - **A manager or a simple class** is one class in a file named for it, at the top of its area: `ingress/IngressManager.ts`, `kind/KindManifestStore.ts`. The file exports that class and nothing else. A simple class holds values through its `constructor` and uses them across its methods.
  - **A provider** is `providers/<Area>Provider<Vendor>.ts`, and it implements the seam's interface: `ingress/providers/IngressProviderNginx.ts`. Build it with `new` where the knowledge to pick it is: in a manager or in the service itself.
  - **A util** sits in `utils/<subject>.ts`, a kebab-case module file with several exports: `ingress/utils/registration.ts`. A function in it may read a file, run a command or read the environment. A helper that only that file uses stays a private function of that file. A util never calls a service or a manager, and never builds a provider. So a util file never imports a class file. Of the files in its own `src/`, it imports only other util files, an `interface.ts`, a `constants.ts` and the contract. A util may read the shared `app` object of `@saasplane/support-ts`, or the app's typed reference to it: `app.config`, and a provider the app set up at boot, such as `app.providers.logger`. It never reaches a service or a manager through that object.
  - **Never write a class with no `constructor`, no `extends` and no `implements`, that holds only functions.** It is a group of static functions, so it is a util module: one `utils/<subject>.ts` file that holds its functions, the private ones too.
  - **The area's types** sit in its `interface.ts`, and a seam's interface sits there with them.
  - **The area's constants** sit in its `constants.ts`.

  How each of these is named is `02-naming.md`, under *Support classes and seams*.
- **`contract/services/` files each export one `I<MOD><Entity>Service` interface** and carry no logic.
- **`entry/` transports are classes** — controllers, listeners — thin and delegating, never free functions and never where business logic lives.

### Interiors that differ

- **A contract is a package of its own, of the one kind `CONTRACT`** (`RULE.SUPPORT.APPS.304` · MUST · skill:spn-apps/implement) (`DEC.SUPPORT.APPS.285`): a universal runtime, a library, published, with `src/contract/` and nothing else beside a generated barrel. It has no family in its kind name, and the family still leads the package name: `support-contract{-usecase}-ts` for Support's own and for a contract several others share (Platform's `support-contract-domain-ts`), `module-contract-<code>-ts` for a module's. `SUPPORT_UNIVERSAL` keeps `support{-usecase}-ts` and holds no contract. Its `spn.apps.kind.json` is `{ "kind": "CONTRACT", "name": "module-contract-iam-ts", "config": { "mtype": "CONTRACT", "code": "IAM" } }`, and the package holds `openapi/openapi.json` (generated and committed, exported as the door `./openapi.json`), `cli/commands.json` (generated and committed where a method carries `@cli`, exported as `./commands.json`) and `src/{index.ts, contract/{constants.ts, states/, services/, methods/, validators/}}`.
  - **It holds** enums; states, commands, events and results; service interfaces with `@route` and `@cli` tags; generated validators and method data; and constants that are plain data (`<MOD>_MODULE_CODE`, `<MOD>_ENV_KEY_SET`, queue topics, method lists, label maps). `states/` and `services/` are written by hand, and `methods/`, `validators/` and the two documents are produced by `gen-validators`.
  - **`config.code` names the module, or is `null`.** A contract with a code owns that code's prefix (permissions, env keys, API path) and its `@route` methods produce `openapi/openapi.json`. A contract with `code: null` (a shared contract) carries no `@route`, and `apps validate` refuses one that does, naming the method, and refuses an `openapi.json` beside it; it may carry `@cli` tags.
  - **It is pure and holds no function** (`RULE.SUPPORT.APPS.305` · MUST · skill:spn-apps/implement): no `utils/`, and it imports only `CONTRACT` packages, with no cycle in the graph between them. `support-contract-ts` holds no function either (`readSPOrgFunctionName` lives in `support-ts`), and a queue name only the server uses lives in the server half. Three conditions hold where a contract imports another: a breaking change to a state is breaking for every contract naming it, an import is pinned by range and never by an unbounded tag, and a shared contract holds only states no module owns.
  - **`openapi/openapi.json` and `cli/commands.json` are generated, committed and shipped.** `apps validate` refuses either stale, and missing where the contract has a code and a routed method, or where a method carries `@cli` (`RULE.SUPPORT.APPS.310` · MUST · skill:spn-apps/implement). `commands.json` holds each command's words, positionals, options, secret fields with the variable each reads, and the result schema `--json` prints.
  - **The server half and the web half import it**, and `module-server-<code>-ts` holds no `src/contract/`; the remote face (`remote/`, the remote manager, the `/remote` door) stays in the server package and imports only the contract package and the framework. A web module takes its types from the generated API client and never from the contract package.
- **To move a module to a contract package**, in order: scaffold it (`spnutils apps scaffold kind contract -c <CODE>`); move `constants.ts`, `states/` and `services/`, delete the old `methods/` and `validators/`, and give a function to its user (a module's own into the server half, a Support function into `support-ts`); write the `@route` tags (and `@cli` where a method also has a command); run `gen-validators` and `gen-barrel` on the new package; switch each controller to `@SPAPIRoute(I<Mod><X>ServiceMethods.<method>)` and run `spnutils apps validate`; add `src/modules.ts` to each service that mounts the module; point the imports, type-check, run `spnutils apps openapi emit` for each service and regenerate its client.
- **A `MODULE_WEB` carries `entry/ui/{components, hooks, pages, utils}`**, plus `entry/ui/containers/` for the framed parts its pages are assembled from and `entry/ui/widgets/` where it ships embeddable units. `contract/` and `app/` are siblings only where the module owns client-side logic.
- **A `SUPPORT_WEB` puts `ui/` at the source root**, because there the UI is the published surface rather than a module's adapter to it.
- **A support package with no contract surface groups by feature folder** — `app/`, `http/`, `log/`, `utils/`. Those groups are the library's own to name.
- **A `CLIENT_API` holds `src/generated/`, never hand-edited, plus a hand-maintained root barrel** over it.
- **`src/assets/` sits beside `entry/`, never inside it.** Files reached by URL at runtime belong in the project's `public/`. **A web app keeps every stylesheet in `src/assets/styles/`**: its entry `index.css` stands beside its partials, `index.tsx` imports `./assets/styles/index.css`, and the scaffold writes it there (`RULE.SUPPORT.APPS.210` · MUST · skill:spn-apps/implement). **Tailwind's utilities are the toolkit's and are written `ds:` in every app**, each app importing Tailwind with `prefix(ds)`; an app names only its own classes and variables, with its own code (`RULE.SUPPORT.APPS.209` · MUST · skill:spn-apps/implement).

### An app's own styles

**Pick the smallest form that fits** (`RULE.SUPPORT.APPS.211` · MUST · skill:spn-apps/implement):

| The case | The form |
| --- | --- |
| A one-off | a `ds:` utility in the element's `className` |
| A pattern repeated across pages | a component of the app's own that composes design-system units; pages use it, never copies of its classes. This is the default answer to repetition |
| A style many different components share, not itself a component | a plain class named with the app's code, in `@layer components` of the app's `index.css`, used as `className="<code>-<name>"` (`RULE.SUPPORT.APPS.212` · MUST · skill:spn-apps/implement); never a Tailwind `@utility`, which would take `ds:`; partials sit beside it |
| Class strings shared inside one file | a constant, such as `STAT_CARD_CLASS` |

**Values come from tokens.** Colour, spacing, radius and motion use the design system's variables (`var(--surface-fg)`, `--layout-space`, `--radius`, the motion tokens), never a raw hex, px or ms, so dark mode and the theme keep working. **Never style the design system's insides.** No selector on `[data-slot=…]`, a design-system class or a unit's markup; change a unit through its own `className` or a layout look's `className`. What a unit cannot do is a gap to raise, not a selector to write.

### Inside an application

```
apps/<app>-ts/src/
├── index.ts(x)          → bootstrap, never a barrel
├── interface.ts         → app config and module typing
├── <CODE>AppManager.ts  → builds providers and modules
├── <code>App.ts         → the typed app reference
└── modules/             → one folder per domain; everything else lives here
```

**Bootstrap files sit at the top of `src/`, and everything else is a module.** A service app's modules mirror the package triad, as `src/modules/<module>/{interface.ts, <module>Module.ts, <Module>RuntimeModuleManager.ts, app/, entry/, migrations/}`, with no `contract/` of its own: the module's contract is a `module-contract-<code>-ts` package the app imports. An app-local module is mounted in its own app and published by no package, so it has no second door. A web app's shell is `modules/boot/`, holding the router, the app root, session and auth hooks, client construction and the shell's own screens — never at the source root.

**Every application declares its own `interface.ts`**, and the app-structure names follow the app-code grammar: `<CODE>App`, `<CODE>AppConfig`, `<CODE>AppManager`, and the typed singleton `<code>App`. A code that is a mnemonic of two to four letters stays in capitals (`DMOAppManager`, `dmoApp`), and a longer code is written as a word (`HiringAppManager`, `hiringApp`). Codes are unique, so these names never collide the way descriptive ones do. Consuming a shared type directly in the entry point leaves the app with no extension point.

## The one barrel

**Only the package root gets an `index.ts` barrel**, and `spnutils apps gen-barrel` writes it. Never add a barrel-only `index.ts` inside a subfolder.

| Cost of an interim barrel | What happens |
| --- | --- |
| import cycles | a sibling reaching a neighbour through the folder barrel imports a module that imports them all |
| an ambiguous public surface | published to no one, importable by everyone — so "is this part of the API" has no single answer |
| a drifting generated barrel | `gen-barrel` sweeps the subfolder file in as any other, so the same symbols are re-exported twice by two paths |

**A subfolder `index.ts` is fine only when it holds functional code** rather than re-exports.

**Never run `gen-barrel` against an app or the CLI.** Against the CLI it would overwrite the `bin` entry; against an app it is a silent no-op that reports success and changes nothing.

## Private paths

**A leading `_` marks a folder or file private to its parent**, and the generated barrel skips it. Privacy is inherited, so everything below a marked folder is out at any depth, and a symbol another package needs must not live under one.

**The exclusion reads an underscore anywhere in the path.** With kebab-case folders and files the marker is the only underscore there is.

## Side effects

**No package declares a `sideEffects` field**, so bundlers assume every module may have one. A blanket `"sideEffects": false` would let a bundler drop the design system's CSS imports. Scope it instead: `{ "sideEffects": ["*.css"] }`.

## What a Where row may name

**A capability chapter's `## Where` table declares the code that realizes its construct**, and `spn-devex coverage measure` checks every path in it against `src/`. A row names a seat: a file, or a folder that is one seat of the kind, and a seat folder covers its tree.

| Kind | A Where path is read from | Its seats |
| --- | --- | --- |
| `TOOLCHAIN` | the package folder | each tool folder directly under `src/` |
| `CONTRACT` · `SUPPORT_UNIVERSAL` · `SUPPORT_SERVER` | the package folder | each file under `src/contract/states/`, or a group folder beneath it · with the `contract` / `app` / `entry` triad, each feature folder under `src/app/` and each transport folder under `src/entry/` · every other folder directly under `src/` |
| `SUPPORT_WEB` | the package folder | each group folder under `src/ui/components/` · the folders `src/ui/boot/`, `core/`, `hooks/`, `managers/`, `utils/` and `widgets/` · `src/assets/` · every other folder directly under `src/` |
| `MODULE_SERVER` | the package folder, so a path begins `src/` | each file under `src/app/services/`, `src/app/repositories/`, `src/app/entities/`, `src/app/utils/`, `src/entry/api/controllers/`, `src/entry/queue/listeners/` and `src/contract/states/` · each feature folder under `src/app/support/` · the wiring files at the top of `src/` · the folder `src/migrations/` |
| `MODULE_WEB` | its `entry/ui/` folder, so a path begins `pages/`, `hooks/` or `components/` | each feature folder under `pages/`, `hooks/` and `components/` · each folder under `utils/`, and each file directly in it · the folder `routes/` · each widget under `widgets/` |
| `CLIENT_API` | the package folder | `src/index.ts`, the hand-kept barrel, and nothing under `src/generated/` |
| `APP_SERVER` · `APP_WEB` | the app folder, so a path begins `src/` | the bootstrap files at the top of `src/` · each module under `src/modules/`, read by its own kind's seats. Naming the module folder whole declares its whole tree |
| `APP_UTILITY` | the app folder | each file under `src/app/services/` and `src/contract/states/` · each feature folder under `src/app/support/` · each transport folder under `src/entry/` · the bootstrap files at the top of `src/` |

**A file row always declares that file. A row naming `src/` or a layer folder, such as `src/app/services/` or `src/ui/components/`, declares nothing**, and the Progress report names it. **Generated code is never a seat**: a `generated/` or `validators/` folder, and a package's generated root barrel. A private folder directly under `src/`, such as a vendored `_shadcn/`, is a seat of its own.

## Where new code goes

| You are adding | It goes to |
| --- | --- |
| a framework-agnostic utility | the universal support package's `utils/` |
| a server-only utility | the server support package's `utils/` |
| a browser-only utility | the web support package's `utils/` |
| a React component, widget or hook | the design-system package's `ui/`, plus a story |
| a domain service in a backend app | that app's `modules/<module>/app/services/`, with its interface in `contract/services/` |
| a framework-level backend addition | the server service support package |
| a new package or app | scaffold it, and declare its kind |

## TS repository passes

**Support, the platform and a partner's TS platform or service run the same passes, each holding only the kinds that repository has, and no pass runs a test tier** (rule RULE.DEVEX.WORKSPACE.514 · MUST · skill:spn-apps/implement).

| Pass | What it holds | Its proof |
| --- | --- | --- |
| 0 Baseline | the repository's owed tiers on the base through the one proving command, once, recording what already fails | its own run |
| 1 Book | the repository's own docs entries | the docs checks the hooks demand |
| 2 Pins | every pin an upstream release moves; it sits right before the first pass that reads the upstream change | `pnpm install --frozen-lockfile` |
| 3 Universal | `TOOLCHAIN`, `SUPPORT_UNIVERSAL` and `CONTRACT` | type-check |
| 4 Server source | `SUPPORT_SERVER`, `MODULE_SERVER`, `APP_SERVER` and `APP_UTILITY`: contract, entities, migrations, services, routes, then validators and barrels | type-check of every server project touched |
| 5 Client | `CLIENT_API`: codegen from the worktree's own service, then the clients' barrels | client type-check; the document came from the worktree |
| 6 Web source | `SUPPORT_WEB`, `MODULE_WEB` and `APP_WEB`, on the regenerated client, then web barrels | type-check of every web project touched |
| 7 Server tests | unit, integration, and the clients' contract specs | type-check |
| 8 Web tests | unit, component, and a journey for each new page, tab, section and sheet | type-check, then each new case's red first |
| 9 Commit | one commit per repository | none |
| 10 Full run | a clean reset, then every owed tier once through the one proving command, which runs only the files with no verdict for their key; a red case is fixed and rerun on only what its fix reaches | the run |
| 11 Release | files generated from the run, then the repository's release | the release's own gate |

The plan reads the same passes from the declaration below, by its header names (U23): each row's `Holds` names the kinds or the
work it takes, `After` the pass it follows.

| Pass | World | Holds | Proof | After | Runs with | Waits on |
| --- | --- | --- | --- | --- | --- | --- |
| baseline | APPS | — | its own run | — | — | — |
| book | APPS | book | the docs checks the hooks demand | baseline | — | — |
| pins | APPS | pins | `pnpm install --frozen-lockfile` | book | — | the upstream release it reads |
| universal | APPS | TOOLCHAIN · SUPPORT_UNIVERSAL · CONTRACT | type-check | pins | — | — |
| server | APPS | SUPPORT_SERVER · MODULE_SERVER · APP_SERVER · APP_UTILITY | type-check of every server project touched | universal | — | — |
| client | APPS | CLIENT_API | client type-check; the document came from the worktree | server | the worktree's own service | — |
| web | APPS | SUPPORT_WEB · MODULE_WEB · APP_WEB | type-check of every web project touched | client | — | — |
| server-tests | APPS | server tests | type-check | web | — | — |
| web-tests | APPS | web tests | type-check, then each new case's red first | server-tests | — | — |
| commit | APPS | — | none | web-tests | — | — |
| full | APPS | — | the run | commit | a clean reset | — |
| release | APPS | generated | the release's own gate | full | — | — |

A step runs in the pass whose layer it builds: a validator or a barrel right after its source, and codegen as the client pass (the code generation chapter). A pass splits into parts by files that do not overlap, so its parts still run side by side. Design is not one of these passes: it runs beside them, from the book.

The apps plugin declares these passes for this stack; a repository holds only the kinds it has, and a pass with no entries does not run.

## Proof

**Run `spnutils apps validate`.** It reports where a project disagrees with its own kind, as one of these findings.

| Finding | What it means |
| --- | --- |
| `UNDECLARED` | no `spn.apps.kind.json`, or a kind the registry does not hold — every other check is skipped, so fix this first |
| `NAMING` | folder, nx project name and package name do not agree, or the project sits in the wrong folder for its kind |
| `TOOLCHAIN` | the tsconfig is missing or extends the wrong base for the kind's runtime |
| `SCOPE` | a command is wired into a project whose kind it does not apply to |
| `LAYER` | an import reaches past another module's `contract/` into its `app/`; entity classes are exempt |
| `FILE_NAMING` | a name claims something its contents do not support — the check reads the file rather than matching the name |

**Two exemptions run throughout.** A generated tree is never judged, because its names come from a generator. What a third party owns is never judged either.

**`validate` is a report rather than a gate.** It exits non-zero so a pipeline can treat it as one, and it changes nothing on disk.
