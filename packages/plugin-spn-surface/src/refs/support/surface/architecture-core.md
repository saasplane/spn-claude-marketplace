<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/02-constructs/02-support/03-surface/02-architecture/01-core.md",
        "seen": "12beac21"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/02-support/03-surface/02-architecture/01-core/",
        "seen": "04403442"
      }
    ]
  }
}
-->

# Core — The Tokens Every Block Reads

Source of truth: the foundation's Core construct (`docs/02-constructs/02-support/03-surface/02-architecture/01-core.md`) and its capability chapters (`docs/04-capabilities/02-support/03-surface/02-architecture/01-core/`), which carry a value for every role, every step of the scale and every type step. The token spec chapter among them is planned: no stack's check reads a name against the spec file yet. Core is the sixth of sixteen Surface constructs, and the first of the Architecture group, and names the tokens every block is drawn with.

Read this before you ask what a block may read, or before you add a role, a step of the scale, a scale size or an icon.

## Terms

| Term | What it means |
| --- | --- |
| Token | a named value a block is drawn with. A token is not a block |
| Role token | a token named for its job, such as the raised surface. It changes with light and dark |
| Ramp | the raw palette a role points at. A block never reads a ramp step directly |
| Colour family | one of the four groups of colour tokens, each with one job: brand and neutral, alert, grade and hue |
| Hue | `SPSurfaceHueType` — which of the 14 named hues tells a thing apart from its neighbours: an entity, a series, a person, a tag or a drawing. A hue is never a state and never a grade |
| Grade | how good a figure is, from `CRITICAL` to `EXCELLENT`, and its direction, up or down |
| Scale | the token group that holds the height, the padding, the gap between blocks, the gap between the parts of a control, the radius and the icon size of each size step |
| Scale size | `SPSurfaceSizeScaleType` — a step that says how large a thing that is shown is drawn. Each unit that takes it holds its own pixels for the step |
| Horizontal align | `SPSurfaceAlignHorizontalType` — where a part stands on the horizontal axis: `START` · `CENTER` · `END`, in the reading direction |
| Vertical align | `SPSurfaceAlignVerticalType` — where a part stands on the vertical axis of its box: `TOP` · `CENTER` · `BOTTOM` |
| Type step | `SPSurfaceTextTypographyType` — one size, one weight and one line height of the type scale |
| Icon | `DSIconType` — one of the named pictures a block may draw in place of its label, from a closed set |
| Part of a box | `SPSurfaceBoxPartType` — the header, the content or the footer of any box |
| Motion | `SPSurfaceMotionType` — how a unit moves into place the first time it scrolls into view |
| Grid | `IDSGrid` — how the cells of a grid stand |
| Box look | `IDSBoxLook` — the paint of a box |

## The token groups — ✅

| Token group | Holds | A block reads it |
| --- | --- | --- |
| The seed | the one brand color of a theme, and the temperature of its greys | never |
| The ramps | the raw palettes. Primary is worked out from the seed. Neutral's lightness is fixed and its hue and chroma are the theme's temperature. Success, warning, error and info are fixed. The library holds them in the collection Ramps, one `COLOR` variable for each cell that holds a value, named by the ramp, `/` and the step, such as `primary/500` | never |
| The hue seeds and ramps | one seed and one ramp for each of the 14 hues. An app may retune a seed by overriding its token in its own stylesheet; the theme carries no hue. Only the design system's own units read a ramp | never |
| The roles | tokens named for a job: surface, foreground, border and accent. Each one points at a ramp step, and dark points it at another | yes |
| The hue roles and the grade values | six roles for each hue, and the fixed values of a grade | yes |
| The type steps | a size and a line height for each step of text | yes |
| The scale | the height, the padding, the gap between blocks, the gap between the parts of a control, the radius and the icon size of each size step | yes |

A block reads a role token and the scale, never a ramp step, and never holds a number of its own. That is what lets one seed retint an app and one flip turn it dark, with no block changed.

**Every token is listed once, in a spec file.** `docs/specs/surface/tokens/sptokens.json` holds each token by its family and its tier, `SEED`, `RAMPS`, `ROLES`, `SCALE` and `ALIAS`, with its job and its default values, typed by the contract's `SPSurfaceTokens` (`RULE.SUPPORT.SURFACE.658` · MUST · skill:spn-surface/design). A token has one name with no prefix, and each stack spells it by one rule of its language (`RULE.SUPPORT.SURFACE.659` · MUST · skill:spn-surface/design). Each stack's check refuses a name the spec lacks and reports a name the stack has not built (`RULE.SUPPORT.SURFACE.660` · MUST · skill:spn-surface/design). The `ALIAS` tier is web only: the names a borrowed component reads, each pointing at a role, and no block of the design system reads one (`RULE.SUPPORT.SURFACE.661` · MUST · skill:spn-surface/design). Every family has one name pattern (`RULE.SUPPORT.SURFACE.662` · MUST · skill:spn-surface/design). The surface-colour roles are the values the re-pointing gives, and a block reads the generic `surface-*` and `on-*` tokens (`RULE.SUPPORT.SURFACE.663` · MUST · skill:spn-surface/design).

## The colour families

Every colour a block draws comes from one of four families, and each family has one job.

| Family | Its job | Who may change it |
| --- | --- | --- |
| Brand and neutral | the surfaces, the text and the edges of a page, made from the brand seed and the temperature of the greys | the theme, through its brand seed and its temperature |
| Alert | the state of a thing: error, warning, success and info, with fixed values | nobody |
| Grade | how good a figure is, from `CRITICAL` to `EXCELLENT`, and its direction; fixed values with no ramp and no roles | nobody |
| Hue | what tells things apart: an entity, a series, a person, a tag or a drawing | an app, by overriding the seed token of a hue in its own stylesheet, and never a role |

- **The families keep their jobs apart** (`RULE.SUPPORT.SURFACE.698` · MUST · skill:spn-surface/design). A hue never says that a thing is in error, in warning or fine, and never says how good a figure is.
- **A hue has six roles in each mode, and each holds a contrast** (`RULE.SUPPORT.SURFACE.699` · MUST · skill:spn-surface/design). `soft` and `quiet` are tints, `line` the edge of a tinted container, `strong` the fill of a mark and the edge of a chosen thing, `text` the words on a tint, and `deep` the fill that carries white words. `text` reaches 4.5 to 1 on `soft`, on `quiet` and on the page, `strong` 3 to 1 on the page, and white on `deep` 4.5 to 1. `line` is a decoration and holds no ratio. A block never mixes its own.
- **An app may retune the seed of a hue and never sets a role; the theme carries no hue** (`RULE.SUPPORT.SURFACE.700` · MUST · skill:spn-surface/design). A grade has no seed, so a theme cannot retune one.
- **The edge of a box is neutral unless it is told otherwise** (`RULE.SUPPORT.SURFACE.701` · MUST · skill:spn-surface/design). The `line` of a hue stands only around a container tinted with the same hue, and `strong` marks a chosen thing.
- **A colour is picked by what it means, and the meaning is fixed in the unit** (`RULE.SUPPORT.SURFACE.702` · MUST · skill:spn-surface/design). A state takes the alert family; a grade and a direction take the grade family; a series takes the hues in one fixed order; an identity takes a hash of the id into the 12 hues from `RED` to `PINK`, and `SAND` and `SLATE` are left to a thing that is none of these.

## The roles, by job — ✅

Every role is named for its job, never for a color: **Surface** is the fill a block or a part of the page sits on, at rest, raised, sunken, inset or hovered. **Foreground** is the text and the icon drawn on a surface, from body through a quiet and a muted tone down to a subtle or inverse tone — text on a filled surface reads the inverse foreground role, light in both modes. `fg` is the body text and every title but the title of a group with no description under it. `fg-quiet`, neutral 600 in light and oklch 0.76 in dark, between neutral 300 and 400, is a title that stands a step back: the title of a group with no description under it. `fg-muted`, neutral 500 in light and oklch 0.66 in dark, under neutral 400, is the facts of an item and other secondary words. `fg-subtle` is for a placeholder, a disabled state, and a mark between two texts such as a dot. **Border** is the line a block draws, chosen by what it parts: `surface-divider` between rows, `surface-border` at the edge of a card, a panel, a popover and the shell, and `surface-border-strong` at the edge of a control. The shell's look holds no colour of its own and points at these roles. **Accent** is the hue of a block's `color`, with its own hover, its own fill on a solid block, and the quiet and subtle tints and the line of the lighter variants. The brand has two roles: `primary` is the brand as a fill, and `primary-fg` the brand as text and as a line, a link, `PRIMARY` text, a selected tab and a chosen card's ring. In light the two are the seed; dark parts them. Every overlay that covers a page — a dialog, a confirm dialog, a drawer or a sheet — dims it with one overlay role, `surface-overlay`, black at 40% in light and 60% in dark, and `DSBackdrop` draws it. Two scrims serve a block alone: `scrim-fade`, black at 60%, and `scrim-media`, black at 80%. A block reads these roles and types no value of its own: `field-fill` is the fill of a field at rest, and `control-thumb` is the thumb of a switch, which reads `look` in light and `fg` in dark. Focus has one width, `focus-primitive-width`, 3 px, with a border and a soft ring, `focus-primitive-border` and `focus-primitive-ring`, and an error border and ring, `focus-primitive-border-error` and `focus-primitive-ring-error`. `popup-ring` is the fine ring around a popup, and `opacity-disabled`, 50%, is the strength of a disabled block.

The neutral shades keep these rules (`RULE.SUPPORT.SURFACE.141` · MUST · skill:spn-surface/design) (`RULE.SUPPORT.SURFACE.163` · MUST · skill:spn-surface/design) (`RULE.SUPPORT.SURFACE.166` · MUST · skill:spn-surface/design) (`RULE.SUPPORT.SURFACE.203` · MUST · skill:spn-surface/design).

- **The greys MUST take their hue and chroma from the theme's temperature, and their lightness from the design system** (`RULE.SUPPORT.SURFACE.203` · MUST · skill:spn-surface/design). `neutralTemperature` is `COOL`, `NEUTRAL` or `WARM`, written by `applyTheme` as `--neutral-hue` and `--neutral-chroma`. `NEUTRAL`, the default, is no chroma, so every grey stays as it was. `WARM` takes hue 85 and `COOL` hue 250, at a chroma of 0.005 at the dark end and a share of it toward white, which stays white. Every grey of dark takes the same two tokens. The temperature is a choice of three and never a hue or a chroma as a value.
- **In dark the body text MUST be neutral 100, and the quiet, the muted and the subtle tones MUST stand apart under it as far as light's do** (`RULE.SUPPORT.SURFACE.203` · MUST · skill:spn-surface/design). `fg` is neutral 100: 15.87 to 1 on the page and 14.03 on a raised surface. The quiet tone is oklch 0.76 and keeps over 7 to 1 (8.06 on the page, 7.13 on a raised surface); the muted tone is oklch 0.66 and keeps over 4.5 to 1 (5.56 on the page, 4.92 on a raised surface); the subtle tone stays neutral 500. The ratios hold at every temperature.
- **In dark the brand as a fill MUST keep the brand's strength, and the brand as text or a line MUST take its light step** (`RULE.SUPPORT.SURFACE.203` · MUST · skill:spn-surface/design). `primary` in dark is the seed's hue and chroma at 54% lightness, 49% under the pointer, with white text on it (5.07 to 1 for the default seed): a `SOLID` button, the on track of a switch (60% under the pointer, the white knob 3.94 to 1 off it), a checked box, a progress or slider fill, a chosen entry. `primary-fg` is step 400, 300 under the pointer, and the focus ring stays step 400. On a fill, `--primary-fg` follows `--surface-entry-fg`: white on `PRIMARY` `SOLID`, step 400 on `DEFAULT` `SOLID` in light and on every fill in dark.

- **In dark, a surface MUST be a dark grey, and never black.** The sunken surface and the side bar stand a shade under the page, and the page, a raised surface and the fills under the pointer each stand a step lighter than the one before: 20%, 22%, 26.5% and 29% lightness, and 34% for the strong fill under the pointer. Light changes only by the two new roles. So a person tells them apart by their fill.
- **Surfaces MUST be told apart by their fill first, and by a line second.** The border in dark is a quiet, opaque grey, a little lighter than a tinted fill.
- **A line MUST be chosen by what it parts.** Between rows it is `surface-divider`, neutral 100 in light and 27% in dark. At an edge it is `surface-border`, and at a control `surface-border-strong`.
- **The fill under the pointer MUST NOT be the grey of the edge in light.** `surface-hover` is one step lighter than the border there. In dark the border stands at 32%, a clear step above the raised surface at 26.5%, the strong border at 40%, the fill under the pointer at 29% and the divider at 27%.
- **A control's edge, and the off track of a switch, MUST step one small step from the strong border under the pointer**: neutral 300 to 400 in light, and 0.40 to 0.48 lightness in dark, drawn in full. The role is the edge under the pointer, `--surface-border-hover`.
- **A block MUST read the paint tokens set on its own root and no others** (`RULE.SUPPORT.SURFACE.192` · MUST · skill:spn-surface/design). `--surface-fill` is unset by default, and where a class of the app sets it, to a colour or an image such as a gradient, a panel's frames and a card's root draw it; where it is unset they draw the preset fill of their `color` and `strength`. `--surface-translucent-fill`, 82%, and `--surface-blur`, 12px, frost a TRANSLUCENT block, which stays solid where the browser cannot blur and where the person asks for reduced transparency; the shell's `--shell-translucent-fill` and `--shell-blur` are aliases of them.
- **The surface a block stands on is one value, a `color` and a `strength`, set by what draws a fill and read by the tokens** (`RULE.SUPPORT.SURFACE.199` · MUST · skill:spn-surface/design). A block that draws a fill writes `data-surface-color` and `data-surface-strength`, and the stylesheet re-points every role token under them, in one set named `--surface-*` (`--surface-color-fill`, `--surface-fg`, `--surface-color-hover`, `--surface-line`, the entry set). Where a surface has a colour, the `PRIMARY` main action takes the colours of the open `FILL_SOLID` entry, so on `PRIMARY` `SOLID` it is white with the brand's text.
- **A control that draws its own box stands on the page inside it** (`RULE.SUPPORT.SURFACE.199` · MUST · skill:spn-surface/design). Its text, muted text, lines and field are the page's, held as `--page-*`, the roles `page-fg`, `page-fg-hover`, `page-on-fg`, `page-fg-quiet`, `page-fg-muted` and `page-fg-subtle`, each holding the value of the role it copies in the mode the page is in, so its text reads on its field on every colour; its label and description outside the box keep the surface's colours, and a borderless field in another's addon, marked `ds-control-bare`, reads the surface.
- **Where a surface has a colour other than `BASE`, the neutral and the primary tint are a share of the surface's own text colour** (`RULE.SUPPORT.SURFACE.199` · MUST · skill:spn-surface/design). An avatar's fallback, the chip of an avatar group and a neutral or primary `SUBTLE` or `QUIET` badge take `--surface-tint-subtle` and `--surface-tint-quiet` and the surface's text; on `BASE` the tints stay the page's. A status badge (`INFO`, `SUCCESS`, `WARNING`, `ERROR`) keeps its own wash on a fill, so states draw apart as on the page, and its words take the surface's text, so they read at 4.5 to 1.
- **A `PRIMARY` badge on a grey fill MUST keep the brand's own tint and words** (`RULE.SUPPORT.SURFACE.210` · MUST · skill:spn-surface/design). On `DEFAULT` at `SUBTLE` or `QUIET` the badge, shown or with an anchor, reads the page's primary tint and its text, the `--page-primary-*` tokens, so a wash of the brand stands off the grey as it does off the page. On `DEFAULT` `SOLID` and on a fill of the brand the rule above stands, and every other unit keeps the surface's tints.
- **A unit that is shown and never chosen MUST take the lighter tints on a fill other than `BASE`.** A mark, an avatar and a badge with no anchor name the shown tints, `--shown-*`, with the entry's tint as their fallback; a fill other than `BASE` sets them and `BASE` inside a fill resets them, so no unit reads the surface itself. On a fill, `SUBTLE` is the surface's text at 12 %, the strength a `SUBTLE` tint has on the page, `QUIET` the entry's `FILL_SUBTLE` step, and their initials and icons the surface's muted text. A status hue keeps its own wash; the entries of a navigation keep the stronger tints.
- **A card or a panel takes `color` and `strength`, `BASE` by default. A dialog, a sheet and a drawer are `BASE`, and a popover, a menu and a tooltip are raised, each fixed.**
- **A step of the open entry of the side bar MUST stand the same contrast off its bar's fill in dark as in light** (`RULE.SUPPORT.SURFACE.301` · MUST · skill:spn-surface/design). The steps are the tint under the pointer, the open `FILL_SUBTLE` entry and the open `FILL_QUIET` entry, each at rest and under the pointer. Dark's steps are computed from light's: each keeps its hue and chroma, and its lightness is solved for the contrast the same step has off the light fill, on each of the seven fills, so `FILL_SUBTLE` stays subtle in dark. Dark writes these steps for the shell, and `surface-hover` and `surface-soft-hover` stay the page's, shared with tiles and cards. `SOLID` is not touched.
- **A fill that is already tinted MUST still answer the pointer.** It takes `surface-soft-hover`, one step past the fill under the pointer. `SUBTLE` of the default hue and the chosen entry of the side bar take it. The fill of `SUBTLE` in the default hue is the text colour mixed into transparency.
- **A ghost or an outline control of the default hue MUST draw `surface-hover` under the pointer when it has words, and `surface-soft-hover` when it is icon only** (`RULE.SUPPORT.SURFACE.145` · MUST · skill:spn-surface/design). The strong step is one past the fill a row, a menu entry and a navigation entry draw under the pointer, so an icon at the end of a row still shows the pointer on a filled row. The arrow of an item line and a mark read the strong step. The other hues keep their own step.
- **Small text that a person reads MUST take the muted tone at least, and the subtle tone is only for a placeholder or a disabled state** (`RULE.SUPPORT.SURFACE.166` · MUST · skill:spn-surface/design). The subtle tone does not reach 4.5 to 1 against a surface.
- **A title that stands a step back MUST take the quiet tone, and the description of an item MUST take it at every level but `INLINE`; facts stay muted** (`RULE.SUPPORT.SURFACE.143` · MUST · skill:spn-surface/design) (`RULE.SUPPORT.SURFACE.166` · MUST · skill:spn-surface/design). The quiet tone stands between the body and the muted tone. The title that stands a step back is the title of a group with no description under it. `SPSurfaceLookToneType` names the tone `QUIET`.
- **The shades of the variants MUST be these** (`RULE.SUPPORT.SURFACE.154` · MUST · skill:spn-surface/design). Every tint is a wash of the hue's step 500 into transparency, at a share for each hue and a larger one under the pointer (`RULE.SUPPORT.SURFACE.183` · MUST · skill:spn-surface/design): `SUBTLE` and `SUBTLE_OUTLINE` at the least share that stands `0.04` of lightness from the page, a card and a dialog, and `QUIET` at the share that keeps its designed step from the page. `SUBTLE` of the default hue is the text colour mixed into transparency, `6` percent and `11` under the pointer. The text on a tint reads at 4.5 to 1 on it, step 900 on a tint of primary. The line of `OUTLINE` and `SUBTLE_OUTLINE` is step 300, and `surface-border-strong` for the default hue. In dark the light tint of every hue is its step 500 at 18 percent, 24 under the pointer, with the hue's step 400 for the text on it, step 300 for primary (`RULE.SUPPORT.SURFACE.188` · MUST · skill:spn-surface/design), the quiet tint keeps its own share and its text step 200, and the line is step 700, and `surface-border-strong` for the default hue. A tint inverts between modes.
- **A chosen row of a list and the row in view of a table draw the subtle tint of primary. A pressed toggle draws `QUIET` of its hue.**
- **Muted words on a hovered or a chosen row MUST step to the quiet tone** (`RULE.SUPPORT.SURFACE.166` · MUST · skill:spn-surface/design), because the muted tone falls to 3.76 to 1 there.

## The surface roles, and the collections Surface and Strength

A surface has a hue, `color`, and a shade, `strength`. The hue is `BASE` (the page itself), `DEFAULT` or `PRIMARY`; the shade is `SUBTLE`, `QUIET` or `SOLID`, with `SUBTLE` the default. Each pair of `DEFAULT` and `PRIMARY` with a shade gives three roles, a fill, the text on it and a line: `surface-default-quiet`, `on-surface-default-quiet` and `surface-default-quiet-line`, and so on for `solid` and for `PRIMARY` at `subtle`, `quiet` and `solid`. `DEFAULT` at `SUBTLE` reads `surface-sunken` and `surface-border`.

- **`DEFAULT` at `QUIET` is a medium grey and at `SOLID` near black, never black.** In dark `QUIET` is a dark grey of 17% lightness and `SOLID` one of 14.5%.
- **`PRIMARY` is the brand in three tints: the faintest at `SUBTLE`, a medium tint at `QUIET`, and the brand itself at `SOLID`.** `SOLID`'s fill is the seed, held at or under the lightness of brand 900, with white text on it; its value in the library is that formula's result at the default seed. In dark each tint is the seed's hue at a low lightness, at 30%, 50% and 70% of its chroma.
- **The collection Surface holds a variable for each shade's fill, text and line** (`subtle`, `on-subtle`, `subtle-line`, and the same for `quiet` and `solid`), with a column for each of `BASE`, `DEFAULT` and `PRIMARY`. `BASE`'s fills are no paint, and its text and lines are the page's. **The collection Strength holds `fill`, `text` and `line`**, each an alias of the variable of Surface that its shade names, so a card reads its hue from Surface and its shade from Strength. A cell of a surface table sets both modes. **Strength also holds `entry-fg`, `primary-subtle`, `on-primary-subtle` and `primary-line`**: at `SUBTLE` and `QUIET` each is the page's own (`primary-fg`, `primary-subtle`, `on-primary-subtle`, `primary-line`), and at `SOLID` each aliases a variable of Surface (`solid-entry-fg`, `solid-primary-subtle`, `solid-on-primary-subtle`, `solid-primary-line`) that the `SOLID` fill re-points, so the brand as text or a line, and the tint, words and line of a `PRIMARY` outline button, stay readable on a near-black or brand fill. A brand-coloured word or button inside a surface binds them, as the card's words bind `text`.

**The control roles, the shadows and the scrims.** The roles of a control stand in their own group: `field-fill` (the fill of a field at rest), `control-fill` and `control-thumb`, the `sidebar` fill of a layout's rail (`surface-sunken`, until a surface that colours the shell points it at its own fill), `table-row-hover` (an opaque fill under the pointer on a hoverable table's row) and `table-pin-shadow` (the soft edge past a pinned column, far softer than `shadow-color`). Each elevation from `XS` to `XL` is a two-layer shadow whose layers the book writes in pixels, so the library makes its effect styles from them. The scrim is black at one strength for each use, `scrim-fade` and `scrim-media`, the same in light and dark; the page under a dialog, a sheet and a drawer is dimmed by `surface-overlay`, which differs by mode.

### The theme's collections

Six collections hold the theme's choices as modes, each a table in the book under `The modes of` and its name. **Theme-Font** holds the three typefaces, `text`, `display` and `code`, the four weights, and `heading`, which is the text face in the mode `APP` and the display face in the mode `SITE`, so a site's frame sets one mode and no text style changes; every text style binds its family and its weight to these variables. **Theme-Radius** holds `radius/base` and each size step's radius for `MEDIUM`, `SQUARE`, `SMALL` and `LARGE`: `XS` is the base less 4px, `SM` and `MD` the base less 2px, and `LG` and `XL` the base, never under 0. **Theme-Frames** holds the parts a panel's frame holds where the panel lists none, one mode for each combination of `HEADER`, `CONTENT` and `FOOTER` and `NONE`. **Theme-Raised** holds `shadow`, `shadow-color` or none, **Theme-Bordered** holds `border`, 1px or 0, and **Theme-Rounded** holds each step's radius, the theme's or 0.

## The scale — ✅

The scale has five steps, `XS` to `XL`. Each step carries six measures: height, padding (the inset of a card or a part of a panel), the gap between blocks (8, 12, 16, 20 and 24px), the gap between the parts of a control (the icon and the label of a button: 8px at every step; the items of a group take the gap between blocks), radius, and icon size. The icon size of a step is the icon of the scale size of the same name. **An icon placed beside a title or beside running text takes the scale size of that text's own step name, and the two sit on one centre line** (`RULE.SUPPORT.SURFACE.008` · MUST · skill:spn-surface/design): at `XXS`·`XS`·`SM`·`MD`·`LG`·`XL` the text reads 10·12·13·14·16·18px and its icon 10·12·14·16·18·20px. From `XXL` to `XXL5` a title and its icon are equal, at 24·32·40·48·56px. An icon beside a heading is paired by size, as `architecture-components.md` states. The layout's own measures are named in the scale too — the width of the rail open, shut and on a narrow screen, the height of a bar, the width of the dock's column, the width of the shell and the inset of the content — and no layout holds one as a number. The library names each as the layout's own variable, `layout/rail` for `--layout-rail`. The rail, the bar and the dock's column take their measure from the size step of the layout's entries: at `XS`·`SM`·`MD`·`LG`·`XL` the rail is 224·240·256·288·320px, the bar 48·56·56·64·72px and the dock's column 224·240·256·288·320px. The shut rail is 48px and the rail on a narrow screen 288px; the body's box stands 768px at `NARROW`, 1024px at `MEDIUM`, 1280px at `WIDE` and 1400px at `XWIDE`, and the room at its edge is 16px where no layout names a size.

**A row pads by its own size and room, and its floor is its own** (`RULE.SUPPORT.SURFACE.713` · MUST · skill:spn-surface/design). A table row, a table's head row, an accordion's head and a list's line row are one kind of row. Each stands at least the row floor of its step, 32, 36, 40, 44 or 48px from `XS` to `XL`, pads with its step's padding at the sides and the step's padding-y above and below, and grows past the floor when it holds something taller, such as a control, wrapped words or a picture. No row reads its height from a control. **Room** is a unit's `rowRoom`: it adds to the padding above and below each row, head row included, and to the floor twice. **Compact** is tighter: a compact table takes the padding and the floor of the step below its own while its words keep their step; `XS` has no step below, so it keeps its padding and its floor drops to 28px. A menu item is not a row: it stands a control high.

**One size sets the density of every content block, and each block stands a fixed number of steps from it by its role** (`RULE.SUPPORT.SURFACE.697` · MUST · skill:spn-surface/design). A site's theme names one size, `app.size`, and a docs site sets `MD`. A reading block stands one step above it, a dense block at it, and a small block one step below. No block writes a size of its own.

**The items of an `ITEMS` block stand at the `CONTENT` level, whatever their form.** At `MD` a title, its words and its facts are 13px and a mark beside two lines is 32px. A level or a size the block stores wins.

**A content table is tighter than a table of an app.** Where its size resolves to `MD`, its rows stand at least 32px high and its heads are 12px, while its words keep 14px.

The scale's radius is, in the library, the variable of the same step of Theme-Radius, so a block's corner follows the theme's radius; the values stated are the default theme's.

**The stacking order.** The layers of a page stand in this order, lowest first, and a block uses its token when no `zIndex` prop is set on it: `--stack-sticky` 850 (a pinned header), `--stack-backdrop` 900, `--stack-scrim` 940 (behind a dialog or a sheet), `--stack-overlay` 950 (a dialog, a drawer or a sheet) and `--stack-popup` 9999 (the popup of a select, above every overlay).

## The scale sizes — ✅

A scale size says how large a thing that is shown is drawn. It runs from `XXS` to `XXL5`, through `scaleSize` and the vocabulary `SPSurfaceSizeScaleType`, and `DSIcon`, `DSMark`, `DSAvatar` and `DSAvatarGroup` take it. It stands beside the scale and is not a step of it: the scale says how dense a control is, and a scale size says how large a picture is. Each unit holds its own pixels for a step, so one value, given to an icon, a mark and an avatar, draws things that fit together (`RULE.SUPPORT.SURFACE.101` · MUST · skill:spn-surface/design).

| Step | Icon | Mark and avatar |
| --- | --- | --- |
| `XXS` | 10px | 24px |
| `XS` | 12px | 28px |
| `SM` | 14px | 32px |
| `MD` | 16px | 36px |
| `LG` | 18px | 40px |
| `XL` | 20px | 44px |
| `XXL` | 24px | 48px |
| `XXL2` | 32px | 56px |
| `XXL3` | 40px | 64px |
| `XXL4` | 48px | 80px |
| `XXL5` | 56px | 96px |

- **A mark holds the icon of its own step.** The icon is about half the mark from `XXL` up: a 24px icon in a 48px mark, and a 56px icon in a 96px mark. An avatar of a group takes the pixels of an avatar.
- **From `XS` to `XL` a mark and an avatar are as tall as a control of the size step of the same name.** So a picture with no scale size of its own lines up with the controls beside it. A unit that is given no scale size takes the step that fits its `size`.
- **From `XXL` to `XXL5` an icon is the size of the title of its own step name.** Below `XXL` an icon is equal to its title or a little larger.

## The type steps and icons — ✅

Text is drawn in one of three families, and each family has its steps.

| Family | What its text does | Its steps | Its weight |
| --- | --- | --- | --- |
| Heading | names the whole page, a panel or a group, or is the one large line of an expressive page: a number, a price, the line of a hero | `HEADING_XXS` to `HEADING_XXL5`, 14 to 80px | semibold up to `HEADING_MD`, bold from `HEADING_LG` |
| Title | names a widget, a row among others or a small row | `TITLE_XXS` to `TITLE_XXL5`, 10 to 56px | medium |
| Content | is the running text a person reads | `CONTENT_XXS` to `CONTENT_XXL5`, 10 to 36px | regular |

The book gives each step a use, from the one large line of an expressive page at `HEADING_XXL5` and the line of a hero at `HEADING_XXL4`, through the title of a `PAGE` feature at `HEADING_XXL2`, a `CONTAINER` feature at `HEADING_XL`, a `WIDGET` feature at `HEADING_SM` and a `GROUP` feature at `HEADING_XS`, to fine print and dense tables at `CONTENT_XXS`. The text of a control follows its size step and a control holds no text size of its own: at `XS`·`SM`·`MD`·`LG`·`XL` its content text is `CONTENT_XS`·`CONTENT_SM`·`CONTENT_MD`·`CONTENT_LG`·`CONTENT_XL` and its title text the `TITLE_` step of the same name.

- **Title runs from `TITLE_XXS` to `TITLE_XXL5`, and Heading from `HEADING_XXS` to `HEADING_XXL5`. Content runs to `CONTENT_XXL5`** (`RULE.SUPPORT.SURFACE.102` · MUST · skill:spn-surface/design) (`RULE.SUPPORT.SURFACE.225` · MUST · skill:spn-surface/design). `CONTENT_XXL` to `CONTENT_XXL5` are 20, 24, 28, 32 and 36px with lines of 1.5, 1.45, 1.4, 1.35 and 1.3, each under the Title step of the same name. The steps from `XXL` to `XXL5` carry the names of the larger scale sizes, so a title, an icon, a mark and an avatar of one step name stand together.
- **The Heading scale MUST start at `HEADING_XXS`, 14px, with `HEADING_XS` at 18px and `HEADING_SM` at 22px** (`RULE.SUPPORT.SURFACE.142` · MUST · skill:spn-surface/design). Each is semibold. From `HEADING_MD` up the steps keep their sizes on a desktop, so each level of a page has a step for its title.
- **A title and a heading may have the same size, and they then differ by weight.** Both families have a step at 14px, at 18px and from 24 to 56px. Which family a title takes is the level of the page it names (`architecture-components.md`).
- **A website's words are 14px or larger; only data and code shown inside a demo may be smaller** (`RULE.SUPPORT.SURFACE.227` · MUST · skill:spn-surface/design). A lead, a caption, a line under tabs, a footer line and a step's description are `CONTENT_MD` or above.
- **A type step sets the size and the weight of a text, and nothing else** (`RULE.SUPPORT.SURFACE.103` · MUST · skill:spn-surface/design). Whether a text is a heading of the page is its element, which `DSText` takes through `element`. So a large number in a heading step is not announced as a section unless the page says so. The element of a title comes from the nesting of its boxes, never from its family (`RULE.SUPPORT.SURFACE.106` · MUST · skill:spn-surface/design).
- **The steps `HEADING_XXS` to `HEADING_XL` MUST take a line of 1.2 times their size, and `HEADING_XXL` to `HEADING_XXL5` a tighter line of 1.1.** A Title step takes a line of 1.3, and a Content step a line of 1.5.

- **The display steps take smaller sizes on a phone** (`RULE.SUPPORT.SURFACE.164` · MUST · skill:spn-surface/design). `HEADING_LG` is 30, `HEADING_XL` 32, `HEADING_XXL` 36, `HEADING_XXL2` 40, `HEADING_XXL3` 44, `HEADING_XXL4` 48 and `HEADING_XXL5` 56px. `TITLE_XXL2` is 26, `TITLE_XXL3` 30, `TITLE_XXL4` 34 and `TITLE_XXL5` 40px. Every step of 28px or less keeps its size, each phone value stands above the step under it, and the titles of an item keep one set of sizes on every device.

The weights are `REGULAR` · `MEDIUM` · `SEMIBOLD` · `BOLD`. A text also carries a tone (`DEFAULT` · `QUIET` · `MUTED` · `SUBTLE` · `INVERSE`), for how strongly it stands out from its surface. A block draws an icon from one closed set, `DSIconType`, with one name for each icon, never a file of its own choosing — the full list of names is declared member by member in the capability chapter. `BUILDING_2`, `MOON`, `PALETTE`, `STORE` and `SUN` are among them.

### The level tokens

A pitch is sized by the level of the page it stands at, and the sizes must not be chosen in code. So each level from `PAGE` to `GROUP` holds one set of tokens, `--level-<level>-<part>`, where the level is written in lower case (`RULE.SUPPORT.SURFACE.238` · MUST · skill:spn-surface/design). A unit reads them and a page never does. A theme may change them.

| Token | Holds |
| --- | --- |
| `--level-<level>-title` | the size token of the level's display step, the step the title of a feature is drawn in |
| `--level-<level>-gap` | the level's gap, such as the room above and below an item of a list; the gaps between a feature's words are no token |
| `--level-<level>-actions-gap` | the room before the actions |
| `--level-<level>-media-gap` | the room between the words and the media |

| Level | Display step | On a desktop | On a phone | Gap | Before the actions | Words to media | Inset |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `PAGE` | `HEADING_XXL2` | 56px | 40px | 24px | 40px | 64px | 64px |
| `CONTAINER` | `HEADING_XL` | 40px | 32px | 16px | 32px | 48px | 48px |
| `WIDGET` | `HEADING_SM` | 22px | 22px | 12px | 24px | 24px | 32px |
| `GROUP` | `HEADING_XS` | 18px | 18px | 8px | 16px | 16px | 24px |

- **A unit MUST read the title through the type step.** `--level-<level>-title` names the type step's own size token, which carries its phone value, so the phone size follows with nothing written. A unit that sizes its title by a level token never asks what the device is.
- **The side of a small picture MUST NOT be a level token** (`RULE.SUPPORT.SURFACE.253` · MUST · skill:spn-surface/design). It is one box for each level whatever lines the feature has, so it is read from the scale sizes of the item line (`architecture-components.md`), and a level holds no `-box` token.
- **A `PAGE` title MUST be one step larger only on the page that leads** (`RULE.SUPPORT.SURFACE.424` · MUST · skill:spn-surface/design). A `PAGE` title in a section of size `XL`, such as a site's home, takes `HEADING_XXL3`, 64px and 44px on a phone; the feature reads the size its section hands down, and a section of any other size leaves the level's `HEADING_XXL2`, 56px, two steps above its sections' 40px. So only the home's title is 64px.
- **A page MUST NOT write a level token.** A level is a position, and a theme that wants another rhythm changes the token once.
- **The words of a feature's items MUST be 14px or larger under a `PAGE`, a `CONTAINER` or a `WIDGET` feature** (`RULE.SUPPORT.SURFACE.239` · MUST · skill:spn-surface/design). A `PAGE` or a `CONTAINER` feature draws its items at `WIDGET`, a title of 16px over a description of 14px, and a `WIDGET` feature draws them at `GROUP`, 14px over 14px, so the 14px floor of a website holds for every item line from `GROUP` up. Under a `GROUP` or a `CONTENT` feature the items are at `CONTENT`, 13px over 13px, and under an `INLINE` feature at `INLINE`, 12px over 12px: the one waiver, since items there are seldom used.

## Alignment

Where a part stands inside the box that holds it is an alignment, and the core has one vocabulary for each axis. Any unit that lines a part up takes them, so a page learns one word for each axis: the picture and the end node of `DSItem`, the content of a cell of `DSTable`, and the text of `DSFeature` take them today.

| Vocabulary | Values | Reads |
| --- | --- | --- |
| `SPSurfaceAlignHorizontalType` | `START` · `CENTER` · `END` | in the reading direction: `START` is the left, and the right on a right-to-left page |
| `SPSurfaceAlignVerticalType` | `TOP` · `CENTER` · `BOTTOM` | on the vertical axis of the box that holds the part |

- **A unit that aligns a part MUST take `SPSurfaceAlignHorizontalType` or `SPSurfaceAlignVerticalType`, and MUST NOT define an alignment vocabulary of its own** (`RULE.SUPPORT.SURFACE.249` · MUST · skill:spn-surface/design). The prop keeps the unit's own word, such as `mediaAlign`, `afterAlign`, `verticalAlignment` or `textAlign`, and only the vocabulary is shared. The middle of either axis is `CENTER`. Which edge a panel pins to is a placement, not an alignment, so `SPSurfacePlacementHorizontalType` stays.

## Grid, box and frame

The core also carries two closed sets and two shapes beside the vocabularies above, so that every layer above reads them and none redefines them.

| Vocabulary | Values | Reads |
| --- | --- | --- |
| `DSGridBorderType` | `NONE` · `GRID` · `EDGE` | the lines of a grid: none, lines between the cells, or lines between them and around the outside |
| `SPSurfaceBoxPartType` | `HEADER` · `CONTENT` · `FOOTER` | the parts of any box: a panel, a card, a dialog, a sheet, a drawer, a popover or the page's head |

- **How the cells of a grid stand is `IDSGrid`, beside `DSGridBorderType`** (`RULE.SUPPORT.SURFACE.260` · MUST · skill:spn-surface/design): the columns, required, and the lines of `DSGridBorderType`, `NONE` where left out. A unit that draws a grid of cells takes it whole.
- **The paint of a frame is `IDSBoxLook`, typed once in the core** (`RULE.SUPPORT.SURFACE.261` · MUST · skill:spn-surface/design): its `color`, `strength`, `isRaised`, `elevation`, `isBordered`, `isRounded` and `opacity`, each optional, a key left out taking the theme's. `elevation` is a `SPSurfaceSizeType` from `XS` to `XL`, how far a raised frame stands off the page, read only where `isRaised` is true, and `SM` is the default lift. Each step is a two-layer shadow, a tight contact shadow and a soft ambient one that grows with the step, so `XS` is a hint and `XL` is a dialog's; a bordered frame keeps its border, raised or not; in dark the same two layers are drawn in black at a higher strength, from 30% to 50%; elevation is the shadow alone and never changes the fill of a frame or its parts; and a popover, a menu and a dropdown take `MD`. A unit that draws a frame takes it as its `look`.
- **The parts of any box are `SPSurfaceBoxPartType`, one closed set of the core** (`RULE.SUPPORT.SURFACE.266` · MUST · skill:spn-surface/design).
- **How a unit moves into place the first time it scrolls into view is `SPSurfaceMotionType`, a set of the core** (`RULE.SUPPORT.SURFACE.282` · MUST · skill:spn-surface/design): `NONE`, `FADE`, `RISE`, `SLIDE` and `ZOOM`, beside `SPSurfaceMotionSpeedType` and `SPSurfaceMediaIconMotionType`.

## Boundary

This ref names every role, every step of the scale, every scale size, and the family of every type step. It gives none of them a value in the general vocabulary sense beyond what is listed above — the full worked value of every role in light and dark lives in the capability chapter this ref restates, and the book holds the values of the default theme, the ramps and the roles in light and dark, which the library's Color and Mode collections are filled from (`RULE.SUPPORT.SURFACE.297` · MUST · skill:spn-surface/design). It does not say which block reads which role, or which prop carries a type step — that is `architecture-components.md` and `architecture-names.md`.

## Binds

| Rule | What it decides |
| --- | --- |
| `RULE.SUPPORT.SURFACE.008` | an icon placed beside a title or beside running text takes the scale size of that text's own step name, and the two sit on one centre line |
| `RULE.SUPPORT.SURFACE.010` | the one picture of focus, error and disabled reads the roles of Core by their one name, and no block types their values |
| `RULE.SUPPORT.SURFACE.141` | the neutral shades of the surfaces and the text in light and in dark, and small text a person reads is never subtle |
| `RULE.SUPPORT.SURFACE.101` | the pixels an icon, a mark and an avatar are drawn at for each scale size, and a mark holds the icon of its own step |
| `RULE.SUPPORT.SURFACE.102` | Title runs to `TITLE_XXL5` and Heading to `HEADING_XXL5`, and Content runs to `CONTENT_XXL5` |
| `RULE.SUPPORT.SURFACE.225` | Content runs to `CONTENT_XXL5`, in five steps above `CONTENT_XL` |
| `RULE.SUPPORT.SURFACE.227` | a website's words are 14px or larger, and only data and code shown inside a demo may be smaller |
| `RULE.SUPPORT.SURFACE.238` | each level from `PAGE` to `GROUP` holds one set of level tokens, and a unit reads a title through the type step so the phone size follows |
| `RULE.SUPPORT.SURFACE.424` | a `PAGE` title takes the step above its level's in a section of size `XL`, the page that leads, and its level's step everywhere else |
| `RULE.SUPPORT.SURFACE.239` | the words of a feature's items are 14px or larger under a `PAGE`, a `CONTAINER` or a `WIDGET` feature, and a smaller feature's items are the one waiver |
| `RULE.SUPPORT.SURFACE.249` | a unit that aligns a part takes `SPSurfaceAlignHorizontalType` or `SPSurfaceAlignVerticalType` and defines no alignment vocabulary of its own |
| `RULE.SUPPORT.SURFACE.260` | how the cells of a grid stand is `IDSGrid`, beside `DSGridBorderType` in the core |
| `RULE.SUPPORT.SURFACE.261` | the paint of a frame is `IDSBoxLook`, typed once in the core |
| `RULE.SUPPORT.SURFACE.282` | `IDSBoxLook` carries `elevation`, and `SPSurfaceMotionType` is the core's set of reveal motions |
| `RULE.SUPPORT.SURFACE.266` | the parts of any box are `SPSurfaceBoxPartType`, one closed set of the core |
| `RULE.SUPPORT.SURFACE.289` | `IDSBoxLook` carries `elevation`, `SM` where left out, read only where `isRaised` is true |
| `RULE.SUPPORT.SURFACE.253` | the side of a feature's small picture is one box for each level whatever lines the feature has, so a level holds no box token |
| `RULE.SUPPORT.SURFACE.103` | a type step sets the size and the weight of a text, and its element is a separate property |
| `RULE.SUPPORT.SURFACE.142` | the Heading scale starts at `HEADING_XXS`, and the size and line height of its three smallest steps |
| `RULE.SUPPORT.SURFACE.143` | the quiet tone stands between the body and the muted tone, and the job of each text tone |
| `RULE.SUPPORT.SURFACE.154` | the shades of the variants by strength, in light and in dark |
| `RULE.SUPPORT.SURFACE.145` | a ghost or an outline control of the default hue draws the soft fill under the pointer with words and the strong fill when it is icon only |
| `RULE.SUPPORT.SURFACE.199` | the surface is one value, a colour and a strength, set by what draws a fill; the tokens are `--surface-*` and the main action reads the fill |
| `RULE.SUPPORT.SURFACE.163` | the values of the roles and lines, the divider and the overlay, and the fills of cards, panels and overlays |
| `RULE.SUPPORT.SURFACE.297` | the book states the colour values of the default theme, and a value that moves in the design system moves in the book in the same change |
| `RULE.SUPPORT.SURFACE.188` | in dark the light tint of a hue is its step 500 at 18 percent, 24 under the pointer, with the hue's step 400 for the text on it, step 300 for primary |
| `RULE.SUPPORT.SURFACE.713` | a row pads by its own size and room, stands at the floor of its step, and a compact table steps down one size |
| `RULE.SUPPORT.SURFACE.301` | a step of the open entry stands the same contrast off its bar's fill in dark as in light |
| `RULE.SUPPORT.SURFACE.164` | the display steps of the Heading and Title scales take smaller values on a phone |
| `RULE.SUPPORT.SURFACE.210` | a `PRIMARY` badge on a grey fill, `DEFAULT` at `SUBTLE` or `QUIET`, keeps the brand's own tint and words, the page's |
| `RULE.SUPPORT.SURFACE.166` | the description of an item is quiet but for `INLINE`, the subtle tone, muted on a hovered or chosen row, and the outline badge's line |
| `RULE.SUPPORT.SURFACE.203` | the theme's temperature of the greys, the brand as a fill parted from the brand as text in dark, and the dark body text one step down |
| `RULE.SUPPORT.APPS.152` | the spacing and size scale is a token group beside the roles, and a block reads a role token and the scale, never a ramp step or a number of its own |
| `RULE.SUPPORT.SURFACE.423` | the library's text styles bind their family and weight to the `Theme-Font` variables and never name a stand-in font, a site page's frame takes the mode `SITE`, and a drawn text binds to the style of its family, size and weight |
| `RULE.SUPPORT.SURFACE.535` | the media tokens are what any kind of picture needs, and a kind's own roles map onto them |
| `RULE.SUPPORT.SURFACE.658` to `RULE.SUPPORT.SURFACE.663` | the token spec file, one name for each token, the check of the names, the web-only `ALIAS` tier, one name pattern for each family, and the surface-colour roles |
| `RULE.SUPPORT.SURFACE.697` | one size sets the density of every content block, and each block stands a fixed number of steps from it |
| `RULE.SUPPORT.SURFACE.698` to `RULE.SUPPORT.SURFACE.702` | the four colour families keep their jobs, a hue role holds a contrast, an app retunes a seed and never a role, a box edge is neutral, and a colour is picked by its meaning |

## Proof

No check reads a page against these rules yet. A review applies them by reading the page and by running each task.
