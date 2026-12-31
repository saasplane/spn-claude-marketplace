<!-- spn:plugin
{
  "id": "surface-review-walk",
  "type": "RUNBOOK",
  "title": "Running Page Walk",
  "stage": "ideate",
  "owner": "spn-surface",
  "version": 3,
  "triggers": [
    "the pages of a running site or app are reviewed",
    "a surface review is asked for",
    "a page is about to be given to the developer for review"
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
      "do": "Review every page of the list in a headless browser, at each width and in both themes",
      "command": "spnutils apps surface review [urls...] [--site <code>]",
      "rule": "RULE.SUPPORT.SURFACE.720"
    },
    {
      "id": "eyes",
      "do": "Have a reader who did not build the pages look at them, signed in where the app asks for it",
      "command": null,
      "rule": "RULE.DEVEX.AGENT.239"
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
        "seen": "413ca07b"
      }
    ]
  }
}
-->

# Running Page Walk

`Runbook: ideate · spn-surface · v3`

A review of pages that exist, walked on a static build.

## Trigger

A site or an app is running and its pages are to be reviewed against their design language, or a page the agent built is about to be given to the developer for review.

## Steps

1. Build the site or app once as a static build; long passes never run on hot reload.
2. Review every page of the list with `spnutils apps surface review [urls...] [--site <code>]`: each page at 390, 1440 and 2560 pixels, and dark at 1440, with its console and its failed requests read. For a site drawn from data, `--site` takes the home, one page of each type and the edge cases, since pages of one type are drawn alike.
3. A reader who did not build the pages then looks at the captures and at the running pages, signed in where the app asks for it. After a fix, look at the fixed page and at a second page of its type. On a marketing site, a reader who knows nothing of the product also walks every drawn page, pictures included, and says what they would get, which words meant nothing to them, and which sections repeat another.
4. Write each finding with its page and the rule it breaks.
5. Report the findings. A review cuts, moves and rewrites nothing on a page the developer has seen: the developer decides which findings are fixed.
6. Fix the findings the developer accepts, rebuild and walk again until each is closed.

## Done when

No check reads this yet. The walk's page list shows no error, and every finding is fixed or declined by the developer.

## Why

A walk on hot reload sees a page that changes under it. A static build is the same page for the whole pass.

On 12-30 a review pass fixed what it found by cutting sections, drawings and hero heights the developer had approved, and all of it had to be restored.
