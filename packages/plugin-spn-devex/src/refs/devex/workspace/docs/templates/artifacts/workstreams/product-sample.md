<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/artifacts/workstreams/product-sample.md",
        "section": null,
        "seen": "7833b261"
      }
    ]
  },
  "agentInstructions": null,
  "page": null
}
-->

<!-- A SAMPLE to read before writing a Product page, never to copy from. What makes it good: a promise says what is refused as well as what works; the construct says what it owns and what
     it does not, and draws its states; the journey says what happens when a step cannot finish; and the goal says how it is counted. -->
## Today

A school lead invites one teacher at a time. They open *Invite a teacher*, type an email, pick a role and send, and the teacher joins by opening the link and saying yes. The form has no memory: for the next colleague it starts empty again.

An invitation is `SENT` until the teacher accepts it, seven days pass or the lead withdraws it. The lead has to follow this alone. A reminder goes only if they press *Remind* after the third day, and a withdrawn invitation and a waiting one stand in the same list. Leads keep a note on paper, or write to support and ask to have the teachers added.

The plan sets how many teachers can join: one colleague on Pro, twenty on Academy. Only people who joined are counted, so a school learns that it is full when a teacher says yes and cannot get in.

## Proposed

### Invitation

An invitation becomes something a lead sends in a list and can leave to run. It stays what it was: a question to one person, who joins only by answering yes. The list is a way to ask several people at once. It is not kept, and it has no states of its own, because a lead's next question is always about one person and never about the list.

#### Behaviours

- **A lead sends a list.** They paste up to twenty addresses, pick one role for all of them, and see line by line what will be sent.
- **A wrong line stops the list, and says why.** An address can be refused because it is not an email, because the person already joined, or because an invitation to them is still waiting. Nothing is sent while one line is wrong.
- **A list that does not fit is refused before anyone is asked.** A school of 18 that pastes five names is told that two fit. Today the third teacher would find out.
- **A teacher is reminded once.** One email goes on the first morning after three days, without the lead doing anything, and the last day does not move. The lead's *Remind* button goes.
- **An invitation that ran out says so.** It moves to its own group, and *Send again* makes a new one with a new seven days, if the plan has a place for it.
- **A teacher still joins only by saying yes.** Nobody can be added from a list without an answer, and an invitation works only for the email it was sent to.

#### Construct

An invitation is one school's offer to one email address, with the role the person would hold. It owns the address, the role, the day it was sent, the day it ends, whether the teacher was reminded, and where it stands. The membership belongs to the school and starts only at the yes. What a member may then do is the role's matter, and how many a school may have is the plan's.

```dg
{ "kind": "flowchart",
  "title": "The life of an invitation",
  "caption": "While it is SENT it holds one of the plan's places. Expired and withdrawn give the place back; accepted turns it into a membership.",
  "boxes": [{ "id": "sent", "label": "SENT", "note": "seven days, one reminder", "em": true },
            { "id": "accepted", "label": "ACCEPTED", "note": "the teacher is a member" },
            { "id": "expired", "label": "EXPIRED", "note": "nobody answered" },
            { "id": "withdrawn", "label": "WITHDRAWN", "note": "the lead took it back" }],
  "links": [{ "from": "sent", "to": "accepted", "label": "the teacher says yes" },
            { "from": "sent", "to": "expired", "label": "seven days pass" },
            { "from": "sent", "to": "withdrawn", "label": "the lead withdraws it" }] }
```

What is new is the place. A waiting invitation holds one of the plan's teachers, so the places left are the plan's number, less those who joined and those who are waiting. The yes itself is then never refused for want of a place, because the place was held. The other way is to count only at the yes, as today. It would let a lead ask more people than fit, and leave the refusal to the teacher.

None of the last three states changes again. Asking the same person a second time is a new invitation, so the first one still says what happened to it.

Two things are open:

- **How long a withdrawn invitation is kept.** It can go at once, after 30 days or never. The proposal is 30 days: long enough to see that it was withdrawn and by whom, and then it is gone from the page and from the records.
- **Whether a Pro teacher gets the list.** The proposal is yes, with room for the one colleague the plan allows.

### Bringing in a school's teachers

This is the path of a school lead who has a list of names in an email, and ends with everybody asked and nobody forgotten. It is walked once when a school starts, and again before a term.

#### Journey

1. The lead opens the Teachers page. It says how many places are left, before they type anything.
2. They choose *Invite teachers* and paste the addresses, one to a line or with commas between them.
3. They pick the role and check the list. Each line reads *Ready*, or says what is wrong with it.
4. They correct a wrong line or take it out. The check then runs again on the whole list, since one name less can make the rest fit. An address pasted twice becomes one line.
5. They send, and are back on the Teachers page with everybody under *Waiting*.
6. Over the next days people move to *Joined* by themselves. Those who did not answer stand under *Expired*, where *Send again* asks once more.

If the list is longer than the places left, the lead takes names out or looks at the larger plans, which open beside the sheet so that the list stays. If sending fails, the page says that nothing was sent and the list stays as it was typed. A lead who closes the sheet before sending loses the list, and is asked first.

#### Goals

A school fills its places without asking support for help. Each of the first twelve schools wrote to support to add its teachers. The goal is that no new school has to, read each month from the support requests that ask for a teacher to be added.

The share of invitations accepted within seven days should rise. Nobody has measured it, so there is no figure to start from and no target yet. The new report, *Invitations by school*, gives the first reading, and the target is set after one full month.

## Where it lands

**atelier-studio-web** holds the documents of Academy studio, so what an invitation is and what a lead can rely on change there.

```tree
atelier-studio-web/
  docs/
    02-constructs/
      01-academies/
        02-invitations.md  changed · a waiting invitation holds a place, one reminder by itself
    03-behaviors/
      01-academies/
        01-behaviors.md    changed · a list, its refusals, the reminder
```
