<!-- spn:plugin
{
  "id": "site-regenerate-publish",
  "type": "RUNBOOK",
  "title": "Regenerate and publish a site",
  "stage": "deliver",
  "owner": "spn-devex",
  "version": 1,
  "triggers": [
    "a site's source changed",
    "a site is to be published"
  ],
  "steps": [
    {
      "id": "gen",
      "do": "Build each site and dataset from its sources",
      "command": "spnutils artifacts gen [code]",
      "rule": null
    },
    {
      "id": "check",
      "do": "Check everything the build refuses, and each built file a hand edit changed",
      "command": "spnutils artifacts check [code]",
      "rule": null
    },
    {
      "id": "data",
      "do": "Check the datasets and sites the build reads",
      "command": "spnutils data check",
      "rule": null
    },
    {
      "id": "plan",
      "do": "Plan the publish and read it",
      "command": "spnutils artifacts publish [code]",
      "rule": null
    },
    {
      "id": "publish",
      "do": "Publish the stamped bundle once the plan reads right",
      "command": null,
      "rule": null
    }
  ],
  "doneWhen": {
    "check": null,
    "artifact": "The check is clean and the published bundle carries its stamp."
  },
  "blocking": false,
  "trust": false,
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/01-lifecycle/runbooks/site-regenerate-publish.md",
        "section": null,
        "seen": "2c9c5cec"
      }
    ]
  }
}
-->

# Regenerate and publish a site

`Runbook: deliver · spn-devex · v1`

A site and its datasets are built from their sources, checked, and published as a stamped bundle.

## Trigger

A repository's sites and datasets are built from what it holds; nothing built is committed.

## Steps

1. Run `spnutils artifacts gen [code]`.
2. Run `spnutils artifacts check [code]` and read every finding.
3. Run `spnutils data check`.
4. Run `spnutils artifacts publish [code]` as a plan and read it.
5. Publish the stamped bundle when the plan reads right; a publish is an outside change and waits for approval.

## Done when

No check reads this yet. The check is clean and the published bundle carries its stamp.

## Why

A site published with a dead link or an empty section is found by a reader. The check finds it first.
