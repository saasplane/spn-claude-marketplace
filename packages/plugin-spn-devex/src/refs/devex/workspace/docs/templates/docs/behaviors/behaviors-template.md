<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/docs/behaviors/behaviors-template.md",
        "section": null,
        "seen": "16f53d41"
      }
    ]
  },
  "agentInstructions": "Before writing. Read the page that says what the thing is, the list of people it serves, and the running product where it exists. Go through every state and every refusal: each one somebody can meet is a promise. Do not write a promise from the code's functions, write it from what a person does.\n\nWho reads it. A builder of any kind, on the team or at a partner: an engineer, a product manager, a designer, somebody in operations or security. They were not there when it was decided. A product person checks that this is what was meant. An engineer builds to it. Somebody who tests turns each row into a test. They read one row at a time, so each row must make sense alone. Write you, in plain words, and explain a word of our own where it first appears. Never write a rule's number in a sentence.\n\nOverview. One sentence that names the thing whose promises these are, with a link to its page. Add a second only when the promises need something said about all of them.\n\nPromises. One table, one promise a row. Who is one person from the list of people, by the name used there. Does is one action, in the words that person would use. Sees is what they observe afterwards, exactly enough that two people would agree whether it happened. It is the acceptance, so write the words on the screen, the state it is in or the answer that comes back. Too thin: a lead can invite teachers, and it works. Right: a school lead pastes five addresses of which one is already a member, and checks the list; that line says Already a member, the other four say Will be sent, and Send stays off until the line is corrected or removed. One row holds one promise: an and in Does usually means two rows.\n\nWhat to cover. The path that works. Each refusal. What somebody without the permission sees. What happens when nothing is there yet, when it is done twice, and when a time runs out. Leave out what no person can observe, such as how it is stored.\n\nThe columns that others fill. An id is given once and never used again for something else. Type, tier, status and the date are filled as the promise is built and proved; a promise nobody has built yet says so. Never write that something is proved.\n\nAfter the table. Only what the page needs besides, such as the ids that are no longer used. If the topic is large, group the rows under headings a person would understand.\n\nThe page's head. The page opens with a head of its own above the first heading. The title is the topic's name. The description is one plain sentence of at most 160 characters that says what is true for the reader, with no figure and no slogan. The summary is one paragraph: what the page is, why somebody would read it, and how it runs. Do not repeat any of them under the first heading.\n\nBefore saving. Hand each row to somebody in your mind who has never seen the product: could they check it? Leave no placeholder.",
  "page": {
    "id": "template-behaviors",
    "title": "Behaviours page",
    "description": "Use it for the page that lists what a person or a partner can rely on, for one topic.",
    "keywords": [
      "behaviours",
      "promises",
      "who",
      "does",
      "sees"
    ]
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/03-tree.md § What — behaviors · 02-document.md § Personas table · doc-sets.md § What each seat holds
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->

## Overview

[{Thing}]({its page}) makes the promises below. Each row says what somebody can do, and what they see when they do it.

## Promises

| Id | Who | Does | Sees | Type | Tier | Status | Updated at |
| --- | --- | --- | --- | --- | --- | --- | --- |
| {DOMAIN}.{TOPIC}.{such as 01} | {Person} | {one action, in their words} | {what they observe afterwards} | PROMISE | — | — | — |
