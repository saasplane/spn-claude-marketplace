<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/artifacts/workstreams/apps-template.md",
        "section": null,
        "seen": "9a621060"
      }
    ]
  },
  "agentInstructions": "Before writing. Read the workstream's Overview, its other pages, every open and answered question, and what was agreed in chat. Then read the product: the code as it is today, its contract, its service and the pages this work touches. List what is known. Each item belongs on this page, on another page, or is left out for a reason.\n\nWho reads it. A builder, on the team or at a partner: an engineer, a designer, a product, operations or security person. They were not in the chat and may not know this part of the product. They read to understand the work and to decide on it. Write you, never the developer. They read in this order, and each step must be enough for someone who stops there: Today tells what the code gives now; the first paragraph of each thing tells what it gives after, and to whom; Contract is what every other builder has to live with, so it is read hardest; Server, Web and Tests are for the one who builds or reviews that part. A partner reads the contract to learn what they can call and what may break for them. Use everyday words, and explain a product word the first time it appears. Leave out numbers of questions and orders, and how the agent carries the work out.\n\nChoosing a block. Ask what the reader needs to do at that place. To follow a reason, write sentences. To see how something moves or connects, draw a diagram. To pick out several of one kind, write a list. To compare things on the same points, use a table. When unsure, write sentences.\n\nToday. What the modules, apps or packages do now, by their real names, and what is missing for this work. Where the page changes a contract, show the lines as they are. Name what already does part of the job, so nobody builds it twice. No history, and no judgement of the old code.\n\nProposed. One ### for each thing the page delivers, its title the deliverable's own, a noun. A thing here is a module, an app or a package. Under it, one or two short paragraphs say what it is for, what it owns, who uses it and why it stands alone and not inside another one. Then one #### for each piece of it that changes, from the pieces below. A piece that does not change is left out, and a thing that one paragraph explains whole needs no piece at all. End with a link to where the thing is written in its repository, once it is written. Where something is not decided, say it is open, name the options in plain words and say which one is proposed. Never write an open choice as if it were settled.\n\nContract. What others may rely on: the states, the commands with what they take and answer, the permissions, the errors and the events. Show what changes as a diff and what is new as code, in the project's own language and naming, only the lines a reader has to judge. Before it, say in a sentence or two what the change lets somebody do; after it, say what is not obvious, such as why a field may be empty. Say whether something that worked stops working, and for whom. Too thin: a command for sending a list, and its errors. Right: one command takes the whole list, because a lead should never have to work out which half was sent; then the command's shape, with the school, the role and one to twenty addresses; then the reasons an address can be refused, already a member, already invited, not an email or over the plan's limit; then a line that says the answer comes for each address, since the lead's next step is to correct one.\n\nServer. What it does when it is called, in the order it happens: what it checks, reads, writes and sends, and what it refuses. Say what happens when a step fails half way, when the same message comes twice, and when two people act at once, where that can happen here. A call that passes through several parts is clearer as a sequence diagram with a line of words under it. Too thin: sends the invitations. Right: it checks every address, then counts the members and the waiting invitations against the plan, then writes all the invitations together or none of them, and only then asks for the emails to be sent; a list with one bad line changes nothing and answers with the reason for that line.\n\nWeb. The pages, hooks and links it gives an app, what an app has to set up to use them, and what it can leave out. Too thin: the Teachers page. Right: the studio gets the Teachers page and the sheet for a list, and an app that mounts them gives the page a place in its menu. How they look is on the Surface page: link it.\n\nTests. What is proved, said as what somebody can rely on, and at which level: a rule alone, the service with its store, or a person's path in a browser. Name the cases that would hurt most if they were wrong. Too thin: the command is tested. Right: with the service and its store, a list with one bad address sends nothing; a school of 18 that pastes five names is refused before any email goes; a lead of one school cannot see or send another school's invitations. Never a count of tests.\n\nWhere it lands. One line for each repository this page changes: its name in bold, then what happens there. Then one tree of those repositories, with each folder of a deep path on a line of its own. Each line that changes says new, changed or removed, then what in a few words. The documents the page adds stand inside the tree, beside the code. A reader uses it to find the place, so name real paths and leave out files that only move along.\n\nBefore saving. Read the page as somebody who was not in the chat. After each part, ask what they would still have to ask, and answer it there. Go through your list again, check that a name is spelled the same on every page of the work, and leave no placeholder.",
  "page": {
    "id": "template-workstreams-apps",
    "title": "Apps page of a workstream",
    "description": "Use it for a workstream's page on code: the modules, apps and packages it adds or changes, and what each gives the others.",
    "keywords": [
      "workstream",
      "apps",
      "module",
      "app",
      "package",
      "contract",
      "server",
      "web",
      "tests"
    ]
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § Page templates · § Page kind templates
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->

## Today

{What the code gives now, by its real names, and what is missing}

## Proposed

### {Module, app or package}

{What it is for, what it owns, who uses it and why it stands alone}

#### Contract

{The states, commands, permissions and errors that change, as a diff; a new one as code}

#### Server

{What it does when it is called: what it reads, writes, sends and refuses}

#### Web

{The pages and hooks it gives an app, with a link to how they look}

#### Tests

{What is proved, and at which level}

## Where it lands

**{repository}** {what happens there}

```tree
{repository}/
  {folder}/
    {file or folder}   {new, changed or removed} · {what}
```
