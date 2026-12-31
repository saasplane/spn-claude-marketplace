---
name: deliver
description: How a change reaches a running setup - the delivery path and the branch targets, what must be true before a release, what a version means, what is never part of the payload, and how a cloud layer is planned and applied. Use when publishing a package, cutting a release, promoting a change, opening a pull request, or judging whether work is releasable. Stack-agnostic; the domain plugin supplies the release commands and lifecycle bins.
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

# deliver — what must be true before it ships

**Read [`refs/devex/workspace/workstream.md`](../../refs/devex/workspace/workstream.md) before acting.** It holds the loop this skill runs inside: how a prompt is read, where a new ask goes, what a prompt does while work runs, and how a reply closes.

**When a release ships and the repository lists a changelog site, read [`refs/devex/workspace/artifacts.md`](../../refs/devex/workspace/artifacts.md).** Its CHANGELOG step holds the release page this release adds.

**A release is a claim that the artifact and its sources agree.** Everything below exists to make that claim true rather than hopeful.

## The gates, in order

1. **Derived artifacts are fresh.** Regenerate everything a generator owns, then prove nothing changed. **A diff here is the finding.** It means either generated output was hand-edited or a generator was never re-run — and both mean the artifact about to ship disagrees with its source.
2. **Structural conformance passes.** Every project still is what its manifest says it is.
3. **Build, lint, and format are green** for what is being released, at the scope that is being released.
4. **Every owed test file has a verdict for its key** — `spnutils repo prove --plan` reports nothing to run, and the counts are reported, ran and reused, not the color. A release is proven when every owed file of every owed tier has a verdict for the exact key it ships; the verdicts live in the machine's cache, the team's notes and the cloud's store, and a release never counts a teammate's.
5. **The doc seat the change touched says what is now true.** A status that reads *implemented* for something in progress is the failure this gate exists to catch.

**When the release runs, and what it is.** While a workstream iterates with the developer, a release is local: `spnutils apps release --local` in the producer, `spnutils apps pins switch --to local` in each consumer, a plugin by `npm run release:plugins -- prepare <version> --local` and `spnutils workspace agent-sync --local`, a tool by `spnutils store install <package> <version>`; only the touched projects' tests run (`RULE.DEVEX.FUNCTION.144` · MUST · skill:spn-devex/deliver) (`RULE.DEVEX.FUNCTION.145` · MUST · skill:spn-devex/deliver). The registry release comes once, in the go's final phase, after the developer's last review and the affected full run (`RULE.DEVEX.WORKSPACE.777` · MUST · check:test-run). Before anything leaves the machine, a push others build on, a pull request or merge into `develop` or `main`, a promotion, a deploy or a `--cloud` command, each producer is released to the registry in chain order, each consumer runs `spnutils apps pins switch --to registry`, and the pins are committed by path; a local switch is never committed (`RULE.DEVEX.FUNCTION.143` · MUST · check:local-pin). The steps are the `local-release-loop` runbook.

Run the gates cheapest-first so a failure stops the run early. **Never report a gate you did not run**, and never infer one from another.

**When a pull request's checks fail, the agent reads the failed checks and proposes the fix; the pipeline itself stays agent-free.** The gates above run in the pipeline with no agent in it. The agent reads each failed check after the run, names the cause, and proposes the change, which goes through the same gates again.

## What the version means

- **The agent names the version from the change and writes it, with the reason, on the release before its approval** (`workstream release plan`; in the old shape, in the arc's log before the go)**.** The Delivery page shows the same line, and the developer reads it there and may overrule it. That line carries the version and the reason. A constraint tightened, a removed or renamed export or asset entry, a required member or config key added, or a discriminator's meaning changed is major. An optional member, a vocabulary extended or a new export is minor. A fix behind an unchanged surface is patch.
- **Additive changes are additive.** New optional fields, new enum values, new methods — these do not break a consumer and are versioned accordingly.
- **A breaking change is a planned, versioned event with a migration path.** It is never a silent edit, and it is the headline of the release rather than a line in it.
- **A surface reduction is breaking even when nothing in the estate imports it.** Publishing puts the surface outside the estate's knowledge, so "no internal consumer" is not evidence of no consumer. What is not published (behind the underscore marker, or outside a declared asset entry) carries no version obligation and may change in a patch.
- **A repository releases as one version, and every project in it carries it,** so two artifacts on the same number were built and tested together. A consuming repository pins a published version rather than tracking a range, and the version lives only in the release tag, never in source.
- **Set the version from the release process, never by hand.** A hand-edited version is a claim nobody checked.
- **What ships is what was built.** Publishing from a working tree that differs from what was verified defeats every gate above it.

## What travels with the package

A published package carries the artifacts that describe it. Generate them at build, so they sit inside the same archive as the code they describe, and therefore cannot drift from their own version. That property is what the rule exists for: an artifact that shipped separately would be a claim about a version rather than a fact of it.

## What is never part of it

- **Secrets, credentials, and internal host names.** Local development values are still values that should not leave the machine.
- **Scratch artifacts** — logs, dumps, screenshots, probe scripts, temporary files.
- **Status-tracking documents.** Progress belongs in the tracker and the history, never in files that ship.
- **Anything a consumer cannot act on** — a reference to a repository they do not have, or a path that only resolves in a full workspace.

## Promotion

A change reaches a running setup by moving through setups, not by being rebuilt for each one. The artifact promoted is the artifact tested; configuration differs per setup, the build does not. Where a setup needs different behavior, that is configuration read at runtime — never a separate build.

## Branches, promotion and releases

- **A workstream commits on `feat/<nnn>-<subject>` (`fix/<nnn>-<subject>` for a fix change) in its worktree set, and one pull request per repository carries it into `develop`.** A commit on `develop`, `qa`, `uat` or `main` is refused, and the branch takes `origin/develop` at the start of each pass and again before each push and each pull request, rebasing where `develop` moved.
- **A commit subject, a pull request title and a pull request body are written for a developer reviewing on GitHub** (`RULE.DEVEX.FUNCTION.069` · MUST · skill:spn-devex/deliver). They say what changed for someone using the code, in the words the workstream's pages use, and name no workstream, change, order or decision number. A commit already pushed is not rewritten to fit this.
- **Each check runs at the first step that can run it.** The push check asks `spnutils repo prove --plan` for the offline tiers and passes only when nothing is left to run; the stack tiers run on the pull request into `develop`; a promotion reruns nothing.
- **The path to `main` is chosen at each promotion** with `spnutils repo promote <to> [--from <branch>]`, one pull request a rung, a merge commit each time. A flow with rules runs through `spnutils`: a pull request is `spnutils repo pr open` and `spnutils repo pr merge <n>`, a single local git step runs as `git`, `gh` is for reading, and AWS is touched only through `spnutils infra`, so a raw `gh pr create`, `gh pr merge` or `aws` is refused (RULE.DEVEX.FUNCTION.146). `main` takes merges from `develop`, `qa`, `uat` or a `hotfix/*`, never from a feature branch. A required job, `promotion-source`, refuses any other head into `qa`, `uat` or `main`, a fork's included, and names a pull request from the permanent branch below as the way in. The agent names the path and asks which branch a change goes to when the developer has not said.
- **A fix takes its own path.** `hotfix/<subject>` is cut from `main`, `uat` or `qa`, never `develop`, is tested in its own pull request back into its source, and `spnutils repo backmerge <branch>` merges it down to `develop`, one pull request a branch (`main → uat → qa → develop`), each merged by a merge commit.
- **A release is cut only from `main`,** from a clean tree at `origin/main`.
- **A red required check is fixed, never bypassed.** The checks ruleset has no bypass actor, so nobody merges past a failing check, administrators included.

## A cloud layer, and a branch's path to it

**The environment layer is cloud only.** The machine is one environment, so no local form exists and targeting it locally is refused by name. A cloud change asks the developer each time, in alpha and after: in alpha an apply, a cloud reset or teardown, and a push to spn-infra's main wait for the developer's approval, asked each time. Read the plan before any apply, and never hand-run `tofu apply` or `tofu destroy`; the CLI's own doors are the only way.

## Lenses

Wear `refs/devex/agent/lenses/infra.md` and `refs/devex/agent/lenses/partner.md` — the release gates are where a surface reduction or an unversioned break is caught last and cheapest.

## Finish

Report: which gates ran with their actual output, what version was produced, what changed for a consumer, and — where anything breaks — the migration path in the same message. A release note that omits a breaking change is worse than no release note.

## The rules this step holds

<!-- Generated by the plugins build from `spn-devex/src/refs/rules.json`. Change the book, never these lines. -->

- **Each domain earns one plugin, and a stack or a cloud is a folder inside it** (`RULE.DEVEX.AGENT.015` · MUST · skill:spn-devex/deliver)
- **The tool that changed the wiring owes the handover** (`RULE.DEVEX.AGENT.057` · MUST · skill:spn-devex/deliver)
- **The sitting that changed the wiring finishes it before it hands anything on** (`RULE.DEVEX.AGENT.059` · MUST · skill:spn-devex/deliver)
- **A plugin release that changes a shape the agent writes or keeps ships a migration for it** (`RULE.DEVEX.AGENT.094` · MUST · skill:spn-devex/deliver)
- **A version names what is published, never what you are working on** (`RULE.DEVEX.AGENT.129` · MUST · skill:spn-devex/deliver)
- **The tool is released before the plugins are synced** (`RULE.DEVEX.AGENT.135` · MUST · skill:spn-devex/deliver)
- **A plugins release that changes the ideate skill, the panel or the card grammar runs the fixed proposal cases first, and does not ship on a failed one** (`RULE.DEVEX.AGENT.169` · MUST · skill:spn-devex/deliver)
- **The set is five plugins, and `spn-product` is loaded in every world beside `spn-devex`** (`RULE.DEVEX.AGENT.189` · MUST · skill:spn-devex/deliver)
- **`spnutils repo promote <to> [--from <branch>]` moves a change up** (`RULE.DEVEX.FUNCTION.066` · MUST · skill:spn-devex/deliver)
- **A release is cut only from `main`** (`RULE.DEVEX.FUNCTION.067` · MUST · skill:spn-devex/deliver)
- **A commit subject, a pull request title and a pull request body are written for a developer reviewing on GitHub** (`RULE.DEVEX.FUNCTION.069` · MUST · skill:spn-devex/deliver)
- **The checks are switched off until the cloud runs them** (`RULE.DEVEX.FUNCTION.070` · MUST · skill:spn-devex/deliver)
- **A `hotfix/<subject>` is cut from `main` for production, or from `uat` or `qa` where only that environment needs the fix, never from `develop`. It merges by a pull request back into the branch it came from, and `spnutils repo backmerge <branch>` then merges it into each permanent branch below that one, in order, down to `develop`** (`RULE.DEVEX.FUNCTION.072` · MUST · skill:spn-devex/deliver)
- **Nothing lands in a person's own agent settings** (`RULE.DEVEX.FUNCTION.073` · MUST · skill:spn-devex/deliver)
- **A check that cannot fail is not written** (`RULE.DEVEX.FUNCTION.074` · MUST · skill:spn-devex/deliver)
- **Every action is pinned by its commit and every image by its digest, with its release written beside it** (`RULE.DEVEX.FUNCTION.075` · MUST · skill:spn-devex/deliver)
- **The workflows a repository already runs follow the same pinning rule** (`RULE.DEVEX.FUNCTION.076` · MUST · skill:spn-devex/deliver)
- **A platform's repository runs its checks on the platform's own build runners** (`RULE.DEVEX.FUNCTION.104` · MUST · skill:spn-devex/deliver)
- **A local release goes to the machine store and never to a registry** (`RULE.DEVEX.FUNCTION.131` · MUST · skill:spn-devex/deliver)
- **The machine store is `~/.saasplane/state/store/<org>/<kind>/<name>/<version>/`, one store for each organization** (`RULE.DEVEX.FUNCTION.132` · MUST · skill:spn-devex/deliver)
- **A local pin lives only in the working tree** (`RULE.DEVEX.FUNCTION.133` · MUST · skill:spn-devex/deliver)
- **Five guards keep a local build out of everything that ships** (`RULE.DEVEX.FUNCTION.134` · MUST · skill:spn-devex/deliver)
- **The book names the stack's operations, and each stack's adapter implements them** (`RULE.DEVEX.FUNCTION.135` · MUST · skill:spn-devex/deliver)
- **The store drops a build as work moves on, and never one a tree points into** (`RULE.DEVEX.FUNCTION.136` · MUST · skill:spn-devex/deliver)
- **A plugin has a local release too** (`RULE.DEVEX.FUNCTION.144` · MUST · skill:spn-devex/deliver)
- **A command-line build is installed from the store, and put back from the registry, by one command each** (`RULE.DEVEX.FUNCTION.145` · MUST · skill:spn-devex/deliver)
- **A release is proved when it is installed where it will be used and tried there, and what was tried is written on the release step of its order** (`RULE.DEVEX.FUNCTION.150` · MUST · skill:spn-devex/deliver)
- **A rename lands in one Support major with its move guide, with no alias and no old spelling kept** (`RULE.DEVEX.UTILS.572` · MUST · skill:spn-devex/deliver)
- **spnutils and the plugin ship on their own trains, so a change to a file both read ships in the tool first and in the plugins after it** (`RULE.DEVEX.WORKSPACE.343` · MUST · skill:spn-devex/deliver)
- **A bundle is stamped `X.Y.Z-dev.N` on develop, `X.Y.Z-rc.N` for each qa or uat round, and `X.Y.Z` at release, and the release is the candidate copied and never rebuilt** (`RULE.DEVEX.WORKSPACE.655` · MUST · skill:spn-devex/deliver)
- **A pull request is previewed as a bundle, privately, and the preview goes with the request** (`RULE.DEVEX.WORKSPACE.659` · MUST · skill:spn-devex/deliver)
- **Repositories in one workspace work together without a release, by a local release and a local pin** (`RULE.DEVEX.WORKSPACE.674` · MUST · skill:spn-devex/deliver)
- **A candidate stamps its verdict key into each package it publishes, and a release publishes the candidate whose key matches** (`RULE.DEVEX.WORKSPACE.682` · MUST · skill:spn-devex/deliver)
- **The foundation's changelog is the standard's changes** (`RULE.DEVEX.WORKSPACE.731` · MUST · skill:spn-devex/deliver)
- **Every commit and pull request carries the session's signature, and a commit is made by path** (`RULE.DEVEX.WORKSPACE.756` · MUST · skill:spn-devex/deliver)
- **Some files are never committed, and a few habits keep a commit whole** (`RULE.DEVEX.WORKSPACE.757` · MUST · skill:spn-devex/deliver)
- **A pull request lands only after every pull request it depends on has landed** (`RULE.DEVEX.WORKSPACE.759` · MUST · skill:spn-devex/deliver)
- **A release is cut from `<repo>-release`, the set's own release checkout** (`RULE.DEVEX.WORKSPACE.780` · MUST · skill:spn-devex/deliver)
- **The plugin plans and approves a release, and `ship` only calls `spnutils` in chain order** (`RULE.DEVEX.WORKSPACE.794` · MUST · skill:spn-devex/deliver)
- **The renames land in one plugin release with the book, the runbooks and the hooks, and no alias answers** (`RULE.DEVEX.WORKSPACE.796` · MUST · skill:spn-devex/deliver)
- **Your `.claude/settings.json` is never staged, committed or edited, and a worktree is made only by its command** (`RULE.DEVEX.WORKSPACE.804` · MUST · skill:spn-devex/deliver)
