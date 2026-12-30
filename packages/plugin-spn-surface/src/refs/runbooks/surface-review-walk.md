<!-- spn:plugin
{
  "id": "surface-review-walk",
  "type": "RUNBOOK",
  "title": "Walk the pages of a running site or app",
  "stage": "ideate",
  "owner": "spn-surface",
  "version": 2,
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
      "id": "report",
      "do": "Report the findings, and change no page the developer has seen until the developer decides",
      "command": null,
      "rule": null
    },
    {
      "id": "fix",
      "do": "Fix the findings the developer accepts, rebuild and walk again until each is closed",
      "command": null,
      "rule": null
    }
  ],
  "doneWhen": {
    "check": null,
    "artifact": "The walk's page list shows no error, and every finding is fixed or declined by the developer."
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
        "seen": "d357ecad"
      }
    ]
  }
}
-->

# Walk the pages of a running site or app

`Runbook: ideate · spn-surface · v2`

A review of pages that exist, walked on a static build.

## Trigger

A site or an app is running and its pages are to be reviewed against their design language.

## Steps

1. Build the site or app once as a static build; long passes never run on hot reload.
2. Walk every page of the review's list, in light and in dark, and read the console and the failed requests.
3. Write each finding with its page and the rule it breaks.
4. Report the findings. A review cuts, moves and rewrites nothing on a page the developer has seen: the developer decides which findings are fixed.
5. Fix the findings the developer accepts, rebuild and walk again until each is closed.

## Done when

No check reads this yet. The walk's page list shows no error, and every finding is fixed or declined by the developer.

## Why

A walk on hot reload sees a page that changes under it. A static build is the same page for the whole pass.

On 12-30 a review pass fixed what it found by cutting sections, drawings and hero heights the developer had approved, and all of it had to be restored.
