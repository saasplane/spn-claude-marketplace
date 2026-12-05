<!-- spn:restates
{
  "docs": [
    {
      "path": "spn-foundation/docs/02-constructs/02-support/05-analytics/02-events.md",
      "seen": "43829530"
    },
    {
      "path": "spn-foundation/docs/04-capabilities/02-support/05-analytics/02-events/",
      "seen": "f33e989d"
    }
  ]
}
-->

# Events — what a module reports when a record changes

History cannot be counted from a table that only holds today, so each module says, after every change it saves, what the record is now.

## Terms

| Term | Contract term | What it means |
| --- | --- | --- |
| Record event | `SPEventRecord` | the event about one change to one record |
| Lifecycle | `SPEventRecordLifecycleType` | CREATED, UPDATED, ACTIVATED, DEACTIVATED or DELETED; null for a moment event |
| Moment event | a module's `<Mod>EventType` | the module's own words for what people care about, such as `APPLICATION_STAGE_CHANGED` |
| Entity type | `<MOD>EntityType` | the record type's code, such as `HIR_JOB_APPLICATION`, declared in the module's contract |
| Fact | `SPWarehouseFact` | a stored row made from an event, which the analytics module keeps |

## The rules

**One event is about one record and carries that record's fields** (`RULE.SUPPORT.ANALYTICS.007` · MUST). It holds `mtype`, `lifecycle`, `orgId`, `requestKey`, `moduleCode`, `entityType`, `entityId` and `fields`. `orgId` comes from the signed context and never from a command. A relation is a field: a reference is an option field linked to a source; a child with a life of its own is its own record type with a reference to its parent.

**The framework sends the lifecycle events and the module sends the moment events** (`RULE.SUPPORT.ANALYTICS.008` · MUST). There is no archive and no restore event.

**A field classed PII, PHI or RESTRICTED never rides an event** (`RULE.SUPPORT.ANALYTICS.009` · MUST). The record's owner decides, because only the owner knows each field's class. To count something about people, the owner declares a coarse field beside the identifying one, such as a country beside the address. The person who acted never reaches an event's fields.

**The record event is a signal and not a log** (`RULE.SUPPORT.ANALYTICS.010` · MUST). The audit trail stays in the compliance module; a record's timeline stays the entity module's activity.

**An event is sent after commit and is safe to send twice** (`RULE.SUPPORT.ANALYTICS.011` · MUST). Delivery is at least once, and the event's id lets a reader drop a repeat.

No analytics module exists in 042 to read these events.
