<!-- spn:plugin
{
  "id": "candidate-and-release",
  "type": "RUNBOOK",
  "title": "Cut a candidate and release with consumer proof",
  "stage": "deliver",
  "owner": "spn-apps",
  "version": 10,
  "changedIn": "0.187.0",
  "triggers": [
    "the developer gives the go for a release",
    "a candidate is due before a release"
  ],
  "steps": [
    {
      "id": "checkout",
      "do": "Open the release checkout in the workstream's set, at a fresh origin/main, or origin/develop for a candidate; the release runs there",
      "command": "spnutils workspace worktree add <number> --release <repo> [--on develop]",
      "rule": "RULE.DEVEX.WORKSPACE.780"
    },
    {
      "id": "go",
      "do": "Confirm the developer's go for the release, and for a major in particular",
      "command": null,
      "rule": "RULE.DEVEX.FUNCTION.067"
    },
    {
      "id": "symbols",
      "do": "Generate the symbols for each node before the dry run, since the dry run does not",
      "command": "spnutils apps gen-symbols",
      "rule": null
    },
    {
      "id": "showcase",
      "do": "For every design-system unit or prop added in the release, confirm the showcase has a case that shows it",
      "command": null,
      "rule": "RULE.SUPPORT.SURFACE.408"
    },
    {
      "id": "review",
      "do": "Run the change reviewer on the batch; ready needs the review report and a passing proof",
      "command": null,
      "rule": "RULE.DEVEX.AGENT.206"
    },
    {
      "id": "full-run",
      "cut": "registry",
      "do": "The final phase has opened on the developer's last review, and this repository's affected full run is green and newer than its last commit",
      "command": null,
      "rule": "RULE.DEVEX.WORKSPACE.777"
    },
    {
      "id": "switch-back",
      "cut": "registry",
      "do": "Before the first push or publish, every pin of this repository names a registry release: each producer released in chain order, then the pins switched back and committed by path",
      "command": "spnutils apps pins switch --to registry",
      "rule": "RULE.DEVEX.FUNCTION.143"
    },
    {
      "id": "dry-run",
      "cut": "registry",
      "do": "Run the release as a dry run and read what it would publish",
      "command": "spnutils apps release <version> --dry-run",
      "rule": "RULE.DEVEX.FUNCTION.075"
    },
    {
      "id": "candidate",
      "cut": "registry",
      "do": "Publish a candidate and prove it in a consumer that pins it",
      "command": "spnutils apps release --candidate",
      "rule": null
    },
    {
      "id": "approval",
      "cut": "registry",
      "do": "A release is an outside change: the developer's approval comes first, the release goes on the ledger from the command's own success line, and a claim of released is checked against it",
      "command": null,
      "rule": "RULE.DEVEX.AGENT.218"
    },
    {
      "id": "promote",
      "cut": "registry",
      "do": "Promote develop to main, the branch a release is cut from, by one pull request (one a rung where the round went through qa or uat), its files compared with the tested commit and merged by a merge commit",
      "command": "gh pr create --repo <org>/<repo> --base main --head develop",
      "rule": "RULE.DEVEX.FUNCTION.066"
    },
    {
      "id": "promote-merge",
      "cut": "registry",
      "do": "Merge the promotion once its checks are green and `git diff --stat <tested-commit> origin/develop` prints nothing",
      "command": "gh pr merge <n> --repo <org>/<repo> --merge --admin",
      "rule": "RULE.DEVEX.WORKSPACE.775"
    },
    {
      "id": "release",
      "cut": "registry",
      "do": "Release the version the go names, with NX_DAEMON=false",
      "command": "NX_DAEMON=false spnutils apps release <version> --approved",
      "rule": null
    },
    {
      "id": "local-release",
      "cut": "local",
      "do": "On a local cut, build the lockstep set into the machine store; it stages, and tags, publishes and promotes nothing",
      "command": "spnutils apps release <version> --local",
      "rule": "RULE.DEVEX.FUNCTION.143"
    },
    {
      "id": "store-install",
      "cut": "local",
      "do": "On a local cut, install the command-line build globally from the store, then read its version",
      "command": "spnutils store install <package> <version>",
      "rule": "RULE.DEVEX.FUNCTION.145"
    },
    {
      "id": "artifact",
      "do": "Check every package published at one version and none is empty",
      "command": null,
      "rule": null
    },
    {
      "id": "milestone",
      "do": "Log the milestone",
      "command": null,
      "rule": "RULE.DEVEX.WORKSPACE.275"
    },
    {
      "id": "remove-checkout",
      "do": "Remove the release checkout once its commits are on origin; the rest of the set stays",
      "command": "spnutils workspace worktree remove <number> --release <repo>",
      "rule": "RULE.DEVEX.WORKSPACE.780"
    }
  ],
  "doneWhen": {
    "check": null,
    "artifact": "the published packages, each at the one version and none empty"
  },
  "blocking": true,
  "trust": true,
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/01-lifecycle/runbooks/candidate-and-release.md",
        "section": null,
        "seen": "7b3e9c86"
      }
    ]
  }
}
-->

# Cut a candidate and release with consumer proof

`Runbook: deliver · spn-apps · v10`

A release publishes every releasable project together, after a candidate has been proved by a consumer that pins it. The stack supplies the commands; this page orders the steps. An estate package is released by the `spn-infra` plugin's own release skill.

## Trigger

The developer has said go for a release, or a candidate is due before one. A major version waits for the developer's go and the check `release-go` refuses it without.

## Steps

1. Open the release checkout with `spnutils workspace worktree add <number> --release <repo>`, adding `--on develop` for a candidate; every step below runs in `<repo>-release` (RULE.DEVEX.WORKSPACE.780).
2. Confirm the go. Never begin a release the developer has not asked for.
3. Run `spnutils apps gen-symbols` per node before anything publishes.
4. For a design-system unit or prop the release adds, find its showcase case, and add the case before the dry run where there is none: a unit joins the showcase, and a prop is shown by a case.
5. Run the change reviewer on the batch before the dry run; ready needs the review report and a passing proof.
6. *Registry cut.* Check the final phase: it opened on the developer's last review, and this repository's affected full run is green and newer than its last commit (RULE.DEVEX.WORKSPACE.777, RULE.DEVEX.WORKSPACE.778). While the developer still reviews, a release is local, `spnutils apps release --local`, as [the local-release loop](local-release-loop.md) writes it.
7. *Registry cut.* Switch back before the first push or publish: each producer this repository pins is released to the registry first, in chain order, then `spnutils apps pins switch --to registry` runs here and the pins are committed by path. A local switch is never committed (RULE.DEVEX.FUNCTION.143).
8. *Registry cut.* Run `spnutils apps release <version> --dry-run` and read what it would publish.
9. *Registry cut.* Publish a candidate with `spnutils apps release --candidate`, which writes `X.Y.Z-dev.N` from `develop` or `X.Y.Z-rc.N` from a `qa` or `uat` round under the registry tag `next`, and prove it in a consumer that pins it. [What a candidate is](../05-deliver.md#what-a-release-candidate-is) states both forms.
10. *Registry cut.* A release is an outside change: the developer's approval comes first, the release goes on the ledger from the command's own success line, and a claim of released is checked against it.
11. *Registry cut.* Promote `develop` to `main` by one pull request, since a release is cut from `main`: `gh pr create --repo <org>/<repo> --base main --head develop`, then once its checks are green and `git diff --stat <tested-commit> origin/develop` prints nothing, `gh pr merge <n> --repo <org>/<repo> --merge --admin`. A round through `qa` or `uat` is one pull request a rung, each merged before the next opens ([pr-and-merge](pr-and-merge.md)). The promotion runs as `gh`, never through a `spnutils` wrapper (RULE.DEVEX.FUNCTION.146).
12. *Registry cut.* Release with `NX_DAEMON=false spnutils apps release <version> --approved`, the version the go names; the daemon hangs the build.

**A local cut** (`--local`, RULE.DEVEX.FUNCTION.143) runs steps 1 to 5, then two of its own in place of 6 to 12, which are the registry cut's: `spnutils apps release <version> --local` builds the lockstep set into the machine store, and `spnutils store install <package> <version>` installs a command-line build globally, its version then read. A dry run refuses `--local`, so step 8 never runs on a local cut, and the checklist raised at a local cut marks steps 6 to 12 as not this cut.

13. Look at what was published: every package at one version, none empty.
14. Log the [milestone](milestone.md).
15. Remove the release checkout with `spnutils workspace worktree remove <number> --release <repo>` once its commits are on origin. It is refused while the checkout holds an uncommitted change or a commit no origin branch holds, and the rest of the set stays.

Never `npm publish` or `pnpm publish`; `publish-lockstep` refuses both.

## Done when

`release-go` reads the go, `local-pin` refuses a push or a promotion whose commits pin a local build, `publish-lockstep` reads the publishing, and `plugin-landed` reads a plugin release. No check reads the published artifact for emptiness or for one version across packages yet.

## Why

SPNHiring 1.10.0 was half published on 12-21. `apps release` publishes package by package, `gen-symbols` failed after six, and the dry run had not run the step that failed. The book says every releasable project publishes together or none does; step 2 is how the tool is brought to that.

The developer, 12-22: "why agent missed showcase for units updates and went for release". Step 3 is the answer: a unit or prop added in the release has its showcase case before the dry run, and not after the release. The rule is [RULE.SUPPORT.SURFACE.408](../../../02-support/03-surface/05-delivery/02-showcase/01-common/01-showcase.md).

The developer, 12-29: "for workstreams full runs should always run after last review before closing such we can iterate faaster?". Steps 6 and 7 are the answer: a release waits for the final phase's full run, and nothing it pushes names a local build.
