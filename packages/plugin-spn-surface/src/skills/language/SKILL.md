---
name: language
description: Read, start, write or change a SaaS Plane design language, the one folder of `spdl.json` and `assets/` that says how a repository's pages are built, look and move. Use when the user asks to make a design language for a platform, an app or a partner, to take a reference site into one, to fold a round of decisions into one, to resolve which language a node is designed in, to check or compare one, or to fill a language construct's figures. Also use it before any page is drawn, to find the language the page starts from. Not for drawing a page (the `design` skill), not for changing the design system's Figma library, which this plugin does not do, and not for reviewing pages that exist (the `review` skill).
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
        "seen": "b486112d"
      }
    ]
  }
}
-->

# language — the look every page of a node starts from

**Read `refs/devex/workspace/workstream.md` (spn-devex) before acting,** and `refs/support/surface/README.md` in this plugin, whose design-language row names `refs/support/surface/design-languages.md`, the ref this skill reads.

A design language is the node's one source of how its pages are built, look and move. It holds no colour or theme value and names no app: each web app's `src/spn.surface.app.json` is the app's own theme. Every design, in any tool, starts from the node's language, so the `design` skill reads one before it draws a page, and this skill is where one is made.

## What a language file says

Read the typed spec, never a guess of its shape (the contract's `SPSurfaceLanguage`):

- **A part** of a category (Layouts, Pages, Containers, Widgets, Media, Motion, Words) or of Shared (Brand, Drawing, Motion, Voice) is `{ source, why, values, kinds }`. `values` holds the part's values; `kinds` holds `{ isPickAll, pick, customize, add, notUsed }` for a part that takes the catalogue's kinds, and is null for a Shared part and an INHERITED one.
- **`gaps`** are three lists of `{ what, why }` cases: the design system's gaps, what the language leaves out, and what the agent must ask.
- **No reference is written into it.** A partner may not want its references written down, so `references` stays empty: which site shaped which section is kept in the workstream's own notes, and never in `spdl.json`, a site or a page.

## The commands

- `spn-surface language resolve <name>` finds a language live: the repository's own, then an installed package's, then one this plugin's `languages.json` lists, then the base it carries.
- `spn-surface language check <language>` checks the language against the contract: its chain, its file, its samples and its module types. **Its data half calls `spnutils data validate`** for the repository's datasets in the fixed form, and refuses what that command refuses (with an spnutils that lacks the `data` group it says so and checks no dataset).
- `spn-surface language diff <old.json> <new.json>` refuses a change that removes or renames a kind, case, role or field.
- `spn-surface language write <app>` fills a language construct's figures from its own `language` block.
- `spn-surface catalogue show <CATEGORY> [<PART>] [<KIND>]` reads the catalogue's kinds a language picks from.

## What the skill writes

- **Never invent a unit or a prop.** A sample draws only units the design system builds with the props `spn-surface unit show` prints; the checker prints no `unknown`.
- **A sample is drawn full.** A section or a widget the language holds no words for stands as planned and says why, and every other page is still written (a language with no quotes draws its testimonials as planned).
- **A language's own page is written by this skill, never by hand.** Each choice of the language and of the languages it extends is written as Markdown blocks in the body of its LANGUAGE page, the page's `body.md` in the Surface site's dataset, every choice marked Own, Inherited (from which language) or None; the page is rewritten by the skill whenever the language changes.
- **A language's records are a dataset's**, in the dataset folder form: `dataset.json`, `definitions.json`, `records/<type>/<id>.json`, `assets.json` and `assets/`. `language check` reads that form.

## A language from reference sites

A language may be built from two or three reference sites. Ask for them, and for what the partner likes in each.

1. **Read each site whole, as your own scratch notes**: one note for each part the site says something about, with what it does and the values measured. No map of the reading is kept.
2. **Say what became of each note**: MAPPED onto a value the design system already holds, GAP where it lacks it, NOT_TAKEN where the language leaves it out.
3. **Write the language's sections from the notes**, as the partner's own choices: a part's values, its picks and its cases, each with a `why` that stands without the site's name.
4. **Keep which reference shaped which section in the workstream's notes alone.** Never its words, pictures or branding, and never its name in `spdl.json`, a sample or a page.

## The order

Read `skills/language/steps/design-language.md` and follow it: before any page, then intake of the references, brand files and media kinds, options on real pages, the rounds that fold each decision into the language, and the media, alignment and layer rules a section's container kind reads.

**Hand off by name.** The `design` skill draws a page from the language this skill resolves; the `review` skill reads the pages that follow it.

## The rules this step holds

<!-- Generated by the plugins build from `spn-devex/src/refs/rules.json`. Change the book, never these lines. -->

- **A backdrop may move, and stands still for a visitor who asked for reduced motion and for the app's own motion setting** (`RULE.SUPPORT.SURFACE.444` · MUST · skill:spn-surface/language)
