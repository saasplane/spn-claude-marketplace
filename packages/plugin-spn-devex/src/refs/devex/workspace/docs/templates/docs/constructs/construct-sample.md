<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/docs/constructs/construct-sample.md",
        "section": null,
        "seen": "c70c4862"
      }
    ]
  },
  "agentInstructions": null,
  "page": null
}
-->

<!-- A SAMPLE to read before writing a construct, never to copy from. What makes it good: the Overview argues from what went wrong, the Model shows the whole shape and
     every state before any part, each part answers what a reader would ask next, and the Boundary names the page that answers the neighbouring question. -->
## Overview

A learner who buys a workshop seat and cannot come has two bad choices without a waitlist: lose the money, or write to the teacher and hope. The teacher, meanwhile, runs a room with an empty chair while someone else wanted it.

With a waitlist, a freed seat goes to the person who asked first, the moment it is freed, and nobody has to be the go-between. You should leave believing that a place in the queue is a promise to ask, never a promise of a seat.

## Terms

| Term | Contract term | What it means |
| --- | --- | --- |
| Waitlist | `Waitlist` | The people who asked for a seat in one full workshop, in the order they asked. |
| Offer | `WaitlistOffer` | A freed seat held for one person for a limited time. |
| Lapsed | `WaitlistOfferState.LAPSED` | An offer nobody answered in time; the seat goes to the next person. |

## Model

A workshop has at most one waitlist, and it opens when the last seat is sold. It holds entries in order. When a seat is freed, the first entry gets an offer: the seat is set aside for them and cannot be bought by anyone else until they answer or the time runs out.

An entry never holds a seat and an offer always does. That one difference is why a waitlist can be any length while offers never outnumber the seats that are free.

```dg
{ "kind": "flowchart",
  "title": "A freed seat finds its next owner",
  "caption": "The path back from Lapsed is the point of the page: a seat is never left waiting on one person.",
  "boxes": [{ "id": "freed", "label": "A seat is freed" },
            { "id": "offered", "label": "OFFERED", "note": "held for two hours", "em": true },
            { "id": "taken", "label": "TAKEN", "note": "paid, and on the list of learners" },
            { "id": "lapsed", "label": "LAPSED", "note": "no answer, or a no" }],
  "links": [{ "from": "freed", "to": "offered", "label": "to the first in line" },
            { "from": "offered", "to": "taken", "label": "pays" },
            { "from": "offered", "to": "lapsed", "label": "time runs out" },
            { "from": "lapsed", "to": "offered", "label": "to the next in line" }] }
```

## Parts

### Entry

An entry is one person in one queue, with the time they joined. Joining twice changes nothing, and leaving loses the place. A person sees their number in the queue, and never the names ahead of them.

### Offer

An offer lasts two hours. One made after eight in the evening holds until ten the next morning, because an offer that ends while its owner sleeps was never a real one.

| What happens | What the learner sees | What the seat does |
| --- | --- | --- |
| An offer is made | An email and a notice with the time left | Leaves the open seats |
| They pay | Their ticket | Becomes theirs |
| They say no, or the time runs out | They are out of the queue | Goes to the next entry |

### Where seats come from

A seat is freed when a learner cancels, or when a payment does not settle in fifteen minutes. A refund is whole until the day before the workshop and half on the day, so most seats come free early, while there is still time to fill them.

> [!IMPORTANT] A queue is never reordered
> A teacher may add a seat, and may not choose who gets it. A favour for one learner is a broken promise to the person ahead of them. What a teacher sees beside a full workshop is how many are waiting.

## Boundary

This page answers who is asked when a seat is freed. It does not answer what the learner who left gets back, which is [Refunds](refunds.md), and you read it next when that learner asks. What a seat costs is [Orders](orders.md).

## Binds

| Rule | What it decides | Weight |
| --- | --- | --- |
| First asked, first offered | The order of a queue is the order people joined it | MUST |
| One offer for each free seat | Offers never outnumber the seats that are free | MUST |

Try it: `atelier waitlist show wheel-throwing-for-beginners`
