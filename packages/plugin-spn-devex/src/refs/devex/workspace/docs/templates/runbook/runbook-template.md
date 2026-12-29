<!-- spn:plugin
{
  "id": "{{kebab-case id, the file's name}}",
  "type": "RUNBOOK",
  "title": "{{the moment, in the reader's words}}",
  "stage": "{{ideate · design · build · test · deliver · measure · operate · window}}",
  "owner": "{{the plugin that carries it: spn-devex, spn-apps or spn-infra}}",
  "version": 1,
  "changedIn": "{{the plugin version whose release changed the steps; left out until one does}}",
  "triggers": [
    "{{what starts it, as the reader would say it}}"
  ],
  "steps": [
    {
      "id": "{{step id}}",
      "do": "{{one action}}",
      "command": "{{the command that does it, or null}}",
      "rule": "{{RULE.DEVEX.… that decides it, or null}}"
    }
  ],
  "doneWhen": {
    "check": "{{the check's name that reads an artifact, or null}}",
    "artifact": "{{what that check reads}}"
  },
  "blocking": false,
  "trust": false,
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/runbook/runbook-template.md",
        "section": null,
        "seen": "d891bafa"
      }
    ]
  }
}
-->

<!-- A runbook is the written steps for a moment that recurs, followed rather than remembered. One file, a JSON head and a body.
     It is one of five kinds an agent's rule can take: rule · skill · runbook · command · check. A rule says what holds, a skill
     does one unit of work, a command does the mechanical part, a check reads the result, and a runbook orders the steps of a
     moment that all four serve. The construct is stated once, in 02-constructs/01-devex/01-lifecycle/07-operate.md; incident
     response is one use of it.
     The head is versioned surface: `id`, `triggers`, step ids, `doneWhen` and `trust` change only with a new `version`, and a
     window keeps the version it started with. `changedIn`, where the head carries it, names the plugin release whose steps changed, so
     an open order written for an older one is named behind (RULE.DEVEX.WORKSPACE.779). The body is for the reader: the trigger in the reader's words, one action for each
     step, the closing message, the reason with the symptom of skipping it. A page points at its check by name and holds no
     check text. A trigger is claimed by one runbook only; two claims fail the merge.
     Not parts of a runbook: Who and Checks. Who is folded into Trigger, Checks into Done when. -->
# {{Title}}

`Runbook: {{stage}} · {{owner}} · v{{version}}`

{{One sentence: what moment this is and what it leaves behind.}}

## Trigger

{{The moment, in the words the reader would use for it. One short paragraph. Name who is in the window when it matters, and what the reader sees that starts it.}}

## Steps

1. {{One action. The command that does it, in code, when there is one.}}
2. {{One action.}}

{{A short plain line may stand between two steps. It never carries a step id.}}

## Message shape

{{Only when the moment ends in something said to the developer. The fixed named parts in order, then one finished example, then one line that says when this shape is not the one.}}

```text
{{the finished example, in the voice the developer reads}}
```

**Not when** {{the moment that looks like this one and is not}}.

## Done when

{{The observable state. Name the check that reads it, by name. Write "no check reads this yet" when none does; a tick without an artifact behind it is a claim and never counts.}}

## Why

{{The reason this moment has steps, and the symptom of skipping them: what went wrong on the day it was skipped.}}
