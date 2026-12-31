<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/02-constructs/02-support/02-data/01-values.md",
        "seen": "488b33a0"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/02-support/02-data/01-values/",
        "seen": "d18e5f0d"
      }
    ]
  }
}
-->

# Values — typed for a reader, raw on disk

**Source of truth:** the foundation's **Data Values** construct and the **Values** capability chapter. Read this as the restatement; the book governs.

A value is what one field of one record holds. A screen wants a price with its currency and a status with its label and colour; a file on disk wants a number and a code. If each reader came to its own idea of a value, a renamed label would mean editing every record and a currency would be a guess.

## Two forms and one mapping

**Every field type has one typed form for a reader and one raw form on disk, joined by one mapping that lives once** (`RULE.SUPPORT.DATA.001` · MUST · skill:spn-apps/implement). The typed value, `SPDataValue`, is what every reader receives, and it carries what a screen needs, copied from the field's definition. The raw value is the least that says what the value is. A reader never parses a raw value and a writer never builds a typed one by hand. A typed value is never stored on disk.

The mapping lives in `support-ts`'s data-value utilities. A tenant keeps each value typed, with the server's copies, because only its service writes the database. A dataset keeps values raw and copies none, because people and the agent edit it, and a renamed label should change one definition and no record.

A typed value is its own shape for each field type: the field type as `mtype`, and the members that type needs.

## The raw form of each field type

| Field type | Raw form on disk | Typed form |
| --- | --- | --- |
| TEXT, EMAIL, PHONE, URL, RICH_TEXT, COLOR | a string | `value` |
| NUMBER | a number | `value` |
| QUANTITY | a number | `value` and `unit` |
| MONEY | `{ "amount": 25000, "currency": "GBP" }` | `money` |
| BOOLEAN | `true` or `false` | `value` |
| DATE, TIME, DATE_TIME | `"2026-11-16"`, `"09:30"`, `"2026-11-16T09:30:00Z"` | `value` |
| DURATION | `"PT2H"` | `duration` |
| OPTION, OPTIONS | a code or a linked record's id, or a list | `option` or `options`, each with its label and look |
| IMAGE, FILE, VIDEO, IMAGES, FILES | an asset's id, or a list of asset ids | `image`, `file`, `video` or their lists, with name, type and size read from the file |
| ADDRESS, PERSON_NAME | the shape's own members | `address` or `name` |
| MANY, RANGE | a list of raw items, or `{ "from": …, "to": … }` | `values`, or `from` and `to` |
| OBJECT | `{ member: raw, … }` | the members' typed values together |

The base types under every value are the contract's `CDT` types: a date is `YYYY-MM-DD`, a time `HH:mm:ss`, a date and time an ISO string with a zone, and `CDTJSON` an object. A contract never holds a list of nullable items, so a column that can have gaps carries the gaps beside it.

## Moments

A reading of something that happened, and the date a page shows, is a moment written in UTC, such as `2026-12-31T09:30:00.000Z`. The reader's own clock turns it into a day and a time.

## Dates relative to a reference day

**A DATE, TIME or DATE_TIME is written fixed, or relative to the `referenceDate` of its dataset by the word `ref`.** The one mapping resolves it before validation and before any reader sees a row, so a reader gets the real date and a dataset's whole timeline moves from one date. With `referenceDate` null, `ref` reads against the real day. Writing a value back keeps it as written, and no date is refused for lying ahead. A tenant's datasets hold real dates.

| Written | Read as |
| --- | --- |
| `ref` | the reference date |
| `ref-3d`, `ref+2w` | three days before it, two weeks after it |
| `ref-6mo` | six months before it |
| `ref-90min` | ninety minutes before it |
| `ref-3d@09:30` | three days before it, at half past nine, in UTC |

## Compound values

- **Money** is an amount in its own currency, and **two amounts in different currencies are never added** (`RULE.SUPPORT.DATA.002` · MUST · skill:spn-apps/implement). A field that is always one currency names it.
- **A duration** is a count of one unit, kept as entered, so one month stays a calendar month and is never converted to days.
- **An address** has three levels: a region (country and city), a postal address (mailable) and a location (coordinates and a label).
- **A person name** stores no order: names whose letters are Han, Kana or Hangul are written family-first, others first-name-first.
- **A medium** is an icon, mark, avatar, avatar group, image, video, audio or file. On disk it is an asset's id, and the dataset's asset list says where the file is.
- **A link** is a place a person can go with its words, and an action is a link drawn as a button.

## Locale and look hints

How a value is written for a person comes from the viewer's locale, and nothing about it is stored in the value. The member names of a format are what is saved, so a format is added and never renamed.

A value carries hints so every reader paints it the same way: a **colour** by palette name (a grade takes the grade family's colour, never a hue), an **icon** by Lucide name, a **badge** variant and a **mark shape** (`CIRCLE` for a person, `ROUNDED` for a logo, `SQUARE` for sharp corners). An option's look travels in the option, so a status shows one colour in a table, a filter and a chip. What a colour or shape looks like is the spn-surface plugin's.

## Nesting

**A value stays inline in its record at any depth, and anything with a life of its own is its own record type linked by id** (`RULE.SUPPORT.DATA.003` · MUST · skill:spn-apps/implement). Among the field types, an OBJECT groups fields and is stored as `{ member: raw, … }`; a repeated field (MANY) is never a repeat, an option, a file or an image, and is stored as a list; a repeating group is a MANY of OBJECT. What must be filtered, sorted or linked on its own is a record type.

## Boundary

This ref says what a value is and how it is written, stored and mapped. How a field is defined is [`fields.md`](fields.md); how values sit in a record is [`records.md`](records.md); how a look is painted is Surface's. The code of every shape is Support's contract page in `spn-support-ts`.
