<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/artifacts/workstreams/infra-template.md",
        "section": null,
        "seen": "b0a1f961"
      }
    ]
  },
  "agentInstructions": "Before writing. Read the workstream's Overview, its other pages, every open and answered question, and what was agreed in chat. Then read the product: the estate as it is declared today, on a laptop and in each environment. List what is known. Each item belongs on this page, on another page, or is left out for a reason.\n\nWho reads it. A builder, on the team or at a partner: an engineer, a designer, a product, operations or security person. They were not in the chat and may not know this part of the product. They read to understand the work and to decide on it. Write you, never the developer. They read in this order, and each step must be enough for someone who stops there: Today tells what stands now; the first paragraph of each thing tells what will stand and why it is needed; Manifest and Values are what they review; Plan is what they approve, so it must hold the cost and the way back. Many readers here have never run this estate. Say what a resource does for the product before you name the service behind it. Use everyday words, and explain a product word the first time it appears. Leave out numbers of questions and orders, and how the agent carries the work out.\n\nChoosing a block. Ask what the reader needs to do at that place. To follow a reason, write sentences. To see how something moves or connects, draw a diagram. To pick out several of one kind, write a list. To compare things on the same points, use a table. When unsure, write sentences.\n\nToday. What stands now, on a laptop and in an environment, by the names the estate uses, and what this work needs that is not there. Say which platforms and which environments you mean. Where the page changes a declaration, show it as it is.\n\nProposed. One ### for each thing the page delivers, its title the deliverable's own, a noun. A thing here is a resource or a node: something an organization, a platform or an environment declares. Under it, one or two short paragraphs say what it gives the product, which platforms and environments get it, what happens to the product when it is down, and why this one and not another. Then one #### for each piece of it that changes, from the pieces below. A piece that does not change is left out, and a thing that one paragraph explains whole needs no piece at all. End with a link to where the thing is written in its repository, once it is written. Where something is not decided, say it is open, name the options in plain words and say which one is proposed. Never write an open choice as if it were settled.\n\nManifest. What is declared, as a diff against the file as it is, with the name of the file. Show only the lines that change. Say in words what a person chooses here and what follows from it on its own, because the reader has to know which lines are theirs to decide. Too thin: a schedule for the invitations. Right: the platform declares one schedule more, which starts the invitation run at seven each morning, Mumbai time; then the one line it adds beside the payout schedule in the platform's file; then a sentence that says a person chooses only the time and the zone, and that what the run does is the academies module's own.\n\nValues. Each setting that matters, its value, and why that value. Say what a person would notice if it were higher or lower, and which ones can be changed later without a rebuild. A table fits, since every setting is read on the same points. Never write a secret's value: say its name and where it is set. Too thin: time, 07:00. Right: the run starts at seven, Mumbai time, so a reminder is in the teacher's inbox before their day begins; an hour later would only move the email, and it can be changed at any time by an apply.\n\nPlan. What an apply makes, changes or removes, first on a laptop and then in an environment. Say whether anything stops while it runs, how long that lasts if it is known, what it costs each month with the source of the figure, or that the cost is not known yet. Then say how to go back, and what is lost by going back. Name anything that is replaced and not changed in place, because that is where data is lost. Too thin: the schedule is added. Right: on a laptop nothing runs by itself, and a developer starts the run by hand; in an environment an apply adds one schedule and touches nothing that stands, so nothing stops; to go back, take the line out and apply again; no invitation is lost, but reminders stop, and an invitation past its seven days waits for the next run to be marked expired.\n\nWhere it lands. One line for each repository this page changes: its name in bold, then what happens there. Then one tree of those repositories, with each folder of a deep path on a line of its own. Each line that changes says new, changed or removed, then what in a few words. The documents the page adds stand inside the tree, beside the code. A reader uses it to find the place, so name real paths and leave out files that only move along.\n\nBefore saving. Read the page as somebody who was not in the chat. After each part, ask what they would still have to ask, and answer it there. Go through your list again, check that a name is spelled the same on every page of the work, and leave no placeholder.",
  "page": {
    "id": "template-workstreams-infra",
    "title": "Infra page of a workstream",
    "description": "Use it for a workstream's page on what runs the product: the resources and nodes it declares, their settings and what an apply does.",
    "keywords": [
      "workstream",
      "infra",
      "resource",
      "node",
      "estate",
      "manifest",
      "settings",
      "plan",
      "cost"
    ]
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § Page templates · § Page kind templates
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->

## Today

{What stands now, on a laptop and in an environment, and what is missing}

## Proposed

### {Resource or node}

{What it gives the product, who gets it and why this one}

#### Manifest

{What is declared, as a diff}

#### Values

{Each setting, its value and why; never a secret's value}

#### Plan

{What an apply makes, changes or removes, on a laptop and in an environment; what it costs; how to go back}

## Where it lands

**{repository}** {what happens there}

```tree
{repository}/
  {folder}/
    {file or folder}   {new, changed or removed} · {what}
```
