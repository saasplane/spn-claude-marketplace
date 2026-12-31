<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/artifacts/workstreams/product-template.md",
        "section": null,
        "seen": "0f20b93e"
      }
    ]
  },
  "agentInstructions": "Before writing. Read the workstream's Overview, its other pages, every open and answered question, and what was agreed in chat. Then read the product: how it works today, in its documents and in the running app. List what is known. Each item belongs on this page, on another page, or is left out for a reason.\n\nWho reads it. A builder, on the team or at a partner: an engineer, a designer, a product, operations or security person. They were not in the chat and may not know this part of the product. They read to understand the work and to decide on it. Write you, never the developer. They read in this order, and each step must be enough for someone who stops there: Today tells what a person can and cannot do now; the first paragraph of each thing tells what it becomes and why; the pieces under it are for the reader who builds or tests that thing; Where it lands is for the one who opens the files. Someone who designs the screens or writes the code starts from this page, so its words are the words the other pages use. Use everyday words, and explain a product word the first time it appears. Leave out numbers of questions and orders, and how the agent carries the work out.\n\nChoosing a block. Ask what the reader needs to do at that place. To follow a reason, write sentences. To see how something moves or connects, draw a diagram. To pick out several of one kind, write a list. To compare things on the same points, use a table. When unsure, write sentences.\n\nToday. What a person can do now, by the real names of the product, and where it stops them. Say who meets the limit and what they do instead. Where the page changes something that exists, show that thing as it is: its states, its rules, or the path a person walks. One to three paragraphs is usual. Say it plainly when nothing exists yet, and say what people use in its place. Nothing about how it will be built.\n\nProposed. One ### for each thing the page delivers, its title the deliverable's own, a noun. A thing here is a purpose, a domain, a construct (one thing the product keeps, such as an invitation), a journey or a set of goals. Under it, one or two short paragraphs say what it becomes and why it has that shape: what it is for, what it owns, and what stays with others. Then one #### for each piece of it that changes, from the pieces below. A piece that does not change is left out, and a thing that one paragraph explains whole needs no piece at all. End with a link to where the thing is written in its repository, once it is written. Where something is not decided, say it is open, name the options in plain words and say which one is proposed. Never write an open choice as if it were settled.\n\nBehaviours. What a person or a partner can now rely on, in their own words: who, what they do, what they see. Give what is refused as well as what works, because a builder needs both. Where a promise changes, say how it is today and how it becomes. Several promises are a list; a table fits when each one has a before and an after. Too thin: a lead can invite several teachers at once. Right: a school lead pastes up to twenty addresses and sees, line by line, what will be sent and what will not, and why; nothing is sent while one line is wrong; a list that would pass the plan's twenty teachers is refused before anything goes out; a teacher still joins only by saying yes.\n\nConstruct. The thing itself: what it is in one sentence, what it owns, what belongs to another part, the states it goes through and what moves it from one to the next. Where its contract changes, show the lines that change; where it is new, show the shape. Say in words why each part is there, since a shape alone explains nothing. States that turn into each other are clearer drawn than told. Too thin: an invitation is sent to one email and is waiting, accepted, expired or withdrawn. Right: an invitation is one school's offer to one email address; it waits for seven days, and ends as accepted when the teacher says yes, as expired when nobody answers, or as withdrawn when the lead takes it back; while it waits it holds one of the plan's places, so a school learns it is full before the emails go; the membership itself belongs to the school and starts only at the yes; whether a withdrawn invitation stays in the list is open, and 30 days is proposed.\n\nJourney. Who walks it, where they start, and what they have when it ends. Then each step in the order it is walked: what the person does and what they see. Numbered steps fit a straight path, and a diagram fits one that branches. Say what happens when a step cannot finish. Too thin: a lead invites their teachers. Right: a school lead opens the Teachers page, pastes the addresses from an email and checks the list; a wrong line shows its reason beside it, and the lead corrects it or takes it out; the lead sends, and lands back on the same page with everybody under Waiting; where sending fails, the list stays as it was typed and the page says that nothing was sent.\n\nGoals. They stand under the thing they are the goals of; give goals a ### of their own only where they belong to no other thing on the page, such as the goals of a whole product. Say what should move, from what today to what, by when it is read, and how it is counted. Where nobody has measured it, say so and say how it will be. Never invent a figure. Too thin: schools fill faster. Right: each of the first twelve schools wrote to support to add its teachers; the goal is that a school fills its places without a support request, read from the requests that ask for a teacher to be added. A page rarely holds more than three.\n\nWhere it lands. One line for each repository this page changes: its name in bold, then what happens there. Then one tree of those repositories, with each folder of a deep path on a line of its own. Each line that changes says new, changed or removed, then what in a few words. The documents the page adds stand inside the tree, beside the code. A reader uses it to find the place, so name real paths and leave out files that only move along.\n\nBefore saving. Read the page as somebody who was not in the chat. After each part, ask what they would still have to ask, and answer it there. Go through your list again, check that a name is spelled the same on every page of the work, and leave no placeholder.",
  "page": {
    "id": "template-workstreams-product",
    "title": "Product page of a workstream",
    "description": "Use it for a workstream's page on what the product is and does: its purpose, its domains, the things in it, its journeys and its goals.",
    "keywords": [
      "workstream",
      "product",
      "purpose",
      "domain",
      "construct",
      "journey",
      "goals",
      "behaviours"
    ]
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § Page templates · § Page kind templates
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->

## Today

{What a person can do now, by the real names, and where it stops them}

## Proposed

### {Purpose, domain, construct, journey or goals}

{What it becomes and why, in one or two short paragraphs}

#### Behaviours

{What a person or a partner can now rely on, as it is and as it becomes}

#### Construct

{The thing, what it owns, what stays with others, and its contract where it changes}

#### Journey

{Who walks it, from where to what outcome, step by step}

#### Goals

{What should move, from what to what, and how it is measured}

## Where it lands

**{repository}** {what happens there}

```tree
{repository}/
  {folder}/
    {file or folder}   {new, changed or removed} · {what}
```
