<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/02-constructs/03-platform/02-modules/05-records.md",
        "seen": "c2c4f189"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/03-platform/02-modules/05-records/",
        "seen": "0830cffa"
      }
    ]
  }
}
-->

# Records — the patterns every record type can opt into

**Source of truth:** the foundation's `02-constructs/03-platform/02-modules/05-records.md` and its capability chapters. Read this as the restatement; the book governs.

## What it is for

**Build comments, attachments, tags and custom fields once per record type** and a product ends up with several slightly different versions of each, none of them quite finished. This module builds them once.

## How a type joins

**Opting in is declared once, in the registry, and not per pattern.** A type that opted into the registry gets the patterns it declared — there is no second switch per pattern to forget. The type's kind, SYSTEM or CUSTOM, and its owning organization are the registry's too ([Reference Data](reference-data.md)). Custom fields and tags are opt-in patterns, and a third capability, `LOOKUP`, makes a type a data source an autocomplete field may pick from.

**A custom field that picks from a list names a registered type.** Its source is the code of a registered record type that opted into `LOOKUP`, as the contract spells it, and the type's records are the list. The custom-field form chooses the records through the owning module's `<State>Autocomplete` and its `use<State>OptionSource`, which a type that opts into `LOOKUP` owes its web module. The module refuses a source on create and on edit when the type is not registered or did not opt in. A stored field whose type later leaves the registry is kept and reads as a source that is unavailable. Whether a saved value's ids still exist in the list is not checked yet.

**A custom field is an organization declaring that a record type has an extra field**: its name, its type, how it renders, whether it is required. That is a customer's declaration, not a schema change. A definition also says where it is asked, as codes of the moments its record type declares in the registry; who answers follows from who acts at each moment, and a field asked at no moment is edited on the record's page by staff. A partner's module declares its own moments, as a clinic's `CHECK_IN` by the patient or a shipment's `DISPATCH` by staff.

## An organization's own record types are Records

**A custom record type is a record definition in an organization's dataset, it is registered through the registry's own method, and Records serves it under its own gate and audit** (`RULE.PLATFORM.MODULES.037` · MUST · skill:spn-apps/implement). Records composes Support's dataset states behind its own service and is not a provider plugged into Support: **REC has its own service in its own contract, keyed by id** (`datasetId`, `recordDefinitionId`, a record's `id`), and its definition state is `RecRecordDefinition` (the book's page still names it `RecRecordType`, the developer's 12-22 decision renames it). Elsewhere a record is named by `{ recordType, recordId }`.

- A dataset belongs to an organization (`RecDataset`) and has a key made once. A definition's code is the caller's and unique within its dataset, and its registry code is `REC_<KEY>_<CODE>`. Each integration creates its own dataset, so its synced types never meet the organization's own.
- A definition's fields are field definitions, its records are rows of this module (`RecRecord`), and its assets are Documents files. Creating a definition registers its code with the registry.
- A type sends change events only when its organization turns on **keeps history**, off until then.
- **Nothing is deleted:** a field, a definition, a dataset, a record and an asset go inactive, a field's type is fixed once saved and a code is never reused, as the Data ref [`datasets.md`](../../support/data/datasets.md) states.
- The module's web package ships generic pages driven by the schema and the search: the organization's datasets and definitions, a record list, a record detail, a record edit and the dataset and definition detail. A picker offers active records only.
- Creating, changing and retiring datasets, definitions and fields is a permission a person holds, and an integration acting for the organization uses the same one. Search and Analytics read custom types from their definitions, and both are planned.

**Custom values stand beside the State.** A type that takes custom fields has its list line extend `SPDataRecordSummary` and its record page extend `SPDataRecordDetails`, each composing the State as a member. Whether a type is system or custom is the one rule in the Data ref [`records.md`](../../support/data/records.md); this module serves the custom ones and a system type stays its module's.

## A record carries its fields through its host

**Records owns the definitions; the host module owns each record's values, and nothing reaches a value except through that host.** The record's full read carries every stored value of an active field, in display order, built with the record in one batched read and cached with the row, so a single read, every line of a search and a save's answer agree. A create and an update carry the fields they change: each replaces its own value, every other value is kept, and the whole set is written in the save's own transaction. A moment's own save also checks the fields required at it.

The definitions are the module's catalog, read once per record type. Each caller's copy is narrowed to the fields that caller may see, on the way out of the cache, so a restricted value never leaves the server and a save merges with the stored values, never losing a field the caller cannot see. The rule is `RecCustomFieldValue` (MUST): a record's values travel only through its host, on its full read, cached with it, written with its own save.

## The distinction that matters

**An activity entry is not the audit trail.** Activity is what a person sees on a record — readable, editable in the sense that it can be added to, and about the record. The audit trail is evidence, never edited, and it lives in its own module. Using one for the other loses either the readability or the evidence.

## When you reach for it

**Any record a person comments on, tags, or attaches a file to.** Building that inside your module means building it again in the next one.
