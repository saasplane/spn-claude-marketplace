<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/02-constructs/02-support/01-product/06-requirements.md",
        "seen": "00927bed"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/02-support/01-product/06-requirements/",
        "seen": "ec94fdc9"
      }
    ]
  }
}
-->

# Requirements — from a person's words to planned rows

Write or check a requirement. Someone says what they want and someone else must build exactly that; a requirement is the careful path between the two, readable at both ends.

## Terms

| Term | Contract term | What it means |
| --- | --- | --- |
| Requirement | — | something the product must do, stated in a person's words |
| Planned row | — | a behaviour or contract row written ahead of the build |
| Acceptance | — | what the product says counts as done |

## Words to rows

**A requirement keeps the original words beside the planned rows it became** (`RULE.SUPPORT.PRODUCT.015` · MUST · skill:spn-product/shape), so a reader can always check the rows against what was asked.

## Acceptance is the product's

**What counts as accepted is stated by the product before the build, and engineering decides how it is built** (`RULE.SUPPORT.PRODUCT.016` · MUST · skill:spn-product/shape). The product function says what accepted means; the Test stage proves it.

## A requirement becomes planned promise rows

A requirement is a story of who can do what and sees what, and it is written as planned behaviour rows in `03-behaviors/<domain>/`, with Sees as its acceptance. Each row reads Who · Does · Sees, where Who is always a person. The asker's own words stay beside the rows in the file and are not drawn on the site. A requirement that needs a new thing also adds a planned construct, so the thing has a name before anyone builds it.

## Where it stops

It does not say how a requirement is built (the Build stage) nor how it is proved (the Test stage).
