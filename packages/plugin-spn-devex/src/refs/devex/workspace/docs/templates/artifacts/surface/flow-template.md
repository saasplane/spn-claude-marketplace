<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/artifacts/surface/flow-template.md",
        "section": null,
        "seen": "ea81ebdb"
      }
    ]
  },
  "agentInstructions": "Before writing. Walk the flow in the running app, signed in as the person it is for, on a phone and on a desktop. Write down each screen in the order you met it, and where you could have gone wrong or stopped. Read which sign-in each step needs.\n\nWho reads it. A builder, on the team or at a partner: a designer who judges the look, an engineer who builds on it, a product person who wants to see what exists. They did not make these screens. They read the opening to know the task, then go down the page as the person in the app would, and stop at the step they came for. Write you, and use the names people see on the screen, not the names in the code, except where the reader needs the code's name to use the thing.\n\nThe opening. No heading. Who walks the flow, where they start, and what they have when it ends. Say how long it usually takes when that shapes the screens. Too thin: the person walks the tag pages. Right: a school lead brings in the teachers of a new term, from a list of emails to everybody invited; they do it once or twice a year, so the screen explains each step.\n\nEach step. One heading for each screen the person reaches, named as what they do there: Paste the emails, not Invite sheet. Under it, one or two sentences: what they do, what they decide and what takes them on. Then the screen itself, drawn: the running screen where it is built, a drawing of its layout where it is not. Never describe a screen in place of showing it. Where a step can fail, say what the person sees and how they get back on the path. Two things done on one screen are one step.\n\nWhat stays out. What a unit is made of and why a screen is arranged as it is belong on their own pages: link them.\n\nBefore saving. Walk the flow again with the page beside you. Every step you made is on it, in that order. Leave no placeholder.",
  "page": {
    "id": "template-surface-flow",
    "title": "Flow on a Surface site",
    "description": "Use it for the page that shows the screens a person walks in order to finish one task.",
    "keywords": [
      "surface",
      "flow",
      "steps",
      "screens",
      "task"
    ]
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § Surface site
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->

{Who walks the flow, where they start, and what they have when it ends}

## {What the person does at this step}

{What they do, what they decide, and what takes them on}

::surface-screen{app={app package} page={page key}}
