<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/artifacts/workstreams/analytics-template.md",
        "section": null,
        "seen": "25942c4d"
      }
    ]
  },
  "agentInstructions": "Before writing. Read the workstream's Overview, its other pages, every open and answered question, and what was agreed in chat. Then read the product: the records the figures come from, who may see them, and what is counted today. List what is known. Each item belongs on this page, on another page, or is left out for a reason.\n\nWho reads it. A builder, on the team or at a partner: an engineer, a designer, a product, operations or security person. They were not in the chat and may not know this part of the product. They read to understand the work and to decide on it. Write you, never the developer. They read in this order, and each step must be enough for someone who stops there: Today tells what cannot be answered now; the first paragraph of each thing tells which question it answers and what somebody does with the answer; Metrics is where they check that the figure means what they think; View and Source are for whoever builds it. A figure that two people read in two ways is worse than none, so say exactly what is counted. Use everyday words, and explain a product word the first time it appears. Leave out numbers of questions and orders, and how the agent carries the work out.\n\nChoosing a block. Ask what the reader needs to do at that place. To follow a reason, write sentences. To see how something moves or connects, draw a diagram. To pick out several of one kind, write a list. To compare things on the same points, use a table. When unsure, write sentences.\n\nToday. What is counted now and where it is read, by its real name, and the question it cannot answer. Say how people answer that question today, if they do.\n\nProposed. One ### for each thing the page delivers, its title the deliverable's own, a noun. A thing here is a dashboard, a report or a source. Under it, one or two short paragraphs say the question it answers, who asks it and how often, and what they do differently once they know. Leave out a figure nobody acts on. Then one #### for each piece of it that changes, from the pieces below. A piece that does not change is left out, and a thing that one paragraph explains whole needs no piece at all. End with a link to where the thing is written in its repository, once it is written. Where something is not decided, say it is open, name the options in plain words and say which one is proposed. Never write an open choice as if it were settled.\n\nMetrics. For each figure: its name as the reader sees it, what is counted, from which record, over which time, and what is not counted. Say which way is good news where that is not plain, and what happens to a record that changes later, such as an invitation that is withdrawn. A table fits several figures; one figure is a sentence. Too thin: invitations sent and accepted. Right: invitations accepted is the share of the invitations sent in the dates picked that a teacher said yes to within seven days; one still waiting is not counted yet, so the last seven days always read as not known; one the lead withdrew is left out, because nobody refused it; higher is better.\n\nView. How each figure is shown and why that form: a number beside the period before, a trend, a breakdown. Say what a person can filter, what the page shows before they choose anything, and what they see where there is no figure, since no figure and zero are different answers. Too thin: a chart of invitations by school. Right: the share accepted stands first, beside the month before; under it a row for each school with its invitations sent, accepted, expired and withdrawn, because the question is which school needs help; a person can pick the dates and one school; a school that has sent none says so, and is never drawn as zero percent.\n\nSource. Where the figures come from: the owner's records as they stand now, a history the owner keeps, or the facts kept in the warehouse. Say how fresh they are and how the reader can tell, from which day there is history, who may read them, and what is hidden because it would point at one person. Show the shape where it changes, as code. Too thin: reads the invitations. Right: it reads the academies module's own invitation records as they stand, so a figure is never older than the page; a withdrawn invitation is kept for 30 days, so that count looks back no further; it holds counts for each school and never an email address, and only Atelier's own team may read across schools.\n\nWhere it lands. One line for each repository this page changes: its name in bold, then what happens there. Then one tree of those repositories, with each folder of a deep path on a line of its own. Each line that changes says new, changed or removed, then what in a few words. The documents the page adds stand inside the tree, beside the code. A reader uses it to find the place, so name real paths and leave out files that only move along.\n\nBefore saving. Read the page as somebody who was not in the chat. After each part, ask what they would still have to ask, and answer it there. Go through your list again, check that a name is spelled the same on every page of the work, and leave no placeholder.",
  "page": {
    "id": "template-workstreams-analytics",
    "title": "Analytics page of a workstream",
    "description": "Use it for a workstream's page on what is counted: its dashboards, reports and sources, and the question each one answers.",
    "keywords": [
      "workstream",
      "analytics",
      "dashboard",
      "report",
      "source",
      "metric",
      "filter"
    ]
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § Page templates · § Page kind templates
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->

## Today

{What is counted now, and the question it cannot answer}

## Proposed

### {Dashboard, report or source}

{The question it answers, for whom, and what they do with the answer}

#### Metrics

{What is counted, from which records, and what is not counted}

#### View

{How it is shown, and what a person can filter}

#### Source

{Where the figures come from, how fresh they are, and the shape where it changes}

## Where it lands

**{repository}** {what happens there}

```tree
{repository}/
  {folder}/
    {file or folder}   {new, changed or removed} · {what}
```
