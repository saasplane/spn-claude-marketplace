<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/artifacts/workstreams/overview-template.md",
        "section": null,
        "seen": "9a674da4"
      }
    ]
  },
  "agentInstructions": "Before writing. Read any earlier page of this work, every open and answered question, what was agreed in chat, and how the product works today. List what is known. Each item belongs on this page, on another page, or is left out for a reason.\n\nWho reads it. A builder, on the team or at a partner: an engineer, a designer, a product, operations or security person. They were not in the chat and may not know this part of the product. They read to understand the work and to decide on it. Write you, never the developer. They read in this order, and each step must be enough for someone who stops there: the opening of Why and of What tells what this is and whether it matters to them; the domain they work in tells what changes for them, without reading the other domains; How and Risks tell how it fits together and what to watch. Use everyday words, and explain a product word the first time it appears. Leave out numbers of questions and orders, and how the agent carries the work out.\n\nChoosing a block. Ask what the reader needs to do at that place. To follow a reason, write sentences. To see how something moves or connects, draw a diagram. To pick out several of one kind, write a list. To compare things on the same points, use a table. When unsure, write sentences.\n\nWhy. The problem as it is today, with its evidence. Open with one paragraph: who meets the problem, what they do today and what it costs them. Then one ### for each separate reason, named in one to three plain words, such as Search today, Cost or Drift. Under it, explain what happens now and show the evidence in the block that fits it: a sentence with the figure and its source, the person's own words as a quote, a list of the cases, a diagram of the steps they go through today, or a table only when several things are compared on the same points. If a sentence says it, write the sentence. Use #### only where one reason has several points. A problem with one reason needs no ### at all. Too thin: each module searches only its own records. Right: name the modules, what a person can find in each today and what they cannot. Never say here how it will be built, and never invent a figure: where there is none, say what is not known. What the work will not do goes in the opening of What.\n\nWhat. The outcome, told domain by domain. Open with one or two sentences: what is true when this is done, what does not change, and what this work will not do. Then one ### for each domain the work uses, in this order: Product, Surface, Apps, Infra, Analytics. Leave out a domain the work does not use. Under it, one sentence says what changes in that domain. Then one #### for each page of that domain, by the page's own title. Under it, explain the subject so the reader understands it without opening the page: how it is today, what it becomes, how it works in plain words, and what that means for the person or the partner. That is usually one or two short paragraphs. Add a block only where it shows this better than words: a diagram where something moves or the subjects work on each other, with one line under it that says what it shows; a list where there are several of one kind; a table only where things are compared on the same points. Too thin: how a change reaches an index. That only names the subject and explains nothing. Leave to the page the full rules, the contracts, the files and the cases.\n\nHow. How it works: three to five parts, each a bold name and what it is responsible for. Add a diagram only where how the parts work together is hard to say in words. Do not repeat What. No steps, and no order of work.\n\nWhat changes where. One tree of every repository the work changes, in the order a reader understands them, with one level of main folders under each. Each line says new, changed or removed, then what in a few words. No files, about 20 lines at most. It agrees with Where it lands on the domain pages. Leave it out when no repository changes.\n\nRisks. What could really go wrong here, and what is done about each. One or two risks are sentences, and more are a list; use a table only when they are compared on the same points. A delay is not a risk. Where nothing is decided yet, say it is open.\n\nBefore saving. Read the page as somebody who was not in the chat. Go through your list again, and leave no placeholder.",
  "page": {
    "id": "template-workstreams-overview",
    "title": "Overview page",
    "description": "Use it for the first page of a workstream: the problem, the outcome, the main parts and the risks.",
    "keywords": [
      "workstream",
      "overview",
      "why",
      "what",
      "how",
      "risks"
    ]
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § Page templates · § Page kind templates
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->

## Why

{Who meets the problem, what they do today, and what it costs them}

### {Reason}

{What happens today, in one or two short paragraphs}

{The evidence, in the block that shows it best}

## What

{What is true when this is done, what does not change, and what this work will not do}

### {Domain}

{What changes in this domain, in one sentence}

#### {Page title}

{How it is today, what it becomes and how it works, in one or two short paragraphs}

{A diagram, a list or a table, only where it shows this better than words}

## How

- **{Part}** {what it is responsible for}
- **{Part}** {what it is responsible for}
- **{Part}** {what it is responsible for}

### What changes where

```tree
{repository}/
  {folder}/   {new, changed or removed} · {what}
```

## Risks

{Each real risk of this work, and what is done about it or that it is open}
