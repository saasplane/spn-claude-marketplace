<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/artifacts/workstreams/apps-sample.md",
        "section": null,
        "seen": "8afed147"
      }
    ]
  },
  "agentInstructions": null,
  "page": null
}
-->

<!-- A SAMPLE to read before writing an Apps page, never to copy from. What makes it good: words say what a change lets somebody do before the code shows it; what is not obvious in the code is
     said after it; the server's steps say what happens when one fails; and the tests name what would hurt most if it were wrong. -->
## Today

The academies module keeps schools, their members and their invitations. It sends one invitation for each call:

```ts
inviteTeacher(academy: string, email: string): Promise<IInvitation>;
```

The call checks that the address is an email and that nobody with it has joined, and answers every refusal with the same error. It does not look at the plan. The limit is checked when a teacher accepts, in `limits.ts`, and counts members only.

`listInvitations` answers one list, newest first, and leaves the caller to work out which ones ran out. Nothing in the module runs without a caller, so an invitation past its last day stays `SENT` until somebody opens its link.

## Proposed

### Academies module

The module takes a whole list, counts a waiting invitation against the plan and does its own daily work. Invitations stay inside it and do not become a module of their own, because an invitation means nothing without the school whose places it holds. The studio uses it, and so does the software some schools wrote to add their teachers.

#### Contract

One command takes the whole list, because a lead should never have to work out which half was sent. It replaces the one that sends a single invitation.

```ts
export interface SendInvitationsCommand {
  orgId: string; // the academy
  role: InvitationRole; // one role for the whole list
  emails: string[]; // 1 to 20
}

export interface SendInvitationsResult {
  invitations: Invitation[]; // one for each email, or none
  refusals: InvitationRefusal[]; // empty when the list was sent
}

export interface InvitationRefusal {
  email: string;
  reason: InvitationRefusalType;
}

export enum InvitationRefusalType {
  NOT_AN_EMAIL = 'NOT_AN_EMAIL',
  ALREADY_MEMBER = 'ALREADY_MEMBER',
  ALREADY_INVITED = 'ALREADY_INVITED',
  OVER_PLAN_LIMIT = 'OVER_PLAN_LIMIT',
}
```

The answer comes for each address, since the lead's next step is to correct one. A refused list is an answer and not an error: the call worked, and it says what to change. When the list is too long for the plan, every address past the places left carries `OVER_PLAN_LIMIT`, in the order they were given.

The sheet's *Check the list* needs the same answer with nothing sent, so the service has a second method that takes the same command:

```diff lang=ts
 export interface AcademyInvitationService {
-  inviteTeacher(academy: string, email: string): Promise<IInvitation>;
-  listInvitations(academy: string): Promise<IInvitation[]>;
+  checkInvitations(command: SendInvitationsCommand): Promise<InvitationRefusal[]>;
+  sendInvitations(command: SendInvitationsCommand): Promise<SendInvitationsResult>;
+  getTeachers(orgId: string): Promise<AcademyTeachers>;
 }
```

`AcademyTeachers` holds the four groups and the places left, so a screen needs one call.

**What stops working.** A caller of `inviteTeacher` has to send a list of one, and read the reason beside the address instead of an error. A caller of `listInvitations` reads the groups. All three methods ask for the permission to manage members, as the old ones did.

#### Server

`sendInvitations` works in this order:

1. It checks every address, and stops at the end of the list and not at the first fault, so the lead sees them all.
2. It locks the school's count, then takes the members and the waiting invitations from the plan's number.
3. With no refusal, it writes all the invitations in one transaction. With one, it writes nothing and answers the refusals.
4. After the write has gone through, it asks for one email for each invitation.

The lock is there for two leads who send at the same moment. The second waits, counts again and is told what is left. If an email fails, the invitation stands and the notifications module tries again; the lead sees the invitation as waiting. If the same list is sent twice, the second is refused with `ALREADY_INVITED` on every line, so nobody gets two emails.

The count changes in one line:

```diff lang=ts
-const used = members.length;
+const used = members.length + invitations.filter((one) => one.state === InvitationState.SENT).length;
```

A school that is already over its number when this arrives keeps its waiting invitations. It cannot send more until places are free.

The morning run is one method that the schedule calls:

```dg
{ "kind": "sequence",
  "title": "What the morning run does",
  "caption": "Each invitation is marked before its email is asked for, so a run that stops half way never reminds the same teacher twice.",
  "boxes": [{ "id": "clock", "label": "Schedule" },
            { "id": "run", "label": "Invitation run", "em": true },
            { "id": "store", "label": "Invitations" },
            { "id": "mail", "label": "Notifications" }],
  "links": [{ "from": "clock", "to": "run", "label": "seven in the morning" },
            { "from": "run", "to": "store", "label": "mark those past seven days EXPIRED" },
            { "from": "run", "to": "store", "label": "mark those past three days reminded" },
            { "from": "run", "to": "mail", "label": "one reminder for each" }] }
```

#### Web

One hook, `useAcademyTeachers`, reads the groups and the places left in one call.

The studio gets the Teachers page, the sheet for a list and the row, all drawn from that hook. An app that mounts them gives the page a place in its menu and needs no setting. How they look and what they say is on *Teachers page*, the Surface page.

#### Tests

With the service and its store:

- a list with one bad address writes no invitation and asks for no email;
- a school of 18 that sends five names is refused before any email goes, and two leads who send at the same moment never pass the plan together;
- a lead of one school cannot see, send or withdraw another school's invitations;
- a run that is stopped and started again reminds each teacher once.

The rule for the days left, and *Ends today* on the last one, is proved alone, with the time zone of the school. In a browser, one path is walked whole: a lead pastes three addresses, corrects one, sends, and sees all three under Waiting.

## Where it lands

**atelier-platform** gains the list, the count and the run.

```tree
atelier-platform/
  src/
    modules/
      academies/
        contract/     changed · the list's command and answers, the old call gone
        invitations/  changed · checking and sending a list, the morning run
        limits.ts     changed · a waiting invitation holds a place
  docs/
    04-capabilities/
      academies.md    changed · the calls, and what a refused list answers
```

**atelier-studio-web** moves from the old call to the new one.

```tree
atelier-studio-web/
  src/
    academy/
      invitations/
        useAcademyTeachers.ts  new · the page's one answer
```
