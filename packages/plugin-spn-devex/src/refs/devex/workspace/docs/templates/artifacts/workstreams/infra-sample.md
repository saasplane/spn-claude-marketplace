<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/artifacts/workstreams/infra-sample.md",
        "section": null,
        "seen": "1eff5257"
      }
    ]
  },
  "agentInstructions": null,
  "page": null
}
-->

<!-- A SAMPLE to read before writing an Infra page, never to copy from. What makes it good: it says what the resource does for the product before it names it; it says which line is a person's to
     decide; each value says what somebody would notice if it changed; and the plan says how to go back and what is lost. -->
## Today

Atelier's platform declares one schedule, `payouts`, which starts the payout run at six each morning in Mumbai. It stands in every environment. On a laptop no schedule runs, and a developer starts a run by hand.

Nothing starts by itself for invitations. A teacher is reminded only when the lead presses a button, and an invitation past its last day is marked only when somebody opens its link.

## Proposed

### Invitation schedule

A schedule starts the academies module's invitation run every morning. The run reminds each teacher who has not answered after three days and marks the invitations whose seven days are over. It stands in every environment of the Atelier platform, the same way the payout schedule does, and no other platform gets it.

A schedule was chosen over a timer for each invitation. A timer would remind to the hour, but a withdrawn invitation would have to cancel its own, and nobody needs an email to arrive at an exact minute.

When the schedule is down, nothing breaks for a teacher: an invitation can still be accepted, and one past its last day is still refused. Reminders wait, and the lead sees yesterday's groups until the next run.

#### Manifest

The platform declares one schedule more, beside the payout run:

```diff lang=json
 "schedules": [
   { "code": "payouts", "cron": "0 6 * * *", "zone": "Asia/Kolkata" },
+  { "code": "invitations", "cron": "0 7 * * *", "zone": "Asia/Kolkata" }
 ]
```

A person chooses the time and the zone. The code names the run the academies module answers to, and what the run does is written there, on *Sending a list*, the Apps page.

#### Values

| Setting | Value | Why this value | If it changes |
| --- | --- | --- | --- |
| Time | seven in the morning, daily | a reminder is in the inbox before a teacher's day begins, and an hour after the payout run, so the two never compete | an hour later only moves the email |
| Zone | `Asia/Kolkata` | Atelier's schools are in India, and the payout run uses it | a school elsewhere gets its reminder at another hour of its day |

Both can be changed at any time with an apply, and no app has to be built again. The three days and the seven days are not settings: they are the invitation's own rule, and the same for every school.

#### Plan

On a laptop an apply changes nothing that runs. A developer starts the run by hand to see a reminder.

In an environment an apply adds one schedule and touches nothing that stands, so nothing stops while it runs. The first run after it finds every invitation that ever passed its seven days and marks them all, so leads will see their *Expired* group fill at once. It reminds only invitations that are still waiting, so no old email goes out.

What one more schedule costs each month is not known yet. The payout schedule's line on the bill is the figure to read before production.

To go back, take the line out and apply again. No invitation is lost. Reminders stop, and an invitation past its seven days waits to be marked until the schedule returns.

The order matters once: the academies module has to be released before the schedule is applied, or the first run finds nothing that answers to its code.

## Where it lands

**atelier-estate** gains one schedule in the Atelier platform.

```tree
atelier-estate/
  platforms/
    atelier/
      schedules/
        invitations.json  new · the invitation run, beside payouts.json
```
