<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/02-constructs/02-support/02-data/03-records.md",
        "seen": "f9213226"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/02-support/02-data/03-records/",
        "seen": "ee4760b8"
      }
    ]
  }
}
-->

# Records — one set of reads for every type

**Source of truth:** the foundation's **Data Records** construct and the **Records** capability chapter. Read this as the restatement; the book governs.

A record is one thing of one kind: a candidate, a supplier, an invoice. Every screen that lists or opens one wants the same few things, so Data gives every record type the same reads. A record is whatever a module or an organization says is one thing, stored in a table, a file or a bundle, and read the same way from each.

## One record, read four ways

| Read | Contract term | What it carries |
| --- | --- | --- |
| Row | `SPDataRecordRow` | the record's id and the values of the fields a search asked for, by code |
| Summary | `SPDataRecordSummary` | a record's custom values beside its owner's State, never inside it |
| Details | `SPDataRecordDetails` | a summary and the field groups a record page draws, so a page needs no schema |
| Line | `SPDataItem` | what one line draws: title, description, media and facts, named by the type's line view (`SPDataRecordItemView`) |

A **save** sends `SPDataRecordCommandFields`: a value of null clears a field and a field left out is unchanged, so a form showing some groups never clears the others. A field with no value, or one the reader may not see, is absent.

A **fact** (`SPDataFact`) is one short statement on a line or a card, in one of six stored forms: text, badge, badges, code, JSON and a progress bar (`SPDataFactType` also has CUSTOM, a block of the page's own that is never stored). A fact carries no business meaning: a status stays a field and its look stays a look hint.

## Record type and code

A record type has a code in upper snake case that never changes and is never reused. A module's code leads with its own prefix (`HIR_JOB_APPLICATION`). The code is what a record, a command, a search and a link name to mean its records. Elsewhere in Support and the platform a record is named by `{ recordType, recordId }`.

## Custom values stand beside the State

**A record's custom values are carried beside its owner's State in a summary and in details, and never inside the State** (`RULE.SUPPORT.DATA.006` · MUST · skill:spn-apps/implement). A list line extends `SPDataRecordSummary` and a record page extends `SPDataRecordDetails`, each composing the State as a member. Inside the State, a module's validator would have to know another module's fields.

## Search answers active records by default

**A record search returns active records unless an inactive one is asked for, and it refuses a sort code it does not offer** (`RULE.SUPPORT.DATA.007` · MUST · skill:spn-apps/implement). A search (`SPSearchDataRecordCommand`) asks for parts: the page of rows, the total, each filter's counts and the filters that apply. A picker offers active records only.

**Nothing is deleted.** A record goes inactive and back. A link to an inactive record keeps its copy and reads as no longer available. A record that links an inactive asset still shows it.

## SYSTEM or CUSTOM by one rule

A record type is **SYSTEM** when the product's own code or promise depends on its fields: a module reads or writes them, it has rules, a lifecycle, events or permissions, other modules or journeys rely on it, or its shape is known at build. **A core type that varies by organization is SYSTEM with custom fields.** A type is **CUSTOM** when only the organization, or an outside system acting for it, knows the shape. The rule is `RULE.PLATFORM.MODULES.035` · MUST · skill:spn-devex/ideate.

**Apply it whenever you place a type.** Never make a core concept CUSTOM to skip a contract, and never let a module's code depend on a custom type's fields. This rule is stated here once; Platform's [Reference Data](../../platform/modules/reference-data.md) holds the registry that records the answer and [Records](../../platform/modules/records.md) serves the custom ones.

A partner's own lists, such as suppliers or assets, are usually CUSTOM record types: configure them, do not build a module.

## Boundary

This ref says what a record is and how it is read and searched. It does not say what a value or a field is ([`values.md`](values.md), [`fields.md`](fields.md)), how a record is kept in a file ([`datasets.md`](datasets.md)), how an organization's records are stored, permitted and audited (Platform's Records) or how a record is drawn (Surface).
