---
name: review
description: Review the pages of a site or an app that exist. Use when the user asks to review the pages of a running site or app, such as the SaaS Plane site or a demo site, once its design language exists, when a change re-checks a site that is running, or when a page sample is to be read against the standard for its kind. It copies each running page into a surface page, applies the decided sections, media and words in the copy only, writes a note for each section, and walks the live site at a phone, a tablet and a desktop width in light and dark, reading computed values. For a dashboard or portal page it reads the page's facts line and checks the built page against its page kind's template and the catalogue's rows. Not for designing a page that does not exist yet (the `design` skill), not for making a design language (the `language` skill) and not for the Figma library, which this plugin does not change.
---
<!-- spn:plugin
{
  "type": "SKILL",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/02-constructs/01-devex/03-agent/02-skills.md",
        "seen": "f49a4906"
      },
      {
        "path": "spn-foundation/docs/02-constructs/01-devex/01-lifecycle/01-ideate.md",
        "seen": "081e5c24"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/02-support/03-surface/",
        "seen": "3555dd1c"
      }
    ]
  }
}
-->

# review — the pages that exist, read against the standard and the live site

**Read `refs/devex/workspace/workstream.md` (spn-devex) before acting,** and `refs/support/surface/README.md` in this plugin, route 4: read the page beside its tree, in the same order the design ran, and a unit that does not do a thing yet is a gap of the unit and never a finding on the page.

A review has two halves, and one is not the other: a copy shows what a section was meant to be, and only the live page shows what a visitor gets (`RULE.SUPPORT.SURFACE.592` · MUST · skill:spn-surface/review).

## A review reports, and the developer decides

**A review, a recipe, a template or a height budget never removes, shortens, moves or reshapes a page the developer has seen.** It reports the difference: the page, the section, what the standard asks and what the page holds. The developer decides, and only then does a page change. A page nobody has seen yet is brought to its template before it is shown.

- **A page's approved look lives on that page, and the design language does not follow it.** Never write a recipe, a list or a value into a language to record one page. The page keeps the order it was approved in: enhance a section inside its place; its drawings, its height and its place stay.
- **A fix is one the finding names and changes nothing a person chose**: a broken link, an overflow, text too small to read, a missing head tag. Anything that changes what is on the page or in which order is a finding, never a fix.

**A fix made on one site or page of a type reaches every one of that type** (`RULE.SUPPORT.SURFACE.745` · MUST · skill:spn-surface/review). For each fix, name the type, the site's kind and the page's kind, and read every other site and page of it, the samples that stand for partners' sites among them. A fault still standing on one of them is a finding, and a fix is not reported done until each has been read.

## A partner's own kinds are read beside SaaS Plane's

**Defaults, not walls.** A page kind, a part and a block are defaults. Read the partner's own, each with when to choose it, from the design language the node resolves (`spn-surface language resolve <name>`: a part's `add` and `customize` cases) beside the catalogue's, and judge a page against the kind it names, whichever of the two it comes from. **A page's parts, their order and a recipe's height budgets are advice, and never fail it** (`RULE.SUPPORT.SURFACE.754` · MUST · skill:spn-surface/review). A page that departs from its template says why in its facts line; one that says nothing gets the advice with a question for the reason, never a demand for the template back. Accessibility, cut text, overflow, spacing and the template's craft still fail a page.

**A module's units are read from its declaration, `<MOD>_WEB_UNITS`** (`refs/support/surface/architecture-components.md`), one list for each layer, a unit not built yet with `load: null`. A unit the page draws that no declaration, design system or language names is a finding.

## The steps

- **The copies and the surface preview**: `skills/review/steps/page-preview.md`. It copies each running page with `spn-surface page copy`, applies the decided sections, media and words in the copy only, writes each section's note from its case line, and writes the surface preview from the template. It starts only once the app's design language exists; before that the review is of the language, in the `language` skill.
- **The site's walk**: `skills/review/steps/site-review.md`, with `skills/review/scripts/site-walk.mjs`. It visits every route at a phone, a tablet and a desktop width in light and dark, and reads each medium's scale and smallest text, the parts hidden at rest, sideways scroll, the head and the root files.
- **A dashboard or portal page, against its template**: read the page's facts line, the comment `// Page · <KIND> · <category> · <parts> · <layout> · <filters>` the `design` skill's first step wrote on its code (`RULE.SUPPORT.SURFACE.737` · GUIDE), and run `spn-surface check facts <page file or folder>`. It reads the facts against the page kind's template of `refs/specs/surface/templates/` (a record home's category, each part's option) and the built code against the catalogue's rows: a status chosen as a select where the facts say tabs, titles over a table's bar, panes apart in `LIST_DETAIL` or `GROUPS`, a fixed set with paging, a harmful action beside the main one. A page with no facts line is a finding. A page that departs says why in the same line, `· departs: <why>`, and the review passes a departure that states a reason and refuses one that states none (`RULE.SUPPORT.SURFACE.736` · GUIDE): a template is a default a design language bends, never a wall. What the command reads as text, read in the running page too, in the walk below. `spnutils apps surface review` runs this half where an app's pages are reviewed.
- **The checks** the page runs through: `spn-surface check page <spec.json> --app <app root>`, `spn-surface check facts <page file or folder>` and `spn-surface check module <folder>`.

## Close

**A surface change is ready only after a review run that passed, made after its last commit** (`RULE.SUPPORT.SURFACE.720` · MUST · check:stop): `spnutils apps surface review [urls...] [--site <code>]` reads each page at 390, 1440 and 2560 and dark at 1440, and a reader who did not build the pages then looks at them, signed in where the app asks.

**A site or an app is given for review only after it passes the basics**, each checked on the running pages and never assumed:

1. **Navigation**: every entry of the sidebar, the header and the footer against the decided list for its site type or app: present, in the decided order, in the right group, by its title and never a folder, package or code name; nothing extra, no empty group.
2. **Home**: the sections its template names, in order, each once. A Surface home has one door for each group of its sidebar, never one for each page.
3. **Use**: each page kind the type has opens and holds what it is for; a type with no page is named.
4. **Content**: no placeholder, empty box, raw key, old name or retired command.
5. **It works**: no failed request and no page error, links and search reach a page, sign-in works where there is one.
6. **Look**: 1440, 1800 and 390, light and dark: no sideways scroll, no clipped or overlapping text, and a page with no sidebar stands in the content width, never the full window.
7. **The same everywhere**: a fault found on one site is checked and fixed on every site of its type.

Convene the `ux` and `ui` lenses over what was reviewed, through the `spn-panel` subagent, and on a marketing page `marketing` with `voice` beside it: one reads whether the page wins its reader, the other whether its words are plain and true. The context that made a page does not review it. **Before a site is called ready, a reader who knows nothing of the product also walks every drawn page, pictures included**, and says in their own words what they would get, what a word meant nothing to them, and which section said what another already had. Report each finding with its page, width and mode, and put each one the developer accepts into the work as a step of an order (`workstream order step add`), or a row of an arc-shaped workstream, in the reply that agrees it.

**Hand off by name.** A finding that changes a page goes back to the `design` skill; one that changes the language goes to the `language` skill.

## The rules this step holds

<!-- Generated by the plugins build from `spn-devex/src/refs/rules.json`. Change the book, never these lines. -->

- **A page's review template is one JSON file of `docs/specs/surface/templates/`, read against its contract state, and the table below is drawn from the files** (`RULE.SUPPORT.SURFACE.719` · MUST · skill:spn-surface/review)
- **A public site is ready to go live when its pages write their head, its build writes the crawler's files, and everything private says noindex** (`RULE.SUPPORT.SURFACE.723` · MUST · skill:spn-surface/review)
- **A fix made on one site or page of a type is made on every site and page of that type, samples included** (`RULE.SUPPORT.SURFACE.745` · MUST · skill:spn-surface/review)
- **A review reports a page's parts and their order as advice, and fails a page on its craft** (`RULE.SUPPORT.SURFACE.754` · MUST · skill:spn-surface/review)
