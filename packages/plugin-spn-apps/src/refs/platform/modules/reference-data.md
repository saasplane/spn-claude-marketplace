<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/02-constructs/03-platform/02-modules/01-reference-data.md",
        "seen": "405e1198"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/03-platform/02-modules/01-reference-data/",
        "seen": "8c5b0610"
      }
    ]
  }
}
-->

# Reference data — one list, one place to fix it

**Source of truth:** the foundation's `02-constructs/03-platform/02-modules/01-reference-data.md` and its capability chapters. Read this as the restatement; the book governs.

## What it is for

**Build a list of countries inside every module that needs one** and you end up with several different spellings of the same country, and nowhere to fix any of them. This module is the one place a shared list lives.

## The rule that decides how you extend it

**The registry itself is not a fixed list, and the capabilities are.** New reference types are expected and adding one is ordinary. What each type can *do* is the closed part, `CUSTOM_FIELDS`, `TAGS`, `OPTION_SOURCE` and `DATA_SCOPE` (`RecordCapabilityType`), so a type cannot invent a behaviour, and every type behaves the way every other one does. `OPTION_SOURCE` means the type's records are a list a field may pick from: the type is a data source. `DATA_SCOPE` means the type's records can narrow what one person sees.

**A module registers its own record types in its MDM contribution, and a type is registered when a feature uses it, as a data source or for customization, and a registered type opts only into what it supports.** A row with no capability is a record nobody answers for.

## One registry holds every record type, with an owner marker

**Every record type, a module's or an organization's own, is one row of one registry in reference data, and an organization's type carries the organization as a plain marker, served to Records through one service method** (`RULE.PLATFORM.MODULES.034` · MUST · skill:spn-apps/implement). A second registry for custom types would make every reader ask two places and keep two answers to whether a type may carry a tag.

- A row has a `kind` (`RecordTypeKindType`): **SYSTEM**, defined by a module in code, or **CUSTOM**, defined by one organization at run time. A custom row names its organization in `orgId`, a plain marker with no foreign key, so the registry still depends on nothing. A system row has no organization.
- Modules register system types only through migrations, and only Records registers a custom one. An organization sees the types whose marker is empty or its own.
- Capabilities stay opt-in: custom fields, tags, being linked to and data scope need the owner's own reads, saves and search, while comments, attachments, activity and sharing need nothing from the owner. Records fills a custom type's capabilities.

## A type is system or custom by one rule

**A record type is system when the product's own code or promise depends on its fields, a core type that varies by organization is system with custom fields, and a type is custom only when the organization, or an outside system acting for it, knows the shape** (`RULE.PLATFORM.MODULES.035` · MUST · skill:spn-devex/ideate). Never make a core concept custom to skip a contract, and never let a module's code depend on a custom type's fields. The rule is stated once in the Data ref [`records.md`](../../support/data/records.md); this registry holds the answer.

## A field says how sensitive it is

**Every field carries a data class from the platform's classification vocabulary, and a field classed personal, health or restricted never leaves the record into a search entry or an event** (`RULE.PLATFORM.MODULES.036` · MUST · skill:spn-apps/implement). The class is required and the owner decides it, because a field with no class leaves nobody able to say which fields may be copied out.

The fields a record type holds and the values it stores are the Data refs [`fields.md`](../../support/data/fields.md) and [`values.md`](../../support/data/values.md).

## When you reach for it

**A value that more than one module has an opinion about belongs here.** A value only one module ever reads is that module's own, and moving it here buys a dependency and no single source.
