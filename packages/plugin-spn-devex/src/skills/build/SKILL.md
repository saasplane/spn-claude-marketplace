---
name: build
description: The contract-first build loop and the repository standard it is built inside - the declaration a node makes, the order work is done in, what each layer may and may not do, what must be regenerated before anything is committed, and how a repository is wired for the agent. Use when creating a repo or project, adding a package or app, implementing a capability, changing an existing one, or judging whether code sits in the right layer. Stack-agnostic; the domain plugin supplies the scaffold and validate commands, the per-layer step files and the commands.
---
<!-- spn:plugin
{
  "type": "SKILL",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/02-constructs/01-devex/03-agent/02-skills.md",
        "seen": "21f019f6"
      },
      {
        "path": "spn-foundation/docs/02-constructs/01-devex/01-lifecycle/03-build.md",
        "seen": "a86aba57"
      }
    ]
  }
}
-->

# build — contract first, every time

**Read [`refs/devex/workspace/workstream.md`](../../refs/devex/workspace/workstream.md) before acting.** It holds the loop this skill runs inside: how a prompt is read, where a new ask goes, what a prompt does while work runs, and how a reply closes.

**When the work writes or refreshes a docs site's pages, read [`refs/devex/workspace/artifacts.md`](../../refs/devex/workspace/artifacts.md).** It holds the site types and the page types each takes, `data site add`, `data site page add`, `data site refresh` for a Docs or Surface site and `data validate`, and how a page that restates a doc is kept current. A page of any kind starts from its template: the Pick table of [`refs/devex/workspace/docs/writing-a-page.md`](../../refs/devex/workspace/docs/writing-a-page.md) names it.

**When an app or a site reads a live dataset, it names that dataset in its own `envs/<env>.env`**, with where it lives, and `infra config` composes its provider: `FILES` over a static pair, or `SERVICE` through the dataset service's generated client. Only the CLI derives the service from the estate, through `@saasplane/client-datasets-api-ts`, which spnutils carries as a lockstep dependency, so nothing is fetched at run time. A record is written by `spnutils data record …`, never by hand. While the dataset service is in development its private API and console have no sign-in, and the private network is the gate. [`refs/devex/utils/spnutils.md`](../../refs/devex/utils/spnutils.md) § `data` holds the commands.

**Write the contract before the code implementing it.** Not as ceremony: the contract is what generates the validators, the specification, the client, and the tool definitions, so writing it first is what makes those derivations possible at all. Code written before its contract has to be retrofitted into one, and the retrofit is where shapes go wrong.

**Every node declares exactly one kind, in `spn.apps.kind.json` at its root, and everything derivable from that kind is never declared again.** Runtime, toolchain profile, structure, packaging, and whether the project publishes at all — all follow. A node without a kind is unfinished; a node that restates what its kind already implies has introduced a second source of truth. A folder with `spn.apps.kind.json` **is** a node — which is how a module living inside an app is validated and scaffolded exactly like the packaged form. **A node carries `README.md` and no docs tree**: the seats live once, in the repository's own tree, and the node's README links into the ones it realizes.

## The kind decides, and it decides once

| Derived from the kind | Never re-declared per project |
| --- | --- |
| **Runtime** — server, web, or universal | where the artifact runs |
| **Structure profile** — the folders the kind requires | the layout |
| **Toolchain profile** — build, lint, test configuration | the tool wiring |
| **Publishing** — whether it ships to a registry at all | the release behavior |

Apps are deployed, not installed, so they publish nothing. A generated API client publishes nothing about itself either — its types are its index. Both absences are deliberate: an empty artifact would claim a surface that does not exist.

Kinds exist only for runtimes a stack actually covers. A stack that covers only the server side has no web kinds, and a requirement outside its coverage is answered *out of coverage*, never silently skipped.

## Never hand-build layout

1. **Scaffold** — the stack's scaffold command writes the structure the kind requires and sets the manifest key. Copying an existing project by hand reproduces its accidents along with its shape.
2. **Validate** — the stack's validate command walks every project and reports where one disagrees with what its own declared kind requires. It exits non-zero on findings and changes nothing on disk.
3. **Apply the remedy the finding names.** Each message names the rule *and* its remedy; inventing a different fix is how a workspace ends up with two conventions.

Run validate after any structural change, not only after scaffolding — it is the only mechanical check that a project still is what it says it is.

## The loop

**The loop runs in four stages — documents, source, tests, run — and each part of a change runs all four before the next part starts.** Source is the contract, the regeneration, the implementation and the entry, in that order.

1. **Documents** — update the seat the change touches so it says what will be true, before any code. Documents lead code (`RULE.DEVEX.WORKSPACE.081` · MUST · skill:spn-devex/develop), so the code is written against a page rather than a page written to match the code.
2. **Contract** — the states, then the service interface. One method: one command in, one state out. Write the **intent** as you create each published declaration; it is harvested into what agents read, and an intent added later is an intent nobody wrote.
3. **Regenerate** — the validators derive from the contract states. They are never hand-written and never hand-edited.
4. **Implementation** — the service behind the contract, plus its storage access. Policy, authorization, and transactional integrity live at this boundary and nowhere else.
5. **Entry** — the transport adapter. Parse input into the command, invoke the service, render the state.
6. **Tests** — at the tier that proves the behavior, never the tier that is easiest to write.
7. **Run** — the cases of what the part touched run until they pass, under one working run name. Then one freshly named run goes over every touched case, and the rows are stamped from it (`RULE.DEVEX.WORKSPACE.207` · MUST · check:doc-check). The part's acceptance is its named behaviour ids, read as `SUCCESS` from that run's file. No whole tier runs here (`RULE.DEVEX.WORKSPACE.712` · MUST · skill:spn-devex/execute): the `test` skill, § When a whole tier runs, says a whole tier is a state, every owed file with a verdict for its key, and `spnutils repo prove` runs only the files that lack one. A fresh regeneration finds no diff. A finding goes back to the step that owns it. A case written to fail first is one narrow run on the unchanged code, and no source or test file changes while a test run for that repository is in flight.

Steps 2–4 are ordered by dependency and cannot be reordered: the validators derive from the states, and the service is written against the interface the contract declares. **A part runs all its documents, then all its source, then all its tests, then the run — never one function at a time.** Going function by function leaves you, at every moment, with code nobody has described and tests for half a shape.

**This phase never provisions and never releases.** Bringing the local stack up is `bootstrap`, and publishing is `deliver`. What this phase owes them is code whose generated artifacts are fresh and whose behavior is instrumented.

## What each layer may do

| Layer | Owns | Must never |
| --- | --- | --- |
| **contract** | the public surface — commands, states, events, enums, the service interface | contain logic, or reference the implementation |
| **app** | the behavior — services, storage access, internal helpers | be reached by another module, directly or through its storage |
| **entry** | adapting one transport | hold business logic of any kind |

**An entry that cannot be rewritten for a different transport without touching a service is a defect.** That is the test — not whether the code looks thin.

**Cross-module calls go through the other module's contract services, never its implementation and never its storage.** Code that reaches around a contract is a defect regardless of how well it works today, because it is the coupling that makes a module impossible to change later.

## Where code goes

The layer model is the same in every stack and every kind:

- **contract** — the module's public surface. The only thing another module may see.
- **app** — the implementation behind it. Invisible across modules, reachable only through the contract.
- **entry** — transport adapters over the contract. One folder per transport, each parsing input into a command, invoking the same service, rendering the returned state.

A package organized by feature rather than by layer — a support library — has no contract layer to implement behind, because its exports *are* its contract. That is a property of what it is for, not an exemption from the model.

**Keep tests in their own tree, never beside the code they test.** A test co-located with an implementation ships with it, or gets excluded by a rule that then has to be maintained.

## Generated artifacts

**Everything derived is regenerated, never edited.** Validators, export indexes, label manifests, symbol indexes, API clients — the source plus a re-run is the only edit path.

**Regenerate before committing**, and before restarting anything that loads the code. A repo whose generated artifacts disagree with their source fails at runtime rather than at review, which is the most expensive place to find it.

**Each file of a commit is verified before the commit, whatever wrote it** (`RULE.DEVEX.AGENT.261` · MUST · check:commit-verify). Name the files after `--`, fix what is marked `REFUSED`, and never read *not checked by machine* as a pass: that file waits for the change reviewer. `spn-devex check --files <path>…` asks earlier, before the commit.

Edit the generator or its source when a generated file needs to be different. An edited generated file is overwritten by the next regeneration.

## Wiring a repo for agents

`agent-sync` registers the plugin marketplace, enables the plugins, writes a managed block in the repo's instruction file, and generates the local inventory. It also writes the delivery path the world implies: `.github/workflows/checks.yml`, `.github/CODEOWNERS` and `SECURITY.md`. `agent-sync` refreshes that wiring afterwards. Neither parses code — both are pure reference refreshes from the manifests and workspace state. Read `refs/devex/function/scm.md` § The delivery path for the checks each world runs.

**A stack-agnostic command reads SPN manifests and nothing else.** `spn.devex.repo.json` gives the world and the stack claim, `spn.apps.kind.json` names an apps node, and `spn.infra.package.json` with `src/spn.infra.estate.json` names an estate node. Everything a stack invents sits **behind the claim** — a package manifest, a lockfile, an installed-dependency tree. A command that reaches for one unasked refuses the first repo that does not carry it. The node inventory is a **per-world** question rather than a per-stack one: an estate repo declares its packages too, and it must open with them listed.

**The plugin set is derived from the manifest, never typed.** `FOUNDATION` takes the core plugin, `INFRA` takes core plus the estate plugin, and an `APPS` repo takes core plus the plugin matching its stack claim. A repo with no claim at all falls back to the core plugin alone.

**Do not hand-edit inside the managed markers**, and do not restate a plugin's rules in a repo's instruction file. A repo's own file carries only what is true of that repo alone.

**The agent reads a pull request's failed checks and proposes the fix, and the pipeline stays agent-free.** A pipeline run is the repository's own workflow, started by a push and judged by its checks. The agent comes after it: it reads which checks failed and why, and proposes the change that answers each. It never runs inside the pipeline, and a green pipeline never depends on an agent.

## Repo tasks — invoke, never reconstruct

A repository's own operations live in `tasks/` — one file per task, reached through a declared `task:<name>` entry point. Each file opens with what it does, what it gates on, and what it mutates.

- **Read the header and run the task.** Reassembling its steps by hand bypasses every gate inside it — the build, the test, the confirmation before anything is published or provisioned.
- **The repo's own instructions name its tasks.** A task that is not listed there is invisible; if one exists and is unlisted, say so rather than inventing an invocation.
- **Never create a task on your own.** If the work looks like it wants one, say so — what it would do, what it would gate on, what it would mutate — and let the developer decide. A task is a repository's own machinery, and adding one is their call; once approved it belongs to every agent that follows.
- **What generalizes is not a task.** Codegen is `spnutils apps`, local infrastructure is `infra`, repo standardization is `repo`; `tasks/` holds only what this repository alone needs.

## The lines that hold

- **A gate carries a permission and an enablement, so classify before you declare one.** A permission says which person may act. An enablement says what the caller's organization is offered at all, by its category. Read the `spn-apps` plugin's `refs/platform/core/tenancy/permission-vs-enablement.md` before you write the gate. It settles the code's grammar, whether the term sits on the gate or in the service body, and why you never gate a read.
- **Contracts are additive.** A published field is never removed, retyped, or repurposed; new optional fields may be added at any time. A breaking change is a planned, versioned event with a migration path.
- **Errors are contracts too.** Namespaced codes, each mapped once to a response class, retryability classified rather than guessed. A failure never discloses the existence of something the caller could not otherwise see.
- **Reuse the shared primitives** — get, bulk get, key lookup, active toggle — before minting a bespoke command for a single identifier.
- **Read the interface before using it.** Exact values, exact parameter order, optional versus required, nullable versus absent. Never invent an API; if unsure a symbol exists, look it up in the symbol index or the source.
- **Match the code beside you.** New code is written by pattern-matching its neighbors — same layering, same ordering, same naming, same comment density. A one-off that reads better in isolation reads worse in the codebase.
- **Name things so they need no explanation.** A name that requires a comment saying *what* it is, is the wrong name. Rename before annotating; the only comments worth keeping state a constraint the code cannot show.
- **A doc comment on a published declaration is an interface.** It is harvested into the symbol index, the interface document, the API client and the tool definitions an agent calls — one comment, several surfaces, none written by hand. The full rules are in the `spn-apps` plugin's `refs/support/apps/comments.md`. Four of them matter every day. Write **one sentence** as the opening line. Write it **once on the contract**, so implementations and transport adapters inherit rather than restate. **Never name what the package does not depend on** — no table names, no codes from other packages. And write **constraints as tags** in the same comment, never re-described in prose.
- **One kind per project, declared in the manifest, never inferred from the folder it sits in.**
- **A directory name is not a declaration.** Naming a folder after a kind does not make a project that kind, and validate will say so.
- **Structure is a rule, not a preference.** Where a project deviates, either the project is fixed or the kind's profile changes deliberately — never a local exception that the next reader has to learn.
- **A new kind is a recorded decision**, not an addition someone makes while scaffolding.

## Lenses

Wear per layer: `refs/devex/agent/lenses/server-dev.md` on contract, service, and entry; `refs/devex/agent/lenses/web-dev.md` on ui; `refs/devex/agent/lenses/trust.md` on any mutation; `refs/devex/agent/lenses/partner.md` while writing contract states. Convene no lens over the code as a routine; the hooks refuse at write time. A fresh `spn-panel` reading is held only at a judgment gate: `partner` when the published surface changed, and the lenses `LEAD` picks at the design gate and at a release.

Wear `refs/devex/agent/lenses/lead.md` when shaping repo standards and process — the paved road, the branch model, and the ladder are its checks.

## Finish

A change is not done when it compiles. It is done when three things hold. The doc seat the change touched says what is now true, the derived artifacts are fresh, and the behavior is proven at a tier that means something. Hand to the test and verify skills for the proving.

## The rules this step holds

<!-- Generated by the plugins build from `spn-devex/src/refs/rules.json`. Change the book, never these lines. -->

- **A repository's plugin set derives from the world in its own `spn.devex.repo.json` alone, and the declared stack selects no plugin** (`RULE.DEVEX.AGENT.039` · MUST · skill:spn-devex/build)
- **A plugin stamp's citation (`restates`, on a `spn:plugin` head) names a file, a section of a file, or a whole folder** (`RULE.DEVEX.AGENT.072` · MUST · skill:spn-devex/build)
- **A stamp lives in a marketplace plugin, and cites another repository — never its own** (`RULE.DEVEX.AGENT.073` · MUST · skill:spn-devex/build)
- **A command of the plugin reads what a window cost from telemetry alone, and the agent never reads a transcript to answer that question** (`RULE.DEVEX.AGENT.082` · MUST · skill:spn-devex/build)
- **A match needs the description in front of the session, so a skill's file opens with it** (`RULE.DEVEX.AGENT.108` · MUST · skill:spn-devex/build)
- **A lookup reads every member at the workspace root, and names the repository each answer came from** (`RULE.DEVEX.AGENT.112` · MUST · skill:spn-devex/build)
- **The world decides the set, and nothing else does** (`RULE.DEVEX.AGENT.134` · MUST · skill:spn-devex/build)
- **A ref restates a rule with the same parenthesis, the id in a code span** (`RULE.DEVEX.AGENT.156` · MUST · skill:spn-devex/build)
- **Each step of the loop closes with an enough check, and an ask reaches only the steps it needs** (`RULE.DEVEX.AGENT.201` · MUST · skill:spn-devex/build)
- **A change is ready when its changed files have been read whole once more, its pages have been walked on a static build, and the proof run has passed** (`RULE.DEVEX.AGENT.207` · MUST · skill:spn-devex/build)
- **Every file the agent touches is brought fully up to date for the change's purpose, never fixed in one line while the rest of the file goes stale** (`RULE.DEVEX.AGENT.208` · MUST · skill:spn-devex/build)
- **Each kind of file is stated in one table of the same parts, and the plugin generates its index from these tables** (`RULE.DEVEX.AGENT.210` · MUST · skill:spn-devex/build)
- **No check may slow the agent past its budget, and a check that fails, times out or reads a bad index passes** (`RULE.DEVEX.AGENT.212` · MUST · skill:spn-devex/build)
- **Every check writes one line to the loop stream, and the headline number is the escape rate for each step** (`RULE.DEVEX.AGENT.214` · MUST · skill:spn-devex/build)
- **The file-kind index is the workspace map, and the agent reads it before it writes, not only at the write** (`RULE.DEVEX.AGENT.215` · MUST · skill:spn-devex/build)
- **There are three levels, and a read is the first** (`RULE.DEVEX.AGENT.216` · MUST · skill:spn-devex/build)
- **Each of the twelve things the agent manages has three parts, like a file kind: a card of what it must hold and who may make it, a gate before the act, and a proof after** (`RULE.DEVEX.AGENT.217` · MUST · skill:spn-devex/build)
- **The levels are derived from the workspace and never typed into the plugin** (`RULE.DEVEX.AGENT.219` · MUST · skill:spn-devex/build)
- **Every ask is read for how far it reaches before the work starts, and where it is unclear the narrower reading is taken** (`RULE.DEVEX.AGENT.223` · MUST · skill:spn-devex/build)
- **A tool-call hook adds at most 100 ms to a Bash call** (`RULE.DEVEX.AGENT.244` · MUST · skill:spn-devex/build)
- **A file is judged by the row of the nearest known folder, and every folder a team makes inside it inherits that row** (`RULE.DEVEX.AGENT.250` · MUST · skill:spn-devex/build)
- **A new file in a folder no row names is told once, and never refused** (`RULE.DEVEX.AGENT.251` · MUST · skill:spn-devex/build)
- **Each row names its reader, where its facts are kept, what goes with it, its check groups and its owner** (`RULE.DEVEX.AGENT.252` · MUST · skill:spn-devex/build)
- **A partner adds rows of their own in `spn.devex.kinds.json` at the workspace root, read after ours and never written by an update** (`RULE.DEVEX.AGENT.253` · MUST · skill:spn-devex/build)
- **A book file that a check reads as data lands in the same commit as the code that reads it** (`RULE.DEVEX.FUNCTION.081` · MUST · skill:spn-devex/build)
- **A name or a field that is renamed or removed is removed in the same change, with no `@deprecated` alias and no alias kept for a major version** (`RULE.DEVEX.FUNCTION.129` · MUST · skill:spn-devex/build)
- **A feature with a page is built in this order: docs, contract, the pages on sample data, the service behind the same client, then the join of the two and the tests** (`RULE.DEVEX.FUNCTION.148` · MUST · skill:spn-devex/build)
- **What a person may change is decided by their access on GitHub, and the book adds no permission layer of its own** (`RULE.DEVEX.TEAM.010` · MUST · skill:spn-devex/build)
- **Who may change a repository is read from GitHub access, and no file in the book or the plugins grants or denies a change** (`RULE.DEVEX.TEAM.019` · MUST · skill:spn-devex/build)
- **it is addressed by coordinate** (`RULE.DEVEX.UTILS.027` · MUST · skill:spn-devex/build)
- **A stack-agnostic command reads SPN manifests and nothing else** (`RULE.DEVEX.UTILS.041` · MUST · skill:spn-devex/build)
- **Nothing long-lived is stored anywhere** (`RULE.DEVEX.UTILS.042` · MUST · skill:spn-devex/build)
- **Every `APP_UTILITY` answers `help` and `help --json`** (`RULE.DEVEX.UTILS.050` · MUST · skill:spn-devex/build)
- **The platform layer is named by its spc, always and first** (`RULE.DEVEX.UTILS.072` · MUST · skill:spn-devex/build)
- **Locally, `organization up` installs the root door only when it is missing or out of date, and asks for the password once** (`RULE.DEVEX.UTILS.073` · MUST · skill:spn-devex/build)
- **The tool's home folder is the tool's own** (`RULE.DEVEX.UTILS.075` · MUST · skill:spn-devex/build)
- **The core half reads no stack's file** (`RULE.DEVEX.UTILS.077` · MUST · skill:spn-devex/build)
- **The node inventory is a per-world question** (`RULE.DEVEX.UTILS.078` · MUST · skill:spn-devex/build)
- **The stack half sits behind the claim** (`RULE.DEVEX.UTILS.079` · MUST · skill:spn-devex/build)
- **The package scope comes from the declared organization** (`RULE.DEVEX.UTILS.080` · MUST · skill:spn-devex/build)
- **Nothing lands in a person's own agent settings** (`RULE.DEVEX.UTILS.081` · MUST · skill:spn-devex/build)
- **A repo with no claim gets the core plugin and never a stack's** (`RULE.DEVEX.UTILS.083` · MUST · skill:spn-devex/build)
- **The allow tier is derived, never learned** (`RULE.DEVEX.UTILS.084` · MUST · skill:spn-devex/build)
- **Authoring a dataset or a site is the `data` group's, never `repo`'s** (`RULE.DEVEX.UTILS.544` · MUST · skill:spn-devex/build)
- **Every `data` command works on a dataset in any of its three places, and `--in git|storage|service` names the place outright** (`RULE.DEVEX.UTILS.545` · MUST · skill:spn-devex/build)
- **A site is never built, so no command group builds one** (`RULE.DEVEX.UTILS.546` · MUST · skill:spn-devex/build)
- **The machine store sits under `state/`, never `cache/`, one store for each organization** (`RULE.DEVEX.UTILS.547` · MUST · skill:spn-devex/build)
- **A verb has one meaning in every group, and an act has one name** (`RULE.DEVEX.UTILS.570` · MUST · skill:spn-devex/build)
- **A workspace is minted by a command; its members are discovered** (`RULE.DEVEX.WORKSPACE.036` · MUST · skill:spn-devex/build)
- **So the rails sit on the floor, and the tier a command sits in is a property of the command rather than of the repo somebody typed it in** (`RULE.DEVEX.WORKSPACE.040` · MUST · skill:spn-devex/build)
- **A permission rule names only a command form the CLI accepts, and the tier writer proves each one against the command table** (`RULE.DEVEX.WORKSPACE.046` · MUST · skill:spn-devex/build)
- **The reading strip is generated, never authored, and it walks the seats** (`RULE.DEVEX.WORKSPACE.075` · MUST · skill:spn-devex/build)
- **`group` is the source axis; `domain` and `subdomain` are the folders' division** (`RULE.DEVEX.WORKSPACE.084` · MUST · skill:spn-devex/build)
- **A node carries `README.md` and nothing else** (`RULE.DEVEX.WORKSPACE.088` · MUST · skill:spn-devex/build)
- **every file that ships inside a repository, agent instruments included** (`RULE.DEVEX.WORKSPACE.099` · MUST · skill:spn-devex/build)
- **A file that carries a rule it does not own is a restatement, and the command that reads it is `restates`** (`RULE.DEVEX.WORKSPACE.118` · MUST · skill:spn-devex/build)
- **The place is read from the repository itself** (`RULE.DEVEX.WORKSPACE.178` · MUST · skill:spn-devex/build)
- **A telemetry row holds ids, times, counts and the names of things, never what was typed, and a field off its pattern is written as null** (`RULE.DEVEX.WORKSPACE.185` · MUST · skill:spn-devex/build)
- **Every level that has a box is outlined and carries its name, and holds its own header. The navigation's chosen entry is the page's own.** (`RULE.DEVEX.WORKSPACE.268` · MUST · skill:spn-devex/build)
- **The default frame of a container is one dotted extent with an unframed header, and one thin rounded box round its content and its footer** (`RULE.DEVEX.WORKSPACE.269` · MUST · skill:spn-devex/build)
- **A skeleton draws a rail shut to its icons on every device, desktop included, so the content gets the room** (`RULE.DEVEX.WORKSPACE.270` · MUST · skill:spn-devex/build)
- **Tabs that stand at the page level, in the content or in the page head's actions, are drawn as pills, and tabs inside a container, a card or a widget as the line** (`RULE.DEVEX.WORKSPACE.271` · MUST · skill:spn-devex/build)
- **A step found invalid or not needed is dropped, never deferred** (`RULE.DEVEX.WORKSPACE.279` · MUST · skill:spn-devex/build)
- **A feature's head is drawn as a head item, in `DSFeature`'s own names, and it leads the items under it** (`RULE.DEVEX.WORKSPACE.284` · MUST · skill:spn-devex/build)
- **A section of a page is drawn with its fill and its room, in `DSSectionContainer`'s own names** (`RULE.DEVEX.WORKSPACE.285` · MUST · skill:spn-devex/build)
- **A feature's frames are drawn where the design system takes them, in `DSFeature`'s own names** (`RULE.DEVEX.WORKSPACE.286` · MUST · skill:spn-devex/build)
- **A field that a skeleton does not have is a finding** (`RULE.DEVEX.WORKSPACE.287` · MUST · skill:spn-devex/build)
- **A feature's item lines stand each in a frame of their own where it takes `items.surface`, as `DSItemCard` draws them** (`RULE.DEVEX.WORKSPACE.288` · MUST · skill:spn-devex/build)
- **The lines between a feature's items, and between the cells of a grid section, are drawn in `DSGridBorderType`'s own words** (`RULE.DEVEX.WORKSPACE.289` · MUST · skill:spn-devex/build)
- **A skeleton draws a feature's numbered items with their number before the title, as `items.numbered` writes it in the design system** (`RULE.DEVEX.WORKSPACE.290` · MUST · skill:spn-devex/build)
- **A feature's `textAlign` lines up the rows that stand with its head, as the design system aligns a feature's words, its actions and its items** (`RULE.DEVEX.WORKSPACE.291` · MUST · skill:spn-devex/build)
- **A feature's `verticalAlign` stands the two sides of a split against each other, and each side keeps its own height** (`RULE.DEVEX.WORKSPACE.292` · MUST · skill:spn-devex/build)
- **An item line's media is read in `IDSItemMedia`'s own kinds, and a bare icon is drawn bare** (`RULE.DEVEX.WORKSPACE.294` · MUST · skill:spn-devex/build)
- **The arrow at the end of an item line is drawn bare, in `DSIconType`'s own names** (`RULE.DEVEX.WORKSPACE.297` · MUST · skill:spn-devex/build)
- **The chosen item line of a feature's boxed items is marked inside its box, as `DSItemCard` marks a selected tile** (`RULE.DEVEX.WORKSPACE.298` · MUST · skill:spn-devex/build)
- **A grid section's columns are read in each view of their screen class, as `IDSGrid` names them** (`RULE.DEVEX.WORKSPACE.299` · MUST · skill:spn-devex/build)
- **A feature's statistics are drawn as the design system draws a stat, its value large over its label, as `items.type` `STATS` writes them** (`RULE.DEVEX.WORKSPACE.300` · MUST · skill:spn-devex/build)
- **A `DSAccordionGroup` is drawn with its entries and the open one's body, in `IDSAccordionGroupOption`'s own names** (`RULE.DEVEX.WORKSPACE.301` · MUST · skill:spn-devex/build)
- **A row of tabs that names its `type` is drawn in it wherever it stands, as `DSTabs` draws the type a page names** (`RULE.DEVEX.WORKSPACE.302` · MUST · skill:spn-devex/build)
- **Words that run past their column wrap at a word inside it, as `DSItem` and `DSItemFacts` wrap them** (`RULE.DEVEX.WORKSPACE.303` · MUST · skill:spn-devex/build)
- **Code and a row of tabs wider than their column keep their width and scroll inside it, as `DSCodeView` and `DSTabs` let them** (`RULE.DEVEX.WORKSPACE.304` · MUST · skill:spn-devex/build)
- **A feature of `type` `BACKDROP` stands its media behind its words and its actions, as `DSFeature` lays a backdrop** (`RULE.DEVEX.WORKSPACE.305` · MUST · skill:spn-devex/build)
- **The set is the folder `.worktrees/<NNN>-<subject>/` in the workspace root** (`RULE.DEVEX.WORKSPACE.315` · MUST · skill:spn-devex/build)
- **One command per target, and a positional word is the target and its one value** (`RULE.DEVEX.WORKSPACE.321` · MUST · skill:spn-devex/build)
- **The `debug` group of the plugin reads the agent's own machinery, takes a target and `--json`, and no other option except the time bounds and `--lead` of `cost show`; every `show` takes `--json`** (`RULE.DEVEX.WORKSPACE.323` · MUST · skill:spn-devex/build)
- **`.spndevex/state.json` is the one file where the workspace's commands record what the tree cannot show, with one node for each owner and one writer for each node** (`RULE.DEVEX.WORKSPACE.324` · MUST · skill:spn-devex/build)
- **An open card headed with the id its row will take is where that id resolves until the card compresses to the row** (`RULE.DEVEX.WORKSPACE.334` · MUST · skill:spn-devex/build)
- **A hook keeps its notes in `.debug/` only inside a workspace it found, and a `.spndevex/` holding nothing but `.debug/` is no workspace** (`RULE.DEVEX.WORKSPACE.338` · MUST · skill:spn-devex/build)
- **A code is three to eight lower-case letters, and the name is how people read it** (`RULE.DEVEX.WORKSPACE.341` · MUST · skill:spn-devex/build)
- **`.spndevex/` is a git repository, made by `workspace init` and never by hand** (`RULE.DEVEX.WORKSPACE.344` · MUST · skill:spn-devex/build)
- **No remote is configured, and none is offered** (`RULE.DEVEX.WORKSPACE.345` · MUST · skill:spn-devex/build)
- **The set holds no `CLAUDE.md`** (`RULE.DEVEX.WORKSPACE.346` · MUST · skill:spn-devex/build)
- **The set is not a member** (`RULE.DEVEX.WORKSPACE.347` · MUST · skill:spn-devex/build)
- **`spnutils workspace worktree remove <NNN>` removes the set and refuses work that is not on origin** (`RULE.DEVEX.WORKSPACE.349` · MUST · skill:spn-devex/build)
- **The window itself is never tracked here** (`RULE.DEVEX.WORKSPACE.350` · MUST · skill:spn-devex/build)
- **Every workstream carries a number, assigned once in creation order** (`RULE.DEVEX.WORKSPACE.355` · MUST · skill:spn-devex/build)
- **The next workstream number is the highest number in the `<org>-workstreams` dataset on origin plus one, and no counter lives on the machine** (`RULE.DEVEX.WORKSPACE.356` · MUST · skill:spn-devex/build)
- **A command validates each entry as it is written, so a gap is refused where it is made** (`RULE.DEVEX.WORKSPACE.359` · MUST · skill:spn-devex/build)
- **The progress block shows what is built** (`RULE.DEVEX.WORKSPACE.377` · MUST · skill:spn-devex/build)
- **A milestone is committed, not left in the working tree** (`RULE.DEVEX.WORKSPACE.382` · MUST · skill:spn-devex/build)
- **A window is held only for work it did** (`RULE.DEVEX.WORKSPACE.387` · MUST · skill:spn-devex/build)
- **A message about a workstream names it** (`RULE.DEVEX.WORKSPACE.388` · MUST · skill:spn-devex/build)
- **A new workstream numbers its cards from `Q1`, or from the first free number across its arcs** (`RULE.DEVEX.WORKSPACE.445` · MUST · skill:spn-devex/build)
- **Every workspace command takes one address form, and a decision is settled by one command** (`RULE.DEVEX.WORKSPACE.474` · MUST · skill:spn-devex/build)
- **Every write of a `workstream` command commits what it wrote** (`RULE.DEVEX.WORKSPACE.475` · MUST · skill:spn-devex/build)
- **A refusal names every fault it finds, and a run proves a change when its tree is the commit's tree** (`RULE.DEVEX.WORKSPACE.476` · MUST · skill:spn-devex/build)
- **The managing ratio is printed at each landing and at the close** (`RULE.DEVEX.WORKSPACE.477` · MUST · skill:spn-devex/build)
- **The plugins keep a copy of the contract's telemetry values beside the writer, in the contract's structure, and `toolchain-ts` holds it to the contract enum for enum** (`RULE.DEVEX.WORKSPACE.482` · MUST · skill:spn-devex/build)
- **`spndesk/` at the workspace root is that place, with one folder for each app that takes a file, and the first command that writes into it makes it** (`RULE.DEVEX.WORKSPACE.506` · MUST · skill:spn-devex/build)
- **A domain overview may group its topics into reading paths, and the rail nests them** (`RULE.DEVEX.WORKSPACE.582` · MUST · skill:spn-devex/build)
- **A construct declares the contract it names, as code copied from the contract** (`RULE.DEVEX.WORKSPACE.583` · MUST · skill:spn-devex/build)
- **Several organizations on one machine are kept apart by the workspace each command runs in** (`RULE.DEVEX.WORKSPACE.587` · MUST · skill:spn-devex/build)
- **Every page has one reader: a builder of any lens** (`RULE.DEVEX.WORKSPACE.597` · MUST · skill:spn-devex/build)
- **A reader never meets a rule id in running text, in a fact, in a table column or in a list** (`RULE.DEVEX.WORKSPACE.598` · MUST · skill:spn-devex/build)
- **A page speaks to you, never about "the developer"** (`RULE.DEVEX.WORKSPACE.599` · MUST · skill:spn-devex/build)
- **A house word is explained where a page first uses it, and the list of house words is data** (`RULE.DEVEX.WORKSPACE.600` · MUST · skill:spn-devex/build)
- **The seats are the same in every repository, and what a kind of repository puts in them differs** (`RULE.DEVEX.WORKSPACE.601` · MUST · skill:spn-devex/build)
- **An organization keeps one workspace repository, and each of its products is a construct in the workspace's one Products domain, never a domain and never a subdomain** (`RULE.DEVEX.WORKSPACE.602` · MUST · skill:spn-devex/build)
- **A repository's docs site is drawn from its `docs/` by one map, and nobody writes it by hand** (`RULE.DEVEX.WORKSPACE.603` · MUST · skill:spn-devex/build)
- **A domain's Behaviors page groups its promises by topic and then by person, and each person's promises are one table** (`RULE.DEVEX.WORKSPACE.604` · MUST · skill:spn-devex/build)
- **Each repository kind holds the sites below and no others** (`RULE.DEVEX.WORKSPACE.605` · MUST · skill:spn-devex/build)
- **A release is a record, never a docs folder** (`RULE.DEVEX.WORKSPACE.606` · MUST · skill:spn-devex/build)
- **A workstream's page, of every kind, has the same reader as a repository's `docs/`, and it follows the same four rules whole** (`RULE.DEVEX.WORKSPACE.607` · MUST · skill:spn-devex/build)
- **A figure is its `dg` block, and the drawing is an asset a site places** (`RULE.DEVEX.WORKSPACE.625` · MUST · skill:spn-devex/build)
- **The build writes the footer from the records, and a footer typed in the site's `SITE_MENU` replaces it whole** (`RULE.DEVEX.WORKSPACE.647` · MUST · skill:spn-devex/build)
- **An app's construct page says what the app is, and its capability chapter holds the code of its addresses** (`RULE.DEVEX.WORKSPACE.650` · MUST · skill:spn-devex/build)
- **A repository's sites and datasets are kept in folders that each hold one thing, and read nothing else** (`RULE.DEVEX.WORKSPACE.651` · MUST · skill:spn-devex/build)
- **A SURFACE site shows one design language, then the apps and modules its owner lists, drawn live on sample data, and its unit and screen pages are generated from the code and never written** (`RULE.DEVEX.WORKSPACE.652` · MUST · skill:spn-devex/build)
- **A link to another bundle is written `site:{code}/{page}` or `dataset:{code}/{record-type}/{id}`, with no version and no host, and a link inside one bundle is relative** (`RULE.DEVEX.WORKSPACE.654` · MUST · skill:spn-devex/build)
- **Every repository that keeps a docs tree, other than the foundation and the workspace, builds a private DOCS site** (`RULE.DEVEX.WORKSPACE.656` · MUST · skill:spn-devex/build)
- **A docs site draws the reader's pages and never the engineering ones** (`RULE.DEVEX.WORKSPACE.657` · MUST · skill:spn-devex/build)
- **The artifact capability owns every site, and the workspace capability keeps only the pages it builds from a repository's files** (`RULE.DEVEX.WORKSPACE.658` · MUST · skill:spn-devex/build)
- **A site chooses how its categories are pictured, and one grid never mixes them** (`RULE.DEVEX.WORKSPACE.667` · MUST · skill:spn-devex/build)
- **The workstreams site names the ideate arc *Ideate* and the follow-ups arc *Follow-ups* in its sidebar, whatever their titles** (`RULE.DEVEX.WORKSPACE.668` · MUST · skill:spn-devex/build)
- **A dataset is finished rows, a table for each type of record, each row a valid contract state** (`RULE.DEVEX.WORKSPACE.680` · MUST · skill:spn-devex/build)
- **The base language's Surface site is Support's, and the foundation builds none** (`RULE.DEVEX.WORKSPACE.681` · MUST · skill:spn-devex/build)
- **A Compass is a written page of a workspace's docs site, of the kind `COMPASS`: one for the organization, and one under each product's page** (`RULE.DEVEX.WORKSPACE.683` · MUST · skill:spn-devex/build)
- **A Compass has one tab for each environment the estate declares, and each tab has its own address** (`RULE.DEVEX.WORKSPACE.684` · MUST · skill:spn-devex/build)
- **A Compass is a docs page whose own Markdown carries its body, written to its template, with local domains only and no secret value, and a build reads nothing outside the repository for it but the organization's estate** (`RULE.DEVEX.WORKSPACE.685` · MUST · skill:spn-devex/build)
- **The pages are written for a developer, who reads them to understand, decide and approve** (`RULE.DEVEX.WORKSPACE.697` · MUST · skill:spn-devex/build)
- **Written words are Markdown checked against a template, and a data page has neither: its page kind lists data sections, each reading typed records through a known dataset's reader, and the agent writes the data and never the page.** (`RULE.DEVEX.WORKSPACE.719` · MUST · skill:spn-devex/build)
- **The Insights page kinds are data pages, each with the sections its kind lists, and their fill-in templates do not exist.** (`RULE.DEVEX.WORKSPACE.720` · MUST · skill:spn-devex/build)
- **A site keeps its code, and a site and a dataset never share a code in one repository** (`RULE.DEVEX.WORKSPACE.721` · MUST · skill:spn-devex/build)
- **A site has two levels of type, the site's `siteType` and the page's `pageType` within it, and the shared page types are named alike in every site type** (`RULE.DEVEX.WORKSPACE.722` · MUST · skill:spn-devex/build)
- **Each site type states the contract its items take, and `CUSTOM` builds every page from content blocks** (`RULE.DEVEX.WORKSPACE.723` · MUST · skill:spn-devex/build)
- **A type's SEARCH page names the record types and fields it searches, and a result has one shape whether the search is static or live** (`RULE.DEVEX.WORKSPACE.724` · MUST · skill:spn-devex/build)
- **An artifact site is a dataset of the site contract, and nothing in it copies another record** (`RULE.DEVEX.WORKSPACE.725` · MUST · skill:spn-devex/build)
- **A site is drawn live by `DSArtifactSite`, and a site's host serves the viewer beside a copy of the site's datasets, with env lines, `spn.env`, that name the site and each dataset's address** (`RULE.DEVEX.WORKSPACE.726` · MUST · skill:spn-devex/build)
- **An app never reads a site's pages** (`RULE.DEVEX.WORKSPACE.727` · MUST · skill:spn-devex/build)
- **A site's group of pages for one record is drawn by the site type from records, by `DSArtifactSite`, and it is never stored in a dataset or a bundle** (`RULE.DEVEX.WORKSPACE.728` · MUST · skill:spn-devex/build)
- **Each site has one purpose, and the repository's kind decides what it covers** (`RULE.DEVEX.WORKSPACE.730` · MUST · skill:spn-devex/build)
- **The workstreams of the devex repository are records of the known dataset `<org>-workstreams`, written only by the workstream commands through the seam, and the check refuses a hand edit.** (`RULE.DEVEX.WORKSPACE.732` · MUST · skill:spn-devex/build)
- **A site appears inside any app, or on its own subdomain as the artifact app** (`RULE.DEVEX.WORKSPACE.734` · MUST · skill:spn-devex/build)
- **CONCEPT.md is generated from the pages and never written** (`RULE.DEVEX.WORKSPACE.742` · MUST · skill:spn-devex/build)
- **A fact is written once and every other place reads it; each folder has one writer, a person, the agent or one named command, never two** (`RULE.DEVEX.WORKSPACE.763` · MUST · skill:spn-devex/build)
- **The viewer owns the layout of every page kind, and Markdown holds only a topic page's content blocks** (`RULE.DEVEX.WORKSPACE.764` · MUST · skill:spn-devex/build)
- **A page's updated date is the last commit's date, a shallow clone refuses the build and names the fetch, and a cover is `assets/covers/<slug>`** (`RULE.DEVEX.WORKSPACE.765` · MUST · skill:spn-devex/build)
- **Alpha removes: nothing is frozen or deprecated, and a name that goes is removed everywhere** (`RULE.DEVEX.WORKSPACE.766` · MUST · skill:spn-devex/build)
- **DevEx reads Artifact, and Artifact never reads DevEx** (`RULE.DEVEX.WORKSPACE.768` · MUST · skill:spn-devex/build)
- **A site's estate row declares the exposure the site is meant to have, and nothing is reachable until the cloud apply pushes it** (`RULE.DEVEX.WORKSPACE.781` · MUST · skill:spn-devex/build)
- **A docs, guides or Surface site of an installed library shows its majors, and every other site shows one current version** (`RULE.DEVEX.WORKSPACE.785` · MUST · skill:spn-devex/build)
- **A plugin command's name ends in an action, one verb means one act, and `--help` answers at every level** (`RULE.DEVEX.WORKSPACE.790` · MUST · skill:spn-devex/build)
- **Worktrees are made by `spnutils`, and the plugin keeps only `owner`** (`RULE.DEVEX.WORKSPACE.793` · MUST · skill:spn-devex/build)
- **One `spn-devex check [<path>]` runs every check owed for the path and prints one list** (`RULE.DEVEX.WORKSPACE.795` · MUST · skill:spn-devex/build)
- **A site appears when its facts exist, and the agent advises when to open one** (`RULE.DEVEX.WORKSPACE.815` · MUST · skill:spn-devex/build)
- **A capability page names a type and never writes it out** (`RULE.DEVEX.WORKSPACE.816` · MUST · skill:spn-devex/build)
- **You pick a domain's icon and hue by what the domain is about** (`RULE.DEVEX.WORKSPACE.817` · MUST · skill:spn-devex/build)
- **A close sweeps what the workstream left on the machine, and what is in doubt stays** (`RULE.DEVEX.WORKSPACE.819` · MUST · skill:spn-devex/build)
- **What a page says, to whom, and what it helps them decide is agreed before it is written** (`RULE.DEVEX.WORKSPACE.835` · MUST · skill:spn-devex/build)
- **What is known is listed before the writing, and each item ends in the work** (`RULE.DEVEX.WORKSPACE.837` · MUST · skill:spn-devex/build)
- **Each standard measure has one word, and a lens file, a goal and a report use that word and no other for it** (`RULE.SUPPORT.ANALYTICS.020` · MUST · skill:spn-devex/build)
- **A target lives in Product › Goals, as [RULE.SUPPORT.PRODUCT.021](../../01-product/08-goals/01-goals.md) says, and Lifecycle › Measure reads the measure against it; a budget, which is no target, is the catalogue's** (`RULE.SUPPORT.ANALYTICS.023` · MUST · skill:spn-devex/build)
- **A dataset's labels, option names and record type names use the words an end user would use, never modelling words.** (`RULE.SUPPORT.APPS.355` · MUST · skill:spn-devex/build)
- **A dataset is sized by the scenarios its journeys play, in a fixed base layer for tests and named scenario layers for the demo.** (`RULE.SUPPORT.APPS.356` · MUST · skill:spn-devex/build)
- **A dataset's code, and a site's, leads with the codes of the level it belongs to, is unique in the organization, and is the name of its folder** (`RULE.SUPPORT.APPS.358` · MUST · skill:spn-devex/build)
- **A dataset lives in one of three places, git by default, and only a dataset published from a repository has an estate row** (`RULE.SUPPORT.APPS.359` · MUST · skill:spn-devex/build)
- **Commands are the one writer of a dataset in every place, and a hand edit of a record's JSON is refused** (`RULE.SUPPORT.APPS.360` · MUST · skill:spn-devex/build)
- **One command set works on a dataset in every place, through the one seam and its providers** (`RULE.SUPPORT.APPS.361` · MUST · skill:spn-devex/build)
- **A write to a file is atomic: the provider writes a temporary file beside it, then renames it into place** (`RULE.SUPPORT.APPS.367` · MUST · skill:spn-devex/build)
- **Two writers of one git dataset never collide: a writer holds a claim on what it writes until the write is done** (`RULE.SUPPORT.APPS.368` · MUST · skill:spn-devex/build)
- **One to three records are written by `data record` commands; a larger batch, and every script or generator, writes through `data record apply` or the library** (`RULE.SUPPORT.APPS.369` · MUST · skill:spn-devex/build)
- **A dataset has its own version, and a released version never changes** (`RULE.SUPPORT.APPS.372` · MUST · skill:spn-devex/build)
- **A record type has a shape version** (`RULE.SUPPORT.APPS.373` · MUST · skill:spn-devex/build)
