<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/artifacts/surface/module-template.md",
        "section": null,
        "seen": "248a8241"
      }
    ]
  },
  "agentInstructions": "Before writing. Read what the module is for and whom it serves, then everything it gives an app: its pages, containers, widgets and components. Open the pages in a running app.\n\nWho reads it. A builder, on the team or at a partner: a designer who judges the look, an engineer who builds on it, a product person who wants to see what exists. They did not make these screens. An engineer comes to find the unit to place in their app. A designer comes to see what the module already draws. Both read the opening, then look through the list. Write you, and use the names people see on the screen, not the names in the code, except where the reader needs the code's name to use the thing.\n\nThe opening. No heading. What a person can do because the module is there, who meets it and in which app. Too thin: the module holds eleven pages and the units beneath them. Right: this module sends the product's messages; an administrator decides here what is sent and in which words, and sees whether each message arrived.\n\nWhat it ships. Every unit an app may use, grouped by where it is placed: pages first, then containers, widgets and components. For each, its name, linked, and one line that says what it shows and when to reach for it. A table fits. Write the line for somebody choosing between two units, so it says what sets this one apart. Too thin: a tag as one line. Right: one tag with its colour, for a list or a picker; for all the tags on a record, use the tag list. Leave out a group the module has nothing for.\n\nBefore saving. For each unit, ask whether its line would help somebody choose it or pass it over. Leave no placeholder.",
  "page": {
    "id": "template-surface-module",
    "title": "Module overview on a Surface site",
    "description": "Use it for the page that says what a module gives a person, and which screens and units it ships.",
    "keywords": [
      "surface",
      "module",
      "overview",
      "units",
      "screens"
    ]
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § Surface site
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->

{What a person can do because the module is there, who meets it, and in which app}

## What it ships

| Layer | Unit | What it shows |
| --- | --- | --- |
| {Page, Container, Widget or Component} | [{unit}]({its page}) | {what it shows, and when to reach for it} |
