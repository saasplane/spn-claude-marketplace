<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/docs/readmes/subdomain-readme-template.md",
        "section": null,
        "seen": "280b4062"
      }
    ]
  },
  "agentInstructions": "Before writing. Read every page under it, in order, and note for each what it settles and why that matters. Read the overview as it stands, and keep each sentence that is still true and still good. Read the page one level up, so the two do not tell the same thing.\n\nWho reads it. A builder of any kind, on the team or at a partner: an engineer, a product manager, a designer, somebody in operations or security. They were not there when it was decided. They have a job to do in this part. They pick the path that matches the job and read its chapters in order, not the others. Write you, in plain words, and explain a word of our own where it first appears. Never write a rule's number in a sentence.\n\nOverview. What the part holds, how its paths differ, and which one is for whom. One or two paragraphs.\n\nOne section for each path, named by what the reader sets out to do or understand. One sentence says for whom it is and what they have at the end. Under it, one ### for each chapter in the order it is read.\n\nEach chapter. A sentence that says what it settles, then a short paragraph: what was decided, why, and what follows for somebody who builds here. Then what it helps you decide, and the link. Too thin: how invitations end. Right: an invitation ends in one of three ways, and only one of them needs a person; the chapter says who is told each time, so a screen never shows a waiting invitation that is already over.\n\nShared rules. Leave it out when no part rests on a rule another part decides. Otherwise a table, one row each: the rule in plain words, where it is decided, and who relies on it.\n\nThe page's head. The page opens with a head of its own above the first heading. The title is the name of the part. The description is one plain sentence of at most 160 characters that says what is true for the reader, with no figure and no slogan. The summary is one paragraph: what the page is, why somebody would read it, and how it runs. Do not repeat any of them under the first heading.\n\nBefore saving. Pick one kind of reader and walk their path: does each chapter need the one before it, and nothing from another path? Leave no placeholder.",
  "page": {
    "id": "template-subdomain-readme",
    "title": "Overview of a part of a domain",
    "description": "Use it for the overview of one part of a domain whose chapters fall into reading paths.",
    "keywords": [
      "readme",
      "overview",
      "subdomain",
      "reading path"
    ]
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/06-blocks.md § Domain README (the grouped form, a ## heading for each reading path)
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->

## Overview

{What the part holds, how its paths differ, and which one is for whom}

## {Reading path}

{For whom it is, and what they have at the end}

### {Chapter}

{What it settles, what was decided and why, and what follows for somebody who builds here}

**Helps you decide:** {what you settle there}. [{Chapter}]({link})

## Shared rules

| Rule | Decided in | Relied on in |
| --- | --- | --- |
| {rule} | {part} | {part} |
