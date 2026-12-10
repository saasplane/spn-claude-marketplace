<!-- spn:restates
{
  "docs": [
    {
      "path": "spn-foundation/docs/02-constructs/02-support/02-surface/15-delivery-showcase.md",
      "seen": "8d931ebd"
    },
    {
      "path": "spn-foundation/docs/04-capabilities/02-support/02-surface/15-delivery-showcase/",
      "seen": "7561216a"
    }
  ]
}
-->

# Delivery Showcase — The Proof Every Realization Delivers

Source of truth: the foundation's Delivery Showcase construct (`docs/02-constructs/02-support/02-surface/15-delivery-showcase.md`) and its capability chapters (`docs/04-capabilities/02-support/02-surface/15-delivery-showcase/`). Delivery Showcase is the fifteenth of sixteen Surface constructs.

Read this before you add a unit to a showcase, or before you judge whether one is complete. A stack that realizes Surface proves it with a showcase: a running catalogue that shows how every unit is used, like the web's Storybook. Every stack follows the same outline with its own tool — Storybook on the web, a showcase app on native. A showcase is for a developer or a partner who is about to use a unit. A partner is an organization that builds its own SaaS platform on SaaS Plane. It shows how a unit is used, and it is not a test of the system. **The thing to unlearn: nobody lays out a page of a showcase.** A unit declares a few facts about itself, and its page is derived from them. A stack builds the frame that derives the pages, never an outline of its own.

## The rule — 🔮

1. A showcase's sidebar opens on one page, Home, then holds seven sections in this order: Core, App, Layout, Container, Widget, Components and Packs. Packs holds one part for each pack, Artifact, Content, Analytics and Data, each opening on its Overview and then holding its units by the same layers in the same order, `App`, `Page`, `Container`, `Widget` and `Components`, a layer the pack has no unit for left out. Beside the sidebar stands the showcase's site, three pages written as a small website, Overview, Get started and the folder Sample apps. The site's pages and the sample apps are no entry of the sidebar; each opens by its own address and stands full page with no sidebar, and Home and every unit page keep the sidebar. Core is the ground every group stands on, and App, Layout, Container, Widget and Components are the Surface standard's groups, from the whole app inwards, each a section of its own and none nested inside another. A group of units sits in a section, belongs to one layer of the design system, and opens with its Overview.
2. A unit has its pages in one order, the one the page model states (`RULE.SUPPORT.SURFACE.425` · MUST · skill:spn-surface/design): an Overview, a main page, a page for each type, a page for each scenario and its Screens, each when the unit has something for it. A unit's Playground is no entry of the sidebar, and the button in the footer of its Props section opens it. A unit stands in the sidebar as one entry, its main page, unless it has further pages, and then it is a group whose first page is the main page. Each case a unit's column names can be opened in its Playground by its prop values in the address, in light and in dark, because the design library's look of a unit is read from the running showcase (`RULE.SUPPORT.SURFACE.412` · MUST · skill:spn-surface/design).
3. A main page opens the same way on every unit, and then holds sections in one order.
4. A unit declares its tags: its group, its category, its showcase layout and what it has. Its page is derived from them, so no page is laid out by hand.
5. A section is one container. Its header holds a `DSItem` with the title and one line, and the section's actions as plain siblings. Its content is one card that holds the tabs, the preview and the code as one object. Its footer holds the actions that follow from the section.
6. The code of an example is the usage and every name the usage uses, declared, and it is shown whole.
7. A unit that writes a value shows the live value beside it in every example.
8. A size is a tab of the page or the section that shows the unit, and never a page of its own.
9. A showcase is built from the units of the design system it proves, and from nothing else.
10. A showcase is a showcase of the Surface and of the design system. It names no chapter of the book and no file of a repository's documents, and its links to the design library stay.

## Terms

| Term | What it means |
| --- | --- |
| Showcase | a running catalogue that shows how every unit is used |
| Partner | an organization that builds its own SaaS platform on SaaS Plane. It reads the showcase and opens the design library, and it does not hold the book |
| Layer | the layer of the design system that a group belongs to: Core, Components, Widgets, Containers, Layouts or App |
| Group | one part of the showcase's navigation, named by its path in the sidebar, such as `Components/Actions`, `Widget` or `Packs/Artifact/Container` |
| Unit | one component, widget, container or layout of the library |
| Main page | the first page of a unit: the opening, then its sections |
| Playground | the page of a unit where every prop is a control |
| Scenario page | a page of its own for one use of a unit that needs the whole width or the whole screen |
| Section | one named part of a page, drawn as one container. The sections of a main page are Usage, Sizes, Levels, Colors, Cases, States and Props |
| Card | the content of a section's container, in the container's frame, which holds the section's tabs, its preview and its code |
| Tab | one example of a section |
| Tag | one fact a unit declares about itself, from which its page is derived |
| Category | the tag that says what a unit is: Control, Display, Overlay, Composite, Utility or Screen |
| Showcase layout | the tag that says how much of a row a unit takes: Inline, Narrow, Medium, Wide, Full width or Full screen |
| Config object | an object that a prop takes, such as the config of a data table, explained under the props table |

## The layers, the groups and the units — 🔮

The sidebar opens on Home, then lists seven sections, each a root of the sidebar, in this order, none nested inside another, and the Packs stand after them, each pack grouping its own units by the same layers in the same order. Five of them are the Surface standard's groups, the layers its architecture builds a surface from: App, Layout, Container, Widget and Components, so a reader who knows the standard finds each by its own name. The first layer, the core, is Core, and it comes straight after Home, because every group stands on it; the groups follow from the outside in, the order a screen is built in. The levels of a page that are not groups, Page, Group, Content and Inline, hold no unit, so they are no section: the Core page Page levels tells every level.

| Section | What it holds |
| --- | --- |
| Home | one documentation page, the first of the sidebar. It says how the showcase is laid out, then gives each section from Core to Widget a part of its own with that section's main units as links, and gives Components one part whose links are its groups, each opening the group's Overview. Each part names its file of the library |

The showcase's site stands beside the sidebar and is no section of it: three pages written as a small website, Overview, Get started and the folder Sample apps, each opening by its own address and standing full page with no sidebar. The Overview opens on its hero, whose picture is *How a screen is built*: one live picture of the groups, one inside the next on the ground of the standards, each labelled, linked to its section and named with its file of the library; it then says why the design system exists, why it is driven by data and by interaction, what the standard lets an app change and what it gives a coding agent, and ends on the ways to Get started and the sample apps. Sample apps holds the sample apps, one page each, built only from the units of the design system. A page is one row and the app: its name, a switcher for the device it is shown on, and *Open full screen*, then the app live in that device. On a desktop or a tablet the switcher offers Desktop and Tablet; on a phone there is no switcher and no frame, and the app stands in its own phone layout at the page's full width. The showcase's Sites can also hold site samples generated from a design language for a brief: whole pages the agent makes from the language, which prove that the language can generate a site. They are different from a language's own samples, which show each of its choices one by one and stand beside the language at `docs/artifacts/design-languages/<lang>/`, as the Design Language states.
| Core | an Overview, then Colour, Type, Scale, Icons, States, Motion, Primitives, Page levels, Patterns and Inline alignment. Page levels tells every level a unit stands at, Page to Inline, with its look, its size and a live example |
| App | its Overview, then `DSApp`, `DSContext` and `DSAppContext` |
| Layout | its Overview, then `DSLayout` and its layouts, and `DSSiteLayout` |
| Container | its Overview, which names the level its units stand at and links Page levels, then the containers |
| Widget | its Overview, which names the level its units stand at and links Page levels, then the widgets |
| Components | Typography, Media, Actions, Entry (Fields, Pickers, Compound fields), Composites, Charts, Display, Navigation, Structure, Feedback, Overlays, Popovers, and Utility last |
| Packs | one part for each pack, each opening on its Overview and then holding its units in the same layers and the same order as the sections above: `App`, `Page`, `Container`, `Widget` and `Components`. A layer a pack has no unit for is left out. A unit's `Cells` and `Screens` pages stay beside the unit, and the sub-pages of a unit keep their place under it. A pack with more than six units in `Components` names a family of them as a group of its own, `Packs/<Pack>/Components/<Family>` |

The group of a unit is its path in the sidebar, so the title of a unit is its group and its name. A unit does not choose its layer: the layer follows from the group, and for a pack unit from the layer that follows the pack's name, a `Page` unit standing in Layouts.

| Layer | Its groups, in order |
| --- | --- |
| Core | Core |
| Components | `Components/Typography` · `Components/Media` · `Components/Actions` · `Components/Entry/Fields` · `Components/Entry/Pickers` · `Components/Entry/Compound fields` · `Components/Composites` · `Components/Charts` · `Components/Display` · `Components/Navigation` · `Components/Structure` · `Components/Feedback` · `Components/Overlays` · `Components/Popovers` · `Components/Utility` |
| Widgets | `Widget` |
| Containers | `Container` |
| Layouts | `Layout` |
| App | `App` |
| Packs | `Packs/<Pack>/App` · `Packs/<Pack>/Page` · `Packs/<Pack>/Container` · `Packs/<Pack>/Widget` · `Packs/<Pack>/Components`, each group in the layer its name gives, and `Packs/<Pack>/Components/<Family>` for a family of more than six |

The theme is not a page. A floating theme bar on every page is the one place it is set (`RULE.SUPPORT.SURFACE.212` · MUST · skill:spn-surface/design): the brand colours, the mode (System, Light and Dark, System first) and Theme, which opens the theme's one sheet, and no page draws a Theme button of its own. The theme a person chooses is saved in the browser and followed by every page. The bar stands on the page itself alone, never in a frame, a picture, a thumbnail or a screen opened full screen; it never covers content, keeping room at a page's end, shrinking to a small pill on a reference page while the reader scrolls down and opening on hover or focus, and on a phone showing the colours and a *more* button.

The tool's chrome keeps only what a reader of the public site uses (`RULE.SUPPORT.SURFACE.212` · MUST · skill:spn-surface/design): the search, the sidebar, a way back to the site at the toolbar's start, which the site's bar names Showcase (`RULE.SUPPORT.SURFACE.302` · MUST · skill:spn-surface/design), the device as one group of icon toggles (Desktop, Phone, Tablet portrait and Tablet landscape, each named, the chosen one pressed, kept between pages) and the code toggle, one icon toggle in the same look, in the toolbar, a link to the page, and on a component page the controls and the accessibility checks. The sidebar opens with every section and folder expanded down to the units, each unit closed until the reader opens it, and keeps a reader's own choices. A tool or menu that serves the people who build a component goes, by the tool's configuration where it has a setting and by its stylesheet only where it has none. The public site is a static build: every page comes from code at build time, and nothing in a browser creates, changes or saves a story, an argument or a source file. The site's pages (Overview, Get started and Sample apps) show no toolbar, and on a phone no bottom bar with the page's path; Home and a unit's pages keep their toolbar (`RULE.SUPPORT.SURFACE.289` · MUST · skill:spn-surface/design).

Home, the site with its sample apps, and Core hold pages, and every other group holds units. Core holds the pages Colour, Type, Scale, Icons, States, Motion, Primitives, Page levels, Patterns and Inline alignment. App holds three units, `DSApp`, `DSContext` and `DSAppContext`, each with exactly two pages in the sidebar: its Overview and its main page, whose Props section opens its Playground. A group of units opens with its Overview, also when it has one unit, and a unit sits in exactly one group. Every layer but App matches a library file: Core to Layouts are DS 1-core to DS 5-Layouts. App has no file of its own: the theme's choices are variables of Core, and the rest of the app's contract stays in words.

The table of units below lists the core units, the ones the constructs name, and every stack's showcase holds them all.

- **A showcase MUST also show the units its stack provides on its own, and MUST mark each one as the stack's own** (`RULE.SUPPORT.SURFACE.083` · MUST · skill:spn-surface/design). A developer or a partner uses those units too, so the showcase is where they learn them. The mark tells a reader that the unit belongs to this stack and that another stack may not have it.
- **A unit of the stack's own MUST declare that it is, and the showcase MUST show that on its card in the group's Overview and in the opening of its main page.** It stands in the group whose job it does, after the units the constructs name. It has no drawing in the library, so its Figma group holds a dash, as a missing value does. The table below does not list it, because the book does not name it.
- **A unit that is shown with no such mark MUST be one the constructs name.** An unmarked unit that no construct lists is evidence of a second standard, not of this one.

The Core pages Colour, Type, Scale, Icons and States each cover every section that the library's Core page of the same name has. A section is covered when it has a home on that page under the same name, each subsection the library names is a tab of it under the same name, it shows the same tokens with the same values, each row shows the book's job line, and it has the one line that the library's header has. The showcase may cover a section by a section of the page, a tab or another page of the story, keeps its live components, its code and its teaching sections, and may hold more than the library does. The library's file lists the sections, in "A section of the Core file". Motion shows the motion tokens of the standards. Primitives, Patterns and Inline alignment stay in the showcase alone, since they show components and the Core file holds none.

A group's Overview names the group, says in one sentence what its units are for, and holds one card for each unit: its name, its category, one sentence, a small live example with real words, and the pages the unit has.

Each unit below is listed with its category, its showcase layout and what it has. *None* means the unit has none of the eight things a unit can have.

| Group | Its units |
| --- | --- |
| Components/Typography | Display · Wide: `DSText` colours, content. Display · Inline: `DSKbd` sizes, content, data |
| Components/Media | Display · Wide: `DSAspectRatio` content. Display · Inline: `DSIcon` sizes, colours, states, content · `DSMark` sizes, colours, variants, content · `DSImage` sizes, states, content |
| Components/Actions | Control · Inline: `DSButton` sizes, colours, variants, states, content, opener. Control · Wide: `DSButtonGroup` · `DSToolbar` sizes, content each |
| Components/Entry/Fields | Control · Medium: `DSInput` · `DSInputNumber` · `DSInputOTP` sizes, states, content, value each · `DSInputPhone` sizes, states, value · `DSTextarea` sizes, states, content, value · `DSCheckbox` sizes, states, value · `DSCheckboxGroup` sizes, states, content, value, data · `DSRadio` sizes, states, content, value · `DSRadioGroup` sizes, states, content, value, data · `DSSwitch` sizes, states, value · `DSToggle` sizes, colours, states, content, value · `DSToggleGroup` · `DSToggleGroupMulti` sizes, colours, states, content, value, data each · `DSSlider` · `DSSliderRange` sizes, states, value each · `DSTagGroup` sizes, states. Control · Inline: `DSLabel` sizes, states |
| Components/Entry/Pickers | Control · Medium: `DSSelect` · `DSSelectMulti` · `DSAutocomplete` · `DSAutocompleteMulti` sizes, states, content, value, data each · `DSDatePicker` sizes, states, content, value · `DSDateRangePicker` sizes, states, content, value, data · `DSTimePicker` · `DSDateTimePicker` sizes, states, content, value each · `DSCalendar` states, value · `DSColorPicker` sizes, states, value. Composite · Medium: `DSCommand` sizes, states, content, data. Overlay · Medium: `DSCommandPalette` sizes, states, content, opener, data |
| Components/Entry/Compound fields | Composite · Full width: `DSForm` sizes · a form; scenario pages All controls, Field behavior. Composite · Wide: `DSAddressForm` sizes, states, value · `DSAttachment` sizes, states, content, value, data · `DSAttachmentMulti` sizes, states, value, data · `DSJSONControl` sizes, states, value · `DSDataFieldForm` sizes, states, value, data · `DSDataForm` content · `DSDataFieldBuilder` states, content, value, data · `DSDataFieldDefinitionBuilder` · `DSDataRecordSchemaBuilder` states, content, value each · `DSDataFilterBuilder` states, content, value, data. Composite · Inline: `DSImagePicker` states, content, opener. Beside its Overview, Compound fields holds six family pages (see Field families) |
| Components/Composites | Composite · Full width: `DSDataTable` data; scenario pages Table, List, Grid, Record actions, Sticky columns · `DSDataFilters` sizes, content, data; scenario pages With overflow. Composite · Wide: `DSQuote` levels, content |
| Components/Charts | its Overview, then Display · Full width: `DSChart` sizes, states, content · `DSChartSparkline` sizes, colours, content · `DSChartTooltip` content |
| Components/Analytics | its Overview, then Display · Full width: `DSAnalyticsStat` sizes, states, content. Composite · Full width: `DSAnalyticsWidget` content |
| Components/Content | its Overview, which says the group holds the stack's own content units |
| Components/Display | Display · Wide: `DSAccordion` sizes, states, content · `DSAccordionGroup` sizes, content, data · `DSAddressView` sizes, states, content, data · `DSCard` sizes, content, opener · `DSCarousel` content · `DSCodeView` sizes, content · `DSDataFieldView` sizes, states, content, data · `DSDataUnit` sizes, states, content · `DSItem` sizes, content, opener · `DSItemCard` sizes, states, content, opener · `DSJSONView` data · `DSList` sizes, states, content, opener · `DSTable` sizes, content. Display · Inline: `DSAvatar` · `DSAvatarGroup` sizes, content each · `DSBadge` sizes, colours, variants, states, content, opener · `DSColorView` states, content · `DSItemFacts` levels, data · `DSRatingView` sizes, content |
| Components/Navigation | Control · Wide: `DSBreadcrumb` states, content, data · `DSMenubar` · `DSNavList` · `DSNavMenu` · `DSNavBarSide` · `DSNavBarTop` sizes, states, content, data each · `DSPagination` sizes, states, content, value · `DSTabs` sizes, states, content, data · `DSAnchor` states, content. Control · Inline: `DSLink` sizes, colours, states, content |
| Components/Structure | Utility · Wide: `DSCollapsible` sizes, states, content · `DSHScroll` · `DSScrollArea` content each · `DSSeparator` colours, content |
| Components/Feedback | Display · Wide: `DSAlert` sizes, colours, content · `DSProgress` sizes, colours, states, content · `DSProgressCircle` sizes, colours, states · `DSSkeleton` content · `DSEmpty` sizes, content. Display · Inline: `DSSpinner` sizes, colours, content. Overlay · Wide: `DSToast` colours, content |
| Components/Overlays | Overlay · Wide: `DSDialog` sizes, content · `DSConfirmDialog` colours, states, content · `DSDrawer` · `DSSheet` sizes, content each · `DSBackdrop` content |
| Components/Popovers | Overlay · Wide: `DSContextMenu` · `DSDropdownMenu` sizes, states, content, opener, data each · `DSHoverCard` · `DSPopover` · `DSConfirmPopover` states, content, opener each · `DSTooltip` sizes, states, content, opener |
| Components/Utility | Display · Wide · a table of types: `DSFormatCurrency` content · `DSFormatDate` none · `DSFormatDateTime` content · `DSFormatNumber` · `DSFormatTime` none each. Utility · Wide: `DSAuthz` content · `DSAnchorContainer` states, content, opener · `DSElementObserver` content · `DSSticky` states, content |
| Widget | `DSCardWidget` Composite · Narrow · sizes, content |
| Container | `DSPanelContainer` Composite · Full width · sizes; scenario pages Listing, Form, Dashboard |
| Layout | `DSLayout` Screen · Full screen · content, data · a page for each layout type: Rail, Dock, Top nav, Canvas. `DSSiteLayout` Utility · Full screen · content · an Overview |

### Field families — every type of a field, on one page of its family

Compound fields opens with its Overview and then six family pages, one for each family of the types of a field. A family page has a tab for each type of its family, named as a person names the type.

| Family page | Its tabs |
| --- | --- |
| Text | Text · Email · Phone · Web address · Person name · Rich text · Address |
| Numbers | Number · Quantity · Money · Duration |
| Choices | Yes or no · Single choice · Multiple choice · Colour |
| Dates and times | Date · Time · Date and time |
| Files and media | File · Files · Image · Images · Video |
| Built from fields | List · Range · Object |

A tab shows its type through five sections on one value.

| Section | What it shows |
| --- | --- |
| Definition | the field's settings, its filter, its sort and its column, through `DSDataFieldDefinitionBuilder` |
| Entry | the field filled in, through `DSDataFieldForm` |
| Reading | the same value read, through `DSDataFieldView` |
| In a table | the field as a column beside a candidate's name in a `DSDataTable` |
| Filter | the filter the definition asks for, drawn by `DSDataFilters`, or *Not filtered* |

Changing the definition changes every section below it, and what a person enters feeds the reading, the table and the filter. The Data section of `DSDataFieldDefinitionBuilder` shows the same families, one tab for each family with a cell for each type.

## The pages of a unit — 🔮

| What you see | How many | Where |
| --- | --- | --- |
| A group's Overview | one for each group of units | first under its group |
| A unit's Overview: what it is, its rules, its parts and the units it pairs with | one for each unit of the App, Layout, Container and Widget layers, and for each composite; a component has only its group's | first under its unit |
| A unit's main page | one for each unit | after its Overview |
| The Playground: the props of the main page's sections as controls | one for each unit that has a prop a person can set | no entry of the sidebar; the Props section of the main page opens it |
| A page for each type | one for each value of the prop that makes the unit's types, where the unit has one | after the main page |
| A scenario page | one for each scenario of a unit, where it has one | after the type pages |
| Screens | one section for each whole page of an app a cell shows, at the width of its device | last |

**A scenario is a section or a tab, unless the showcase layout is Full width or Full screen.**

| Showcase layout | Its pages | A scenario is | Where the code sits | How States are shown |
| --- | --- | --- | --- | --- |
| Inline | a main page, whose Props section opens its Playground | a section or a tab | in the card, beside the preview | as the cells of one grid, with the name of each state at the top of its cell |
| Narrow, Medium and Wide | a main page, whose Props section opens its Playground | a section or a tab | in the card, beside the preview; under the unit and its State panel, where the unit writes a value | as tabs, one state in each |
| Full width | a short main page of Usage and Props, whose Props section opens its Playground, and one page for each scenario | a page | in the card, under the preview | on the scenario pages |
| Full screen | a short main page of Usage and Props, and one page for each type of the screen | a page | in the card, under the embedded screen | on the page of each type |

A unit's main page is addressed by the unit alone, such as `components-typography-text`, and each further page by the unit, then `--` and the page's name, such as `--playground` or `--help`. A Core page whose address would be the same as its sidebar entry's id keeps `--main`.

A pack unit whose examples are the page types of the sites it serves keeps one Usage example, the richest real use. It shows the rest in one section of its own on the main page, **Page types**, between States and Props. The section has one tab for each site type, Help, Guide, Docs, Changelog, Blog and Common, then any other, and each tab holds that site type's page types one under another. The unit stays one entry in the sidebar. That is for a container, a widget or a component. Common holds the pages every site shares, such as Not found and Policy, and author pages are in Blog.

A page unit, such as `DSArtifactSitePage`, shows its page types on one further page for each site type, Help, Guide, Docs, Changelog, Blog and Common, then any other. Each page holds one tab for each page type, and each tab is a scenario: the running page, its code in the same card, and a line on what to change. Each page links back to the main page, and the main page ends with a link to each. This is the rule of one page for each scenario of a Full width unit, with the site type as the scenario.

- The main page of a Full width or a Full screen unit ends with a link to each of its other pages, each with a few words that say what the page shows.
- **A size is a tab, and never a page of its own.** The sizes of a unit are tabs of the page or the section that shows the unit, so a developer sees a whole use at each size. No unit has a scenario page for its sizes alone, whatever its showcase layout. The sizes of an Inline or a Content unit are the tabs of its section Sizes. The sizes of a Full width or a Full screen unit are tabs of a scenario page, or of a section of its main page. The sizes of the form are the tabs of *All controls*, and every control of the form follows the open tab.
- A scenario page shows its running result and, under it in the same card, the config that makes the scenario, as code, shown whole, with a comment line on each part that matters. Under the card, a few sentences say what to change to reach the neighbouring behaviour. A scenario page links back to its unit's main page, and to the explanation of each config object it uses. The link to a config object stands in the footer of the section that shows the config, at the footer's start.
- **An embedded screen fills the content of its section, from edge to edge.** It is the real screen, running, embedded in the card and scaled so that its whole width shows. It reaches every edge of the container's frame, so the frame's border and corners are the screen's frame. No margin, bar or empty strip stands beside it. *Open full screen* is an action of the section, so it stands at the end of the section's header, level with the title, and opens the real screen. On a narrow page the title and the action stay on one line where they fit, and wrap where they do not.

## The opening of a main page — 🔮

Every main page opens the same way. The opening is styled as a page of the book styles its own header: a first line, then one row of labelled groups.

```text
SAAS PLANE  |  DESIGN SYSTEM  |  {LAYER}
FIGMA  {link}  {last sync}  |  SHOWCASE  {layer}  {group}  {category}  {showcase layout}
{Unit name}
{short summary}
```

| Part of the opening | Holds | How it is drawn |
| --- | --- | --- |
| The first line | the product, the design system and the unit's layer | in small capitals with wide spacing, and a bar between its parts |
| Figma | two values, in this order: the link to the unit's drawing in the library, then the date and time of the last sync | the label *Figma* in small capitals, then each value as a small pill |
| Showcase | four values, in this order: the layer, the group, the category, then the showcase layout | the label *Showcase* in small capitals, then each value as a small pill |
| The name | the unit's name | as the title of the page |
| The summary | one short sentence that says what the unit is for | as plain text under the name |

- The two groups stand side by side, from the start of the row, with a bar between them. Figma is first and Showcase is second, and the bar is the same one that stands between the parts of the first line. On a narrow page the row wraps by group: a group moves to the next line as a whole, and no value is cut.
- **A group has one label, and a pill holds a value only.** The labels are *Figma* and *Showcase*. No pill carries a label of its own: the label of its group and its place in the group say what a pill means. Under *Figma*, the first pill is the link and the second is the last sync. Under *Showcase*, the pills are the layer, the group, the category and the showcase layout, in that order. The order is the same on every main page.
- The pill of the link opens the unit's drawing in the library, and reads the unit's name. A developer and a partner can both open it, because a partner is given the public library.
- The date and time of the sync are written for a person, in the reader's own zone: the date in words, a twelve-hour time with AM or PM, and the zone by its name, as in *4 Oct 2026, 9:40 PM IST*.
- **A missing value is a pill that holds a dash.** The pill keeps its place, so the order of the values still says what each pill means. The page invents no link and no date.
- No badge stands beside a title. No import line follows the opening.

## The tags a unit declares — 🔮

| Tag | Values | What follows from it |
| --- | --- | --- |
| layer | Core, Components, Widgets, Containers, Layouts, App | the first line and the Showcase group of the opening. The layer follows from the group |
| group | the groups above | where the unit sits in the navigation |
| category | Control, Display, Overlay, Composite, Utility, Screen | the Showcase group of the opening, and the unit's card on its group's Overview |
| showcase layout | Inline, Narrow, Medium, Wide, Full width, Full screen | where the unit stands in a preview, whether States stand in one grid or in tabs, where the code sits, and whether a scenario is a section or a page |
| has | sizes, levels, colours, variants, states, content, value, opener, data | which sections the main page holds, and which card a section takes |

A unit also declares its name, its short summary, and its link to the library with the instant of the last sync. A form declares that it is a form.

| Category | What it is |
| --- | --- |
| Control | a person acts on it |
| Display | it shows a value or content |
| Overlay | a person opens it |
| Composite | it is built from several other blocks |
| Utility | it draws little of its own |
| Screen | it is a whole screen |

| Showcase layout | The unit | Narrow preview |
| --- | --- | --- |
| Inline | takes its own content width, and as many as fit stand in a row that wraps | wraps |
| Narrow | takes a third of the row, so up to three stand side by side | two, then one |
| Medium | takes half the row, so two stand side by side, or the unit stands beside its State panel | one |
| Wide | takes the whole row, padded, so one stands in a row | one |
| Full width | takes the whole row, edge to edge | one |
| Full screen | is an embedded screen | one |

The words follow the layout width words of the surface core: Narrow, Medium, Wide and Full. The layer of a unit sets which showcase layouts it may take, and a layout declared outside its layer's list is a fault drawn on the unit's page.

| Layer | May take | Default |
| --- | --- | --- |
| App | Full width, Full screen | Full width |
| Layout | Full screen | Full screen |
| Page | Full width | Full width |
| Container | Full width | Full width |
| Widget | Narrow, Medium (a widget built for half a dashboard) | Narrow |
| Components | Inline, Narrow, Medium, Wide, Full width, declared for each unit | none |

The levels of a page line up with these. Page is Full screen with its layout and Full width without. Container is Full width, and a container an app places beside an aside shows that as a case of its page, never as its width. Widget is Narrow or Medium. Group and Content are Wide or Medium. Inline is Inline.

What a unit has is read from its own props.

| A unit has | When | What follows |
| --- | --- | --- |
| sizes | it takes `size` | the section Sizes |
| levels | it takes the level of the page, `pageLevel` | the section Levels |
| colours | it takes `color` | the section Colors |
| variants | it takes `variant` | no section: every tab of Sizes and of Colors shows each variant |
| states | the caller sets a state on it, such as disabled or working | the section States |
| content | it holds an icon, or a place that takes any block, or it has a choice under another prop's name | the section Cases |
| value | it writes a value | no section: every card shows the live value beside the unit |
| opener | something opens it, or it opens something | no section: the Usage example holds the thing that opens it |
| data | it is drawn from a list, a record or a config | no section: the Usage example holds real records |

A unit sits in one category, placed by what a developer mostly does with it. The formatters are one family and each shows a value, so all of them are Display, although their group is Components/Utility. **A wrong declaration shows as a fault on the page.** A missing tag, a layer that the group does not give, or an example for a section that the tags do not give, is drawn at the top of the main page, and the sections that still hold are drawn under it.

## Sections, and the card of a section — 🔮

A subsection is a tab and a cell is a card with its code, which stands beside a narrow cell and under a wide one by the width the page model reads from the unit's place. For a unit in the new form the order of a main page is the page model's (`architecture-components.md`, *The sections of the Main page*), whose sections hold the props by their category; the order below is the one for a unit not yet converted. A main page holds its sections in one order: Usage, Sizes, Levels, Colors, Cases, States, then Props. Usage is first and Props is last. A section appears only when the unit has something for it. A unit's own sections, where it has any, stand between States and Props.

**A cell that the library plans for a unit and the unit's Main page does not draw is a gap of the showcase, and it is fixed on the unit's page before its library page is read** (`RULE.SUPPORT.SURFACE.446` · MUST · skill:spn-surface/design). The library draws each cell from the showcase's record of it, so a cell the showcase lacks would be drawn in Figma by hand and the two would show different pages. Hover and pressed are the exceptions, because no page can hold them: the library drives them on the case rest.

**The showcase hands its units to the reader** (`RULE.SUPPORT.SURFACE.449` · MUST · skill:spn-surface/design). In its preview, `window.__SPN_SURFACE_UNITS__` holds the design system's exports by name, so the reader can tell which unit drew each part of a cell. Most units are anonymous `forwardRef` functions, so React's own names do not say which unit is which. It is set only in the showcase, never in the design system or an app.

| Section | Appears when the unit has | What it holds |
| --- | --- | --- |
| Usage | always | one example: the richest real use of the unit, one that an app would really have. The library draws the same use in the Usage band of the unit's section, and that band is what this Usage is proven against |
| Sizes | sizes | one tab for each size, `XS` to `XL`. Each tab shows every variant together, and not as a grid |
| Levels | levels | one tab for each level of a page, from `PAGE` to `INLINE`. Each tab shows the unit at that level |
| Colors | colours | one tab for each colour. Each tab shows every variant together, laid out as the tab of Sizes is |
| Cases | content | one tab for each icon or place the unit holds, and one tab for each choice of the unit that has no section of its own, such as a full width button |
| States | states | each state the unit is in, and nothing else: as the cells of one grid, with the name of each state at the top of its cell, when the showcase layout is Inline; otherwise one tab for each state, and a tab that holds several states shows them as the cells of one grid too. The grid is the rule of this section alone. A unit that is loading shows the state *Working* |
| Props | always | the props table and the unit's config objects. Its footer holds the link to the Playground |

**A choice that a unit has under another prop's name is a tab of Cases.** Such a choice is not a size, a level, a colour or a state. It is a kind of what the unit shows or holds, or a place where it stands: the shape of a skeleton, the placement of a drawer, or the number of digits of a code field. A unit with such a choice declares content, which gets the section named Cases, and each value of the choice is one tab of the section Cases. The choice never gets a section of its own under the name of its prop, and never a page.

**The States section holds states only. A choice made with a prop is a tab of Cases.** A state is what a unit is in: default, disabled, working, error, empty, read only, open, checked, selected or no permission. Full width, a placement, an orientation, a type, a count, and an option that keeps a menu open are choices that a caller makes with a prop, so each is a tab of Cases.

**A unit that takes the level of the page shows each level in the section Levels** (`RULE.SUPPORT.SURFACE.129` · MUST · skill:spn-surface/design). The level of the page is `pageLevel`, which takes `DSPageLevelType`, from `PAGE` to `INLINE`, and the units that take it are `DSItem` and `DSTabs`. `DSItem` has no size, so it declares levels and no sizes. A size and a level are two questions: the size sets the density of the unit, and the level sets its look at its place on a page. So the two stand in two sections. The tabs of Sizes show what the size alone changes, at one level, and they do not show every level at every size. A level is never a tab of Cases.

**A unit may add a section of its own after the sections its tags give.** A unit does so when it has a whole set of choices that none of the named sections names. Examples are the looks and the pinned parts of a table, the display of a code view, and the type of an address form. A section of its own is built as every other section is: a container with a title, one line, and one card of tabs. It stands after the sections that the tags give, which end with States, and before Props. A unit with several of them lists them in the order it wants them read.

**A unit that takes `scaleSize` shows every scale size, `XXS` to `XXL5`, smallest to largest.** The scale sizes are a set of choices that none of the named sections names, so they stand in a section of the unit's own. The section Sizes keeps the density steps, `XS` to `XL`. The units are `DSIcon`, `DSMark`, `DSAvatar` and `DSAvatarGroup`. The page Type of Core shows every type step, the larger steps of Title and of Heading among them. The page Scale of Core shows the scale sizes beside the size steps, and the page Icons shows every icon at each scale size.

**A formatter shows its types as one table, in a section of its own named Formats.** The table has one row for each member of the unit's format type, with none left out. Its columns are *Type*, the member as a developer writes it, and *Sample value*, the unit itself drawn live with one fixed input that is the same in every row. The section's line states that input once. The table is the design system's own table in the section's container, and it draws no border and no heading of its own. A second choice that changes the output, such as a time zone, stays fixed and is stated in the section's line. A formatter whose type is two types, such as the date and the time of `DSFormatDateTime`, has the members of both in one table, and each row changes one of them. A case that shows what the table does not, such as the size of a value or a format that comes from the app, stays as a tab of Cases.

**Usage is one example, and it keeps one case where it shows one use.** Several cases stand in Usage only when they are one use told in parts. A case that shows a choice of the unit is a tab under its own name, in Cases. The folded trail of a breadcrumb is a choice of the unit, so it is a tab of Cases.

A section opens on the tab its unit names. Where the unit names none, Sizes opens at `SM`, Colors at the primary colour, and any other section at its first tab. A section with one example has no row of tabs, unless that example carries a name of its own.

**Every section of a page is one container**, as `architecture-containers.md` states a container, on a main page and on a scenario page. It takes the container's three parts, in the container's one order.

| Part of the container | What it holds in a section | In the frame |
| --- | --- | --- |
| Header | at its start, the section's title, and under it one muted line that says what the section shows. At its end, level with the title, the section's actions, such as *Open full screen* over an embedded screen | only where the theme names it. Under the showcase's default theme it sits flat on the page |
| Content | the card: the tabs, the preview and the code as one object. The part is `flush`, because what it holds reaches the edge of the frame | yes, under every theme. The showcase's default theme names it |
| Footer | at its start, the actions that follow from the section, such as *Open the Playground* under Props | only where the theme names it. Under the showcase's default theme it sits flat on the page |

- The frame is the section's one border. It holds the parts that the showcase's theme names, and the content by default. A section writes no frame parts of its own. Under the default theme the frame holds the content only. Under a theme that names the header, the content and the footer, the title, the line, the actions and the footer are inside the frame with the card. What stands in the content draws no border and no corners of its own.
- A header's actions stand at its end, and a footer's actions stand at its start. An action of the header acts on what the section shows now. An action of the footer leads on from the section, to another page or to another part of the same page.
- Every section has a header. A section with no action that follows from it has no footer.
- The look of the frame comes from the theme, as an app's does. The showcase sets no frame part, no border, no fill and no corners of its own on a section, so a change of the container's look in the theme shows on every section. Its default theme names the content as the one framed part.
- No container stands inside another container. The containers construct refuses a container inside a container, and a section is a container. So an example that is a container, or a whole page of an app, is shown as an embedded screen in the content of its section. The screen is a page of its own, loaded in the section's content, and the frame of the section is the one frame that the reader sees.
- The opening of a page is the page's own header, and not the header of a container.
- **The showcase builds its page head and its section heads from the blocks it shows** (`RULE.SUPPORT.SURFACE.186` · MUST · skill:spn-surface/design). The head of a page is a `DSPageHead`, whose title line is a `DSItem`, with its description and its way back. The header of a section's container holds a `DSItem` and the section's actions as plain siblings, and the tabs of a section take their level from the container. It draws no heading with `DSText`, sets no class on a block of the design system and forces no type size, and an example builds nothing by hand that a block does: a mark beside a title is a `DSItem` with the mark as its media.

The content of a section's container is one card. The card holds the tabs, the preview and the code as one object. The container's frame is the card's border and its corners, so a section has one border and not two.

| Part of the card | On a wide page | On a narrow page |
| --- | --- | --- |
| Tabs | a row at the card's top, from its start. The open tab has a line under it in the primary colour, and a rule runs across the card under the row | the same row. When the tabs do not fit, the row scrolls sideways inside the card and never wraps |
| Preview | at the start of the card, on the card's own surface, with its unit placed by the unit's showcase layout | under the tabs, at the card's full width |
| Code | beside the preview, on a dark surface that reaches the card's end and bottom edge, with no gap and no frame of its own; open at first | under one bar across the card, which holds *Show code* at its start and the copy control at its end; closed at first. When open, the same dark block, as wide as the card, closing the card's bottom edge |
| Inside the code | what the cases declare once, then each case begins with a comment line that names it, then the usage. An empty line separates two cases. A copy control stands at the top of the code, at its end | the same. A long line scrolls sideways inside the block, and the page never scrolls sideways |

- **The code is the usage, with the declaration of every name it uses** (`RULE.SUPPORT.SURFACE.185` · MUST · skill:spn-surface/design): the lines a developer writes at the point of use, and over them the lines that give each name those lines use, with its real shape and type. Those are the data, the handlers, the services and the options. A state is declared with its hook, `const [plan, setPlan] = useState<string | null>(null);`, and the `valueLink` of a unit is declared from it, `const planLink = { value: plan, setValue: setPlan };`. A name that the design system, the contract, the support package, React or the browser gives is in scope. The code holds no wrapping function and no whole file, and an import only where a block shows a whole file.
- **A case declares what it uses by itself, and the card writes it once.** The card of a tab writes each declared statement once, over the first element, so a case reads alone and a tab does not repeat itself.
- **The code is shown whole, and is never cut.** The copy control copies all of it.
- Where the showcase layout is Full width or Full screen, the code stands under the preview, inside the same card.
- **Where the code of a tab is long, the code MUST stand under the preview for the whole tab** (`RULE.SUPPORT.SURFACE.151` · MUST · skill:spn-surface/design). The card then reads one way for every case of the tab, and a long sample does not squeeze the preview beside it. A case that needs the whole row does the same.

**A unit stands in its preview by its showcase layout, and an example sets nothing by hand.** The card reads the layout from the unit's declaration, in a preview of one case, in a preview of several cases, and inside each cell of the grid of States.

| Showcase layout | Where the unit stands | How wide it is |
| --- | --- | --- |
| Inline | in the centre of the preview | as wide as its own content |
| Narrow | at the start of the row | a third of the row |
| Medium | at the start of the row | half the row. Fields and pickers declare Medium, which holds them to half the row, and no rule reads a group name to hold a unit. A unit that writes a value stands beside its State panel in that half and the rest |
| Wide | at the start of the preview, in the middle of its height | the whole row, padded |
| Full width | at the start of the preview | the whole width of the preview |
| Full screen | the embedded screen fills the preview | the whole width, from edge to edge |

An example sets no alignment and no width to place its unit. A unit that stands in the wrong place has a wrong showcase layout in its declaration, and the declaration is corrected.

**A unit whose output is only text is a Wide unit, so its cases stand one under the other.** The unit is `DSText`, and the formatters: `DSFormatCurrency`, `DSFormatDate`, `DSFormatDateTime`, `DSFormatNumber` and `DSFormatTime`. `DSKbd` is a key cap and `DSLink` is an action drawn as text, so each keeps its own showcase layout.

**Several cases in one preview stand in a grid of cells of equal width, with as many columns as the layout allows, and the States section names each cell.** The States section may show its cases in a tab or with no tabs, and the rule is the same. One case stands at its own width at the start of the row, never stretched. In every other section (Usage, Sizes, Levels, Colors, Cases, and a section of the unit's own) the cases stand in the same grid of columns, and a case shows no name, because the code beside the preview names each case in a comment: the cases of an Inline unit stand in one row that wraps, in the centre of the preview both ways, each as wide as its own content. Each cell holds the title of its case at the top, and under the title the unit, placed by the table above. The title is aligned as its unit is: centred above a unit that stands in the centre, and at the start of the cell above any other unit. The space between cells is a token of the core.

| How many cells stand in a row | An Inline unit | A Narrow unit | A Medium unit | A Wide unit |
| --- | --- | --- | --- | --- |
| Desktop: a preview 32 rem wide or wider | up to four | up to three | up to two | one |
| Tablet: a preview from 24 rem to under 32 rem | up to two | up to two | one | one |
| Phone: a preview narrower than 24 rem | one | one | one | one |

- A grid has no more columns than it has cases. Three cases of an Inline unit stand in three columns where there is room for four, and two cases of a Medium unit stand in two. More cases than columns wrap to a next row of the same columns, so every cell has the same width.
- The width of the preview decides the columns, and the width of the page does not. A preview that stands beside the code is half as wide as the card, so its grid folds earlier.
- A grid never makes a page scroll sideways. A unit that is wider than its cell scrolls inside the cell.
- A preview of one case draws no grid and no title. The comment line of the code already names the case.
- A case that shows its unit at full width takes the whole width. A case does so when its code gives the unit's `fullWidth`, or when its tab is named *Full width*. In the grid of States such a case takes a whole row. In any other preview it is as wide as the preview. A unit is never drawn shrunk to its content, in the centre, where a case says it fills the width.
- **A unit that takes the width of its place MUST be shown full: one case flush, and several cases as padded sections** (`RULE.SUPPORT.SURFACE.150` · MUST · skill:spn-surface/design). A Full width unit takes the width, and so does a Wide unit that declares it does, such as `DSTable` and `DSList`. A tab of one case shows the unit from edge to edge of the preview. A tab of several cases shows each case as a padded section, with a line between two sections, as the parts of a card are drawn.
- Three kinds of case keep the form they have, and are not cells: the cases of a unit whose showcase layout is Full width, the cases of a unit that writes a value, and a case that is an embedded screen. Each stands at the whole width of its preview, one under the other.

**A unit that writes a value, and a form.** In every example of such a unit, the live value stands beside the unit, and the code goes under both. The live unit takes about three fifths of the row, and a field is held to 28 rem. Beside it stands a dark panel titled *State*, which takes all the room the unit leaves, with a copy control at the end of its title bar, a rule under the title, and under it the value the unit writes, live. From 768 px the unit and its State panel together are as wide as the card, and an example gives its unit no box, no least width and no scroll box to make this so. The code stands under both, at the card's full width. On a narrow page the panel stands under the unit, and the code behind the bar with *Show code*. The main page has no section for the value. A form takes the same card.

## Props and config objects — 🔮

Props holds the props table, which gives each prop in four parts: its name, its type, its default and what it does (`RULE.SUPPORT.SURFACE.138` · MUST · skill:spn-surface/design). **Only the description of a prop MUST wrap** (`RULE.SUPPORT.SURFACE.152` · MUST · skill:spn-surface/design): the name, the type and the default each stay on one line, and a table wider than its place scrolls sideways inside its frame. It says nothing about the control that a playground draws for the prop. The type is said truthfully, and it is never a sample and never left out. An enum that many units share is said by its name, such as `DSIconType`, and the name links to the page of Core that shows its values where there is one. An enum of the unit's own is said by its values, and so is the part of a shared enum that a unit takes. Every other type is said by its kind, such as a text, a number or a yes-or-no, or by the name of its shape. The default is the value that the playground of the unit gives the prop. The link to the Playground follows from the section, so it stands in the section's footer, at the footer's start. On a narrow page each prop is a small block of its own.

A unit whose props take objects explains each object under its props table, in a part named *Config objects*. Each object has a part of its own: one sentence on what it is for and what takes it; a table of its fields with the name, the type, the default and what each does; and an example of the object as code. A field that is itself an object links to the part that explains that object. The main page explains each object in general, and a scenario page explains one config in particular.

## The container's pages, and the units of App — 🔮

The pages of `DSPanelContainer` show every variant that `architecture-containers.md` states, each as a real page of an app, as an embedded screen in the content of a section, never as an empty box. No container stands inside another container. Its main page says what a container is for under the opening. It then shows the parts, the parts a frame holds, each look that the `surface` makes, and a part with its inset and with `flush`, as tabs of sections of the container's own. Those sections stand after the sections that its tags give and before Props. A listing, a form and a dashboard are one scenario page each.

App is three units, and none has a page beyond its Overview and its main page, whose Props section opens its Playground; a case such as the theme's defaults or the device is a section or a tab of the main page. The main page of `DSApp` embeds one sample app for each job of a layout under its Usage, one tab each: an admin app in Rail, a profile in Dock, a website in Top nav and a sign-in on Canvas, with the app's theme settings in a sheet, and the sample app takes the theme those settings apply (`RULE.SUPPORT.SURFACE.207` · MUST · skill:spn-surface/design). The pages of `DSLayout` draw the same samples, and the admin app holds one working page for each of the fourteen app page kinds. The Playground of `DSApp` and of `DSContext` chooses the theme the page's `DSApp` is given.

- **A sample is designed from its purpose before its units are chosen** (`RULE.SUPPORT.SURFACE.207` · MUST · skill:spn-surface/design). Name what the person came to do and the one main action, group the controls by intent, place each beside what it relates to and draw alternatives as equals, then pick the units that carry that. A sample built from a list of parts is a page of parts.
- **A sample speaks as the product it stands for.** Its titles, descriptions and values are the product's own, such as *Northwind Traders* and *Every order your customers placed*, and never the name of a pattern, a unit or a level. The pattern a page follows is named in the code and in the tables of the Overview, never on the page.

## Built from the design system's own units — 🔮

**A showcase is built from the units of the Surface it proves.** Every control, text, row of tabs, container, table and code view on a page of a showcase is a unit of that design system, drawn with its tokens. This holds for the page around a preview as well as for the preview: the opening, the sections, a group's Overview and a documentation page.

| On a page of the showcase | Is the unit |
| --- | --- |
| a pill of the opening | `DSBadge` |
| the first line, a label, a title, a muted line and a summary | `DSText` |
| a bar between two parts of a line | `DSSeparator` |
| a section | `DSPanelContainer` |
| the row of tabs of a card | `DSTabs` |
| the props table, and the table of a config object's fields | `DSTable` |
| the code of an example | `DSCodeBlockView` |
| an action, such as *Open full screen*, *Open the Playground* or the copy control | `DSButton` |

- Every colour and every space on a page is a token of the core. A page of a showcase sets no value by hand.
- **Where a showcase cannot be built from a unit, that is a fault of the unit.** The fault is fixed in the design system, and the showcase then uses the unit.
- **A showcase keeps no part of its own in a unit's place.** It holds no control, no row of tabs, no container, no table and no code view that the design system does not hold.

## The rules of every page — 🔮

- A showcase is read by a developer or a partner, and both are about to use a unit.
- A showcase names no chapter of the book, no file or folder of a repository's documents, and no row of a register. A partner holds the published design library and the showcase, and does not hold the book, so a page says in its own words what a reader needs to know.
- A link to the design library stays: the first page of a showcase links to it, and so does the opening of a unit's main page. A partner is given the public library, so a developer and a partner can both open every such link.
- The words inside a previewed unit are what an app shows a person, such as *Save changes* or *Add member*, and never the name of a size or of a variant.
- A size named in words is written out: X Small, Small, Medium, Large, X Large. A tab keeps the short name, `XS` to `XL`.
- The showcase opens at the default size the apps use, `SM`. An example gives a size only where size is what it shows.
- An action's example shows the primary colour.
- A thing inline with text takes the text's size step. Core holds the page *Inline alignment*: every control at each size on one centre line, and a line of text with an icon, a badge, a link and a button on the text's baseline.
- One control, *Show code*, on the showcase's own bar, sets the code of every card. It is on at first on a wide page and off at first on a narrow one. On a narrow page each card also has its own control, which wins for its card. On a wide page a card has no control of its own.
- Every page reads well on a phone, a tablet and a desktop. On a narrow page a split stacks, nothing has a fixed width, a wide table scrolls inside its own box, and a grid of variants folds to fewer columns. The page never scrolls sideways.
- A documentation page, which is a page written in prose such as a page of Core or of Home, has no outline panel. Its content is as wide as the width of the shell, a measure of the layout, and on a narrower window it fits the window.
- A unit inside a documentation page keeps its own sizes. The styling a tool gives its documentation never reaches a unit.

## What a stack chooses — 🔮

The construct fixes the layers, the groups and their order; the pages of a unit; the opening and what each part of it holds; the tags and that a page is derived from them; the sections, their order and when each appears; and the card of a section with where the code sits. It also fixes that a section is one container, that a size is a tab, that an embedded screen fills the content of its section, that an example that is a container or a whole page of an app is an embedded screen so that no container stands inside another, and that every part of a page is a unit of the design system. Every rule of the construct is the construct's, and a stack changes none of them. A stack chooses the tool that draws the showcase, how a page is stored, how a pill, a tab and a control are drawn, how a unit writes its declaration, the width under which a page is narrow, the number of pages, how a running screen is embedded, the navigation and the bar its tool draws around a page, and which units it builds yet. On the web a unit is one set of stories with its declaration and its examples, and *Show code* is a control of the Storybook's toolbar. A native showcase follows the same outline.

## What the showcase proves — 🔮

| Who | Outcome |
| --- | --- |
| Designer | finds every unit the constructs name, in the group that holds it, under its own name; opens its drawing from the Figma link in the opening of its main page |
| Developer | tells a unit of the stack's own from a unit every stack builds, by the mark on the unit's card and in the opening of its main page |
| Developer | reads how to use a unit: its examples with their usage code, its props, its Playground; sees each shared state and task state without writing code |
| Partner | changes a theme choice in the Playground of `DSContext` and sees the page repaint, proven by a component-tier test |
| Quality engineer | knows a behaviour (keys, focus, task states) is proven, not only shown — the component tier of tests proves it; the showcase only shows the look |

The showcase never restyles a unit, and it marks a unit its stack provides on its own as the stack's own. A check compares the showcase's pages with the constructs' unit lists: a unit it cannot find in the showcase is a finding, and so is a unit it finds in the showcase and not in a construct, unless the unit is marked as the stack's own.

## Boundary

This ref states what a showcase shows, in what outline, and how the page of a unit is derived. It stops at the edge of that catalogue. It does not state which units or groups exist — that is `architecture-components.md` and every construct the outline names. It does not state what the layers are — that is `architecture-names.md`. It does not state how a unit is drawn before it is built — that is `delivery-library.md`. It does not state how a stack builds the showcase, with which tool — that is `providers.md`. And it does not prove a behaviour: the showcase shows a unit, and proving what it does is the component tier of tests.

## Binds

| Rule | What it decides |
| --- | --- |
| `RULE.SUPPORT.SURFACE.004` | every stack that realizes Surface delivers a showcase in one outline |
| `RULE.SUPPORT.SURFACE.011` | a unit declares its tags, and its page in the showcase is derived from them |
| `RULE.SUPPORT.SURFACE.012` | the code of an example is the usage only, and it is shown whole |
| `RULE.SUPPORT.SURFACE.013` | every page of a showcase follows the same rules of words, size and width |
| `RULE.SUPPORT.SURFACE.014` | a prop that takes an object is explained under the props table, and a scenario page explains its own config |
| `RULE.SUPPORT.SURFACE.015` | a section of a showcase page is one container |
| `RULE.SUPPORT.SURFACE.016` | a size is a tab of the page or the section that shows the unit, and never a page of its own |
| `RULE.SUPPORT.SURFACE.017` | a showcase is built from the units of the design system it proves |
| `RULE.SUPPORT.SURFACE.018` | no container stands inside another container in a showcase |
| `RULE.SUPPORT.SURFACE.019` | a choice a unit has under another prop's name is a tab of Cases |
| `RULE.SUPPORT.SURFACE.020` | the two labelled groups of the opening stand side by side from the start of the row, with a bar between them |
| `RULE.SUPPORT.SURFACE.021` | a showcase is read by a developer or a partner, and names no document of the book |
| `RULE.SUPPORT.SURFACE.022` | a unit stands in its preview by its showcase layout, which names how much of a row it takes, and several cases stand in a grid of equal cells with as many columns as the layout allows |
| `RULE.SUPPORT.SURFACE.039` | the section of a unit's main page that holds its cases is named Cases |
| `RULE.SUPPORT.SURFACE.446` | a cell the library plans and a unit's Main page does not draw is a gap of the showcase, fixed on the unit's page before its library page is read |
| `RULE.SUPPORT.SURFACE.449` | the showcase sets `window.__SPN_SURFACE_UNITS__` to the design system's exports by name, so the reader can tell which unit drew each part of a cell |
| `RULE.SUPPORT.SURFACE.083` | a showcase also shows the units its stack provides on its own, each marked as the stack's own |
| `RULE.SUPPORT.SURFACE.212` | the theme is set in one floating bar on every page and in no tool of the toolbar, the toolbar keeps only what a reader uses, and the public site is a static build that writes nothing |
| `RULE.SUPPORT.SURFACE.280` | the showcase's sidebar opens on one page, Home, then six sections, Core, App, Layout, Container, Widget and Components, and the site's pages and the sample apps stand full page, outside the sidebar |
| `RULE.SUPPORT.SURFACE.302` | the showcase's toolbar opens on a way back to its site, and the site's bar names the showcase Showcase |
| `RULE.SUPPORT.SURFACE.186` | the showcase builds its page head from `DSPageHead` and its section heads from `DSItem`, and that its examples build nothing by hand that a block does |

## Proof

No check reads a page against these rules yet. A review applies them by reading the page and by running each task.
