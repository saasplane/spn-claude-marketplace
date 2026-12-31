<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/02-constructs/01-devex/01-lifecycle/03-build.md",
        "seen": "0b26ea5f"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/01-lifecycle/03-build.md",
        "seen": "e5b0dae2"
      }
    ]
  }
}
-->

# Build — the contract first, and the repository it is built inside

**Source of truth:** the foundation's `02-constructs/01-devex/01-lifecycle/03-build.md` and `04-capabilities/01-devex/01-lifecycle/03-build.md`. Read this as the restatement; the book governs.

**The `build` skill walks the steps. This says what they are for**, so a step you are tempted to skip is one you can judge rather than guess at.

## Why the contract comes first

**Writing the contract first sounds like ceremony and is the opposite.** The contract is what generates the validators, the published specification, and the client other systems call. Write it last and every one of those is hand-made — and hand-made copies of one fact are what drift.

**Layering is not a matter of taste settled per feature.** The layers are a published vocabulary, and what each may reach is fixed.

## What each layer may do, and never do

| Layer | May | Never |
| --- | --- | --- |
| `contract` | declare states, commands and events | reach a database, a queue or another module |
| `app` | hold the logic — authorization, transactions, the repository | be reached from outside its module |
| `entry` | adapt one way in — `api` · `queue` · `cli` on the server, `ui` on the web | hold logic of its own |
| web surface | the pages, components and hooks a person meets | reach past the contract it consumes |

**An entry that cannot be rewritten for a different transport without touching a service is a defect**, however thin it looks. **Cross-node calls go through the other node's contract, never its implementation or its storage**; a stored shape is published outward only as the keys another node may join on. The layers are a fixed list (`RULE.DEVEX.FUNCTION.053` · MUST · skill:spn-devex/build) that also holds `ROOT`, the node's own frame before any layer. **A symbol's layer is decided by its shape, never by its folder**, and a contract schema is strict and a state never uses `?`: tolerating an absent key is the entry's job.

**Documents come first, because documents lead code (`RULE.DEVEX.WORKSPACE.081` · MUST · skill:spn-devex/build).** The seat says what will be true before any source is written, so the code is written against a page.

**The loop is seven steps**: documents, contract, regenerate, implementation, entry, tests, run. The run checks against acceptance, a fresh regeneration finds no diff, and a finding goes back to the step that owns it. **A book file that a check reads as data lands in the same commit as the code that reads it** (`RULE.DEVEX.FUNCTION.081` · MUST · skill:spn-devex/build), or every gate between the two commits fails or reads nothing.

**Steps two to four — contract, regenerate, implementation — are ordered by dependency and cannot be reordered.** Not a preference — the later steps read what the earlier ones generated.

**A part runs all its documents, then all its source, then all its tests, then the run — never one function at a time.** Going function by function leaves code nobody has described and tests for half a shape.

**A feature with a page is built in this order** (`RULE.DEVEX.FUNCTION.148` · MUST · skill:spn-devex/build): docs, contract, the pages on sample data, the service behind the same client, then the join of the two and the tests. A change with no page keeps contract, service, entry. The pages call the generated client and are reviewed on the repository's Surface site, answered from a dataset. Say the limits when you show them: a write is reported and not completed, a value the dataset lacks is marked missing and never invented, and an app running by itself is not answered from a dataset.

## What a repository declares about itself

A repository carries exactly one manifest at its root, `spn.devex.repo.json`, and nothing else identifies it. Everything beneath the root is a node — a package, an application, an estate declaration — and every node declares what it is in its own manifest. **Roots are never nodes.** You never find a second `spn.devex.repo.json` further down.

The manifest names the repository's **world**, and a world is defined by what it grants, never by what it lacks: that is what lets a command refuse by name (`GENERAL` is refused the `apps` commands on purpose) and not by accident. The world also fixes what the root carries: `apps/`, `packages/`, `tasks/`, `tests/` and `docs/` for `APPS`; `packages/` of self-declaring estate nodes, `tasks/` and `docs/` for `INFRA`, with no workspace manifest or lockfile; `docs/` and `providers/` for `FOUNDATION`; `docs/` and whatever its own work takes for `GENERAL`. Every root shares the manifest and one docs tree, as large as the world needs: a `DEVEX` root keeps its purpose and guides alone, since its work is records. The set of worlds grows by a decision that names a new grant.

| World | What it is | What its nodes declare |
| --- | --- | --- |
| `FOUNDATION` | states the standards — the book, and the providers that realize it | nothing; the root itself is the corpus |
| `APPS` | realizes the standards as one repository holding a stack's projects | `spn.apps.kind.json`, one of the declared kinds |
| `INFRA` | provisions for the stacks — an estate, or the shared material behind one | `spn.infra.estate.json`, one of the estate types |
| `GENERAL` | no nodes, one docs tree, and its datasets and sites; it answers to no stack | nothing beneath it declares a kind |

**A repository with no manifest is a finding, never a state you infer around.** Treat a missing `spn.devex.repo.json` as a gap to close, not as a blank you fill in with a guess about what the repository probably is. Absence is the right signal in exactly one place: a repository you were not given is genuinely not there. It is the wrong signal for a repository sitting in your workspace with an opinion about itself.

### The other manifests, and the one that only looks like one of them

Three files carry identity, each read by exactly one system: `spn.devex.repo.json` at the repository root, `spn.apps.kind.json` at an apps node's root, `spn.infra.estate.json` at an estate node's root. **No system reads another system's file.**

`spn.infra.package.json` shares the naming family and is easy to mistake for a fourth. It is not one. The release and reference-resolution machinery reads it and nothing else does, and it never decides what a node is — it says what an artifact publishes.

### What an apps repository claims, and what it is coupled to

Only an `APPS` repository carries claims, `stack` and `infra`, at the root of its manifest. A `WORKSPACE` repository adds `org`, and every other world writes `mtype` and `name` alone, because there is nothing there for a claim to be about.

```jsonc
{
  "mtype": "APPS",
  "name": "Platform",
  "stack": "TS",
  "infra": {
    "organization": { "package": "@spn/infra-organization", "version": "1.2.0" },
    "platform":     { "package": "@spn/infra-platform-dmo", "version": "0.3.0" }
  }
}
```

Two different things live in that block, and confusing them is the mistake you will see most often. The **stack claim** says which toolchain the repository builds in; the organization's own declaration is what grants it. The **couplings** are package references — the organization reference is always required, and the platform reference is a coupling, never a grant. Naming a platform does not gain the right to deploy; deploy rights stay in the platform's own rows, where they are reviewed. Write `"platform": null` when nothing here deploys, and the meaning is exact.

**There is no demand file.** Nowhere in a code repository do you write what the estate must give you — a grant belongs where it is reviewed. A package reference follows one grammar everywhere: a name starting with `@` is published and `version` is required; anything else is a path to a sibling checkout and `version` is `null`. A path reference resolves only where the sibling checkout exists, which is every workspace and deliberately not a pipeline.

## Repo tasks — what they are, and what they are not

Some work belongs to one repository and nowhere else: the scripted release its packages need, the sandbox its integration tests expect, the one-off migration a schema change requires. It is not product code, not a test, not generated, and not infrastructure. **A repo task is that operation, declared as a unit so you invoke it rather than reconstruct it.** It lives in `tasks/`, and adding one is a decision the repository's owners make, never a convenience you grant yourself.

| Rule | Weight |
| --- | --- |
| One file per task, named for its verb and its object, reached through one declared `task:<name>` entry point | MUST |
| The task opens with what it is — purpose, invocation, arguments, gates, and what it changes — so a reader or an agent chooses it without reading the body | MUST |
| Gates run before anything changes: build, test and validation first | MUST |
| A destructive step asks for confirmation, with an explicit approval flag as the only way past it, and the run reports what it did | MUST |
| A task can be run again where it can be — safe to repeat, or it refuses and says why | SHOULD |
| The repository's own agent instructions name each task and when it applies; an unlisted task is invisible, and an agent that rebuilds a task's steps instead of invoking it has bypassed every gate inside it | MUST |
| A task is created by a person's decision, never an agent's initiative. Propose what you would do, what you would gate on and what you would change, and create it only once that is approved | MUST |

**What a task is not keeps the folder from becoming a catch-all.** Generation belongs to the `apps` command group. Infrastructure belongs to the `infra` group. Standardizing a repository belongs to the `repo` group. The workspace itself belongs to the `workspace` group, which sits above every repository rather than inside one. What remains is the work only this repository has.

**Who invokes a script decides where it lives.** A person or a pipeline reaches for a task or a command; the agent's own loop reaches for a hook, under `hooks/` or `hooks/tools/` in the plugin. Ask that question before you ask what the script needs to know. The rule that a task is created by a person's decision holds for a hook or a tool without change — you propose it, and build only once it is approved.

**A hook may read the book where it exists and may never require it.** Silence on a missing input is the contract: a hook that cannot read what it wanted says nothing, and you keep working. A `tasks/` script cannot degrade that way — it is simply absent from a repository that does not have it, and nothing can report an absence there is nothing to report against.

### A task ends in one of three ways

Read `tasks/` as a home, not a backlog. An empty `tasks/` is not the goal.

| Ending | When | What you do |
| --- | --- | --- |
| it stays | the work is genuinely this repository's — a sandbox tied to one account, a sequence only this product needs | leave it, and keep its header current |
| it is promoted | it is generic, and everything it needs is declared in SaaS Plane manifests rather than typed into the script | it becomes a command, and the task is deleted in the same change |
| it retires | it works around a gap the platform itself now answers | delete it, and say in the change which answer replaced it |

**Retirement is the ending people miss most often.** A script that reads source code to work out what a test run covered, or probes a running system for a fact a manifest already declares, is not waiting to be promoted — it is a symptom. Promoting it makes the workaround permanent and leaves the platform's gap in place. The test that separates promotion from retirement is what the script has to know: a tool reading SaaS Plane's own declarations is generic and can be promoted; one reading a product's paths, vocabulary or screens belongs to that product and either stays or retires.

## Standardization is a command

```text
spnutils repo create <name> [--from <org-package>[@version]]
```

Creates the repository in the bound repository host if it does not exist, and brings it to the standard — branches, protections, the checks its world requires, team access. Safe to run again: a repository already at the standard is unchanged, and one that has drifted is brought back. It takes its organization context from the current repository's pin, or from `--from` when starting outside one, and it refuses by name before the organization layer of the estate has been created. It reads the world from `spn.devex.repo.json` on the default branch, and a repository with none gets no checks ruleset, which the command says by name.

```text
spnutils repo agent-sync
```

Reads `spn.devex.repo.json` and converges the agent wiring that world implies: marketplace registration, the plugin set, the managed instruction block, the generated rules beside it, the permission tiers, and the three files of the delivery path. One path covers a checkout that was never wired and one that has drifted. Nothing is written into your machine-wide agent settings.

**The two commands never meet, and the order between them matters.** `repo create` works through the host's API and never opens the checkout; `repo agent-sync` writes the checkout and never calls the host. Merge the delivery path's files first, then let `repo create` require their checks — the other order blocks every pull request on a check that does not exist yet.

**The `repo` command group means repository-level change, never the content of code, tests or documents — MUST.** That includes both provider-side things (branches, teams, protection rules) and working-tree-side things (skeletons, settings, agent wiring). The group is named `repo`, not for source control, because creating a repository and wiring an agent are not source-control operations.

## The rules that carry the weight

**A change is finished when three things hold together:** its derived artifacts are fresh (regenerate and find no diff), its behaviour is proven at a tier that means something, and the seat it touched says what is now true in the same change.

**A gate's answer is made once and read wherever it is asked**, never run twice for the same content; where it is made goes by how long it takes against how much it costs to find the problem later: formatting, lint and generated-file protection on save and pre-commit; freshness, conformance and types pre-commit where fast, otherwise the pull request; the unit, component and integration suites of touched nodes before the push, read from verdicts for the keys of the content pushed (a commit runs no test); contract tiers on the pull request; journeys after the branch is deployed to its rung; release gates inside the release. A pre-commit gate never reaches the network, and no gate is inferred from another.

**A renamed or removed name or field is removed in the same change, with no deprecated alias** (`RULE.DEVEX.FUNCTION.129` · MUST · skill:spn-devex/build). Every use goes in the same change; stored data is reset, never migrated.

**Held lines.** Contracts are additive: a published member is never removed, retyped or repurposed, and a breaking change is a planned, versioned event with a migration path. Errors are contracts too, with namespaced codes mapped once to a response class and retryability classified, and a failure never discloses what the caller could not otherwise see. Reuse the shared primitives before minting a bespoke command. Read the interface before you use it, and never invent one. Match the code beside you. Name things so they need no comment.

**Authorization is classified before it is written**, not decided while writing the handler. A permission says which person may act; an enablement says what the caller's organization is offered at all, and it never gates a read. Misclassified, a product decision is baked into code as a permission code, where changing it is a migration and not a row. A permission worked out inside a service is a permission nobody can audit from the contract.

**Everything derived is regenerated, never edited.** Change the source and re-run its generator, as part of the edit and not at the end, because a stale validator takes a service down at boot instead of at review. A hand edit to a generated file works, ships, and disappears at the next generation — taking whatever it was fixing with it.

**A published comment is an interface.** It is harvested into the symbol index, the interface document, the generated client and the tool definitions an agent calls, so it opens with one sentence, is written once on the contract, names nothing the package does not depend on, and states constraints as tags, never in prose. A symbol with no intent has nothing to select it by.

## What breaks if you skip this

| If you… | Then |
| --- | --- |
| promote from a feature branch, or into a branch from one above it | the protection rules refuse the merge — there is no urgency exception |
| merge while a required check is red | the checks ruleset refuses it for every caller — fix the finding, never ask for a bypass |
| pin an action by its tag | the code a reviewer approved can be swapped under the same name — pin it by its commit |
| rebuild an artifact per environment | the new artifact invalidates every test the old one passed, and "what is running in production" stops tracing to one build |
| write a config claim in a `FOUNDATION`, `INFRA` or `GENERAL` repository | there is nothing for the claim to be about — declare `mtype` and `name` alone |
| reconstruct a repo task's steps instead of invoking it | you bypass every gate inside it |
| promote a task that reads a product's own paths or vocabulary | the CLI now knows one product's addresses, which is exactly the boundary the shared tool exists to hold |
| create a repo task on your own initiative | it has no owner's decision behind it — propose it first |

## The boundary

**The phase never provisions and never releases.** If you are bringing infrastructure up, you are in `bootstrap` for the local stack, or `deliver` for a cloud layer; if you are cutting a version, you are in `deliver`. A develop step that does either has crossed a gate nobody watched.
