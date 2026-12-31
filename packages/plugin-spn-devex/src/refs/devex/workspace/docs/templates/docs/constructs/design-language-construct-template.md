<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/docs/constructs/design-language-construct-template.md",
        "section": null,
        "seen": "b56c3d5a"
      }
    ]
  },
  "agentInstructions": "Before writing. Read what was decided about the look and in whose words, the language it builds on, the references that were read, and the pages and pictures that already exist. Look at real pages in light and dark, on a phone and on a desktop. Record only decisions. Where nothing was decided, say that the default holds and name it, or say that the part is not used. Never fill a part with a guess.\n\nWho reads it. A designer or a developer about to make a page or a picture, on the team or at a partner. They come with one question, such as how much room a section takes or whether a picture may stand here, find the part and leave. Somebody new reads Overview and Model to understand the character first. Write you. Give the choice first, then why, then when it does not apply.\n\nChoosing a block. A choice with the same facts for each case is a table: that is most of this page, and the tables that stand in the template are the agreed ones. The reason behind a choice is a sentence. A picture or a sample shows what words cannot. Leave the small markers above some parts where they are: they say which part is which.\n\nOverview. What drifts when every page chooses for itself, and what is different now. Then what the look is for: the people it serves and how it should feel to them. Too thin: the look is clean and modern. Right: a school lead opens the studio in a short break between two lessons, so a page shows what needs them first, in few words and without decoration.\n\nTerms. Only words this language gives a meaning to.\n\nModel. How the language, the apps that follow it and their own themes fit together: which app follows it, how the brand's marks are used, how it speaks, and which references it learned from. Colours belong to each app's theme and never here. For the voice, give a sentence as it should be and one as it should not. Mark a claim as built or planned.\n\nPage templates. For each kind of page: who comes, with which question, the one next step the page asks for, and the sections in order. Then how a section's words are framed, and which proof stands where.\n\nSection style. What stands behind a section, the surfaces and their edges, the units and the sizes used, how one section is made to stand out and how often, what turns in the dark and what stays, and which picture belongs to a section and which to what it says.\n\nMedia style. How pictures are drawn and how strong they are, how lines meet boxes, the sizes of words inside a picture, icons, photos and screens of the product, and how large each is where it stands. Take each size from the place that holds it.\n\nInteraction style. What moves, how fast and why, and the still picture shown to somebody who asked for less movement. Then how a unit looks when pointed at, pressed, chosen and switched off.\n\nDensity. The sizes of text, the room between things, how things line up, and what changes on a tablet and on a phone.\n\nGaps. What the language needs and cannot yet do, and what is still open, with the way proposed. End with the rules that hold it.\n\nA right value and a thin one. Too thin: use generous spacing. Right: a section takes 96 above and below on a desktop and 56 on a phone; the closing one takes less, because nothing follows it.\n\nThe page's head. The page opens with a head of its own above the first heading. The title is the owner's name, then Design Language. The description is one plain sentence of at most 160 characters that says what is true for the reader, with no figure and no slogan. The summary is one paragraph: what the page is, why somebody would read it, and how it runs. Do not repeat any of them under the first heading.\n\nBefore saving. Draw one page with nothing but this one open. Every time you had to choose, a decision is missing: ask for it, and do not make it. Leave no placeholder.",
  "page": {
    "id": "template-design-language",
    "title": "Design language",
    "description": "Use it for the page that says how the pages of a product are built, look, move and speak.",
    "keywords": [
      "design language",
      "surface",
      "page templates",
      "section",
      "media",
      "motion",
      "density"
    ]
  }
}
-->

# Design Language

`For: UX designer · UI designer` · `Status: 🔮 PLANNING`

{THE DESCRIPTION. What the platform's look is, who reads this page (the agent, before it draws any page or picture), and how the page runs: which app follows which language, and the five parts every choice belongs to: page templates, section style, media style, interaction style and density, and the two sample pages that sit beside it.}

## Overview

{WHY ONE LANGUAGE. What drifts without it: each page and each drawing chooses for itself, and the site reads as many hands.}

{WHAT IT CHANGES. Every page and drawing reads one answer about how pages are built, look and move, written here, while each app keeps its own colours in its own theme.}

## Terms

| Term | Contract term | What it means |
| --- | --- | --- |
| Design language | `SPSurfaceLanguage` | how a site's or an app's pages are built, look and move, as words here and values in `spdl.json`; it holds no colour |
| Ground | `DesignGround` | what stands behind a section or a drawing: the section's fill, dots, or a scene's own land |
| Plate | `DrawingPlate` | a group in a drawing: the section's other fill under the units that belong together |
| {Term} | `{ContractTerm}` | {one plain sentence} |

## Model

{The whole shape before any part: one language for the platform's pages, each app naming it and keeping its own theme, and the design system's own look for an app that sets no colour.}

### Which app follows what

{A language holds no row for an app. Each web app names this language in its `spn.surface.json`, `{ "mtype": "APP_WEB", "language": "{name}", "shippedLanguages": [] }`, and keeps its own theme in `src/spn.surface.app.json`, `{ "themes": { "main", "categories" } }`, set by the app and never written from the language. A web module names the language its pages are designed in the same way, and the SUPPORT_WEB package its modules depend on lists the language in `shippedLanguages`. The list below is read from the repository's nodes, never kept here.}

| App | Its person | The categories it serves | Its `spn.surface.json` |
| --- | --- | --- | --- |
| `{web-www-ts}` | Visitor | {MARKETING · RESOURCES} | `{ "mtype": "APP_WEB", "language": "{name}", "shippedLanguages": [] }` |

### The brand's marks

{How the brand's marks are used: the logo and the wordmark, where each stands, and how much room they keep. The language holds no colour, grey or typeface value: those are each app's own theme, in its `src/spn.surface.app.json`. A partner's colours are asked in the foundation workstream's surface round, and a value not chosen yet reads "not yet", which means the design system's own value.}

| Mark | Where it stands |
| --- | --- |
| {the logo} | {the top bar's start, the footer} |

### Voice and claims

{The platform's voice, written once for each app: how it speaks, the words it bans, and each claim it makes with whether it is built or planned. A claim is written as built only once the feature it names stands in the product.}

| App | Voice | Banned words | Claim | Status |
| --- | --- | --- | --- | --- |
| `{web-www-ts}` | {plain, warm and specific} | {the words the language never uses} | {one claim} | {BUILT or PLANNED} |

### The language as data

{The language's choices are its spec, `docs/specs/surface/languages/{name}/spdl.json`, and this page draws the whole spec as one generated section, written by `docs face write --block surface-design-language` and never by hand. The spec carries no version: it only grows.}

### The references

{One row for each site and each part. Each row says what the site does, our choice, and MAPPED, GAP or NOT_TAKEN. The reference read of each site is kept beside this page, written from the reference template, and the review rounds that led to each choice are kept with it.}

| Site | Read | Part | What it does | Our choice | Status |
| --- | --- | --- | --- | --- | --- |
| {such as https://example.com} | {such as 2026-11-18} | {section-style} | {grounds, angles, motion} | {what the language took, never words, pictures or branding} | {MAPPED} |

## Parts

{The five parts in reading order: page templates, section style, media style, interaction style and density. The language holds no samples: its hero samples and its section samples are two pages beside it, built from the app's own media files, and each subsection links the samples that show it. Every sample draws each drawing in a frame that scales it whole and carries this app's own tokens (RULE.SUPPORT.SURFACE.591).}

{No part holds a pointer in place of its rule (RULE.SUPPORT.SURFACE.590). A part the language sets holds the choice; a part it leaves to the design system has the status `DEFAULT` and names, in one line, the default it follows; a part it does not use has the status `NONE` and says so. A line such as "Decided in the hiring arc." is refused by `spn-surface language check`.}

| I am drawing | Read |
| --- | --- |
| A page, or the order of its sections | [Page templates](#page-templates) |
| The ground, surface, unit or emphasis of a section | [Section style](#section-style) |
| A diagram, an icon, a photo or a product view | [Media style](#media-style) |
| Something that moves, or a unit that changes state | [Interaction style](#interaction-style) |
| Words, room or the layout of a page | [Density](#density) |
| A choice the language does not make | [Gaps and open questions](#gaps-and-open-questions) |

### Page templates

#### Templates by category
<!-- spn:region {"type":"TEMPLATE_PART","part":"page-templates.templates-by-category","status":"{SET}","applies":"{BOTH}","samples":"{…}"} -->

{One row for each category of page the language builds. The question is the one the reader brings to that page, and the next step is the one thing the page asks of them.}

| Category | Kind of person | Flow step | The question the visitor brings | One next step | Sections in order | Grounds |
| --- | --- | --- | --- | --- | --- | --- |
| {a landing page} | {Visitor} | {first visit} | {what is this, and is it for me} | {start with the demo} | {hero, claims, proof, closing call} | {BASE, then DEFAULT} |

#### Section patterns
<!-- spn:region {"type":"TEMPLATE_PART","part":"page-templates.section-patterns","status":"{SET}","applies":"{SITE}","samples":"{…}"} -->

{For each pattern a page is built from: the frame of its words, its calls to action, and the proof it carries. Voice, banned words and the status of each claim are the app's, in Voice and claims.}

| Pattern | Eyebrow | Title | Lead length | Claims |
| --- | --- | --- | --- | --- |
| {a hero} | {none or one short noun phrase} | {one sentence} | {one or two sentences} | {at most one} |

| Calls to action | Primary | Secondary | Where each stands | How a label is formed |
| --- | --- | --- | --- | --- |
| {a page} | {the one action the page is for} | {the lighter way in} | {opening, mid-page and closing} | {a verb and its object, never a bare Learn more} |

| Proof kind | Where it stands | Read from |
| --- | --- | --- |
| {figure} | {beside the claim it proves} | {the real system, never a number written by hand} |
| {logo, quote, badge} | {under the claim, or in the closing band} | {a named source} |

#### Page and sections
<!-- spn:region {"type":"TEMPLATE_PART","part":"page-templates.page-and-sections","status":"{SET}","applies":"{BOTH}","samples":"{…}"} -->

| Pick | Choice |
| --- | --- |
| A page | {a hero, then the sections in the order of the reader's questions, then a closing call} |
| Onward | {a section that opens onto a group leads with the group's own link, Explore and its name; a deeper page or the demo comes second} |
| Section groups | {sections that answer one question share a fill; groups alternate BASE and DEFAULT; three at most} |
| Room | {hero XL, section MD, emphasis LG, closing SM} |

### Section style

#### Grounds
<!-- spn:region {"type":"TEMPLATE_PART","part":"section-style.grounds","status":"{SET}","applies":"{BOTH}","samples":"{…}"} -->

{Filled by `spn-surface language write`: none, dots, a scene's own ground and a plate, each with when to use it.}

#### Surfaces and tones
<!-- spn:region {"type":"TEMPLATE_PART","part":"section-style.surfaces-and-tones","status":"{SET}","applies":"{BOTH}","samples":"{…}"} -->

{One row for each surface, and a second row where web and native differ.}

| Role | Design-system token | Tone or glass | Elevation | Radius |
| --- | --- | --- | --- | --- |
| {a card} | `{--card}` | {tone} | {one small shadow in light; none in dark} | {such as 10} |

#### Units and props
<!-- spn:region {"type":"TEMPLATE_PART","part":"section-style.units-and-props","status":"{SET}","applies":"{BOTH}","samples":"{…}"} -->

{The units a section is built from, with the props and sizes this language sets. A unit that takes the design system's default says so.}

| Unit | Props | Sizes |
| --- | --- | --- |
| {card, button, chip, form, accordion, quote} | {the design system's props this language sets} | {the sizes it uses} |

#### Emphasis
<!-- spn:region {"type":"TEMPLATE_PART","part":"section-style.emphasis","status":"{SET}","applies":"{SITE}","samples":"{…}"} -->

{How a section is made to stand out: flat, a gradient, or an inverse band or stage. Say how many a page may hold and where none stands.}

| Emphasis | When | How many a page | Never on |
| --- | --- | --- | --- |
| {flat} | {the default} | {any} | {none} |
| {inverse band or stage} | {the one section the page leads to} | {one} | {a form, a table} |

#### Dark mode
<!-- spn:region {"type":"TEMPLATE_PART","part":"section-style.dark-mode","status":"{SET}","applies":"{BOTH}","samples":"{…}"} -->

{What flips in dark and what stays.}

| Part | In dark |
| --- | --- |
| {ground, text, edge} | {flips with the theme} |
| {the one shadow, a scene's sky} | {stays, or is dropped} |

#### A section's two layers
<!-- spn:region {"type":"TEMPLATE_PART","part":"section-style.two-layers","status":"{SET}","applies":"{SITE}","samples":"{…}"} -->

A section has two layers, and they are separate. The section's background is nothing, a pattern such as {dots}, or a scene that fills the section edge to edge on its ground. The feature's own media stands beside, under or over its words. A section may use both. Three questions say which layer a medium takes:

| Question | If yes, the medium is |
| --- | --- |
| Must it be read, because words or items point at it? | the feature's |
| Is it a place or a surface the words stand on? | the section's |
| Does it belong to one item? | the item's |

{Drop the scene rows below where the language uses no scene.}

| Kind of section | The section's background | The feature's media |
| --- | --- | --- |
| A landing hero | {a scene, edge to edge, or none} | {none while a scene stands behind it, else a drawing beside the words} |
| A sub-page hero | {none or dots} | {the page's drawing beside the words} |
| A section making a claim | {none or dots} | {a drawing beside or under the words} |
| Items with a picture | {none} | {a drawing beside the items, and each item's own small picture} |
| A grid or stats | {none or dots} | {none} |
| A quote | {none} | {none, or one picture of the person} |
| A demo | {none or dots} | {the product view under the words} |
| A closing call | {none or dots} | {none} |

A page has at most one scene. A scene never stands behind a section whose feature also has media. On a phone a section's scene moves under the words.

#### A section's scene
<!-- spn:region {"type":"TEMPLATE_PART","part":"section-style.scene","status":"{SET}","applies":"{SITE}","samples":"{…}"} -->

A scene is drawn at 1:1 and never stretched. Its land runs past the content box on both sides to {such as 2560} wide, fading at its far ends. Its subjects stand inside the content box. The section keeps the scene's height under its words, so the words and the actions stand in the sky.

### Media style

#### Drawing style
<!-- spn:region {"type":"TEMPLATE_PART","part":"media-style.drawing-style","status":"{SET}","applies":"{SITE}","samples":"{…}"} -->

{Filled by `spn-surface language write`.}

#### Colour and strength
<!-- spn:region {"type":"TEMPLATE_PART","part":"media-style.colour-and-strength","status":"{SET}","applies":"{SITE}","samples":"{…}"} -->

| Element | Token | Strength |
| --- | --- | --- |
| {Tile face} | `{--card}` | {full} |
| {Wire} | `{--ds-drawing-wire}` | {such as 30% of the text} |
| {Shade} | `{--ds-drawing-shade}` | {one small shadow in light; none in dark} |

#### Characters
<!-- spn:region {"type":"TEMPLATE_PART","part":"media-style.characters","status":"{SET}","applies":"{SITE}","samples":"{…}"} -->

{Filled by `spn-surface language write`: people and the agent at the sizes the pages use, and the tile, wire, group, step and chip, each drawn and counted across the app's drawings.}

#### How the blocks meet
<!-- spn:region {"type":"TEMPLATE_PART","part":"media-style.how-the-blocks-meet","status":"{SET}","applies":"{SITE}","samples":"{…}"} -->

How the blocks meet is part of the style of a drawn medium, and a drawing is checked against it before it ships. {Drop this part where the language uses no drawn media.}

| Where blocks meet | The rule |
| --- | --- |
| A wire's ends | Each end meets the unit it joins at the middle of the facing edge: never inside a plate, past a border, or in empty space. A wire into a group meets the plate's edge, or the one card it means. |
| A wire's label | Stands {such as 8} clear of its wire and is crossed by no wire. |
| A plate's name | Lies inside its plate, in {small capitals}; a name longer than the plate is cut to the plate's subject. |
| Words in a box | Keep at least {such as 12} from every edge of a tile, and {such as 10} across a tag or a chip with {such as 4} above and below their capitals; no edge or line crosses them. A glyph sits on the middle of the words beside it, and a box of one line holds both on its own middle. A name too long for its box is cut to its subject, or the box widens. |
| Words under a name | One short line, never three; the detail stays on the page the drawing leads to. |
| Code in a drawing | Real and valid, in the shape the product writes it, never a sketch of it. |

#### Drawing scale
<!-- spn:region {"type":"TEMPLATE_PART","part":"media-style.drawing-scale","status":"{SET}","applies":"{SITE}","samples":"{…}"} -->

Every medium takes one scale, and each value in it is a token, so a name reads the same size on every page. A medium picks its step from where it sits: {S in a card, M beside or under a section's words and in every docs figure, L in a hero}. Its text never shrinks to fit, each medium is made at 1:1 for its frame, and no word renders below {such as 9}px. The values below are SaaS Plane's defaults; a language may change any of them.

{Where the language uses no drawn media, write "No drawn media" here and keep only the text, steps, shape and shadow rows below.}

| Part of the scale | Applies to |
| --- | --- |
| Text levels | any words placed on media: a drawing's labels, callouts on a screenshot, a chart's axis labels, a caption inside a picture |
| Steps by placement | every kind of medium; the placement sets the size, whatever fills it |
| Shape and shadow | every framed medium: a tile, a photo's frame, a product screen |
| Lines | drawn media, and lines drawn over other media: a callout's pointer, a chart's grid |
| Spacing, tile forms, alignment, how blocks meet | drawn media only: diagrams and drawn product views |

| Level | What it names | Type | S | M | L |
| --- | --- | --- | --- | --- | --- |
| Label | a group: a plate, a column, a lane | {mono 600, capitals, .08em} | {such as 9} | {such as 9.5} | {such as 10.5} |
| Name | a unit: a tile, a step, a person | {sans 600} | {such as 11} | {such as 12} | {such as 14} |
| Detail | one thing about it, or a line of code | {mono 400, muted} | {such as 9.5} | {such as 10} | {such as 11.5} |

| Shape | Value |
| --- | --- |
| A framed medium's radius | {such as 10} |
| The one shadow | {such as 0 1px 1px at 8%, on a framed medium only; none in dark} |

| Line | Weight | Style | Colour |
| --- | --- | --- | --- |
| A guide, a plate's edge | {such as 0.75} | {dotted 1 3, round ends, for a guide; solid for an edge} | {the guide role's token, `--draw-dot-color`: the accent mixed into the ground at 24%} |
| A boundary that holds parts | {such as 1} | {dotted 1 3, round ends} | {the strong guide role's token, `--draw-dot-strong-color`: the accent at 45% in light, 55% in dark} |
| A tile's edge, a wire | {such as 1} | {solid} | {the edge role's token; the wire role's token} |
| A reply, an inactive unit, a slot you fill | {such as 1} | {dashed 4 4} | {the muted text role's token, `--draw-dash-color`} |
| The one unit in focus | {such as 1.25} | {solid} | {the focus role's token} |

A line's style sets its pattern, its weight its thickness, which for a dotted line is its dot size, and its role its colour. A dotted line that must be seen is never below weight {such as 1}. No line takes opacity, and nothing else is dashed or dotted. The lines of an illustration, a scene's ground, a desk or a person, are not wires: they take the ink at full, at the weight the scene is drawn in.

A caption that names a plate from outside it is a detail line, set {such as 8} below the plate's edge and lined up with it, and never a fourth text level.

| Between | At step M |
| --- | --- |
| A tile's edge and its words or icon | {such as 12} |
| An icon and its words | {such as 10 inline, 8 stacked} |
| Two tiles | {such as 12} |
| A plate's edge and its tiles | {such as 16} |
| Two plates | {such as 24; 56 where a wire joins them} |
| Two floors of a stack | {such as 12}, closer than two plates, so they never touch, flat or in isometric |
| A wire and its label | {such as 8} |
| Two parallel wires | {such as 16} |
| A wire's bend | {radius 8} |
| The content and the drawing's edge | {such as 16} |

S takes these at {such as 0.85} and L at {such as 1.2}, rounded to the {such as 4} grid.

| Tile form | When | At step M |
| --- | --- | --- |
| Inline | a name, or a name and a detail line | {icon 16 at 12 from the left, 10 to the words; 36 tall with a name, 48 with a detail line} |
| Stacked | a short name in a row of steps | {icon 20 over the name, 8 between, 12 above and below; 64 tall} |

Every edge and baseline sits on a {such as 4} grid. Tiles in a row share their top and their height, and tiles in a column share their left edge. A row's tiles share their plate's width, so no tile stands with empty room beside it: one tile spans the row, two take half each, three take a third. A wire runs straight between centres that line up, and no wire crosses another wire.

#### Drawing kinds
<!-- spn:region {"type":"TEMPLATE_PART","part":"media-style.drawing-kinds","status":"{SET}","applies":"{SITE}","samples":"{…}"} -->

{Filled by `spn-surface language write`: one drawing of each kind the app uses, from its real files, and when to reach for it.}

#### Icons
<!-- spn:region {"type":"TEMPLATE_PART","part":"media-style.icons","status":"{SET}","applies":"{BOTH}","samples":"{…}"} -->

{The icon set, its size, its stroke and the tile an icon sits on.}

| Set | Size | Stroke | Tile |
| --- | --- | --- | --- |
| {lucide} | {such as 16 in a tile, 20 stacked} | {such as 1.5} | {none, or the tile's face} |

#### Photos and product views
<!-- spn:region {"type":"TEMPLATE_PART","part":"media-style.photos-and-product-views","status":"{SET}","applies":"{BOTH}","samples":"{…}"} -->

{How a photo or a product view is framed.}

| Medium | Frame | Radius | Crop |
| --- | --- | --- | --- |
| {a product view} | {the window's own outline} | {such as 10} | {the top of its page} |

#### Where media go
<!-- spn:region {"type":"TEMPLATE_PART","part":"media-style.where-media-go","status":"{SET}","applies":"{SITE}","samples":"{…}"} -->

| Media | Placed on | Through |
| --- | --- | --- |
| A hero scene | the section | the section's background, its `mediaNode`, edge to edge |
| A close-up or a sheet | the feature | the feature's media |
| A small picture | an item | the item's media |

#### Media size by placement
<!-- spn:region {"type":"TEMPLATE_PART","part":"media-style.media-size-by-placement","status":"{SET}","applies":"{SITE}","samples":"{…}"} -->

A medium's size follows where it is placed, and each size is read from the design system's container that holds it, never guessed. A drawing is made for its frame, never scaled from another placement, and never cut: it fits its frame whole on its ground, and only empty sky is trimmed. A screenshot inside a drawn window crops to the top of its page. {The widths are at the desktop, in the app's body width, less its room on each side.}

| Placement | Its frame | On a phone |
| --- | --- | --- |
| A hero | the media column beside the words column: {width by height} in the {content width} stage, {room} above and below | under the words, the full width, the drawing cropped to its own content rather than shrunk with its room |
| Beside the words | a feature's split: {words to media ratio}, {gap} apart, about {width} wide | under the words or over them, the full width |
| Under the words | the section's content width, lined up with the grid or items above it, drawn for that wide frame; never a side-sized drawing centred in an empty band | the full width, redrawn tall where a wide drawing would shrink its labels below reading size |
| A band of media only | the content width, its words centred above it or none | the full width |
| A container's ground | the container, edge to edge behind its content, drawn quiet: low-contrast lines, no labels, nothing the words must compete with | the same, still quiet |
| An item's picture | the item's media box: {size with a title and a line}, {size with a title alone} | the same box |

#### Media kinds
<!-- spn:region {"type":"TEMPLATE_PART","part":"media-style.media-kinds","status":"{SET}","applies":"{BOTH}","samples":"{…}"} -->

{One row for each kind of medium the language uses.}

| Kind | Source | Rights | Alt text | Tablet and phone form |
| --- | --- | --- | --- | --- |
| {a drawing} | {drawn from the app's own files} | {ours} | {one sentence naming what it shows} | {whole, or cropped to its subject} |

### Interaction style

#### Motion
<!-- spn:region {"type":"TEMPLATE_PART","part":"interaction-style.motion","status":"{SET}","applies":"{BOTH}","samples":"{…}"} -->

{What moves, at what speed, and the frame it holds still on for a reader who asks for less motion.}

#### Angles and arrival
<!-- spn:region {"type":"TEMPLATE_PART","part":"interaction-style.angles-and-arrival","status":"{SET}","applies":"{SITE}","samples":"{…}"} -->

{Filled by `spn-surface language write`: the front and isometric angles, and how parts arrive.}

#### States
<!-- spn:region {"type":"TEMPLATE_PART","part":"interaction-style.states","status":"{SET}","applies":"{APP}","samples":"{…}"} -->

{Each state a unit takes, its look, and the way back from a failure or a refusal.}

| State | Look | The way back |
| --- | --- | --- |
| {idle} | {the unit at rest} | {none} |
| {working} | {a quiet progress mark, the words kept} | {none} |
| {done} | {the result in place} | {none} |
| {failed} | {the reason in words, beside the unit} | {retry} |
| {empty} | {one line and the next action} | {the action} |
| {denied} | {who may, in words} | {ask for access} |

### Density

#### Page text
<!-- spn:region {"type":"TEMPLATE_PART","part":"density.page-text","status":"{SET}","applies":"{BOTH}","samples":"{…}"} -->

{Each role of a page's words, its element or class and the design system's type step it reads; the faces and the weights; and the type ladder.}

| Pick | Choice |
| --- | --- |
| Page text | {each role of a page's words, its element or class and the design system's type step it reads: page title on the heading step XL, section MD, sub-section SM, part title on the title step LG, body on the content step LG, small and tables MD, labels XS; one token a role, never a class a role} |
| Faces | {which of the design system's three faces each role takes: display for the titles a page is read by, text for every other word, code for code} |
| Weights | {which of the design system's four weights each role takes, and that no weight sits between them} |

#### Room and layouts
<!-- spn:region {"type":"TEMPLATE_PART","part":"density.room-and-layouts","status":"{SET}","applies":"{BOTH}","samples":"{…}"} -->

{How much room a section takes, the density step, the data views, and the layout type each kind of page takes.}

| Pick | Choice |
| --- | --- |
| Section room | {hero XL, section MD, emphasis LG, closing SM} |
| Density step | {the step an app screen takes} |
| Data views | {a table, a list, a card grid: when each} |
| Layout type | {TOPNAV for a site; RAIL, DOCK or CANVAS for an app} |

#### Alignment and items
<!-- spn:region {"type":"TEMPLATE_PART","part":"density.alignment-and-items","status":"{SET}","applies":"{SITE}","samples":"{…}"} -->

Start-aligned is the default. A section's words centre only where they frame something short, and one carrier holds each claim: the items, or the medium's labels, never both.

| Case | The words | The items |
| --- | --- | --- |
| Words beside a medium | start-aligned | kept, under the words |
| Words over an item grid | start-aligned | kept |
| A hero or closing call with no medium beside it | centred | none, or the actions only |
| A stats band | centred | the numbers |
| One medium as the centrepiece, under a short title and one line | the title and line centred | dropped where the medium already labels each point, the medium spanning the content width |
| Items with a medium: steps or layers | start-aligned, across the section | beside the drawing, numbered and in the drawing's order |
| Items with a medium: doors | start-aligned, across the section | beside the group's picture, the picture centred on the items |
| A grid of peers | start-aligned | kept, with no drawing beside it |
| A paragraph, or an item grid | never centred | kept |
| Where a reader scans to decide | start-aligned always | kept: {the value list near the top, the claims, the closing call} |

#### Tablet and phone
<!-- spn:region {"type":"TEMPLATE_PART","part":"density.tablet-and-phone","status":"{SET}","applies":"{BOTH}","samples":"{…}"} -->

| Drawing form | When |
| --- | --- |
| Whole | no word renders below 9px |
| Cropped to its subject | a hero scene |
| Laid out again as a column | a row of steps |
| A smaller drawing of the same idea | none of the above reads |

### Gaps and open questions

{What the language does not decide, so an agent flags a missing value and never invents one.}

#### Not in the language
<!-- spn:region {"type":"TEMPLATE_PART","part":"gaps.not-in-the-language","status":"{SET}","applies":"{BOTH}","samples":"{…}"} -->

{A list of the choices the language leaves out, one line each.}

#### Design-system gaps
<!-- spn:region {"type":"TEMPLATE_PART","part":"gaps.design-system-gaps","status":"{SET}","applies":"{BOTH}","samples":"{…}"} -->

{A list of the values the language wants and the design system does not yet hold, one line each.}

#### Questions to ask
<!-- spn:region {"type":"TEMPLATE_PART","part":"gaps.what-the-agent-must-ask","status":"{SET}","applies":"{BOTH}","samples":"{…}"} -->

{A list of the questions the agent asks the person before it draws, one line each.}

## Boundary

{This page answers how the platform's pages are built, look and move. It does not own an app's colours, which are the app's own theme, the design system's units, which are [Support's]({path}.md), or an app's layout, which is the app's own layout setting.}

## Binds

| Rule | What it decides | Weight |
| --- | --- | --- |
| `{RULE.SUPPORT.SURFACE.440}` | a site or an app follows one design language | GUIDE |
| `{RULE.SUPPORT.SURFACE.578}` | the language's choices are one spec file, `spdl.json`, drawn whole as one generated section | MUST |
| `{RULE.SUPPORT.SURFACE.642}` | a category holds seven parts and no Theme part | MUST |
| `{RULE.SUPPORT.SURFACE.536}` | a language fills one drawing scale, and each medium takes the parts that apply to its kind | MUST |
| `{RULE.SUPPORT.SURFACE.557}` | a section's background and its feature's media are two layers, used together or apart | MUST |
| `{RULE.SUPPORT.SURFACE.558}` | a medium takes the layer the three questions give it | MUST |
| `{RULE.SUPPORT.SURFACE.570}` | a dotted line has two strengths, a guide and a boundary, and one that must be seen is never below weight 1 | MUST |
| `{RULE.SUPPORT.SURFACE.562}` | a section's scene is drawn at 1:1, its land running past the content box | MUST |
| `{RULE.…}` | {…} | {MUST} |

Try it: `{spn-surface language write <app>}`
