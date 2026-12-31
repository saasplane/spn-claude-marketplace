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
        "seen": "230c68f6"
      }
    ]
  },
  "agentInstructions": "Before writing. Collect the addresses from where they are kept, and open each one signed in as a member of the team. Leave out one that does not open, or that no one could say what it is for.\n\nWho reads it. A builder, on the team or at a partner, who needs an address now: a repository, an app, a dashboard, a store. They open the page several times a day, look for one link and leave. Nobody reads it. So a name must be found in a second, and every link must open the right place.\n\nChoosing a block. The few places everybody uses are doors in a grid, each with one line. A long list with the same facts for each is a table over the full width. Two short lists stand side by side.\n\nAccounts and tools. One door for each tool the organization uses, with what it is used for in one line. The sign-ins for the cloud, the code, email and domains are added for you, so leave them out. Too thin: Figma, design. Right: Figma, where the studio's screens are drawn before they are built.\n\nRepositories. A row each: its name, linked, the product it belongs to, and which team looks after it and what it holds.\n\nProduct Compasses. A link to the same page of each product. A product without one is a plain name.\n\nThe tabs. What differs between environments stands in tabs, one for each environment, in the same order inside each: Apps where there are any, Artifacts, Resources, Observability, and Start on the local tab. Leave out a part an environment does not have.\n\nArtifacts. A row for each site and each set of data: name, kind, address. Resources. A row for each store of the organization's own, with a link to its console. Observability. Links to the dashboards and logs. Start. One line that says how to bring it up.\n\nWhat never stands here. No secret, no password, no value of a setting and no count of them: a store of secrets is a link to its console and nothing else. No region, size or price, since the page shows those by itself. For real people's accounts, say only that they sign in with their own.\n\nThe page's head. The page opens with a head of its own above the first heading. The title is the organization's name, then Compass. The description is one plain sentence of at most 160 characters that says what is true for the reader, with no figure and no slogan. The summary is one paragraph: what the page is, why somebody would read it, and how it runs. Do not repeat any of them under the first heading.\n\nBefore saving. Click every link once more, in every tab. Leave no placeholder.",
  "page": {
    "id": "template-compass-organization",
    "title": "Compass of an organization",
    "description": "Use it for the page that holds every address of an organization: its tools, repositories, stores and dashboards.",
    "keywords": [
      "compass",
      "addresses",
      "links",
      "organization",
      "environments"
    ]
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § Compass
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->

## Accounts and tools

:::items{view=grid}
- [**{Tool}**]({full URL}) — {One line: what the organization uses it for.}
:::

## Repositories

| Repository | Product | Role |
| --- | --- | --- |
| [{repository}]({full URL}) | {Product} | {TEAM} team: {what it holds} |

## Product Compasses

::::columns{count=2}
:::col
- [{Product}]({its Compass})
:::
:::col
- [{Product}]({its Compass})
:::
::::

::::::tabs{look=switch group=compass}
:::::tab[Local]

### Artifacts

| Artifact | Kind | Address |
| --- | --- | --- |
| [{Site}]({full URL}) | Site | `{address}` |
| {Dataset} | Dataset | `{repository/dataset}` |

### Resources

| Resource | Kind | Console |
| --- | --- | --- |
| {Store} | {kind} | [Open]({full URL of its console}) |

### Observability

- [{Link}]({full URL})

### Start

> [!TIP] Start
> To bring it up, ask the agent.

:::::
:::::tab[Live]

### Artifacts

| Artifact | Kind | Address |
| --- | --- | --- |
| [{Site}]({full URL}) | Site | `{address}` |

### Resources

| Resource | Kind | Console |
| --- | --- | --- |
| {Store} | {kind} | [Open]({full URL of its console}) |

### Observability

- [{Link}]({full URL})

Real people sign in with their own accounts. This page never shows a credential for Live.

:::::
::::::
