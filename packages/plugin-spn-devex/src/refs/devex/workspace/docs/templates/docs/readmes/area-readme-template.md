<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/docs/readmes/area-readme-template.md",
        "section": null,
        "seen": "ca56166c"
      }
    ]
  },
  "agentInstructions": "Before writing. Read every page under it, in order, and note for each what it settles and why that matters. Read the overview as it stands, and keep each sentence that is still true and still good. Read the page one level up, so the two do not tell the same thing.\n\nWho reads it. A builder of any kind, on the team or at a partner: an engineer, a product manager, a designer, somebody in operations or security. They were not there when it was decided. They know what they are after but not where it lives. They read Overview and scan the headings for the part they need. Write you, in plain words, and explain a word of our own where it first appears. Never write a rule's number in a sentence.\n\nOverview. What the domain is about, why it divides the way it does, and what you can do once you have read it. One or two paragraphs. The reason for the division helps most: it tells the reader where a new question belongs.\n\nOne section for each part, under its own name of at most three words, in the order somebody should read them. One sentence says what the part holds. A short paragraph says why it stands on its own, and which question sends you there and not next door. End with the link. Too thin: this part covers invitations. Right: invitations are apart from membership, because an invitation ends after seven days and can be taken back, while a member stays until somebody decides otherwise.\n\nShared rules. Leave it out when no part rests on a rule another part decides. Otherwise a table, one row each: the rule in plain words, where it is decided, and who relies on it.\n\nThe page's head. The page opens with a head of its own above the first heading. The title is the name of the domain. The description is one plain sentence of at most 160 characters that says what is true for the reader, with no figure and no slogan. The summary is one paragraph: what the page is, why somebody would read it, and how it runs. Do not repeat any of them under the first heading.\n\nBefore saving. Take three questions a newcomer might bring, and find the part for each from this page alone. Leave no placeholder.",
  "page": {
    "id": "template-area-readme",
    "title": "Overview of a domain that divides",
    "description": "Use it for the overview of a domain whose folders are parts with chapters of their own.",
    "keywords": [
      "readme",
      "overview",
      "domain",
      "subdomain"
    ]
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § Level rule · 06-blocks.md § Domain README
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->

## Overview

{What the domain is about, why it divides the way it does, and what you can do once you have read it}

## {Part}

{What it holds, why it stands on its own, and which question sends you there} [{Part}]({link})

## Shared rules

| Rule | Decided in | Relied on in |
| --- | --- | --- |
| {rule} | {part} | {part} |
