<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/docs/compass/compass-product-template.md",
        "section": null,
        "seen": "0e3ca492"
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
        "heading": "Delivery",
        "required": true,
        "note": "Above the environment switch: it does not change by environment. Short link lists side by side, in `::::columns{count=2}`: the repositories and their actions, then the releases and the packages."
      },
      {
        "heading": "Apps",
        "required": false,
        "note": "Inside each environment's tab. Doors, `:::items{view=grid}`: the app's title as the link, one line saying who it is for, its full address as the third line. Local tabs list an app's sample accounts under it, each a line `Sign in as: …`; a Live tab shows no sign-in."
      },
      {
        "heading": "Artifacts",
        "required": false,
        "note": "Inside each tab. One full-width table of the product's sites and datasets: name, kind, address."
      },
      {
        "heading": "Resources",
        "required": false,
        "note": "Inside each tab. One full-width table, a row for each store the estate stands for the product, secret and parameter stores included: its endpoint and its console link. A secret or parameter store carries its console only, never a name, a value or a count."
      },
      {
        "heading": "Observability",
        "required": false,
        "note": "Inside each tab. A short list of links: the dashboards on a cloud tab, the inbox where sign-up codes land on Local."
      },
      {
        "heading": "Start",
        "required": false,
        "note": "Inside the Local tab only. One callout: to bring it up, ask the agent."
      }
    ]
  },
  "page": {
    "id": "{{product-code}}-compass",
    "type": "WORKSPACE_COMPASS",
    "product": "{{the product's code, as the workspace's products file writes it}}",
    "title": "{{Product}} Compass",
    "description": "{{One plain sentence of at most 160 characters: where every address of the product is.}}"
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § Compass
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- ONE PRODUCT'S COMPASS: the file `docs/<product's page>/compass.md`, a child of the product's page. The head below names the product by its code. -->

## Delivery
<!-- ABOVE THE SWITCH. What does not change by environment stands here, before the tabs. Short lists side by side. -->

::::columns{count=2}
:::col
**Code**

- [{{repository}}]({{full URL of the repository}})
- [{{Actions}}]({{full URL of its workflow runs}})
:::
:::col
**Releases**

- [{{Releases}}]({{full URL of the releases}})
- [{{Packages}}]({{full URL of the packages}})
:::
::::

<!-- THE SWITCH. One tabs block, its look a switch, one tab for each environment the estate declares for the product (Local, Dev, Live …). Every section below sits inside a tab.
     A tab named for a setup of the estate (Dev, Live) becomes that environment's tab, `Live · IN`: the build opens it on its facts and
     makes a tab for each declared environment the file writes none for. Never type a region, a size or a hosting. -->

::::::tabs{look=switch group=compass}
:::::tab[Local]

### Apps
<!-- DOORS: the main places of the product. One door for each app. A sample account is a line nested under its door, written `Label: value`: `Sign in as: …`.
     The build refuses a nested line with no colon. -->

:::items{view=grid}
- [**{{App}}**]({{full URL of the app on the local domain}}) — {{One line: who it is for.}}
  - Sign in as: `{{sample account's address}}` · {{Person, organization}}
:::

{{One line under the doors: where the sample accounts' password is set. Never the password.}}

### Artifacts
<!-- FULL TABLE: a long list with columns. Each site and dataset of the product. -->

| Artifact | Kind | Address |
| --- | --- | --- |
| [{{Site}}]({{full URL}}) | Site | `{{address}}` |
| {{Dataset}} | Dataset | `{{repository/dataset}}` |

### Resources
<!-- FULL TABLE: the stores the estate stands here. A store of secrets or parameters has a console link and no endpoint; nothing names a secret, shows its value or counts them. -->

| Resource | Kind | Endpoint | Console |
| --- | --- | --- | --- |
| {{Database}} | {{kind}} | `{{endpoint}}` | [Open]({{full URL of its console}}) |
| {{Secret store}} | Secrets | | [Open]({{full URL of its console}}) |

### Observability
<!-- A SHORT LIST of links. -->

- [{{Inbox}}]({{full URL}})

### Start
<!-- A CALLOUT, on the Local tab only. -->

> [!TIP] Start
> To bring it up, ask the agent.

:::::
:::::tab[Live]

### Apps

:::items{view=grid}
- [**{{App}}**]({{full URL of the app}}) — {{One line: who it is for.}}
:::

Real people sign in with their own accounts. This page never shows a credential for Live.

### Artifacts

| Artifact | Kind | Address |
| --- | --- | --- |
| [{{Site}}]({{full URL}}) | Site | `{{address}}` |

### Resources

| Resource | Kind | Endpoint | Console |
| --- | --- | --- | --- |
| {{Database}} | {{kind}} | `{{endpoint}}` | [Open]({{full URL of its console}}) |

### Observability

- [{{Dashboard}}]({{full URL}})

:::::
::::::
