<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/docs/readmes/domain-readme-template.md",
        "section": null,
        "seen": "60864b62"
      }
    ]
  },
  "agentInstructions": "Before writing. Read every page under it, in order, and note for each what it settles and why that matters. Read the overview as it stands, and keep each sentence that is still true and still good. Read the page one level up, so the two do not tell the same thing.\n\nWho reads it. A builder of any kind, on the team or at a partner: an engineer, a product manager, a designer, somebody in operations or security. They were not there when it was decided. They want to understand one domain without reading all of it. They read Overview, then the sections in order, and open a chapter when it decides something for them. Write you, in plain words, and explain a word of our own where it first appears. Never write a rule's number in a sentence.\n\nOverview. What the domain is for and what you can do once you have read the path. One or two paragraphs.\n\nMap. A drawing of the chapters in reading order, with what leads from one to the next. Leave it out for one or two chapters.\n\nOne section for each chapter, under its own name of at most three words, in reading order. First a sentence that says what the chapter settles. Then a paragraph: what was decided, why, and what follows for somebody who builds here. Add a small drawing only where the chapter itself turns on one, such as states or steps. Then a line that says what it helps you decide, and the link. Too thin: this chapter explains the invitation. Right: an invitation is an offer that ends on its own after seven days; that is why nobody has to clean up old ones, and why a waiting one holds a place in the plan and an expired one gives it back.\n\nA chapter that changes moves its section here in the same change, so the two never disagree.\n\nShared rules. Leave it out when no part rests on a rule another part decides. Otherwise a table, one row each: the rule in plain words, where it is decided, and who relies on it.\n\nThe page's head. The page opens with a head of its own above the first heading. The title is the name of the domain. The description is one plain sentence of at most 160 characters that says what is true for the reader, with no figure and no slogan. The summary is one paragraph: what the page is, why somebody would read it, and how it runs. A domain at the top level also names an icon and a colour, chosen by what the domain is about and different from its neighbours'; keep red, orange and gold for warnings, and do not change one already chosen. Do not repeat any of them under the first heading.\n\nBefore saving. Cover the links and read the page: do you know the domain in outline? Leave no placeholder.",
  "page": {
    "id": "template-domain-readme",
    "title": "Overview of a domain",
    "description": "Use it for the overview of a domain: every chapter of it, in reading order, with what each one settles.",
    "keywords": [
      "readme",
      "overview",
      "domain",
      "chapters"
    ]
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/06-blocks.md § Domain README · 05-pages.md § Masthead and opening
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->

## Overview

{What the domain is for, and what you can do once you have read the path}

## Map

{A drawing of the chapters in reading order}

## {Chapter}

{What the chapter settles, in one sentence}

{What was decided, why, and what follows for somebody who builds here}

**Helps you decide:** {what you settle there}. [{Chapter}]({link})

## Shared rules

| Rule | Decided in | Relied on in |
| --- | --- | --- |
| {rule} | {part} | {part} |
