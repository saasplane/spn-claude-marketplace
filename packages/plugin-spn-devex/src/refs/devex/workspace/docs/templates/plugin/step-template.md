<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/plugin/step-template.md",
        "section": null,
        "seen": "c4349c13"
      }
    ]
  },
  "agentInstructions": "Before writing. Read the skill that opens this step and the steps before and after it, then the chapter the step follows. Do the step once by hand and write down what you opened, what you decided and where you went wrong. If it all fits in a few lines, write them in the skill and make no file.\n\nWho reads it. An agent in the middle of the work, which has just finished the step before. It has read the skill and nothing else, so say what this step needs and leave out what the skill already said.\n\nThe title and the opening. The step's one word, then what it settles in a few words. The opening says what the step produces, when to read it, and which step holds the nearest thing it does not cover, with a link.\n\nThe rules this step holds. The rules of the book that bind this step, each in the book's own words. Leave the section out when none does. Never write a rule of your own here.\n\nThe sections. One for each thing the agent makes or decides, in the order it meets them, headed by the name of that thing. Say what to write and where, with one real example in code where the shape matters, and the mistake somebody would make. Too thin: write the listener. Right: one class for each topic, in the listeners folder; it reads the message and calls the service, and holds no business logic.\n\nBefore it is done. What can be seen when the step is finished, the check that shows it, and which step comes next.\n\nBefore saving. Give the skill and this step to an agent that has seen nothing else, with one real request, and read where it stopped or guessed. Leave no placeholder.",
  "page": {
    "id": "template-plugin-step",
    "title": "Step of a skill",
    "description": "Use it for the file a skill opens at one of its steps, when that step has too much to say for the skill's own file.",
    "keywords": [
      "plugin",
      "skill",
      "step",
      "layer"
    ]
  }
}
-->

<!-- RESTATES: spn-foundation docs/02-constructs/01-devex/03-agent/02-skills.md § DevEx Skills
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->

# Step: {step} — {what it settles}

{What the step produces, and when to read it} {Which step holds the nearest thing it does not cover, with a link}

## The rules this step holds

- {A rule of the book, in its own words}

## {The first thing the agent makes or decides}

- {What to write, where, and the mistake to avoid}

```{language}
{One real example of the shape}
```

## Before it is done

{What can be seen when the step is finished, the check that shows it, and the step that comes next}
