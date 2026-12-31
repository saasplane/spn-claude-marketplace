<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/artifacts/workstreams/delivery-sample.md",
        "section": null,
        "seen": "440e211e"
      }
    ]
  },
  "agentInstructions": null,
  "page": null
}
-->

<!-- A SAMPLE to read before writing a release's note, never to copy from. What makes it good: the first paragraph stands alone for somebody who uses the product; a limit is said plainly; and
     the move says who can skip it, what each step shows when it worked, and what happens to someone who does nothing. -->
If you lead a school, you can now paste up to twenty addresses on the Teachers page and invite everybody at once. You see what cannot be sent, and why, before anything goes out.

The Teachers page looks different: people who are waiting come first, then those who did not answer, then those who joined. A few things work differently with it:

- Teachers who have not answered after three days get one reminder by themselves, so the *Remind* button is gone.
- A waiting invitation takes one of your plan's places. If your school is full, withdraw an invitation to free its place.
- On the first morning, every invitation past its seven days moves to *Expired*, and no email goes out for it. A teacher you reminded by hand and who is still waiting gets one more reminder.

You cannot invite from a spreadsheet file yet. Copy the column of addresses and paste it.

## The move

This reaches you only if your own software sends invitations or reads the list of them. If your school uses the studio, there is nothing to do.

`inviteTeacher`, which took one address, is gone, and `sendInvitations` takes its place. `listInvitations` is gone too, and `getTeachers` answers the same invitations in groups.

1. Replace each call of `inviteTeacher` with `sendInvitations`, and give it the school, the role and a list of one address.
2. Read `refusals` in the answer. An address that cannot be invited is now a reason beside the address, such as `ALREADY_MEMBER`, and no longer an error. Your code builds again. Send an address that already joined: it comes back with that reason, and no email goes.
3. Replace `listInvitations` with `getTeachers`, and take the waiting ones from its *Waiting* group. The number is the same as on the Teachers page.

The move is done when your code builds and step 2 answers as described. Software that is not changed can neither send invitations nor read them once this release is out; those it sent before still work until their seven days are over.
