<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/artifacts/blog/author-template.md",
        "section": null,
        "seen": "202b80a7"
      }
    ]
  },
  "template": {
    "pages": [
      "BLOG_AUTHOR",
      "BLOG_AUTHOR_INDEX"
    ],
    "head": null,
    "rail": false,
    "data": {
      "file": "data/datasets/<blog items dataset>/records/blog-author.json",
      "key": "authors",
      "entry": "one author"
    },
    "sections": []
  },
  "page": {
    "id": "template-blog-author",
    "title": "Blog author",
    "description": "The outline a blog author is written to: its sections, in order, and the blocks each holds.",
    "status": "DONE"
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § The sources of a site — content, data and artifacts · § The templates — the pages, and the two seat files behind them
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- A BLOG AUTHOR: one entry of the author records of the blog items dataset, which a post names in its
     `authorCodes`. The site draws the byline, the author's card and the author's own page from it. It is a data
     entry and not a page, so the header lists no section.
     Placeholders: {{CODE}} capitals, digits and underscores, starting with a capital, up to 64 · {{NAME}} the
     person's name · {{ROLE}} what they do here. -->
# Blog author

## Fields

| Field | Holds |
| --- | --- |
| `code` | {{CODE}}, unique in the site and fixed after its first save |
| `slug` | lowercase words joined by hyphens |
| `status` | `PUBLISHED`; `DRAFT` is never listed and `ARCHIVED` keeps its address and leaves lists |
| `displayName` | {{NAME}} |
| `role` | {{ROLE}}, or null |
| `bio` | two sentences in the person's own voice, or null |
| `avatar` | an image file under `assets/pictures/authors/`, or null; with no avatar the card draws initials |
| `avatarColor` | a colour code such as `#2A6DF4` behind the initials, or null |
| `banner` | the wide picture over the author's card, or null for most authors |
| `websiteUrl` | the person's own site, or null |
| `contact` | `channels`, `apps` and `socials`, each a list, empty where there are none |

`publishedAt` and `updatedAt` are written by gen and are left out.

## Entry

```json
{
  "code": "{{CODE}}",
  "slug": "first-last",
  "status": "PUBLISHED",
  "displayName": "{{NAME}}",
  "role": "{{ROLE}}",
  "bio": "Two sentences about what they work on and what they write about.",
  "avatarColor": "#2A6DF4",
  "contact": { "channels": [], "apps": [], "socials": [] },
  "avatar": {
    "mtype": "IMAGE", "name": "{{NAME}}", "url": "assets/pictures/authors/first-last.svg",
    "id": null, "mimeType": "image/svg+xml", "size": 693, "width": 256, "height": 256,
    "alt": "Avatar of {{NAME}}", "isAnimated": false
  },
  "banner": null
}
```
