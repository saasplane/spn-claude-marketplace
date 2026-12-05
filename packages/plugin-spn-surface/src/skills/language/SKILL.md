---
name: language
description: Read, start, write or change a SaaS Plane design language, the one folder of `spdl.json`, `types.json`, `samples.json`, `data/` and `assets/` that says how a repository's pages are built, look and move. Use when the user asks to make a design language for a platform, an app or a partner, to take a reference site into one, to fold a round of decisions into one, to resolve which language a node is designed in, to check or compare one, or to fill a language construct's figures. Also use it before any page is drawn, to find the language the page starts from. Not for drawing a page (the `design` skill), not for the Figma library (the `library` skill) and not for reviewing pages that exist (the `review` skill).
---

# language — the look every page of a node starts from

**Read `refs/devex/workspace/workstream.md` (spn-devex) before acting,** and `refs/support/surface/README.md` in this plugin, whose design-language row names `refs/support/surface/design-languages.md`, the ref this skill reads.

A design language is the node's one source of how its pages are built, look and move. It holds no colour or theme value and names no app: each web app's `src/spn.surface.json` is the app's own theme. Every design, in any tool, starts from the node's language, so the `design` skill reads one before it draws a page, and this skill is where one is made.

## What a language file says

Read the typed spec, never a guess of its shape (the contract's `SPSurfaceLanguage`):

- **A part** of a category (Layouts, Pages, Containers, Widgets, Media, Motion, Words) or of Shared (Brand, Drawing, Motion, Voice) is `{ source, why, values, kinds }`. `values` holds the part's values; `kinds` holds `{ isPickAll, pick, customize, add, notUsed }` for a part that takes the catalogue's kinds, and is null for a Shared part and an INHERITED one.
- **`gaps`** are three lists of `{ what, why }` cases: the design system's gaps, what the language leaves out, and what the agent must ask.
- **`references`** are the sites the language was read from: `{ name, url, readOn, pages, notes }`, each note a part, what the site does, what is taken, and its status, MAPPED, GAP or NOT_TAKEN.

## The commands

- `spn-surface language resolve <name>` finds a language live: the repository's own, then an installed package's, then one this plugin's `languages.json` lists, then the base it carries.
- `spn-surface language check <language>` checks the whole folder against the contract: its chain, its files, its data, its samples and its module types.
- `spn-surface language diff <old.json> <new.json>` refuses a change that removes or renames a kind, case, role or field.
- `spn-surface language write <app>` fills a language construct's figures from its own `language` block.
- `spn-surface catalogue show <CATEGORY> [<PART>] [<KIND>]` reads the catalogue's kinds a language picks from.

## The order

Read `skills/language/steps/design-language.md` and follow it: before any page, then intake of the references, brand files and media kinds, options on real pages, the rounds that fold each decision into the language, and the media, alignment and layer rules a section's container kind reads.

**Hand off by name.** The `design` skill draws a page from the language this skill resolves; the `review` skill reads the pages that follow it.
