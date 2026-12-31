<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/02-constructs/02-support/03-surface/02-architecture/05-layouts.md",
        "seen": "b6c7715c"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/02-support/03-surface/02-architecture/05-layouts/",
        "seen": "c500c687"
      }
    ]
  }
}
-->

# Layouts — How a Page Is Framed

Source of truth: the foundation's Layouts construct (`docs/02-constructs/02-support/03-surface/02-architecture/05-layouts.md`) and its capability chapters (`docs/04-capabilities/02-support/03-surface/02-architecture/05-layouts/`). Layouts is the tenth of sixteen Surface constructs.

Read this before you choose a layout for an app, or before you build or draw a layout type on a new stack. A layout owns the navigation and the content of a page, and nothing inside the content. A page chooses its layout, and no rule restricts where the page places a block in the content. The layout types are `RAIL`, `DOCK`, `TOPNAV` and `CANVAS`, the body alone. A layout builds its navigation from the navigation units, fills places named by where they stand, and alone reads the theme. Each layout also marks the place a section reaches, so a section's fill stops at the navigation in an app and runs to the window's edges on a site. A part of a page that runs from edge to edge is a section, and the layout has no flush for it. A layout names no routing library.

## Terms

| Term | What it means |
| --- | --- |
| Layout | the block that frames a page: the navigation and the content it hands to the page |
| Layout type | `SPSurfaceLayoutType` — `RAIL` · `DOCK` · `TOPNAV` · `CANVAS` |
| Body | the part of a layout that is the whole window: the fill behind everything, and the box every other part stands in, by its width |
| Navigation | the part of a layout that moves a person around the app: the entries, `startNode`, `actionsNode` and `endNode`, with its own fill, line and shadow |
| Content | the part of a layout the page's children stand in, with its own fill, line and shadow |
| Attached | `attached` — a part meets the window's edge; not attached, it floats, the layout's space in, as a rounded container |
| Sticky | `sticky` — the top bar stays in the window while the page scrolls |
| Bordered · Raised | `isBordered` · `isRaised` — a part draws a line at its edges · a part draws a shadow |
| Layout space | `--layout-space` — the one spacing of a layout, from the device and the theme's size: the page's padding and every gap between its parts |
| Place | where a layout puts what a page gives it, named by where it stands: `startNode`, `endNode`, `actionsNode`, `notice`, `header` and `footer` |
| Bar width | `barWidth` — how wide the bar's items stand in a top nav and a dock: the body's width where it is left out, and wider where it says so |
| Place of a section | the element a section reaches the edges of, which the layout marks: the window, the header, the footer or the content part |
| Entry kind | `SPSurfaceNavEntryLookType` — `FILL_SOLID` · `FILL_QUIET` · `FILL_SUBTLE` · `EDGE` · `TEXT` |

The layout look of a theme reads the layout width, the entry kind and the opacity of the navigation, and nothing else. They are typed in the contract's theme state, so a theme can never hand a layout a pixel width or a blur: it picks a step, and the layout decides what the step measures.

## The types — 🔮

| Layout type | The navigation | What it is for |
| --- | --- | --- |
| `RAIL` | a sidebar at the side, with a fixed head and foot, which a person opens and shuts to icons | an app a person works in, with many sections: an admin console, the platform; a RESOURCES site whose pages run in groups of several levels |
| `DOCK` | a bar across the top, and the entries in a column beside one page | one person's or one thing's settings: a profile, an account, set inside another frame; used by DASHBOARD and PORTAL |
| `TOPNAV` | a bar across the top, with the content below it | a website, with the few entries that fit on one line: MARKETING, a shallow RESOURCES site, a MARKETPLACE, or PORTAL |
| `CANVAS` | none: the body alone | a landing page, a sign-in, an app that cannot start, or a tool that fills the window |

Which layouts each surface category may use is the Layouts part of its category in the Surface Catalogue, and a design language picks among them: `RAIL` and `DOCK` serve DASHBOARD or RESOURCES and DASHBOARD or PORTAL, `TOPNAV` serves MARKETING, MARKETPLACE, RESOURCES and PORTAL, and `CANVAS` serves MARKETING, DASHBOARD and PORTAL.

**The library draws `DSLayout`** from its props table and its samples block (`architecture-components.md`, *The page model*). Its showcase layout is Full screen, so each cell is a whole screen at the width of a device. As its usage it draws a workspace's dashboard in the type `RAIL`, on a desktop window. A layout has no page of its own for a sizing: it has Overview, Main, Playground, one page for each value of `config.mtype` (`RAIL`, `DOCK`, `TOPNAV`, `CANVAS`), each holding Main's sections with that type fixed and its tabs from the unit's `types` list, and Screens. The one state it lists is Open, `open`, on the rail, which is shut at rest. On the web a type page adds a row of controls so a developer can try a look on every tab; the library draws none. `DSSitePage` is the layout's second unit, a wrapper that draws nothing of its own, with the pages Overview, Main and Playground.

- **A layout is chosen by the job of the app, as the table says, and not by how it looks** (`RULE.SUPPORT.SURFACE.206` · GUIDE). The page chooses its layout, and the theme does not. One app may hold two: an admin app in `RAIL` signs a person in on `CANVAS` and opens their profile in `DOCK`.

A layout names no routing library — it moves between pages through the navigation seam, and the app's own router decides which page a route shows. The layout type is not a choice of the theme: every theme works with every layout.

## The three parts — 🔮

> **Planned.** The bar's width, the navigation at every size, the header in the body's box and the place a section reaches are design, and no stack builds them yet. The library is owed.

A layout has three parts for its look, whatever its type. Each part owns one thing, and the theme styles the three through its layout look, which `architecture-app.md` states field by field.

| Part | What it owns | Taken by |
| --- | --- | --- |
| Body | the fill behind everything, and the box every other part stands in, by its width | every type, and `CANVAS` alone |
| Navigation | its fill, its line, its shadow, whether it meets the window's edge, and whether the top bar stays while the page scrolls | `RAIL` · `DOCK` · `TOPNAV` |
| Content | its fill, its line, its shadow, and whether it is a box at the body's width that meets the navigation | `RAIL` · `DOCK` · `TOPNAV` |

- **A layout MUST have three parts, the body, the navigation and the content, and each MUST own only what the table gives it** (`RULE.SUPPORT.SURFACE.200` · MUST · skill:spn-surface/design). The width and the fill behind everything are the body's, and the content owns nothing inside its area (`RULE.SUPPORT.APPS.146` · MUST · skill:spn-apps/implement).
- **Each part that draws a fill MUST give its surface** (`RULE.SUPPORT.SURFACE.199` · MUST · skill:spn-surface/design): the body for what stands straight on it, the navigation for its entries, and the content for the page.
- **The page's fill is `page-fill`, and the colour of the body sets it** (`RULE.SUPPORT.APPS.160` · MUST · skill:spn-apps/implement) (`RULE.SUPPORT.SURFACE.200` · MUST · skill:spn-surface/design). The default theme's body colour is `BASE`, so the page is white in light and 0.22 in dark under a navigation of `DEFAULT` at `SUBTLE`. Nothing works the colour out from the containers. That no page and no story sets a fill of its own is advice.
- **A navigation's colour stays in the navigation** (`RULE.SUPPORT.SURFACE.226` · MUST · skill:spn-surface/design). The bar, the rail, the dock's column and the phone's bar and drawer carry the navigation's surface; the body and the content each carry their own, `BASE` by default or the theme's colour, so a tile, a card or a text box in the page never takes the navigation's tint. A unit in the navigation, such as an item card in the rail, may take the navigation's tint; a unit in the content takes the content's.
- **The content MUST fill from its own colour and strength**, `BASE` where the app left it out. Its `isBordered` and `isRaised` are its own: they follow neither the navigation's nor each other's.
- **A layout MUST draw its three parts by the layout look of the theme, and the theme holds no setting for one layout type** (`RULE.SUPPORT.SURFACE.139` · MUST · skill:spn-surface/design). A field the app left out holds the default theme's value, so a layout keeps no fallback of its own (`RULE.SUPPORT.SURFACE.161` · MUST · skill:spn-surface/design). With no choice at all, `RAIL`, `DOCK` and `TOPNAV` draw a white page, a navigation of the neutral hue at `SUBTLE` with a line and a shadow that meets the window, the open entry `FILL_SUBTLE`, and the content flat, at the whole width.
- **The three parts take one surface scale**: a colour and a strength give the same fill on every part, so contrast between parts is a choice of values. The default sets the navigation (`DEFAULT` at `SUBTLE`) apart from a `BASE` body and content; a body one step stronger than the parts on it makes floating parts stand out; the same pair on two parts makes them one; all at `BASE` with floating on reads only through borders and shadows.
- **A look comes from the theme, and a page's config changes it field by field** (`RULE.SUPPORT.SURFACE.156` · MUST · skill:spn-surface/design). The layouts alone read the theme and hand each look down: the navigation goes to its bar as `look`, and the bar hands it to its list. A config gives `body`, and for `RAIL`, `DOCK` and `TOPNAV` also `navigation` and `content`; `CANVAS` takes the body alone and refuses the others by its `mtype`. What an app chooses once sits in the theme, and what the code supplies sits in the config.
- **The navigation holds no colour of its own: each part of its look points at a token** (`RULE.SUPPORT.SURFACE.163` · MUST · skill:spn-surface/design).

## The width, on the body — 🔮

- **The width is the body's, and the navigation and the content stand in its box** (`RULE.SUPPORT.SURFACE.158` · MUST · skill:spn-surface/design) (`RULE.SUPPORT.SURFACE.200` · MUST · skill:spn-surface/design). The box is the width, centred. `width` takes five steps, and `maxWidth` stays for a page whose width no step names. The theme gives every app `FULL`. A width only bounds: on a screen narrower than its step, the box is the screen less the layout's space.

| Width | At most | What it fits |
| --- | --- | --- |
| `NARROW` | 768 px | a page to read: an article, a sign-in, a single form |
| `MEDIUM` | 1024 px | settings and profile pages, a form with a side column |
| `WIDE` | 1280 px | the default page of an app |
| `XWIDE` | 1400 px | a public site's page and dense dashboards; the widest step that leaves a margin on a 1440 laptop |
| `FULL` | the screen | a canvas, a map, a board that uses every pixel |

- **A page that wants a column narrower than the box sets that width on its own block.** What stands inside the content is the page's.
- **The bar's items and the page's content stand in one box in every layout type, at every width** (`RULE.SUPPORT.SURFACE.172` · MUST · skill:spn-surface/design). The box is the body's, and the content keeps `--layout-space` as its padding, so the bar's first item starts where the content starts and its last item ends where it ends.

## Attached and sticky — 🔮

- **An attached navigation belongs to the window's edge.** Its fill runs to the edge it meets, and what it holds stands in the body's box. An attached content is the body's box itself: it meets the navigation and runs to the window's bottom, at the body's width and centred (beside a rail, centred in the area beside it), the body showing around it; its fill, line, shadow and `className` fall on that box, and at `FULL` and on a phone the box is the window. A part that is not attached floats, the layout's space in from the window and from the part beside it, rounded with the theme's radius, with its own fill, line and shadow. The navigation's default is attached, and the content's too.
- **A part's `isBordered` and `isRaised` are its look wherever it stands, attached or floating; no switch is ever ignored.** A floating content draws its line and shadow all round its sheet. An attached content runs from the navigation to the page's end, so bordered it draws its line down its two sides and none across its top or bottom, and raised it casts its shadow from its two sides only; a side that meets a bordered, attached navigation shows the navigation's one line. A raised content beside a navigation that is not raised stands above it, so its shadow falls on the navigation; where both are raised, the navigation stands above. There is no `inset` and no alias for it.
- **`sticky` governs the top bar alone, the bar of `TOPNAV` and of `DOCK`**, and the default is sticky. A rail always stays at the height of the window, and the column of a dock always stays beside the page; `sticky` governs neither. Sticky and attached stand apart, so each of their four combinations is drawn.
- **A page that opens on a section MUST start the section's fill at the top of its place, and one that closes on a section MUST end the fill at the place's end.** The layout's page space stands above the first block and below the last only where that block is not a section, so a section's fill meets the bar and the footer with no band of the page between. The footer still keeps the layout's space above its own words. `DOCK` keeps its page space, because its column lines up with the page's first block.
- **Where the content draws a line at a side, the line MUST stand within the layout's space at that side**, so the page's words still start where the bar's, the header's and the footer's start.
- **A top navigation takes no `overlay`, and nothing stands over the content** (`RULE.SUPPORT.SURFACE.200` · MUST · skill:spn-surface/design). The content starts under the bar, or under the header. A marketing page that wants its hero to read as one with the bar gives the body the hero's colour and lets the bar float.
- **A part of the navigation draws its line and its shadow only at the sides that face the page** (`RULE.SUPPORT.SURFACE.170` · MUST · skill:spn-surface/design). The edge line of a rail follows the `isBordered` of the navigation (`RULE.SUPPORT.SURFACE.165` · MUST · skill:spn-surface/design).
- **A translucent navigation shows only where content passes behind it:** a top bar that stays in view, a panel of navigation, and a navigation drawn raised over the content. The fill stays mostly opaque, with a blur behind it. Where the system of the person asks for less transparency, and where the browser cannot blur, it draws opaque.
- **A panel of entries of the navigation belongs to the navigation** (`RULE.SUPPORT.SURFACE.140` · MUST · skill:spn-surface/design). The panel of a group under a top bar and the flyout of a shut rail take the fill and the opacity of the navigation, a line where it is `isBordered`, and a shadow where it is `isRaised`. A menu of actions, such as the menu of the account, does not take the look of the navigation.

## The spacing — 🔮

- **The layout keeps one spacing, `--layout-space`, from the device and the theme's `size`, with no setting of its own** (`RULE.SUPPORT.SURFACE.200` · MUST · skill:spn-surface/design). On a phone it is 16 px at every size; on a tablet 24 px at `XS`, `SM` and `MD` and 32 px at `LG` and `XL`; on a desktop 32 px at every size. There is no gutter type and no gutter.
- **`--layout-space` is the page's padding and every gap of the layout:** the padding inside the content, the gap between a floating navigation and the window and the content, the gap around a floating content, the gap between the dock's column and the page, and the gap above the header under a floating bar.
- **Where two parts both float, the space between them is one `--layout-space`, never two.**
- **A top navigation holds the few entries that fit, on one line, and moves none of them** (`RULE.SUPPORT.SURFACE.173` · MUST · skill:spn-surface/design). `DSNavBarTop` keeps every label to one line, and its start node, its list and its end node never shrink. An app with many sections takes `RAIL` or `DOCK`. Below `md` the entries stand in the drawer.
- **The layout's measures are named in the scale**: the rail open (one value for each size step: 224, 240, 256, 288 and 320 px, `XS` to `XL`, by the rail's `size`), shut and in the drawer, the room above and below the brand in the head of the rail (the padding one step below the rail's `size`, `XS` keeping its own: 8, 8, 12, 16 and 20 px), the height of a bar (`layout-bar`, 48, 56, 56, 64 and 72 px by the layout's `size`), the width of the dock's column (`layout-dock-column`, 224, 240, 256, 288 and 320 px by the dock's `size`), the widest body at `XWIDE`, `WIDE`, `MEDIUM` and `NARROW` (`layout-xwide`, `layout-shell`, `layout-medium`, `layout-narrow`), and `layout-space`. No layout holds one as a number (`RULE.SUPPORT.APPS.152` · MUST · skill:spn-apps/implement).
- **A rail may be `resizable`:** a handle on its open edge drags the width between 224 and 480 px, the arrow keys move it 16 px, and a double-click returns it to its step. The width starts at `navWidth` where that is in px or rem, and `onNavWidthChange` hands the app the width to keep and give back. The handle never stands on a phone or on a shut rail.

## The places — 🔮

| Place | Where it stands | Taken by |
| --- | --- | --- |
| `nav` | the navigation, given as data | `RAIL` · `DOCK` · `TOPNAV` |
| `startNode` | the start of the navigation: the head of a rail, the start of a top bar | `RAIL` · `DOCK` · `TOPNAV` |
| `actionsNode` | the actions of the frame: the foot of a rail above `endNode`, and before `endNode` in a top bar | `RAIL` · `DOCK` · `TOPNAV` |
| `endNode` | the end of the navigation: the foot of a rail, the end of a top bar | `RAIL` · `DOCK` · `TOPNAV` |
| `notice` | the one pinned place: under the bar in a dock and a top nav, at the content's top in a rail, at the window's top in a canvas, and under the phone bar on a phone. Its look is `notice.surface` | every type |
| `header` | `{ node, sticky? }`: the header, before the content, for a hero, a slideshow, or the head of an account or a project. What it holds stands in the body's box, as the footer's does, and the content's box starts under it | every type |
| `footer` | `{ node, sticky? }`: the footer that closes the page, the place at its end; with `sticky`, at the window's bottom | every type |
| the children | the content | every type |

A place has a short form for where its room is short: `startNodeCollapsed`, `actionsNodeCollapsed` and `endNodeCollapsed`.

- **A place MUST be named by where it stands, and never by what it holds** (`RULE.SUPPORT.SURFACE.157` · MUST · skill:spn-surface/design). A brand, an account or a search is what a page puts in a place.
- **The brand at the start of a bar, and in a footer, links to the home of what it names** (`RULE.SUPPORT.SURFACE.443` · GUIDE). A person who has gone deep into a site or an app expects the brand to take them back to where it begins. The site's brand opens the site's home, and an app's brand opens that app's home. A sign-in step draws the brand without the link, because the step is a path the person is on, and the link would lead them off it.
- **The places of the navigation sit in the config of a layout type that has a navigation, and the `mtype` of the config decides them.** So `CANVAS` refuses a place of the navigation by its type. Every type with a navigation takes the same places, so a page moves between them with nothing in its content changing.
- **The footer is an optional place that closes the page, and every layout type places it the same way, at the end of the page, as the top bar is at its start.** It runs the window's width, and beside a rail the width of the area beside it; what it holds stands in the body's box, with the same layout space as the header and the bar, so it lines up with the bar's items and the page. It stands under the content's box, so its own fill or line runs the full width. Where the content is short it stands at the window's bottom, where long after the content. The layout draws no fill or line for it and pads it by the layout space above and below. At `FULL` the box is the window less the layout space; on a phone, the screen's width.

## Built from the navigation — 🔮

| Layout type | Its navigation is built from |
| --- | --- |
| `RAIL` | `DSNavBarSide` at the edge, which folds to icons, with `startNode` in its head, the entries scrolling, and `actionsNode` above `endNode` in its foot |
| `DOCK` | a top bar with `startNode` at its start, and `actionsNode` then `endNode` at its end. Under it, the notice, the header, then the content's box, which holds `DSNavBarSide` inline in the page, with the way back as its start, beside the content |
| `TOPNAV` | `DSNavBarTop`, with `startNode` at its start, and `actionsNode` then `endNode` at its end. Under it, the notice, the header, then the content's box |
| `CANVAS` | nothing: the body, with the notice, the header, the page's children and the footer |

- **A layout MUST build its navigation from the navigation units** (`architecture-components.md`, `RULE.SUPPORT.SURFACE.157`).
- **A rail has a fixed head, entries that scroll, and a fixed foot, and the sidebar keeps the window's full height.** The notice and the header stand at the top of the content, the notice pinned. The page draws its own head, trail, title and actions in its first block.
- **The column of a dock is a rounded panel beside the page, as tall as its entries, with its top edge on the same line as the page's first block** (`RULE.SUPPORT.SURFACE.157` · MUST · skill:spn-surface/design) (`RULE.SUPPORT.SURFACE.199` · MUST · skill:spn-surface/design). With the content attached, the column stands inside the box at its left, on the content's fill, wearing the navigation's whole look, its fill, line and shadow. With the content floating, the column stands on the body beside the sheet wearing the navigation's whole look. The header is above both.
- **The header MUST stand before the content in every layout, and what it holds MUST stand in the body's box, as the footer's does, and each MUST take one shape, `{ node, sticky? }`** (`RULE.SUPPORT.SURFACE.258` · MUST · skill:spn-surface/design). The place runs the window's width and scrolls with the page; it is not sticky. Under a floating bar it starts one `--layout-space` below it. The layout draws no fill, line or padding for it. A hero that needs the whole window is a section placed in it, with `flush` or `mediaNode`: the section's fill reaches the window's edges and its words stay in the box, so a section behaves the same in the header, the page and the footer.
- **The notice MUST stand before the header, and it is the layout's one pinned place** (`RULE.SUPPORT.SURFACE.410` · MUST · skill:spn-surface/design). It is always pinned. In `TOPNAV` and `DOCK` it pins with the bar when `navigation.sticky` is set, and alone at the window's top when it is not. In `RAIL` it pins at the content's top, in `CANVAS` at the window's top, and on a phone under the phone bar. Its look is `notice.surface`, a DSSurface's own props, with the padding in the app's `className`, and the theme holds none.
- **The header and the footer MUST each take one shape, `{ node, sticky? }`** (`RULE.SUPPORT.SURFACE.417` · MUST · skill:spn-surface/design). `IDSLayoutConfig` holds `header?: IDSLayoutPlace` and `footer?: IDSLayoutPlace`, where `IDSLayoutPlace` is `{ node: ReactNode; sticky?: boolean }`, and `DSLayout` takes no `footerNode` prop. `node` is what the place holds; `sticky` keeps the place in the window while the page scrolls and while the page in it changes, on the body's fill, one layer under the notice, and is off where it is left out. A sticky header stands under the bar and the notice in `TOPNAV` and `DOCK`, under the notice at the content's top in `RAIL`, and under the notice at the window's top in `CANVAS`; a sticky footer stands at the window's bottom, the content's width beside a rail. There is no second way to give either place a node.
- **A top bar and a dock MUST stand one size step above the app's size where the config gives none** (`RULE.SUPPORT.SURFACE.418` · MUST · skill:spn-surface/design). `XS` takes `SM`, `SM` takes `MD`, `MD` takes `LG`, and `LG` and `XL` take `XL`, so their entries read above the page's text; a rail keeps the app's size. The config's `size` wins.
- **The notice MUST stand flush in its place** (`RULE.SUPPORT.SURFACE.419` · MUST · skill:spn-surface/design). No padding above it and no inset; it is square, attached to the window in `RAIL` and `CANVAS` and under the bar in `TOPNAV` and `DOCK`, and the bar casts its own shadow onto it.
- **The bar of a dock is drawn only when it holds `startNode`, `actionsNode` or `endNode`;** on a phone a bar is still drawn. A top nav always draws its bar.
- **`COMMON_NOT_FOUND` and `COMMON_NO_ACCESS` MUST keep the layout of the surface they belong to.** Only the page is missing or closed, so the navigation stays and the person goes on from it; `CANVAS` is for an app that cannot start, where no navigation can be drawn.
- **A rail MUST stay open where its entries carry no icon.** Shut, such a rail would show nothing, so its config sets `collapsible` to false and the rail draws no trigger. The rail of a RESOURCES site, whose entries are the titles of its pages, is one.
- **`CANVAS` gives the page the height the window leaves, so a tool can fill the window.** A drawing board or an editor is one block that takes that height and keeps the page from scrolling; only the board inside it pans and zooms, and the tool's panels are the page's own blocks over it.
- **A RESOURCES site MUST take `RAIL` where its pages run several levels deep, and `TOPNAV` where it is a help centre started from a search, of any depth.** Guides and API docs take the rail. A help centre draws the breadcrumb under its bar, and its group and topic pages take the top nav's case `SIDE_LIST`, which is planned.

## The bar's width and the navigation's size — 🔮

A website's bar often stands wider than its page, and a dense app wants smaller entries than a site does. Both are props of the layout's config, not looks of the theme. The navigation look is shared by `RAIL`, `DOCK` and `TOPNAV`, so a field only one of them reads does not belong in it, and an app on `TOPNAV` that sets neither keeps the bar it has.

- **`TOPNAV` and `DOCK` MUST take the width of the bar's items as `barWidth` in their config, and the theme MUST hold none** (`RULE.SUPPORT.SURFACE.257` · MUST · skill:spn-surface/design). `barWidth` takes `SPSurfaceLayoutWidthType`. Left out, or narrower than the body's width, it is the body's width, so the bar's items and the page stand in one box. Wider, the bar's items stand in the wider box and the page keeps the body's: a bar at `FULL` over a page at `WIDE`. A floating bar stands on the edges of the bar's box.
- **`RAIL`, `DOCK` and `TOPNAV` MUST take the size of the navigation's entries as `size` in their config, of every step `XS` to `XL`** (`RULE.SUPPORT.SURFACE.257` · MUST · skill:spn-surface/design). Left out, it is the size of the scope above, the theme's where nothing sets one. The layout hands it to its bar, and the bar to its list. A top nav's `size` sets its entries and the bar's height, a dock's sets its column's entries, the column's width and the height of its bar, and a rail's sets its entries and the open rail's width. `architecture-components.md` states the values of each step.

## The place a section reaches — 🔮

A section reaches the edges of its place and no further (`RULE.SUPPORT.SURFACE.254` · MUST · skill:spn-surface/design). The layout says which element that place is, so a section asks nothing about the layout it stands in.

| Layout type | A section in the page reaches | A section in the header or the footer reaches |
| --- | --- | --- |
| `TOPNAV` | the window; the content, where the content draws a frame of its own (bordered, raised or floating) | the window |
| `CANVAS` | the window | the window, in the footer |
| `RAIL` | the content part, and never under the rail | the area beside the rail, in the footer |
| `DOCK` | the content part, and never under the column | the window |

- **Each layout MUST mark one element for each place a section can stand in as a size container, and the marked element MUST carry no padding at its sides** (`RULE.SUPPORT.SURFACE.255` · MUST · skill:spn-surface/design). The marked element is the window's root in `TOPNAV` and `CANVAS` (in `TOPNAV` the content, where the content is bordered, raised or floating), the header and the footer in every layout that has them, and the content part in `RAIL` and `DOCK`. On the web it takes `container-type: inline-size`, so `100cqw` inside it is the width of the place.
- **No size container MUST stand between a place and a section in it.** A section reads the nearest one, so a size container of any other block would become the section's place.
- **A section MUST NOT stand in the nav column, a panel, a card or an overlay.** The nav column is the navigation's, and the others frame what they hold. `architecture-containers.md` states the section.

## The wrapper of a site's page — 🔮

- **`DSSitePage` MUST wrap one site's page, and it is the only thing that marks a page as a site's** (`RULE.SUPPORT.SURFACE.196` · MUST · skill:spn-surface/design). It stands in the Layouts layer and frames a whole page with no layout of its own, so its name ends in `Page` (`RULE.SUPPORT.SURFACE.229` · MUST · skill:spn-surface/design). Its old name, `DSSiteLayout`, with `IDSSiteLayoutProps`, stays a deprecated alias for one minor version, so a site that still imports it keeps building. It renders `<div data-ds-page="SITE">` around the page's run of sections and draws nothing else: no navigation and no fill, and its only room is the one it hands the sections through the design language's `sectionSize`. It stands inside the app's `DSLayout` content. Inside it `--font-heading` is `var(--font-display)`, so the display steps draw in the theme's display family; outside it they draw in the text family.
- **`DSSitePage` carries the site's design language** (`RULE.SUPPORT.SURFACE.440` · GUIDE). Its sections and features read their look from it, so a page writes no class for a look the design language already holds. The `designLanguage` prop takes `sectionSize`, `parting`, `pattern`, `fadedEdges`, `lit`, `reveal` and `mediaStage`, each where a section's or a feature's own prop is not given. `sectionSize` is `MD` where it sets none, so a site's section stands at a site's 96px and not at an app's 56px, and a hero sets its own `LG` or `XL`. A site that sets none keeps its look. `design-languages.md` states what a design language holds, and `architecture-containers.md` and `architecture-components.md` the props it fills.
- **A marketing page, and a page of docs in a web app built from the design system, count as a site's page.** A page a person works on, sign-in and onboarding included, is never wrapped, though it is public. The generated pages of `docs/artifacts/`, the construct pages and the approach pages are not the design system's and are not wrapped.

## The phone and the tablet — 🔮

- **On a phone everything attaches, and `--layout-space` is 16 px.** Each layout draws a bar: the menu at its start, the nodes the page places there, and the account's avatar at its end.
- **One drawer serves all three layouts on a phone, and it replaces the pop-up menu of the top nav and of the dock** (`RULE.SUPPORT.SURFACE.200` · MUST · skill:spn-surface/design). It opens from the left, `layout-rail-narrow` wide, over a dimmed page. The dock's drawer starts with the way back, then the column's entries. It closes on a press of an entry that navigates, and a group that only opens stays open. Shut, the foot's actions stand in a column above the person, each with its tooltip, and past three the rest are behind a "⋯" menu. The bar's start is the menu that opens the drawer, or the way back where the dock has `backTo`.
- **Each node takes a place on a phone, with a default, by `SPSurfaceLayoutPhonePlaceType`:** `BAR`, `DRAWER` or `BOTH`. The config's `phone` places `startNode` (default `BOTH`), `actionsNode` (default `DRAWER`) and `endNode` (default `BAR`). A node in the bar draws its collapsed form when the page gives one.
- **On a tablet floating applies.** The rail is shut to icons by default, and the top nav puts its entries in the drawer.
- **The bar is at least `layout-bar` high, every tap target at least 44 px, and the bar and the drawer keep clear of the safe areas.** Tabs along the bottom of a phone are not a feature of the layout.

## The entry kinds — 🔮

An entry of the navigation is drawn by the kind its look names, `entry`. Each kind has its own look for the open entry and its own hover. A step is a shade away from the bar's own fill, so on a tinted bar or a brand bar every step moves with the bar.

| Kind | The open entry | The open entry under the pointer | Any other entry under the pointer |
| --- | --- | --- | --- |
| `SOLID` | the brand fill | the brand fill one step deeper | a tint one step off the bar |
| `QUIET` | a tint two steps off the bar | a tint three steps off the bar | a tint one step off the bar |
| `SUBTLE` | a tint one step off the bar | a tint two steps off the bar | no fill, and its text turns full |
| `LINE` | a line in the brand colour, and no fill | its text stays full | no fill, and its text turns full |
| `PLAIN` | stronger text, and no fill | its text stays full | no fill, and its text turns full |

- **An open entry MUST never be mistaken for an entry under the pointer** (`RULE.SUPPORT.SURFACE.155` · MUST · skill:spn-surface/design). Under `FILL_SUBTLE`, `EDGE` and `TEXT` another entry draws no fill under the pointer, and only its text turns full.
- **Under `EDGE` and `TEXT` an entry MUST keep no inset.** Its icon and its words start where the start of the bar starts.
- **A list or a menu standing alone MUST pad its own fill as a bar does**, so an entry with no fill never stands on the edge of the fill.
- **A group's child MUST line up with the group's words, under every entry kind**, in a list, a rail, a dock and a pop-up.
- **A nested entry of a rail MUST follow the same kinds, one step quieter.**
- **Every pair of a navigation fill and an entry kind MUST keep the text of the open entry at 4.5 to 1, in light and in dark.** A partner cannot choose a pair that hides the navigation.

The web builds these parts in a change not released yet, and the design library has not drawn them.

## How the navigation behaves — 🔮

Each layout type draws its navigation the same way, whatever the type.

- **An item's actions are reachable without hover**, in room of their own in the row, wherever the item is drawn as a row: the open rail, the dock, the flyout of the shut rail, the panel of the top bar, and the menus of a narrow screen.
- **A closed group that holds the current page shows the selected mark, in every layout type.** The top bar marks the selected row of its panel.
- **The flyout of a shut group opens on a press, and hover shows the group's name, as a tooltip.** Hover opens nothing.
- **The narrow dock keeps its back link.** An item does the same thing on every screen.

## The packages that hold units of this layer

Layouts are held by Base only: the layout and the site page's wrapper. A package after Base adds no layout. `packages.md` lists the packages.

## Boundary

This ref states what a layout owns, its types and its places, the units it is built from, its three parts, the entry kinds, and how its navigation behaves. It stops at the edge of the content. It does not state what a container is, or how a part of a page is framed inside the content — that is `architecture-containers.md`. It does not state where the theme's choices come from, or how a setting reaches a block from above — that is `architecture-app.md`. The navigation units themselves are `architecture-components.md`.

## Binds

| Rule | What it decides |
| --- | --- |
| `RULE.SUPPORT.APPS.146` | a layout owns the navigation and the content, and nothing inside that area |
| `RULE.SUPPORT.APPS.160` | the page's fill is the body's colour; that no page sets a fill behind itself is advice |
| `RULE.SUPPORT.SURFACE.226` | a navigation's colour stays in the navigation; the body and the content carry their own surface |
| `RULE.SUPPORT.SURFACE.200` | the layout kept a gutter from the content look; superseded by `RULE.SUPPORT.SURFACE.200`, which keeps one spacing, `--layout-space`, from the theme's size, with no gutter |
| `RULE.SUPPORT.APPS.163` | an item's actions are reachable without hover, in every layout type |
| `RULE.SUPPORT.SURFACE.139` | the theme styles a layout by its layout look, with no setting for one layout type |
| `RULE.SUPPORT.SURFACE.140` | a panel of entries of the navigation belongs to the navigation, and a menu of actions does not |
| `RULE.SUPPORT.SURFACE.155` | the entry kinds, each with its own hover, and that an open entry is never mistaken for one under the pointer |
| `RULE.SUPPORT.SURFACE.157` | the layout types with `CANVAS`, the places named by where they stand and held in the config by `mtype`, the layouts built from the navigation units, and that the layouts alone read the theme |
| `RULE.SUPPORT.SURFACE.158` | the width and `maxWidth` are the body's, on five steps |
| `RULE.SUPPORT.SURFACE.165` | the edge line of a rail follows the navigation's `isBordered` |
| `RULE.SUPPORT.SURFACE.172` | the bar's items and the page's content stand in one box, the body's, with `--layout-space` as its padding |
| `RULE.SUPPORT.SURFACE.173` | a top navigation holds the few entries that fit, on one line, and moves none of them |
| `RULE.SUPPORT.SURFACE.199` | each part that draws a fill gives its surface, and the dock's column and header stand by the content |
| `RULE.SUPPORT.SURFACE.255` | each layout marks one size container for each place a section stands in, carrying no padding: the window in `TOPNAV` and `CANVAS`, the header and the footer, the content part in `RAIL` and `DOCK` |
| `RULE.SUPPORT.SURFACE.257` | `TOPNAV` and `DOCK` take `barWidth`, and `RAIL`, `DOCK` and `TOPNAV` take `size`, in their config, the bar's height, the dock column's and the open rail's width following the step |
| `RULE.SUPPORT.SURFACE.258` | the header stands before the content in every layout, in the body's box, as the footer does, and each takes one shape, `{ node, sticky? }` |
| `RULE.SUPPORT.SURFACE.410` | the notice is the layout's one pinned place: with the bar when `navigation.sticky` is set in `TOPNAV` and `DOCK`, alone at the window's top when it is not, at the content's top in `RAIL`, at the window's top in `CANVAS`, under the phone bar on a phone |
| `RULE.SUPPORT.SURFACE.417` | the header and the footer each take one shape, `{ node, sticky? }` |
| `RULE.SUPPORT.SURFACE.418` | a top bar and a dock stand one size step above the app's size where the config gives none |
| `RULE.SUPPORT.SURFACE.419` | the notice stands flush in its place, with no padding above it and no inset |
| `RULE.SUPPORT.SURFACE.281` | `XWIDE` stands at most 1400 px, the widest step that still leaves a margin on a 1440 laptop |
| `RULE.SUPPORT.SURFACE.300` | the default theme draws the open entry of the navigation as `FILL_SUBTLE` |
| `RULE.SUPPORT.SURFACE.200` | a layout has three parts, the body, the navigation and the content; attached and sticky, the one spacing, no overlay, and one drawer on a phone |
| `RULE.SUPPORT.SURFACE.443` | the brand at the start of a bar and in a footer links to the home of what it names, and a sign-in step draws it without the link |
| `RULE.SUPPORT.SURFACE.206` | a layout is chosen by the job of the app: an admin app, a profile, a website or a sign-in. It is advice |

## Proof

No check reads a page against these rules yet. A review applies them by reading the page and by running each task.
