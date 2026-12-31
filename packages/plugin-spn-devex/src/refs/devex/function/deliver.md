<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/02-constructs/01-devex/01-lifecycle/05-deliver.md",
        "seen": "28b11b04"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/01-lifecycle/05-deliver.md",
        "seen": "e7f4264e"
      }
    ]
  }
}
-->

# Deliver — a version is stamped, never chosen

**Source of truth:** the foundation's `02-constructs/01-devex/01-lifecycle/05-deliver.md` and `04-capabilities/01-devex/01-lifecycle/05-deliver.md`. Read this as the restatement; the book governs.

## Two things have to arrive

**A change has to reach the setup that runs it**, and **the standards themselves have to reach the seat where somebody works.** Both are delivery, and the same rules hold for each — a standard that ships differently from the code is a standard that is a version behind.

## The thing to unlearn

**A version is not a number somebody chooses.** It is stamped by the process, from a tree that has already passed its gates. A number chosen by hand is a claim nobody verified.

The agent names the bump from the change, using the table of the book's *What a version means*. It writes the version and the reason on the release before its approval, with `spn-devex workstream release plan`, and the Delivery page shows the same line. In the old shape they go in the arc's log before the go, and the preview shows them.

**The count moves after the release, never before.** You release at the version the artifact carries, and the first edit after it increments. So the number names **what is published**, not what you are working on — which is what makes a stale cache findable.

## The gates, cheapest first

**Cheapest first is the whole ordering rule.** A gate that takes a second and can fail runs before one that takes ten minutes, because the only thing a late failure buys is a longer wait for the same answer.

A release runs five gates in order: derived artifacts are fresh (a diff after regenerating is the finding: a generated file was hand-edited or a generator not re-run); structural conformance passes; build, lint and format are green at the scope released; tests pass at the tier that proves the change, with the count reported rather than the colour; and the seat the change touched says what is now true. Never report a gate you did not run, and never infer one from another.

**A release runs from a clean tree.** The release train stages everything it finds, so a release run while another session holds uncommitted work publishes that work.

**A failed release check is read by the agent, and the pipeline stays agent-free.** The agent reads a pull request's failed checks and proposes the fix; the release itself runs the same gates with no agent in it.

## What travels, and what never does

A published package carries the artifacts that describe it, generated at build so they sit inside the same archive as the code they describe; one shipped separately would be a claim about a version rather than a fact of one.

| Travels | Never travels |
| --- | --- |
| the built artifact, whole | secrets, credentials and internal host names, local development values included |
| the manifest that names it | scratch artifacts: logs, dumps, screenshots, probe scripts, temporary files |
| the pinned references it resolves | status-tracking documents; progress belongs in the record and the history |
| the descriptive artifacts generated at build | anything a consumer cannot act on: a reference to a repository they do not have, or a path that resolves only in a full workspace |

**A path reference resolves only where the sibling checkout exists** — every machine in the standard workspace layout, and deliberately not CI. The day a pipeline needs it is the day it must be published.

## The standards travel too

A standard that never reaches the seat where somebody sits is advice, not a rule, so the plugins have a delivery model of their own, and it is the simplest one available.

**One public marketplace, and publishing is pushing it.** The plugins are authored and delivered in one repository, with no build step between source and surface. The foundation states and the marketplace delivers: a plugin file restates a chapter and adds no rule, and where the two disagree the chapter wins and the restatement is regenerated.

**The tier line decides what is open and what stays granted.** The marketplace (source, skills, restatements) is open, because the standards are the credibility surface. What runs (the packages, the platform modules, the blueprint library) is granted, routed by the registry pairs. The registers and the concept are never published.

**Wiring lands at two levels and never on the person** (`RULE.DEVEX.FUNCTION.073` · MUST · skill:spn-devex/deliver). The workspace carries the marketplace registration, the union of plugins and the permission tiers, written by the command that mints the folder and re-converged by its sync. A repository carries the set its own declaration implies, written by its own sync. Nothing lands in a person's own agent settings, and onboarding is a clone, not a profile edit. A repository's set is derived and never named; a checkout declaring no world gets the stack-agnostic plugin and no stack's.

**The place decides the source.** Inside the workspace where the agent itself is built, the marketplace resolves to that checkout by path (builder mode); anywhere else it resolves to the published source (partner mode), which is what a person gets by declaring nothing. Nothing defaults the path, because a guessed path looks answered and is wrong.

**An edit becomes behaviour at the install, not before.** A session reads an installed copy, so editing a file and changing behaviour are two events, and declaring a plugin is not loading it. A hook script is live on its next run; a skill, an agent brief, a reference file or a hook declaration is live after the install, in a fresh window; anything a session start reads is live after the wiring commands, which run before that window. A sync compares each installed copy with its source and reinstalls only what differs, and reports what it did. A partner performs none of the authoring steps: their update is installing a newer published version.

## The estate appears from its declaration

The estate is stated once and realized per target, so adding a resource is a declaration change both targets pick up, with no second place to edit. Its layers are strata that each depend only on those beneath: ground and organization (once per organization), platform (once per platform, with the engines, the network and each module's rendering), environment and deployments (per environment). A person names three nouns: `organization` (ground and organization), `platform` and `environment` (environment and deployments). Each noun shows what would happen, stands it up, takes it down and reports what stands, and a run always names whether it shows or performs.

**Registering an application is a command off the platform, not a layer.** It attaches an application to a platform that is already up and gives it its schemas, a role for each, a certificate and a proxy entry; it runs no containers. **The environment layer has no local form**: targeting it locally is refused by name. What local cannot have (an organization's accounts, a platform's guardrails, the shared instruments) is absent rather than stubbed, so you know which guarantees you are getting.

**Everything is read from the declaration.** Ports, hosts, schema names, modules and resource kinds come from what the repository pins, so a command that assumes a port is a defect even on the day it works. Certificates and host entries are provisioned, never hand-edited. A value a person must supply lives in the saasplane env and is tested for being set, never printed. **A vendor is a module, never a command**: one you run is an estate module named for its purpose and attached at a layer, its footprint leaving when its row does; one you reach over the network is application configuration behind a support seam, and the estate never sees it. A module with no local rendering warns and is skipped by name. The observability backing is provisioned here so operate reads signals, not silence.

## The branches every repository carries

Every SaaS Plane repository uses the same four permanent branches. Work flows strictly upward, and only by pull request. A SaaS Plane repository is one whose root holds `spn.devex.repo.json`, and this standard binds only those. A git folder without one is not SaaS Plane's to govern, so nothing here applies to it. The workspace's own `.spndevex/` is such a folder: it is a local history with no remote and one branch, `main`, so that the agent can commit the files it manages and get an earlier version back (the workspace chapter, § *`.spndevex/` history*). `spnutils repo create` sets up all four and their rules in every repository, and nothing declares which of them a team uses: no manifest key and no estate field. The path is chosen at each promotion, so `develop` to `main`, `develop` to `qa` to `main`, `develop` to `uat` to `main` and `develop` to `qa` to `uat` to `main` are all supported. A branch a team does not use stays, protected, and nothing passes through it.

```text
feat/NNN-subject · fix/* · chore/*  ──►  develop  ──►  qa  ──►  uat  ──►  main
      a promotion goes from a permanent branch to any permanent branch above it, and skips none of the checks
      hotfix/<subject>  ── cut from main, or uat or qa ──►  a pull request back into its source
      back-merge: main ──► uat ──► qa ──► develop   (into each branch below the fix, in order)
```

| Branch | Role | Gate owner | Deploys to |
| --- | --- | --- | --- |
| `develop` | integration, and the default branch | Engineering | the environment row that claims it as a branch trigger |
| `qa` | engineering and test verification | Quality engineering | whatever environment claims it, if the platform declares one |
| `uat` | business acceptance | Business | the environment row that claims it, if the platform declares one |
| `main` | the release line | Release approval | never by a merge — a production environment promotes an approved release tag from a lower one |

**`main` is the one branch that surprises people.** Nothing deploys to production because a merge arrived there. A merge into `main` produces a release line, and a production environment promotes an approved release tag from an environment that already runs it — that is the difference between a branch being the trigger and a branch being the record.

**In an estate repository, a push to `main` changes the running cloud.** Its `.github/workflows/apply.yml` applies the changed layers on that push, so a merge into its `main` is an apply and needs the developer's yes for that apply, after its plan is read. Every other repository's `main` only holds what was released.

### How a change moves up

1. Open the worktree set. `spnutils workspace worktree add <NNN>` cuts the workstream's branch, `feat/<nnn>-<subject>`, from `origin/develop` in each repository the workstream's rows name. The set lives at `.worktrees/<NNN>-<subject>/` in the workspace, and the main checkouts stay on `develop`.
2. Commit on the workstream's branch. Every arc of the workstream commits there, by path. A commit on `develop`, `qa`, `uat` or `main` is refused. A commit subject, a pull request title and a pull request body are written for a developer reviewing on GitHub (`RULE.DEVEX.FUNCTION.069` · MUST · skill:spn-devex/deliver): they say what changed for someone using the code (the feature, the behaviour, the upgrade and the proof), in the words of the approach page and the preview, and they name no workstream, arc, row, order or card number. A commit already pushed is not rewritten to fit this.
3. Take `develop`, then push. The branch takes `origin/develop` at the start of each pass (the agent fetches, and rebases where `develop` moved) and again before each push and each pull request, so the pull request merges clean (`RULE.DEVEX.FUNCTION.071` · MUST · skill:spn-devex/deliver). After a rebase the owed tiers run again only where it changed a node's content, as the stamp's content hash says. The agent's push is checked for the offline test tiers of each node it carries and, in a TypeScript repository, for the formatting of every file it adds or changes: the repository's own pinned Prettier runs `--check`, and a failure names the files and `pnpm exec prettier --write <files>`.
4. Open the pull request into `develop`. `spnutils repo pr open` pushes the branch and opens one pull request for the repository, and it stays open for the workstream. At least one approval is required, and new commits dismiss stale approvals. Every check the repository's world requires runs on the pull request, and it cannot merge while one fails.
5. Merge, and let the environment that watches `develop` take it. `spnutils repo pr merge <n>` merges the pull request by the base branch's method, and says whether the base then holds exactly the files that were tested. The environment that watches `develop` is named in the estate's declaration, never in your repository. After the merge, the merging window writes one line into every open workstream whose set holds the repository, naming what changed; a breaking contract change names its cutover, what must land with it and in what order (`RULE.DEVEX.FUNCTION.071` · MUST · skill:spn-devex/deliver).
6. Choose the path, and promote with one command. `spnutils repo promote <to> [--from <branch>]` opens one pull request from `<from>` to `<to>` and merges it by a merge commit once its required checks are met. `<to>` is `qa`, `uat` or `main`, and `--from` is `develop` unless you name another permanent branch below `<to>`. So `develop` to `main` is `repo promote main`; `develop` to `qa` to `main` is `repo promote qa`, then `repo promote main --from qa`; the paths through `uat` run the same way. Quality engineering holds the `qa` gate and the business decides at `uat`, for the teams whose path goes through them. A promotion reruns no check, because its head is a commit that passed its checks on `develop`, and the command checks that the files merged equal that tested commit. A job skips on a pull request into `qa`, `uat` or `main` only where the head is a permanent branch of the same repository; any other head runs every job, and `promotion-source` refuses it, so a green check never stands for jobs that did not run. The agent names the path before it promotes, and asks which branch a change goes to when you have not said, because where a change goes is a release decision and it is the developer's.
7. Cut a release from `main`, and promote the built artifact into production from the environment that proved it. A release is cut only from a clean tree at `origin/main`.
8. Remove the set. `spnutils workspace worktree remove <NNN>` removes the worktree set once the work is on origin.

**A permanent branch takes a merge only from a permanent branch below it, from the one directly above it in a merge down, or from a hotfix, and `main` never from a feature branch — MUST.** The host holds it, not a habit: a required job, `promotion-source`, refuses any other head on a pull request into `qa`, `uat` or `main`, a fork's included, and names `spnutils repo promote`. The path between them is the team's choice at each promotion, no path skips a check, and there is no exception for urgency: an urgent fix takes its own short path, `hotfix/<subject>`, and never a skipped check.

### The protection rules

Protection rules are not conventions a team agrees to follow. They are protection rules the repository host enforces on every branch, applied as state a command converges rather than as a habit somebody remembers.

- Every change **MUST** arrive by pull request, with at least one approval and its code owner's review, and new commits **MUST** dismiss stale approvals. There are no direct pushes.
- Every check the repository's world requires **MUST** pass before a pull request merges. Each check is bound to GitHub Actions, so only a job can meet it, never a status somebody posts. On `develop` and on `main` alike, a feature pull request **MUST** merge only once the checks jobs ran green; the one merge that meets them without running them is a promotion, whose head already passed its checks on `develop`.
- A permanent branch **MUST** take a merge only from a permanent branch below it, from the one directly above it in a merge down, or from a hotfix, each of the same repository, and each promotion goes by the path chosen for it. A required job, `promotion-source`, holds the rule on every pull request: it reads the head from the event and refuses any other head into `qa`, `uat` or `main`, a fork's included, naming `spnutils repo promote`. Into `develop` it passes every head. Which of `qa` and `uat` a change passes through is the developer's release decision.
- Each promotion **MUST** merge by a merge commit, and `main` **MUST** take merge commits from `develop`, `qa`, `uat` or a `hotfix/*`, never from a feature branch.
- A permanent branch **MUST NOT** be deleted or force-pushed.
- A `hotfix/<subject>` **MUST** be cut from `main` for production, or from `uat` or `qa` where only that environment needs the fix, never from `develop`, because `develop` may hold work still in the pipeline. It **MUST** be tested in its own pull request back into the branch it came from, and merged by a merge commit. `spnutils repo backmerge <branch>` **MUST** then merge the fixed branch into each permanent branch below it, in order, down to `develop`, skipping one that already holds the fix. Skip the merge down and the next change promoted from `develop` quietly removes the fix — the outage returns with no sign of why.

**Two access tiers exist, and nothing between them.** `git-admin` grants write access, and may bypass review only by merging a pull request (`bypass_mode: pull_request`), never by pushing; the host records every bypass. `git-dev` grants write access with no bypass at all, for everyone doing ordinary work. **Neither tier bypasses a required check — MUST.** The checks jobs are required on `develop` and on `main` and are never bypassed, except for a promotion whose head already passed them on `develop`. The review bypass stays for a solo merge until beta. A middle tier would be a way to be partly exempt, which is a state nobody can reason about during an incident.

**Each branch carries two rulesets, because a bypass actor reaches every rule in its ruleset.** `<branch>-protection` holds review and the branch rules (on `main`, that only `develop`, `qa`, `uat` and a `hotfix/*` merge into it), and `git-admin` may bypass it by pull request. `<branch>-checks` holds the required checks and has no bypass actor, so a failing check blocks the merge for every caller, administrators included. Review keeps its bypass because GitHub never lets an author approve their own pull request: with one member, a review nobody may bypass would block every merge. A solo merge still arrives by pull request, passes every check and is recorded, and review becomes real the day a second member joins, with no change to any ruleset.

**The agent reads a pull request's failed checks and proposes the fix; the pipeline itself stays agent-free.** A person asks, the agent reads which required check failed and why, and it proposes a change on the workstream's branch for the person to approve. The checks run the same with nobody there, so a red check means the same whoever reads it.

## The delivery path

Every repository carries three files that make its delivery path evidence: what runs on every change, who reviews what, and how a weakness is reported. `spnutils repo agent-sync` writes all three from the repository's world, each whole and only when its content changes; `spnutils workspace agent-sync` writes them in every member. Each lands through a pull request, and lands before `repo create` requires its checks, so no pull request waits on a check that does not exist yet.

| File | Holds |
| --- | --- |
| `.github/workflows/checks.yml` | one job for each check the world requires, `promotion-source` among them, run on a pull request into a permanent branch and on a push to `develop`, and on nothing else; on a pull request into `qa`, `uat` or `main` a job skips only where the head is a permanent branch of the same repository |
| `.github/CODEOWNERS` | `git-dev` owns every path; `git-admin` owns `.github/`, `SECURITY.md` and `spn.devex.repo.json`, the files that decide how code is checked, reviewed and reported |
| `SECURITY.md` | how to report a weakness, what happens next and by when, restating the trust chapter's findings rule |

**A job's id is the name of the check the rulesets require**, so one list per world answers both the workflow and the ruleset.

| Check | What it runs | `APPS` | `INFRA` | `FOUNDATION` | `GENERAL` |
| --- | --- | --- | --- | --- | --- |
| `test` | the stack's tiers that need no running stack: unit and component in TS; `spnutils infra test` in an estate | runs | runs | — | runs where the root declares a `test` script |
| `lint` | each project's check target, which typechecks and lints, in TS; `tofu fmt -check` in an estate | runs | runs where the repository holds modules | — | — |
| `code-scan` | Semgrep CE with its default rules, failing on any finding | runs | — | — | runs |
| `dependency-scan` | OSV-Scanner over every lockfile in the tree | runs | — | — | runs |
| `secret-scan` | TruffleHog over the commits the change adds | runs | runs | runs | runs |
| `stack-scan` | the local stack of the platform the repository pins, then the contract tier, the live integration cases and the journey tier against it, then ZAP's baseline scan of each app the repository ships | runs | — | — | — |
| `cis-scan` | Checkov's Terraform checks, the CIS AWS Foundations Benchmark's among them, over the modules | — | runs where the repository holds modules | — | — |

- **A check that cannot fail is not written — MUST.** A `FOUNDATION` repository holds no code, so it runs only the secret scan. An `INFRA` repository with no modules gets no `lint` and no `cis-scan`, because a check over nothing passes and proves nothing. An `APPS` repository whose platform names none of its apps gets no `stack-scan`, and keeps every other check.
- **A tier that needs a running stack stays out of `test`.** The contract, integration and journey tiers call running servers, so they run in the `stack-scan` job that stands the local stack, before the scan of the running apps.
- **Every action is pinned by its commit and every image by its digest, with its release written beside it — MUST.** A tag can be moved to other code after it was reviewed, and a commit cannot. `spnutils` is installed at a named release. The workflows a repository already runs — a release, a site deploy, an estate's plan and apply — follow the same rule.
- **`SECURITY.md` names a security address only where an organization reaches the repository.** The workspace sweep passes the estate's organization to the members nothing else connects to it.
- **The checks are switched off until the cloud runs them** (`RULE.DEVEX.FUNCTION.070` · MUST · skill:spn-devex/deliver). One switch in `spnutils` holds it for every world. While it is off, `checks.yml` keeps every job and its id and each job is skipped (`if: false`), which meets its required check, so no runner starts and no merge waits. Nothing else moves: the rulesets, `repo create`, `repo promote`, `CODEOWNERS`, `SECURITY.md` and the agent's push check still hold. What is lost meanwhile is the scans on a clean runner and `promotion-source`, so `repo promote` and the agent keep to the promotion path themselves. Turning it on restores every job as written.
- **A plan that enforces no rulesets is named, never hidden.** The files still land and every check still runs and reports, but nothing blocks a merge, so `repo create` names both rulesets as not enforced and the plan as the reason.

### A hotfix takes its own short path

1. Cut `hotfix/<subject>` from the branch that needs the fix: `main` for production, or `uat` or `qa` where only that environment needs it, never `develop`. `spnutils workspace worktree add <NNN> --from <branch>` opens the worktree set on it.
2. Test it in its own pull request back into the branch it came from. The checks workflow runs on it, so every required check of the world runs on a clean runner against the code that is running, stack tiers included.
3. Merge by a merge commit. `main` takes a `hotfix/*` as it takes a promotion from `develop`, `qa` or `uat`, and never a feature branch.
4. Cut the release from `main`, the same way an ordinary release reaches production.
5. Merge down with `spnutils repo backmerge <branch>`, into each permanent branch below the one the fix landed on, in order, down to `develop`, each a pull request merged by a merge commit. A branch that already holds the fix is skipped and said so. The pull request into `develop` runs develop's checks, because the fix beside develop's newer work has not been tested together. A conflict stops the command and comes to the developer.

**Step five is the one people skip.** The agent's push check, on a hotfix branch, reads the range `origin/<base>..HEAD`, where `<base>` is the branch it was cut from. Speed here comes from a smaller batch, never from fewer gates.

### Where each check runs

A check is answered at the first step that can answer it, and every later step reads that answer from the verdict store and runs only what has no verdict, so a change pays for each test file once. The store has three places, and a release counts only verdicts it may: never a teammate's, and never while a key fault is open.

| Step | What runs | Who runs it |
| --- | --- | --- |
| Commit | the typecheck and lint of the projects the change touches; a commit on a permanent branch is refused | the repository's own commit hook, and the agent's hook for the refusal |
| Push | a verdict for the key of every file of the offline test tiers of each node the pushed commits touch, on the tree at the pushed commit, asked of `spnutils repo prove --plan`; and for a TypeScript node, every added or modified file Prettier handles passes the repository's own `prettier --check`; the check never writes, and a refusal names the file and the command that formats it | the agent's hook on its own push |
| Pull request into `develop` | every required check of the repository's world, on a clean runner | GitHub Actions |
| Pull request from a `hotfix/*` back into its source branch | every required check of the world, on a clean runner, against the code that is running | GitHub Actions |
| Back-merge pull request into `develop` | develop's checks | GitHub Actions |
| Promotion | nothing; the pull request's head already passed its checks on `develop` | `spnutils repo promote` |
| Release | the clean tree, the tree at `origin/main`, and the verdict for the shipped key of every owed file: those that exist are reused and the rest run, and the tag records each tier's key, its run and whether it ran or was reused | the release command |

**Which runners carry those checks depends on the repository** (RULE.DEVEX.FUNCTION.104). A platform's application repository runs every workflow job on the build runner pool the platform layer stands in the platform's control account, so its checks spend none of the host's included minutes. Every other repository runs on the host's own runners, and the organization's Actions budget for paid minutes is zero, so a check that would bill stops instead.

## Where a branch deploys, and what promotes

**A repository never states where its code runs.** Each environment in the estate's own declaration states what starts a deployment into it, as data rather than as a convention anybody has to remember:

```jsonc
"environments": [
  { "setup": "dev",  "region": "in", "workload": "NP",
    "hosting": "CLUSTER", "deploy": { "mtype": "BRANCH", "branch": "develop" } },
  { "setup": "live", "region": "in", "workload": "PROD",
    "hosting": "MANAGED", "deploy": { "mtype": "TAG_APPROVAL", "promotesFrom": "in-dev" } }
]
```

**A branch may be claimed by at most one environment in a platform.** Without that limit a single merge would fan out to several places and "what is running where" would stop having an answer. A release tag carries no such limit — one approved release reaches every production region at once. A branch no row claims needs no explanation: it gates without deploying, which is ordinary.

**An artifact is built exactly once, from one commit, and the same content is what reaches production — MUST.** Its identity is a digest, a hash of the artifact itself. Tags are labels put on a digest over time; they never change what the artifact is. Promotion moves the digest forward and never rebuilds it — a rebuild is a different artifact even from the same commit, and a different artifact invalidates every test that ran against the old one.

## The version a repository releases

A repository releases as one version, and every project it holds carries that version — repositories release independently of one another. Any two artifacts carrying the same version were built and tested together.

**The release tag is the only record of the version.** Cutting a release edits no file. In the tree, manifests carry a placeholder version and internal dependencies use the workspace protocol; the release stamps the real number into the published artifact at publish time. A working tree reads as a development version, and a source manifest still holding a real version stops the run before anything is built. A release is cut only from `main`, from a clean tree at `origin/main`, the commit it tags.

### A dataset or a site ships on its own version

**A dataset or a site ships by a bump, a release, a deploy and, when it must, a rollback, and no step of it is a code release** (`RULE.SUPPORT.INFRA.189` · MUST · skill:spn-infra/implement).

1. `spnutils data version bump <code> patch|minor|major` raises the version in `dataset.json`.
2. `spnutils data release <code>` validates it and tags `<code>@x.y.z`; a version is released once.
3. `spnutils infra artifacts deploy --code <code>` puts that version up and moves the pointer. Where the site's estate row keeps majors (`"versions": { "keep": 2 }`), the deploy writes `versions.json` beside the pointer, naming the newest stored version of each kept major, and the site's menu reads it (`RULE.SUPPORT.INFRA.188` · MUST · skill:spn-infra/implement). Nobody writes that file by hand.

**A fix to an older major's docs is made on `release/<major>.x`**, bumped and released there, and deployed by its own version, so the current major's pages are not touched. A site whose row keeps no majors serves its current version alone, and has no older docs to fix.

## What a release candidate is

A release candidate is a build of the version that is not yet released, published so that it can be proved before the release is cut. It is never released to production and never reaches a public host. The release `X.Y.Z` is the approved candidate's exact contents, copied and never rebuilt, and a fix found after a release is the next patch, `X.Y.(Z+1)`, which goes through candidates the same way.

- **A candidate carries a prerelease suffix, `-rc.N` or `-dev.N`.** A candidate made when a branch is promoted to `qa` or `uat` is `X.Y.Z-rc.N`, and each fix after a review is the next number, with the earlier candidates left in place. A candidate built from `develop` while the work is iterated is `X.Y.Z-dev.N`.
- **A package candidate is published with `spnutils apps release --candidate` under the registry tag `next`.** Every releasable package of the repository is published at the candidate version, and `apps release` later publishes the approved candidate as `X.Y.Z` under `latest`. `spnutils infra release <package> --candidate` does the same for an estate package, on the organization's registry pair, and the estate's checks refuse a candidate on a production workload. A repository may pin another repository's candidate while it works, and its own release refuses while any of its pins is still a candidate.
- **A plugin candidate is tagged `vX.Y.Z-rc.N` and published on the `next` channel**, and the release is `vX.Y.Z`. A workspace installs releases by default and opts into `next` to try a candidate: the person writes `pluginChannel` with the value `next` on the `workspace` node of `.spndevex/state.json`, which no command sets.
- **A site or a dataset candidate lives on private hosts only**, from the promotion to `qa` or `uat`. A public link names a release and never a candidate.

**The two suffixes are not yet settled as one rule.** The agreed form is `-rc.N` from the `qa` and `uat` rounds and `-dev.N` from `develop`. In practice the one candidate of a release has so far been published from `develop` as `-dev.N` and released from it, with no `qa` or `uat` round, so a release candidate in the strict sense has not been cut yet. Until a decision names one form, both suffixes are valid and both mean a candidate; neither is released to production.

## A release is proved where it is used

**A release is proved when it is installed where it will be used and tried there, and what was tried is written on the release step of its order** (`RULE.DEVEX.FUNCTION.150` · MUST · skill:spn-devex/deliver). A published version shows only that the release exists. The step's proof names where it was installed, what was run there and what came back.

## Local releases, and the switch-back before anything leaves the machine

**While a workstream iterates, its releases are local, and every local pin goes back to a registry release before anything leaves the machine** (`RULE.DEVEX.FUNCTION.143` · MUST · check:local-pin). While iterating, each producer runs `spnutils apps release --local` and each consumer `spnutils apps pins switch --to local`; a local switch is never committed, and the feature branch's own commits are still pushed for safety around it. Before a push of a branch others build on, a pull request or a merge into `develop` or `main`, a promotion, a deploy or any `--cloud` command, release each producer to the registry in chain order, run `spnutils apps pins switch --to registry` in each consumer, and commit the pins by path. `local-pin` reads the commits that are leaving, `HEAD`'s manifests and lockfile, never the working tree, and refuses a `-local` version or a machine-store path, naming the files and the switch-back. The steps are the `local-release-loop` runbook.

**A plugin has a local release too** (`RULE.DEVEX.FUNCTION.144` · MUST · skill:spn-devex/deliver). `npm run release:plugins -- prepare <version> --local` in the marketplace's worktree stages every plugin at `<version>-local.<n>` into the machine store with only the touched suites run, commits and tags nothing, and `spnutils workspace agent-sync --local` installs the newest build; a plain `agent-sync` puts the published plugins back.

**A command-line build is installed from the store, and put back from the registry, by one command each** (`RULE.DEVEX.FUNCTION.145` · MUST · skill:spn-devex/deliver). A global install applies no overrides, so `spnutils store install <package> <version>` installs a local tool build with its lockstep set, and `spnutils store install <package> --registry` puts the release back.

**A release is cut from the set's own release checkout** (`RULE.DEVEX.WORKSPACE.780` · MUST · skill:spn-devex/deliver). `spnutils workspace worktree add <number> --release <repo> [--on develop]` adds `<repo>-release` on a detached HEAD at a fresh `origin/main` or `origin/develop`; the release runs there, and a main checkout is never switched for it.

## Runbooks

The moments that deliver a change are runbooks, the construct Operate states, shaped by `refs/devex/workspace/docs/templates/runbook/runbook-template.md`. **A runbook orders the steps and names the command, the rule and the check for each, and it states no rule of its own.** Each page is owned by the plugin that fills its release step.

| Moment | Runbook | Stage | What it orders |
| --- | --- | --- | --- |
| Commit and push | `refs/runbooks/commit-and-push.md` | deliver | gates on the tree, commit by path, one push from the typed command |
| Pull request and merge | `refs/runbooks/pr-and-merge.md` | deliver | the switch-back, the final phase's full run, name the repository and head, compare the files with the tested commit, merge on green |
| Candidate and release with consumer proof | `candidate-and-release` | deliver | the release checkout, the go, symbols, the final phase's full run, the switch-back, dry run, a candidate proved by a consumer, the release |
| Local-release loop | `local-release-loop` | deliver | a local release, the consumers' switch to it, the touched tests, then the registry release and the switch-back before anything leaves the machine |
| Milestone | `refs/runbooks/milestone.md` | build | stamp rows, a log note, a progress line, one warm line; called by the three above and by a close |
| Helper order | `refs/runbooks/helper-order.md` | build | the brief from a plan part, its template and limits, the report folded |
| Challenge round | `refs/runbooks/challenge-round.md` | ideate | the problem first, fresh lenses, then the draft cut |

The moments of a window, a handover and a close among them, are in the workspace chapter. The other stages' moments are pages too, each in the `refs/runbooks/` of the plugin that fills it: ideate at the door (`door`, `organization`, `first-product-kickoff`); ideate (`proposal-reply`, `challenge-round`, `recording-a-decision`, `industry-brief`, `offer-and-readings`, `review-before-build`, `design-language-round`, `surface-review-walk`); build (`read-and-record`, `new-module-or-app`, `contract-step`, `helper-rules`, `folding-a-report`, `correction`); test (`proof-run`, `stamping-rows`); measure (`report-refresh`); deliver (`site-refresh-deploy`); operate (`incident-response`). `spn-devex runbook show <id>` prints one.

A raw `gh pr create`, a bare `git push` or a publish is a step taken outside its runbook. The checks that read the typed call refuse some of them; a call inside a script is not read, so a script that ships a change follows the same runbook step for step.

**A step a runbook names is run with the runbook's own command, in its written form** (`RULE.DEVEX.WORKSPACE.776` · MUST · check:runbook-form). Print it with `spn-devex runbook show <id>` and run it as written: each placeholder filled, the flags long (`--repo`, never `-R`) and in the step's order. The form's named parts are written as written; other options the command accepts may follow. Where the workspace's allow list holds a form of the command, the runbook writes that same form. Never invent a command or a variant for a step a runbook covers; a step whose command cannot run as written, or that names none, is raised with the developer. The hook refuses a `spnutils repo pr open` or `spnutils repo pr merge` whose named parts are not written as written, naming the form, the runbook and step, and the allow rule; a promotion, a merge down and a `git push` are not held. A merge is `spnutils repo pr merge <n>`, by the agent under the developer's grant, `spnutils repo pr merge:*`, once green (`RULE.DEVEX.WORKSPACE.775` · MUST · check:runbook-form).

**A flow with rules runs through `spnutils`, a single local git step runs as `git`, `gh` is for reading, and AWS is touched only through `spnutils infra`** (`RULE.DEVEX.FUNCTION.146` · MUST · check:runbook-form). A pull request opened or merged, a promotion, a merge down, a release and `repo create` each name the repository and the head from the checkout, wait for the checks and prove the tested commit's files. A raw `gh pr create`, `gh pr merge` or `aws` is refused whatever its options, naming the `spnutils` form; a commit, a push of a workstream's branch, a fetch or a rebase runs as plain `git`.

## The boundary

**Deliver publishes; it does not operate.** Watching what you shipped is `operate`.
