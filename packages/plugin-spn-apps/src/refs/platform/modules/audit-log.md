<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/02-constructs/03-platform/02-modules/07-audit-log.md",
        "seen": "4258917e"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/03-platform/02-modules/07-audit-log/",
        "seen": "8d37e941"
      }
    ]
  }
}
-->

# Audit log — a record is never edited

**Source of truth:** the foundation's `02-constructs/03-platform/02-modules/07-audit-log.md` and its capability chapters. Read this as the restatement; the book governs.

## The property everything follows from

**A record is never edited.** There is no update and no delete. The record carries who created it and nothing that could change afterwards — because evidence that can be revised is not evidence.

**The actor's name is captured at the moment of the event and kept.** Looking it up later would show who that person is *now*, which is a different claim from who did this thing then.

## A record is written with the work it records

**Call `recordAuditLog`, or `requestAuditLog` with no session, inside the service's transaction.** The record is written before that transaction commits, and a write that fails rolls the work back, so no work commits without its record. Never write the trail's table yourself, and there is no public route that writes one. A producer outside a service's transaction, such as a migration's seed, sends on `QUEUE_AUDIT_LOG_REQUESTS`, delivered at least once and appended once.

## Three outcomes that look alike and are not

| | What it means | What it points at |
| --- | --- | --- |
| `FAILURE` | the thing was attempted and did not succeed | the operation |
| `DENIED` | the thing was refused before it was attempted | authorization |
| `ERROR` | something broke while attempting it | the system |

**Collapsing them loses the question each one answers.** A dashboard counting all three together cannot tell a permission problem from an outage.

## When you reach for it

**Anything somebody may later have to prove happened.** Application logs are for operating the system; this is for answering a question somebody has to be able to prove the answer to.
