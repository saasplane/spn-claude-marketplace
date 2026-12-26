<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/02-constructs/02-support/01-product/07-design.md",
        "seen": "50056917"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/02-support/01-product/07-design/",
        "seen": "bdf3cc3a"
      }
    ]
  }
}
-->

# Design — the path a design takes before the build starts

Check when and in what order a design is made. Product decides what a screen is for; the surface plugin knows how a screen is made. This is the bridge.

## Terms

| Term | Contract term | What it means |
| --- | --- | --- |
| Given design | — | a design the team brings, as a link, an image, a sketch or a page |
| Drawn design | — | a design the agent draws from the design system's blocks |
| Approved tree | — | a design reviewed and accepted as a tree of named blocks |

## Given or drawn, designed first, approved

**A design is either given by the team or drawn by the agent, in HTML or in Figma, and reads into the same tree either way** (`RULE.SUPPORT.PRODUCT.017` · MUST · skill:spn-product/shape).

**A new or changed screen is designed before it is built** (`RULE.SUPPORT.PRODUCT.018` · MUST · skill:spn-product/shape).

**Only a design tree that has been approved enters the build** (`RULE.SUPPORT.PRODUCT.019` · MUST · skill:spn-product/review).

The design language, the samples and Figma are decided here and shape the surface pages Build draws from. How the blocks, patterns and layouts work is the surface plugin's, and the `design` skill there does the drawing.

**An app is designed whole before any of its pages is built** (`RULE.SUPPORT.PRODUCT.040` · MUST · skill:spn-product/shape): its menus, the page each entry opens, and the links it answers. The team reviews that design on the app's Surface site before the build, and again after it, because a missing page or a link that opens nowhere shows there while it costs a conversation.

## Where it stops

It does not say how a page is composed.
