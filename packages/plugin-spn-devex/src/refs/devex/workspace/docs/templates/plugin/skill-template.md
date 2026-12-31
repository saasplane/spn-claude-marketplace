<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/plugin/skill-template.md",
        "section": null,
        "seen": "2db9f2b1"
      }
    ]
  },
  "agentInstructions": "Before writing. Do the work once by hand and write down what you opened, what you decided and what you checked. Read the skills beside it: a skill is one unit of work, and two that answer the same request confuse the agent.\n\nWho reads it. An agent that starts with nothing: it has not seen the chat, it cannot ask, and it does what the file says and nothing it leaves out. A person at the team reads it too, to check what the agent may do.\n\nThe front matter. The name in small letters with dashes. The description says what somebody asks for and what they get, in the words they would use; it is all the agent sees when it chooses. Serves names the stage of the work, or any. Opens names the templates of the files it writes. Reads names the pages and rules, by path. Runs names the checks it makes before it says it is done.\n\nWhen to use it. The request that belongs here, and the nearest one that does not, with where that one goes. What it reads first. First what explains the thing, then the rules, then the shape of what it writes.\n\nSteps. One action each, in order, with what it leaves for the next. Say where the person is asked and what for. A step the agent could read in two ways is not finished. Too thin: write the page. Right: write the Why section first and show it; go on only when the person says it is their problem.\n\nDone when. What can be seen when the work is finished, and the check that shows it. What it never does. The short cuts somebody would be tempted to take.\n\nBefore saving. Give it to an agent that has seen nothing else, with one real request, and read where it stopped or guessed. Leave no placeholder.",
  "page": {
    "id": "template-plugin-skill",
    "title": "Skill of a plugin",
    "description": "Use it for the file that tells an agent how to do one kind of work from start to finish.",
    "keywords": [
      "plugin",
      "skill",
      "steps",
      "done when"
    ]
  }
}
-->

<!-- RESTATES: spn-foundation docs/02-constructs/01-devex/03-agent/02-skills.md § DevEx Skills · docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § Derived construct status
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->

---
name: {skill}
description: {One sentence a person reads in the skill list: what you ask for, and what you get.}
serves: {the DevEx stage it serves, or any}
opens: [{templates/…}]
reads: [{refs/rules/…}, {refs/constructs/…}]
runs: [{spnutils …}, {hook or check}]
---
# {Skill} Skill

## When to use it
{The request that maps to this skill, and the one that does not.}

## What it reads first
1. `{refs/constructs/…}` — the model
2. `{refs/rules/…}` — the rules
3. `{templates/…}` — the shape of what it writes

## Steps
1. {…}
2. {…}

## Done when
{The observable state, and the check that shows it.}

## What it never does
- {…}
