---
name: build
description: The contract-first build loop and the repository standard it is built inside - the declaration a node makes, the order work is done in, what each layer may and may not do, what must be regenerated before anything is committed, and how a repository is wired for the agent. Use when creating a repo or project, adding a package or app, implementing a capability, changing an existing one, or judging whether code sits in the right layer. Stack-agnostic; the domain plugin supplies the scaffold and validate commands, the per-layer step files and the commands.
---
<!-- spn:restates
{
  "docs": [
    {
      "path": "spn-foundation/docs/02-constructs/01-devex/03-agent/02-skills.md",
      "seen": "00d468e8"
    },
    {
      "path": "spn-foundation/docs/02-constructs/01-devex/01-lifecycle/03-build.md",
      "seen": "98c39c23"
    }
  ]
}
-->

# build — contract first, every time

**Read [`refs/devex/workspace/workstream.md`](../../refs/devex/workspace/workstream.md) before acting.** It holds the loop this skill runs inside: how a prompt is read, where a new ask goes, what a prompt does to a running arc, and how a reply closes.

**Write the contract before the code implementing it.** Not as ceremony: the contract is what generates the validators, the specification, the client, and the tool definitions, so writing it first is what makes those derivations possible at all. Code written before its contract has to be retrofitted into one, and the retrofit is where shapes go wrong.

**Every node declares exactly one kind, in `spkind.json` at its root, and everything derivable from that kind is never declared again.** Runtime, toolchain profile, structure, packaging, and whether the project publishes at all — all follow. A node without a kind is unfinished; a node that restates what its kind already implies has introduced a second source of truth. A folder with `spkind.json` **is** a node — which is how a module living inside an app is validated and scaffolded exactly like the packaged form. **A node carries `README.md` and no docs tree**: the seats live once, in the repository's own tree, and the node's README links into the ones it realizes.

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
7. **Run** — the cases of what the part touched run until they pass, under one working run name. Then one freshly named run goes over every touched case, and the rows are stamped from it (`RULE.DEVEX.WORKSPACE.207` · MUST · check:doc-check). The part's acceptance is its named behaviour ids, read as `SUCCESS` from that run's file. No whole tier runs here: the `test` skill, § When a whole tier runs, names the release step and the five cases that call for one. A fresh regeneration finds no diff. A finding goes back to the step that owns it. A case written to fail first is one narrow run on the unchanged code, and no source or test file changes while a test run for that repository is in flight.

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

Edit the generator or its source when a generated file needs to be different. An edited generated file is overwritten by the next regeneration.

## Wiring a repo for agents

`agent-sync` registers the plugin marketplace, enables the plugins, writes a managed block in the repo's instruction file, and generates the local inventory. It also writes the delivery path the world implies: `.github/workflows/checks.yml`, `.github/CODEOWNERS` and `SECURITY.md`. `agent-sync` refreshes that wiring afterwards. Neither parses code — both are pure reference refreshes from the manifests and workspace state. Read `refs/devex/function/scm.md` § The delivery path for the checks each world runs.

**A stack-agnostic command reads SPN manifests and nothing else.** `sprepo.json` gives the world and the stack claim, `spkind.json` names an apps node, and `spinfrapkg.json` with `src/spestate.json` names an estate node. Everything a stack invents sits **behind the claim** — a package manifest, a lockfile, an installed-dependency tree. A command that reaches for one unasked refuses the first repo that does not carry it. The node inventory is a **per-world** question rather than a per-stack one: an estate repo declares its packages too, and it must open with them listed.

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
