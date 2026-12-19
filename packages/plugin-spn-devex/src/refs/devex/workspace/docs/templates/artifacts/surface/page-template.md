<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § The sources of a site — content, data and artifacts · § The templates — the pages, and the two seat files behind them
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- spn:template {
  "kinds": [
    "SURFACE_PAGE"
  ],
  "head": null,
  "rail": false,
  "sections": [
    {
      "heading": null,
      "required": true
    }
  ]
} -->
<!-- A SURFACE PAGE: one whole screen of a language, written as data. A surface page is a file of a SURFACE site, not
     a Markdown page. Read this outline, collect, then write content/<code>/pages/<category>/<name>.surface.json in
     the repository that owns the site; `repo artifacts gen <code>` draws it.
     Placeholders: {{SCREEN}} the screen's name · {{CATEGORY.KIND}} the category and the catalogue page kind it
     draws · {{DATASET}} a dataset link the screen reads. -->
# Surface page

## Collect

<!-- Read these before writing. A screen is drawn from its page kind and its records, and never described in place of them. -->

| Read | Gives |
| --- | --- |
| the catalogue's page kind | the sections the kind holds, in order |
| the linked datasets' `types.json` and `records/` | the records the screen reads |

## Body

<!-- The file is strict JSON with no head, and holds these five keys. -->

```json
{
  "kind": "SURFACE",
  "title": "{{SCREEN}}",
  "description": "the screen in its category, in one sentence",
  "page": "{{CATEGORY.KIND}}",
  "records": ["{{DATASET}}"]
}
```

| Key | Holds |
| --- | --- |
| `kind` | `SURFACE`, always |
| `title`, `description` | the screen's name and one sentence about it |
| `page` | the category and the catalogue page kind, written `<CATEGORY>.<KIND>` |
| `records` | the `dataset:{repo}/{code}/{file}` links the screen reads |
