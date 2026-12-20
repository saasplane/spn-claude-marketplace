<!-- spn:restates
{
  "docs": [
    {
      "path": "spn-foundation/docs/02-constructs/02-support/05-analytics/02-events.md",
      "seen": "cd3e27ed"
    },
    {
      "path": "spn-foundation/docs/04-capabilities/02-support/05-analytics/02-events/",
      "seen": "828aa537"
    }
  ]
}
-->

# Events — what a module reports when a record changes

History cannot be counted from a table that only holds today, so each module says, after every change it saves, what the record is now.

## Terms

| Term | Contract term | What it means |
| --- | --- | --- |
| Record event | `SPEventRecordChange` | the event about one change to one record |
| Lifecycle | `SPEventRecordLifecycleType` | CREATED, UPDATED, ACTIVATED, DEACTIVATED or DELETED; null for a moment event |
| Moment event | a module's `<Mod>EventType` | the module's own words for what people care about, such as `APPLICATION_STAGE_CHANGED` |
| Record type | `<MOD>RecordType` | the record type's code, such as `HIR_JOB_APPLICATION`, declared in the module's contract |
| Actor | `SPEventActor` | who caused an event: a person in an organization, a signed-in identity, a visitor with proof, or the platform itself |
| Fact | `SPWarehouseFact` | a stored row made from an event, which the analytics module keeps |

## The rules

**One event is about one record and carries that record's fields** (`RULE.SUPPORT.ANALYTICS.007` · MUST). It holds `mtype`, `lifecycle`, `orgId`, `requestKey`, `moduleCode`, `recordType`, `recordId` and `fields`. Every event carries its `actor`, which the framework reads from the execution context and stamps; a publisher never writes it. `orgId` comes from the signed context and never from a command. A relation is a field: a reference is an option field linked to a source; a child with a life of its own is its own record type with a reference to its parent.

**The framework sends the lifecycle events for each record type that declares EVENTS and the module sends the moment events** (`RULE.SUPPORT.ANALYTICS.008` · MUST). There is no archive and no restore event.

**A field classed PII, PHI or RESTRICTED never rides an event** (`RULE.SUPPORT.ANALYTICS.009` · MUST). The record's owner decides, because only the owner knows each field's class. To count something about people, the owner declares a coarse field beside the identifying one, such as a country beside the address. The person who acted sits on the event's `actor` and never reaches its fields.

**The record event is a signal and not a log** (`RULE.SUPPORT.ANALYTICS.010` · MUST). The audit trail stays in the compliance module; a record's timeline stays the entity module's activity.

**An event is sent after commit and is safe to send twice** (`RULE.SUPPORT.ANALYTICS.011` · MUST). Delivery is at least once, and the event's id lets a reader drop a repeat. A service marks a save with `publishRecordChangeOnTransactionCommit`, and the collect handler, `SPRecordChangeCollectHandler`, installed in every service, publishes the folded event when the transaction commits.

The envelope's types are decided and the framework's collect handler and helpers are built. No analytics module exists in 042 to read these events; the Analytics platform module is planned, and not built.
