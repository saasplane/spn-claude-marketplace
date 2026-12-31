---
name: release
description: Publish this repository's releasable projects, in lockstep, through `apps release`. Use when the developer asks to cut, ship, or publish a release, or to preview what one would do before running it. Not for releasing a single package — the scope is always the repository — and not for an estate package, which is the `spn-infra` plugin's own `release` skill.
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

# release — publish the repository, in lockstep

**Read `refs/devex/workspace/workstream.md` (spn-devex) before acting.** It holds the loop this skill runs inside: how a prompt is read, where a new ask goes, what a prompt does while work runs, and how a reply closes.

`apps release` is a repository-scoped command. It never takes a package: every releasable
project in the repository publishes together, at one version, or none of them do
(`DEC.SUPPORT.APPS.034`, `DEC.SUPPORT.APPS.118`). Asking it for one project is refused by name — the CLI says so
rather than pretending the option exists.

## When to reach for it, and when not

| The ask is… | Then… |
| --- | --- |
| cut/ship/publish a release, or "what would a release do right now" | this skill |
| release just this one package | **refused by the command itself** — say why, and point at what actually publishes: the whole repository, together |
| hand a change to the next repository while the developer reviews | `spnutils apps release --local`, which packs the lockstep set into the machine store, then `spnutils apps pins switch --to local` in each consumer; a local switch is never committed (`RULE.DEVEX.FUNCTION.131` · MUST · skill:spn-devex/deliver). The steps are the `local-release-loop` runbook |
| stage a build without publishing, to inspect it | `--dry-run` below |
| push, open a pull request, merge, promote, deploy or run a `--cloud` command while a consumer pins a local build | release each producer to the registry in chain order first, then `spnutils apps pins switch --to registry` in each consumer and commit the pins; `local-pin` refuses the act while the commits name a `-local` version or a store path (`RULE.DEVEX.FUNCTION.143` · MUST · check:local-pin) |
| publish an estate package (`infra-platform-*`, a module, an organization node) | hand off to the `spn-infra` plugin's `release` skill — same shape, a different command, a different registry rule |
| the developer has not said yes to publishing yet | run `--dry-run` and show the result; never pass `-y`/`--approved` on your own judgment — that flag exists so the developer's yes travels with the command instead of stopping at a prompt you cannot see |

**When the registry release runs.** In a workstream, the registry release is a step of the go's final phase: after the developer's last review and the repository's affected full run, in chain order, cut from the set's release checkout, `spnutils workspace worktree add <number> --release <repo>` (`RULE.DEVEX.WORKSPACE.777` · MUST · check:test-run) (`RULE.DEVEX.WORKSPACE.780` · MUST · skill:spn-devex/deliver). Until then every release is local.

**A release is proved where it is used.** Install it where it will be used, try it there, and write on the release step of its order where it was installed, what was run and what came back. A green pipeline and a published version show only that the release exists (`RULE.DEVEX.FUNCTION.150` · MUST · skill:spn-devex/deliver).

## What one release does, in order

1. **Reads the version.** Named on the command line, or read from the newest release tag and
   incremented — see *Naming the version* below.
2. **Runs the gates** on every releasable project, cheapest first so a failure stops the run
   early: derived artifacts are fresh (a diff after regenerating is the finding), structural
   conformance passes, build, lint and format are green, tests pass at the tier that proves the
   change (the count is reported, not the colour), and the seat the change touched says what is
   now true. Never report a gate you did not run, and never infer one from another.
   A gate failure stops here: nothing is stamped, nothing is committed, nothing is tagged,
   nothing is published.
3. **Stamps the version into the built artifact**, after the gates pass and before anything
   ships. The stamp lands in what gets published, never in the source tree — source keeps a
   placeholder, which is what lockstep is for (`DEC.SUPPORT.APPS.034`): there is no version bump
   to review in a diff, because there is nothing to bump.
4. **Commits and tags** the release at that version.
5. **Publishes** every releasable project to the organization's registry pair (public/private,
   routed by each package's declared scope) — always the real registry. A local build goes
   to the machine store with `--local` instead, and is never a release.

What it leaves behind: a commit and a tag in this repository's history, published packages at
the org's registry, and source manifests unchanged — still at the placeholder, exactly as they
were before the release ran (`DEC.SUPPORT.APPS.045`).

## What must be true before you run it — a clean tree, first

A release is cut only from `main`, from a clean tree at `origin/main`, the commit it tags. The
release tag is the only record of the version, so cutting a release edits no file. The release
itself runs the same gates with no agent in it; the agent reads a failed check and proposes the
fix, and runs the release command only when asked.

**`apps release` stages the whole tree before it commits — `git add -A`, not a scoped add.**
Anything uncommitted anywhere in the repository, not only in what you meant to release, gets
swept into the release commit. This is the finding that costs somebody an afternoon: a second
session's half-finished edit, sitting uncommitted in a sibling package, becomes part of a
release neither session asked for.

So before running anything but `--dry-run`:

- `git status` — the tree is clean, or you know exactly what every uncommitted change is and
  that it belongs in this release.
- No other session holds uncommitted work in this repository. If you cannot be sure, ask rather
  than assume the tree is yours alone.
- No source manifest carries a hand-typed real version. `DEC.SUPPORT.APPS.045` makes this an explicit
  refusal — a manifest still holding a real version fails the run before anything is built —
  but catching it yourself first is cheaper than a failed gate run.

## Naming the version

`spnutils apps release [version]` — the argument is an explicit semver, typed by the developer.
**Naming the version is the developer's call, not yours to infer.**

Omit it and the command reads the newest release tag in this repository and increments it. That
is a real default, not a placeholder — but "newest" is read at the moment the command runs, and
another session may have moved that tag since you last looked. Omitting the version is a bet
that nobody else released in between. When precision matters — and it always does for a number
that gets tagged and published — check `git tag` for what "newest" actually is right now, or ask
the developer what version they mean, rather than letting the command guess silently.

## What a dry run proves, and what it does not

```text
spnutils apps release --dry-run
```

Runs every gate and the stamp, then stops — no commit, no tag, no publish. It proves the code
builds, checks, and tests clean across every releasable project, and that the version resolves
to something sane. It does **not** prove the publish itself will succeed — registry auth, a
version already present at the registry (which refuses, immutably — a fix is a new version,
never a re-publish), or anything network-shaped is still unproven until the real run reaches
that step. A green dry run is permission to show the developer a preview, not a claim that the
real release cannot fail.

`--json` emits the release State on stdout — reach for it when you need to read exactly what a
run (dry or real) reported, rather than parsing table output by eye.

## When it fails partway

A gate failure fails clean — before step 3, nothing was written anywhere. A failure after the
stamp is the case to slow down for: check `git log` and `git tag` for whether the commit and tag
actually landed, and check the registry for whether the version published, before deciding what
to do next. **Do not just re-run the command.** A re-run stages the tree again with `git add -A`,
and if a tag for that version already exists, the version is already spent — a version already
present at the registry refuses rather than overwrites, and a tag is not retagged. Read what
actually completed, report it to the developer plainly, and let them decide whether the fix is
retrying the publish step, cutting a new version, or cleaning up a partial tag by hand.

## The rules this step holds

<!-- Generated by the plugins build from `spn-devex/src/refs/rules.json`. Change the book, never these lines. -->

- **Before each local release, the provider runs the selective loop over what it touched** (`RULE.SUPPORT.APPS.363` · MUST · skill:spn-apps/release)
- **After a switch to a local build, the consumer checks what the change can reach** (`RULE.SUPPORT.APPS.364` · MUST · skill:spn-apps/release)
- **Before a real release, the dependents' check runs, and never every app** (`RULE.SUPPORT.APPS.365` · MUST · skill:spn-apps/release)
- **Journeys run only at the end, and browser walks of the changed pages stand in while work is under way** (`RULE.SUPPORT.APPS.366` · MUST · skill:spn-apps/release)
