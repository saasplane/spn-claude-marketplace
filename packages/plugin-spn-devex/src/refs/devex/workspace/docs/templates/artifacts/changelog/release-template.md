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
        "seen": "a2d14885"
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
        "usual": [
          "PARAGRAPH",
          "ITEMS"
        ],
        "note": "The opening: a paragraph before the first heading, saying who the release reaches and whether anything breaks; a records block of the release's details may follow it."
      },
      {
        "heading": "Breaking",
        "required": false,
        "usual": [
          "LIST"
        ]
      },
      {
        "heading": "Added",
        "required": false,
        "usual": [
          "LIST",
          "IMAGE"
        ]
      },
      {
        "heading": "Changed",
        "required": false,
        "usual": [
          "LIST"
        ]
      },
      {
        "heading": "Deprecated",
        "required": false,
        "usual": [
          "LIST"
        ]
      },
      {
        "heading": "Removed",
        "required": false,
        "usual": [
          "LIST"
        ]
      },
      {
        "heading": "Fixed",
        "required": false,
        "usual": [
          "LIST"
        ]
      },
      {
        "heading": "Security",
        "required": false,
        "usual": [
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
    ],
    "exemplars": [
      "artifacts/changelog/release-sample.md"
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

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § The sources of a site — content, data and artifacts · § Docs site map · § Page templates
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- A RELEASE: one version, what changed, for whom, and what to do. The viewer draws it from its record
     and the feed lists it, newest first.
     Read one finished page first: release-sample.md, beside this file. Its words are never copied. Any block of the blocks reference may be used, picked by its purpose; the
     lists named below are what most often fits.
     Placeholders: {{PRODUCT}} the product or repository · {{VERSION}} the version released ·
     {{HEADLINE}} the change a reader most cares about, in one sentence. -->
<!-- BEFORE YOU WRITE. Nothing in this comment is written into the page.
     THE RECORD holds the fields, and the site draws them: a `CHANGELOG_RELEASE` record of the changelog items dataset, set by `spnutils data record add <dataset> changelog-release` and `data record update`. This file is its body, and holds no head.
     - title: {{PRODUCT}} {{VERSION}}.
     - description: {{HEADLINE}}; the feed shows it.
     - published: the release date, as YYYY-MM-DD.
     READ FIRST. Start from what changed for the reader; the commits are evidence, never the words:
     - the release's pull request, its description and its merged changes: every change, and who it reaches.
     - the `docs/03-behaviors/` rows the release flipped: what a person can now do.
     - the contract's changes, where a consumer builds on it: what a developer must change.
     - the release record `apps release` wrote: the version and the date. -->
<!-- The body's blocks, in order, as Keep a Changelog orders them: an opening, then Breaking, Added, Changed, Deprecated, Removed, Fixed and Security, then For developers and Upgrading. Every part is optional; leave out a part with nothing in it, and never reorder the ones that stand. The change parts are usually lists because a reader scans changes a line at a time; an image, a short table or a code block may stand under one where a line cannot show the change, and Upgrading is a callout because it must not be skimmed; For developers is free. Each part but the opening is a level-2 heading of its name and its blocks. -->

<!-- OPENING, with no heading. From: the release's pull request. Blocks: a paragraph before the first heading, who the release reaches and whether anything breaks; the `For:` line may stand with it, and a records block (`:::items`) of the release's details after it. Leave it out when the head's description says it. -->

## Breaking

<!-- From: a breaking change and its move. Blocks: a list, one change a line. Reader gets: what stops working, first. -->

## Added

<!-- From: new behaviours. Blocks: a list, one change a line, said as what the reader
     can now do; an image where a screen shows it. Reader gets: what is new for them. -->

## Changed

<!-- From: changed behaviours. Blocks: a list, one line each. Reader gets: what works
     differently now. -->

## Deprecated

<!-- From: behaviours that still work and will go. Blocks: a list, each saying what replaces it. -->

## Removed

<!-- From: behaviours that are gone. Blocks: a list, one line each. -->

## Fixed

<!-- From: fixes a person would notice. Blocks: a list. Leave out fixes no reader can
     see. -->

## Security

<!-- From: a vulnerability closed. Blocks: a list, saying who was exposed and what to do. -->

## For developers

<!-- From: contract changes. Blocks: a code block of the new shape, or a `diff` fence of the lines that change:
     ```diff lang=ts
     -{the line before}
     +{the line after}
     ```
     Reader gets: what to change in their own code. -->

<!-- UPGRADING, with no heading. From: a breaking change and its move. Blocks: a callout titled "Upgrading" (`> [!IMPORTANT] Upgrading`), what
     breaks and the one thing to do. Leave it out when nothing breaks. -->
