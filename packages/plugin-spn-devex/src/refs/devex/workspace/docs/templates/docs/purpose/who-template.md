<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/docs/purpose/who-template.md",
        "section": null,
        "seen": "c7f05efe"
      }
    ]
  },
  "agentInstructions": "Before writing. Read the list of people the organization and the product already keep, with their names, and the same page one level up. Every person on this page is on that list, under that name, because every other page points here.\n\nWho reads it. A builder of any kind, on the team or at a partner: an engineer, a product manager, a designer, somebody in operations or security. They were not there when it was decided. They are deciding whether to build on what this makes, or have just joined. They read the six purpose pages in one order: why, vision, who, what, how, goals. On this page they look for themselves, and for the person they build for. They read the group they belong to and skip the other. Write you, in plain words, and explain a word of our own where it first appears. Never write a rule's number in a sentence.\n\nThe level. An organization and a product write this page. A repository writes none and links up.\n\nA section marked as optional below is written once it is real. An empty or invented section is worse than none.\n\nOverview. The two sides, those who use what is made and those who make it, and how they meet. A short paragraph, with a drawing when there are more than three kinds of people.\n\nCustomers. Everybody who uses it, an organization or a person, and the people inside that organization. For each: who they are, what they come to do, how often, and what matters to them. Too thin: school lead, manages a school. Right: a school lead teaches too, and looks after three to twenty colleagues; they come about once a week, more often before a term, and what matters is seeing who is missing without asking. The list itself is drawn from the people that are kept, so write what the list cannot say: how they relate and who decides.\n\nBuilders. Everybody who makes it, by what they do. An organization shows its functions and teams; a product shows its own team and whom it borrows from.\n\nOut of scope. Optional. Whom it is not for, and where they are better served. Say it plainly: it saves that reader an hour.\n\nThe page's head. The page opens with a head of its own above the first heading. The title is Who, the one word. The description is one plain sentence of at most 160 characters that says what is true for the reader, with no figure and no slogan. The summary is one paragraph: what the page is, why somebody would read it, and how it runs. Do not repeat any of them under the first heading.\n\nBefore saving. Check each name against the list it comes from, letter by letter. Leave no placeholder.",
  "page": {
    "id": "template-purpose-who",
    "title": "Who page of the purpose",
    "description": "Use it for the page that says whom an organization or a product serves, and who builds it.",
    "keywords": [
      "purpose",
      "who",
      "customers",
      "builders",
      "people"
    ]
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/02-document.md § The Purpose pages
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->

## Overview

{The two sides, who is on each, and how they meet}

## Customers

{Who they are, what they come to do, and how they relate}

::dataset{source="dataset:{where the people are kept}" view=table columns=name,kind,group,about sort=group filter={the customers}}

## Builders

{Who makes it, by what they do}

::dataset{source="dataset:{where the people are kept}" view=table columns=name,kind,group,about sort=group filter={the builders}}

## Out of scope

{Whom it is not for, and where they are better served}
