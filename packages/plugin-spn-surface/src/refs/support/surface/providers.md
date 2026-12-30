<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/02-constructs/02-support/03-surface/05-delivery/03-providers.md",
        "seen": "a411e56a"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/02-support/03-surface/05-delivery/03-providers/",
        "seen": "13f3b9b8"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/02-support/03-surface/05-delivery/03-providers/02-ts/01-design-system.md",
        "seen": "0c613ed9"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/02-support/03-surface/01-standards/04-patterns/",
        "seen": "3d3762cc"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/02-support/03-surface/02-architecture/03-widgets/",
        "seen": "651b498c"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/02-support/03-surface/02-architecture/04-containers/",
        "seen": "53c15af8"
      }
    ]
  }
}
-->

# Providers — Who Realizes Surface in Code

Source of truth: the foundation's Providers construct (`docs/02-constructs/02-support/03-surface/05-delivery/03-providers.md`), its capability chapters (`docs/04-capabilities/02-support/03-surface/05-delivery/03-providers/`), and the TypeScript provider's own chapter, `docs/04-capabilities/02-support/03-surface/05-delivery/03-providers/02-ts/01-design-system.md`. Providers is the last construct of Surface's Delivery group, after the library and the showcase.

Read this before you ask which provider draws or builds a block, which one a repository uses, or how `@saasplane/support-web-ds-ts` realizes the app's two contexts. A provider is named for what it realizes on, as in the Apps and Infra domains, and Surface has three: **Figma**, a design tool, which draws the library where a team keeps one, and is optional; **ts**, the TypeScript stack, which builds the web today; and **native**, later. A provider realizes a platform, Web or Native, and never a surface category: MARKETING, MARKETPLACE, RESOURCES, DASHBOARD and PORTAL are the same on any provider. **The thing to unlearn: Figma and code are one thing.** Figma, where a team uses it, draws the look and `ts` builds it, and they sit in separate folders of their own. Both follow the book, and the code never waits for a drawing.

## Terms

| Term | What it means |
| --- | --- |
| Provider | what realizes Surface on one stack or tool under the book's names, and states no rule of its own: Figma, `ts` or `native`. The repository's stack claim picks the one that builds |

## What every provider delivers — 🔮

A provider holds one library or design-system package and one showcase. Figma draws the library, `ts` builds the web today, and `native` comes later.

- A provider **MUST** realize every block and vocabulary the constructs name, under the book's own names. A renamed block or prop is a second name nobody else reads by. Every vocabulary a provider realizes is a closed set, stated in the construct that names it and declared once in that construct's capability (`RULE.SUPPORT.SURFACE.005` · MUST · skill:spn-surface/design).
- A provider **MUST** build or draw the showcase that `delivery-showcase.md` lists, in its own tool.
- A provider **MUST** say what it does not realize yet. A gap stated in words is a plan; a gap left unstated is a surprise for whoever reaches for it next.
- A provider **MUST NOT** give a Base unit a second name, and **MUST NOT** restate a rule. The name of a Base unit and a rule belong to the book, once; a provider that invents either has made a second standard nobody else reads.
- A unit's name and props are the standard's; what a provider builds the unit from is its own and private. A provider **MAY** replace a primitive under a unit, and no page that uses the unit changes.
- A provider **MAY** hold units of its own that help build apps, beside the Base units (`RULE.SUPPORT.SURFACE.081` · MUST · skill:spn-surface/design). It names them and states them in its own docs, and each one keeps the rules of the book, as `architecture-components.md` states. Its showcase shows them marked as its own. They are no part of what every provider owes.

- **A change to what a surface draws MUST be one change across four layers, and MUST be planned as one** (`RULE.SUPPORT.SURFACE.420` · MUST · skill:spn-surface/design): the book's construct that states the unit, the capability page that says how the provider realizes it, the showcase that shows it, and the code. A change that touches one layer names the others it moves, or says in a sentence why it moves none of them. This holds for every builder's UI library, a partner's own design system and showcase included, so a library never drifts from its book or its showcase from its code. The library's projects are read from each repository's declarations, never named.

## The claim that picks a provider — 🔮

**One claim picks a provider: the stack claim of the repository the code stands in, `config.stack` in its `spn.devex.repo.json`** (`RULE.SUPPORT.SURFACE.383` · MUST · skill:spn-surface/design). It is the same claim the Apps domain reads to pick its provider, so one fact answers both. A repository that claims the `TS` stack builds its surface with the `ts` provider. An agent, a check or a command reads a provider's folder, in the book or in a plugin, only where the claim names its stack, and reads no other folder to decide.

**The platform, `WEB` or `NATIVE`, is what a provider realizes, and never what picks it.** A native provider joins as the one a claim names, with a folder of its own and no second key. No value of the claim names a native stack today, so nothing reads a native folder yet.

## The ts provider — ✅ for the two contexts and tokens, 🔮 for the rest

The package carries these names and shapes from support 5.22.0: `DSFeatureGridSectionContainer` and `IDSGrid`, `DSDataTablePanelContainer`, `SPSurfaceBoxPartType`, the prop `look` with `IDSBoxLook`, and the theme by layer. `architecture-containers.md` and `architecture-app.md` state each.

`@saasplane/support-web-ds-ts` realizes the design system. `DSApp` mounts the roots and owns theme state, the choice and the whole theme; components read the contexts through hooks and never through props.

| Book concept | TypeScript |
| --- | --- |
| App context | `IDSAppContextProps` — the `app` handle, `IDSAppContextInfo` (permissions, languages, `SPLanguageCodeType`, `SPCountryCodeType`, `SPCurrencyCodeType`, `SPDateFormatType`, `SPNumberFormatType`, `SPTimeFormatType`, timezone, each one required), `translate(key, defaultValue, vars)`, and `handleUnauthenticated` |
| Design-system context | `IDSContextProps` — `theme`, the whole theme `IDSTheme` with every value, `themeChoice`, the `DSDeepPartialType<IDSTheme>` the app chose, `setTheme`, `device`, `navigate`, `transformImageUrl`, `getImagePlaceholderUrl`, `getImageErrorUrl`. `DSApp` keeps `device` live: the app passes the first value, and the device then follows the window across a screen class and a turn |
| Theme lifecycle | the app seeds the choice as `theme` in `IDSContextConfigProps`; `DSApp` holds it and lays it over `DS_THEME_DEFAULT`, field by field; `setTheme` takes a new choice from any depth, including a component that learns the brand from an API response |
| The category's theme | `IDSContextConfigProps.themes`, an `IDSAppThemes`, the contract's `SPSurfaceThemes` (`main`, `categories`), is the `themes` of the app's `src/spn.surface.app.json`. The theme's value lists (`SPSurfaceSizeType`, `SPSurfaceRadiusType`, `SPSurfaceColorModeType`, `SPSurfaceColorType`, `SPSurfaceColorStrengthType`, `SPSurfaceOpacityType`, `SPSurfaceLayoutWidthType`, `SPSurfaceNavEntryLookType`, `SPSurfaceBoxPartType`, `SPSurfaceMotionSpeedType`, `SPSurfaceColorNeutralTemperatureType` and the gradient's) are the contract's `surface/theme.ts` lists, re-exported under the design system's names; `DS_THEME_DEFAULT` and the theme functions stay the design system's. `DSApp` applies `prepareCategoryTheme(themes, themes.main)` at the root and holds the setting through `DSAppThemesProvider`, which holds an `IDSAppThemes` for the pages below and applies nothing to `<html>`, so a showcase preview or a test shows two categories without a second `DSApp`. Every overlay, a dialog, a sheet, a popover, a menu or a tooltip, opens in the nearest category's overlay container, and at the body outside any category. `DSPageCategory` holds the category of a route group in `DSPageCategoryContext` and renders nothing; `useDSPageCategory` returns it, else the main one. `DSSitePage` and `DSLayout` write the category's values, `data-mode` and `data-surface-category` on their own root, provide its theme to the blocks inside, and hold their own overlay container. `SPSurfaceCategoryType` comes from `@saasplane/support-contract-ts` (`RULE.SUPPORT.SURFACE.602` · MUST · skill:spn-surface/design) (`RULE.SUPPORT.SURFACE.603` · MUST · skill:spn-surface/design) (`RULE.SUPPORT.SURFACE.604` · MUST · skill:spn-surface/design) |
| Preferences and formatting | format components and helpers read the context's info, and never the browser locale. The app context holds the date format, the number format and the time format as required facts, and no unit falls back to a format of its own. `DSFormatDateTime` and `DSFormatDate` take `type`, a `DSFormatDateType`, and `AGO` writes how long ago in words |
| Density | `size` is optional on the choice and held on the theme, `SM` by default. `useDSSize` resolves a component rendered without `size`: the nearest box or composite above that sets one, then the theme's `size` |
| The size and the place | `DSSizeContext` holds only the size a box or a composite set below the root, and `useDSSize` returns it, else the theme's. `DSPageLevelContext` holds the level of the box, the part of it a block stands in and `flush`; every box writes it for each part through `DSPageLevel`, and as a header it lays out a title and its actions. A page writes `size` on the box that holds a region |
| Overlays | `DSOverlayContext.showComponent` plus `useDSOverlayConfirm` — no screen mounts a dialog into the tree. `showComponent` hands back the function that removes what it showed, and `useDSOverlayRoute` shows an overlay while the match the app's router gives it holds a value |
| Access to it all | one hook per context, returning it whole: `useDSContext` · `useDSAppContext` · `useDSSize` · `useDSPageLevelContext` · `useDSOverlayContext`. `useDSAppAuthz` checks a permission; `useDSAppTestData` builds the test attributes. `useServiceExecutor`'s `execute` resolves to what the call returns, or to nothing on failure, and the caller chooses whether to read it. An unauthenticated failure goes to the app's policy alone; before the app is mounted, and for any other failure, it goes to the caller's handler, or to a `DSToast` |

The package has an interior the UI taxonomy deliberately does not reach — the taxonomy binds what a package *exposes*; this is what the system is *made of*: `ui/app/` (the App layer: `DSApp`, the context definitions and the roots it mounts, in `boot/`, and the cross-cutting runtime helpers the components share, in `managers/`); `ui/core/` (the vocabularies every component reads); `ui/components/<group>/` (one folder per capability group, composites included); `ui/components/composites/` (the group Composites, with one `interface.ts` for its enums and interfaces: the Base composites `DSDataTable`, `DSDataFilters`, `DSSearchBar`, `DSComparison`, `DSQuote` and `DSFeature`, with their private parts in `_data-table/`, `_feature/` and `_quote/`, where `_feature/` holds the feature's level map, from the level to its title step, description step, button size and the level of its items); `ui/components/page/` (every `DSPage*` unit: `DSPageHead`, with its way back and head row in `_page-head/` and `_page-level/`; `DSPageLevel` and `DSPageCategory`, which the showcase shows in Structure and Page; and the page frames, with their columns, fold, slot context and phone way back in `_list-detail/`: `DSPageFrameGroups` places the groups, the list and the detail, and with no groups the list beside the detail, and `DSPageFrameAside` a main part beside an aside, its column `asideColumn`. Their column widths take `DS_COLUMN_WIDTH`: `WIDE`, 320px, the default of `listColumn`, `NARROW`, 256px, and `COMPACT`, 224px, the default of `groupsColumn`. None has a stacked form: below a desktop each shows one part at a time); `ui/containers/` (`DSPanelContainer`, with its private parts in `_panel-container/`, `DSDataTablePanelContainer`, built on it and taking the panel's props as `panel`, `DSSectionContainer`, the section of a page, and `DSFeatureGridSectionContainer`, a section that holds a grid of features under a heading and takes `section`, `heading` and `grid`. One internal frame drawer draws the frame of the panel, the card and the feature); `ui/widgets/` (the widgets, units placed beside others: the Base widget is the card widget, `DSCardWidget`); `ui/layouts/` (the layout, `DSLayout`); the five packages (below); `ui/hooks/` · `ui/utils/` (context accessors and density resolution, pure helpers); `assets/` (fonts, images, token stylesheets); `_shadcn/` (vendored primitives, never exported, never hand-edited). **`ui/app/boot/` is the design system booting itself, not the application's boot** — two different acts, one word apart. The app frame is `support-web-ts`'s; what `DSApp` boots is theme state, the contexts and the overlay root. A component family that splits itself across `_form/`, `_table/` or `_select/` publishes only its wrapper, and nothing under those folders can be reached.

The design system is five packages: `support-web-ds-ts` (Base), `support-web-ds-data-ts`, `support-web-ds-analytics-ts`, `support-web-ds-content-ts` and `support-web-ds-artifacts-ts`. Each holds its layers in `ui/{app,pages,containers,widgets,components,hooks,utils}` as it needs them, and its packs, a group of units for one subject, in `ui/packs/<pack>/<layer>/`, leaving out a layer it has no unit for. A pack is a folder group inside a package and never a package of its own; Artifacts' packs are `docs`, `guides`, `help`, `blog`, `changelog`, `insights`, `workstreams`, `surface` and `custom`, each only where it holds something. A package imports the packages before it and nothing else, and Base imports none: Data sits on Base; Analytics on Data and Base; Content on Analytics and Base; Artifacts on Analytics, Content, Data and Base. No package imports one that depends on it: each exports `readDS<Package>SurfaceUnits()`, and an app hands them to Base's `DSSurfaceTree` through `DSSurfaceUnits`. Nothing is re-exported from one package by another.

The tokens sit in tiers, and a component sees only the roles and the scale: Tier 0 the seed (one brand value); Tier 1 the ramps (generated from the seed; neutral and status ramps fixed); Tier 2 the roles (mode-adaptive surface / foreground / accent tokens) and the scale (fixed by the design system); Tier 3 components (`variant` × `color` → role classes). A component consumes role tokens, never ramps and never the seed — reaching past the role layer is what makes dark mode a second component tree instead of a mode flip. Light and dark are one re-pointing of the role layer, not a parallel stylesheet. Lightness is fixed by the design system, and hue and chroma come from the seed, so any brand colour yields a consistent ramp. A component reads the scale through the size maps, never a number of its own; the scale ships as tokens in `support-web-ds-ts` 2.0.0.

`@saasplane/support-web-ds-ts` 2.1.0 builds the panel container, the contexts that carry the size and the level, the part and `flush` of a place, the theme's choices, the inset of the main area, the page's fill, the layout's own measures, and how the navigation behaves.

`web-surface-ts` is the `ts` provider's showcase: a plain web app on the design system itself, built and served by Vite as every web application is, with no Storybook. Its index is read from the story files at build time; a page is `/<story-id>`, and a route a reader never opens on purpose starts with `_` (`/_frame/<story-id>` draws a page alone, `/_examples.json` lists the code examples). The rail is the design system's rail layout and lists no Playground. The Playground is generated from each package's symbol index and stands after a unit's examples, and each code example is one whole file in the unit's private `_examples/` folder, carried as `SPSurfaceExample`. **An example names sample records by id** (`RULE.SUPPORT.SURFACE.722` · MUST · skill:spn-surface/design): a person, an organization, a plan, a course, an address, an email or an amount that Atelier's records hold is read by type and id through the example records provider (`useDSExampleRecord`, `useDSExampleRecords`), never written into the example as its value. The outline in `delivery-showcase.md` leaves one measure to the stack, the width under which a page is narrow: in this showcase a page is narrow below 768 px.

### What a page writes for each unit

**A page kind or a pattern asks a few things of a page, and in the ts design system the page passes each one and the unit does the rest.** `architecture-components.md`, `architecture-widgets.md` and `architecture-containers.md` state the rule or the advice behind each row, and the choice table of each unit in those refs gives the values its cases write; this table says what a page on this stack writes for it, and a row that says *nothing* is a thing the unit already does. Where a row is advice, a partner's own choice stands, and the page writes that choice instead.

| The page kind or pattern asks | What the page writes |
| --- | --- |
| the `LIST` layout on a phone | the page reads the live device, `useDSContext().device`, and lists `LIST` on a phone. `DSDataTable` reads no device type, and follows the layouts its page lists each time it draws |
| a line of the `LIST` layout | the page gives each record as an item line, `DSItem`, with its title, its description and its facts. The table's rows carry no padding of their own and answer the pointer, so the page writes no padding and no hover. In a list the row carries the link, the chosen fill and the arrow, and the item line inside it carries none; `DSItem` takes no `selected` |
| the picture and the end of an item line | the page gives the picture to `media` as data of one kind, `ICON`, `MARK`, `AVATAR`, `AVATAR_GROUP` or `CUSTOM`, with no size (`RULE.SUPPORT.SURFACE.130` · MUST · skill:spn-surface/design). It gives what stands at the end, which is data, a badge, a count or a status and never an action, to `endNode` (`RULE.SUPPORT.SURFACE.131` · MUST · skill:spn-surface/design) (`RULE.SUPPORT.SURFACE.178` · MUST · skill:spn-surface/design). The actions of a head are the other blocks of its header, and they take their size and look from the place. `DSItem` takes no `startIcon` and no `actions` |
| the record in view, beside a data table or under it | the page gives the id of that record as `selectedRecordId` in the `data` of the table's config, usually read from the address. The table holds no state for it (`RULE.SUPPORT.SURFACE.125` · GUIDE) |
| a card with a head, drawn from data (a card that shows its own info is a `DSCard`) | the page gives `DSCardWidget` its `header`, its `parts` of the kinds `ITEMS`, `LIST` and `FREE`, and its `footer`. The widget places the head, the rows and the empty words, so the page writes no padding (`RULE.SUPPORT.SURFACE.127` · MUST · skill:spn-surface/design). The small head of a part takes `headerActions`, drawn as the head of a group (`RULE.SUPPORT.SURFACE.181` · MUST · skill:spn-surface/design) |
| subjects compared across the same settings | the page gives `DSComparison` its `subjects` (each with `actions` of its own where it has some, such as an Edit, drawn in its head), its `groups` of rows, each a data field's `config` with a value for each subject or a `CUSTOM` row with a `renderer`, and `differencesOnly`. The composite draws every value through `DSDataFieldView` and marks a value that differs from the most common value of its row, or from the subject `baselineKey` names (`RULE.SUPPORT.SURFACE.181` · MUST · skill:spn-surface/design) (`RULE.SUPPORT.SURFACE.184` · MUST · skill:spn-surface/design) (`RULE.SUPPORT.SURFACE.193` · MUST · skill:spn-surface/design) |
| a section of a website: one part of a page with a fill of its own | the page uses `DSSectionContainer` and writes no padding, no maximum width and no gutter. The room above and below comes from its `size`, the room the design language of a site's page sets when unset, and the app's elsewhere, the sides are the layout's space, `--layout-space`, and the section hands that size to what it holds. `parting`, `pattern` and `fadedEdges` come from that design language, and the section's own prop wins. A `flush` section draws no room of its own on any side (`RULE.SUPPORT.SURFACE.313` · MUST · skill:spn-surface/design). It holds one child and hands down no level; what stands in it sets its own. It reaches the edges of its place; that a page sets it straight in a place, and not in a panel, a card, an overlay or the nav column, is advice. To paint one section the app gives `className`, which sets `--surface-fill` and nothing else, and `painted` names the mode of that colour where it differs from the page's (`RULE.SUPPORT.SURFACE.243` · MUST · skill:spn-surface/design) (`RULE.SUPPORT.SURFACE.247` · MUST · skill:spn-surface/design) (`RULE.SUPPORT.SURFACE.254` · MUST · skill:spn-surface/design) (`RULE.SUPPORT.SURFACE.192` · MUST · skill:spn-surface/design). The section never frames itself; what stands in it is flat, boxed or raised by what it does for the visitor, and a media by its kind, which is advice (`RULE.SUPPORT.SURFACE.293` · MUST · skill:spn-surface/design) |
| a grid of features under a heading | the page uses `DSFeatureGridSectionContainer` where it writes a section, and gives it `section` (the section's props but its child and `flush`), `heading` (the words, facts and actions of a feature) and `grid` (`IDSGrid`: `desktop`, `tablet` and `mobile` columns, each 1 to 4, and `borderType`), and may take `reveal` (the heading and the cells moving in once as they scroll into view) and, through `section`, `inset`. Each cell is a `DSFeature` that names its own `pageLevel`, `GROUP` for a short point under the heading and `WIDGET` for a thing of its own or a plan. The data decides when a section is a grid section, and `site-patterns.md` gives its uses: a set of features that are each a thing of their own under one heading, while a `DSFeature` with items holds its own parts or points under its own heading, with media or without (`RULE.SUPPORT.SURFACE.259` · MUST · skill:spn-surface/design) (`RULE.SUPPORT.SURFACE.271` · MUST · skill:spn-surface/design) |
| a time shown as how long ago | the page writes `type` as `AGO` on `DSFormatDate` or `DSFormatDateTime`, and no time format where the app's is meant (`RULE.SUPPORT.SURFACE.122` · GUIDE) (`RULE.SUPPORT.SURFACE.123` · MUST · skill:spn-surface/design). A log of what happened shows the date and the time |
| the paging in the footer of the panel | the page puts an element in `DSPanelContainer.Footer` and gives it to the table as `settings.pagination.footerElement` |
| a value changed in its cell | the page puts `edit` on one column of the `TABLE` layout, and on the `LIST` layout. The value is text |
| a way back above the title line | the page gives `DSPanelContainer.Header` the address to go back to and its words, `backLabel`, and the header draws the way back as a row above its title line, the row of `DSPageHead` (`RULE.SUPPORT.SURFACE.108` · MUST · skill:spn-surface/design). No core unit places the two parts of a `RECORD_HOME` page with its `GROUPS` case (`RULE.SUPPORT.SURFACE.099` · MUST · skill:spn-surface/design). On the web, the stack's own page frames place them, and their widths are the named choice for a narrow part of groups (`RULE.SUPPORT.SURFACE.119` · MUST · skill:spn-surface/design). A page writes no width |
| the head of a page that holds several panels | the head stands above the panels, outside any frame, as an item line at the level `PAGE` with its way back. The page gives the title and the address to go back to, and writes no row, no back button and no padding (`RULE.SUPPORT.SURFACE.120` · GUIDE) |
| tabs in a `flush` part | the page writes no padding for the tabs or for their panel. The tabs place their first tab and their panel by the inset of their place (`RULE.SUPPORT.SURFACE.118` · MUST · skill:spn-surface/design) |
| the head of a page, or of a part of a page | the title of a header is an item line. A panel that is the whole page says so with `fullPage`, and its header is then the page head (`RULE.SUPPORT.SURFACE.179` · MUST · skill:spn-surface/design); any other box gives the level of its kind: `CONTAINER` for a panel or an overlay, `WIDGET` for a card, `GROUP` for the head of a part of a card widget (`RULE.SUPPORT.SURFACE.107` · MUST · skill:spn-surface/design). The item line takes no `size`, and the heading element follows the level (`RULE.SUPPORT.SURFACE.106` · MUST · skill:spn-surface/design). A page that holds several panels writes `DSPageLevel` with the level `PAGE` and the part `HEADER` for its head (`RULE.SUPPORT.SURFACE.178` · MUST · skill:spn-surface/design). The page writes no type step and no heading element |
| the padding around what a card holds | the page writes none. A part of a card pads itself, from the size of the card. The page writes `flush` on a part whose content reaches the edge of the card, such as a list or a picture. A card hands its size to what it holds (`RULE.SUPPORT.SURFACE.114` · MUST · skill:spn-surface/design) |
| where a title starts | the page writes no prop and no padding. The part that holds an item line at the level `PAGE`, `CONTAINER`, `WIDGET` or `GROUP` gives it no padding at its two sides, and in a `flush` part the inset of its place (`RULE.SUPPORT.SURFACE.109` · MUST · skill:spn-surface/design). An item line draws no padding or highlight of its own, and a page writes no `bleed` (`RULE.SUPPORT.SURFACE.175` · MUST · skill:spn-surface/design) |
| a control alone on its line, or an action of a field | the page puts every control a person sets in a `DSForm.Field`, a lone checkbox or switch too, and writes `showBlankLabel={false}` on a field with no label alone on its line in a column. A field's own action, such as *Forgot password?*, goes to `labelEndNode` (`RULE.SUPPORT.SURFACE.169` · MUST · skill:spn-surface/design) (`RULE.SUPPORT.SURFACE.171` · MUST · skill:spn-surface/design) |
| a confirmation before an act | `DSConfirmPopover` for an act a person can undo, such as activate, deactivate or remove from a list, and `DSConfirmDialog` for an act that cannot be undone, such as delete. Both stay open while the act runs |
| the actions that close the work of an entry | over the page, in a dialog, a sheet, a drawer or a popover, the page puts them at the end of the footer, the action that leaves first and the main action last. In an entry that is a page of its own it puts them at the start of the footer, the main action first, and gives `DSPanelContainer.Footer` `sticky` so they stay in view on a long form (`RULE.SUPPORT.SURFACE.367` · MUST · skill:spn-surface/design). A value changed in place keeps its two actions beside the box, the one that saves first. The main action is a solid button and the action that leaves is an outline button |
| an empty message of the data table | plain text, which the table draws as `DSEmpty` with the text as its title and a default icon. A page that needs a description or an action there gives its own `DSEmpty` |
| a sheet a person works in while the page stays usable | the page turns `modal` off on `DSSheet`. The sheet then stands beside the page and draws no scrim. On a phone it stays modal |
| a row or a grid of blocks in a part | the page writes it, with its gap from the scale, or uses a unit for it where its stack provides one. The foundation defines no block for it |
| a medium entry on the full screen on a phone | nothing. `DSSheet` takes the full screen on a phone by itself |
| fewer fields in the filter bar at a tablet | nothing. `DSDataFilters` holds fewer by itself, and `moreLimitTablet` sets how many |

### What a unit does not do yet

A unit that does not do a thing yet is a gap of the unit, named under *Missing* and proposed to the design system, never closed by a private copy inside a module. Today the ts design system has two:

| The unit | What it does not do yet |
| --- | --- |
| `DSDataTable` | it changes a value in its cell only where the value is text. A choice, a date or another kind is not changed in a cell |
| a strip of steps | the design system has no unit for one, which A record and its steps draws as plain words |

### The app's contract on the web today

The app construct states its contract in five groups; this is each as the package holds it.

| Group | On the web | Gap |
| --- | --- | --- |
| The person's grants | `IDSAppContextInfo.permissions` and `.enablements`, read through `useDSAppAuthz` | none |
| The person's preferences | `IDSAppContextInfo.languages`, `.languageCode`, `.countryCode`, `.currencyCode`, `.timezone`, `.dateFormat`, `.numberFormat`, `.timeFormat`; `IDSAppContextProps.translate` | none |
| The look | `IDSContextProps.theme` (`IDSTheme`), `themeChoice`, `setTheme`, with the defaults in `DS_THEME_DEFAULT` | none |
| The device | `IDSContextProps.device`: `screen`, `orientation`, `isTouchDevice` and three booleans for phone, tablet and desktop, kept live by `DSApp` | the three booleans repeat `screen` |
| The seams | `navigate`, `transformImageUrl`, `getImagePlaceholderUrl`, `getImageErrorUrl`, `handleUnauthenticated`, `DSOverlayContext`, `useServiceExecutor` | none |
| — | `IDSAppContextProps.app`, the web app's own handle | the web's alone: it stays in this provider and never joins the construct |

## No file under `_shadcn/` is edited by hand

The shadcn CLI emits or copies every file under `_shadcn/`, the hooks and helpers included — the rule covers the whole folder, stated in full in `architecture-app.md`. Make the change a component needs in its `DS*` wrapper. Run the CLI again to refresh a file; re-point the tokens to change a look, because an edited primitive loses the edit at the next regeneration.

## Figma beside the code — 🔮

The Figma provider draws the library, and it lives in `01-figma/` of this construct's capability. The `ts` provider builds code, in `02-ts/`, and the showcase it must prove against is stated in `delivery-showcase.md`'s capability. The library the Figma provider draws is the book's own standard, `delivery-library.md`, and the drawing is never code: the library and a code provider are never the same folder (`RULE.SUPPORT.SURFACE.006` · MUST · skill:spn-surface/design).

## Boundary

This ref states who realizes Surface, and what every provider owes and refuses; the Figma provider's own chapters are restated in `delivery-library.md`. It stops at the edge of that obligation. It does not state which blocks or vocabularies exist — that is every ref before this one. It does not state how the library draws a block — that is `delivery-library.md`. It does not state what a provider's showcase must show — that is `delivery-showcase.md`. The TypeScript stack's component shape, its naming and its file structure are the stack's own, and the stack's build steps state them. Nor does it list a provider's own packages, folders or files; each provider's own folder in the capability does.

## Proof

No check reads a page against these rules yet. A review applies them by reading the page and by running each task.
