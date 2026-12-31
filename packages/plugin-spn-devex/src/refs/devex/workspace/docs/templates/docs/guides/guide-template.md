<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/docs/guides/guide-template.md",
        "section": null,
        "seen": "14a6786c"
      }
    ]
  },
  "agentInstructions": "Before writing. Do the task yourself, from a clean start, and keep every command and what it printed. Note where you stopped to think, because the reader will stop there too. Write only what you have run. One guide is one task: what you have at the end fits in one sentence.\n\nWho reads it. A builder, on the team or at a partner, who has to get something done, often for the first time. They sit at a terminal or in the product with this page beside it. They read Overview to check that it is the right guide, look at what they need, and then follow every step without thinking about the next. They come back to one step when it fails. Write you, give commands exactly as they are typed, and explain a word of ours where it first appears.\n\nChoosing a block. What to do is a sentence that starts with a verb. A command stands in a code block, one command a line, with nothing in it the reader must remove. What you see is a sentence or the printed lines. A picture is for a place on a screen that is hard to name. A warning stands in the step it belongs to, before the command and not after. A table suits what you need first, where each thing has a check.\n\nOverview. What you have at the end, in your own terms, and how the guide runs, in two or three sentences. Say how long it takes, and whether anything is deleted or costs money.\n\nBefore you start. What must be true first, each with the command that shows it. If one sentence says it, write the sentence. If nothing is needed, say so.\n\nThe stages. A ## for each point where something new is true, named as that: The list is ready, not Prepare the list. Open with one sentence on what this stage gets you. A short task has one stage.\n\nThe steps. A ### for each thing you do and can then check, named by what you do. Three things in this order: why, in one sentence; the command or the action; what you see when it worked. Too thin: run the migration. Right: the new table has to exist before the service starts, or the first request fails. Run the command below; it prints one line for each change and ends with Done, 3 applied. If it says 0 applied, the table was already there and you can go on. Split a step that holds two actions, and join one that cannot be checked to the step before it. Do not number them: the page does.\n\nResult. What you have now and how you see that it all works together. Leave it out when the last step already showed it.\n\nIf something fails. The problems you or others really met. Each opens with what the reader sees, word for word, then what it means and what to do. Leave it out when there is none.\n\nWhere to go next. The task that usually follows, and Related for pages worth looking something up in. Leave Related out when it would repeat.\n\nBefore saving. Start again from nothing and follow the page to the letter, with no knowledge of your own. Every place where you did something the page does not say is a missing line. Leave no placeholder.",
  "page": {
    "id": "template-guide",
    "title": "Guide",
    "description": "Use it for one task from start to finish, as steps a reader can follow and check.",
    "keywords": [
      "guide",
      "task",
      "steps",
      "how to"
    ]
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § Guide page · § Page templates
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->

## Overview

{What you have at the end, how the guide runs, and how long it takes}

## Before you start

| You need | Check it with |
| --- | --- |
| {what} | `{command}` |

## {What is true when this stage ends}

{What this stage gets you}

### {What you do}

{Why, in one sentence}

```bash
{command}
```

{What you see when it worked}

## Result

{What you have now, and how you see that it works}

## If something fails

**{What you see, word for word}** {what it means, and what to do}

## Where to go next

- [{The task that usually follows}]({link})

## Related

- [{Page to look something up in}]({link})
