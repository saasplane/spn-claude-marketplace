<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/02-constructs/02-support/03-surface/01-standards/05-names.md",
        "seen": "9c03b0d8"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/02-support/03-surface/01-standards/05-names/",
        "seen": "1b00f7d8"
      }
    ]
  }
}
-->

# Names — One Name for a Block, a Prop and a Value

Source of truth: the foundation's Names construct (`docs/02-constructs/02-support/03-surface/01-standards/05-names.md`) and its capability chapters (`docs/04-capabilities/02-support/03-surface/01-standards/05-names/`). Names is the fifth of sixteen Surface constructs, and the last of the Standards group — what every surface owes, and the catalogue of what can exist.

> **Built.** `@saasplane/support-web-ds-ts` carries the names `DSFeatureGridSectionContainer`, `DSDataTablePanelContainer`, `IDSGrid`, `IDSBoxLook`, `SPSurfaceBoxPartType` and the props `look`, `section`, `panel`, `heading` and `grid` from support 5.22.0, and the library is owed.

> **The names of the closed lists are the contract's since 042.** Every `SPSurface…Type` name here is the name the design system's old `DS…Type` list had before it moved onto the contract; the old names are gone.

Read this before you name a new block, a new prop or a new layer of the design system, or before you change a block of the design system. It runs from the rule that keeps a name from drifting, to the three shared prop names, to the two sizes, to the six layers and the suffix that says where a unit is placed, to the names the surface domain sets for itself, to the kinds of prop and the states a design and its code share.

## Terms

| Term | What it means |
| --- | --- |
| Name | the one word the book gives a block, a prop or a value. The design library and every stack build under that word |
| Shared name | one of the three prop names (`variant` · `color` · `size`) that mean one thing on every block and every platform |
| Vocabulary | a closed set of values a prop may take |
| Layer | one of the six steps the design system is built in: core, components, widgets, containers, layouts, app. A layer uses only the layers named before it |
| Declared prop | a property the caller sets, under the same name on every stack |
| Shown state | a state the platform produces itself, such as hover or focus. It has a picture and no prop |
| Package | the design system is published as packages: **Base**, the units every app uses, and one for each family that draws one subject of the contract whole (Data, Analytics, Content, Artifacts). Each keeps the six layers and adds none. A package uses only the packages before it, and Base uses none |
| Pack | a folder group inside a package that repeats the layer folders for one part of its subject. It holds only what is its own, never uses a sibling pack, and exists only when it holds something |
| Page frame | `DSPageFrame*` — a unit that places a page's parts in slots and folds them by screen class, and draws no box and no navigation. It is no panel's frame, which is the painted edge a panel draws |
| Shared state | `REST` · `HOVER` · `FOCUS` · `PRESSED` · `DISABLED` · `ERROR` · `SELECTED` — a state most blocks share, with one picture on every block and every platform |
| Surface name | `SPSurface…Type` · `SPSurfaceCatalogue` · `SPSurfaceLanguage` — one of the names the surface domain sets for its categories, persons, parts and catalogue |

## A name is the contract — ✅

One name is used in the book, in the design library and in every stack. The book names every block, prop, closed value and token. The design library draws each one under that name, and a stack builds it under that name. No file maps a design name to a code name. A stack may add the form its language asks for, and never a second name.

- **A token has one name, the book's, written in small letters with dashes** (`RULE.SUPPORT.SURFACE.298` · MUST · skill:spn-surface/design). The library names its variable with it as it is, and each stack spells it by one fixed rule of its language: the web as a custom property, `--surface-raised`, and a native stack as its language writes a name, such as `surfaceRaised`. A slash, which only a design tool can hold, is never part of a token's name.

## The three shared names — ✅

| Name | Means | Values | Vocabulary |
| --- | --- | --- | --- |
| `variant` | the surface treatment, by its strength | `SOLID` · `QUIET` · `SUBTLE` · `SUBTLE_OUTLINE` · `OUTLINE` · `OUTLINE_DASHED` · `GHOST` · `LINK` | `SPSurfaceLookVariantType` |
| `color` | the hue | `DEFAULT` · `BASE` · `CUSTOM` · `PRIMARY` · `INFO` · `SUCCESS` · `WARNING` · `ERROR` | `SPSurfaceColorType` |
| `size` | the density step, read smallest to largest | `XS` · `SM` · `MD` · `LG` · `XL` | `SPSurfaceSizeType` |

The density step is the one of these lists a theme also names, so the contract states it once, for the theme, as `SPSurfaceSizeType`; a theme sets the app's default size and the depth of a raised surface from it, a block's own `size` still wins, and the design system re-exports the list as `SPSurfaceSizeType`, so the two lists are one.

**The five values of `size` are read smallest to largest, `XS` to `XL`, wherever they are listed** — in the book, in the design library and in every stack — **and `SM` is the default size a theme sets** (`RULE.SUPPORT.SURFACE.007` · MUST · skill:spn-surface/design); a block told no size takes it. `BASE` is the page's own ground: a surface of `BASE` takes no tint. A `DSLink` with no `color` is `PRIMARY`. `color` has no order, because a hue is no scale. **The values of `variant` are named by their strength, as the tones are, and read from the strongest to the faintest** (`RULE.SUPPORT.SURFACE.154` · MUST · skill:spn-surface/design): `SOLID` the hue's full colour, `QUIET` a medium tint, `SUBTLE` a light tint with no edge, `SUBTLE_OUTLINE` the light tint with a line, `OUTLINE` a line and no fill, `OUTLINE_DASHED` that line drawn dashed, for a place a thing can be put or a placeholder, `GHOST` no fill until the pointer, `LINK` text alone. Every variant of every hue keeps its text at 4.5 to 1, at rest and under the pointer; the line of an outline is a decoration, not held to 3 to 1. `architecture-core.md` gives the shades.

**`CUSTOM` is a value of `color` that means the caller owns the colour.** A block's inner text and icon take the colour around them, and a page passes a chosen colour as `customColor` on the blocks that take it. It is the one named way a page sets a colour outside the theme. `DSButton` and `DSSeparator` take no `customColor`. A block that draws a surface falls back to `DEFAULT` when `color` is `CUSTOM` and no `customColor` is given, and the library draws no version of `CUSTOM`. A block still reads role tokens for its own look, and `CUSTOM` is the one named way a page goes outside them (`RULE.SUPPORT.SURFACE.009` · MUST · skill:spn-surface/design). A colour the page chooses gives every variant: the design system works the fill, the text and the line of each out from the one colour, in light and in dark, and pulls the text until it reads at 4.5 to 1 on its fill.

Keep each of the three names for its one meaning, on every block — a block takes `variant` and `color` independently. A prop that means something else takes another name: a shape, a type step or a kind of alert is not a surface treatment. Name a prop and its vocabulary with one word: the vocabulary `DS<Component><Word>Type` is taken through the prop `<word>`. Take every value from the vocabulary of its prop, never a free string. The text props follow it: `underline` of `DSLink` and `DSText` takes `SOLID` · `DOTTED` · `DASHED`, and `format` of `DSText` takes `UPPERCASE` · `LOWERCASE` · `CAPITALIZE`. A drawer and a sheet take `extent` for their reach, and the design library draws no `extent` variant, because the extent of an overlay there is the size of the instance.

### Size and scale size

The design system has two sizes, and each means one thing (`RULE.SUPPORT.SURFACE.100` · MUST · skill:spn-surface/design). A person operates a control, so its height follows the density of the place it stands in. A picture is only shown, so a page chooses how large it is drawn.

| What is compared | `size` | `scaleSize`, with the vocabulary `SPSurfaceSizeScaleType` |
| --- | --- | --- |
| What it says | how dense a control is | how large a thing that is shown is drawn |
| Its steps | `XS` to `XL` | `XXS` · `XS` · `SM` · `MD` · `LG` · `XL` · `XXL` · `XXL2` · `XXL3` · `XXL4` · `XXL5` |
| Who takes it | a button, a field, a table, a card, and every block that has padding. The item line takes none, and its level gives its look | `DSIcon`, `DSMark`, `DSAvatar` and `DSAvatarGroup` |
| Handed down | yes: a block with no `size` takes the size of the place it stands in | no: a block with no `scaleSize` takes the step that fits its `size` |
| The text beside it | the content step of that size | the title step of the same name |

- **Neither word is used for the other meaning, on any block.** No other prop and no other vocabulary says how large an icon, a mark, an avatar or a group of avatars is drawn.
- **Each of these blocks holds its own pixels for a step.** An icon of `XXL3` is 40 px, and a mark or an avatar of `XXL3` is 64 px. So one value, given to all of them, draws things that fit together. `architecture-core.md` states the pixels of every step.
- **A scale size is not handed down.** A block that is given no `scaleSize` takes the step of the same name as its `size`. `DSMark`, `DSAvatar` and `DSAvatarGroup` keep `size` for this, and with neither prop set each one takes the size of the place it stands in. `DSIcon` has no `size`, and its `scaleSize` is `MD` when unset.
- **A `scaleSize` that is given decides how large the block is drawn, whatever its `size` is.** `size` stays the density step on the block.
- **The values of `scaleSize` are read smallest to largest, `XXS` to `XXL5`, wherever they are listed.**

### Names with a rule of their own

A prop that sets how a block looks takes its name from its values, by one rule, and the first question that gets a yes gives the name. **1** — are the values surface treatments, hues or density steps: `variant`, `color` or `size`. **2** — is it one trait that is on or off: a yes-or-no prop with no vocabulary, where a state of the unit reads `is`, as `isStriped`, and a part that is drawn or not reads `show<Part>`, as `showHeader`. **3** — do the values state one property with a name of its own: that name, as `typography`, `shape` or `digits`. **4** — otherwise the values are forms of the block itself: `type`, with the vocabulary `DS<Component>Type`. A prop and its vocabulary share one word. A word keeps one meaning in the whole design system: `shape` always means an outline, the one a picture is cut to or the one a mark stands on, and `overlay` always means drawn over the content.

**A frame has one word.** A block that draws a border around itself takes `isBordered`, the corners of its frame are `isRounded`, and a lifted frame is `isRaised`. A panel and a card take all three as keys of their `look`; a table and a code view (`DSCodeView`) take `isBordered` and `isRounded` as props of their own. `isRaised` stays with the panel, the card, the feature and the row of tabs, a key of `look` on the first three and a prop on `DSTabs`, which has no default and reads no card look (`RULE.SUPPORT.SURFACE.215` · MUST · skill:spn-surface/design). `isBordered` is yes when the block draws its border, and a prop never removes a frame by saying yes. A block that frames a part of a page (the table, the data table, the list, the code view, the accordions and the empty state) resolves an `isBordered` that is not set in this order: its own prop, then the frame setting of a `flush` part above it, then its own default. The border of a control is its own chrome, not a frame around a part of a page, so a field, a menubar and an avatar read their own prop and their own default and never the frame above; the empty state, the field, the menubar, the avatar and the toolbar still read `bordered`, as the rename to `is…` has not reached them. A prop that draws something other than a frame is not called `isBordered`: the line between the rows of a list is `divided`, and a bar drawn over the content is `overlay`. A group that attaches its members squares their inner corners, and the member takes no prop for it, as in a button group, a group of avatars and a group of toggles.

| Block | Border by default | What it draws |
| --- | --- | --- |
| `DSAccordion` · `DSAccordionGroup` · `DSTable` | no | a 1 px border around the block |
| `DSCodeView` | yes | a 1 px border around the block |
| `DSEmpty` | yes | the dashed border of the empty state |
| `DSInput` · `DSSelect` · `DSAutocomplete` | yes | the border of the field, with its fill, radius and focus ring; set to no, the field joins the block that holds it |
| `DSMenubar` | yes | the border of the bar, with its radius and padding |
| `DSAvatar` | no | a border in the primary colour, inside the circle |

These yes-or-no props each belong to one block or two. Each is no when it is not set, unless its row says yes.

| Block | Prop | Whether |
| --- | --- | --- |
| `DSTable`, and the table layout config of `DSDataTable` | `isStriped` | the rows take alternating fills. Where not given, the value of the theme's `table`, yes by default |
| `DSTable` | `hoverable` | a body row takes the table's row-hover fill under the pointer. A row that is selected, or holds an open menu, keeps its fill. Where not given, the value of the theme's `table`, no by default |
| `DSList` | `hoverable` | a row takes the list's row-hover fill under the pointer, also where it is no link. A chosen row keeps its fill |
| `DSList` | `divided` | a line is drawn between rows; none is drawn around the list |
| `DSList` | `flush` | the rows draw no padding of their own, so the list is as tight as its content |
| `DSList` | `isMarkerHighlighted` | a `NUMBER`, `BULLET` or `ARROW` marker takes the primary colour; false draws it muted. A `CHECK` and a `CROSS` keep success and error either way. Yes by default |
| `DSList.Item` · `DSItem` | `showArrow` | a chevron is drawn at the end of the row, to say that the row leads somewhere |
| A data cell of `DSTable` | `marked` | the cell stands out in its row, in the medium weight and the default text colour |
| `DSCard` | `fullHeight` | the card fills the height of a place with a set height. Otherwise it takes no height of its own: alone it is as tall as what it holds, and in a grid or a row it stands as tall as the tallest card |
| `DSCard` | `divided` | a line is drawn between each two parts of the card |
| `DSCard.Header` · `DSCard.Content` · `DSCard.Footer` | `flush` | the part draws no padding of its own, so its content reaches the edge of the card |
| `DSPanelContainer.Header` · `.Content` · `.Footer` | `flush` | the part draws no inset, so its content reaches the edge of the frame. A part takes `flush` for its inset and no other prop |
| `DSPanelContainer.Footer` | `isSticky` | the footer stays at the bottom of the screen while its panel is on screen |
| `DSSectionContainer` | `flush` | the section draws no room of its own on any side, so the child runs to the edges of the section's place. Its words then line up with the box by `--section-box-inset` |
| `DSDialog` | `fullScreen` | the dialog fills the whole screen. Otherwise it is a centred card |
| `DSSheet` | `modal` | the sheet takes the page over, with a scrim. Otherwise it stands beside the page, and the page stays usable. Yes by default |
| `DSAttachment` · `DSAttachmentMulti` | `mini` | the block is a short row with an icon and a button, not the full drop area |
| `DSCarousel` | `overlay` | the arrows and dots are drawn over the slides. Otherwise the arrows sit beside them and the dots below |
| `DSNavBarSide` | `isFullHeight` · `isSticky` | the bar runs the full height of the screen (yes when unset), and it stays in view; the holder sets them. `placement` and its vocabulary are gone |
| The top navigation config of `DSLayout` | `overlay` | the bar is drawn over the content with no fill, and turns solid when the page scrolls |
| `DSPagination`, and the pagination config of `DSDataTable` | `showLabels` | the previous and next buttons show their words |
| `DSToolbar` | `bordered` | a frame is drawn around the row of controls. Yes by default |
| `DSColorPicker` | `showValue` | the code of the colour is shown beside the swatch, in a field a person may type in. Yes by default |
| `DSColorPicker` | `clearable` | an action that empties the picker is offered while it holds a colour. Yes by default |
| `DSColorView` | `swatchOnly` | the swatch is drawn alone, with no value beside it |
| `DSStatusActiveView` | `active` | whether the record is active. The unit draws Active or Inactive, or the page's own labels. Required |
| `IDSFeatureItemsProps`, on `DSFeature`'s `items` | `numbered` | the numbers 1 to n stand before the titles of the items |

## A prop that takes a vocabulary is stated with its values — ✅

A design and its code agree on a prop only when they agree on what it takes. Without the values, a designer draws the clock of a time picker as a switch under a name of the designer's own, and the stack has to be corrected afterwards. Five rules keep the design library and every stack to the values.

- **A prop whose values are a vocabulary is stated with its values** (`RULE.SUPPORT.SURFACE.040` · MUST · skill:spn-surface/design). A long code list may be stated by the vocabulary's name and the place its values are stated, as the icons are. The first table below holds the vocabularies of the design system, and the second holds the shared ones.
- **The design library carries such a prop under the same name and the same values, and every stack takes it under the same name and the same values** (`RULE.SUPPORT.SURFACE.041` · MUST · skill:spn-surface/design). This is the rule that a name is the contract, applied to the values of a prop.
- **A vocabulary is either the design system's own or a shared one of the platform** (`RULE.SUPPORT.SURFACE.042` · MUST · skill:spn-surface/design). The design system's own is `DS<Component><Word>Type`, and it drops the component where several blocks take it, as `SPSurfaceAlignOrientationType` does. A shared one is `SP…Type`. It is realized once, in the Support contract, so that a service and a surface use the same values, and a design system never defines a shared one again.
- **An alignment takes the core's vocabulary of its axis, on any unit** (`RULE.SUPPORT.SURFACE.249` · MUST · skill:spn-surface/design). There is one for each axis: `SPSurfaceAlignHorizontalType`, `START` · `CENTER` · `END` in the reading direction, and `SPSurfaceAlignVerticalType`, `TOP` · `CENTER` · `BOTTOM`. They are the design system's own and drop the component, as `SPSurfaceAlignOrientationType` does, because any unit takes them. The prop keeps the unit's word, such as `mediaAlign`, `afterAlign`, `verticalAlignment` or `textAlign`, and no unit defines an alignment vocabulary of its own (`architecture-core.md`).
- **A unit or a prop follows one order: the construct in the book, then each stack, then the showcase** (`RULE.SUPPORT.SURFACE.043` · MUST · skill:spn-surface/design). Each step follows the one before it. A Figma library is optional: where a team keeps one, it is drawn from the construct beside the stacks, and no stack waits for it. A component that belongs to one app does not follow this order.
- **The order binds a Base unit and its props, which are the ones the book names. It does not bind a unit that a stack provides on its own** (`RULE.SUPPORT.SURFACE.082` · MUST · skill:spn-surface/design). The foundation does not drive such a unit, as `architecture-components.md` states. The stack builds it and states it in its own docs, and the showcase shows it marked as the stack's own. A stack's own unit that is to join the Base units takes the order from its first step.

**The design system's own vocabularies.** A yes-or-no prop takes no vocabulary. The default is the value shown with "when unset".

| Block | Prop | Values | Vocabulary |
| --- | --- | --- | --- |
| `DSAlert` · `DSToast` | `color` | `INFO` · `SUCCESS` · `WARNING` · `ERROR` | `SPSurfaceColorType`, limited to these four |
| `DSText` | `typography` | `HEADING_XXL5` to `HEADING_XXS` · `TITLE_XXL5` to `TITLE_XXS` · `CONTENT_XXL5` to `CONTENT_XXS` | `SPSurfaceTextTypographyType` |
| `DSLink` · `DSText` | `underline` | `SOLID` · `DOTTED` · `DASHED` | `DSTextUnderlineType` |
| `DSText` | `format` | `UPPERCASE` · `LOWERCASE` · `CAPITALIZE` | `SPSurfaceTextCaseType` |
| `DSText` | `family` | `TEXT` · `DISPLAY` · `CODE` | `SPSurfaceTextFamilyType` |
| `DSLink` · `DSText` · `DSIcon` | `tone` | `DEFAULT` · `QUIET` · `MUTED` · `SUBTLE` · `INVERSE` | `SPSurfaceLookToneType` |
| `DSImage`, `DSVideo` · `DSGallery`, the `image` prop of `DSImagePicker`, and the app's `transformImageUrl` handler | `ratio` (the frame's width over its height; `SQUARE` here is the 1:1 ratio, not the corners) | `ORIGINAL` · `WIDE` · `FILM` · `CLASSIC` · `SQUARE` · `PORTRAIT` · `TALL` · `STRIP` · `SHARE` · `CUSTOM` | `SPSurfaceMediaRatioType` |
| the same units | `shape` (the corners of the frame, never the aspect; the one type a mark's and an avatar's `shape` takes) | `CIRCLE` · `ROUNDED` · `SQUARE` | `SPSurfaceMarkShapeType` |
| `DSMark` · `DSAvatar` | `shape` (the outline of the background the icon, the symbol or the picture stands on; one type for both units) | `CIRCLE` · `ROUNDED` · `SQUARE`, `CIRCLE` when unset | `SPSurfaceMarkShapeType` |
| `DSImage`, the `image` prop of `DSImagePicker`, and the app's `transformImageUrl` handler | `widthStep` (a fixed width in pixels, in steps of 80; the prop `width` on `DSImage` is an open number) | `NONE`, and `LENGTH_80` to `LENGTH_1280` | `SPSurfaceSizeLengthType` |
| `DSInputOTP` | `digits` | `FOUR` · `SIX` | `SPSurfaceInputOTPDigitsType` |
| `DSIcon` · `DSMark` · `DSAvatar` · `DSAvatarGroup` | `scaleSize` (how large the block is drawn; an icon is 10 to 56 px, and a mark or an avatar is 24 to 96 px) | `XXS` · `XS` · `SM` · `MD` · `LG` · `XL` · `XXL` · `XXL2` to `XXL5`. Unset, the step that fits the block's `size`, and `MD` on `DSIcon` | `SPSurfaceSizeScaleType` |
| `DSDrawer` · `DSSheet` | `extent` | `XS` · `SM` · `MD` · `LG` · `XL` · `FIT`, `MD` when unset | `SPSurfaceOverlayExtentType` |
| `DSIcon` · `DSMark` · `DSButton` · `DSList.Item` | `motion` · `iconMotion` · `startIconMotion` · `endIconMotion` (how an icon moves when what holds it is hovered, pressed or open; it never moves on its own, and `architecture-components.md` says what each motion means) | `NUDGE_UP` · `NUDGE_DOWN` · `NUDGE_START` · `NUDGE_END` · `NUDGE_UP_START` · `NUDGE_UP_END` · `NUDGE_DOWN_START` · `NUDGE_DOWN_END` · `ZOOM_IN` · `ZOOM_OUT` · `FADE_IN` · `FADE_OUT` · `TURN_90` · `TURN_180` · `SPIN_ONCE` · `WIGGLE` · `LIFT`. Unset, the icon does not move | `SPSurfaceMediaIconMotionType` |
| `DSDialog` | `role` (what a screen reader is told the dialog is; it is not drawn) | `'dialog'` · `'alertdialog'`, `'dialog'` when unset | none |
| `DSItem` · `DSItemFacts` · `DSTabs` · `DSStepper` · `DSFeature` | `pageLevel` (the level of a page the block stands at: the page, a container, a widget, an inner part of a widget, a row, or a value inside another unit. On the item line it alone decides the type of the text, the size of a badge among the facts and the size of the picture. On the tabs it decides the look. On the stepper it decides the size: the indicator and the words. On the feature it decides the size of the title, the gaps, the box of a small picture and the buttons) | `PAGE` · `CONTAINER` · `WIDGET` · `GROUP` · `CONTENT` · `INLINE`. Unset, the level the header of a box gives, else `CONTENT` | `SPSurfacePageLevelType` |
| `DSItem` · `DSFeature` | `eyebrow` (the line over the title: one fact, drawn at the facts step of the level) | an `IDSItemFact`, in any of its forms, a `CUSTOM` fact included | `SPDataFactType` is the vocabulary of its form |
| `DSItem` · `DSFeature` | `factsPlacement` (where the line of facts stands against the words) | `AFTER_DESCRIPTION` · `AFTER_TITLE` · `FOOT` (at the item's foot under its picture and its words), `AFTER_DESCRIPTION` when unset | `SPSurfaceFactPlacementType` |
| `DSItem`, on a fact whose `mtype` is `TEXT` | `color` (the hue of the words of the fact; unset, the muted tone) | `DEFAULT` · `CUSTOM` · `PRIMARY` · `INFO` · `SUCCESS` · `WARNING` · `ERROR` | `SPSurfaceColorType` |
| `DSFeature` | `mediaAlign` (the two columns of a split, `END` or `START`, against each other when one is taller, and the words of a `BACKDROP` at its top, middle or bottom) | `START` · `CENTER` · `END`, `CENTER` in a split when unset | `SPSurfaceAlignCrossType` |
| `DSFeature` | `mediaPlacement` · `isMediaBesideItems` · `phoneMediaPlacement` (where the media stands against the words, whether it stands beside the items rather than the words, and where it then goes on a phone; `type` and `DSFeatureType` are gone) | `START` · `END` · `TOP` · `BOTTOM` · `BACKDROP`, a yes or no, and `BEFORE_ITEMS` · `AFTER_ITEMS`. Unset, the default of the level, and `BEFORE_ITEMS` on a phone | `SPSurfacePlacementMediaType` · `SPSurfaceFeatureMediaPhonePlacementType` |
| `DSFeature` | `textAlign` (how the text part lines up inside the place its type gives it: the words, the actions and a small picture, in the reading direction) | `START` · `CENTER` · `END`, `START` when unset | `SPSurfaceAlignHorizontalType` |
| `DSFeature` | `actionsPlacement` (where the actions stand against the items: after them, closing the feature, or before them, under the words) | `BEFORE_ITEMS` · `AFTER_ITEMS`, `AFTER_ITEMS` when unset | `SPSurfaceFeatureActionsPlacementType` |
| `IDSFeatureItemsProps`, on `DSFeature`'s `items` | `type` (how the items are drawn) | `GRID` · `LIST` · `STATS`, `GRID` when unset | `SPSurfaceFeatureItemsType` |
| `IDSFeatureItemsProps`, on `DSFeature`'s `items` | `numbered` (whether the numbers 1 to n stand before the titles of the items) | yes or no, no by default | none |
| `IDSFeatureItemsProps`, on `DSFeature`'s `items` | `orientation` (how every item stands; an item sets none of its own) | `HORIZONTAL` · `VERTICAL`. Unset, `VERTICAL` for `GRID` and `HORIZONTAL` for `LIST` | `SPSurfaceAlignOrientationType` |
| `DSList` · `DSList.Item` | `marker` (which mark each row starts with, with `start` for the first number of `NUMBER`; a row's own `marker` wins over the list's) | `NONE` · `BULLET` · `NUMBER` · `ARROW` · `CHECK` · `CROSS`, `NONE` when unset | `DSListMarkerType` |
| `DSList` | `columns` (how many columns the rows run in from the small screen width up; below it, one) | a whole number from 1 to 6, 1 when unset | none |
| `DSSectionContainer` | `color` (the fill of the section: the page's surface, the neutral hue or the brand) | `BASE` · `DEFAULT` · `PRIMARY`, `BASE` when unset | `SPSurfaceColorType` |
| `DSSectionContainer` | `strength` (how strong the fill of a hue is; `BASE` takes none) | `SUBTLE` · `QUIET` · `SOLID`, `SUBTLE` when unset | `SPSurfaceColorStrengthType` |
| `IDSGridColumns`, in `IDSGrid` on `DSFeatureGridSectionContainer` and `DSList`, and as `gridColumns` on every other unit that draws a grid | `desktop` · `tablet` · `mobile` (how many columns a grid stands in at each screen class; the live device picks one and nothing measures a width; all three required) | a whole number, 1 to 4 on the grid section, the feature's items and the data unit group, 1 to 6 elsewhere | none |
| `IDSGrid`, on `DSFeatureGridSectionContainer` and `DSList` · `IDSFeatureItemsProps`, on `DSFeature`'s `items` | `borderType` (the lines of a grid: none, lines between the cells, or lines between them and around the outside) | `NONE` · `GRID` · `EDGE`, `NONE` when unset, and `GRID` for a list of items | `DSGridBorderType` |
| `DSFeatureGridSectionContainer` · `DSDataTablePanelContainer` | `section` · `panel` (the props of the box the unit draws, a section or a panel, whole but what the unit decides: one attribute named after the box) | a named interface of the owner's props, `IDSFeatureGridSectionContainerSectionProps` · `IDSDataTablePanelContainerPanelProps` | none |
| `DSFeatureGridSectionContainer` | `heading` (the heading over the grid: the eyebrow, title, description, facts, actions and alignment of a feature) | a named interface of `IDSFeatureProps`' props, `IDSFeatureGridSectionContainerHeadingProps` | none |
| `DSPanelContainer` · `DSCard` · `DSFeature` · `DSCardWidget` · `DSQuote` · `DSBox` · `IDSFeatureItemsProps`, on `DSFeature`'s `items` | `look` (the paint of the frame in one prop: its fill, how strong the fill is, whether it is lifted, its border and its corners) | `IDSBoxLook`: `color` · `strength` · `isRaised` · `isBordered` · `isRounded`, `elevation` and `opacity`, each optional, a key left out taking the theme's | none |
| `DSFeature` | `lookParts` (the parts of the feature the look paints) | a list of `TEXT` · `MEDIA`. None when unset | `DSFeaturePartType` |
| `DSPanelContainer` · `DSCard` · `DSCardWidget` | `lookParts` (the parts of the box the look paints) | a list of `HEADER` · `CONTENT` · `FOOTER`. A panel's, from the theme's `container.panel` when unset; a card's and a card widget's, all three | `SPSurfaceBoxPartType` |
| `DSItem` · `DSFeature` | `afterNode` (the record's own extra after the words; art is `media` of the `CUSTOM` kind, data as on `DSItem`) | a node | none |
| `DSItem` · `DSFeature` | `afterPlacement` (where `afterNode` stands: under the words, or at the end of their line) | `BOTTOM` · `END`. An item's default is `END`, a feature's `BOTTOM` | `SPSurfaceItemAfterPlacementType` |
| `DSItem` | `mediaAlign` (where the picture stands against the text) | `TOP` · `CENTER` · `BOTTOM`, `CENTER` when unset | `SPSurfaceAlignVerticalType` |
| `DSItem` · `DSFeature` | `afterAlign` (where `afterNode` stands against the text at `END`: at the title's first line, in the middle of the text, or at the last line of the text) | `TOP` · `CENTER` · `BOTTOM`. Unset, a line keeps its node centred and a vertical item keeps it at the top end | `SPSurfaceAlignVerticalType` |
| A cell of `DSTable`, head or data | `verticalAlignment` (where the content of a cell sits when the row is taller than the content) | `TOP` · `CENTER` · `BOTTOM`, `CENTER` when unset | `SPSurfaceAlignVerticalType` |
| `DSFormatDateTime` · `DSFormatDate` | `type` (the form the date is written in: the date as it is, or how long ago in words) | `DEFAULT` · `AGO`, `DEFAULT` when unset | `DSFormatDateType` |
| `DSItem` | `mtype`, on the picture given to `media` (the kind of picture: a bare icon, a mark, an avatar, a group of avatars, or a block of the page's own) | `ICON` · `MARK` · `AVATAR` · `AVATAR_GROUP` · `CUSTOM` | `SPDataMediaType` |
| `DSItem` | `mtype`, on a fact of `facts` (the form the fact is given in) | `TEXT` · `BADGE` · `CUSTOM` | `SPDataFactType` |
| `DSRadio` · `DSRadioGroup` | `type` | `DEFAULT` · `BADGE` | `SPSurfaceRadioType` |
| `DSSkeleton` | `type` | `LINE` · `TEXT` · `LIST` · `CARD` · `FORM` · `TABLE` | `SPSurfaceFeedbackSkeletonType` |
| `DSButton` | `type` | `SUBMIT` · `BUTTON`, `BUTTON` when unset | `SPSurfaceButtonType` |
| `DSButtonGroup` · `DSToolbar` · `DSTabs` · `DSSeparator` · `DSStepper` | `orientation` | `HORIZONTAL` · `VERTICAL`, `HORIZONTAL` when unset | `SPSurfaceAlignOrientationType` |
| `DSButton` · `DSLink` · `DSMenubar` · `DSDropdownMenu` | `authzDenied` | `HIDE` · `DISABLE`, `HIDE` when unset | `SPSurfaceInteractionDeniedType` |
| `DSAccordion` · `DSAccordionGroup` · `DSCollapsible` | `indicatorPlacement` | `LEFT` · `RIGHT`, `LEFT` when unset | `SPSurfacePlacementHorizontalType` |
| `DSAccordion` · `DSAccordionGroup` · `DSCollapsible` | `indicatorExpandedIcon` · `indicatorCollapsedIcon` | an icon of the core's icons, `CHEVRON_UP` open and `CHEVRON_DOWN` closed when unset | `DSIconType` |
| `DSAddressView` | `layout` | `BLOCK` · `INLINE`, `BLOCK` when unset | `SPSurfaceAddressViewLayoutType` |
| `DSCodeView` | `language` | `PLAIN` · `JSON` · `JAVASCRIPT` · `TYPESCRIPT` · `JSX` · `TSX` · `HTML` · `CSS` · `SHELL`; unset or `PLAIN` draws no highlighting | `DSCodeLanguageType` |
| `DSCodeView` · `DSJSONView` · `DSJSONControl` | `mode` | `LIGHT` · `DARK`; unset, it follows the app theme | `SPSurfaceColorModeType` |
| `DSInput` | `type` | `TEXT` · `NUMBER` · `PASSWORD` · `EMAIL` · `TEL` · `COLOR`, `TEXT` when unset | `SPSurfaceInputType` |
| `DSInput` | `mode` (the keyboard a touch device offers) | `NONE` · `TEXT` · `DECIMAL` · `NUMERIC` · `TEL` · `SEARCH` · `EMAIL` · `URL`, `TEXT` when unset | `SPSurfaceInputModeType` |
| `DSTimePicker` | `type` (the clock; required) | `TWENTY_FOUR_HOUR` · `TWELVE_HOUR` | `SPSurfaceTimePickerType` |
| `DSDateTimePicker` | `timeFormat` (the clock of the time part) | `TWENTY_FOUR_HOUR` · `TWELVE_HOUR`, the clock of the app's time format when unset | `SPSurfaceTimePickerType` |
| `DSTimePicker` | `intervalMinutes` | `MIN_15` · `MIN_30` · `MIN_60`, `MIN_15` when unset | `SPSurfaceTimePickerIntervalType` |
| `DSDateTimePicker` | `minuteStep` (the values are numbers) | `15` · `30` · `60`, `15` when unset | `DSDateTimeMinuteStepType` |
| `DSImagePicker` | `mode` (required) | `VIEW` · `EDIT` | `SPSurfaceImagePickerModeType` |
| `DSAttachment` · `DSAttachmentMulti` | `acceptedFileTypes` (a list of these) | `TEXT` · `DOC` · `EXCEL` · `CSV` · `IMAGES` · `PDF` · `ZIP` | `IDSAttachmentType` |
| Every entry control | `validationType` | `ERROR`; unset, no error is drawn | `SPSurfaceEntryControlValidationType` |
| `DSToast` | `placement` | `TOP` · `BOTTOM` · `TOP_LEFT` · `TOP_RIGHT` · `BOTTOM_LEFT` · `BOTTOM_RIGHT`, `TOP_RIGHT` when unset | `SPSurfaceToastPlacementType` |
| `DSHScroll` | `arrowType` | `DEFAULT` · `OVERLAY`, `DEFAULT` when unset | `SPSurfaceScrollArrowType` |
| `DSTabs` | `type` | `LINE` · `SWITCH` · `PILL`, the look the `pageLevel` picks when unset | `SPSurfaceTabsType` |
| `DSTabs` | `color` | `BASE` · `DEFAULT` · `PRIMARY`, the theme's `layout.navigation.color` when unset | `SPSurfaceColorType` |
| `DSTabs` | `entry` | `FILL_SOLID` · `FILL_QUIET` · `FILL_SUBTLE` · `EDGE` · `TEXT`, the theme's `layout.navigation.entry` when unset | `SPSurfaceNavEntryLookType` |
| `DSTabs` | `isRaised` | yes or no, no by default: a soft shadow and no colour, on the switch's open tab, on the pill's bar, or on the open tab of either where it stands without a bar; the line ignores it | none |
| `DSStepper` | `type` | `NUMBER` · `ICON` · `DOT`, `NUMBER` when unset: the form of a step's indicator. `DOT` and not `BULLET`, because the `marker` of `DSList` already means a list's mark | `SPSurfaceStepperType` |
| `IDSStepperItem`, on `DSStepper`'s `items` | `taskState` | `IDLE` · `WORKING` · `DONE` · `FAILED`, four of the six values of the task state; unset, it follows from the step's place against the active step | `SPSurfaceFeedbackTaskStateType` |
| `DSScrollArea` | `direction` | `VERTICAL` · `HORIZONTAL` · `BOTH`, `VERTICAL` when unset | `SPSurfaceScrollDirectionType` |
| `DSDrawer` | `placement` | `LEFT` · `RIGHT` · `TOP` · `BOTTOM`, `BOTTOM` when unset | `DSDrawerPlacementType` |
| `DSSheet` | `placement` | `LEFT` · `RIGHT` · `TOP` · `BOTTOM`, `RIGHT` when unset | `DSSheetPlacementType` |
| `DSEntryOverlay` | `entrySize` (how much room the entry asks for: a dialog at `MD` for `SMALL`, a sheet at the right at `MD` for `MEDIUM`) | `SMALL` · `MEDIUM`. Required | `SPSurfaceEntrySizeType` |
| `DSPageFrameGroups` | `listColumn` (how wide the list's column is at a desktop, in its `width`) | `COMPACT` · `NARROW` · `WIDE`, `WIDE` when unset | `DS_COLUMN_WIDTH` (the design system's own list of column widths) |
| `DSPageFrameGroups` | `groupsColumn` (how wide the groups' column is at a desktop) | `COMPACT` · `NARROW` · `WIDE`, `COMPACT` when unset | `DS_COLUMN_WIDTH` |
| A unit of `units`, on `DSDataUnitGroup` | `span` (how many columns of the group the unit takes. A span wider than the columns of the device is cut to them) | a whole number, 1 to 4. 1 when unset | none |
| `DSPopover` · `DSHoverCard` · `DSTooltip` · `DSDropdownMenu` · `DSConfirmPopover` | `placement` (`DSPopover` requires it; the others open at `BOTTOM`, `TOP`, `BOTTOM_LEFT` and `BOTTOM_RIGHT` when unset, in that order) | `LEFT` · `RIGHT` · `TOP` · `BOTTOM` · `TOP_LEFT` · `TOP_RIGHT` · `BOTTOM_LEFT` · `BOTTOM_RIGHT` · `RIGHT_TOP` · `RIGHT_BOTTOM` · `LEFT_TOP` · `LEFT_BOTTOM` | `SPSurfacePlacementType` |
| `DSContextMenu` | `placement` | `LEFT` · `RIGHT`, `LEFT` when unset | `SPSurfacePlacementHorizontalType` |
| `DSPopover` | `trigger` | `HOVER` · `CLICK`, `HOVER` when unset | `SPSurfaceInteractionTriggerType` |
| `DSSticky` | `mode` (required) | `TOP` · `BOTTOM` | `SPSurfacePlacementVerticalType` |

**A block that draws itself by its place on a page takes `pageLevel` for that place, with the vocabulary `SPSurfacePageLevelType`** (`RULE.SUPPORT.SURFACE.113` · MUST · skill:spn-surface/design). The values are read from the top of the page down: `PAGE`, `CONTAINER`, `WIDGET`, `GROUP`, `CONTENT`, `INLINE`. `DSItem`, `DSItemFacts`, `DSTabs`, `DSStepper` and `DSFeature` take it, and a block takes no vocabulary of its own for its place on a page. `architecture-components.md` states what each level draws.

- A block of a table takes the prop of its row, with that row's values and vocabulary, and a yes-or-no prop never takes a vocabulary. A private part of a block takes the same name as the block it serves, as the item view of a radio and the dialog of an image picker do.
- `DSToast` takes the props of the alert, except `size`. On `DSDrawer` and `DSSheet`, `size` sets the padding alone and `extent` sets the reach; a panel that sets only `size` opens at the `MD` reach.
- A block keeps `size` where the prop picks one step of the density scale, whether it reads its own numbers from the step or takes fewer steps.

**The shared vocabularies of the platform.** The Support contract realizes them for code, and the book states the values for a designer.

| Block | Prop | Vocabulary | Values |
| --- | --- | --- | --- |
| `DSDatePicker` · `DSDateRangePicker` | `format` | `SPDateFormatType` | `US_STANDARD` · `EUROPEAN_STANDARD` · `EUROPEAN_DASH` · `ISO_8601` · `GERMAN_STANDARD` · `SHORT_MONTH` · `FULL_MONTH` |
| `DSFormatDate` · `DSFormatDateTime` | `dateFormat` | `SPDateFormatType` | the values of the row above |
| `DSFormatTime` · `DSFormatDateTime` | `timeFormat` | `SPTimeFormatType` | `HH_MM` · `HH_MM_SS` · `HH_MM_DAY_FORMAT` · `HH_MM_SS_DAY_FORMAT` |
| `DSFormatNumber` | `numberFormat` | `SPNumberFormatType` | `US_STANDARD` · `EUROPEAN_STANDARD` · `FRENCH_STANDARD` · `NO_SEPARATOR` · `INTEGER_COMMA` · `INTEGER_PLAIN` |
| `DSFormatCurrency` | `currencyCode` | `SPCurrencyCodeType` | `USD` · `EUR` · `GBP` · `INR` · `JPY` · `CAD` · `AUD` · `CHF` · `CNY` · `BRL` · `MXN` · `SEK` · `AED` · `SGD` |
| `DSAddressForm` | `format` | `SPDataAddressFormatType` | `DEFAULT` · `US` · `IN` · `UK`, or a partial address configuration in their place |

A format prop that is not set takes the person's preference from the app context. A time takes the app's time format, which the app context always holds, and a block falls back to none of its own. `DSAddressForm` derives its format from the selected country.

## The six layers — ✅

| Design-system layer | Holds | May use |
| --- | --- | --- |
| Core | the tokens, the vocabularies and the icons | nothing |
| Components | the smallest blocks, and the composites: blocks built from components for one task | core |
| Widgets | units placed beside others or in a sidebar | components and core |
| Containers | the containers | components and core |
| Layouts | the layout, and `DSSitePage`, the wrapper of a site's page | every layer before it |
| App | the root block `DSApp`, the app's contract and the theme | every layer before it |

A layer uses only the layers named before it, so the direction between two blocks is never an argument: the block in the later layer is the one that depends. The vocabulary is `CORE` · `COMPONENTS` · `WIDGETS` · `CONTAINERS` · `LAYOUTS` · `APP`.

**App is the last layer, so no block of another layer uses the root block.** A block reads what the root block hands down from where it sits (`architecture-app.md`). Reading a setting that was handed down is not using the block that handed it. In a web package, each layer is one folder of the `ui` taxonomy: the root block, its boot and its managers stand in the folder of the app layer.

## A name says its layer — ✅

A suffix names where a unit is placed: `App`, `Layout`, `Page`, `Container` and `Widget`. A component carries none, and a composite is a component.

| Where the unit is placed | Its name ends in | Example |
| --- | --- | --- |
| Nowhere in particular: a component, a composite included | no word | `DSButton` · `DSTable` · `DSDataTable` · `DSDataFilters` · `DSFeature` |
| Beside others, or in a sidebar, inside a container or not | `Widget` | `DSCardWidget` |
| Around a part of a page | `Container`, with the box it draws before it when it draws one | `DSPanelContainer` · `DSDataTablePanelContainer` · `DSSectionContainer` · `DSFeatureGridSectionContainer` |
| Around a page, with its navigation | `Layout` | `DSLayout` |
| Around a whole page, framing it and nothing else | `Page` | `DSSitePage` |
| Around an app | `App` | `DSApp` |

- **A suffix MUST name where a unit is placed: `App`, `Layout`, `Page`, `Container` or `Widget`** (`RULE.SUPPORT.SURFACE.229` · MUST · skill:spn-surface/design). A reader then tells where a block stands from its name alone, in the book, in the design library and in every stack. `Page` is for a unit that frames a whole page and draws no layout of its own: `DSSitePage`, which marks a site's page, with `DSSiteLayout` kept as a deprecated alias.
- **The word before `Container` MUST name the box the unit draws, and the unit MUST be written in place of that box** (`RULE.SUPPORT.SURFACE.267` · MUST · skill:spn-surface/design). A `…PanelContainer` stands where a panel may, and a `…SectionContainer` where a section may. There is no `DSCardContainer`, `DSFeatureContainer` or `DSFeatureSectionContainer`. `architecture-containers.md` states the rule and the props it carries.
- **A component MUST take no such word.** A composite is placed nowhere in particular, so it is a component and takes none: a data table is `DSDataTable`, never a widget by name.
- **No block MAY carry a letter for its layer before its name.** A letter before the name was the only mark of its kind in the design system, and a reader had to be told what it stood for.
- **A name that belongs to a block MUST keep the block's whole name first, and its own word follows.** This holds for a config, a vocabulary, an item and a private part. The table below gives the names that belong to the core composites and the core widget.
- **A unit that a stack provides on its own MUST follow the same rule**, because it keeps every rule of the book that a Base unit keeps (`architecture-components.md`).

**`DSPage*` names the units that work across a page's content, and a `DSPageFrame*` unit places a page's parts in slots and draws no box and no navigation** (`RULE.SUPPORT.SURFACE.613` · MUST · skill:spn-surface/design). They are of three kinds: `DSPageHead`, the head of a page that stands in no box; a page setting, which gives one page-wide value to what it holds, as `DSPageCategory` does, and `DSPageLevel`, which gives a box's parts their level; and a **page frame**, which folds its parts by screen class and holds no data, so a reader tells a unit that arranges a page from one that draws a box. A page frame is its own term and is no panel's frame. Two are built: `DSPageFrameGroups`, the groups, the list and the detail, which with no groups is a list beside a detail; and `DSPageFrameAside`, a main part beside an aside, for a record and what belongs to it. Three more are reserved and unbuilt until a page needs one:

| Reserved name | Its slots | The app page kind it serves |
| --- | --- | --- |
| `DSPageFramePreview` | editor, preview | `RECORD_ENTRY` with its `WITH_PREVIEW` case |
| `DSPageFrameSteps` | steps, step | an entry in steps |
| `DSPageFrameCompare` | items side by side | `SETUP_COMPARE` |

| Belongs to | What it is | Its name |
| --- | --- | --- |
| `DSDataTable` | its settings | `IDSDataTableConfig` |
| `DSDataTable` | the vocabulary of its layouts | `SPSurfaceDataTableLayoutType` |
| `DSDataTable` | its private part for the empty state, in the design library | `.DSDataTableEmpty` |
| `DSDataFilters` | its props | `IDSDataFiltersProps` |
| `DSDataFilters` | a filter's kind, and its look | the contract's `SPDataFilterType` and `SPDataControlType`; no vocabulary of its own |
| `DSCardWidget` | its settings | `IDSCardWidgetProps` |
| `DSCardWidget` | the vocabulary of the kinds of part | `SPSurfaceCardWidgetGroupType` |
| `DSCardWidget` | the shape every part shares, and the shape of each kind of part | `IDSCardWidgetPartBase`, with `IDSCardWidgetPartItems`, `IDSCardWidgetPartList` and `IDSCardWidgetPartFree` |
| `DSCardWidget` | an item of an `ITEMS` part, and a row of a `LIST` part | `IDSCardWidgetItem` and `IDSCardWidgetRow` |
| `DSFeature` | its props | `IDSFeatureProps` |
| `DSFeature` | the vocabulary of its forms, of the ways it draws its items, of where its actions stand, and of the parts its frame holds | `SPSurfacePlacementMediaType`, `SPSurfaceFeatureItemsType`, `SPSurfaceFeatureActionsPlacementType` and `DSFeaturePartType` |
| `DSFeature` | an action, and an item | `IDSFeatureAction` and `IDSFeatureItem` |
| `DSFeatureGridSectionContainer` | its props, and the interface of each group | `IDSFeatureGridSectionContainerProps`, with `IDSFeatureGridSectionContainerSectionProps` and `IDSFeatureGridSectionContainerHeadingProps` |
| `DSDataTablePanelContainer` | its props, its metadata, and the panel it draws | `IDSDataTablePanelContainerProps`, `IDSDataTablePanelContainerMetadata` and `IDSDataTablePanelContainerPanelProps` |

`DSAnchorContainer` is a component of Utility, and its name ends in `Container` today. The name has not been ruled on, so it stays as it is.

## The units that draw data and content are named by family — ✅

A family's units begin with the family's word, and each draws contract data through its own prepare function. A family that draws one subject of the contract whole, across several layers, is kept as a **package**: its units sit together, in the layers they belong to. A family with no package holds Base units.

| Family | Its units | What it draws | Package |
| --- | --- | --- | --- |
| `DSData*` | `DSDataForm` · `DSDataTable` · `DSDataUnit` · `DSDataUnitGroup` · `DSDataField…` | a record's fields, as a form, a table, a labelled value | Data, for `DSDataForm`, `DSDataFieldForm` and the builders `DSDataFieldBuilder`, `DSDataFieldDefinitionBuilder`, `DSDataFilterBuilder` and `DSDataRecordSchemaBuilder`; `DSDataTable`, `DSDataUnit` and `DSDataUnitGroup` are Base |
| `DSDataFilters` | one unit | the filters of a page or of a widget; it is the one filter unit | — |
| `DSChart*` | `DSChart` · `DSChartSparkline` · `DSChartTooltip` | a plot, a pie, a funnel, a heatmap, a treemap, a sunburst, a breakdown, a list or a pivot, and a custom chart by a registered renderer; a small line of a series; the box over a point | — |
| `DSAnalytics*` | `DSAnalyticsStat` · `DSAnalyticsWidget` · `DSAnalyticsBlocks` · `DSAnalyticsBlock` · `DSAnalyticsBlock<Kind>` · `DSAnalyticsPage` | the contract's analytics: one figure with its change and target, a card for blocks, the seam below which blocks ask for their answers, one block by its kind, the drawer of each of the ten kinds, and a whole page | Analytics |
| `DSContent*` | `DSContentBlock` · `DSContentBlocks` · `DSContentBlock<Kind>` · `DSContentRail` · `DSContentPage` | the contract's content: its blocks, the drawer of each of the 36 kinds, the registry of an app's own drawers, its rail of sections, its page; a drawer is named by its kind in capitals but for `JSON` and `HTML`; its code blocks are drawn by `DSCodeView`, `DSDiffView`, `DSCommandView` and `DSTreeView`, and its recording by `DSAudio`; the three Surface kinds, `SURFACE_UNIT`, `SURFACE_SCREEN` and `SURFACE_TREE`, are drawn by `DSContentBlockSurfaceUnit`, `DSContentBlockSurfaceScreen` and `DSContentBlockSurfaceTree` | Content |
| `DSArtifact*` | `DSArtifactSite` · `DSArtifactSitePage` · `DSArtifact<Thing>Container` · `DSArtifact<Name>Widget` · `DSArtifactWorkstream<Name>Container` · an item and a feature for each record | an artifact site: `DSArtifactSite` draws every site as a single-page app, a page only places units, and every section of a page is a container named `DSArtifact<Thing>Container` with no `Section` in the name (intro, lead, concept, doors, shelf, authors, contact, closing, marketing, pager, related and article). A page, a release, a category, an author, a workstream and an arc are each an item line and a feature, such as `DSArtifactPageFeature`; a workstream's units are `DSArtifactWorkstreamList`, `DSArtifactArcList`, `DSArtifactWorkstreamStatusBar` and `DSArtifactRowProgress`; the question card is the component `DSArtifactQuestionCard` with its stack, the container `DSArtifactWorkstreamQuestionsContainer`; the pager is the component `DSArtifactPager`; the widgets kept are `DSArtifactCategoryPagesWidget`, `DSArtifactPageCardWidget` and `DSArtifactSubscribeWidget`; and a goal is the container `DSArtifactGoalContainer`. A Widget is a Widget only if it is built on `DSCardWidget`; a unit built on `DSCard` is a component with a `Card` suffix; lists and bars are components named `…List` and `…Bar`; no alias stands anywhere. A tag is data drawn inline, as a badge in a page's facts, with no unit of its own | Artifacts |
| `ArtifactSiteApp` | one app root | the hosted app's root, with no `DS` prefix: an app around `DSArtifactSite` at `/` that serves one site on a subdomain of its own | Artifacts, under Shared |
| `DSSurfaceTree` | `DSSurfaceTree` · `DSSurfaceUnits` | a surface tree: the five built-in units itself and a unit not built yet as a planned box, taking `tree` and `showNotes`; a package's units are drawn only through the `DSSurfaceUnits` registry an app sets once at its root | — (Base) |
| `DSLogoBadge` | one unit | another owner's mark, such as a store, a payment network or a certification; it stands in for `DSStoreBadge`, `DSPaymentMark` and `DSCertificationBadge` | — |
| `DSFormat*` | `DSFormatNumber` · `DSFormatCurrency` · `DSFormatDate` · `DSFormatTime` · `DSFormatDateTime` · `DSFormatBytes` · `DSFormatDuration` · `DSFormatQuantity` · `DSFormatNumberUnit` | a value by its formatter; the unit formatter `DSFormatUnit` becomes `DSFormatNumberUnit` | — |

**A package keeps the layers and adds none, and so does a pack.** Each of its units is an app, a page, a container, a widget or a component, named by its layer's suffix and held to that layer's rules, so a package is a way to find a subject's units together and never a seventh layer. A package uses only the packages before it (a content page draws an analytics block, and an artifact page draws a content page), and Base never uses a package. A pack uses its package's layers and never a sibling pack. Each stack keeps a package in a folder of its own, and the showcase gives it its own sidebar.

## The names of Surface — ✅

The surface domain sets ten names of its own, and each is built under the same rule as every other: the book states it once, and the design library and every stack build under it. Eight are vocabularies, one is the catalogue, and one is the spec of a design language.

| Name | What it says | Values |
| --- | --- | --- |
| `SPSurfaceCategoryType` | which surface a thing is, by what it is for and who it is for | `MARKETING` · `MARKETPLACE` · `RESOURCES` · `DASHBOARD` · `PORTAL` |
| `SPSurfaceFamilyType` | whether a person reads the surface or works in it | `SITE` (`MARKETING`, `MARKETPLACE`, `RESOURCES`) · `APP` (`DASHBOARD`, `PORTAL`) |
| `SPSurfacePersonType` | who a category is for | `VISITOR` · `LEARNER` · `SEEKER` · `TEAM` · `INDIVIDUAL` |
| `SPSurfaceGroupType` | the three groups the parts of a category stand in | `SHARED` · `STRUCTURE` · `STYLE` |
| `SPSurfacePartType` | one of the twelve parts, read as its group and its code, because `MOTION` stands in two groups | Shared: `BRAND` · `DRAWING` · `MOTION` · `VOICE`. Structure: `LAYOUTS` · `PAGES` · `CONTAINERS` · `WIDGETS`. Style: `THEME` · `MEDIA` · `MOTION` · `WORDS` |
| `SPSurfaceLanguageSourceType` | who fills a part in a design language. It takes the language's own prefix, as `SPSurfaceLanguage` does, because `SPSurfaceLibrarySourceType` already names a snapshot's source in the contract | `OWN` · `INHERITED` · `NONE` |
| `SPSurfaceItemStateType` | where a kind stands in a design language | `CORE` · `PICKED` · `INHERITED` · `CUSTOMISED` · `NEW` · `NOT_USED` |
| `SPSurfacePlatformType` | where a surface runs | `WEB` · `NATIVE` |
| `SPSurfaceCatalogue` | the kinds the foundation defines and a language can extend: a version, and for each category and each part its kinds | no vocabulary: a structure, drawn in the Surface Catalogue |
| `SPSurfaceLanguage` | a design language, holding only its own decisions | no vocabulary: a structure, stated in the Design Language |

**A page kind's code is the name a reader sees in a site's navigation, in capitals, with no `PAGE` suffix.** A code opens with the set the page belongs to, such as `MAIN_`, `BLOG_` or `MARKET_`. The home is `MAIN_HOME`, and a topic is `MAIN_TOPIC`. The suffixed names, such as `SITE_HOME` and `CONTACT_PAGE`, are not used. A name of two words keeps an underscore, as `MAIN_GROUP` does. A title in a site's navigation, such as Privacy or Terms, names a page of a kind and never a kind. `site-patterns.md` lists each kind with its code.

## The closed lists are the contract's

**Every closed list a Surface chapter names is the contract's, placed by the rule of the states folder, and each stack uses it by that name** (`RULE.SUPPORT.SURFACE.650` · MUST · skill:spn-surface/design). A choice of how a thing is drawn is an `SPSurface…` list in the contract's `common/surface/`; a data shape and the list that tells its kinds apart are data's, in `common/data/`, such as `SPDataFactType`, `SPDataMediaType` and `SPDataNavEntryType`. The design system declares no list the contract already holds and re-exports none, so there is one list and never two that drift. A list a stack states for itself is a vocabulary of the design system's own, `DS<Component><Word>Type`.

**A state is drawn by its look, and a status stays its entity's own** (`RULE.SUPPORT.SURFACE.657` · GUIDE). A shared state has one picture on every block, and a record's status, such as the stage of an application, is the entity's and is never drawn from a Surface list of its own. Proposed; the look a state carries is not stated further yet.

## The kinds of prop — ✅

Every prop of a block has one kind, and the kind says where the prop lives. The example is a button.

| Kind of prop | On a button | Where it lives |
| --- | --- | --- |
| A choice between drawn alternatives | `variant` · `size` | named in the book, drawn in the design library as a property of the set |
| A hue | `color` | named in the book, drawn in the library as a variable mode |
| A trait that is on or off | `fullWidth` | named in the book, drawn in the library as a yes-or-no property, shown by one case |
| A state the caller sets | `disabled` · `loading` | named in the book, drawn in the library as a property |
| Content | `label` · `startIcon` · `endIcon` | named in the book, drawn in the library as a text or a part a designer swaps |
| What happens, and not what is drawn | `anchor` | the book, in words |
| The permission gate | `permissions` · `enablements` · `authzDenied` | the book, in words |
| Something only one platform needs | `type` · `ariaLabel` · `testData` | that platform |

The book names every prop of the first five kinds, and the library draws the ones a person can see.

## A declared prop and a shown state — ✅

A property of the design library is a declared prop, which has the prop's own name and is the same prop on every stack, or a shown state, such as hover, focus, pressed, a select open or closed, or a field empty or filled, which is a property in the library so both pictures exist and has no prop in code, because the platform produces the state itself. The description of each block in the library lists which of its properties are shown states, so a design read back to code never gains a prop that no platform has. A shown state is stated for each platform that has it, because a touch screen has no hover.

## A hook names its context — ✅

A hook of the design system reads as `useDS`, then the context, then the value (`RULE.SUPPORT.APPS.154` · MUST · skill:spn-apps/implement). Each context has one hook that returns it whole, and its name ends in `Context`; a context has a hook of one value where that value is resolved against the block's own prop, which are the size and the frame setting. The rule binds a hook whose value comes from one context; a hook that reads several contexts, or none, is named for what it does, as `useServiceExecutor` is.

| Context | What it holds | The hook that returns it whole | Its other hooks |
| --- | --- | --- | --- |
| `DSContext` | the theme, the device, the navigation seam and the media seam | `useDSContext` | none |
| `DSAppContext` | the app, the person's permissions and preferences, and the translate seam | `useDSAppContext` | `useDSAppAuthz` · `useDSAppTestData` |
| `DSSizeContext` | the size a box or a composite set below the root, for one part of the tree | `useDSSize` | none |
| `DSPageLevelContext` | the level of a box, the part of it a block stands in, and whether the part is `flush` | `useDSPageLevelContext` | none |
| `DSOverlayContext` | the overlay seam | `useDSOverlayContext` | `useDSOverlayConfirm` |

`DSContext` is the context of the design system itself and carries no word of its own, so its hook is `useDSContext`. `useDSSize` returns the nearest size a box or a composite gave, else the theme's, and a block's own `size` wins over it. `useDSAppAuthz` returns the permission check, `useDSAppTestData` the test attributes and `useDSOverlayConfirm` the confirm dialog.

## Each shared state has one picture — ✅

A block drawn from data is a host and an item: one item serves every host that takes one data shape, and a host whose data differs declares its own item (stated further in `architecture-components.md`). Each shared state has one picture, on every block and on every platform, chosen on the first component that has it. Selected has one picture for each kind of entry: the chosen option of a select or of a menu draws a check at its end; a chosen row of a list, the row with `selected`, draws a fill of the soft step of the primary role across the row, and no check; an entry that is no row — a bar entry, the current page of a pager, a tab, a day of a calendar, an item of the layout's navigation — has no room for a check, and draws a fill of the primary role with its label in that role. A breadcrumb is the one trail that is not a bar of entries: its current page is the last crumb, and draws plain text in a stronger weight than the links before it, is not a link, and draws no fill. Every block that takes the key draws the focus picture, including a tab, an entry of a menubar or a breadcrumb, and the header of an accordion or a collapsible. No block takes the key and shows nothing. The picture shows when a person reaches the block with the keyboard, and not after a click with a pointer, and a picture that shows is whole: neither the box of the block nor a neighbour cuts it.

## Boundary

This ref states which three props mean one thing everywhere, which of the two sizes a block takes, what kind every other prop is, which props take a vocabulary and with which values, which six layers a block is built from, which suffix of a name says where a unit is placed, and which seven states share one picture. It stops at giving any of them a value — that is `architecture-core.md`. It does not say which blocks exist — that is `architecture-components.md`.

## Binds

| Rule | What it decides |
| --- | --- |
| `RULE.SUPPORT.APPS.140` | the book names every block, prop and token of the design system, and every stack uses that name |
| `RULE.SUPPORT.APPS.143` | `variant` names the surface treatment, `color` the hue and `size` the density step, on every block and every platform |
| `RULE.SUPPORT.SURFACE.229` | a suffix names where a unit is placed (`App`, `Layout`, `Page`, `Container`, `Widget`); a component, a composite included, takes none, and no block carries a letter for its layer before its name |
| `RULE.SUPPORT.SURFACE.668` | the data and content units are named by family: `DSData*`, `DSChart*`, `DSAnalytics*`, `DSContent*`, `DSSurfaceTree`, `DSLogoBadge` and `DSFormat*` |
| `RULE.SUPPORT.SURFACE.100` | `size` says how dense a control is and `scaleSize` how large a thing that is shown is drawn; the icon, the mark, the avatar and the avatar group take `scaleSize` |
| `RULE.SUPPORT.SURFACE.267` | the word before `Container` names the box a unit draws and is written in place of, so a `…PanelContainer` stands where a panel may and a `…SectionContainer` where a section may |
| `RULE.SUPPORT.SURFACE.113` | the item line and the tabs take `pageLevel`, with the one vocabulary `SPSurfacePageLevelType`, and the item line has no size |
| `RULE.SUPPORT.SURFACE.154` | the values of `variant` are named by their strength and read from the strongest to the faintest, and every variant of every hue, and of a colour the page chooses, keeps its text readable |
| `RULE.SUPPORT.SURFACE.007` | the five values of `size` are read smallest to largest, `XS` to `XL`, wherever they are listed, and `SM` is the default size a theme sets |
| `RULE.SUPPORT.SURFACE.298` | a token has one name, the book's, in small letters with dashes, and each stack spells it by one fixed rule of its language |
| `RULE.SUPPORT.SURFACE.009` | `CUSTOM` is a value of `color` on every stack, and the one named way a page sets a colour outside the theme |
| `RULE.SUPPORT.SURFACE.040` | a prop whose values are a vocabulary is stated in the book with its values |
| `RULE.SUPPORT.SURFACE.041` | the design library carries such a prop, and every stack takes it, under the same name and the same values |
| `RULE.SUPPORT.SURFACE.042` | a vocabulary is the design system's own or a shared one of the platform, and a shared one is realized once in the Support contract |
| `RULE.SUPPORT.SURFACE.249` | an alignment takes `SPSurfaceAlignHorizontalType` or `SPSurfaceAlignVerticalType` on any unit, and no unit defines an alignment vocabulary of its own |
| `RULE.SUPPORT.SURFACE.043` | a unit or a prop follows the order construct, each stack, showcase, with a Figma library optional and drawn beside the stacks |
| `RULE.SUPPORT.SURFACE.082` | that order binds the Base units, and not a unit that a stack provides on its own |
| `RULE.SUPPORT.SURFACE.650` | every closed list a Surface chapter names is the contract's, placed by the rule of the states folder, and each stack uses it by that name |
| `RULE.SUPPORT.SURFACE.657` | a state is drawn by its look and a status stays its entity's own (a guide, proposed) |
| `RULE.SUPPORT.SURFACE.215` | the row of tabs takes `isRaised` with no default and reads no card look |
| `RULE.SUPPORT.APPS.152` | a block reads role tokens for its own look, and `CUSTOM` is the one named way a page goes outside them |
| `RULE.SUPPORT.SURFACE.098` | a block's name says its layer by its last word, and no block carries a letter for its layer before its name |
| `RULE.SUPPORT.SURFACE.613` | `DSPage*` names the units that work across a page's content: the head of a page that stands in no box, `DSPageHead`; page settings, which give one page-wide value; and page frames, `DSPageFrame*`, which place a page's parts in slots, fold them by screen class and draw no box and no navigation; two page frames are built and three more are reserved and unbuilt |
| `RULE.SUPPORT.APPS.145` | the design system has the layers core, components, widgets, containers, layouts and app, on every stack, and a layer uses only the layers named before it |
| `RULE.SUPPORT.APPS.154` | a hook of the design system names the context its value comes from |
| `RULE.SUPPORT.APPS.142` | each shared state of a control has one picture, chosen in the design library on the first component that has it |
| `RULE.SUPPORT.APPS.157` | selected has one picture for each kind of entry |

## Proof

No check reads a page against these rules yet. A review applies them by reading the page and by running each task.
