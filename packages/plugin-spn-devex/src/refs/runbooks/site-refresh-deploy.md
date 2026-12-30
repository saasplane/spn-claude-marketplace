<!-- spn:plugin
{
  "id": "site-refresh-deploy",
  "type": "RUNBOOK",
  "title": "Refresh and deploy a site",
  "stage": "deliver",
  "owner": "spn-devex",
  "version": 2,
  "triggers": [
    "a derived site's source changed",
    "a site is to be deployed to a level"
  ],
  "steps": [
    {
      "id": "refresh",
      "do": "Rewrite each derived site's records from the source its settings name",
      "command": "spnutils data site refresh [code]",
      "rule": null
    },
    {
      "id": "check",
      "do": "Check the datasets and sites, a derived site's freshness among them",
      "command": "spnutils data validate",
      "rule": null
    },
    {
      "id": "commit",
      "do": "Commit the site's folder with the source change",
      "command": null,
      "rule": null
    },
    {
      "id": "deploy",
      "do": "Deploy the site and the datasets it names to a level, once the change is approved",
      "command": "spnutils infra artifacts deploy [spc] [env] --level <level> --code <code>",
      "rule": null
    }
  ],
  "doneWhen": {
    "check": null,
    "artifact": "spnutils data validate is clean, and the level's pointer names the version deployed."
  },
  "blocking": false,
  "trust": false,
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/01-lifecycle/runbooks/site-refresh-deploy.md",
        "section": null,
        "seen": "5470239d"
      }
    ]
  }
}
-->

# Refresh and deploy a site

`Runbook: deliver · spn-devex · v2`

A site is the viewer and its datasets: nothing is built. A Docs or a Surface site's records are refreshed from its source and committed, and a deploy copies the site's datasets to a level.

## Trigger

A derived site's source changed, the docs folder or the design language its settings name, or a site is to reach a level.

## Steps

1. Run `spnutils data site refresh [code]`. It writes nothing where no source changed. A one-page edit still rebuilds every page; it asks git about that page alone, every other page's commit time being kept from the last run, so refresh after you commit and the dates are the ones a full refresh writes.
2. Run `spnutils data validate` and read every finding; it refuses a derived site whose sources changed since its refresh.
3. Commit `data/sites/<code>/` with the source change.
4. Run `spnutils infra artifacts deploy [spc] [env] --level <level> --code <code>` when the change is approved; a deploy outside the laptop is an outside change and waits for approval.

## Done when

No check reads this yet. `spnutils data validate` is clean, and the level's pointer names the version deployed.

## Why

A site deployed from stale records shows a reader pages its source no longer says. The check finds it first.
