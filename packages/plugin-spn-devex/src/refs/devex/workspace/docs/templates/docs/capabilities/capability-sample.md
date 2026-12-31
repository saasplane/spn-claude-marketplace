<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/docs/capabilities/capability-sample.md",
        "section": null,
        "seen": "3223dd0a"
      }
    ]
  },
  "agentInstructions": null,
  "page": null
}
-->

<!-- A SAMPLE to read before writing a capability page, never to copy from. What makes it good: it tells a developer only what the pattern does not, gives the reason
     before the mechanism, names the one file to open for each, and shows the contract or the lock where words would leave a doubt. -->
# Waitlist in the wait-lists module

`For: Backend developer` · `Status: ✅ DONE` · `Realizes: Waitlist`

This package holds the queue of a full workshop and turns a freed seat into an offer. Entries follow the ordinary pattern. Offers do not: two seats can be freed in the same second, and an offer must lapse with nobody signed in. Start at `offerNextSeat.ts`; everything unusual hangs off it.

## Where

| Part of the construct | Lives in | What it is |
| --- | --- | --- |
| Entry, Offer | `src/contract/waitlist.ts` | the states and the commands |
| Entry | `src/app/services/WaitlistService.ts` | join, leave and read a place |
| Offer | `src/app/services/offerNextSeat.ts` | picks the next entry and holds the seat |
| Lapsing | `src/app/jobs/lapseOffers.ts` | ends the offers whose time has run out |
| Offer | `src/app/services/readOfferEnd.ts` | two hours, or ten the next morning |
| Tables | `src/migrations/014_waitlist.sql` | entries, offers and the one-open-offer index |

## Follows the pattern

- Single get and multi get — [Reads](../../standards/reads.md)
- Entries listed by page, oldest first — [Lists](../../standards/lists.md)
- Academy-scoped repository — [Tenancy](../../standards/tenancy.md)

## Special handling

### Offering the next seat

**Why** — *First asked, first offered* and *One offer for each free seat*. Two refunds in one second would otherwise offer two seats to the same person, or one seat to two.
**What** — Picking the entry and holding the seat are one step under one lock.
**How** — `offerNextSeat` locks the workshop's row, reads the first entry with no offer and writes the offer in the same transaction. The database refuses a second open offer for a seat, so a mistake in the code fails and does not oversell:

```sql
CREATE UNIQUE INDEX waitlist_offer_open_seat
  ON waitlist_offer (seat_id)
  WHERE state = 'OFFERED';
```

### Lapsing an offer

**Why** — A seat is never left waiting on one person.
**What** — An offer ends by the clock, with no request from anyone.
**How** — `lapseOffers` runs each minute and takes the offers past `expiresAt`, skipping rows another run has locked. Each one lapses and calls `offerNextSeat` in one transaction, so there is no moment when the seat is on open sale. A learner who pays in the last second wins: the payment takes the same lock first.

```dg
{ "kind": "sequence",
  "title": "An offer nobody took",
  "caption": "Look at the second line: the old offer ends and the new one starts in one transaction, so the seat is never free between them.",
  "boxes": [{ "id": "job", "label": "lapseOffers" }, { "id": "db", "label": "Offers", "em": true }, { "id": "mail", "label": "Notifications" }],
  "links": [{ "from": "job", "to": "db", "label": "take the offers past their time" },
            { "from": "job", "to": "db", "label": "end the offer, make the next" },
            { "from": "job", "to": "mail", "label": "OfferLapsed, SeatOffered" }] }
```

### An offer in the evening

**Why** — An offer that ends while its owner sleeps was never a real one.
**What** — The end of an offer is worked out once, when it is made, and depends on the clock where the workshop is held.
**How** — `readOfferEnd` adds two hours, and answers ten the next morning for an offer made after eight at night. It takes the workshop's time zone, never the server's.

## Between modules

| Direction | With | What | Why |
| --- | --- | --- | --- |
| takes | orders | `SeatFreed`, with the workshop and the seat | an offer starts here |
| takes | orders | the hold on a seat, by its id | an offered seat cannot be bought |
| publishes | notifications | `SeatOffered`, `OfferLapsed` | the learner is told, once each |

A `SeatFreed` that arrives twice makes one offer: its id is stored with the offer it made.
