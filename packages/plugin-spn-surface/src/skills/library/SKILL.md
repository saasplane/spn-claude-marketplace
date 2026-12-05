---
name: library
description: Change the design system's own Figma library, or set Figma up with a person. Use when the ask is to add a component, a widget, a container or a layout to the Figma library, to draw a unit the code already has but the library does not, to change a set, a version, a token or a value a library file holds, to read a library file back against its records, or to set Figma up (the connector, the fonts, the library copy), for a partner as for a builder. Also use it when drawing a page finds that the library lacks a block, a property or a value. Not for drawing a page from the published library (the `design` skill), not for a design language (the `language` skill) and not for reviewing pages that exist (the `review` skill).
---

# library — the design system's Figma files, changed through the connector

**Read `refs/devex/workspace/workstream.md` (spn-devex) before acting,** and `refs/support/surface/README.md` in this plugin, route 5. Every rule of the library is stated in `refs/support/surface/delivery-library.md`, under the heading each step line names.

A page is a use case, composed from the published library in a file that is not a library file, and never put into a library file. Where a page needs a block or a value the library lacks, that is a change of the library, and this skill makes it, only through the Figma connector (`RULE.SUPPORT.SURFACE.027`). Never ask the developer to draw, rebind or confirm anything in Figma: a developer's hands are two, saving a named version before the connector's first change in a library file, and publishing a file.

## The steps

- **Set Figma up**, where the ask is to, or the check before a change finds a font or anything else missing: `skills/library/steps/setup-figma.md`.
- **Change a library file**: `skills/library/steps/change-library.md`. It is the record path: the plan from the snapshot, `spnutils apps surface record`, the drawing from the records through the connector by this skill's scripts (`skills/library/scripts/`), `spnutils apps surface gaps` and its fixes, and the read-back of each page. The layout plugin data writes `behavior` for each set, and the next write rewrites the key in each file that still holds the older spelling.
- **Hand a child agent that sends `use_figma`** `skills/library/steps/writer-brief.md` with its order and the file's inventory for a writer of one page, and `skills/library/steps/connector-rules.md` whole for any other child: a child cannot read the connector's own skill.

## Tokens

The tokens a library file binds are named by the book's token spec, `refs/specs/surface/tokens/sptokens.json`, which this plugin carries beside the catalogue: each family, its tier and each token's one name, without a prefix. A token a record names that the spec lacks is a finding, reported, never drawn by hand.

**Hand off by name.** The `design` skill draws a page from the published library once the library holds what the page needs.
