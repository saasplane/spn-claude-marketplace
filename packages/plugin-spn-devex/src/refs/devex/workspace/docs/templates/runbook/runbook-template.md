<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/runbook/runbook-template.md",
        "section": null,
        "seen": "8c05cae0"
      }
    ]
  },
  "agentInstructions": "Before writing. Go through the moment as it really happened the last few times: what started it, what was done in which order, what was forgotten and what that cost. Check that no other runbook starts on the same moment.\n\nWho reads it. An agent or a person in the middle of the moment, often in a hurry. They do not read, they follow: one step, then the next. Afterwards somebody asks why it is done this way and reads Why.\n\nThe file's own head. The id is the file's name, and the type is DOMAIN_RUNBOOK. It gives the title, the stage of the work, who carries it, its version, the triggers in the words a person would say, each step with its command and the rule behind it, what is looked at to say it is done, and whether the work stops while it is open. When the steps change, the version goes up and the release that changed them is named.\n\nThe opening. One sentence: which moment this is and what it leaves behind.\n\nTrigger. The moment in the reader's words, what they see that starts it, and who is there when that matters. One short paragraph.\n\nSteps. One action each, with its command. The order is the point, so say what must be finished before the next. A plain line may stand between two steps to explain. Too thin: tell the team. Right: write in the team's channel which app is down and since when, before you look for the cause.\n\nMessage shape. Only when the moment ends in something said to a person: its parts in order, one finished example, and the moment that looks alike and is not this one.\n\nDone when. What can be seen, and what looks at it. If nothing does yet, say so. Why. Why the moment has steps at all, and what went wrong when they were skipped.\n\nBefore saving. Follow it once, in order, without adding anything of your own. Leave no placeholder.",
  "page": {
    "id": "template-runbook",
    "title": "Runbook",
    "description": "Use it for the written steps of a moment that comes again and must go the same way each time.",
    "keywords": [
      "runbook",
      "trigger",
      "steps",
      "done when"
    ]
  }
}
-->

# {Title}

`Runbook: {stage} · {owner} · v{version}`

{One sentence: what moment this is and what it leaves behind.}

## Trigger

{The moment, in the words the reader would use for it. One short paragraph. Name who is in the window when it matters, and what the reader sees that starts it.}

## Steps

1. {One action. The command that does it, in code, when there is one.}
2. {One action.}

{A short plain line may stand between two steps. It never carries a step id.}

## Message shape

{Only when the moment ends in something said to the developer. The fixed named parts in order, then one finished example, then one line that says when this shape is not the one.}

```text
{the finished example, in the voice the developer reads}
```

**Not when** {the moment that looks like this one and is not}.

## Done when

{The observable state. Name the check that reads it, by name. Write "no check reads this yet" when none does; a tick without an artifact behind it is a claim and never counts.}

## Why

{The reason this moment has steps, and the symptom of skipping them: what went wrong on the day it was skipped.}
