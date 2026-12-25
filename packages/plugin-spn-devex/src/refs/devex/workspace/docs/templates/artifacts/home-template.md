<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/artifacts/home-template.md",
        "section": null,
        "seen": "04d778bf"
      }
    ]
  },
  "template": {
    "pages": [
      "DOCS_HOME",
      "GUIDE_HOME",
      "HELP_HOME",
      "CHANGELOG_HOME",
      "BLOG_HOME",
      "SURFACE_HOME",
      "INSIGHTS_HOME",
      "WORKSTREAMS_HOME"
    ],
    "head": "HOME",
    "rail": false,
    "drawn": {
      "DOCS": [
        "intro with search",
        "categories, up to six cards, then View all",
        "popular pages",
        "latest pages"
      ],
      "GUIDE": [
        "intro",
        "categories, up to six cards, then View all",
        "popular guides",
        "latest guides"
      ],
      "HELP": [
        "intro with the search bar",
        "categories",
        "picks"
      ],
      "CHANGELOG": [
        "intro",
        "newest releases, from the feed"
      ],
      "BLOG": [
        "intro",
        "latest posts, from the feed",
        "categories",
        "authors"
      ],
      "SURFACE": [
        "an area for each language, with where to start in it"
      ],
      "INSIGHTS": [
        "search",
        "a door to the organization; with one product it opens the product's page",
        "a door to products",
        "a door to functions",
        "a door to teams",
        "a door to repositories",
        "a door to measures"
      ],
      "WORKSTREAMS": [
        "every workstream by status"
      ]
    },
    "sections": [
      {
        "free": true,
        "min": 0,
        "note": "A home keeps no body: the site draws it, an INSIGHTS home too, from the workspace's data.",
        "divide": {
          "one": "one door or one short passage that sends the reader on, with a link",
          "split": "when a passage holds two doors",
          "merge": "when a passage is one sentence, it joins the one before",
          "order": "the order the reader should visit the pages"
        }
      }
    ]
  },
  "page": {
    "id": "template-home",
    "title": "Home page",
    "description": "The outline a home page is written to: its sections, in order, and the blocks each holds.",
    "status": "DONE"
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § The sources of a site — content, data and artifacts · § The docs site — drawn from the seats by one map · § The templates — the pages, and the two seat files behind them
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- A SITE'S HOME PAGE: the home `SITE_PAGE` record of data/sites/<code>/, one to a site. `spnutils data site page add`
     writes it as a head and no body, and a home keeps no body: the site draws its picks, its feed and its
     doors from the site's settings and its items. Its page type is HOME.
     Placeholders: {{SITE}} what the site is, in the reader's words · {{WHO}} who reads it. -->
# Home page

## Head

<!-- Keys of the head, `<!-- spn:page { "mtype": "HOME", … } -->`. A home page has no trail and no kind line: the site draws
     the title and the description as the page's opening, and nothing else. Never write either as a block. -->

| Field | Holds |
| --- | --- |
| `title` | the site's name, such as the product's name and "Help" |
| `description` | {{SITE}}, for {{WHO}}, in one sentence |

## Collect

<!-- Read these before writing. A home page sends the reader on; it says nothing the pages below do not. -->

| Read | Gives |
| --- | --- |
| the site's `SITE_SETTINGS` record | the site's type, its slots and its product's code |
| the site's `SITE_MENU` records | its menu, where it is set by hand |
| the home `SITE_PAGE` record | its picks |
| the site's `SITE_PART` records | its feed |
| the items dataset's category records | the doors, in the menu's order |
| the items dataset's records | the first page of each category, and the newest pages |

## Body

<!-- A home page has no body. The file is its head and nothing after it; what the reader sees below the
     opening comes from the site, by its type. Only an INSIGHTS home, the workspace's docs/05-reports/README.md,
     carries a body of its own, and it holds doors only: Search, Organization, Products, Functions, Teams,
     Repositories and Measures, in that order, one section for each, a sentence and a link. With one product the
     Organization door opens the product's page. A figure, a flag or a finding is never on a home; it is on the page
     a door opens. A home with nothing yet to open says the next step: "Run your first report" or "Write your first
     goals". See RULE.DEVEX.WORKSPACE.644 in the docs pages chapter. -->

| Site type | The home draws, from the site's settings and its items |
| --- | --- |
| DOCS | where the repository has a concept page, a Start here section with one sentence and one link to the concept page; then a door for each category in the menu's order where there is more than one; then the popular and the latest pages |
| GUIDE | a door for each category, in the menu's order |
| HELP | the search bar, the categories and the `picks` |
| CHANGELOG, BLOG | the newest pages, from the `feed` |
| WORKSTREAMS | every workstream by status |
| INSIGHTS | the doors above, from the workspace's data |
| SURFACE | an area for each language |
