<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/docs/guides/test-and-verify-template.md",
        "section": null,
        "seen": "4ed3ce08"
      }
    ]
  },
  "agentInstructions": "Before writing. Run everything yourself on a clean machine or after a clean reset, in one go, and keep each command, what it printed and how long it took. Note what each step leaves behind for a later one. Every command in the guide is one you ran, with each server's settings in the command that starts it.\n\nWho reads it. A developer or a tester at a terminal who wants to know whether this repository works on their machine, and somebody new who runs it for the first time. They copy and paste, step after step, and look up only to compare what they see. Write you. Say which folder to be in whenever it changes. Never write a secret: say its name and where it is set.\n\nThe opening. What the guide runs, how long it takes, and which part deletes something, in two or three sentences. A reader who stops here knows whether to start now.\n\nBefore you start. What must be set or running, and one command that shows which values are set, by name and never by value. Say what to do for one that is missing and who can give it.\n\nThe steps. One heading for each, named by what the reader does. A sentence or two: what it does and why it comes here, usually because a later step needs what it leaves. Then the commands, one a line, never a loop. Then what they should see: the line, the count or the page, and how long it takes when that is more than a minute. Say which commands may run side by side in separate terminals and which must wait, and why. A server gets a block of its own, because it keeps its terminal, with its port and a check that it is ready. Too thin: run the tests. Right: these tests need the server from the step before. Run them from this folder; they take about four minutes and end with the number passed and 0 failed.\n\nThe last step stops what was started, and says where each run left its results.\n\nClean reset and verify. For when somebody asks for a clean start. Say first what is lost, for this repository and for others that share the machine. Then the steps, one command each, in the order that takes things down and brings them up again. End by sending the reader back to the first step.\n\nIf something fails. One short paragraph for each problem people really meet. Open with what they see, in bold and word for word, then what it means and what to run. Include what a reset leaves behind, since a reader meets that first.\n\nBefore saving. Follow it on a machine that is not yours, or after a reset, and correct every place where you knew something the page does not say. Leave no placeholder.",
  "page": {
    "id": "template-test-and-verify",
    "title": "Test and verify guide",
    "description": "Use it for the guide that starts a repository, runs every test in it and shows that it works.",
    "keywords": [
      "guide",
      "test",
      "verify",
      "reset",
      "servers"
    ]
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/03-tree.md § Guides site
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->

{What this guide runs, how long it takes, and which part deletes something}

## Before you start

{What must be set or running, and what to do for a value that is missing}

```bash
{the command that shows which values are set}
```

## {What the reader does in this step}

{What it does, and why it comes here}

```bash
{the commands, exactly as you ran them}
```

{What you see when it worked, and how long it takes}

## Clean reset and verify

{What is lost, here and for others on the same machine}

1. {What to run, and what you see}

## If something fails

**{What you see, word for word}** {what it means, and what to run}
