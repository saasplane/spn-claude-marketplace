<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/artifacts/data/records-sample.md",
        "section": null,
        "seen": "3bd164dd"
      }
    ]
  },
  "agentInstructions": null,
  "page": null
}
-->

<!-- A SAMPLE to read before writing a set of records, never to copy from. What makes it good: every field holds a real value, each state stands once, and the dates tell one story;
     each record is there for a reason you can name, the longest and the emptiest case are among them, and no record is filler. -->
# Invitations of an academy

The story: Studio Mira is growing, so its lead asks for colleagues over a season. One joined early, one let it lapse and is asked again, one was asked by mistake, and one has until tonight. The day the data is told from is `ref`.

| Record | Why it is here |
| --- | --- |
| `zara-to-studio-mira` | the ordinary case: waiting, with four days left |
| `aanya-ahuja-to-studio-mira` | the last day, where the list says *Ends today* |
| `aanya-alva-to-studio-mira` | expired, with nobody's answer |
| `aanya-alva-to-studio-mira-2` | the same person asked again: a new record with a new date |
| `aanya-bajaj-to-studio-mira` | withdrawn before an answer |
| `indira-ahuja-to-studio-mira` | accepted, and a member from the next day |
| `naina-chatterjee-to-tomas-studio` | the longest email the list has to hold, at a second academy |

An academy with no invitation is the empty case: `kiln-co` has none, so its page shows what a new lead sees.

```json
[
  { "id": "zara-to-studio-mira", "isActive": true, "orgId": "studio-mira", "personId": "zara",
    "email": "zara@zaramehta.in", "role": "MEMBER", "invitedById": "mira@studio-mira",
    "state": "SENT", "sentAt": "ref-3d", "expiresAt": "ref+4d" },
  { "id": "aanya-ahuja-to-studio-mira", "isActive": true, "orgId": "studio-mira", "personId": "aanya-ahuja",
    "email": "aanya.ahuja@atelier.app", "role": "MEMBER", "invitedById": "mira@studio-mira",
    "state": "SENT", "sentAt": "ref-7d", "expiresAt": "ref" },
  { "id": "aanya-alva-to-studio-mira", "isActive": true, "orgId": "studio-mira", "personId": "aanya-alva",
    "email": "aanya.alva@atelier.app", "role": "MEMBER", "invitedById": "mira@studio-mira",
    "state": "EXPIRED", "sentAt": "ref-35d", "expiresAt": "ref-28d" },
  { "id": "aanya-alva-to-studio-mira-2", "isActive": true, "orgId": "studio-mira", "personId": "aanya-alva",
    "email": "aanya.alva@atelier.app", "role": "MEMBER", "invitedById": "mira@studio-mira",
    "state": "SENT", "sentAt": "ref-1d", "expiresAt": "ref+6d" },
  { "id": "aanya-bajaj-to-studio-mira", "isActive": true, "orgId": "studio-mira", "personId": "aanya-bajaj",
    "email": "aanya.bajaj@atelier.app", "role": "MEMBER", "invitedById": "mira@studio-mira",
    "state": "WITHDRAWN", "sentAt": "ref-12d", "expiresAt": "ref-5d" },
  { "id": "indira-ahuja-to-studio-mira", "isActive": true, "orgId": "studio-mira", "personId": "indira-ahuja",
    "email": "indira.ahuja@studio-mira.in", "role": "MEMBER", "invitedById": "mira@studio-mira",
    "state": "ACCEPTED", "sentAt": "ref-80d", "expiresAt": "ref-73d" },
  { "id": "naina-chatterjee-to-tomas-studio", "isActive": true, "orgId": "tomas-studio",
    "personId": "naina-chatterjee",
    "email": "naina.chatterjee@lakeview-international-school.in", "role": "ADMIN",
    "invitedById": "tomas@tomas-studio", "state": "SENT", "sentAt": "ref-2d", "expiresAt": "ref+5d" }
]
```

What was checked before it was called done:

- Every person, academy and sender named here is a record that exists, and the two dates are always seven days apart.
- The states and the roles are the ones the contract lists, and no others: `SENT`, `ACCEPTED`, `EXPIRED`, `WITHDRAWN`; `MEMBER`, `ADMIN`.
- Indira's invitation agrees with her membership, which starts the day after it was sent.
- Left out: an email with no account behind it, because the contract requires a person. It is noted as a question for whoever owns the contract.
