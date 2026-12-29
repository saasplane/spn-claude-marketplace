<!-- spn:plugin
{
  "id": "candidate-and-release",
  "type": "RUNBOOK",
  "title": "Cut a candidate and release with consumer proof",
  "stage": "deliver",
  "owner": "spn-apps",
  "version": 8,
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
      "do": "The final phase has opened on the developer's last review, and this repository's affected full run is green and newer than its last commit",
      "command": null,
      "rule": "RULE.DEVEX.WORKSPACE.777"
    },
    {
      "id": "switch-back",
      "do": "Before the first push or publish, every pin of this repository names a registry release: each producer released in chain order, then the pins switched back and committed by path",
      "command": "spnutils apps pins switch --to registry",
      "rule": "RULE.DEVEX.FUNCTION.143"
    },
    {
      "id": "dry-run",
      "do": "Run the release as a dry run and read what it would publish",
      "command": "spnutils apps release <version> --dry-run",
      "rule": "RULE.DEVEX.FUNCTION.075"
    },
    {
      "id": "candidate",
      "do": "Publish a candidate and prove it in a consumer that pins it",
      "command": "spnutils apps release --candidate",
      "rule": null
    },
    {
      "id": "approval",
      "do": "A release is an outside change: the developer's approval comes first, the release goes on the ledger from the command's own success line, and a claim of released is checked against it",
      "command": null,
      "rule": "RULE.DEVEX.AGENT.218"
    },
    {
      "id": "promote",
      "do": "Promote develop to main, the branch a release is cut from, with --from naming qa or uat where the round went through one",
      "command": "spnutils repo promote main [--from <branch>] [--dry-run]",
      "rule": "RULE.DEVEX.FUNCTION.066"
    },
    {
      "id": "release",
      "do": "Release the version the go names, with NX_DAEMON=false",
      "command": "NX_DAEMON=false spnutils apps release <version> --approved",
      "rule": null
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
        "seen": "0fdae3a1"
      }
    ]
  }
}
-->

# Cut a candidate and release with consumer proof

`Runbook: deliver · spn-apps · v8`

A release publishes every releasable project together, after a candidate has been proved by a consumer that pins it. The stack supplies the commands; this page orders the steps. An estate package is released by the `spn-infra` plugin's own release skill.

## Trigger

The developer has said go for a release, or a candidate is due before one. A major version waits for the developer's go and the check `release-go` refuses it without.

## Steps

1. Open the release checkout with `spnutils workspace worktree add <number> --release <repo>`, adding `--on develop` for a candidate; every step below runs in `<repo>-release` (RULE.DEVEX.WORKSPACE.780).
2. Confirm the go. Never begin a release the developer has not asked for.
3. Run `spnutils apps gen-symbols` per node before anything publishes.
4. For a design-system unit or prop the release adds, find its showcase case, and add the case before the dry run where there is none: a unit joins the showcase, and a prop is shown by a case.
5. Run the change reviewer on the batch before the dry run; ready needs the review report and a passing proof.
6. Check the final phase: it opened on the developer's last review, and this repository's affected full run is green and newer than its last commit (RULE.DEVEX.WORKSPACE.777, RULE.DEVEX.WORKSPACE.778). While the developer still reviews, a release is local, `spnutils apps release --local`, as [the local-release loop](local-release-loop.md) writes it.
7. Switch back before the first push or publish: each producer this repository pins is released to the registry first, in chain order, then `spnutils apps pins switch --to registry` runs here and the pins are committed by path. A local switch is never committed (RULE.DEVEX.FUNCTION.143).
8. Run `spnutils apps release <version> --dry-run` and read what it would publish.
9. Publish a candidate with `spnutils apps release --candidate`, which writes `X.Y.Z-dev.N` from `develop` or `X.Y.Z-rc.N` from a `qa` or `uat` round under the registry tag `next`, and prove it in a consumer that pins it. [What a candidate is](../05-deliver.md#what-a-release-candidate-is) states both forms.
10. A release is an outside change: the developer's approval comes first, the release goes on the ledger from the command's own success line, and a claim of released is checked against it.
11. Promote `develop` to `main` with `spnutils repo promote main`, adding `--from <branch>` where the round went through `qa` or `uat` and `--dry-run` to see it first, since a release is cut from `main`.
12. Release with `NX_DAEMON=false spnutils apps release <version> --approved`, the version the go names; the daemon hangs the build.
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
