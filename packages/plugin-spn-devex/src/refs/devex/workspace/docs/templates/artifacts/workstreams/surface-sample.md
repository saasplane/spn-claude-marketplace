<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/artifacts/workstreams/surface-sample.md",
        "section": null,
        "seen": "4c25d5cd"
      }
    ]
  },
  "agentInstructions": null,
  "page": null
}
-->

<!-- A SAMPLE to read before writing a Surface page, never to copy from. What makes it good: it says who comes and what they came to find before it says what the page holds; every state has the
     words a person reads and what they can do next; each part names the field behind it; and a planned screen is drawn. -->
## Today

A school lead opens *Teachers* in the studio and sees one list, newest first. A colleague who joined last year and an email nobody answered look the same, apart from a small grey date. To find out who is missing, the lead reads every line and works out which dates are more than seven days old.

*Invite a teacher* opens a form for one email and one role. Adding five colleagues means opening it five times, and an address that is refused gets the same sentence whatever the reason: *We could not send this invitation.*

## Proposed

### Teachers page

The page is arranged by what the lead can do next, because they come with one question: who is still missing? People who are waiting stand first, then those whose time ran out, then those who joined, and last the withdrawn ones, folded. A list with a filter was the other choice. It was left aside because the lead would have to know the four states before the page could help them.

#### Screen

A school lead comes about once a week, and every day in the two weeks before a term. The page asks for the permission to manage members. A teacher without it sees the names of those who joined and nothing else.

It stays a list page with one action at its head, *Invite teachers*, and the places left beside the title. Each group has a heading with its count and folds. Waiting is open when the page loads, and Joined is folded once it holds more than ten people.

::surface-tree[Teachers page]{src=assets/trees/teachers-page.tree.json}

On a phone the groups become tabs with Waiting first, and a row's action moves behind its menu.

#### States

| When | What the lead reads | What they can do |
| --- | --- | --- |
| Loading | the headings, with grey rows under them | wait; the action at the head already works |
| Nobody invited yet | *No teachers yet. Paste their emails to invite them together.* | Invite teachers |
| Nobody waiting | *Everyone you asked has answered.* | open another group |
| The plan is full | *Your plan has no places left.* | see the plans, or withdraw an invitation |
| It cannot load | *We could not load your teachers.* | Try again |

#### Records

| Part | Comes from | The lead can |
| --- | --- | --- |
| Places left | the plan's teachers, less those who joined and those who wait | see the plans |
| Waiting | `email`, and the days to `expiresAt` | withdraw it |
| Expired | `email`, `expiresAt` | send it again |
| Joined | the member's name and `role` | open the teacher |
| Withdrawn | `email` and `invitedById`, for 30 days, which is proposed and still open | nothing |

One call answers all of it, so the groups and the places left can never disagree. Its shape is on *Sending a list*, the Apps page.

### Invite teachers

A sheet over the Teachers page takes the list from paste to sent. It is a sheet and not a page of its own because the lead looks back at who is already there while they check the names.

#### Screen

The lead pastes the addresses into one large field and picks one role for all of them. *Check the list* turns the text into lines, each with *Ready* or a reason. The button then reads *Send 5 invitations*, and works only when every line is ready.

```dg
{ "kind": "flowchart",
  "title": "From a pasted list to invitations sent",
  "caption": "Nothing is sent while one line is wrong. The lead corrects a line where it stands and never pastes twice.",
  "boxes": [{ "id": "paste", "label": "Paste the emails", "note": "up to 20", "shape": "terminator" },
            { "id": "check", "label": "Is every line ready?", "shape": "decision" },
            { "id": "fix", "label": "Correct it or take it out", "note": "the reason stands beside it" },
            { "id": "send", "label": "Send" },
            { "id": "sent", "label": "Everybody under Waiting", "shape": "terminator" }],
  "links": [{ "from": "paste", "to": "check" },
            { "from": "check", "to": "fix", "label": "no" },
            { "from": "fix", "to": "check" },
            { "from": "check", "to": "send", "label": "yes" },
            { "from": "send", "to": "sent" }] }
```

Closing the sheet with a list in it asks first, *Leave without sending?*, because the list is not kept once the sheet is closed. *See the plans* opens beside it, so the list stays. On a phone the sheet takes the whole screen and the button stays at the bottom.

#### States

What a line reads after the check:

- *Ready*
- *This is not an email address.*
- *Already one of your teachers.*
- *Already invited, 4 days left.* The lead can take the line out; the first invitation still stands.
- *No place left for this one.*

Above the lines, when the list does not fit: *You have 2 places left and 5 names. Take out 3, or see the plans.* If sending fails: *Nothing was sent. Your list is still here.*, with *Try again*.

### Invitation row

One invitation in a group of the page. The row of a member opens a person, and an invitation has no person to open yet, so it needs a row of its own. It takes the invitation and the two things a lead can do:

```ts
export interface ACDInvitationRowProps {
  invitation: Invitation;
  onWithdraw: () => void;
  onSendAgain: () => void;
}
```

#### States

A waiting row reads *4 days left* and offers *Withdraw*. On its last day it reads *Ends today*, in words and not by colour alone. An expired one reads *Not answered* and offers *Send again*. That makes a new invitation, which stands under Waiting with its own seven days, and the expired row leaves the page. With no place left, *Send again* is off and says so. A withdrawn one names who withdrew it and offers nothing.

## Where it lands

**atelier-studio-web** gains the sheet and the row, and the Teachers page is arranged anew.

```tree
atelier-studio-web/
  src/
    academy/
      teachers/
        TeachersPage.tsx         changed · the groups and the places left
      invitations/
        InvitationsList.tsx      removed · its rows stand in the page's groups
        InviteTeachersSheet.tsx  new · paste, check, send
        ACDInvitationRow.tsx     new · one invitation and its action
```
