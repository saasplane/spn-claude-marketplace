<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/artifacts/workstreams/overview-sample.md",
        "section": null,
        "seen": "1a4ae3ff"
      }
    ]
  },
  "agentInstructions": null,
  "page": null
}
-->

<!-- A SAMPLE to read before writing an Overview, never to copy from. What makes it good: Why shows who is hurt, with evidence and in the person's own words; What explains each page's
     subject so a reader need not open the page; a drawing stands only where something moves; and what is open is said to be open, with the option proposed. -->
## Why

A school lead at Atelier, the person who runs an academy and answers for its teachers, brings colleagues in one email at a time. A school of eleven teachers means the same form opened eleven times, and a note on paper of who has answered. The Academy plan allows twenty teachers, so the schools that pay the most have the most typing to do.

### One at a time

The lead opens *Invite a teacher*, types one email, picks a role and sends. The next colleague starts the same way from the beginning. When an address is wrong, the form says only that the invitation could not be sent, so the lead cannot tell a typing mistake from a colleague who already joined.

> I had the list in an email from our principal. I spent my free period copying it out, one teacher at a time, and then could not remember where I had stopped.
> — A school lead, in the first week with Atelier

Each of the first twelve schools wrote to support to have its teachers added. Nobody has counted how long a lead spends on it today.

### The plan's limit

Only people who have joined are counted against the plan. A school of 18 can have five invitations waiting when it has room for two, and the lead learns this when the third teacher says yes and is turned away. The teacher meets the problem, and only the lead can solve it.

### Nobody is watching

An invitation lasts seven days. A reminder goes out only when the lead remembers to send one after the third day, and an invitation that ran out looks like one that is still waiting until somebody works out the date. A teacher who missed the email loses a week without knowing it.

## What

A lead pastes a list of addresses, checks it once and sends every invitation together, and the Teachers page then shows who has joined, who is waiting and who has to be asked again. A teacher still joins only by saying yes, and an invitation still lasts seven days. This work does not add teachers from a file or a school's own directory, and it does not change what a teacher may do after joining.

### Product

An invitation becomes something a lead sends in a list and can follow to its end.

#### Inviting teachers

Today a lead invites one person and has to keep track of the rest. With this work they paste up to twenty addresses, and see beside each one whether it can be sent and why not. The list goes out whole or not at all, so nobody has to work out which half was sent.

A waiting invitation now holds one of the plan's places. A school of 18 that pastes five names is told at once that two fit, before any teacher gets an email. An invitation that runs out or is withdrawn gives its place back.

Two things are open. The Pro plan, for a teacher who works alone, has room for one colleague; whether it gets the list at all is not decided, and the proposal is yes, so that there is one way to invite and not two. How long a withdrawn invitation is kept is not decided either, and 30 days is proposed.

### Surface

The Teachers page is arranged by what the lead can do next, and gains a sheet for the list.

#### Teachers page

Today joined teachers and unanswered emails stand in one list, newest first, and look alike. The question a lead brings is *who is still missing*, so the page now opens on those who are waiting, then those whose time ran out, then the people who joined, with the withdrawn ones folded at the end. A group offers the one action that helps there: withdraw, send again, or open the teacher.

*Invite teachers* opens a sheet over the page. The lead pastes the list there and corrects a line where it stands, with the reason beside it. If sending fails, the list stays as it was typed.

### Apps

The academies module, the part of the platform that knows schools and their members, takes a whole list in one call.

#### Sending a list

The call that sends one invitation goes, and a call that takes one to twenty addresses replaces it. It checks every address and the places left, and then writes all the invitations or none of them. The answer names each address, because the lead's next step is to correct one.

Software that a school wrote against the old call stops working until it sends a list of one. The change is small, and the release says how to make it.

### Infra

Something has to look at the invitations every day, so that a lead does not have to.

#### Morning run

A schedule starts a run at seven each morning, Mumbai time. The run reminds each teacher who has not answered after three days, once, and marks the invitations whose seven days are over, so the lead's *Remind* button goes. A teacher finds the reminder before the working day begins, and the lead finds the expired ones already in their own group.

If a run is missed, nothing is lost. A link past its last day is refused whether or not the run has marked it, and the next morning's run does both days' work.

### Analytics

Atelier can see whether schools fill without help, and which ones are stuck.

#### Invitations by school

Today nobody can say how many invitations are answered, so a school that is stuck shows only when it writes to support. A new report gives the share of invitations accepted within seven days, with a row for each school. The team that helps new schools reads it once a week and calls the ones at the bottom.

## How

- **The check** reads every address and the places left, and says line by line what can be sent.
- **The invitation** stays the record it is today. A list makes several of them, each with its own link and its own seven days.
- **The Teachers page** reads all its groups in one call, and offers only the action that fits each.
- **The morning run** is the only part that acts with no person present. It reminds and it marks, and it never sends a new invitation.

```dg
{ "kind": "chain",
  "title": "From a list to a full school",
  "caption": "The lead acts at the first two boxes. Everything after them is the teacher's answer or the clock.",
  "boxes": [{ "id": "list", "label": "Paste a list", "note": "up to 20 addresses" },
            { "id": "check", "label": "Check it", "note": "what cannot be sent, and why", "em": true },
            { "id": "sent", "label": "Sent", "note": "each holds a place for seven days" },
            { "id": "remind", "label": "Reminded", "note": "once, after three days" },
            { "id": "end", "label": "Joined or expired", "note": "in its own group on the page" }] }
```

### What changes where

```tree
atelier-studio-web/   changed · the grouped page, the sheet for a list, the report's page
  src/                changed · the academy's screens
  docs/               changed · what a lead can do with a list
atelier-platform/     changed · sending a list, the morning run, the figures
  src/                changed · the academies module
  docs/               changed · the calls, and what they answer
atelier-estate/       changed · when the morning run starts
  platforms/          changed · one schedule more
```

## Risks

- **A wrong address invites a stranger.** The sheet shows every address before anything is sent, an invitation joins only the email it went to, and the lead can withdraw one on its own.
- **Waiting invitations fill the plan.** A lead who pastes twenty names leaves no place for the next teacher for up to seven days. The page shows the places left, and withdrawing an invitation frees its place at once.
- **Twenty emails at once look like spam.** Each email names the lead and the school. Whether the emails also have to be spaced out is open; the proposal is to send them together and watch how many come back.
