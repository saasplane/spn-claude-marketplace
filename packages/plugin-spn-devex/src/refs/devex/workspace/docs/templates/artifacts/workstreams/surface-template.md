<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/artifacts/workstreams/surface-template.md",
        "section": null,
        "seen": "cb473ecc"
      }
    ]
  },
  "agentInstructions": "Before writing. Read the workstream's Overview, its other pages, every open and answered question, and what was agreed in chat. Then read the product: the screens as they run today, and the records and permissions behind each one. List what is known. Each item belongs on this page, on another page, or is left out for a reason.\n\nWho reads it. A builder, on the team or at a partner: an engineer, a designer, a product, operations or security person. They were not in the chat and may not know this part of the product. They read to understand the work and to decide on it. Write you, never the developer. They read in this order, and each step must be enough for someone who stops there: Today tells what people meet now; the first paragraph of each thing tells what changes for the person at the screen; Screen shows it; States and Records are for whoever builds and tests it. A designer judges the arrangement and the words, an engineer looks for what each part needs, so both must be there. Use everyday words, and explain a product word the first time it appears. Leave out numbers of questions and orders, and how the agent carries the work out.\n\nChoosing a block. Ask what the reader needs to do at that place. To follow a reason, write sentences. To see how something moves or connects, draw a diagram. To pick out several of one kind, write a list. To compare things on the same points, use a table. When unsure, write sentences.\n\nToday. What people see now, by the names on the screen, what they have to do to get their task done, and where it falls short. Show the screen as it is where the page changes it, as a link to the running one or a picture of it. Say it plainly when no screen exists, and name what comes closest, such as a unit of the design system that no app uses yet.\n\nProposed. One ### for each thing the page delivers, its title the deliverable's own, a noun. A thing here is a screen or page, a flow, a layout, a design language, or a unit: a container, a widget, a component or an overlay. Under it, one or two short paragraphs say what it becomes, for whom, and why this arrangement and not the obvious other one. For a flow, say who walks it, from where to what outcome, then the steps in order, each with the screen it is on. For a layout, say the frame, its width and what stands in the bar on a phone. For a language, say which parts change, from what to what. For a unit, say what it is for and why the nearest one that exists does not do; where what it takes changes, show those lines. Then one #### for each piece of it that changes, from the pieces below. A piece that does not change is left out, and a thing that one paragraph explains whole needs no piece at all. End with a link to where the thing is written in its repository, once it is written. Where something is not decided, say it is open, name the options in plain words and say which one is proposed. Never write an open choice as if it were settled.\n\nScreen. Who comes, how often and what for, and the permission it asks for where it has one. Then how the page is arranged: which kind of page it is and why it fits the task, what stands first and why. Draw it as a surface tree while it is only planned, and link the running screen once it exists. Say what changes on a phone, unless the page only stacks. For an overlay, say why it interrupts, how a person leaves it, and what is kept when they do. Too thin: a list of teachers and invitations, in groups. Right: a school lead opens the Teachers page about once a week, and every day in the two weeks before a term, to see who is still missing; so the invitations that wait stand first, then the expired ones, then the people who joined, and each group carries the one action that fits it; it asks for the permission to manage members, and a teacher without it sees only the names; on a phone the groups become tabs, with Waiting first.\n\nStates. What a person sees when the page loads, is empty, fails, is refused or waits for something, with the words they read and what they can do next. Write only the states that can happen here, and leave the piece out for a unit that has none. Several states are easy to compare in a table; one or two are sentences. Too thin: empty and failed. Right: with nobody invited yet, the page says No teachers yet, and asks the lead to paste their emails to invite them together; when the list cannot load, it says so in one sentence and offers Try again; an invitation on its last day reads Ends today, in words and not by colour alone.\n\nRecords. What each part shows and the record and field it comes from, and what a person can change there. This tells the engineer what the screen has to ask for, and shows early where a field is missing. Use a table when there are many parts. Too thin: the row shows the invitation. Right: a waiting row shows the invitation's email and the days left, counted from the day it expires, and the lead can withdraw it; the places left are the plan's limit less those who joined and those who wait. Leave it out when the parts stay as they are. The server's own contract belongs on the Apps page: link it, do not repeat it.\n\nWhere it lands. One line for each repository this page changes: its name in bold, then what happens there. Then one tree of those repositories, with each folder of a deep path on a line of its own. Each line that changes says new, changed or removed, then what in a few words. The documents the page adds stand inside the tree, beside the code. A reader uses it to find the place, so name real paths and leave out files that only move along.\n\nBefore saving. Read the page as somebody who was not in the chat. After each part, ask what they would still have to ask, and answer it there. Go through your list again, check that a name is spelled the same on every page of the work, and leave no placeholder.",
  "page": {
    "id": "template-workstreams-surface",
    "title": "Surface page of a workstream",
    "description": "Use it for a workstream's page on what people see: its screens, flows, layouts, language and units.",
    "keywords": [
      "workstream",
      "surface",
      "screen",
      "page",
      "flow",
      "layout",
      "language",
      "unit",
      "component",
      "overlay",
      "states"
    ]
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § Page templates · § Page kind templates
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->

## Today

{What people see now, by the names on the screen, and where it falls short}

## Proposed

### {Screen, flow, layout, language or unit}

{What it becomes, for whom and why, in one or two short paragraphs}

#### Screen

{Who comes and what for, and how the page is arranged: a surface tree until it is built, a link once it runs}

#### States

{What a person sees when it loads, is empty, fails or is refused: only those that can happen}

#### Records

{What each part shows, and the record it comes from}

## Where it lands

**{repository}** {what happens there}

```tree
{repository}/
  {folder}/
    {file or folder}   {new, changed or removed} · {what}
```
