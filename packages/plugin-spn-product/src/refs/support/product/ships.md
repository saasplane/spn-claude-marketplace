<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/02-constructs/02-support/01-product/09-ships.md",
        "seen": "76b4738b"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/02-support/01-product/09-ships/",
        "seen": "8997bf19"
      }
    ]
  }
}
-->

# Ships — a repository of approved pages

The Product domain ships no package. It ships a repository of pages that a team reads, reviews and builds from.

## Terms

| Term | Contract term | What it means |
| --- | --- | --- |
| Workspace repository | `SPDevExRepoWorkspace` | holds the org's code; who decides each area is its organization model |
| Starting files | — | the files a new workspace repository begins with |
| Approved page | — | a page the review accepted |

## The repository's shape

**A workspace repository starts from one fixed set of files written by the scaffold command, and the command never overwrites a file already there** (`RULE.SUPPORT.PRODUCT.023` · MUST · skill:spn-product/shape). The files are `data/datasets/<org>-org/records/workspace-person.json`, `workspace-function.json` and `workspace-team.json`, `README.md`, a `CONCEPT.md` of draft sections, `docs/01-purpose/README.md` and its six pages, the faces of `02-constructs` and `03-behaviors`, and `docs/registers/decisions.md`. The `workspace scaffold workspace` command writes them. It is declared in `spn.devex.repo.json` as a WORKSPACE, with the org's code alone; who decides each area is its organization model, in the private dataset `data/datasets/<org>-org/`.

## Review, then build

**Build starts from approved pages, and never from a page still being written, as `RULE.DEVEX.FUNCTION.114` says** (`RULE.SUPPORT.PRODUCT.024` · MUST · skill:spn-product/review).

**A page is reviewed in the workspace repository by the deciders the organization model seats for its function** (`RULE.SUPPORT.PRODUCT.025` · MUST · skill:spn-product/review). There is no unreviewed push. The review is Ideate's last part.

## How a product ships, and who consumes it

**A product declares its shipped form and its consumers** (`RULE.SUPPORT.PRODUCT.059` · MUST · skill:spn-product/shape). The form decides which goals the product starts from (Goals, *Goals by shipped form*), and a product may ship in more than one.

| Form | What reaches its consumers | SaaS Plane's own example |
| --- | --- | --- |
| `BOOK` | the standards, as pages | the foundation's book |
| `PLUGINS` | the agent's skills, hooks and checks | the marketplace |
| `LIBRARIES` | packages a developer builds with | Support |
| `MODULES` | a platform's backbone, composed into a product | Platform |
| `HOSTED_DEMO` | a product hosted only to be tried, run like a real one | SPN Hiring |
| `SAAS` | a hosted product a customer signs up to | Launchpad |

**Each consumer is named with its audience** (`RULE.SUPPORT.PRODUCT.060` · MUST · skill:spn-product/shape): `INTERNAL` is the organization's own teams and repositories, `PARTNER` an organization that builds on what is shipped, and `VISITOR` a person who comes to see or try it.

## What it is not

The workspace repository is not the devex repository: the devex repository holds the workstreams, with a docs tree of its own purpose and guides, and the org's docs stay in the workspace repository.
