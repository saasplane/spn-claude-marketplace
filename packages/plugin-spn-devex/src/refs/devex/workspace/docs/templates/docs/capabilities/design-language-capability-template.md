<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/docs/capabilities/design-language-capability-template.md",
        "section": null,
        "seen": "bc434c90"
      }
    ]
  },
  "agentInstructions": "Before writing. Read the design language the app follows, the app's theme, and its real pages, in light and dark, on a phone and on a desktop. Measure the frames that hold pictures; never estimate one. Then list only where this app does something the language does not say.\n\nWho reads it. A web developer about to build or change a page, and a designer who checks it. They know the language or can open it. They want to know where to put a file, which frame a picture has here, and what this app does differently. They go to one part and leave. Write you.\n\nThe opening. Which language the app follows, where its own theme lives, and where its pictures and their data live. One paragraph.\n\nWhere. One row for each place: what it is, the path, and what may be put there. Every path must exist. Keep the rows of the template that apply to this app and take out the others.\n\nThe language it follows. Its name, and which references its choices were read from. An app follows the language and never copies it.\n\nParts this app fills. Only the values where this app differs from the language, for pages, sections, pictures, movement and room. A part with no difference says so in one line. Too thin: images are larger here. Right: beside the words a picture is 560 wide by 420 high in this app, because the studio's screens are read at arm's length; on a phone it stands under the words at the full width. The table of sizes holds real measures.\n\nWhat this app extends. One ### for each thing added or changed: why, what differs, and where to read it in the code. The brand is never changed here.\n\nChecks. The two commands that read this app's pages, and what they refuse.\n\nThe page's head. The page opens with a head of its own above the first heading. The title is the app's name, then Design Language. The description is one plain sentence of at most 160 characters that says what is true for the reader, with no figure and no slogan. The summary is one paragraph: what the page is, why somebody would read it, and how it runs. Do not repeat any of them under the first heading.\n\nBefore saving. Open one page of the app and hold it against this chapter: could somebody have built it from what you wrote? Leave no placeholder.",
  "page": {
    "id": "template-design-language-capability",
    "title": "How an app follows its design language",
    "description": "Use it for the chapter that says which design language an app follows, where that lives in its code, and where it differs.",
    "keywords": [
      "design language",
      "app",
      "theme",
      "media",
      "capability"
    ]
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/02-support/03-surface/03-standards-patterns/01-common/05-design-languages.md § The parts · § Where media go · § Media size by placement · § Text alignment and items · 02-support/02-apps/03-module/02-web/README.md § assets beside entry
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->

# {App} Design Language

`For: Agent · Web developer` · `Status: ✅ DONE` · `Realizes: Design Language`

{One paragraph: which language this app follows, by the construct's Model table, where its own theme lives, and where its data and drawings live.}

## Where

| Part of the construct | Lives in | What it is |
| --- | --- | --- |
| The theme | `src/spn.surface.app.json`; `spn.surface.json`, at the package root, names the language | the app's own colours and theme settings, one theme for each category it serves, set by the app and never written from the language |
| A page and its words | `src/modules/{module}/entry/ui/pages/<group>/<Name>Page.tsx` and `<Name>Page.data.ts` | the page, with its words beside it |
| Each section's frame | `src/modules/{module}/entry/ui/containers/` | the module's containers, on the design system's section container |
| The drawings | `src/modules/{module}/assets/drawings/<page>/<name>.svg` and `.css` | imported and drawn inline, tokens only |
| The captures | `public/assets/images/captures/<page>/<name>.png` and `<name>.dark.png` | content images beside `icons/`, resolved through the media seam by path, written by the capture script from the running demo, never by hand; used only where a section is about the live product, and drawn elsewhere |
| The one drawing component | `src/modules/{module}/entry/ui/components/SiteDrawing.tsx` | a page imports its own drawings' svg and css from `assets/drawings/<page>/` and renders `<SiteDrawing svg css stillAt />`; there is no central registry, so each lazily loaded route carries only its own drawings |
| Fixed addresses | `public/assets/images/` | `icons/` (the favicon), `media/` (the placeholder and error images) and `captures/` |

`assets/` stands beside `entry/` and is not a layer: imported files (the drawings and the data) live in the package's source tree, content images are resolved from `public/`, and `entry/ui/` holds only its taxonomy. Under `assets/` a folder holds folders or files, never both: grouped by kind first, then by page.

## The language it follows

| Pin | Value |
| --- | --- |
| Language | {the language's name, from the construct's Model table} |
| Template | {version of the template} |
| Reads references | {the reference reads this app's choices were taken from, or none} |

The app's `spn.surface.json` names its language, and its `src/spn.surface.app.json` the categories it serves, so the construct holds no row for it. An app follows the language and never forks it.

## Parts this app fills

| Kind | Subsections, by part id |
| --- | --- |
| Visitor or Learner (a site) | `media-style.media-size-by-placement`, `density.alignment-and-items`, `section-style.grounds`, `media-style.drawing-kinds`, `interaction-style.angles-and-arrival`, `interaction-style.motion`, `page-templates.templates-by-category` |
| Team or Everyday users (an app) | `density.room-and-layouts`, `section-style.units-and-props`, `interaction-style.states`, `density.page-text` |

### Page templates

{The values where this app differs from the construct's page templates: its categories, section patterns, and page and sections. Each departure is named by its part id under What this app extends.}

### Section style

{The values where this app differs: grounds, surfaces and tones, units and props, emphasis, dark mode.}

### Media style

The construct's Media size by placement table, with this app's measured frames. Each size is read from the design system's container that holds it, and a drawing is made for its frame, never scaled from another placement.

| Placement | Frame on desktop | On a phone |
| --- | --- | --- |
| A hero | {the media column beside the words: width by height, in the stage's width} | under the words, cropped to its own content |
| Beside the words | {the feature's split: ratio, gap, width} | under or over the words, the full width |
| Under the words | {the content width, lined up with the grid above} | the full width, redrawn tall where labels would shrink |
| A band of media only | {the content width} | the full width |
| A container's ground | {the container, edge to edge, drawn quiet} | the same, still quiet |
| An item's picture | {the item's media box: with a title and a line, with a title alone} | the same box |

### Interaction style

{The values where this app differs: motion with its reduced-motion frame, angles and arrival, states.}

### Density

The construct's rules for this app, at `density.alignment-and-items`: start-aligned is the default; words centre only on a hero or closing call with no medium beside it, a stats band, or one centrepiece medium under a short title and one line; a paragraph or an item grid is never centred.

Where a medium already labels each point, the items go; {the places this app always keeps its items: the value list near the top, the claims, the closing call}.

## What this app extends

Each extension names the part id it adds to or changes, and holds only the values where this app differs. The brand is never changed here.

### {`section-style.grounds`}

**Why** — {one sentence.}
**What** — {what differs.}
**How** — {the place in the code to read.}

## Checks

`spn-surface check page <page>` and `spn-surface check module <module>` refuse a hex colour or a hand-written font stack in a drawing; media in the wrong place, such as a scene in a feature or a sheet on a section; and a construct figure that is out of date.
