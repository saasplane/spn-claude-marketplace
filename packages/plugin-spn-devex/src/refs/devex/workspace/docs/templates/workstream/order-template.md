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
        "seen": "62b5d53f"
      }
    ]
  },
  "agentInstructions": "Before writing. Read the change this order is a piece of, what was decided about it, the pages it was planned on, and every file it will touch, as they are now. An order is for work that needs judgement and takes more than about a quarter of an hour. Something you could list line by line is one entry, or you do it yourself.\n\nWho reads it. A helper with no memory of the chat, who has this file and what it names. It will do what is written, guess where something is missing, and often guess wrong. After it, a reviewer reads the order beside the change, and a teammate reads who is working on what. So every path is whole, every name is exact, and everything that was decided and matters is said here.\n\nThe front matter. The change and the order by their ids, the repository, the branch, who holds it and until when, the steps, what must land before it, and the versions it was written for. One order belongs to one repository. The model is Sonnet for work that is written out, and Opus only where the order asks for design, with the reason.\n\nThe opening table and the lines under it. What this order does, in the title. Where it runs from. How far it may go before it stops, by the size of the work. What to read first, each by its path, in order. The standing lines stay as they are.\n\nPatch entries. One row for each change. Planned: the file, what happens to it and why, when it is not written yet. Written: the branch with its first and last commit. Transform: one edit repeated over many files, with its script and what a trial run showed. Generate: the command that makes the files. Give for each why it has this form. Never paste the change itself. Delete the kinds you do not use. Too thin: update the invitations service. Right: the file of the invitations service, change, check every address before anything is written and answer with a reason for each, because a list is sent whole or not at all.\n\nThe rule. The one rule the entries follow, in the words of the place that states it, with where that is.\n\nSteps. What is done in order, each with what proves it. Take out a step this order does not have.\n\nClaim and review. Who holds it, and once it was read, who read it, as which role, and what they found. Report. Leave its shape for the helper to fill in.\n\nBefore saving. Read the order with every other window closed and do the first entry in your mind. Each question you have is a line that is missing. The part under Report keeps its placeholders, since the helper fills those. Leave no placeholder.",
  "page": {
    "id": "template-order",
    "title": "Order of a workstream",
    "description": "Use it for the brief of one piece of a change in one repository, given to a helper that has seen nothing else.",
    "keywords": [
      "order",
      "brief",
      "helper",
      "entries",
      "steps",
      "report"
    ]
  }
}
-->

---
change: "{C<n>}"
order: "{O<n>}"
repository: "{repository}"
branch: "{feat/<nnn>-<subject>}"
model: {sonnet}
claim: { by: "{github login}", until: "{date}" }
steps: [{WRITE · GENERATE · REVIEW · TEST · PROVE · LAND, seeded from the runbooks the order runs}]
blockedBy: ["{order id}"]
writtenFor: { spn-devex: "{such as 0.186.0}", spnutils: "{such as 31.0.0}" }
---

# Order {order} — {what this order does}

| | |
| --- | --- |
| **Repo** | `{repository}` · **Run from:** `{absolute path of the worktree}` · **Branch:** `{branch}` |
| **Change** | `{change}`, order {order} |

**Launch no agent.** Stop at {the stop, sized from the entries: tokens of context and turns}, at the next whole step, save the report with what is left and
hand back. **Read only** the files below; read further only where one of them sends you, and read a file over 20 KB in
parts. **Hand back** at most 8 lines; save the report, at most 15 lines, as the order's `report.md`.

**Read first:** {the references of the order's kind of work, as `spn-devex precedent find "<subject>" --work <kind>` prints them: `<plugin> <path>` · …}

**Write a page by the runbook, `refs/devex/workspace/docs/writing-a-page.md`** (RULE.DEVEX.WORKSPACE.560): pick the template, start it with `docs page write` or `docs page add`, fill every slot and section, check, look, hand on; a page with a slot or an empty section never reaches the developer.

**A name, a shape or a construct no entry of this order holds is not yours to make up** (RULE.DEVEX.WORKSPACE.495): stop, return `needs-you`, and list each one under `unnamed:` in the report.

**Never, in this order:** `sed -i`; `git stash`; a commit by anything but an explicit path, which only the coordinator makes; formatting a generated file; starting a demo app from anywhere but the main checkout.

## Patch entries

| Kind | Holds | `formReason` |
| --- | --- | --- |
| PLANNED | `{repository}` · `{path}` · {operation} · {reason} · part `{part}` | {why this is only planned yet} |
| WRITTEN | `{repository}` · `{path}` · branch `{branch}` · base `{sha}` · head `{sha}` | {why a hand-written change} |
| TRANSFORM | script `patch/{script}` · inputs {inputs} · scope {scope} · `dryRunReport` `patch/{report}` (counts per repository and file, five sample hunks) | {why one edit repeats} |
| GENERATE | `{the command that makes the files}` | {why the files are generated} |

Delete the rows of the kinds this order does not use. Every other file belongs to another order; if you must touch one, stop and say so in your report.

## The rule

{The one rule these entries follow, as the section that states it: `{chapter}` § {section}, or a fact quoted with its source and commit.}

## Steps

- {WRITE — the entries above, on the branch}
- {REVIEW — the change reviewer reads the patch and the entries' forms; its findings are the step's proof, and the branch is pushed here}
- {TEST — the tiers the entries name, one full run per repository}
- {LAND — refused until REVIEW is done, and records the merge commit with its `Change:` and `Order:` trailers}

A GENERATE step runs the command of its entry; an estate order carries a PROVE step, the plan read back before any apply. A landed order keeps its entries and commit range as its history.

## Claim and review

| | |
| --- | --- |
| **Claim** | {login} until {date}; renewed by the claimant's push, three days |
| **Review** | lens {lens} · by {login} · at {time} · result {what they found} |

Usage lines for the order are appended to its `usage.jsonl` by the order commands: one day, person and stage, in US dollars.

---

## Report

Your report, saved as the order's `report.md`, at most 15 lines. Your hand-back is your final message, and says the same in at most 8 lines. Paste no diff: the
reviewer reads it from git.

```text
---
order: "{order}"
outcome: {landed · stopped · needs-you}
proof: "{each gate's command and exit code, joined by middots}"
commits: { {repository}: [{sha}] }
followUps: ["{new change or order} {its title}"]
unnamed: [{a name, shape or construct no entry holds, or leave it empty}]
---
```

**Entries:** {each entry's outcome}.
**Gates:** each as `command` → exit {code}.
**Stage:** {the paths to stage}.
**Commit:** {a subject and body for a developer reviewing on GitHub: what changed for someone using the code, with no workstream, change, order or card number}.
**Decided, and not in the order:** {each decision in one line, or none}.
**Needs the developer:** {a card, or none}.
