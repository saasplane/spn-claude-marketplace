<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/artifacts/changelog/release-template.md",
        "section": null,
        "seen": "d7feb78d"
      }
    ]
  },
  "template": {
    "pages": [
      "CHANGELOG_RELEASE"
    ],
    "head": "RELEASE",
    "rail": true,
    "sections": [
      {
        "heading": null,
        "required": false,
        "blocks": [
          "PARAGRAPH",
          "ITEMS"
        ],
        "note": "The opening: a paragraph before the first heading, saying who the release reaches and whether anything breaks; a records block of the release's details may follow it."
      },
      {
        "heading": "Breaking",
        "required": false,
        "blocks": [
          "LIST"
        ]
      },
      {
        "heading": "Added",
        "required": false,
        "blocks": [
          "LIST",
          "IMAGE"
        ]
      },
      {
        "heading": "Changed",
        "required": false,
        "blocks": [
          "LIST"
        ]
      },
      {
        "heading": "Deprecated",
        "required": false,
        "blocks": [
          "LIST"
        ]
      },
      {
        "heading": "Removed",
        "required": false,
        "blocks": [
          "LIST"
        ]
      },
      {
        "heading": "Fixed",
        "required": false,
        "blocks": [
          "LIST"
        ]
      },
      {
        "heading": "Security",
        "required": false,
        "blocks": [
          "LIST"
        ]
      },
      {
        "heading": "For developers",
        "required": false
      },
      {
        "heading": null,
        "required": false,
        "blocks": [
          "CALLOUT"
        ],
        "note": "The Upgrading callout; leave it out when nothing breaks."
      }
    ]
  },
  "page": {
    "id": "template-changelog-release",
    "title": "Changelog release",
    "description": "The outline a changelog release is written to: its sections, in order, and the blocks each holds.",
    "status": "DONE"
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § The sources of a site — content, data and artifacts · § The docs site — drawn from the seats by one map · § The templates — the pages, and the two seat files behind them
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- A RELEASE: one version, what changed, for whom, and what to do. Read this outline, collect, then write
     the record docs/releases/versions/<version>.md and its page
     the `CHANGELOG_RELEASE` record for <version> in the changelog items dataset, with its body file. `artifacts gen changelog` builds it
     and the feed lists it, newest first.
     Placeholders: {{PRODUCT}} the product or repository · {{VERSION}} the version released ·
     {{HEADLINE}} the change a reader most cares about, in one sentence. -->
# Release page

## Head

<!-- Keys of the head, `<!-- spn:page { "mtype": "RELEASE", … } -->`. The site's page unit draws the title and its date;
     the feed lists the description. Never write any of them as a block. -->

| Field | Holds |
| --- | --- |
| `title` | {{PRODUCT}} {{VERSION}} |
| `description` | {{HEADLINE}}, which the feed shows |
| `version` | the version released |
| `published` | the release date, as YYYY-MM-DD, from the release record |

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

<!-- The body's blocks, in order, as Keep a Changelog orders them: an opening, then Breaking, Added, Changed, Deprecated, Removed, Fixed and Security, then For developers and Upgrading. Every part is optional; leave out a part with nothing in it, and never reorder the ones that stand. The change parts are lists because a reader scans changes a line at a time, and Upgrading is a callout because it must not be skimmed; For developers is free. Each part but the opening is a level-2 heading of its name and its blocks. -->

### Opening

<!-- Heading: none. From: the release's pull request. Blocks: a paragraph before the first heading, who the release reaches and whether anything breaks; the `For:` line may stand with it, and a records block (`:::items`) of the release's details after it. Leave it out when the head's description says it. -->

### Breaking

<!-- Heading: "Breaking". From: a breaking change and its move. Blocks: a list, one change a line. Reader gets: what stops working, first. -->

### Added

<!-- Heading: "Added". From: new behaviours. Blocks: a list, one change a line, said as what the reader
     can now do; an image where a screen shows it. Reader gets: what is new for them. -->

### Changed

<!-- Heading: "Changed". From: changed behaviours. Blocks: a list, one line each. Reader gets: what works
     differently now. -->

### Deprecated

<!-- Heading: "Deprecated". From: behaviours that still work and will go. Blocks: a list, each saying what replaces it. -->

### Removed

<!-- Heading: "Removed". From: behaviours that are gone. Blocks: a list, one line each. -->

### Fixed

<!-- Heading: "Fixed". From: fixes a person would notice. Blocks: a list. Leave out fixes no reader can
     see. -->

### Security

<!-- Heading: "Security". From: a vulnerability closed. Blocks: a list, saying who was exposed and what to do. -->

### For developers

<!-- Heading: "For developers". From: contract changes. Blocks: a `diff` fence or a code block showing before and after.
     Reader gets: what to change in their own code. -->

### Upgrading

<!-- Heading: none. From: a breaking change and its move. Blocks: a callout titled "Upgrading" (`> [!IMPORTANT] Upgrading`), what
     breaks and the one thing to do. Leave it out when nothing breaks. -->
