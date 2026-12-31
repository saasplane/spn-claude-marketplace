<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/docs/compass/compass-organization-template.md",
        "section": null,
        "seen": "2cb6cf86"
      }
    ]
  },
  "template": {
    "pages": [
      "DOCS_SEAT_COMPASS"
    ],
    "head": "TOPIC",
    "rail": false,
    "sections": [
      {
        "heading": "Accounts and tools",
        "required": true,
        "note": "Above the environment switch. Doors, `:::items{view=grid}`: one door for each tool the organization uses, with its full address. The build adds the estate providers' doors before them: cloud sign-in, source control, email and domains."
      },
      {
        "heading": "Repositories",
        "required": true,
        "note": "Above the switch. One full-width table: repository, product, role."
      },
      {
        "heading": "Product Compasses",
        "required": false,
        "note": "Above the switch. A short list of links, one for each product's Compass, laid side by side in `::::columns{count=2}`."
      },
      {
        "heading": "Artifacts",
        "required": false,
        "note": "Inside each environment's tab. One full-width table of the organization's sites and datasets: name, kind, address."
      },
      {
        "heading": "Resources",
        "required": false,
        "note": "Inside each tab. One small full-width table of the organization's own stores, secret and parameter stores included, as console links only: never a name, a value or a count."
      },
      {
        "heading": "Observability",
        "required": false,
        "note": "Inside each tab. A short list of links."
      },
      {
        "heading": "Start",
        "required": false,
        "note": "Inside the Local tab only. One callout: to bring it up, ask the agent. A Live tab shows no sign-in."
      }
    ]
  },
  "page": {
    "id": "{{org-code}}-compass",
    "type": "WORKSPACE_COMPASS",
    "title": "{{Organization}} Compass",
    "description": "{{One plain sentence of at most 160 characters: where every address of the organization is.}}"
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § Compass
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- THE ORGANIZATION'S COMPASS: the file `docs/02-constructs/compass.md`, a root entry beside Concept. -->

## Accounts and tools
<!-- ABOVE THE SWITCH. What does not change by environment stands here, before the tabs. DOORS: the main places.
     Write the tools only. The build adds the doors of the estate's providers (cloud sign-in, source control, email, domains). -->

:::items{view=grid}
- [**{{Tool}}**]({{full URL}}) — {{One line: what the organization uses it for.}}
:::

## Repositories
<!-- FULL TABLE: a long list with columns. -->

| Repository | Product | Role |
| --- | --- | --- |
| [{{repository}}]({{full URL}}) | {{Product}} | {{TEAM}} team: {{what it holds}} |

## Product Compasses
<!-- SHORT LINK LISTS side by side. Plain names, with no link, until the product has its Compass. -->

::::columns{count=2}
:::col
- [{{Product}}]({{its Compass}})
:::
:::col
- [{{Product}}]({{its Compass}})
:::
::::

<!-- THE SWITCH. One tabs block, its look a switch, one tab for each environment (Local, Live …). Every section below sits inside a tab.
     A tab named for a setup of the estate (Dev, Live) becomes that environment's tab, `Live · IN`: the build opens it on its facts and
     makes a tab for each declared environment the file writes none for. Never type a region, a size or a hosting. -->

::::::tabs{look=switch group=compass}
:::::tab[Local]

### Artifacts
<!-- FULL TABLE: sites and datasets together. -->

| Artifact | Kind | Address |
| --- | --- | --- |
| [{{Site}}]({{full URL}}) | Site | `{{address}}` |
| {{Dataset}} | Dataset | `{{repository/dataset}}` |

### Resources
<!-- FULL TABLE: the organization's own stores. A store of secrets or parameters is a console link and nothing else. -->

| Resource | Kind | Console |
| --- | --- | --- |
| {{Store}} | {{kind}} | [Open]({{full URL of its console}}) |

### Observability

- [{{Link}}]({{full URL}})

### Start
<!-- A CALLOUT, on the Local tab only. -->

> [!TIP] Start
> To bring it up, ask the agent.

:::::
:::::tab[Live]

### Artifacts

| Artifact | Kind | Address |
| --- | --- | --- |
| [{{Site}}]({{full URL}}) | Site | `{{address}}` |

### Resources

| Resource | Kind | Console |
| --- | --- | --- |
| {{Store}} | {{kind}} | [Open]({{full URL of its console}}) |

### Observability

- [{{Link}}]({{full URL}})

Real people sign in with their own accounts. This page never shows a credential for Live.

:::::
::::::
