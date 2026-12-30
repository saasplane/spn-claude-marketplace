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
        "seen": "f09ed280"
      }
    ]
  },
  "template": {
    "pages": [
      "WORKSTREAMS_ORDER"
    ],
    "head": null,
    "rail": false,
    "sections": [
      {
        "heading": null,
        "required": true,
        "note": "The repository and change table, the launch lines, the references to read first and the things the order never does.",
        "depth": {
          "lines": 4,
          "block": "table"
        }
      },
      {
        "heading": "Patch entries",
        "required": true,
        "note": "One entry for each change the order makes, keyed by its kind: PLANNED, WRITTEN, TRANSFORM or GENERATE, each with the line saying why it took that form.",
        "depth": {
          "items": 1,
          "block": "table"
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
        "heading": "Steps",
        "required": true,
        "note": "The order's own to-do list, each step with the proof it is done on.",
        "depth": {
          "items": 1,
          "block": "list"
        }
      },
      {
        "heading": "Claim and review",
        "required": true,
        "note": "Who holds the order and until when, and the review: lens, by, at and result.",
        "depth": {
          "lines": 1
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
change: "{{C<n>}}"                      # the change the order is one piece of
order: "{{O<n>}}"                       # the order's own id; the brief is the order's `brief.md` and the report its `report.md`, by reference
repository: "{{repository}}"            # an order belongs to one repository
branch: "{{feat/<nnn>-<subject>}}"      # `fix/<nnn>-<subject>` for a fix change; the code lives here, pushed at REVIEW
model: {{sonnet}}                       # Sonnet for a written order; Opus only where the order designs, and says why
claim: { by: "{{github login}}", until: "{{date}}" }   # who holds the order and until when; `order claim` and `order take` write it
steps: [{{WRITE · GENERATE · REVIEW · TEST · PROVE · LAND, seeded from the runbooks the order runs}}]
blockedBy: ["{{order id}}"]             # what must land first; [] when nothing
writtenFor: { spn-devex: "{{0.186.0}}", spnutils: "{{31.0.0}}" }   # the versions the steps were written against; `go check` lists an order older than an install that changed its steps
---
<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § An order's patch entries, and its life · § Usage lines, and what they build · § An order is one delegated execution, and every order follows the same rules
     and docs/04-capabilities/01-devex/01-lifecycle/runbooks/helper-order.md
     This file carries rules it does not own. The chapters above are the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- AN ORDER IS THE AGENT'S TRACKING OF ONE PIECE OF A CHANGE, in one repository: its steps, its claim, its patch entries and
     its review are a record of the workstreams dataset, written only by the `workstream order` commands, and a teammate reads
     who works on what from it. This brief is the Markdown the record holds by reference, and the only context a helper has.
     Every path is absolute, so a child session or a window of its own in another repository can resolve it. -->
<!-- AN ORDER HAS THREE HOMES: the devex dataset holds the order, its claim, its entries and its review; the repository's
     `feat/<nnn>-<subject>` branch holds the code, pushed at REVIEW; the worker's worktree holds work in progress, never pushed. -->
<!-- A DIFF IS NEVER COPIED INTO THE ORDER. The entry names the branch with its base and head commits, and the reviewer reads
     `git diff base..head`. A mechanical change across many files or repositories is one TRANSFORM entry. -->
<!-- AN ORDER IS FOR JUDGEMENT WORK LONGER THAN ABOUT 15 MINUTES. A mechanical edit the brief could list is a TRANSFORM
     entry, or the coordinator's own. -->
# Order {{order}} — {{what this order does}}

| | |
| --- | --- |
| **Repo** | `{{repository}}` · **Run from:** `{{absolute path of the worktree}}` · **Branch:** `{{branch}}` |
| **Change** | `{{change}}`, order {{order}} |

**Launch no agent.** Stop at {{the stop, sized from the entries: tokens of context and turns}}, at the next whole step, save the report with what is left and
hand back. **Read only** the files below; read further only where one of them sends you, and read a file over 20 KB in
parts. **Hand back** at most 8 lines; save the report, at most 15 lines, as the order's `report.md`.

**Read first:** {{the references of the order's kind of work, as `spn-devex precedent find "<subject>" --work <kind>` prints them: `<plugin> <path>` · …}}

**Write a page by the runbook, `refs/devex/workspace/docs/writing-a-page.md`** (RULE.DEVEX.WORKSPACE.560): pick the template, start it with `docs page write` or `docs page add`, fill every slot and section, check, look, hand on; a page with a slot or an empty section never reaches the developer.

**A name, a shape or a construct no entry of this order holds is not yours to make up** (RULE.DEVEX.WORKSPACE.495): stop, return `needs-you`, and list each one under `unnamed:` in the report.

**Never, in this order:** `sed -i`; `git stash`; a commit by anything but an explicit path, which only the coordinator makes; formatting a generated file; starting a demo app from anywhere but the main checkout.

## Patch entries

<!-- One row for each entry, by kind. Every entry carries `formReason`, one line saying why it took that form; the REVIEW step reads it against the change. -->

| Kind | Holds | `formReason` |
| --- | --- | --- |
| PLANNED | `{{repository}}` · `{{path}}` · {{operation}} · {{reason}} · part `{{part}}` | {{why this is only planned yet}} |
| WRITTEN | `{{repository}}` · `{{path}}` · branch `{{branch}}` · base `{{sha}}` · head `{{sha}}` | {{why a hand-written change}} |
| TRANSFORM | script `patch/{{script}}` · inputs {{inputs}} · scope {{scope}} · `dryRunReport` `patch/{{report}}` (counts per repository and file, five sample hunks) | {{why one edit repeats}} |
| GENERATE | `{{the command that makes the files}}` | {{why the files are generated}} |

Delete the rows of the kinds this order does not use. Every other file belongs to another order; if you must touch one, stop and say so in your report.

## The rule

{{The one rule these entries follow, as the section that states it: `{{chapter}}` § {{section}}, or a fact quoted with its source and commit.}}

## Steps

<!-- Seeded from the runbooks the order runs; a step is done with `order step done <order> <n> --proof …`. -->

- {{WRITE — the entries above, on the branch}}
- {{REVIEW — the change reviewer reads the patch and the entries' forms; its findings are the step's proof, and the branch is pushed here}}
- {{TEST — the tiers the entries name, one full run per repository}}
- {{LAND — refused until REVIEW is done, and records the merge commit with its `Change:` and `Order:` trailers}}

A GENERATE step runs the command of its entry; an estate order carries a PROVE step, the plan read back before any apply. A landed order keeps its entries and commit range as its history.

## Claim and review

| | |
| --- | --- |
| **Claim** | {{login}} until {{date}}; renewed by the claimant's push, three days |
| **Review** | lens {{lens}} · by {{login}} · at {{time}} · result {{what they found}} |

Usage lines for the order are appended to its `usage.jsonl` by the order commands: one day, person and stage, in US dollars.

---

## Report

Your report, saved as the order's `report.md`, at most 15 lines. Your hand-back is your final message, and says the same in at most 8 lines. Paste no diff: the
reviewer reads it from git.

```text
---
order: "{{order}}"
outcome: {{landed · stopped · needs-you}}
proof: "{{each gate's command and exit code, joined by middots}}"
commits: { {{repository}}: [{{sha}}] }
followUps: ["{{new change or order}} {{its title}}"]
unnamed: [{{a name, shape or construct no entry holds, or leave it empty}}]
---
```

**Entries:** {{each entry's outcome}}.
**Gates:** each as `command` → exit {{code}}.
**Stage:** {{the paths to stage}}.
**Commit:** {{a subject and body for a developer reviewing on GitHub: what changed for someone using the code, with no workstream, change, order or card number}}.
**Decided, and not in the order:** {{each decision in one line, or none}}.
**Needs the developer:** {{a card, or none}}.
