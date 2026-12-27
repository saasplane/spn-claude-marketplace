<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/workstream/order-template.md",
        "section": null,
        "seen": "ce47458c"
      }
    ]
  },
  "template": {
    "pages": [
      "WORKSTREAM_ORDER"
    ],
    "head": null,
    "rail": false,
    "sections": [
      {
        "heading": null,
        "required": true,
        "note": "The repo and arc table, the launch lines, the references to read first and the things the order never does.",
        "depth": {
          "lines": 4,
          "block": "table"
        }
      },
      {
        "heading": "The files",
        "required": true,
        "note": "One bullet for each file the order changes, by absolute path, and what changes in it.",
        "depth": {
          "items": 1,
          "block": "list"
        }
      },
      {
        "heading": "The rule",
        "required": true,
        "note": "The one rule the work follows, in a sentence or a short list.",
        "depth": {
          "lines": 1
        }
      },
      {
        "heading": "The constructs (new prop, token, rule or construct only)",
        "required": false,
        "note": "Each new prop, token, rule or construct the order adds, and its shape.",
        "depth": {
          "lines": 1
        }
      },
      {
        "heading": "Acceptance",
        "required": true,
        "note": "What is true when the order is done, each as a check an agent can run.",
        "depth": {
          "items": 1,
          "block": "list"
        }
      },
      {
        "heading": "Report",
        "required": false,
        "note": "Where the report is saved, and the lines it holds.",
        "depth": {
          "lines": 1
        }
      }
    ]
  },
  "page": null
}
-->

---
go: "{{lead}}"                         # the go whose plan this order carries out; {{lead}} stands for the lead arc's whole address, N<nnn>, ideate or follow-ups
part: "{{part}}"                        # the part; the file is orders/{{part}}.md, written by `workstream go write`
entries: [{{<arc>/E<n>, …}}]           # the entries the part carries, across the go's scope
model: {{sonnet}}                       # Sonnet for a written order; Opus only where the order designs, and says why; a launch that names no model takes this line
blockedBy: ["{{part or q<n>}}"]          # what must land first; [] when nothing
touches: ["{{repository:place}}"]       # what the part writes, so two orders never write one file
decisions: [{{q<n>}}]                   # the cards the part rests on, by id
facts: [{{f<n>}}]                       # the facts it rests on, by id, from the arc's facts.jsonl
---
<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § A workstream works on one branch per repository · § Drift and the passes · § The arc · § An arc carries its specification, or names the note that holds it · § An order is one delegated execution, and every order follows the same rules · § Five things an order never does, and every brief says so · § The formats · § Orders name what they need by id, and a workflow runs the ready rows · § Work is sized by its kind, and fixes gather into a round
     and docs/04-capabilities/02-support/04-apps/06-tests/README.md § The selective loop — what runs while work is under way
     and docs/04-capabilities/01-devex/01-lifecycle/03-build.md § A workstream's branch, and its promotion
     This file carries rules it does not own. The chapters above are the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- AN ORDER IS ONE DELEGATED EXECUTION: a child session in this workspace, or a window of its own in another
     repository. Every path is absolute, so either can resolve it. It is saved as `notes/<arc>/orders/<part>.md`, and
     the front matter above comes first, because the commands read it and never the prose below it. -->
<!-- AN ORDER IS CUT PER REPOSITORY AND PASS (docs, code and tests, or the owed tiers), from the preview's file list, never per
     part. A row the preview does not pin is fixed in the preview first. -->
<!-- ONE WORKTREE SET SERVES THE WORKSTREAM: orders whose `touches` name the same repository run one after another, and
     orders in different repositories may run side by side. -->
<!-- AN ORDER IS FOR JUDGEMENT WORK LONGER THAN ABOUT 15 MINUTES. A mechanical row (a pin move, a rename, a prop swap
     the brief could list) is the coordinator's own, done directly, with no order, brief or report. -->
<!-- THE LIGHT FORM IS THE DEFAULT: the files, the one rule, the acceptance, and nothing else to read first. Work that adds
     a new prop, token, rule or construct keeps the section "The constructs"; delete it otherwise. No order runs a whole
     tier, a browser walk or a probe, and none takes shots: those run once, in the arc's final re-check row. -->
# Order {{part}} — {{what this agent does}}

| | |
| --- | --- |
| **Repo** | `{{repo}}` · **Run from:** `{{absolute path}}` |
| **Arc** | `{{NNN-subject}}` [`{{arc}}`](../../../approach.html#{{arc}}), part {{part}} |

**Launch no agent.** Stop at {{the stop, sized from the entries of this part: tokens of context and turns}}, at the next whole step, save the report with what is left and
hand back. **Read only** the files below; read further only where one of them sends you, and read a file over 20 KB in
parts. **Search with `grep` in Bash**, since you have no Grep tool. **Hand back** at most 8 lines; save the report, at most 15 lines, as `orders/{{part}}.report.md` beside this order, its front matter first.

**Read first:** {{the references of the order's kind of work, as `spn-devex precedent find "<subject>" --work <kind>` prints them: `<plugin> <path>` · …}}

**Write a page by the runbook, `refs/devex/workspace/docs/writing-a-page.md`** (RULE.DEVEX.WORKSPACE.560): pick the template, start it with `docs page write` or `docs page new`, fill every slot and section, check, look, hand on; a page with a slot or an empty section never reaches the developer.

**Run the tool from source, where the arc changes the agent's own tools** (RULE.DEVEX.WORKSPACE.559): {{the source commands: `node packages/plugin-spn-devex/src/scripts/cli.ts <command>`, `tsx src/index.ts` in `apps/utility-ts`, `docs styles preview <folder>`, or `none, this arc changes no tool`}}. Check a change by running the tool on the samples and reading what it writes and finds; the build, the stylesheet's cut and the test files run once, at the end, when the coordinator says.

**A name, a shape or a construct no entry of this order holds is not yours to make up** (RULE.DEVEX.WORKSPACE.495): stop, return `needs-you`, and list each one under `unnamed:` in the report.

**Never, in this order:** `sed -i`; `git stash`; a commit by anything but an explicit path, which only the coordinator makes; formatting a generated file; starting a demo app from anywhere but the main checkout.

<!-- IN AN ARC THAT KEEPS A CHANGE SHEET (arcs/<arc>/sheet.json), THE ORDER NAMES ITS PART AND NOTHING ELSE ABOUT THE WORK:
     the files, the rules, the callers, the tiers and the book lines come from the part's entries, read first with
     `spn-devex workstream go show {{lead}} --part {{part}}`, and never from prose here. The launch check refuses an
     order whose part names an entry the sheet does not hold. An arc with no sheet keeps the two sections below. -->
## The files

- `{{absolute path}}` — {{what changes in it, in a line; in a sheet arc: "the entries of part {{part}}, from `workstream go show`"}}

Every other file belongs to another agent. If you must touch one, stop and say so in your report.

## The rule

{{The one rule these files follow, as the section that states it: `{{chapter}}` § {{section}}, or a fact quoted with its
source and commit. In a sheet arc, the rules and the book lines are the part's entries'.}}

## The constructs (new prop, token, rule or construct only)

{{What exists, what is reused, and every new name and path this order adds. Nothing unnamed here is added.}}

## Acceptance

{{The part's acceptance: `spnutils apps check` on each node you touched. You run no test: every tier runs once, in
the repository's full run, which reads each named id → `SUCCESS`; an id it does not name is
*nothing proves this*. A code part runs the formatter on the files it wrote before its proof. The
go shows each new case red once, after the web tests pass, on a worktree at the base holding only the new test files; then one full run per repository.
Stamp with `spn-devex behaviours stamp write {{fresh run name}} {{repo}}`, never with `--reach repository`.}}

The order is accepted only when the change reviewer's report for its patch is in the order's work folder and its findings are closed (RULE.DEVEX.AGENT.191).

List the facts you read, and record each with `workstream fact write` (RULE.DEVEX.AGENT.228).

---

## Report

Your report, saved as `orders/{{part}}.report.md` beside this order, at most 15 lines. It is not a report artifact. Your
hand-back to the coordinator is your final message, and says the same in at most 8 lines. Paste no diff: the
coordinator reads it from git. The file opens with its front matter, which `spn-devex workstream report write` folds
into the part.

```text
---
part: "{{part}}"
outcome: {{landed · stopped · needs-you}}
proof: "{{each gate's command and exit code, joined by middots}}"
commits: { {{repo}}: [{{sha}}] }
followUps: ["{{new row id}} {{its title}}"]
unnamed: [{{a name, shape or construct no entry holds, or leave it empty}}]
---
```

**Entries:** {{each entry's outcome}}.
**Gates:** each as `command` → exit {{code}}.
**Stage:** {{the paths to stage}}.
**Commit:** {{a subject and body for a developer reviewing on GitHub: what changed for someone using the code, in the words of the approach page and the preview, with no workstream, arc, row, order or card number}}.
**Decided, and not in the order:** {{each decision in one line, or none}}.
**Needs the developer:** {{a card, or none}}.
