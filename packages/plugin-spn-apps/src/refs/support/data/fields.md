<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/02-constructs/02-support/02-data/02-fields.md",
        "seen": "b8e44b67"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/02-support/02-data/02-fields/",
        "seen": "488b5d14"
      }
    ]
  }
}
-->

# Fields — one definition, read at three depths

**Source of truth:** the foundation's **Data Fields** construct and the **Fields** capability chapter. Read this as the restatement; the book governs.

A field is one named member of a record type: a title, a price, a status. Without a definition a price is a number nobody can format and a status is a string nobody can filter by. A field is a statement about a value: a store may keep it in a column, a file or a document.

## Three depths

| Depth | Contract term | What it adds |
| --- | --- | --- |
| View | `SPDataFieldView` | what a list or a card reads: code, label, short label, help words, description |
| Field | `SPDataField` | what a form reads: required and its message, a placeholder, a default value |
| Definition | `SPDataFieldDefinition` | what a list does with it: its filter, whether it sorts, whether it starts as a column |

Each depth adds to the one before, so a list never needs what only a form needs. A **field group** (`SPDataFieldGroup`) is a heading over some fields, a section of the form and the record page, and it is never empty. In a dataset a group is not an object: each field entry names its `groupName`, the fields stay a flat list, fields with the same name stand together and a null name is the default group; the provider builds the groups of the schema view and the form from the names, and moving a field is updating it with a new `groupName`.

## The field types are one closed list

There are 26 field types: 23 of value and 3 built from fields (`SPDataFieldType`).

| Kind | Types |
| --- | --- |
| Words | TEXT, RICH_TEXT, EMAIL, PHONE, URL |
| Who and where | ADDRESS, PERSON_NAME |
| Figures | NUMBER, QUANTITY, MONEY, DURATION |
| Truth and time | BOOLEAN, DATE, TIME, DATE_TIME |
| Choices | OPTION, OPTIONS, COLOR |
| Files | FILE, FILES, IMAGE, IMAGES, VIDEO |
| Built from fields | MANY, RANGE, OBJECT |

**A new field type is added to the one list, with its typed and raw forms, and never beside it** (`RULE.SUPPORT.DATA.004` · MUST · skill:spn-apps/implement). A module that keeps its own list of field types has a type with no filter, no sort and no display. The value of each type is in [`values.md`](values.md).

## A definition holds what a list and a form need

**A field definition holds its name, rules, filter, sort and display, and no store, no screen and no permission** (`RULE.SUPPORT.DATA.005` · MUST · skill:spn-apps/implement). It holds a code, a label, help words, whether the value is required, a placeholder, a default and the controls and display its type allows. A label follows the words of the person who reads it, never a modelling word such as kind, item, org, entity, record, type or id. An option field holds its options: a code, label, description, look, picture, whether it is active and the option it sits under. A list of options another record type supplies is a link to that type, never a copy.

- **Filter** (`SPDataFilter`) is one of eight types: option, options, number, date, date and time, time, boolean and text. A number's filter covers number, quantity, money and duration.
- **Sort** (`SPDataSort`) is a code and a direction, offered both ways in the field's own order; a type with no order refuses it, and a search refuses a code it does not offer.
- **Display** is a hint a reader may follow, chosen from the display types of the field's type; the value never changes with it.

## A record type's schema

A schema comes in two tiers. The **schema view** is what a list reads once: its groups, each with its fields as views, and the line view. The **schema form** is what a form reads: every field whole, by group. A record page reads its own groups with its values and needs no schema.

## Inactive and fixed

**A field goes inactive and back, and is never deleted** (`RULE.SUPPORT.APPS.318` · MUST · skill:spn-apps/implement). **A field's type is fixed once it is saved** (`RULE.SUPPORT.APPS.321` · MUST · skill:spn-apps/implement), because every stored value was written for one type: a different type is a new field and the old one goes inactive. A field's code is never reused (`RULE.SUPPORT.APPS.322` · MUST · skill:spn-apps/implement). A value saved before a field went inactive stays readable.

## Boundary

This ref says what a field is and what a list and a form do with it. It does not say how a filter bar or a form is drawn (Surface), who may see a field (each module's permission), or how fields belong to a record ([`records.md`](records.md)).
