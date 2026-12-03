---
name: scm
description: The repository and project standard - what a project must declare, what its declaration decides, and how repos, branches, and wiring are standardized. Use when creating a repo or project, adding a package or app, judging where code belongs, or fixing a project that does not match its own kind. Stack-agnostic; the domain plugin supplies the scaffold and validate commands.
---
<!-- spn:restates
{
  "docs": [
    {
      "path": "spn-foundation/docs/02-constructs/01-devex/03-agent/02-skills.md",
      "seen": "00d468e8"
    },
    {
      "path": "spn-foundation/docs/02-constructs/01-devex/01-lifecycle/02-scm.md",
      "seen": "4b2c61f5"
    }
  ]
}
-->

<!-- spn:restates
{
  "docs": [
    { "path": "spn-foundation/docs/README.md", "seen": "5b8936e2" }
  ]
}
-->


# scm — one declaration decides the rest

**Read [`refs/devex/workspace/workstream.md`](../../refs/devex/workspace/workstream.md) before acting.** It holds the loop this skill runs inside: how a prompt is read, where a new ask goes, what a prompt does to a running arc, and how a reply closes.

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

## Where code goes

The layer model is the same in every stack and every kind:

- **contract** — the module's public surface. The only thing another module may see.
- **app** — the implementation behind it. Invisible across modules, reachable only through the contract.
- **entry** — transport adapters over the contract. One folder per transport, each parsing input into a command, invoking the same service, rendering the returned state.

A package organized by feature rather than by layer — a support library — has no contract layer to implement behind, because its exports *are* its contract. That is a property of what it is for, not an exemption from the model.

**Keep tests in their own tree, never beside the code they test.** A test co-located with an implementation ships with it, or gets excluded by a rule that then has to be maintained.

## Wiring a repo for agents

`agent-sync` registers the plugin marketplace, enables the plugins, writes a managed block in the repo's instruction file, and generates the local inventory. It also writes the delivery path the world implies: `.github/workflows/checks.yml`, `.github/CODEOWNERS` and `SECURITY.md`. `agent-sync` refreshes that wiring afterwards. Neither parses code — both are pure reference refreshes from the manifests and workspace state. Read `refs/devex/function/scm.md` § The delivery path for the checks each world runs.

**A stack-agnostic command reads SPN manifests and nothing else.** `sprepo.json` gives the world and the stack claim, `spkind.json` names an apps node, and `spinfrapkg.json` with `src/spestate.json` names an estate node. Everything a stack invents sits **behind the claim** — a package manifest, a lockfile, an installed-dependency tree. A command that reaches for one unasked refuses the first repo that does not carry it. The node inventory is a **per-world** question rather than a per-stack one: an estate repo declares its packages too, and it must open with them listed.

**The plugin set is derived from the manifest, never typed.** `FOUNDATION` takes the core plugin, `INFRA` takes core plus the estate plugin, and an `APPS` repo takes core plus the plugin matching its stack claim. A repo with no claim at all falls back to the core plugin alone.

**Do not hand-edit inside the managed markers**, and do not restate a plugin's rules in a repo's instruction file. A repo's own file carries only what is true of that repo alone.

**The agent reads a pull request's failed checks and proposes the fix, and the pipeline stays agent-free.** A pipeline run is the repository's own workflow, started by a push and judged by its checks. The agent comes after it: it reads which checks failed and why, and proposes the change that answers each. It never runs inside the pipeline, and a green pipeline never depends on an agent.

## The workspace, one level above the repo

A repo is wired by `repo`; the folder the repos sit in is minted by `workspace`. They are different levels with different writers, and the workspace level is the one people forget exists.

| Command | Does | Touches |
| --- | --- | --- |
| `workspace init` | mints the folder — the permission floor, the marketplace, the state directory, the engine check | the workspace root |
| `workspace agent-sync` | brings the floor back to what the members imply | the workspace root |
| `workspace status` | the orientation — members, world, wiring, every workstream, and any split-plan row still unlanded | reads only |
| `workspace worktree add <NNN>` · `remove <NNN>` | opens and removes the workstream's worktree set, `.worktrees/<NNN>-<subject>/`, with the branch `feat/<NNN>-<subject>` cut from `origin/develop` in each repository its rows name (`--from <branch>` cuts a fix's set from `main`, `uat` or `qa`) | the set, never a member |

**The saasplane env sits one level above again: `~/.spnenv`, one file for every SaaS Plane value.** `init` and `sync` provision its **shape** — five marked regions, the producer and managed regions rewritten whole, the devex region's two tokens written once when missing, the keep region laid out. **They derive no key from a declaration.** You add a key when you build what needs it, and the developer supplies the value. The tool writes no shell profile, and you never edit one either. **Never print or expand a value from that file** — test that a key is set, and nothing more. Run `init` inside a scratch folder and it rewrites the real saasplane env, so point `HOME` at a temp directory for a demo. Read `refs/devex/workspace/workspace.md` § The saasplane env for the regions, the layout and the namespacing rule.

**There is no workstream command, and adding one is a defect.** Opening a subject is `mkdir`, listing what is open is what `status` already reports, and the close is a gate rather than a command.

### When work earns a workstream

A workstream is `.spndevex/workstreams/{state}/{NNN}-{subject}/`, and its state is the folder it sits in — `backlog/` parked, `open/` being worked, `closed/` accounted for. **It is never a Claude Code session**: Claude Code owns the window, and `SessionStart` is its hook.

**Three tells, and any one is enough.** Work earns a workstream when it needs an argument before it can be built, when it crosses more than one repo, or when it outlives one sitting. Everything else is just work you do, and a workstream minted for a one-file change is overhead nobody reads.

**A new one takes the next free number across all three states.** The number is assigned once in creation order, and nothing reuses or renumbers it.

**The starting state is a conversation, never a default.** The developer may simply say *backlog* or *open*. When they do not, propose one and say why — never silently, and never as an open question.

| Propose | When | The tell |
| --- | --- | --- |
| **`open/`** | it can be started now | nothing blocks it — no unanswered card, no trigger, no workstream it waits on |
| **`backlog/`** | it cannot be started yet | it waits on a trigger, on another workstream, or on questions nobody answered — **and you can name the blocker** |

**Name the blocker, or the proposal is `open/`.** *Feels like later* is not a blocker, and a backlog nobody can explain is where work goes to be forgotten. The developer confirms or overrides in one word, because scope is theirs.

**Moving `backlog/` to `open/` is how work starts.** It needs no ceremony, it is not a close, and no gate fires on it.

**Then update the agent and reload before you execute anything** (`RULE.DEVEX.AGENT.049` · MUST · short). Your own surfaces improve as the work does, so a workstream that executes first spends its whole scope acting on the surfaces the last one left. Read `refs/devex/workspace/workspace.md` § *Open a workstream with the agent update* for the steps, the producer and partner forms, and the two gates a workstream carries.

## The lines that hold

- **One kind per project, declared in the manifest, never inferred from the folder it sits in.**
- **A directory name is not a declaration.** Naming a folder after a kind does not make a project that kind, and validate will say so.
- **Structure is a rule, not a preference.** Where a project deviates, either the project is fixed or the kind's profile changes deliberately — never a local exception that the next reader has to learn.
- **A new kind is a recorded decision**, not an addition someone makes while scaffolding.
- **A red required check is fixed, never bypassed.** The checks ruleset has no bypass actor, so nobody merges past a failing check, administrators included.

## Branches, promotion and releases

- **A workstream commits on `feat/<NNN>-<subject>` in its worktree set, and one pull request per repository carries it into `develop`.** A commit on `develop`, `qa`, `uat` or `main` is refused, and the branch takes `origin/develop` at the start of each pass and again before each push and each pull request, rebasing where `develop` moved.
- **A commit subject, a pull request title and a pull request body are written for a developer reviewing on GitHub** (`RULE.DEVEX.FUNCTION.069` · MUST · skill:spn-devex/scm). They say what changed for someone using the code, in the words of the approach page and the preview, and name no workstream, arc, row, order or card number. A commit already pushed is not rewritten to fit this.
- **Each check runs at the first step that can run it.** The push check runs the offline tiers; the stack tiers run on the pull request into `develop`; a promotion reruns nothing.
- **The path to `main` is chosen at each promotion** with `spnutils repo promote <to> [--from <branch>]`, a merge commit each time. `main` takes merges from `develop`, `qa`, `uat` or a `hotfix/*`, never from a feature branch. A required job, `promotion-source`, refuses any other head into `qa`, `uat` or `main`, a fork's included, and names `spnutils repo promote`. The agent names the path and asks which branch a change goes to when the developer has not said.
- **A fix takes its own path.** `hotfix/<subject>` is cut from `main`, `uat` or `qa`, never `develop`, is tested in its own pull request back into its source, and `spnutils repo backmerge <branch>` merges it down to `develop`.
- **A release is cut only from `main`,** from a clean tree at `origin/main`.

## Repo tasks — invoke, never reconstruct

A repository's own operations live in `tasks/` — one file per task, reached through a declared `task:<name>` entry point. Each file opens with what it does, what it gates on, and what it mutates.

- **Read the header and run the task.** Reassembling its steps by hand bypasses every gate inside it — the build, the test, the confirmation before anything is published or provisioned.
- **The repo's own instructions name its tasks.** A task that is not listed there is invisible; if one exists and is unlisted, say so rather than inventing an invocation.
- **Never create a task on your own.** If the work looks like it wants one, say so — what it would do, what it would gate on, what it would mutate — and let the developer decide. A task is a repository's own machinery, and adding one is their call; once approved it belongs to every agent that follows.
- **What generalizes is not a task.** Codegen is `spnutils apps`, local infrastructure is `infra`, repo standardization is `repo`; `tasks/` holds only what this repository alone needs.

## Lenses

Wear `refs/devex/agent/lenses/lead.md` when shaping repo standards and process — the paved road, the branch model, and the ladder are its checks.

## The rules this step holds

<!-- Generated by the plugins build from `spn-devex/src/refs/rules.json`. Change the book, never these lines. -->

- **A repository's plugin set derives from the world in its own `sprepo.json` alone, and the declared stack selects no plugin** (`RULE.DEVEX.AGENT.039` · MUST · skill:spn-devex/scm)
- **`spnutils repo promote <to> [--from <branch>]` moves a change up** (`RULE.DEVEX.FUNCTION.066` · MUST · skill:spn-devex/scm)
- **A release is cut only from `main`** (`RULE.DEVEX.FUNCTION.067` · MUST · skill:spn-devex/scm)
- **A commit subject, a pull request title and a pull request body are written for a developer reviewing on GitHub** (`RULE.DEVEX.FUNCTION.069` · MUST · skill:spn-devex/scm)
- **The checks are switched off until the cloud runs them** (`RULE.DEVEX.FUNCTION.070` · MUST · skill:spn-devex/scm)
- **A `hotfix/<subject>` is cut from `main` for production, or from `uat` or `qa` where only that environment needs the fix, never from `develop`. It merges by a pull request back into the branch it came from, and `spnutils repo backmerge <branch>` then merges it into each permanent branch below that one, in order, down to `develop`** (`RULE.DEVEX.FUNCTION.072` · MUST · skill:spn-devex/scm)
- **A check that cannot fail is not written** (`RULE.DEVEX.FUNCTION.074` · MUST · skill:spn-devex/scm)
- **Every action is pinned by its commit and every image by its digest, with its release written beside it** (`RULE.DEVEX.FUNCTION.075` · MUST · skill:spn-devex/scm)
- **The workflows a repository already runs follow the same pinning rule** (`RULE.DEVEX.FUNCTION.076` · MUST · skill:spn-devex/scm)
- **A platform's repository runs its checks on the platform's own build runners** (`RULE.DEVEX.FUNCTION.104` · MUST · skill:spn-devex/scm)
- **Identity is carried by a manifest per system, and each is read by exactly one** (`RULE.DEVEX.WORKSPACE.398` · MUST · skill:spn-devex/scm)
- **Only a repository whose world has a realization carries claims; every other world writes its configuration as empty** (`RULE.DEVEX.WORKSPACE.399` · MUST · skill:spn-devex/scm)
- **Every package reference uses one grammar, whatever it points at** (`RULE.DEVEX.WORKSPACE.400` · MUST · skill:spn-devex/scm)
- **A repository declares its world, and *no claim* is itself a value rather than a missing file** (`RULE.DEVEX.WORKSPACE.464` · MUST · skill:spn-devex/scm)
- **A root's shape and its documentation seats derive from the world it declares, and a node's from its own manifest** (`RULE.DEVEX.WORKSPACE.465` · MUST · skill:spn-devex/scm)
- **Where teams build their own services in their own repositories, each service is known to the others by its published client and its events, never by its source** (`RULE.DEVEX.WORKSPACE.513` · MUST · skill:spn-devex/scm)
