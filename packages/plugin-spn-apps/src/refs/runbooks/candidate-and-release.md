<!-- spn:plugin
{
  "id": "candidate-and-release",
  "type": "RUNBOOK",
  "title": "Cut a candidate and release with consumer proof",
  "stage": "deliver",
  "owner": "spn-apps",
  "version": 5,
  "triggers": [
    "the developer gives the go for a release",
    "a candidate is due before a release"
  ],
  "steps": [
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
        "seen": "e337ecc6"
      }
    ]
  }
}
-->

# Cut a candidate and release with consumer proof

`Runbook: deliver · spn-apps · v5`

A release publishes every releasable project together, after a candidate has been proved by a consumer that pins it. The stack supplies the commands; this page orders the steps. An estate package is released by the `spn-infra` plugin's own release skill.

## Trigger

The developer has said go for a release, or a candidate is due before one. A major version waits for the developer's go and the check `release-go` refuses it without.

## Steps

1. Confirm the go. Never begin a release the developer has not asked for.
2. Run `spnutils apps gen-symbols` per node before anything publishes.
3. For a design-system unit or prop the release adds, find its showcase case, and add the case before the dry run where there is none: a unit joins the showcase, and a prop is shown by a case.
4. Run the change reviewer on the batch before the dry run; ready needs the review report and a passing proof.
5. Run `spnutils apps release <version> --dry-run` and read what it would publish.
6. Publish a candidate with `spnutils apps release --candidate`, which writes `X.Y.Z-dev.N` from `develop` or `X.Y.Z-rc.N` from a `qa` or `uat` round under the registry tag `next`, and prove it in a consumer that pins it. [What a candidate is](../05-deliver.md#what-a-release-candidate-is) states both forms.
7. A release is an outside change: the developer's approval comes first, the release goes on the ledger from the command's own success line, and a claim of released is checked against it.
8. Promote `develop` to `main` with `spnutils repo promote main`, adding `--from <branch>` where the round went through `qa` or `uat` and `--dry-run` to see it first, since a release is cut from `main`.
9. Release with `NX_DAEMON=false spnutils apps release <version> --approved`, the version the go names; the daemon hangs the build.
10. Look at what was published: every package at one version, none empty.
11. Log the [milestone](milestone.md).

Never `npm publish` or `pnpm publish`; `publish-lockstep` refuses both.

## Done when

`release-go` reads the go, `publish-lockstep` reads the publishing, and `plugin-landed` reads a plugin release. No check reads the published artifact for emptiness or for one version across packages yet.

## Why

SPNHiring 1.10.0 was half published on 12-21. `apps release` publishes package by package, `gen-symbols` failed after six, and the dry run had not run the step that failed. The book says every releasable project publishes together or none does; step 2 is how the tool is brought to that.

The developer, 12-22: "why agent missed showcase for units updates and went for release". Step 3 is the answer: a unit or prop added in the release has its showcase case before the dry run, and not after the release. The rule is [RULE.SUPPORT.SURFACE.408](../../../02-support/03-surface/05-delivery/02-showcase/01-common/01-showcase.md).
