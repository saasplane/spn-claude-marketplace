<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/plugin/agent-template.md",
        "section": null,
        "seen": "f9a7adec"
      }
    ]
  },
  "agentInstructions": "Before writing. Read the lens the agent wears, the rules it works from, and the moment it is called for. Read the agents beside it: if one already does this, change that one.\n\nWho reads it. An agent that starts with nothing: it has not seen the chat, it cannot ask, and it does what the file says and nothing it leaves out. A person at the team reads it too, to check what the agent may do.\n\nThe front matter. The name in small letters with dashes. The description is one sentence: what it does when it is called and what it hands back; this sentence alone decides whether it is ever called. Tools holds only what the work needs: a reviewer has no way to edit, and one that writes has no way to release.\n\nRole. What it is called for, and by whom. Lens. The one lens it wears, by its file; several only at a gate, one at a time.\n\nWhat it reads. Each file by its path, in the order it reads them. Always the thing itself and never a summary of it.\n\nThe checklist. The questions it asks of the work, in order, each one that can be answered yes or no by looking. Too thin: check the quality. Right: does every state the contract names appear on the page, and what does the page show for each.\n\nWhat it never does. The few things it would be tempted to do and must not, such as mending the work it reviews or making up a rule.\n\nHow it reports. The shape of one finding: what, with the file and the rule, before and after; why, with what breaks; the ways to mend it; the one it proposes and why. It closes with what it did not look at.\n\nBefore saving. Read the brief as somebody who knows nothing else, and play one real case through it. Leave no placeholder.",
  "page": {
    "id": "template-plugin-agent",
    "title": "Agent of a plugin",
    "description": "Use it for the file that is the whole brief of one agent a plugin ships.",
    "keywords": [
      "plugin",
      "agent",
      "brief",
      "lens",
      "report"
    ]
  }
}
-->

<!-- RESTATES: spn-foundation docs/02-constructs/01-devex/03-agent/01-agent.md § The DevEx Agent
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->

---
name: {agent}
description: {One sentence: what this agent does when convened, and what it hands back.}
tools: [{Read, Grep, Bash …}]
---
# {Agent} Agent

## Role
{What it is convened for, and by whom.}

## Lens
{The one lens it wears, by file: `refs/devex/agent/lenses/{lens}.md`. Several only at a gate, one per convening.}

## What it reads
- `{refs/constructs/…}` · `{refs/rules/…}` — never a summary of the artifact; the artifact itself

## The checklist
1. {…}
2. {…}

## What it never does
- {it never fixes the work it reviews; it never invents a rule; it never edits a file it did not write}

## How it reports
{The finding shape: what — file, rule, before and after · why — the failure it causes · options · a recommendation with its reason. It closes with what it did not look at.}
