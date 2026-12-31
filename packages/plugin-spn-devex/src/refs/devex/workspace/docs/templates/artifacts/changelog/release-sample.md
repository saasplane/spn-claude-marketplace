<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/artifacts/changelog/release-sample.md",
        "section": null,
        "seen": "60c981ae"
      }
    ]
  },
  "agentInstructions": null,
  "page": null
}
-->

<!-- A SAMPLE to read before writing a release, never to copy from. What makes it good: it opens with who is affected and whether anything breaks, says each change as what the reader
     can now do, shows the breaking change before and after in code, and ends with the one thing to do and by when. -->
A learner can ask for a seat in a full workshop, and a freed seat finds its next owner without the teacher writing an email. One call of the API changes shape, so read *Upgrading* if your own software books seats.

### Breaking

- Booking a seat in a full workshop answers `WORKSHOP_FULL` with a link to its waitlist. It answered `NOT_FOUND` before, which read as if the workshop were gone.

### Added

- **A waitlist for a full workshop.** A learner joins from the workshop's page and sees their place in the queue.
- **A freed seat is offered by itself.** The first person in line has two hours to pay, and then the next is asked. An offer made after eight in the evening holds until ten the next morning.
- **A waitlist beside the bookings in Studio**, with how many are waiting and the offer that is open.
- Four calls for software that books seats: join, leave, read a place and accept an offer.

![Bookings of a full workshop in Studio, with the waitlist at its side](assets/images/studio-waitlist-beside-bookings.png "The open offer stands first in the list, with the time it has left")

### Changed

- A refund frees its seat at once. It took until the next morning, so a seat given back the evening before a workshop stayed empty.
- The learner list of a workshop shows how each person came in: bought, invited or from the waitlist.

### Fixed

- A workshop with one seat left no longer sells it twice when two learners pay in the same second.
- The *Full* label is read aloud by a screen reader; it was drawn as part of the picture.

### For developers

What a booking answers when the workshop is full:

```diff lang=json
 {
-  "error": "NOT_FOUND"
+  "error": "WORKSHOP_FULL",
+  "waitlist": "/v1/workshops/wheel-throwing-for-beginners/waitlist"
 }
```

A client that shows any error as *not found* still works, and tells its learner the wrong thing.

> [!IMPORTANT] Upgrading
> If your software books seats, handle `WORKSHOP_FULL` and offer the waitlist. The old answer can be asked for with `Atelier-Version: 6` until 31 March, and is then gone.
