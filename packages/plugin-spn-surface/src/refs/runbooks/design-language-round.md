<!-- spn:plugin
{
  "id": "design-language-round",
  "type": "RUNBOOK",
  "title": "Run a design-language round",
  "stage": "ideate",
  "owner": "spn-surface",
  "version": 2,
  "triggers": [
    "a design language is made or changed",
    "a round of decisions is folded into a language"
  ],
  "steps": [
    {
      "id": "resolve",
      "do": "Resolve which language the node is designed in",
      "command": null,
      "rule": null
    },
    {
      "id": "read",
      "do": "Read each reference site whole, never by its first screen, and keep what was read in the workstream's notes",
      "command": null,
      "rule": null
    },
    {
      "id": "cards",
      "do": "Put each open point to the person as a question with samples",
      "command": null,
      "rule": null
    },
    {
      "id": "fold",
      "do": "Fold the decided points into the language's spdl.json",
      "command": null,
      "rule": null
    },
    {
      "id": "check",
      "do": "Check the language against the catalogue and the base language",
      "command": null,
      "rule": null
    }
  ],
  "doneWhen": {
    "check": null,
    "artifact": "The language folder checks clean against the catalogue and the base language, and each decided point is in it."
  },
  "blocking": false,
  "trust": false,
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/01-lifecycle/runbooks/design-language-round.md",
        "section": null,
        "seen": "d11573b8"
      }
    ]
  }
}
-->

# Run a design-language round

`Runbook: ideate · spn-surface · v2`

A design language is made or changed one decision at a time and folded into its folder.

## Trigger

A partner or a product needs a design language, or a round of decisions changes the one it has.

## Steps

1. Resolve which language the node is designed in, with the language skill.
2. Read each reference site whole; a language may be built from two or three. What each one does, what was measured and what was taken are kept in the workstream's notes, and no reference is written into the language, a site or a page.
3. Put each open point to the person as a question, with a sample of each choice.
4. Fold the decided points into the language's `spdl.json`, the one file it holds. Its records are a dataset beside the repository's sites, and its samples are pages of the Surface site.
5. Check the folder against the catalogue and the base language, and show the result.

## Done when

No check reads this yet. The language folder checks clean against the catalogue and the base language, and each decided point is in it.

## Why

A language written from a hurried read of one screen carries that screen's accidents. Reading the whole site and deciding point by point keeps the choices the person made.
