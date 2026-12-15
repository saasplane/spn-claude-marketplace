<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § The docs site — drawn from the seats by one map · § The templates — the pages, and the two seat files behind them
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- A RELEASE: one version, what changed, for whom, and what to do. Read this outline, collect, then write
     the note docs/06-releases/<version>.md and its page
     artifacts/public/changelog/pages/releases/v<major>-<minor>-<patch>.page.json (code V<major>_<minor>_<patch>),
     a RELEASE page, with its nav item, newest first. The finished example is the plugin's sample,
     artifacts/samples/changelog/pages/releases/v2-3-0.page.json.
     Placeholders: {{PRODUCT}} the product or repository · {{VERSION}} the version released ·
     {{HEADLINE}} the change a reader most cares about, in one sentence. -->
# Release page

## Head

<!-- Fields of the page file. The site's page unit draws the title and its date; the feed lists the
     description. Never write any of them as a block. -->

| Field | Holds |
| --- | --- |
| `title` | {{PRODUCT}} {{VERSION}} |
| `description` | {{HEADLINE}}, which the feed shows |
| `publishedAt` | the release date, from the release record |

## Collect

<!-- Read these before writing. Start from what changed for the reader; the commits are evidence, never
     the words. -->

| Read | Gives |
| --- | --- |
| the release's pull request, its description and its merged changes | every change, and who it reaches |
| `docs/03-behaviors/` rows the release flipped | what a person can now do |
| the contract's changes, where a consumer builds on it | what a developer must change |
| the release record `apps release` wrote | the version and the date |

## Body

<!-- The body's blocks, in order. Each part is a level-2 HEADING block of its name and its blocks. Leave
     out a part with nothing in it. -->

### Added

<!-- Heading: "Added". From: new behaviours. Blocks: a LIST, one change a line, said as what the reader
     can now do; an IMAGE where a screen shows it. Reader gets: what is new for them. -->

### Changed

<!-- Heading: "Changed". From: changed behaviours. Blocks: a LIST, one line each. Reader gets: what works
     differently now. -->

### Fixed

<!-- Heading: "Fixed". From: fixes a person would notice. Blocks: a LIST. Leave out fixes no reader can
     see. -->

### For developers

<!-- Heading: "For developers". From: contract changes. Blocks: a DIFF or CODE showing before and after.
     Reader gets: what to change in their own code. -->

### Upgrading

<!-- Heading: none. From: a breaking change and its move. Blocks: a CALLOUT titled "Upgrading", what
     breaks and the one thing to do. Leave it out when nothing breaks. -->
