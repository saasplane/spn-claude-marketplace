---
name: review
description: Review the pages of a site or an app that exist. Use when the user asks to review the pages of a running site or app, such as the SaaS Plane site or a demo site, once its design language exists, when an arc re-checks a site that is running, or when a page sample is to be read against the standard for its kind. It copies each running page into a surface page, applies the decided sections, media and words in the copy only, writes a note for each section, and walks the live site at a phone, a tablet and a desktop width in light and dark, reading computed values. Not for designing a page that does not exist yet (the `design` skill), not for making a design language (the `language` skill) and not for the Figma library, which this plugin does not change.
---
<!-- spn:plugin
{
  "type": "SKILL",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/02-constructs/01-devex/03-agent/02-skills.md",
        "seen": "d6afc946"
      },
      {
        "path": "spn-foundation/docs/02-constructs/01-devex/01-lifecycle/01-ideate.md",
        "seen": "52fd4299"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/02-support/03-surface/",
        "seen": "46e6573d"
      }
    ]
  }
}
-->

# review — the pages that exist, read against the standard and the live site

**Read `refs/devex/workspace/workstream.md` (spn-devex) before acting,** and `refs/support/surface/README.md` in this plugin, route 4: read the page beside its tree, in the same order the design ran, and a unit that does not do a thing yet is a gap of the unit and never a finding on the page.

A review has two halves, and one is not the other: a copy shows what a section was meant to be, and only the live page shows what a visitor gets (`RULE.SUPPORT.SURFACE.592` · MUST · skill:spn-surface/review).

## The steps

- **The copies and the surface preview**: `skills/review/steps/page-preview.md`. It copies each running page with `spn-surface page copy`, applies the decided sections, media and words in the copy only, writes each section's note from its case line, and writes the surface preview from the template. It starts only once the app's design language exists; before that the review is of the language, in the `language` skill.
- **The site's walk**: `skills/review/steps/site-review.md`, with `skills/review/scripts/site-walk.mjs`. It visits every route at a phone, a tablet and a desktop width in light and dark, and reads each medium's scale and smallest text, the parts hidden at rest, sideways scroll, the head and the root files.
- **The checks** the page runs through: `spn-surface check page <spec.json> --app <app root>` and `spn-surface check module <folder>`.

## Close

Convene the `ux` and `ui` lenses over what was reviewed, through the `spn-panel` subagent, and `marketing` on a marketing page; the context that made a page does not review it. Report each finding with its page, width and mode, and put each one the developer accepts on the arc as a row, in the reply that agrees it.

**Hand off by name.** A finding that changes a page goes back to the `design` skill; one that changes the language goes to the `language` skill.
