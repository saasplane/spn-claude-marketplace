<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § The guide page — stages, and steps that number themselves · § The templates — the pages, and the two seat files behind them
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- A GUIDE: one task, as stages of steps, in content/guides/pages/<category>/<guide>.md. You write this file;
     a guides site copies it word for word as a GUIDE page, and the site's page unit draws its head from
     the block below (the title, the For line from `readers`, the outcome, the level and the minutes).
     Keep only the stages the task has. A step numbers itself, so never type a number.
     Placeholders: {{TASK}} the task, named as the task · {{OUTCOME}} what you have at the end, in the
     reader's own terms · {{STAGE}} a stage, named for what is true when it ends · {{STEP}} a step, named
     for what you do. -->
<!-- spn:doc
{
  "id": "{{ID}}",
  "title": "{{TASK}}",
  "lenses": [],
  "status": "PLANNING",
  "summary": "{{OUTCOME}}",
  "keywords": []
}
-->

# {{TASK}}

## Overview

<!-- What you have at the end, in your own terms, and how the guide runs, in a sentence or two. -->

## Before you start

<!-- What must be true first: one row each, with one command that checks it. -->

| You need | Check it with |
| --- | --- |
| {{what}} | `{{command}}` |

## {{STAGE}}

<!-- One sentence: what this stage gets you. Then its steps. -->

### {{STEP}}

<!-- Three things, in this order: why, in one sentence; the command, as you type it; what you see, the
     line, the file or the page that shows the step worked. -->

```bash
{{command}}
```

## Where to go next

<!-- The next task the reader may have, and what to read when a step fails. -->
