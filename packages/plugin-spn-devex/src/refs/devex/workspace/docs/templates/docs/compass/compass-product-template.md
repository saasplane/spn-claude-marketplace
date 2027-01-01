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
        "seen": "ddce7d2a"
      }
    ]
  },
  "agentInstructions": "Before writing. Collect the addresses of the product from where they are kept, for each environment, and open each one. Sign in to each local app with the sample account you name.\n\nWho reads it. A builder, on the team or at a partner, who needs an address now: a repository, an app, a dashboard, a store. They open the page several times a day, look for one link and leave. Nobody reads it. So a name must be found in a second, and every link must open the right place.\n\nChoosing a block. On the local tab the apps are a table, since each one carries the accounts that sign in to it. On every other tab they are doors in a grid, since they are what people come for. Sites and stores are tables over the full width. The links to the code and to the releases are two short lists side by side.\n\nDelivery. What is the same everywhere: the repositories and their runs on one side, the releases and the packages on the other.\n\nThe tabs. What differs between environments stands in tabs, one for each environment, in the same order inside each: Apps where there are any, Artifacts, Resources, Observability, and Start on the local tab. Leave out a part an environment does not have.\n\nApps. Each has its name, linked, and one line that says who it is for. On the local tab that is a row of the table, with the sample account's address and then the person and the organization. An app with more accounts takes a row for each, its name and its line on the first row alone. On every other tab it is a door. Say once under the table where the password for these accounts is set, and never the password. A live tab names no account. Too thin: Studio, web app. Right: Studio, where teachers and school leads run their workshops. Sign in as: the lead of a school with eleven teachers.\n\nArtifacts. A row for each site and set of data: name, kind, address. Resources. A row for each store: name, kind, endpoint, console. Observability. Links to the dashboards, and on the local tab the inbox where codes for signing up arrive. Start. One line that says how to bring it up.\n\nWhat never stands here. No secret, no password, no value of a setting and no count of them: a store of secrets is a link to its console and nothing else. No region, size or price, since the page shows those by itself. For real people's accounts, say only that they sign in with their own.\n\nThe page's head. The page opens with a head of its own above the first heading. The title is the product's name, then Compass. The description is one plain sentence of at most 160 characters that says what is true for the reader, with no figure and no slogan. The summary is one paragraph: what the page is, why somebody would read it, and how it runs. The head also names the product by its code. Do not repeat any of them under the first heading.\n\nBefore saving. Click every link once more, in every tab, and sign in with every account you name. Leave no placeholder.",
  "page": {
    "id": "template-compass-product",
    "title": "Compass of a product",
    "description": "Use it for the page that holds every address of one product: its code, apps, sites, stores and dashboards.",
    "keywords": [
      "compass",
      "addresses",
      "links",
      "product",
      "environments"
    ]
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § Compass
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->

## Delivery

::::columns{count=2}
:::col
**Code**

- [{repository}]({full URL of the repository})
- [{Actions}]({full URL of its workflow runs})
:::
:::col
**Releases**

- [{Releases}]({full URL of the releases})
- [{Packages}]({full URL of the packages})
:::
::::

::::::tabs{look=switch group=compass}
:::::tab[Local]

### Apps

| App | Who it is for | Sign in as | Person |
| --- | --- | --- | --- |
| [{App}]({full URL of the app on the local domain}) | {One line: who it is for.} | `{sample account's address}` | {Person, organization} |
|  |  | `{the app's next sample account}` | {Person, organization} |

{One line under the table: where the sample accounts' password is set. Never the password.}

### Artifacts

| Artifact | Kind | Address |
| --- | --- | --- |
| [{Site}]({full URL}) | Site | `{address}` |
| {Dataset} | Dataset | `{repository/dataset}` |

### Resources

| Resource | Kind | Endpoint | Console |
| --- | --- | --- | --- |
| {Database} | {kind} | `{endpoint}` | [Open]({full URL of its console}) |
| {Secret store} | Secrets | | [Open]({full URL of its console}) |

### Observability

- [{Inbox}]({full URL})

### Start

> [!TIP] Start
> To bring it up, ask the agent.

:::::
:::::tab[Live]

### Apps

:::items{view=grid}
- [**{App}**]({full URL of the app}) — {One line: who it is for.}
:::

Real people sign in with their own accounts. This page never shows a credential for Live.

### Artifacts

| Artifact | Kind | Address |
| --- | --- | --- |
| [{Site}]({full URL}) | Site | `{address}` |

### Resources

| Resource | Kind | Endpoint | Console |
| --- | --- | --- | --- |
| {Database} | {kind} | `{endpoint}` | [Open]({full URL of its console}) |

### Observability

- [{Dashboard}]({full URL})

:::::
::::::
