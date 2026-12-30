<!-- spn:plugin
{
  "id": "surface-review-walk",
  "type": "RUNBOOK",
  "title": "Walk the pages of a running site or app",
  "stage": "ideate",
  "owner": "spn-surface",
  "version": 1,
  "triggers": [
    "the pages of a running site or app are reviewed",
    "a surface review is asked for"
  ],
  "steps": [
    {
      "id": "build",
      "do": "Build the site or app as a static build; hot reload is for iteration only",
      "command": null,
      "rule": "RULE.DEVEX.WORKSPACE.753"
    },
    {
      "id": "walk",
      "do": "Walk every page of the review's list in a headless browser",
      "command": "spn-devex docs page look",
      "rule": null
    },
    {
      "id": "findings",
      "do": "Write each finding with the page and the rule it breaks",
      "command": null,
      "rule": null
    },
    {
      "id": "fix",
      "do": "Fix, rebuild and walk again until the list is clean",
      "command": null,
      "rule": null
    }
  ],
  "doneWhen": {
    "check": null,
    "artifact": "The walk's page list shows no error and every finding is closed."
  },
  "blocking": false,
  "trust": false,
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/01-lifecycle/runbooks/surface-review-walk.md",
        "section": null,
        "seen": "7612875b"
      }
    ]
  }
}
-->

# Walk the pages of a running site or app

`Runbook: ideate · spn-surface · v1`

A review of pages that exist, walked on a static build.

## Trigger

A site or an app is running and its pages are to be reviewed against their design language.

## Steps

1. Build the site or app once as a static build; long passes never run on hot reload.
2. Walk every page of the review's list, in light and in dark, and read the console and the failed requests.
3. Write each finding with its page and the rule it breaks.
4. Fix, rebuild and walk again until the list is clean.

## Done when

No check reads this yet. The walk's page list shows no error and every finding is closed.

## Why

A walk on hot reload sees a page that changes under it. A static build is the same page for the whole pass.
