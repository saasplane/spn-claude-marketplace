<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/artifacts/workstreams/domain-sample.md",
        "section": null,
        "seen": "ee5ebec4"
      }
    ]
  },
  "agentInstructions": null,
  "page": null
}
-->

<!-- A SAMPLE to read before writing a domain page, never to copy from. What makes it good: each part says what it becomes and why in words first, then shows the
     contract, the diff or the states a decision needs; an open choice is marked open with the option proposed; every repository ends in a tree. -->
## Today

The academies module sends one invitation for each call. The caller learns that an address failed only from the error of that call, and nothing counts invitations against the plan until the teacher says yes. A school of 18 can therefore have five invitations waiting when its plan has room for two.

| What a lead needs | Today |
| --- | --- |
| Invite several teachers | One call for each, in turn |
| Know why one failed | A general error, with no address in it |
| See who is waiting | One list, newest first, every state mixed |

## Proposed

### Invitation list

One command takes the whole list and is applied whole or not at all, so a lead never has to work out which half was sent. It answers for each address, because the lead's next step is to correct a line, not to read an error.

```ts
export interface SendInvitationsCommand {
  academyId: string;
  role: 'MEMBER' | 'ADMIN';
  emails: string[]; // 1 to 20
}

export enum InvitationRefusalType {
  ALREADY_MEMBER = 'ALREADY_MEMBER',
  ALREADY_INVITED = 'ALREADY_INVITED',
  NOT_AN_EMAIL = 'NOT_AN_EMAIL',
  OVER_PLAN_LIMIT = 'OVER_PLAN_LIMIT',
}
```

Written in [Invitation list](https://github.com/atelier-learning/atelier-platform/tree/main/src/modules/academies/invitations).

### Plan limit

A waiting invitation now holds a place, so the limit is known before the emails go and not when the teacher says yes. An expired or withdrawn one gives its place back.

The count, in `src/modules/academies/limits.ts`:

```diff lang=ts
-const used = members.length;
+const used = members.length + invitations.filter((one) => one.state === 'SENT').length;
```

Whether an academy on the Pro plan may paste a list at all is an open question; the page proposes yes, with room for one.

### Teachers page

The page groups invitations by what the lead can do about them. The screen itself is the Surface page's; this module answers its four groups in one call.

| Group | Holds | The lead can |
| --- | --- | --- |
| Joined | accepted, and on the academy's page | change the payout share |
| Waiting | sent, with the days left | withdraw it |
| Expired | not answered in seven days | send a new one |
| Withdrawn | taken back, for 30 days | nothing |

## Where it lands

**atelier-platform** gains the command and the count.

```tree
atelier-platform/
  src/
    modules/
      academies/
        invitations/  changed · one command for a list, a refusal for each address
        limits.ts     changed · a waiting invitation holds a place
  docs/
    02-constructs/
      invitations.md  changed · what a list is, and when a place is held
```
