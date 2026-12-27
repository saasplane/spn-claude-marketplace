<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/02-constructs/02-support/01-product/05-journeys.md",
        "seen": "f907771b"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/02-support/01-product/05-journeys/",
        "seen": "945cd99c"
      }
    ]
  }
}
-->

# Journeys — the walk a person takes across domains

Write or check a journey. A domain knows its own records; it does not know the whole walk: signing up, setting up, paying, getting help. A **journey** is that walk, the one place where several domains meet in a story a person would recognise.

## Terms

| Term | Contract term | What it means |
| --- | --- | --- |
| Journey | — | a path one audience walks across one or more domains |
| Step | — | one thing the person does or sees along the way |
| Surface | — | a site or console where a step happens |
| Behaviour row | — | the line in the behaviours seat that code and tests cite by id |

## One journey, written once

**A journey is written once, for one audience, and names the surfaces it crosses** (`RULE.SUPPORT.PRODUCT.013` · MUST · skill:spn-product/shape). For each app, the sites and consoles, the flows each audience walks and the page kinds are decided here. They shape the design trees, the journey tests, and the help and guides each page needs.

## From a step to a behaviour

**Each step of a journey reaches a behaviour row that code and tests carry by id** (`RULE.SUPPORT.PRODUCT.014` · MUST · skill:spn-product/shape). A journey is only as real as its steps' rows.

## From a journey to a demo scenario

**A journey names its demo scenario and its cast** (`RULE.SUPPORT.PRODUCT.058` · MUST · skill:spn-product/shape): a happy path and one blocked or empty path, in the partner's own domain, written before the records. The dataset is sized by these scenarios.

## A journey sits on the behaviours face

A journey is written on the face of `03-behaviors/` in the workspace repository, and each of its steps links the promise it reaches. A journey crosses domains, so no one domain's folder is its home. The face is where the domains meet, and a step that links its promise can be followed from the story to the row.

**Each step also names the page key it lands on**, such as `IAM_WEB_PAGES.PRINCIPAL_LIST` (`RULE.SUPPORT.PRODUCT.041` · MUST · skill:spn-product/shape). The key ties a journey to the screens of the app's Surface site, and a page that no step names is a page nobody walks to.

## Where it stops

It does not say what a single page owes its visitor (the surface plugin) nor what proves a behaviour (the Test stage).
