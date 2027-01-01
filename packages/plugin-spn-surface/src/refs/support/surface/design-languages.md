<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/04-capabilities/02-support/03-surface/04-language/01-design-language/01-common/01-design-language.md",
        "seen": "c89679da"
      }
    ]
  }
}
-->

# Design Languages — One Look for a Whole Site or App

Source of truth: the foundation's design languages chapter (`docs/04-capabilities/02-support/03-surface/04-language/01-design-language/01-common/01-design-language.md`), a chapter of the Design Language construct, of Surface's Language group. The kinds a language picks from are the Surface Catalogue's, and every product language extends `base`, Surface's own, which this plugin carries in `refs/specs/surface/languages/base/` beside the catalogue's folder.

Read this before you build or review a page of a site, and before you make a design language for an app. The container kinds of a site decide where a section's emphasis goes; the design language decides how it looks, and keeps it the same on every page. With nothing to tie the sections together, each page picks its own backgrounds, frames and pictures, and the pages look like they came from different hands.

## Terms

| Term | What it means |
| --- | --- |
| Design language | a set of choices for a whole site or app, picked from the Surface Catalogue and made from the design system's units and tokens; it stands beside the theme and never inside it, and holds no colour or theme value |
| Guide | the design language in words, a page in the app's own docs, with its references by address and date |
| Data | the same choices as one spec file, `docs/specs/surface/languages/<name>/spdl.json`, and nothing else; its records are a dataset of the repository's `data/<code>/`, which a Surface site reads through `dataset:` links, and its samples are pages of the repository's Surface site |
| Highlight | the one section of a page whose whole feature stands in one raised frame, in a stage or open form |

## A design language — 🔮

A site or an app follows one design language, and every page reads it before it makes a choice of its own (`RULE.SUPPORT.SURFACE.440` · GUIDE). The theme is the app's own and says which colours and settings the app wears; the design language says how the pages are built and how they look and move, so any theme recolours it.

- **One language states a decision for each surface category, because the surfaces of one repository serve different people.** A hiring product's site is a MARKETING category, its careers pages of open jobs a MARKETPLACE, its job portal a PORTAL and its company app a DASHBOARD, each for its own person, and the language names none of the apps.
- **Support ships design languages as choices, and never as finished pages.** `architecture-app.md` states why.
- **One that sets a choice changes the look, and one that sets none leaves the site as the container kinds state it.** An app that adopts none keeps its look.

## The parts — 🔮

A design language is described for each surface category it states, in the same seven parts, in the groups Structure and Style, beside one Shared group. The surface categories are `MARKETING`, `MARKETPLACE` and `RESOURCES` for a site, and `DASHBOARD` and `PORTAL` for an app. Shared holds four parts, Structure holds four and Style holds three, as the Surface Catalogue states, and every choice in the language names a unit or a token of the design system.

| Part | The choices it holds |
| --- | --- |
| **Shared** | Brand, how the brand is used: its marks and where they stand, never a colour; Drawing, the scale, the line weights and how blocks meet; Motion, speed and easing; Voice, how the product speaks |
| **Layouts** | The layouts the category takes from the catalogue, and the room a page gets: how much a section says, how long its lines run, and how much room a section takes above and below. Tablet and phone |
| **Pages** | The page kinds it picks, customises or adds, and for each kind of a site its sections in order, or for each kind of an app its arrangement of units |
| **Containers** | The container kinds it picks, customises or adds, and how a section is built: its ground, its two layers and its scene. The form of each kind: the hero beside a product screen or over a backdrop, the proof beside its points or under them |
| **Widgets** | The units inside a container, its cards, items and buttons, and their states and alignment |
| **Media** | How a product screen is framed, how a diagram is drawn with its node, line and accent, how photos and illustrations meet the ground, what stands behind a picture, and where media go and at what size |
| **Motion** | What a door or a card does under the pointer, how sections arrive on scroll, and the moving parts, such as a logo ticker |
| **Words** | How long each piece of text runs, and how big it is |

The groups and parts are the language's outline and the outline of its samples. A part or a category the language does not use says so in one line, and is never left out.

- **A language is described for each surface category it states, in the same seven parts, in the groups Structure and Style, beside one Shared group** (`RULE.SUPPORT.SURFACE.642` · MUST · skill:spn-surface/language). Structure is Layouts, Pages, Containers and Widgets, and Style is Media, Motion and Words. A category holds no Theme part, because a colour, a mode, a size or a radius is the app's theme and never the language's; `spn-surface language check` refuses a `THEME` key, and says to move its values to the app's `src/spn.surface.app.json`. An agent finds a choice at the same heading in every language, a partner's included. A category is described under `categories`, in one decision for each part, in the spec format of the blank template a partner starts from.
- **A part is typed as `{ source, why, values, kinds }`, and a category's part holds its kinds as `isPickAll`, `pick`, `customize`, `add` and `notUsed`** (`RULE.SUPPORT.SURFACE.664` · MUST · skill:spn-surface/language). `source` is OWN, INHERITED or NONE, `why` the reason, and `values` the part's own choices. `kinds` is null for a Shared part and for one that is INHERITED or NONE. Each field holds one shape: `pick` is a list of `KIND` and `KIND.CASE` codes, `customize` holds `{ code, change, config }`, `add` holds `{ to, case }` and `notUsed` a list of codes.
- **What a language leaves open is three typed gaps, and a reference is read into notes for each part** (`RULE.SUPPORT.SURFACE.665` · MUST · skill:spn-surface/language). `designSystemGaps`, `notInTheLanguage` and `whatTheAgentMustAsk` are each `{ source, why, cases, from }`, and a case is `{ what, why }`. A reference is `{ name, url, readOn, pages, notes }`, and a note is `{ part, does, taken, status }`, its status MAPPED, GAP or NOT_TAKEN; a GAP note is a line of `designSystemGaps` too.
- **A language holds its flows as data, in two places, and a site draws a flow from the language and never from steps written by hand** (`RULE.SUPPORT.SURFACE.714` · MUST · skill:spn-surface/language). A flow is `{ code, title, description, steps }`, and a step is `{ page, line }`: the page kind the person is on and the one line the step says. A category's own tasks are its `flows`, in `categories.<CATEGORY>.flows`, and a step names a page kind of that category; a journey across categories is in the language's top-level `flows`, and a step names `<CATEGORY>.<PAGE_KIND>`. A child inherits its parent's flows, and a flow of the same code in the child replaces the parent's. The site draws each step's screen from its page kind and the language's records.
- **A language works on each part's kinds with three verbs: pick, customize and add.** Customizing never changes a kind's meaning, an added kind or case is built from units and never reuses a code or changes the kind's reason, and the floor is never customised: the standard pages, and the task and flow patterns. A language gives a page kind another case with a customised `order`, and adds a case to a catalogue kind with `{ "to": …, "case": … }`. A `pick` is a list of `KIND` and `KIND.CASE` codes, or `isPickAll`, and `customize` and `notUsed` may name a `KIND.CASE`. A kind named with no case takes the cases the language it extends picked. The spec mirrors the catalogue key for key, so a script can check a spec against the catalogue.
- **A child language states only what it sets differently.** It names its parent, `extends: "base"`, and keys what it sets by surface category. Every part it does not state is INHERITED, and a parent never lists its children.
- **Each part carries a fixed id and its source.** The id, such as `categories.MARKETING.MEDIA`, stays when a heading's words change, so a tool or an agent finds the part by its id. The source, OWN, INHERITED or NONE, says whether the language set the choice, took it from its parent or the design system, or uses none, so a blank is never read as a decision.
- **One language covers every surface category of the platform, and it depends on no app and names none.** A web app names its language in its `spn.surface.json` and keeps its own theme in `src/spn.surface.app.json`, and its platform, Web or Native, is a separate axis, so a native app keeps the same two files where its own code reads data.
- **An app uses the language and never forks it.** Its capability chapter says how that app fills a part, by the part's id, and holds only the values where it differs, part by part. Its colours are its theme's, never the language's.
- **The language's values are one spec file, keyed by the parts' ids, and its page draws them.** The page's generated section is written from that file and never by hand, so the words and the values cannot drift apart.
- **A language's samples are pages of the repository's Surface site, and generated site samples are another thing.** A language's samples show each of its choices as pages of the repository's Surface site, drawn from its `spdl.json` and the site's datasets, and the language holds none. The language's page has one door, "View samples", which opens the site's home in a new window. Generated site samples are whole pages the agent makes from a language for a brief, and they stand in the showcase's Sites or in the product's own app; they prove the language can generate a site, and are never a language's own samples. A sample page's title never ends in "Design Language", which the reader of a language's theme refuses.
- **A language's samples read as a real product, drawn from its data** (`RULE.SUPPORT.SURFACE.648` · MUST · skill:spn-surface/language). A record carries the media its definition has, each an IMAGE field holding an asset id listed in the dataset's `assets.json`: a logo and a wide logo on an Org, a banner on an Org and on an Item, an avatar on a Person and on a Review, a picture on a Category. A mark, an icon on a tinted square, is never a logo, and a proof strip draws logo images or wide logos alone. A page carries the counts that read as real: 5 to 8 logos, 3 to 6 testimonials, 3 plans with an 8 to 12 row comparison, 5 to 9 FAQ, 3 or 4 stats, 4 KPI cards, 5 or 6 table rows, 6 to 9 posts, a team of 6 to 8. The marketing words are data, by section, each item with its icon, picture and link. Pages, containers and widgets draw from that data, never from placeholder words, and a section is composed from design-system components where no one unit fits, so no section has to be a `DSFeature`. A thin page shows none of these gaps: text-only logos, initials for people, a card with no cover, a hero with no visual, no stats band, identical icons, a pricing page of cards only, a short FAQ, a missing signature section, a table under 5 rows, a flat settings form.
- **No part holds a pointer in place of its rule, and a part with nothing of the app's own names the design system's default it follows** (`RULE.SUPPORT.SURFACE.590` · MUST · skill:spn-surface/language). A part the language sets holds the choice; one it leaves to the design system has the status `DEFAULT` and names the default; one it does not use has `NONE`. `spn-surface language check` refuses a part whose words are a pointer alone, such as *Decided in the hiring arc.*
- **A sample page draws each drawing in a frame that scales it whole and carries the app's own tokens** (`RULE.SUPPORT.SURFACE.591` · MUST · skill:spn-surface/language). A drawing placed at a width of its own making with no token map draws black fills and overlapping units.
- **A review of a site, and an arc's final re-check of one, walks every page of the live site at a phone, a tablet and a desktop width, in light and dark, by computed values** (`RULE.SUPPORT.SURFACE.592` · MUST · skill:spn-surface/review), with `skills/review/scripts/site-walk.mjs`. The widths are the design system's screen classes (`RULE.SUPPORT.SURFACE.588` · MUST · skill:spn-surface/design): phone under 768 px, tablet from 768 to 1023 px, desktop from 1024 px.
- **A reference site is read into the same parts, in the workstream's own notes.** A language may be built from two or three. One reference read for each site, written from the reference template, records part by part what the site does, the values measured from it, our choice, and whether that choice is MAPPED, a GAP in the design system or NOT_TAKEN. No reference is written into `spdl.json`, a site or a page: which reference shaped which section is kept only in the workstream's notes, because a partner may not want its references written down.

- **A backdrop may move, and stands still for a visitor who asked for reduced motion** (`RULE.SUPPORT.SURFACE.444` · MUST · skill:spn-surface/language). The visitor's setting outranks the interaction style, and the backdrop stands still too where the app's own motion setting is off.
- **A site page stands roomier than an app.** An ordinary section stands at `MD` and the hero at `LG` or `XL`; a design language may set it calmer or tighter, and one that sets none keeps `MD`. `architecture-layouts.md` states the prop that carries it.

## The drawing scale — 🔮

A design language fills one drawing scale of tokens. SaaS Plane's values are the defaults a language starts from and may change; the book's chapter holds them. Each part of the scale applies to some kinds of medium and not others.

| Part of the scale | Applies to |
| --- | --- |
| Text levels: label, name, detail | any words placed on media: a drawing's labels, callouts on a screenshot, a chart's axis labels, a caption inside a picture |
| Steps by placement: S, M, L | every kind of medium |
| Shape and shadow | every framed medium: a tile, a photo's frame, a product screen |
| Lines: weights, styles, colours | drawn media, and lines drawn over other media |
| Spacing, tile forms, alignment, how blocks meet | drawn media only |

- **A design language fills one drawing scale, and every medium in it takes the parts of that scale that apply to its kind** (`RULE.SUPPORT.SURFACE.536` · MUST · skill:spn-surface/language)
- **A language that uses no drawn media says so in its construct, and skips the parts that apply to drawn media only** (`RULE.SUPPORT.SURFACE.537` · MUST · skill:spn-surface/language)
- **A medium takes one step of the scale by where it sits: S in a card, M in a section and in every docs figure, L in a hero** (`RULE.SUPPORT.SURFACE.538` · MUST · skill:spn-surface/language)
- **Words placed on media have three levels, label, name and detail, and never a fourth, and no word renders below 9px** (`RULE.SUPPORT.SURFACE.539` · MUST · skill:spn-surface/language)
- **Text never shrinks to fit: a medium that only fits with smaller words changes its form or is cut to its subject, and each medium is made at 1:1 for its frame** (`RULE.SUPPORT.SURFACE.540` · MUST · skill:spn-surface/language)
- **Every framed medium takes the scale's radius and the scale's one small shadow, a tile and a photo's frame and a product screen alike, and dark mode has no shadow** (`RULE.SUPPORT.SURFACE.541` · MUST · skill:spn-surface/language)
- **A line in a drawn medium, or drawn over another medium, has one of three weights, detail, line and focus, and one of three styles: solid; dashed for a reply, an inactive unit or a slot you fill; dotted for a guide or a boundary** (`RULE.SUPPORT.SURFACE.542` · MUST · skill:spn-surface/language)
- **A line's colour is a role token, and a line never takes opacity** (`RULE.SUPPORT.SURFACE.543` · MUST · skill:spn-surface/language)
- **A dashed line takes the muted text colour, the token `--draw-dash-color`** (`RULE.SUPPORT.SURFACE.550` · MUST · skill:spn-surface/language)
- **A dotted line takes the accent, mixed into the ground at 24% in SaaS Plane's defaults, the token `--draw-dot-color`** (`RULE.SUPPORT.SURFACE.551` · MUST · skill:spn-surface/language)
- **A dotted line comes in two strengths: a guide, at weight 0.75 in the accent at 24%, and a boundary that holds parts, at weight 1 with round ends in the accent at 45% in light and 55% in dark, the token `--draw-dot-strong-color`; a line's style sets its pattern, its weight its thickness (a dotted line's dot size) and its role its colour, and a dotted line that must be seen is never below weight 1** (`RULE.SUPPORT.SURFACE.570` · MUST · skill:spn-surface/language)
- **The lines of an illustration, a scene's ground, a desk or a person, are not wires, and they take the ink at full, at the weight the scene is drawn in** (`RULE.SUPPORT.SURFACE.552` · MUST · skill:spn-surface/language)
- **A drawn medium takes its spacing from the scale, inside a tile, between tiles, inside a plate, between plates, from a wire to its label, between parallel wires, at a bend and at the frame margin, and a tile takes the inline or the stacked form** (`RULE.SUPPORT.SURFACE.544` · MUST · skill:spn-surface/language)
- **Every edge and baseline of a drawn medium sits on a 4 grid: tiles in a row share their top and height, tiles in a column share their left edge, a wire runs straight between aligned centres, and no wire crosses a wire** (`RULE.SUPPORT.SURFACE.545` · MUST · skill:spn-surface/language)
- **The floors of a stack stand 12 apart, closer than two separate plates, and they never touch** (`RULE.SUPPORT.SURFACE.553` · MUST · skill:spn-surface/language)
- **A row's tiles share their plate's width: one tile spans it, two take half each and three take a third** (`RULE.SUPPORT.SURFACE.554` · MUST · skill:spn-surface/language)
- **A caption under a plate is a detail line, set 8 below the plate's edge, and never a fourth text level** (`RULE.SUPPORT.SURFACE.555` · MUST · skill:spn-surface/language)
- **In a drawn medium a wire ends at the middle of the facing edge of the unit it joins, a wire's label stands clear of its wire, and a plate's name lies inside its plate** (`RULE.SUPPORT.SURFACE.546` · MUST · skill:spn-surface/language)
- **In a drawn medium words keep their inset inside every box and no edge or line crosses them, a glyph and its words share one middle, one short line stands under a name, and code is real code** (`RULE.SUPPORT.SURFACE.547` · MUST · skill:spn-surface/language)
- **Each media kind's record states its frame for each placement, and how the scale's shared parts apply to it** (`RULE.SUPPORT.SURFACE.548` · MUST · skill:spn-surface/language)

Before a medium is made, pick the step from its placement and read the language's tokens for it. SaaS Plane's defaults: label 9, 9.5 and 10.5, name 11, 12 and 14, detail 9.5, 10 and 11.5, for S, M and L; line weights 0.75, 1 and 1.25; spaces on a 4 grid.

## How a page is built from it — 🔮

The page of a site is the hero and then a run of sections, in the order of the reader's questions, from the sections its page kind lists (`site-patterns.md`). **A page kind states its sections, and a data section names the known dataset it reads and draws what that dataset's typed reader returns** (`RULE.SUPPORT.SURFACE.711` · MUST · skill:spn-surface/language): a written section is words and blocks a writer chose, and a kind whose sections are all data has no Markdown and no template, as an Insights site's report and dashboard pages show.

- **Each section takes one emphasis and never two** (`RULE.SUPPORT.SURFACE.438` · GUIDE): the page's ground, its own fill where the kind of reading changes, the emphasis band of the hero or the closing call, or the one highlight. `site-patterns.md` gives the tests, as the container kinds' what-holds-across states.
- **A section holds one feature, or several of one claim.** The page sets them side by side or one under another with layout classes, spaced by the section's own gap; the section itself does not change.
- **The highlight has two forms.** A stage is a frame made for a site, with a large radius, generous room and a lit edge or a soft tint. Open has no frame: the section stands larger with a backdrop behind it. Neither is ever an app's panel look, so a marketing page never reads as the inside of the product.
- **A section that opens onto a group leads with the group's own link, Explore and its name, and a deeper page or the demo comes second** (`RULE.SUPPORT.SURFACE.556` · MUST · skill:spn-surface/language)
- **Each section gets its case line** (`RULE.SUPPORT.SURFACE.439` · GUIDE), as `site-patterns.md` states.

## What the design system lacks — 🔮

- **A technique no choice covers is a gap for the design system, and is never styled by hand on a page** (`RULE.SUPPORT.SURFACE.442` · GUIDE). A class written on a unit to get a look is the same gap: the unit lacks a prop, and a partner's agent, which has the design system and this book and never the page's code, cannot rebuild a look a class made. Record the gap; the prop arrives with a default, so a site that sets none keeps its look.

## How one is made — 🔮

1. **Ask who the site or app is for**, and which two or three sites the developer or partner likes and one they dislike. With none, start from the audience and `base`.
2. **Read those sites live** and name what each does with its ground, its sections, its frames, its motion and its pictures.
3. **Map each technique to a choice** of the parts; one no choice covers is a gap.
4. **Propose two or three design languages**, each extending `base`, each a different answer to the references, each drawn on a real stretch of the app in its own brand, at a desktop and a phone, light and dark, side by side.
5. **Record the pick** in the repository's design language, under the surface category it is for, with the references by address and date, The app's colours are its own theme's, set apart from the language.

A reference is read in a headless browser with its own profile, never by a fetch alone, because a page's look is made on the screen and not in its source.

- **Outside sites are read and never copied** (`RULE.SUPPORT.SURFACE.441` · MUST · skill:spn-surface/language). No words, pictures, code or branding reach the app; only techniques do, each mapped to a choice of our own. A paid reference service is consulted live when someone asks, and holds no part of the library.

## Made in rounds, with media kinds — 🔮

A design language is kept as the platform's construct, and each app's capability chapter says how that app fills it. The construct records only the decisions; the rounds that led to them are kept beside it, so the next partner's language is made the same way.

- **An agent reads the platform's design language construct and the app's capability chapter before it draws a page or a picture** (`RULE.SUPPORT.SURFACE.525` · MUST · skill:spn-surface/language). It reads the language's page, which draws the whole spec, and the app's chapter, because the page holds the brand and each surface category's decisions and the chapter holds how the app fills them.
- **Intake records what the partner shares**: each reference by address and date, each brand file, and each media kind.
- **Each round shows options on real pages**, the running app or its worktree in the partner's brand values, and records its pick.
- **A language records each media kind it uses**: line drawings (`ART_DRAWING`), illustration, product views (`VIEW_PRODUCT`, drawn or captured), photography, icons and marks (`ICON_MARK`), data and numbers (`DATA_CHART`), motion and video (`MOTION_VIDEO`), 3D. For each, where it comes from (made, supplied, licensed, captured), its treatment, the tokens it reads, where it goes, its tablet and phone forms, its files, and its rights and alt text.
- **An app keeps its own theme, and an account's own branding comes last, at run time.** The order: the design system's defaults, the theme of the page's surface category, the account's branding.

## The media kinds, by the scale — 🔮

Each kind's record states its frame for each placement and the parts of the scale it takes (`RULE.SUPPORT.SURFACE.548` · MUST · skill:spn-surface/language). Photography: an aspect ratio per placement, its crop and grade, a frame at the scale's radius and shadow, and no words baked into the image. A product screenshot: captured at 2x, framed at the scale's radius, callouts on the scale's text and lines. A drawing: the whole scale. The book states each kind, when a page chooses it, and the rules that bind it:

| Kind | What it is and when a page chooses it | Rules |
| --- | --- | --- |
| `ART_DRAWING` | a drawn medium made on the whole scale; the feature's media beside or under the words, with a numbered list of steps or layers beside it, never beside a grid of peers | 527, 536, 542, 544, 547, 548, 557, 558, 565, 567, 569, 589 |
| Illustration | a picture drawn flat on its section, whose lines are the drawing and take the ink at full; a landing hero's scene, one to a page, never behind a section whose feature has media | 552, 559, 560, 561, 562, 563, 564 |
| `VIEW_PRODUCT` | the product itself, drawn or captured; a demo or a section about the live product, under the words; a screenshot in a drawn window crops to the top of its page | 293, 548, 566 |
| Photography | a captured picture framed flush and rounded; the one picture a feature's words introduce, or of the person in a quote | 293, 541, 548 |
| `ICON_MARK` | a mark for a thing of its own, or a bare icon for a line a person reads; icons go on all of a group's items or on none | 287, 344 |
| `DATA_CHART` | the figures a page draws; axis labels take the scale's text levels and the grid its lines; a wide table or chart under the words, or a stats section | 536, 542 |
| `MOTION_VIDEO` | a medium that moves or plays, framed at 16:9, or as the art behind a section's words; a moving backdrop stands still for reduced motion | 444 |
| Three-dimensional | no property of its own; placed where its size fits, in the design system's tokens only | 526 |
| Icons (an app's) | an app's small and functional pictures: the Lucide set, an empty state's icon in a plate, an avatar's initials or photo | none |

(Rule numbers are `RULE.SUPPORT.SURFACE.<n>`.)

## Where media go — 🔮

| Media | Placed on |
| --- | --- |
| A hero scene, through the section's background, its `mediaNode`, edge to edge | the section |
| A close-up or a sheet, through the feature's media | the feature |
| A small picture, through the item's media | the item |

- **A medium is placed on the section, the feature or the item that its size fits, and its colours are the design system's tokens** (`RULE.SUPPORT.SURFACE.526` · MUST · skill:spn-surface/language).
- **A hero form is the one its media calls for**: a scene is `BACKDROP`, one picture `END`, and a wide picture or two panes `BOTTOM`.
- **A drawing takes its colours from the design system's tokens and mixes of them, never a raw colour**, so any brand's theme recolours it. An icon comes from the app's own lucide set only.
- **A web module keeps an `assets/` folder beside `entry/`.** It holds folders only, grouped by kind, such as `drawings/<page>/`. Captures of the live product sit in `public/assets/images/captures/<page>/`, and only where a section is about the live product.

### A section's two layers — 🔮

A section has two layers, and they are separate. The section's background is nothing, a pattern such as dots (its `pattern`), or a scene edge to edge (its `mediaNode`). The feature's own media stands beside, under or over its words. A section may use both. Three questions say which layer a medium takes: if words or items point at it, so it must be read, it is the feature's; if it is a place or a surface the words stand on, it is the section's; if it belongs to one item, it is the item's.

| Kind of section | The section's background | The feature's media |
| --- | --- | --- |
| A landing hero | a scene, edge to edge, or none | none while a scene stands behind it, else a drawing beside the words |
| A sub-page hero | none or dots | the page's drawing beside the words |
| A section making a claim | none or dots | a drawing beside or under the words |
| Items with a picture | none | a drawing beside the items, and each item's own small picture |
| A grid or stats | none or dots | none |
| A quote | none | none, or one picture of the person |
| A demo | none or dots | the product view under the words |
| A closing call | none or dots | none |

- **A section's background and its feature's media are two layers, and a section may use both together** (`RULE.SUPPORT.SURFACE.557` · MUST · skill:spn-surface/language)
- **A medium takes the layer that the three questions give it** (`RULE.SUPPORT.SURFACE.558` · MUST · skill:spn-surface/language)
- **A page has at most one scene** (`RULE.SUPPORT.SURFACE.559` · MUST · skill:spn-surface/language)
- **A scene never stands behind a section whose feature also has media** (`RULE.SUPPORT.SURFACE.560` · MUST · skill:spn-surface/language)
- **On a phone a section's scene moves under the words** (`RULE.SUPPORT.SURFACE.561` · MUST · skill:spn-surface/language)

A scene is drawn at 1:1 and never stretched, and its land runs past the content box on both sides, to 2560 in SaaS Plane's defaults, fading at its ends.

- **A section's scene is drawn at 1:1 and never stretched, and its land runs past the content box to the widest window the layout serves, fading at its far ends** (`RULE.SUPPORT.SURFACE.562` · MUST · skill:spn-surface/language)
- **A scene's subjects stand inside the content box** (`RULE.SUPPORT.SURFACE.563` · MUST · skill:spn-surface/language)
- **The section keeps the scene's height under its words, so the words and the actions stand in the sky** (`RULE.SUPPORT.SURFACE.564` · MUST · skill:spn-surface/language)

## Media size by placement — 🔮

A medium's size follows where it is placed. **Each size is read from the design system's container that holds it, and a drawing is made for its frame, never scaled from another placement** (`RULE.SUPPORT.SURFACE.527` · MUST · skill:spn-surface/language).

| Placement | Its size |
| --- | --- |
| Beside the words | the media column |
| Under the words | the section's content width, lined up with what is above it; never a side-sized drawing centred in an empty band |
| A hero | the hero's media column |

- **A drawing beside the words stays legible at the narrowest column it stands in, the column at 1024 px** (`RULE.SUPPORT.SURFACE.589` · MUST · skill:spn-surface/language). A drawing whose smallest text renders under 11 px there, or whose scale falls below half, is redrawn for that column.
- **A drawing is never cut: it fits its frame whole, on its ground, and only empty sky is trimmed** (`RULE.SUPPORT.SURFACE.565` · MUST · skill:spn-surface/language)
- **A screenshot inside a drawn window crops to the top of its page** (`RULE.SUPPORT.SURFACE.566` · MUST · skill:spn-surface/language)

## Text alignment and items — 🔮

Text is start-aligned by default, set per container kind. It is centred only for short framing with no medium beside it, or with one centrepiece medium under it; a paragraph and an item grid are never centred.

- **A claim has one carrier, either its items or the medium's labels** (`RULE.SUPPORT.SURFACE.528` · MUST · skill:spn-surface/language). Where a medium already labels each point the items go; items stay where a reader scans to decide: the value list near the top, the claims and the closing call.

### Items with a medium — 🔮

Where a section's items stand beside a medium, the kind of items decides the form. The words stand across the section, the items at the start beside the medium, and the medium is centred on the items.

- **A list of steps or layers stands beside its drawing, numbered and in the drawing's order** (`RULE.SUPPORT.SURFACE.567` · MUST · skill:spn-surface/language). Where the drawing already labels each step, the items go (`RULE.SUPPORT.SURFACE.528` · MUST · skill:spn-surface/language).
- **A list of doors stands beside the group's picture** (`RULE.SUPPORT.SURFACE.568` · MUST · skill:spn-surface/language)
- **A grid of peers takes no drawing beside it** (`RULE.SUPPORT.SURFACE.569` · MUST · skill:spn-surface/language)

## One source for the platform's look — 🔮

Before any page work on an app, the design skill reads the language the node's `spn.surface.json` names and follows it. The language is the one source of how the platform's pages are built, look and move. The app's theme is the app's own: its brand colour and any theme setting it chooses, by surface category. The two are kept apart, so nothing is written from one to the other and nothing checks one against the other.

| What | Where | Who reads it |
| --- | --- | --- |
| **The design language**, how pages are built, look and move, by surface category | `docs/specs/surface/languages/<name>/spdl.json` in the repository that owns it, drawn as a construct page | a person, to know why an app's pages look as they do, and the agent, before it draws |
| **The app's theme**, its colours and any theme setting, by surface category | `src/spn.surface.app.json`, set by the app | the app's code, each page through the category of its route group, `spnutils` and the agent |
| **The app's own stylesheet**, where the app gives one | the app's code | a page that shows the render's HTML, beside the design system's stylesheet |

So one language can serve many apps that each wear their own colours.

- **The repository's design language is the one source of how its pages are built, look and move, and it holds no colour or theme value and names no app** (`RULE.SUPPORT.SURFACE.571` · MUST · skill:spn-surface/language). The apps and the agent read it for a page, so no app keeps a second answer to a question the language has settled; an app names its language in its `spn.surface.json`.
- **Each web app keeps its theme as data in `src/spn.surface.app.json`, set by the app and never written from its language** (`RULE.SUPPORT.SURFACE.572` · MUST · skill:spn-surface/language). The file is `{ "themes": { "main", "categories" } }`: one whole theme for each surface category the app serves, laid over the design system's default, and `main`, the category of a page whose route group names none. An app with no theme of its own holds empty categories and wears the design system's default theme. The agent writes the file when the developer sets the app's theme, `apps validate` holds it to its contract state, and it is never edited by hand.
- **An app with its theme in code keeps it until it moves to `src/spn.surface.app.json`** (`RULE.SUPPORT.SURFACE.574` · GUIDE). Guide 43 moves an app from `SITE_THEME`, `APP_THEME` or `APP_THEMES` in `src/theme.ts`; the apps move one at a time, and no app is changed only to match.
- **A theme is layered in one order: the design system's defaults, then the theme of the page's surface category, then an account's branding** (`RULE.SUPPORT.SURFACE.575` · MUST · skill:spn-surface/language). Each layer sets only what it holds, so an account's branding changes colours and never a category's other values, and a page whose route group names no category takes the theme of the app's main one. There is no shared layer under the categories: a value two categories share, such as the primary colour, is written in each.
- **A design language and an app's theme are disconnected** (`RULE.SUPPORT.SURFACE.576` · GUIDE). The language holds no colour, mode, size or radius, and the theme holds no choice of layout, page, section or widget. A partner's brand is the partner's theme, and its marks are the language's Shared Brand part only as where they stand.
- **A language is written as one spec file, `spdl.json`, and its page draws the whole spec as one generated section** (`RULE.SUPPORT.SURFACE.578` · MUST · skill:spn-surface/language). The people who read the page and the render that draws its samples read one answer. The page is written from the file and never by hand, and the spec template shows the form.
- **A web app names its language in `spn.surface.json` and keeps its theme in `src/spn.surface.app.json`; the scaffold writes both** (`RULE.SUPPORT.SURFACE.586` · MUST · skill:spn-surface/language). `spn.surface.json` is `{ "mtype", "language", "shippedLanguages" }`, `mtype` being `APP_WEB`, `MODULE_WEB` or `SUPPORT_WEB`. `language` is required and never null for an APP_WEB and a MODULE_WEB, and null for a SUPPORT_WEB that draws no pages; `shippedLanguages` is a list, empty by default, and refused on an APP_WEB. The file is required for an APP_WEB and a published MODULE_WEB, and stands in a SUPPORT_WEB only where it draws pages or ships a language; an app-owned module takes its app's language and has none. One app may serve several categories: saasplane.ai serves `MARKETING` pages and a `RESOURCES` docs section, and a console serves `DASHBOARD` pages and a person's own `PORTAL` pages. A category's family follows from the category, so no file names a family. The shape is the contract's `SPSurfaceNodeData`, and the design system reads the themes as `IDSAppThemes`. A partner's design language starts on day 0 from the blank template, and the app's colours are asked in the same round and written into its `src/spn.surface.app.json`.
- **A page that shows a render links the design system's stylesheet, and the render carries the theme it was drawn in** (`RULE.SUPPORT.SURFACE.595` · MUST · skill:spn-surface/design). A render drawn with `--app` wears that app's theme for the tree's category, one drawn with `--theme` wears the theme file given, and one drawn with neither wears the design system's default. A page links `design-system.css`, and an app's own stylesheet only where the app gives one. Nothing writes a stylesheet from a design language, so a language never adds a token.
- **Layout type is the app's layout setting and never a theme value** (`RULE.SUPPORT.SURFACE.747` · MUST · skill:spn-surface/design). A language's Layouts part points at the app's layout setting and never copies it into a theme.

## The language file and its dataset — 🔮

A language is one spec file, `docs/specs/surface/languages/<name>/spdl.json`, holding its choices and nothing else (`RULE.SUPPORT.SURFACE.628` · MUST · skill:spn-surface/language). It holds no `types.json`, no `samples.json`, no `data/` and no `assets/`: its records are a dataset beside the repository's sites, and its samples are pages of the repository's Surface site. A repository with no Surface site keeps its language in a dataset instead, at `data/datasets/<code>/assets/languages/<name>/spdl.json`, and that language has no sample pages of its own.

**A dataset sits beside the language, and a Surface site reads it through `dataset:` links.** A language reads none of it. The dataset's states, its seam and its folder form are the Data refs of the spn-apps plugin (`support/data/datasets.md`), and this plugin restates none of them:

| File of `data/datasets/<code>/` | Holds |
| --- | --- |
| `dataset.json` | the dataset's code, name, `referenceDate` and `isActive` |
| `definitions.json` | each record type's definition: its code, fields and line view; a type a module's State shapes takes that State's record type code and member names |
| `records/<record-type>.json` | the records of one definition, each with an `id`; a reference is the other record's id |
| `assets/` and `assets.json` | `brand/`, `pictures/<record-type>/<key>.webp` and `drawings/`; one entry for each file that exists, with its id, source and licence |

`spn-surface language resolve <name>` finds a language live, in one order: the repository's own, then an installed package's (`spnutils apps installed`), then a language the plugin lists in its `languages.json`, then the plugin's `base`, and prints each step (`RULE.SUPPORT.SURFACE.640` · MUST · skill:spn-surface/language). `spn-surface language check <name>` keeps its language checks and calls `spnutils data validate` for the data, and reads the language against its contract states and the catalogue, and `spn-surface language diff <name>` refuses a break against the chain at the branch's base.

## What is not checked yet

- **No check reads a page for its design language.** A review reads the page beside the design language, and walks the live site for what a viewer gets. Nothing checks an app's theme against its language, because the two are kept apart; `apps validate` reads `src/spn.surface.app.json` against its contract state only.
- **No check reads a medium against the drawing scale yet.** Text sizes, line weights and styles, a frame's radius and shadow, and spacing off the scale go unread; a review reads the medium beside the language's scale.
- **The design system lacks some choices today**, such as sections parted by hairlines, a lit edge, a reveal through a blur, edges that fade, dot and line patterns, and a backdrop behind a picture. Each arrives with a default, in the chapters that own the units.

## The data, the files and the typed parts — 🔮

These rules of the book bind how a language's data, files and parts are written.

| Rule | What it decides |
| --- | --- |
| `RULE.SUPPORT.SURFACE.629` | a dataset is a folder of record definitions, records and assets in the fixed form the Datasets ref states, every record carries an `id`, a reference is the other record's id, and no stored number the data can derive |
| `RULE.SUPPORT.SURFACE.630` | a design language, its data and the catalogue are never versioned; they only grow, and a kind, case, role or field is retired with `"status": "DEPRECATED"` and `"replacedBy"`, never removed or renamed |
| `RULE.SUPPORT.SURFACE.631` | a child names its parent alone, `extends: "base"`, and what it inherits is the vocabulary |
| `RULE.SUPPORT.SURFACE.632` | specs sit under `docs/specs/`, in the folder of the domain that states them: `docs/specs/surface/catalogue/`, `docs/specs/surface/tokens/` and `docs/specs/surface/languages/<name>/` |
| `RULE.SUPPORT.SURFACE.633` | a category case's `page`, written `<CATEGORY>.<KIND>`, names the category whose person the case is drawn for |
| `RULE.SUPPORT.SURFACE.634` | a Surface site holds no navigation or sections records, and its pages are the Surface page types |
| `RULE.SUPPORT.SURFACE.635` | a dataset's `assets/` holds what its pictures are made from, and `assets.json` says where each came from |
| `RULE.SUPPORT.SURFACE.636` | a language's samples draw the tenancy, so one dataset shows B2C, B2B, B2B2B, B2B2C and a marketplace |
| `RULE.SUPPORT.SURFACE.637` | a web module's pages keep the structure their owner designed, and the host app gives them its frame, menu, theme, words and records |
| `RULE.SUPPORT.SURFACE.638` | a design comes before its build, and the repository is where it is made: people, then data, then pages and flows, then the code |
| `RULE.SUPPORT.SURFACE.639` | every design starts from the node's language, in any tool |
| `RULE.SUPPORT.SURFACE.641` | a web package says what it ships: `shippedLanguages` in its `spn.surface.json` names each language its build carries, copied whole into `dist/surface/languages/<name>/` from the `spdl.json` asset of the repository's Surface site that names it (`config.language.assetId` in the site's settings); a listed name no Surface site names fails the build |
| `RULE.SUPPORT.SURFACE.643` | the base site is laid out by the catalogue's categories in one shape: Shared, then each category's Layouts, Pages, Containers, Widgets, Media, Motion and Words |
| `RULE.SUPPORT.SURFACE.645` | a record carries the media its definition has, as IMAGE fields holding asset ids listed in `assets.json` |
| `RULE.SUPPORT.SURFACE.646` | a language's samples carry the record counts that make a page read as real |
| `RULE.SUPPORT.SURFACE.647` | a language's samples carry the marketing words by section, each item with its icon, picture and link |
| `RULE.SUPPORT.SURFACE.649` | a language's samples show none of the gaps of a thin page |
| `RULE.SUPPORT.SURFACE.664` | a part is typed as `{ source, why, values, kinds }`, and a category's part holds its kinds as `isPickAll`, `pick`, `customize`, `add` and `notUsed` |
| `RULE.SUPPORT.SURFACE.665` | what a language leaves open is three typed gaps, `designSystemGaps`, `notInTheLanguage` and `whatTheAgentMustAsk`, and a reference is read into notes for each part |
| `RULE.SUPPORT.SURFACE.714` | a language holds its flows as data, a category's own and journeys across categories, and a site draws a flow from the language |

## Boundary

This ref states what a design language is, its parts by surface category, how a page is built from one, how one is made and where the platform's look and each app's theme live. It stops at the choices. Where a section's emphasis goes, and the tests and the case line, are `site-patterns.md`. What `DSSitePage`, `DSSectionContainer` and `DSFeature` take, prop by prop, is `architecture-layouts.md`, `architecture-containers.md` and `architecture-components.md`. The theme, and that Support ships both, is `architecture-app.md`.

## Binds

| Rule | What it decides |
| --- | --- |
| `RULE.SUPPORT.SURFACE.438` | a section of a site's page takes one emphasis and never two |
| `RULE.SUPPORT.SURFACE.439` | the agent writes one line for each section, its case |
| `RULE.SUPPORT.SURFACE.440` | a site or an app follows one design language, and every page reads it before it chooses |
| `RULE.SUPPORT.SURFACE.444` | a backdrop that moves stands still for reduced motion and for the app's own motion setting |
| `RULE.SUPPORT.SURFACE.441` | an outside site is read and never copied |
| `RULE.SUPPORT.SURFACE.442` | a technique no choice covers, and a class on a unit, is a gap for the design system |
| `RULE.SUPPORT.SURFACE.525` | an agent reads the platform's design language page and the app's capability chapter before it draws |
| `RULE.SUPPORT.SURFACE.526` | a medium is placed on the level its size fits, in the design system's tokens |
| `RULE.SUPPORT.SURFACE.527` | a medium's size is read from the container that holds it, and drawn for its frame |
| `RULE.SUPPORT.SURFACE.528` | a claim has one carrier, its items or the medium's labels |
| `RULE.SUPPORT.SURFACE.536` | a language fills one drawing scale, and each medium takes the parts that apply to its kind |
| `RULE.SUPPORT.SURFACE.537` | a language with no drawn media says so and skips the drawn-only parts |
| `RULE.SUPPORT.SURFACE.538` | a medium takes its step from its placement: S in a card, M in a section and a docs figure, L in a hero |
| `RULE.SUPPORT.SURFACE.539` | words on media have three levels and none below 9px |
| `RULE.SUPPORT.SURFACE.540` | text never shrinks to fit, and each medium is made at 1:1 for its frame |
| `RULE.SUPPORT.SURFACE.541` | a framed medium takes the scale's radius and one shadow, none in dark |
| `RULE.SUPPORT.SURFACE.542` | lines have three weights and three styles |
| `RULE.SUPPORT.SURFACE.543` | a line's colour is a role token, with no opacity |
| `RULE.SUPPORT.SURFACE.544` | a drawn medium's spacing comes from the scale |
| `RULE.SUPPORT.SURFACE.545` | a drawn medium sits on a 4 grid, aligned, with no wire crossing a wire |
| `RULE.SUPPORT.SURFACE.546` | a wire ends mid-edge, its label clear, a plate's name inside it |
| `RULE.SUPPORT.SURFACE.547` | words 12 from a tile edge, one short line under a name, real code |
| `RULE.SUPPORT.SURFACE.548` | each media kind's record states its frame per placement and the scale parts it takes |
| `RULE.SUPPORT.SURFACE.550` | a dashed line takes the muted colour, `--draw-dash-color` |
| `RULE.SUPPORT.SURFACE.551` | a dotted line takes the accent at 24%, `--draw-dot-color` |
| `RULE.SUPPORT.SURFACE.552` | an illustration's lines take the ink at full and are not wires |
| `RULE.SUPPORT.SURFACE.553` | the floors of a stack stand 12 apart and never touch |
| `RULE.SUPPORT.SURFACE.554` | a row's tiles share their plate's width |
| `RULE.SUPPORT.SURFACE.555` | a caption under a plate is a detail line, 8 below its edge |
| `RULE.SUPPORT.SURFACE.556` | a section that opens onto a group leads with the group's own link |
| `RULE.SUPPORT.SURFACE.557` | a section's background and its feature's media are two layers, used together or apart |
| `RULE.SUPPORT.SURFACE.558` | a medium takes the layer the three questions give it |
| `RULE.SUPPORT.SURFACE.559` | a page has at most one scene |
| `RULE.SUPPORT.SURFACE.560` | no scene behind a section whose feature has media |
| `RULE.SUPPORT.SURFACE.561` | on a phone a section's scene moves under the words |
| `RULE.SUPPORT.SURFACE.562` | a scene is drawn at 1:1, its land running past the content box |
| `RULE.SUPPORT.SURFACE.563` | a scene's subjects stand inside the content box |
| `RULE.SUPPORT.SURFACE.564` | the section keeps the scene's height under its words |
| `RULE.SUPPORT.SURFACE.565` | a drawing is never cut; only empty sky is trimmed |
| `RULE.SUPPORT.SURFACE.566` | a screenshot in a drawn window crops to the top of its page |
| `RULE.SUPPORT.SURFACE.567` | steps or layers stand beside their drawing, numbered in its order |
| `RULE.SUPPORT.SURFACE.568` | doors stand beside the group's picture |
| `RULE.SUPPORT.SURFACE.569` | a grid of peers takes no drawing beside it |
| `RULE.SUPPORT.SURFACE.570` | a dotted line has two strengths, guide and boundary, and never goes below weight 1 where it must be seen |
| `RULE.SUPPORT.SURFACE.571` | the repository's design language is the one source of how its pages are built, look and move: it holds no colour or theme value, and it names no app |
| `RULE.SUPPORT.SURFACE.572` | each web app keeps its theme as data in `src/spn.surface.app.json`, set by the app and never written from its language |
| `RULE.SUPPORT.SURFACE.574` | an app with its theme in code keeps it until it moves to `src/spn.surface.app.json` |
| `RULE.SUPPORT.SURFACE.575` | a theme is layered: the design system's defaults, the theme of the page's surface category, an account's branding |
| `RULE.SUPPORT.SURFACE.576` | a design language and an app's theme are disconnected: the language holds no theme value |
| `RULE.SUPPORT.SURFACE.578` | a language is one spec file, `spdl.json`, and its page draws the whole spec as one generated section |
| `RULE.SUPPORT.SURFACE.586` | a web app names its language in `spn.surface.json` and keeps its theme in `src/spn.surface.app.json`; the scaffold writes both |
| `RULE.SUPPORT.SURFACE.595` | a page that shows a render links the design system's stylesheet, the render carries the theme it was drawn in, and an app's own stylesheet is linked only where the app gives one |
| `RULE.SUPPORT.SURFACE.747` | layout type is the app's layout setting and never a theme value |

## Proof

`spn-surface check page` and `spn-surface check module` prove the refusals listed above, and `apps validate` proves an app's `src/spn.surface.app.json` against its contract state. `spn-surface language check` proves a language's folder. A review applies the rest by reading the page beside the design language.
