<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/artifacts/surface/app-template.md",
        "section": null,
        "seen": "9e24bea1"
      }
    ]
  },
  "agentInstructions": "Before writing. Open the running app and sign in as the person it is for. Read its real menu, group by group, and which screen each entry opens. Read what the app was made for and the journeys it serves. Find the screens the menu does not name.\n\nWho reads it. A builder, on the team or at a partner: a designer who judges the look, an engineer who builds on it, a product person who wants to see what exists. They did not make these screens. They read the opening to know whether this is the app they mean, then use the menu as a map and leave for the screen they need. Write you, and use the names people see on the screen, not the names in the code, except where the reader needs the code's name to use the thing.\n\nThe opening. No heading. What the app is for, whose work it carries, and what they get done in it, in one or two sentences. Then what sets it apart from the other apps of the product, if there are several. Too thin: the app has five groups of pages. Right: the studio is where a teacher runs their workshops: they plan sessions, see who booked and get paid. A school lead also brings in their teachers here.\n\nWho it is for. The person, what they come for, how often, and on what device, since that decides how its screens are shaped. One paragraph. Say who else signs in and what they cannot see.\n\nIts menu. Every entry, in the real order of the menu, with its group and the screen it opens, linked. A table fits, since each entry has the same three facts. Put the screens the menu does not name last, in a group called Outside the menu.\n\nBefore saving. Compare the menu with the running app once more, line by line. Leave no placeholder.",
  "page": {
    "id": "template-surface-app",
    "title": "App overview on a Surface site",
    "description": "Use it for the page that says what an app is, who it is for, and what its menu holds.",
    "keywords": [
      "surface",
      "app",
      "overview",
      "menu",
      "screens"
    ]
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § Surface site
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->

{What the app is for, whose work it carries, and what they get done in it}

## Who it is for

{The person, what they come for, how often and on what device}

## Its menu

| Group | Entry | Screen |
| --- | --- | --- |
| {group} | {entry} | [{screen}]({its page}) |
