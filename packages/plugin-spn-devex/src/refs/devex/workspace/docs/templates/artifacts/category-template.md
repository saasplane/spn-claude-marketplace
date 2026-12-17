<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § The sources of a site — content, data and artifacts · § The templates — the pages, and the two seat files behind them
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- spn:template {
  "kinds": [
    "DOCS_CATEGORY_INDEX",
    "GUIDE_CATEGORY_INDEX",
    "GUIDE_CATEGORY",
    "HELP_CATEGORY_INDEX",
    "HELP_CATEGORY",
    "BLOG_CATEGORY_INDEX",
    "BLOG_CATEGORY"
  ],
  "head": null,
  "rail": false,
  "data": {
    "file": "content/<code>/data/categories.data.json",
    "key": "categories",
    "entry": "one category"
  },
  "sections": []
} -->
<!-- A CATEGORY: one entry of `content/<code>/data/categories.data.json`, `{ "categories": [ … ] }`, on a DOCS, GUIDE,
     HELP or BLOG site. A page lives in the folder of its category, and the folder's name is the category's `slug`. The
     site draws the category's door, its chip, its breadcrumb and its own page from the entry. It is a data entry
     and not a page, so the header lists no section. Which picture a category carries is set once on the site, in
     `site.json`: the site's `categories` settings say whether `image` and `banner` are required, optional or never drawn.
     Placeholders: {{CODE}} capitals, digits and underscores, starting with a capital, up to 64 · {{LABEL}} the
     category's name as the reader says it · {{LINE}} what a reader finds in it, in one sentence. -->
# Category

## Fields

| Field | Holds |
| --- | --- |
| `code` | {{CODE}}, unique in the site and fixed after its first save |
| `slug` | lowercase words joined by hyphens, the folder's name |
| `status` | `PUBLISHED`; `DRAFT` is never listed and `ARCHIVED` keeps its address and leaves lists |
| `label` | {{LABEL}} |
| `description` | {{LINE}} |
| `parentCode` | the code of the category it sits under, or null at the top |
| `image` | the picture on its door and beside its title, where the site's settings require or allow one |
| `look` | the chip's icon and colour, where the site shows icons or marks, or null |
| `banner` | the wide picture behind its page's head, where the site's settings allow one |

`publishedAt` and `updatedAt` are written by gen and are left out.

## Entry

```json
{
  "code": "{{CODE}}",
  "slug": "category-name",
  "status": "PUBLISHED",
  "label": "{{LABEL}}",
  "description": "{{LINE}}",
  "parentCode": null,
  "image": {
    "mtype": "IMAGE", "name": "{{LABEL}}", "url": "assets/pictures/categories/category-name.svg",
    "id": null, "mimeType": "image/svg+xml", "size": 850, "width": 1200, "height": 675,
    "alt": "Picture for {{LABEL}}", "isAnimated": false
  }
}
```
