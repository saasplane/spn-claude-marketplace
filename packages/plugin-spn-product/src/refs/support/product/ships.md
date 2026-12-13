<!-- spn:restates
{
  "docs": [
    {
      "path": "spn-foundation/docs/02-constructs/02-support/01-product/09-ships.md",
      "seen": "479d1486"
    },
    {
      "path": "spn-foundation/docs/04-capabilities/02-support/01-product/09-ships/",
      "seen": "80f54f53"
    }
  ]
}
-->

# Ships — a repository of approved pages

The Product domain ships no package. It ships a repository of pages that a team reads, reviews and builds from.

## Terms

| Term | Contract term | What it means |
| --- | --- | --- |
| Workspace repository | `SPDevExRepoConfigWorkspace` | holds the org's code and who decides each area |
| Starting files | — | the files a new workspace repository begins with |
| Approved page | — | a page the review accepted |

## The repository's shape

**A workspace repository starts from one fixed set of files written by the scaffold command, and the command never overwrites a file already there** (`RULE.SUPPORT.PRODUCT.023` · MUST · skill:spn-product/shape). The files are `README.md`, a `CONCEPT.md` of draft sections, the six purpose pages (`docs/01-purpose/01-problem.md` to `06-goals.md`, each opening on `## Overview`, with `05-people.md` holding the one people table), the faces of `02-constructs` and `03-behaviors`, `docs/registers/decisions.md` and `docs/artifacts/`. It is declared in `sprepo.json` as a WORKSPACE, with the org's code and the deciders of each area.

## Review, then build

**Build starts from approved pages, and never from a page still being written, as `RULE.DEVEX.FUNCTION.114` says** (`RULE.SUPPORT.PRODUCT.024` · MUST · skill:spn-product/review).

**A page is reviewed in the workspace repository by the deciders its area names** (`RULE.SUPPORT.PRODUCT.025` · MUST · skill:spn-product/review). There is no unreviewed push. The review is Ideate's last part.

## What it is not

The workspace repository is not the devex repository: the devex repository holds workstreams and no docs tree, and the org's docs stay in the workspace repository.
