<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/artifacts/workstreams/workstream-sample.md",
        "section": null,
        "seen": "c51de6b1"
      }
    ]
  },
  "agentInstructions": null,
  "page": null
}
-->

<!-- A SAMPLE to read before writing an Overview, never to copy from. What makes it good: Why names who is hurt and what it costs, with real figures;
     What shows the outcome as a picture; How names the parts and what changes where; each risk says what is done about it, and what is open is said to be open. -->
## Why

A school lead at Atelier brings colleagues in one email at a time. A school of eleven teachers means eleven addresses typed, eleven payout shares set and a note on paper of who has answered. An invitation ends after seven days, so one that nobody notices costs that teacher a week.

The Academy plan allows twenty teachers. The larger the school, the worse it gets, and the larger schools are the ones who pay for the plan.

## What

A lead pastes a list of addresses, checks it once and sends every invitation together. The Teachers page then shows who has joined, who is waiting and who needs asking again.

```dg
{ "kind": "chain",
  "title": "From a list to a full school",
  "caption": "The lead acts twice, at the list and at the check. Everything after that is the teacher's answer or the clock.",
  "boxes": [{ "id": "list", "label": "Paste a list", "note": "up to 20 addresses" },
            { "id": "check", "label": "Check it", "note": "what cannot be sent, and why", "em": true },
            { "id": "sent", "label": "Sent", "note": "seven days each" },
            { "id": "page", "label": "Teachers page", "note": "joined, waiting, expired" }] }
```

What does not change: a teacher still joins only by saying yes, and an invitation still lasts seven days.

## How

- **The list check** reads the addresses and says, line by line, what will be sent and what will not.
- **The invitation** stays the record it is today; a list makes several of them, each with its own link and date.
- **The Teachers page** groups invitations by where they stand, and offers Send again only on an expired one.
- **The plan's limit** is read before the list is sent, so a school of 18 pasting five names is told at once.

### What changes where

```tree
atelier-studio-web/   changed · the list, the check and the grouped page
  src/                changed · academy screens
  docs/               changed · the invitations page
atelier-platform/     changed · sending several at once
  src/                changed · the academies module
```

## Risks

| What could go wrong | What is done about it |
| --- | --- |
| A wrong address in a pasted list invites a stranger | The check shows every address before anything is sent, and one invitation can be withdrawn on its own |
| Half of a list is sent and half is not | The list is sent whole or not at all, and the lead sees the line that stopped it |
| Twenty emails at once look like spam | Each email names the lead and the school; whether they also need spacing out is an open question |

A reminder still goes three days after each invitation, so a list does not send its reminders any sooner.
