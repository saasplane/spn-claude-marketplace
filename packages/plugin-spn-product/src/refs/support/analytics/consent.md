<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/02-constructs/02-support/06-analytics/03-consent.md",
        "seen": "e058497c"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/02-support/06-analytics/03-consent/",
        "seen": "43e5abea"
      }
    ]
  }
}
-->

# Consent — what may be counted about a person, and when

Counting is easy to start and hard to take back, so the rule is to decide at the point of collection.

## Terms

| Term | Contract term | What it means |
| --- | --- | --- |
| Field class | `DataSensitivityType` | PUBLIC, INTERNAL, CONFIDENTIAL, RESTRICTED, PII or PHI: the platform's class for a field |
| Coarse field | — | a field the owner declares beside an identifying one, such as a country beside an address |
| Erasure | — | removing a record's facts and latest state when its owner deletes the record |
| Product event | — | an event from a browser or a client, such as a page view, sent to a vendor |

## Settled

**Analytics never holds a field classed PII, PHI or RESTRICTED, nor the person who acted** (`RULE.SUPPORT.ANALYTICS.012` · MUST · skill:spn-apps/review). A fact stays tied to its record's id so erasure works: a deleted record's DELETED event removes its facts. Above an organization, no cell is shown from fewer than 5 records. A partner's copy keeps the same guard.

**A product event goes to a vendor only with consent** (`RULE.SUPPORT.ANALYTICS.013` · MUST · skill:spn-apps/review).

## Not decided yet

- what consent is asked for, how many kinds there are, and the words a visitor reads
- where a person's choice is stored and how it is withdrawn
- what is counted for a visitor who has given no consent, or one whose region changes the default
- how long facts are kept, and the time within which an erase must finish
- whether a library in the browser collects consent, or the app does

State a decision here as not decided; never settle one in a page.
