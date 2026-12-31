<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/artifacts/workstreams/analytics-sample.md",
        "section": null,
        "seen": "616a7431"
      }
    ]
  },
  "agentInstructions": null,
  "page": null
}
-->

<!-- A SAMPLE to read before writing an Analytics page, never to copy from. What makes it good: it says who does what differently once they know; each figure says what is not counted and what
     happens to a record that changes later; and no figure and zero are told apart. -->
## Today

Atelier counts a school's teachers, as *Teachers* on the academy studio's figures. It does not count invitations. Nobody can say how many are answered, or how long a new school takes to fill.

The team that helps new schools finds out in the only way there is: a lead writes to support. By then the school has usually lost a week, because an invitation that nobody answered has already run out.

## Proposed

### Invitations by school

The report answers one question: which schools asked their teachers and got no answer? The team that helps new schools reads it every Monday. It calls the schools at the bottom of the list, and asks whether the emails arrive and whether the teachers know what Atelier is.

It is a report and not a figure on the lead's own page. A lead already sees each person who has not answered, and a percentage would tell them nothing they can act on.

#### Metrics

| Figure | What is counted | What is not counted | Good news |
| --- | --- | --- | --- |
| Accepted within seven days | of the invitations sent in the dates picked, the share a teacher said yes to | one still waiting, and one the lead withdrew, because nobody refused it | higher |
| Invitations sent | every invitation in the dates picked, one for each email | nothing is left out; the same person asked again counts twice, since the first was not answered | neither: it says how busy a school is |
| Accepted, expired, withdrawn | how many of those ended in each way | one that is still waiting | more accepted, fewer expired |

An invitation belongs to the day it was sent, and stays there however it ends. So the share for a week can still move for seven days after the week is over. The report marks those days as *not known yet* and leaves them out of the share.

The product goal, that a school fills without a support request, is not read here. It is counted from the support requests, which this report does not see.

#### View

The share accepted stands first, as one number beside the month before. A line under it shows the share week by week, so one bad week is not taken for a trend.

Below it is a table with a row for each school: its name, then its invitations sent, accepted, expired and withdrawn, and the share. The lowest share stands first, because the reader wants the schools to call. A school that sent fewer than five invitations stands at the end, with its counts and no share, since one answer more or less would move it from last to first.

The page opens on every school, for the thirty days that ended a week ago, so every invitation it shows has had its seven days. A reader can pick other dates, or one school. Where a school has sent nothing, the share reads *No invitations*, and never 0%, which would say that everybody refused.

#### Source

The academies module answers the report from its own invitations and members. No copy is kept anywhere else, so the figures are as fresh as the page: an answer given a minute ago is counted. History goes back to the first invitation, except for withdrawn ones: they are proposed to be kept for 30 days, and then neither that column nor *sent* knows of them any more.

```ts
export enum AcademyInvitationMetricType {
  ACCEPTED_SHARE = 'ACCEPTED_SHARE',
  SENT = 'SENT',
  ACCEPTED = 'ACCEPTED',
  EXPIRED = 'EXPIRED',
  WITHDRAWN = 'WITHDRAWN',
}

export interface AcademyInvitationFilter {
  sentFrom: string; // a date, included
  sentTo: string; // a date, included
  orgId?: string; // one academy; every one when left out
}
```

Only Atelier's own staff who may see every school can ask for it. A lead who asks gets no answer for any school, their own included. No teacher's email or name leaves the module: a row holds a school and its counts.

## Where it lands

**atelier-platform** answers the figures.

```tree
atelier-platform/
  src/
    modules/
      academies/
        analytics/  new · the counts and the share, by week and by school
  docs/
    04-capabilities/
      academies.md  changed · what each figure counts
```

**atelier-studio-web** draws the report for Atelier's staff.

```tree
atelier-studio-web/
  src/
    academy/
      reports/
        InvitationsBySchool.tsx  new · the share, the weeks and the schools
```
