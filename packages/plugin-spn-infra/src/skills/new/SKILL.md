---
name: new
description: Stand up a new estate node or a new estate repository with spnutils infra scaffold - choosing the type, placing it, and knowing what its manifest must carry. Use when an estate repo must be minted, when an organization or platform node is needed, or when a platform needs a new lifecycle module package. Not for changing an existing node's declaration (implement skill) and not for publishing one (release skill).
---
<!-- spn:plugin
{
  "type": "SKILL",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/02-constructs/01-devex/03-agent/02-skills.md",
        "seen": "24100fd8"
      },
      {
        "path": "spn-foundation/docs/02-constructs/04-launchpad/01-control-plane.md",
        "section": "Partner estate",
        "seen": "be0b45bf"
      },
      {
        "path": "spn-foundation/docs/02-constructs/01-devex/01-lifecycle/05-deliver.md",
        "seen": "55314b43"
      }
    ]
  }
}
-->

# new — scaffold the node, then let the validator judge it

**Read `refs/devex/workspace/workstream.md` (spn-devex) before acting.** It holds the loop this skill runs inside: how a prompt is read, where a new ask goes, what a prompt does to a running arc, and how a reply closes.

**Never hand-build an estate tree.** `spnutils infra scaffold` writes the tree each type prescribes, and `spnutils infra validate` reports where a tree disagrees with its own type. Scaffold, then validate — that pair is the whole of standing a node up. Read `refs/support/infra/packages.md`, in this plugin, for the four types and the two manifest files; read `refs/support/infra/naming.md` for the name grammar.

## Choose the type first

| Type | You are making | The command |
| --- | --- | --- |
| the repository | the checkout itself, as the organization's estate repo | `spnutils infra scaffold repo --name "<readable name>"` |
| `ORGANIZATION` | the org node — **at most one per repo** | `spnutils infra scaffold organization <org> --name "<readable name>"` |
| `PLATFORM` | a platform node | `spnutils infra scaffold platform <spc> --name "<readable name>" --ports <first>` |
| `MODULE` | a lifecycle plug-in attached at a layer step | `spnutils infra scaffold module <code> --name "<readable name>"` |

`--name` is what a person calls it — "SaaS Plane", "SPN Demo", "Identity". The positional argument is the token the grammar composes from, and the two are different things: `<org>` and `<spc>` are codes, never sentences.

**`--ports` is required:** the first of the five hundred local ports the platform owns, a multiple of 500 that overlaps no platform the repository declares (`RULE.SUPPORT.INFRA.062` · MUST · skill:spn-infra/implement).

**`SUPPORT` is the fourth type and has no scaffold.** `@saasplane/infra-blueprints` is what SaaS Plane ships; an organization pins it, and nobody mints one here.

A new estate repository is brought to the standard by `spnutils repo create`, which sets up all four permanent branches, `develop`, `qa`, `uat` and `main`, and their rules. Nothing declares which of them a team uses: the path to `main` is chosen at each promotion with `spnutils repo promote`, a required `promotion-source` job refuses any other head into `qa`, `uat` or `main`, and a release is cut only from `main`.

**The estate is only ever in the partner's own cloud account.** Launchpad never vends or manages a partner's AWS account, so an organization or platform node is scaffolded against the partner's own account, reached through a role they grant, with approval for each apply. There is no vended or managed-account mode; until AWS is connected, scaffold and validate run with no cloud.

## Where it goes

Nodes sit under `packages/`, one folder each, and the family-first folder name is **checked against** `spn.infra.package.json` rather than trusted as one. Every node root is found by `spn.infra.package.json` and its type is read from `src/spn.infra.estate.json` — never inferred from where the folder sits.

**A module code is a purpose, never a product** — `idp`, not a vendor name — so swapping the product later changes no consumer. That purpose lives in the package name and nowhere else.

## What the manifest must carry

Two files per node, and no `package.json` anywhere in an estate tree (`RULE.SUPPORT.INFRA.066` · MUST · skill:spn-infra/implement) — one appearing is a defect, not metadata.

- **`spn.infra.package.json`** names the publishable artifact: `name` (authoritative; its scope routes the publish) · `version` (the artifact's semver) · `description` · `author` · `license`.
- **`src/spn.infra.estate.json`** declares the node: `mtype` opens the file, and that type's own fields sit beside it. Keep it under `src/`, because what publishes is source.

What each type's declaration owes:

| Type | Beside `mtype` it carries |
| --- | --- |
| `ORGANIZATION` | `name` · `org` · the `blueprint` pin · `packages` · `legal` (`SPOrgLegal`) · `regions` · `providers` (with `domains` and `email`) · the `organization` level of `resources` · `apps` · `modules` · `artifacts` |
| `PLATFORM` | `org` · `spc` · `name` · `domain` (a code from the organization's `providers.domains`) · `owner` · `network` — then the declaration at its `shared` and `environment` levels (`resources` · `apps` · `modules` · `artifacts`) and the realization (`providers`); no `region` |
| `MODULE` | `name` — **identity only**. Usage stays on the referencing `modules.{level}` row; nothing about a consumer ever enters the module |

**The scaffold writes every level's four lists and its `static` block** (`RULE.SUPPORT.INFRA.176` · MUST · skill:spn-infra/implement): the organization gets `resources.organization.static` and empty `apps.organization`, `modules.organization` and `artifacts.organization.{sites,datasets}`; a platform gets `resources.shared.static`, `resources.environment` with its engines, `static` and `spaces`, and empty `shared` and `environment` levels of `apps`, `modules` and `artifacts`. `infra validate` refuses a level with no `static` block. A database at the organization or shared level, an app, a module or an artifact row is added later, only for a need.

The scaffold writes the skeleton; the choices inside it are the `implement` skill's subject, and a person types them.

## Prove the scaffold landed

```text
spnutils infra validate <repo|organization|platform|module>
```

The target is the same selector `scaffold` takes, and it reads **every node of that type**. Omit it to read every node the repository declares. Green here says the tree matches its type — see the `verify` skill for what that does and does not prove.

## Hand-off

`implement` once the node exists and its choices must be written; `verify` for the full validate-and-test pass; `release` when the package must publish.

## The rules this step holds

<!-- Generated by the plugins build from `spn-devex/src/refs/rules.json`. Change the book, never these lines. -->

- **The estate half's own declaration is typed as the shared support baseline, and that type is named for the stage rather than for the thing it currently carries** (`RULE.SUPPORT.INFRA.134` · MUST · skill:spn-infra/new)
- **There is no runtime and no language ecosystem beneath the estate half** (`RULE.SUPPORT.INFRA.135` · MUST · skill:spn-infra/new)
- **A provider instance ships a library** (`RULE.SUPPORT.INFRA.142` · MUST · skill:spn-infra/new)
