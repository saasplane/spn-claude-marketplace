---
name: design
description: Design a page of a SaaS Plane app from the blocks of the design system. Use when the user asks to design, lay out or draw a page, a screen or a flow of pages, in words, in Figma, or as a mock with no Figma; also when the user brings a design of the page (a Figma link, an image, a PDF or slides, a sketch, a page of their product, or HTML), or points at a page to follow, which the given-design mode reads into the same tree (`steps/given-design.md`). It first names who the app is for and the flow the page is a step of, then picks the layout, writes down the facts of the data and of the person (for a dashboard or portal page, its page kind and, for a record home, its record category, set, facets, states, owner and work, walked through the kind's template to the parts' options and blocks, and written as the facts line on the page's code), chooses the app page kind or each section's site container kind, decides the containers, chooses the pattern for each task, and then the blocks, and states the page as a tree of named blocks with their props; with the Figma connector it draws that tree from the published libraries, and with none it draws the tree as a mock, a unit the design system builds drawn by the render and a unit, variant or page shape not built yet drawn as a skeleton marked planned, each page drawn once with its errors in place and its other states in words, with a flow file that orders the pages (step 8). Not for writing or reading a design language (the `language` skill), not for changing the design system's Figma library, which this plugin does not do, not for reviewing the pages of a site or an app that exist (the `review` skill), not for deciding what a feature is (the `ideate` skill) and not for writing the code of a screen (the `implement` skill).
---
<!-- spn:plugin
{
  "type": "SKILL",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/02-constructs/01-devex/03-agent/02-skills.md",
        "seen": "f49a4906"
      },
      {
        "path": "spn-foundation/docs/02-constructs/01-devex/01-lifecycle/01-ideate.md",
        "seen": "081e5c24"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/02-support/03-surface/",
        "seen": "3555dd1c"
      }
    ]
  }
}
-->

# design — a page, from its layout down to its blocks

**Read `refs/devex/workspace/workstream.md` (spn-devex) before acting.** It holds the loop this skill runs inside: how a prompt is read, where a new ask goes, what a prompt does while work runs, and how a reply closes.

**Then read `refs/support/surface/README.md`, in this plugin: the entry ref, and its route 1.** It names each Surface ref this skill reads, in the order the decisions below run: the levels of a page and the rules of content, the flow, the layout, the patterns, the panels, the tasks, then the blocks, whose props come from the choice tables. This skill holds the order of the decisions, the patterns, and the form of the result.

**A surface is one of five categories, and the category names the person** (the book's Surface Catalogue, its folder `catalogue/`, read with `spn-surface catalogue show`). MARKETING is a site for a Visitor, RESOURCES a site for a Learner and MARKETPLACE a site for a Seeker; DASHBOARD is an app for a Team and PORTAL an app for an Individual. Name the category first, and read that category's row in the design language (Surface's own language, `surface.spdl.json`, where the app has none). A page picks its page kind from the language's Pages for its category: a site page one of the site page kinds, and an app page one of the app page kinds below, which the Pages of DASHBOARD and PORTAL hold.

**Read the catalogue's kinds with `spn-surface catalogue show`, never from a restate** (`RULE.SUPPORT.SURFACE.601` · MUST · skill:spn-surface/design). `spn-surface catalogue show <CATEGORY>` lists the category's parts and a line for each kind; `catalogue show <CATEGORY> <PART>` gives that part's kinds; `catalogue show <CATEGORY> <PART> <KIND>` gives one kind whole, its units, placement, style and every case, and `--case <CASE>` one case. It reads the catalogue this plugin carries, so ask it for the slice the decision in hand needs. The refs below keep the rules that choose among the kinds, and no copy of the kinds.

**Name a token by the book's token spec, never by memory.** This plugin carries the spec beside the catalogue, `refs/specs/surface/tokens/sptokens.json`: each family with its tier (SEED, RAMPS, ROLES, SCALE, ALIAS), and each token with its one name, its use and its values. A token has no prefix, and the web spells it `--name`. A block reads the roles and the scale, and never the seed or a ramp; an ALIAS name is web only. A name the spec lacks is a gap of the spec, reported, and never written into a tree.

**Read `refs/support/surface/standards-patterns.md` before you choose a page kind.** It holds the surface patterns that run on any category, the task patterns, the four steps of the choice, and the tree by level of each app page kind; the app page kinds themselves, with the persons each serves, are `spn-surface catalogue show DASHBOARD PAGES` and `catalogue show PORTAL PAGES`. A site's page reads `site-patterns.md` too, for its sections, and a page that is a step of a path reads `flow-patterns.md`. The specs are in `refs/support/surface/app-patterns/` for a screen of an app and in `refs/support/surface/site-patterns/` for a section of a site's page, in this plugin, and a page starts from one. Read `architecture-components.md`, under Composites, where the pattern names a data table, a filter bar, an item line, a badge or a field; a unit the task needs is found by the task's words with `spn-surface unit find <words>`, and its choice table is one call away with `spn-surface unit show <Unit>`, and for a unit beyond the core the same call prints its props from the symbol index of the repository it runs in, or, from a workspace's root, of each repository in it, and the core block whose table decides the rest.

**This one skill serves the builder of SaaS Plane and a partner alike.** Both design from the refs and the specs this plugin carries, and neither needs the book open.

**The surface has two levels** (`RULE.SUPPORT.SURFACE.081` · MUST · skill:spn-surface/design). The book states the core: the core units, the rules, and for pages the patterns and their skeletons. A stack's design system builds all of it, and it may provide further units of its own that help build apps. So you read the pattern and its skeleton from the refs, and you pick the units from the stack's design system, the core units and the stack's own, or from a partner's own code.

Take the scope from the argument: one page, or a flow of pages. A flow is several pages, and each page gets a tree of its own.

**Figma is optional.** No connector is needed, so a design is complete without one. Where the window holds the connector and the person asks for the drawing, step 7 draws it from the published libraries; where something the drawing needs is missing, say what, and offer the tree and the mock. This plugin does not change the design system's Figma library: a new unit goes construct, then code, then showcase.

**Where the ask is to review the pages of a site or an app that exist, or a running site's re-check, the `review` skill does it** (`skills/review/steps/page-preview.md` for the copies and the surface preview, `skills/review/steps/site-review.md` and its walk for the live site). This skill designs a page before it exists; the `review` skill reads one that does.

**Where the ask brings a design of the page, or points at a page to follow, read `skills/design/steps/given-design.md` before step 1, and run the steps below through it.** It is the same skill and the same tree: the facts come first, the design is read once, each of steps 1 to 5 checks the partner's version instead of starting from nothing, and the reply ends on two lists and a stop before any code. It is guidance: the cases guide, and the partner's choice stands wherever they keep it.

**Before a page is drawn, start from the node's language; where the language is being made or changed, the `language` skill runs `skills/language/steps/design-language.md`.** Read the node's `spn.surface.json`, resolve the language it names with `spn-surface language resolve <name>` (the repository's own, then an installed package's, then one this plugin's `languages.json` lists, then the base it carries), and read its `spdl.json`, with the records of its dataset and the samples on the Surface site (the base this plugin carries still holds `types.json` and `samples.json` beside it). A page the agent draws without them reads as another hand's. The language holds no colour or theme value: each web app's `src/spn.surface.app.json` is the app's own theme, `{ themes: { main, categories } }`, set by the app and never written from the language, and nothing checks one against the other. A web module's pages keep the structure their owner's language gives them; a host app draws them in its own frame, menu, theme, words and records. A design comes before its build, and it is drawn where the developer works: in Figma through the library, on the web through `spnutils apps surface render`, or natively when that runtime arrives; nothing is generated unasked. A page takes the looks of its own surface category from the route group the app's router puts it in, and never names a category itself.

**A page of the work, a hand page or a mock's index, is written by the devex runbook:** a page the developer will open is written by `refs/devex/workspace/docs/writing-a-page.md` of `spn-devex`: pick the template, start it, fill every slot and section, check, look, hand on (RULE.DEVEX.WORKSPACE.560).

**Once the contract exists, the design is the real units** (`RULE.DEVEX.AGENT.194` · MUST · skill:spn-devex/ideate). Run steps 0 to 5 to choose the blocks, then write the page as code: a thin page file composing units, with every task state, against the contract's generated client, a dataset standing in for the service, its header naming the person, the step of the journey and the facts of the data. Write it by the apps plugin's `implement` skill, its `ui` step. The person reads the running page, and a journey is accepted when they finish it there. No tree file is kept beside the units, so there is no drift to check, and Figma, where the window holds its connector, is synced from the units and is never the source. Steps 6 to 8 are for a page asked for before its contract exists, and for a drawing the person asks for.

**Before the contract, your output is one tree for each page**, a working note: every block by the name the book gives it, with its props and the case each follows. The units are written from it; the reply shows the picture of the page, and the tree in full only when the developer asks. In a partner's repository, write only the draft rows the partner accepts, in its behaviours, and each kept line as a comment in the code at the line it keeps; the tree itself is never written there. In a workstream, write it where the running change names. A mock is the same tree drawn on a page (step 8): the render draws each unit the design system builds, and a skeleton stands only for what it does not build yet. Before the contract you write no code here.

The decisions run in one order. Each level of a page owns one thing, and the level above it decides first. Who the app is for comes before all of them, and a block is the last thing chosen.

| | Decision | What it settles |
| --- | --- | --- |
| 0 | who the app is for, and the flow | the kind of person every later decision reads, and the path the page is a step of |
| 1 | the layout | the navigation, and the content the page gets |
| 2 | the facts, and the page kind | what the data and the person are, which app page kind the screen takes or which site container kind each section of a site's page takes, whether each section is written or a data section that draws a known dataset's typed records (`RULE.SUPPORT.SURFACE.711` · MUST · skill:spn-surface/language), and what shows each part |
| 3 | the panels | which parts of the page are framed as a header, content and a footer |
| 4 | the pattern for each task | how each thing the person does runs, and what they see in each task state |
| 5 | the blocks | the named block for each part of each pattern, with its props |

## 0. Name who the app is for, and the flow the page is a step of

The same list is built one way for a trained team that works in it all day, and another way for many people who open it now and then, on a phone, and were never shown how. So before any pattern is chosen, name the kind of person the app is for (`RULE.SUPPORT.SURFACE.330` · MUST · skill:spn-surface/design). `refs/support/surface/standards-core.md`, under *App audience*, holds the five kinds with their answers and the table of what each kind changes.

- **Read the kind once for the app, from what the partner has already written**: the personas whose behaviour rows land in the app, each row's *Who* and *Does*, and the industry brief where there is one. Ask of each persona the questions: do they use the app as their job (**Team**)? Do they use it for themselves (**Individual**)? Are they still deciding, not signed in (**Visitor**)? Did they come to learn or to get a thing working (**Learner**)? Did they come to find and choose one record among many (**Seeker**)? The kinds are one closed set (`RULE.SUPPORT.SURFACE.331` · MUST · skill:spn-surface/design); name one of the five, never a role, a domain or one of the platform's apps.
- **Where the personas and the rows do not say, ask the developer, and never guess** (`RULE.SUPPORT.SURFACE.330` · MUST · skill:spn-surface/design). A guessed kind looks the same as a read one, so nobody would know to correct it.
- **Never read the kind from the platform's tier.** A member business on an enterprise account is a Team, and a one-person account in a product sold to the public is an Everyday user.
- **A page another kind reaches takes that kind** (`RULE.SUPPORT.SURFACE.333` · MUST · skill:spn-surface/design): an app's landing and its register page are a Visitor's, whoever the app is for. Where two kinds meet on one page, the less forgiving decides: an Individual over a Team, a Visitor over a Learner. A page that would need two patterns for its two kinds is two pages.
- **Name the flow the page is a step of**, from the ten in `refs/support/surface/flow-patterns.md`: which flow, which step, where it starts and where it ends. A page that is no step of a named flow says so. The flow's *For* line and its task states then hold on the page, and on the web its lines for Back, a reload and a link.
- **Write the kind as the first row of the facts table, and the flow as the second**, each with where you read it (the facts are below, in step 2). The developer then corrects a kind, and not a layout.
- **Carry the kind into every decision below.** It changes only what the app already sets and the lines its patterns carry (`RULE.SUPPORT.SURFACE.334` · MUST · skill:spn-surface/design): the layout's job in step 1, the density, which of two fitting patterns is chosen in step 2, how much an entry asks at once in step 4, the words of a failure and of an empty state, and what a phone must finish. Read each from the table in `standards-core.md`, and never build a second version of a page or a unit of the kind's own.

## An app is designed whole, and reviewed on its Surface site

**An app is designed whole before any of its pages is built** (`RULE.SUPPORT.PRODUCT.040` · MUST · skill:spn-product/shape): its menus, the page each entry opens, and the links it answers. A page drawn alone fits its own screen and no menu, so draw the app's menus (levels, groups, entries), the page each entry opens, and the record and verb of each link it answers (`APP_LINKS`) together, and then the page this ask names.

- **A screen names a page key**, such as `IAM_WEB_UNITS.PRINCIPAL_LIST`, the one name a journey step, a module's pages and an app's screens share (`RULE.SUPPORT.PRODUCT.041` · MUST · skill:spn-product/shape). A page that no menu entry, no entry's page and no link reaches is named as a gap, and so is an entry whose page does not exist.
- **The team reviews the design on the app's Surface site, before the build and after it** (`RULE.DEVEX.WORKSPACE.653` · MUST · skill:spn-surface/design). The repository's Surface site groups its pages by the layer of the surface they show, and the owner comes second: **Pages** by app, then **Containers**, **Widgets** and **Components** by module (or by an app that owns units of its own), then **Language**, in three sidebar levels at most. An app's group in Pages holds **Overview** (what the app is, its menus as a map, what each email or notification opens), **Flows** (each journey the app serves, each step naming a page key) and its screens (one for each page the app uses, a menu entry or a page an entry opens). Only the base site groups its pages by the catalogue's categories.
- **A screen is drawn from the page kind's standard layout** (the catalogue's tree for the kind), filled with the dataset's records of the page's record codes, in the app's own frame, theme and words. It carries no built or planned mark, because build status belongs to the coverage report. A module page appears in every app that uses it, and identity's screens split into Before sign-in and After sign-in.
- **The records a screen is filled with are a dataset written as a timeline** (`refs/support/data/datasets.md`, spn-apps). Set the dataset's `referenceDate`; write each story date as a `ref` stamp (`ref-24d`, `ref+2d@10:00`) and keep a real day fixed; write history, such as months of readings or rows, with a script; give every record its `id` and `isActive`; and finish with `spnutils data validate`. A screen that asks for what the dataset cannot answer adds a record or a definition to it, and a timeline moves with `spnutils data dataset update <code> --reference-date <date>`. A partner's dataset is drafted from the partner's own domain, never from another brand's records.
- **The site's pages are written from the templates home, group, flow and page** (`refs/devex/workspace/docs/templates/artifacts/surface/` in spn-devex). A screen page is a surface page that names the page key and the app; its kind, records and frame come from the app's symbol file (`APP_MOUNTS`, `prepareAppPages`, `prepareAppNav` and `APP_LINKS` as written) and the module's `PAGE` entry, so nothing is copied.

## A change to a shared thing opens with its readers

**A change to the design system, a unit, a token or a design language opens with a plan that names every reader of it** (`RULE.SUPPORT.SURFACE.744` · MUST · skill:spn-surface/design). The change can start at any layer, so read the list before the first edit:

1. **Name the thing** as the code names it: the unit, the token or the language.
2. **Read the symbol index** (`.claude/saasplane/spn-symbols.json`) of every repository of the workspace that uses it, and search their sources for its name: the units that compose it, and the screens and sites that draw those units.
3. **Read the catalogue**, one part at a time with `spn-surface catalogue show`, and the templates of `refs/specs/surface/templates/`: the page kinds, container kinds, patterns and templates that name it. For a language, `spn-surface language resolve <name>` shows what each node takes, and name every site and app that resolves it and every language built on it.
4. **Write the list in the plan**, and give each reader what happens to it: changed, checked as it now draws, or unaffected with the reason.

## Before the first layout — say what the page is for

- **Name the purpose in one sentence**: the main intent, and the main action. A page has one purpose. If the sentence needs *and*, design two pages.
- **List each task the person does on the page.** Read the tasks from the behavior rows of the owning docs. Where a task has no row, say so: the `ideate` skill writes the row.
- **Name the platform.** It is web today. A rule that names hover or a pointer holds for the web alone.
- **Read what the app holds already**: its theme, the layout its other pages use, and the units its modules declare in `<MOD>_WEB_UNITS`, one list for each layer (`refs/support/surface/architecture-components.md`), so a page takes a unit that is there before it plans a new one. A page the developer has seen is enhanced inside its order and its height; a change to either is asked first.
- **Shape the page from how people use it and from the nature of its data, through the UX lens, before it is built** (`RULE.SUPPORT.SURFACE.396` · MUST · skill:spn-surface/design). One thing is one page, a bounded set is cards, and a set that grows is a list with its detail.
- **Place by purpose before you pick a unit** (`RULE.SUPPORT.SURFACE.207` · MUST · skill:spn-surface/design). Group the controls of each task by intent, put each beside what it relates to, and draw alternatives as equals. Only then choose the units that carry that. A page built from a list of parts reads as a page of parts.

## 1. Pick the layout

A layout frames the page. It draws the navigation, and it hands the page the content. It owns nothing inside it.

| Layout type | The navigation | What it is for |
| --- | --- | --- |
| `RAIL` | a sidebar at the side, with a fixed head and foot, which a person opens and shuts to icons | an app a person works in, with many sections: an admin console |
| `DOCK` | a bar across the top, and the entries in a column beside one page | one person's or one thing's settings: a profile, an account |
| `TOPNAV` | a bar across the top, with the content below it | a website, with the few entries that fit on one line |
| `CANVAS` | none: the body alone | a sign-in, a marketing page or a page of an error |

- **The theme styles the layout in three parts, the body, the navigation and the content, and a page writes no look for any of them** (`RULE.SUPPORT.SURFACE.139` · MUST · skill:spn-surface/design) (`RULE.SUPPORT.SURFACE.200` · MUST · skill:spn-surface/design). The body is the whole window, with the fill behind everything and the width of the box the others stand in; the navigation moves a person around the app; the content is the content. The navigation is attached to the window's edge or floats, the layout's space in (`--layout-space`); the content is attached, a box at the body's width that meets the navigation with the body showing around it, or floats; and the top bar is sticky or not. The width is the body's: `FULL`, `XWIDE`, `WIDE`, `MEDIUM` or `NARROW`. A phone draws one drawer for all three layouts. The layouts alone read the theme. `architecture-layouts.md` states them.
- **The page chooses its layout, and the theme never does.** Choose it by the job of the app, as the table says, and never by its look (`RULE.SUPPORT.SURFACE.206` · GUIDE). The kind of person sets that job: a Team takes `RAIL` for the app, `DOCK` for a person's own settings and `CANVAS` to sign in; an Individual takes `TOPNAV` with the few entries that fit on one line, or `DOCK` for their own account, and never a `RAIL` of many sections; a Visitor takes `TOPNAV` for a site and `CANVAS` for one landing; a Learner takes `TOPNAV` for a few pages, with the doc's sections at the side where it has many; a Seeker takes `TOPNAV` with a search in the bar and the categories in its menu. Say which type the app's other pages use, and propose it. Where the app has no page yet, show the layout types, and the developer chooses.
- **Fill the places, named by where they stand** (`RULE.SUPPORT.SURFACE.157` · MUST · skill:spn-surface/design): `startNode`, the navigation, `endNode`, `actionsNode`, the content and `footerNode`, and in every layout `notice` and `headerNode`. Every layout type with a navigation takes them in its config; `CANVAS` is the body alone, with no navigation and no overlay.
- **`headerNode` is the header before the content, in every layout, and `notice` is the layout's one pinned place, before the header** (`RULE.SUPPORT.SURFACE.410` · MUST · skill:spn-surface/design). `headerNode` is for a hero, a slideshow, or the head of an account or a project (`RULE.SUPPORT.SURFACE.258` · MUST · skill:spn-surface/design). What it holds stands in the body's box, as the footer's does, and a hero that needs the whole window is a section placed in it. It scrolls with the page, and the content's box starts under it.
- **The footer is optional, and it is the place at the page's end, the window's width**, and beside a rail the width of the area beside it. What it holds stands in the body's box, lined up with the bar's items and the page. Where the content is short it stands at the window's bottom, and where the content is long it stands after the content. An app that gives no footer has none, and the layout decides nothing about what it holds.
- **A top nav and a dock take the bar's width as `barWidth` in their config, and a rail, a dock and a top nav take the size of their entries as `size`, of every step `XS` to `XL`** (`RULE.SUPPORT.SURFACE.257` · MUST · skill:spn-surface/design). The theme holds neither.
- **Say where each node stands on a phone.** `phone` places `startNode`, `actionsNode` and `endNode` in the bar, the drawer or both: by default `startNode` both, `actionsNode` the drawer and `endNode` the bar. The bar starts with the menu, or with the way back where a dock has `backTo`, and a node in the bar takes its collapsed form where the page gives one.
- **Mark the place the person is in.** The navigation shows it with the selected state.
- **Leave the navigation to the layout.** A page that draws its own navigation has taken the layout's job.

## 2. Write the facts down, and choose the pattern

**How a page is shown follows from its data and from the person who uses it** (`RULE.SUPPORT.SURFACE.047` · MUST · skill:spn-surface/design). Do not arrange a page by how another page looks, or by which block is at hand; a page a partner points at counts only where the facts and the cases leave a choice (`steps/given-design.md`). So you write the facts down first, and you choose from them.

### Write the facts down

Read what you can from the contract, and ask for the rest. Write every fact in the reply before you choose anything. The developer then corrects a fact and not a layout.

| Fact | Where you read it |
| --- | --- |
| the kind of person the app is for, with its answers: how often they come, trained or not, their device, what they never forgive | step 0: the personas, the rows' *Who* and *Does*, the brief; asked where they do not say; never the tier |
| the flow the page is a step of, and the step | step 0: `flow-patterns.md`, or *none* |
| what one record holds: a name, a state, a picture, and how many facts | the contract |
| whether the query takes a page, a text or a filter | the contract |
| whether the set is fixed or grows | the contract: an enum is a fixed set |
| what belongs to a record | the contract: the other commands that take its id |
| how many there usually are, where the server returns the whole set | you ask |
| who comes, how often, and to do what | you ask |
| what the role of that person lets them do on the page | the permission codes of the contract. Where they do not say, you ask |

### The page's facts come first, and the template turns them into parts

**The first step of a page writes its facts before any block is picked** (`RULE.SUPPORT.SURFACE.737` · GUIDE). Beyond the table above, a dashboard or portal page writes down:

- **the page kind**, and its case or frame where it has one, from the catalogue or from the partner's own kinds: **the kinds, parts and blocks are defaults, not walls**. The design language the node resolves may add its own (a part's `add` and `customize` cases, each with when to choose it), and they are read beside SaaS Plane's and chosen by the same facts;
- **why the page departs**, where it leaves its kind's template: one reason on the facts line, which the `review` skill reads and passes;
- **for a `RECORD_HOME`, its record category first** (`RULE.SUPPORT.SURFACE.724` · GUIDE): items the org offers, people and organizations, transactions and documents, work in states, events and logs, messages and requests, dated plans, connections from a fixed catalogue, setup things, definitions and reference lists, or the person's own. The category sets the defaults of the rest. A page that fits none answers the axes one by one: **set** (open or fixed), **facets** (decided by the domain's growth and by whether its people narrow by a field, never by today's count; `RULE.SUPPORT.SURFACE.725`), **states** (none, two to six as tabs with counts or as the stat tiles that lead, more as pills or a select, moving ones as a board; `RULE.SUPPORT.SURFACE.726`), **owner** (the org's in `DASHBOARD`, the person's own in `PORTAL`) and **work** (browse, compare, one by one, tick many, change in place, move along);
- **the frame and the parts**: where the kind places its parts (`STACK`, `ASIDE`, `LIST_DETAIL`, `GROUPS`, `TABS`, `SUB_PAGES` or a builder's own), and for a record home its lead, records, weight, beside and more (`RULE.SUPPORT.SURFACE.728` · GUIDE).

**Then walk the kind's template, one file of `refs/specs/surface/templates/`** (`RULE.SUPPORT.SURFACE.735` · MUST · skill:spn-surface/design): the facts pick each part's option, the option names the catalogue's container and widgets, and `spn-surface catalogue show` names the unit and its props. The tree comes out as data before any code, and a reader who disagrees corrects a fact and not a layout. A template is a default a design language bends, and a page may depart where it says why (`RULE.SUPPORT.SURFACE.736` · GUIDE).

**Write the facts as one comment on the page's code, the facts line,** and in the page's design:

```tsx
// Page · <KIND> · <category> · <parts> · <layout> · <filters>
// Page · RECORD_HOME · transactions · lead stats · TABLE · toolbar
// Page · RECORD_HOME · connections · lead count · LISTING_GROUPS.ALL_KINDS · none · departs: tiles in place of tabs, the language keeps tiles
```

`· departs: <why>` ends the line where the page departs from its template, and a departure without a reason is a finding of the review. The `review` skill and `spn-surface check facts` read this line.

**A page the developer points at is a reference, filed by what it is and never copied** (`RULE.SUPPORT.SURFACE.738` · GUIDE): name its kind and parts, and the example joins the book's table of examples in the app page kinds chapter, which the book owns; report it to the developer for the book, and write no copy in this plugin.

- **Ask for a fact you cannot read, and never guess it.** A guessed fact looks the same on the page as a read one, so nobody would know to correct it.
- **Never plan a page that depends on a count** (`RULE.SUPPORT.SURFACE.050` · MUST · skill:spn-surface/design). A group shows how many items it has only where the server gives that number together with the groups.

### Choose in four steps, with a block last

A page is decided in four steps, in this order (`RULE.SUPPORT.SURFACE.052` · MUST · skill:spn-surface/design). The choice never starts from a block.

| Step | What you decide | Decided from |
| --- | --- | --- |
| 1 | the app page kind: the shape of the page | what the page is about, why a person comes, and the kind of person |
| 2 | what shows each part that has many of one thing | what the contract says of the list, and what one of them holds |
| 3 | what changes at a tablet and on a phone | the choice of step 2 |
| 4 | how a thing is entered or changed | how much there is to enter |

**Step 1: name the one app page kind that fits.** An app page kind is chosen from the set below and never invented (`RULE.SUPPORT.SURFACE.051` · MUST · skill:spn-surface/design). Its *For* line names the kinds of person it serves (`RULE.SUPPORT.SURFACE.332` · MUST · skill:spn-surface/design): the kind from step 0 must be among them, and the page kind's line for that kind, in `standards-patterns.md`, is applied. The names are proposed, and not yet confirmed one by one.

| App page kind | Its cases | The data | The person | For | In | Its specs in `refs/support/surface/app-patterns/` |
| --- | --- | --- | --- | --- | --- | --- |
| `APP_HOME` | `TEAM` · `INDIVIDUAL` · `FIRST_USE` | counts, and what waits for a person | has just arrived | Team · Individual | both: `TEAM` in `DASHBOARD`, `INDIVIDUAL` in `PORTAL` | `app-home.dg.json` |
| `ANALYTICS_HOME` | none | a few measures, over a range of time | comes to read how they moved, and why | Team | `DASHBOARD` | none yet |
| `ANALYTICS_REPORT` | none | the rows behind a measure | comes to read them and take them away | Team | `DASHBOARD` | none yet |
| `RECORD_HOME` | `WITH_STATS` · `WITH_SUMMARY` · `SAVED` · `DATED_EVENTS` · `BY_DAY` · `CHOOSE` · `EDIT_IN_PLACE` · `LISTING_GROUPS` with `SECTIONS`, `ALL_KINDS` and `FOLD_INACTIVE` · frames `ASIDE` · `LIST_DETAIL` · `GROUPS` | a set of records that grows as people work, or a set split by fixed kinds | comes often, to find one, to tick several, to change a value, or to read what happened | Team · Individual · Learner | both: `GROUPS`, `WITH_SUMMARY`, `CHOOSE`, `EDIT_IN_PLACE` and the layouts `BOARD`, `CALENDAR` and `TREE` in `DASHBOARD` only, `SAVED` in `PORTAL` only | `record-home.dg.json` · `record-home-stack.dg.json` · `record-home-groups.dg.json` · `record-home-groups-open.dg.json` · `record-home-groups-many.dg.json` · `record-home-all-kinds.dg.json` · `record-home-choose-groups.dg.json` · `record-home-choose-list.dg.json` · `record-home-edit-in-place.dg.json` · `record-home-tabs.dg.json` · `record-home-with-summary.dg.json` |
| `RECORD_VIEW` | frames `ASIDE` · `TABS` · `SUB_PAGES` · `LIST_DETAIL` · forms `OWN` · `SHEET` · `CONVERSATION` | one record, with what is set up for it and what is attached to it, or that moves through known steps | comes to read where things stand, to attach or remove one, or to move it on | Team · Individual | both: `LIST_DETAIL`, `SHEET` and `CONVERSATION` in `DASHBOARD` only | `record-view-conversation.dg.json` · `record-view.dg.json` · `record-view-invoice.dg.json` · `record-view-aside.dg.json` · `record-view-steps.dg.json` · `record-view-sheet.dg.json` · `record-view-inherited.dg.json` · `record-view-one-action.dg.json` |
| `RECORD_ENTRY` | `PAGE` · `DIALOG` · `SHEET` · `STEPS` · `RESUMABLE` · `WITH_PREVIEW` · `REVEAL` · `STEP_UP` · `IMPORT` | something a person enters or changes, small or large | fills it in, in one sitting or in steps | Team · Individual | both: `WITH_PREVIEW` and `IMPORT` in `DASHBOARD` only | `record-entry-import.dg.json` · `record-entry-sheet.dg.json` · `record-entry-page.dg.json` · `record-entry-with-preview.dg.json` |
| `SETUP_COMPARE` | none | one fixed set of settings, for a fixed set of kinds | comes rarely, to check or change a default | Team | both: the notification choices in `PORTAL` | `setup-compare.dg.json` · `setup-compare-edit.dg.json` |
| `SETUP_HOME` | none | the setup areas of an app, in groups, each with its state | comes to find where a thing is set up, and what is left to do | Team · Individual | both: an app's Settings in `DASHBOARD`, a person's account in `PORTAL`, whose areas are the dock's entries | none yet |
| `BUILDER` | `FLOW` · `LAYOUT` | a flow or a layout a person draws, with what can be placed and the settings of what is chosen | comes to build, test and publish it | Team | `DASHBOARD` | `builder-flow.dg.json` |
| `AUTH_FLOW` | `SIGN_IN` · `SIGN_UP` · `RESET` · `INVITE` · `VERIFY` · `CALLBACK` | who a person is, before any other page | arrives, signs in or joins | Team · Individual · Visitor | both | none yet |
| the floor pages | one kind for each: `COMMON_NOT_FOUND` · `COMMON_NO_ACCESS` · `COMMON_SERVER_ERROR` · `COMMON_MAINTENANCE` · `COMMON_LOCK_SCREEN` | a failure that is not the person's, or a session paused | meets it without a choice | every app holds them | both | none yet |

- **Fifteen app page kinds are named for `DASHBOARD`, and twelve for `PORTAL`** (`RULE.SUPPORT.SURFACE.051` · MUST · skill:spn-surface/design). Nine are the pages a person works in, one is the door, and five are the pages of the floor. A kind has cases: a frame, such as `ASIDE`, or a form, such as `DIALOG`. A case is not a kind of its own. `RECORD_ENTRY` is how a person enters or changes something, and it opens from one of the pages a person arrives at.
- **Cite the pattern's *For* line in the result, and follow its line for the kind.** For an Individual, `RECORD_HOME` is the `LIST` layout on every screen with a search box and two or three filters in view, `APP_HOME` in the case `INDIVIDUAL` is a greeting and one card with no row of counts, and `RECORD_ENTRY` is a `DIALOG` for a small entry, a larger one becoming a `PAGE` in `STEPS` with `DSStepper`, the place saved (`RESUMABLE`).
- **Where the data fits two patterns, the kind of person decides between them** (`RULE.SUPPORT.SURFACE.333` · MUST · skill:spn-surface/design). A Team takes the one that keeps the person in place and fast: `RECORD_HOME` as a table, Change in place, `RECORD_ENTRY` over the page. An Individual takes the one that asks one thing at a time: the data table's `LIST` layout, an entry in steps, a record read before it is changed. Where the kind does not settle it, say so and ask.
- **A sign-in has a shape of its own** (`RULE.SUPPORT.SURFACE.205` · MUST · skill:spn-surface/design). `AUTH_FLOW` is the page a person passes before any other page kind: start from *The sign-in page* in `standards-patterns.md`, and for the sign-up case, a reset and an invitation from *The cases beside `SIGN_IN`* (`RULE.SUPPORT.SURFACE.364` · GUIDE).
- **A page no pattern fits is derived, and it never waits** (`RULE.SUPPORT.SURFACE.051` · MUST · skill:spn-surface/design) (`RULE.SUPPORT.SURFACE.332` · MUST · skill:spn-surface/design). Derive it from the patterns whose person and data fit it, as a board is the `BOARD` layout of `RECORD_HOME` and a cart is derived from `RECORD_HOME` with the case `EDIT_IN_PLACE`, and name in the result which patterns it is derived from. A page shape earns a pattern of its own only when no pattern fits its person and its data, and that pattern joins the book first.

**A site's page takes a site container kind for each section, and no app page kind.** Where step 0 and the words of the page say it is a doc, a marketing page or a page of a marketplace, run `spn-surface catalogue show <CATEGORY> PAGES` for its page kinds and `catalogue show <CATEGORY> CONTAINERS` for its container kinds, and read `refs/support/surface/site-patterns.md` for the rules that choose among them: name the site page kind by its set and its level (`MAIN_HOME`, `MAIN_GROUP`, `MAIN_TOPIC`, a guide `GUIDE_TOPIC` and the rest, or for a marketplace the pages that find, choose and buy a record, from `MARKET_HOME` to `MARKET_ITEM` and, on a site that sells, `MARKET_CART` and `MARKET_CHECKOUT`), list its sections in the order of its reader's questions, and name each section's container kind by the content signals, asked in order with the first yes winning. Each container kind's *For* line names the persons it serves, Visitor, Learner, Seeker or several; follow its line for the kind. Each section starts from its spec in `refs/support/surface/site-patterns/`, and the choice's steps 2 to 4 below apply to an app's screen only. **A page whose sections follow site container kinds is wrapped in `DSSitePage`** (`RULE.SUPPORT.SURFACE.196` · MUST · skill:spn-surface/design), a unit of the Layouts layer that renders `data-ds-page="SITE"`, so its display steps draw in the display family; a page that follows an app page kind or a task pattern is never wrapped, a public sign-in page included. State the wrapper at the top of the tree, and in Figma set the page's frame to the `SITE` mode of `Theme-Font`.

**A site's page is built from its app's design language, and that is read first** (`RULE.SUPPORT.SURFACE.440` · GUIDE). A design language is the app's choices of page templates, section style, interaction style, media style and density, made from the design system's units and tokens; `refs/support/surface/design-languages.md` states it, and `refs/support/surface/design-languages/` holds the starting list, Stone, Daylight and a dense technical one, each as data with a sample. Before any section is chosen:

- **Read the app's guide in its own docs and its data file in its code, and follow them.** Each app of a repository has its own, because they serve different people. Where the app has none, make one by the method before the page: ask who the app is for and which two or three sites the developer likes and one they dislike; read those sites live in a headless browser with its own profile, never by a fetch alone; map each technique to a choice of the language's parts (Shared, then each category's Structure and Style, eight parts each); propose two or three design languages, the nearest of the starting list and its variations, each drawn on a real stretch of the app in its own brand, at a desktop and a phone, light and dark, side by side; record the pick as a guide page in the app's docs, with the references by address and date, and as the data file. With no references, start from the audience and the starting list. When a choice changes, change the guide and the data together.
- **Outside sites are read and never copied** (`RULE.SUPPORT.SURFACE.441` · MUST · skill:spn-surface/language). No words, pictures, code or branding reach the app; only techniques do, each mapped to a choice.
- **Each section takes one emphasis and never two** (`RULE.SUPPORT.SURFACE.438` · GUIDE): the page's ground, its own fill, the emphasis band of the hero or the closing call, or the one highlight. Answer the Highlight, Gradient and Shape tests in `site-patterns.md` for each section, and the design language says how that emphasis looks.
- **Each section gets its case line, and the reply shows it** (`RULE.SUPPORT.SURFACE.439` · GUIDE): each answer, the test that decided it, and what the other answer would cost. The developer corrects a test's answer, and the section follows.
- **A technique no choice covers, and a class written on a unit to get a look, is a gap for the design system** (`RULE.SUPPORT.SURFACE.442` · GUIDE). Record the missing choice or prop, and never style it over on the page.
- **A site's pictures and words are prepared from the design language, not left as placeholders.** The media step prepares each page's media: a scene for each group's overview, a close-up for each page, an engineering drawing for each section that explains something, and a marked place for each real capture, drawn on the design system's tokens in both modes under one index, and built into code only after the pick. A drawing carries little text: each unit is a bare icon from the site's own set and a name, with no mark behind the icon, units in a row at one height, and the unit's detail on the page the drawing leads to. The words step writes each page's words, today beside proposed, judged by the `marketing` and `voice` lenses, the page's structure kept and no claim the product does not back.

**Step 2: choose what shows each part.** The contract decides first. Where the query takes a page, a text or a filter, the part is the data table, `DSDataTable`, also where the set is small today (`RULE.SUPPORT.SURFACE.054` · GUIDE).

| What the contract says of the list | What one of them holds | Shown as |
| --- | --- | --- |
| the query takes a page, a text or a filter | several facts a person compares across rows | `DSDataTable`, in its `TABLE` layout |
| the same | a title and a line under it | `DSDataTable`, in its `LIST` layout |
| the same | a thing of its own: a kind to set up, an app, a file with a preview | `DSDataTable`, in its `GRID` layout |
| the whole set, a few and fixed | a name | a list, `DSList` |
| the whole set, a few and fixed, and its order is the meaning | a name, or a few facts | a list, `DSList`, or a plain table, `DSTable`, with `reorder` |
| the whole set, a few | a picture, a title, a line under it, and an action | a list of item lines, `DSList` holding one `DSItem` for each |
| the whole set, some | two to four facts a person compares | a plain table, `DSTable` |
| one record | several facts | readings, each a title with its value under it, `DSDataUnit` |

- **A few is up to about 7, and some is up to about 30.** Both numbers are proposed.
- **An app page kind fixes the arrangement, and never which block fills a part** (`RULE.SUPPORT.SURFACE.049` · GUIDE). Choose each part by its own data. Two parts of one page often hold data of different shapes.
- **A search and a filter of a data table go to the server** (`RULE.SUPPORT.SURFACE.070` · MUST · skill:spn-surface/design). Never plan a search that runs in the page over the records already loaded.

**Step 3: say what changes at a tablet and on a phone.** It follows from step 2, because each block has its own way to fit a smaller screen.

| At a desktop | At a tablet | On a phone |
| --- | --- | --- |
| `DSDataTable`, layout `TABLE` | the same, with fewer columns | the same data table, layout `LIST`, with the filters behind one action |
| `DSDataTable`, layout `GRID` | the same, with fewer across | layout `LIST` |
| a table, `DSTable` | the same | a list, one group at a time |
| two parts side by side: the groups, and the items of the chosen one | the items take the place of the groups, with the way back above their title; on the web the address changes | the same as a tablet |
| a dialog | the same | a sheet from the bottom of the screen |
| a sheet at the side | the same | the full screen |

**Step 4: decide how a thing is entered or changed.** How much there is to enter decides where the entry opens (`RULE.SUPPORT.SURFACE.075` · GUIDE). The two numbers are proposed.

| The entry | At a desktop | On a phone | App page kind |
| --- | --- | --- | --- |
| small: up to about 5 fields in one group | a dialog over the page | a sheet from the bottom of the screen | `RECORD_ENTRY`, case `DIALOG` |
| medium: one column with a few groups, up to about 12 fields | a sheet at the side, with the page still in view | the full screen | `RECORD_ENTRY`, case `SHEET` |
| large: sections, steps, or records of its own inside it | a page | a page | `RECORD_ENTRY`, case `PAGE` |
| one value among many of one kind | in its row | in its line | `RECORD_HOME`, case `EDIT_IN_PLACE` |
| a thing that is only on or off | in place, as a switch | the same | the pattern of the page it stands on |

- **The kind of person sets how much an entry asks at once** (`standards-core.md`, *What each kind changes*). A Team takes many fields at once, up to about 12 in a sheet, keyboard first, defaults filled. A form shows each default as its real value, marked Default, and never as a faded placeholder (`RULE.SUPPORT.SURFACE.405` · MUST · skill:spn-surface/design). An Individual takes about 5 fields a screen and one decision, every format accepted and nothing they entered lost, so their medium entry is a `RECORD_ENTRY` in the case `PAGE`, in `STEPS`, with `DSStepper`. A Visitor takes one ask and the fewest fields, with no account before value.
- **On the web an entry in a dialog or a sheet is an address** (`RULE.SUPPORT.SURFACE.366` · MUST · skill:spn-surface/design): Back closes it, a reload opens it again, and a link opens it over its page. A confirmation, and proving it is you again, are not.

### Start from the spec of the pattern

- **Open the spec of the page kind or container kind you named**: for an app page kind in `refs/support/surface/app-patterns/`, and for each section of a site's page in `refs/support/surface/site-patterns/`, by the page's kind. It is a skeleton with a view for each screen class. Draw it with `spn-devex docs figure draw <spec>` where you want to see it.
- **Read the tree by level of that page kind in `standards-patterns.md`, or a site container kind whole with `spn-surface catalogue show <CATEGORY> CONTAINERS <KIND>`.** It names the page level, the panels, the widgets and cards, and the components the page kind is drawn with, and what changes on a tablet and a phone.
- **The spec names the layout and the page level a tree starts from** (`RULE.DEVEX.WORKSPACE.260` · MUST · skill:spn-surface/design). Its `layout` is the setting the sketch is drawn in, and never part of the pattern: the tree writes the layout chosen in decision 1. Its `page` is the page level, the head of the page: `DSPageLevel` at `PAGE` above the panels, or the header of the one panel that is the page, with `fullPage`. Each block's `unit` is the unit the tree writes for it, and a card stands at the level of a widget.
- **The values in a spec are samples.** They show what kind of data a part holds. Put the page's own data in their place, and keep the arrangement. Every title, description and value the tree writes is in the product's own words, and never the name of a pattern, a unit or a level.
- **The words follow what the page is for** (`RULE.SUPPORT.SURFACE.208` · MUST · skill:spn-surface/design). Decide before writing a word whether the page is a doc, an app's screen or a marketing page, and never two at once (anything set one under another is a `DSList`, `DEC.SUPPORT.SURFACE.288`): on an app's screen a label is short, an action is a verb and its object in 1 to 3 words and 4 at most, with an arrow drawn as its icon and never typed (`RULE.SUPPORT.SURFACE.335` · MUST · skill:spn-surface/design), an error says how to fix it, and nothing persuades, with everyday words only for an Individual; on a marketing page the personas come first, each section answers one reader question, and every number is real, in the length its level allows (`RULE.SUPPORT.SURFACE.286` · MUST · skill:spn-surface/design). The rule in full is `refs/support/surface/standards-core.md`, under "Words by purpose".
- **Never edit a spec in the plugin.** Work from a copy. Every page of one pattern then starts from the same arrangement.

## 3. Decide the panels

A panel is optional. Use one where a part of the page has a header, content and a footer as one unit. A page with no such part uses none.

**Take the panels from the tree of the app page kind.** Its Container line says how many panels the page has, and what each part of one holds.

| A page | Header | Content | Footer |
| --- | --- | --- | --- |
| A listing | the page title, a line under it where one is needed, and actions at the end | a filter bar where the listing has one, and a data table in a `flush` part | the paging of the records |
| A form | the title of the form | its sections, one under another, each under its own title | the actions that save the form or leave it |
| A dashboard | flat | raised, holding widgets that show numbers | none |

- **Put the title and the actions of a panel in its header, and what closes its work in its footer** (`RULE.SUPPORT.SURFACE.074` · GUIDE). The action of one part of the content stands at the end of that part's title, and never in the header.
- **The actions that close the work of an entry stand in one place and in one order** (`RULE.SUPPORT.SURFACE.095` · GUIDE). Over the page, in a dialog, a sheet, a drawer or a popover, they stand at the end of the footer: the action that leaves the work first, and the main action last. In an entry that is a page of its own they stand at the start of the footer, the main action first. A value changed in place keeps its two actions beside the box, the one that saves first. The main action is a solid button, and the action that leaves is an outline button.
- **Frame a part only when it has a title of its own, and also an action of its own or data it loads by itself** (`RULE.SUPPORT.SURFACE.057` · GUIDE), proposed. The record a page is about is the header of the page, and it takes no frame.
- **An entry is one panel, placed inside the dialog or the sheet** (`RULE.SUPPORT.SURFACE.077` · GUIDE). Its title and the action that closes it stand in its header, its fields are its content, and its actions stand in its footer.
- **A large form is one panel.** Its sections are the parts of its content, each under its own title. A section is never a panel of its own, and no list of the sections stands beside the form (`RULE.SUPPORT.SURFACE.078` · GUIDE).
- **Set at most two containers side by side, one taking the larger share, and decide each part by its job, never its size** (`RULE.SUPPORT.SURFACE.625` · MUST · skill:spn-surface/design). A column a person moves between sets in is navigation, drawn flat, such as a mailbox's folders as a `DSNavList`. A part a person works in, reads or chooses one thing from is a container. Small facts about the one record the page is about are widgets, `DSCardWidget`s one under another in an aside.
- **Place the parts with a page frame, and give it nothing but the parts** (`RULE.SUPPORT.SURFACE.623` · MUST · skill:spn-surface/design). `DSPageFrameGroups` places the groups, the list and the detail, and with no groups the list beside the detail, and `DSPageFrameAside` a main part beside an aside. A frame gives no padding and no size. Write `fullHeight` and `isAttached` where the parts are panels that each scroll, a chat or a mailbox; a slot of cards is never attached.
- **`RECORD_HOME` with the frame `GROUPS` is two panels at a desktop, or navigation beside two panels.** On a tablet and on a phone the items take the place of the groups, with the way back above their title (`RULE.SUPPORT.SURFACE.079` · MUST · skill:spn-surface/design), and on the web the swap changes the address. A set of groups that can be added to is a list, and never a row of tabs (`RULE.SUPPORT.SURFACE.080` · GUIDE).
- **Give one panel to each thing a person reads or saves as a whole** (`RULE.SUPPORT.SURFACE.116` · GUIDE). The sections of that thing are the parts of its content, each under its own title, and never panels of their own. Two things that are read or saved apart are two panels, or cards. An entry with a preview (`RECORD_ENTRY`, case `WITH_PREVIEW`) and `RECORD_HOME` in the case `CHOOSE` are each one panel (`RULE.SUPPORT.SURFACE.115` · GUIDE).
- **Give the page that reads a record and the page that changes it the same parts in the same order** (`RULE.SUPPORT.SURFACE.117` · GUIDE). On the page that changes it, a reading becomes a field, a block of source becomes an editor, and the footer with the actions is added.
- **Write no prop and no padding to place a title** (`RULE.SUPPORT.SURFACE.109` · MUST · skill:spn-surface/design). An item line at the level `PAGE`, `CONTAINER`, `WIDGET` or `GROUP` starts where what stands under it starts, and in a `flush` part it takes the inset of its place. The part that holds a title gives it its room, and an item line draws no padding of its own (`RULE.SUPPORT.SURFACE.175` · MUST · skill:spn-surface/design). A card hands its size to what it holds, as a panel does (`RULE.SUPPORT.SURFACE.114` · MUST · skill:spn-surface/design). A panel frames a part of a page. A card, `DSCard`, frames one thing: a record, an app, a file, a number. A card is told from a panel by level and purpose, and it takes `surface` and `frames` itself, all three parts where it names none (`RULE.SUPPORT.SURFACE.261` · MUST · skill:spn-surface/design) (`RULE.SUPPORT.SURFACE.262` · MUST · skill:spn-surface/design) (`RULE.SUPPORT.SURFACE.263` · MUST · skill:spn-surface/design).
- **A page that holds several panels has its head above them, outside any frame, with its way back** (`RULE.SUPPORT.SURFACE.120` · GUIDE). It is `DSPageHead` (`RULE.SUPPORT.SURFACE.622` · MUST · skill:spn-surface/design), its title line an item at the level `PAGE`. A page with one panel puts its head in the header of that panel. Write the title, the address to go back to and its words, `backLabel`, and no row, back button or padding for them: the way back is a row above the title line, in the head and in a panel's header alike.
- **Write no padding for tabs in a `flush` part, or for their panel** (`RULE.SUPPORT.SURFACE.118` · MUST · skill:spn-surface/design). The first tab starts where the text under it starts, and the line of the tabs still reaches the edge.
- **A card may hold `DSCard.Header`, `DSCard.Content` and `DSCard.Footer`, and it still frames one thing** (`RULE.SUPPORT.SURFACE.091` · MUST · skill:spn-surface/design). Its parts all sit inside its one frame, in every theme. A part pads itself, and `flush` on a part drops that padding, for a part whose content reaches the edge of the card. `divided` draws a line between each two parts. A part of a page that has a title, actions and data of its own stays a panel.
- **Write the parts in one order**: `DSPanelContainer.Header`, then `DSPanelContainer.Content`, then `DSPanelContainer.Footer`. A panel holds one or more content parts, and at most one header and one footer.
- **The page decides what fills a part.** Write `flush` on a part whose content reaches the edge of the frame, such as a table. A part without `flush` insets everything it holds.
- **In a `flush` part, a block that draws a border of its own draws none.** Those blocks are a table, a list, a code block, an accordion and an empty state. Every other block reaches the edge.
- **Write `divided` on a bordered panel only where it needs other lines than the default.** Unset, the frame draws a line between every two parts; `false` draws none; a list draws a line above each part it names, as `CONTENT` sets a second content, another task, apart. A sign-in's *Create an account* is such a content.
- **Never put a panel inside a panel.** A card, an accordion or a set of tabs goes inside the content.
- **Leave the look to the theme.** The look is `frames`, the one prop `surface` (an `IDSFrameSurface`, with the keys `color`, `strength`, `raised`, `elevation`, `bordered` and `rounded`, each optional) and `unframed`, which holds a part out of the frame. Set one on a panel only where that panel differs from the app; a `surface` key left out takes the theme's.
- **Write `unframed` for a part that no theme should frame on this page** (`RULE.SUPPORT.SURFACE.092` · MUST · skill:spn-surface/design). It is a list: any of `HEADER`, `CONTENT`, `FOOTER`. A part listed there sits flat on the page, whatever `frames` and the theme give, and the rest of the look stays the theme's. One such part is a header that is the header of the page. The book states `unframed` before the web builds it, so say so where the tree writes it.
- **Write no color, no padding and no margin on a panel.** The gap between two blocks comes from the scale.
- **The book defines no block for a row or a grid of blocks in a part** (`RULE.SUPPORT.SURFACE.084` · GUIDE). The page writes it, with its gap from the scale, or uses a unit for it where its stack provides one.
- **A page may use no panel at all.** It may put a widget or a component straight into the content, or fill the area with one block.

## 4. Choose the pattern for each task

The app page kind says where the parts of the page sit. A task pattern says how each task inside those parts runs, and its *For* line says how it runs for the kind of person: for an Individual a failure in everyday words with what to do next, one action at a time with undo before confirm, and a few options shown whole. Name each task in one verb. Most tasks are one of the intents below under another name: *search* is Find, *edit* is Enter and *delete* is Act.

| Intent | The person | Blocks that carry it | Task states |
| --- | --- | --- | --- |
| Move | goes to another place, and knows where they are | the layout · `DSNavList` · `DSNavMenu` · `DSNavBarSide` · `DSNavBarTop` · `DSTabs` · `DSBreadcrumb` · `DSLink` | working, then done or failed |
| Find | searches, filters, sorts and pages through records | `DSDataFilters` · `DSDataTable` · `DSCommandPalette` · `DSPagination` | all six |
| Read | reads records as a table, a list or a grid, or one record in detail | `DSTable` · `DSList` · `DSDataFieldView` · `DSEmpty` · `DSSkeleton` | all six |
| Enter | fills fields, sees the check on each one, and sends the form | `DSForm` and the entry fields | idle, working, then done or failed |
| Choose | picks one or many from a set | `DSSelect` · `DSRadioGroup` · `DSCheckboxGroup` · `DSToggleGroup` and the pickers; a record is chosen by `DSAutocomplete`, never a select (`RULE.SUPPORT.SURFACE.307` · GUIDE) | idle, then done. All six when the set is loaded |
| Act | runs one main action, an action on many records, or one that destroys something | `DSButton` · `DSDropdownMenu` · `DSConfirmPopover` · `DSConfirmDialog` | working, then done or failed |
| Interrupt | meets a task that takes over the page for a moment | `DSDialog` · `DSDrawer` · `DSSheet` | those of the task inside it |
| Disclose | sees more in place, without leaving | `DSAccordion` · `DSCollapsible` · `DSPopover` · `DSTooltip` · `DSHoverCard` | idle, then done. All six when it is loaded |
| Hear back | learns that the surface works, is done, or failed | `DSSpinner` · `DSProgress` · `DSToast` · `DSAlert` | working, done and failed |
| Be refused | meets a block they have no permission for | `DSAuthz`, and the gate props `permissions`, `enablements` and `authzDenied` | denied |

The six task states are idle, working, done, failed, empty and denied.

- **One intent is the main one**, and it carries the main action of the page.
- **Decide what the person sees in each task state**, for every task. A block drawn from data shows all six, each with a picture of its own. An action shows working, and then done or failed.
- **Decide the way back from each failure.** A failed state says what went wrong. A failed send keeps what the person entered. An empty result keeps its filters shown.
- **An action that needs a confirmation asks first**, and what the act does decides in which block. An act a person can undo, such as activate, deactivate or remove from a list, asks in a popover, `DSConfirmPopover`, which opens from the control that was pressed. An act that cannot be undone, such as delete, asks in a dialog, `DSConfirmDialog`, over the page. Never plan a dialog for a small act that can be undone. Both blocks stay open while the act runs, and show a failure where the person confirmed.
- **An overlay's closing actions stand at the end of its footer, the cancel first and the main action last.** `DSDialog`, `DSDrawer` and `DSSheet` may hold the parts `Header`, `Content` and `Footer`, and only the content scrolls between the other two. `DSConfirmDialog` and `DSConfirmPopover` place their two actions the same way.
- **Every overlay that covers a page dims it with one scrim.** A sheet that is not modal covers no page (`RULE.SUPPORT.SURFACE.093` · MUST · skill:spn-surface/design): the tree writes `modal=false` on `DSSheet`, the sheet stands beside the page and draws no scrim, and the page stays usable. Plan it where a person works in the sheet and in the page by turns. On a phone a sheet stays modal. A popover draws no scrim either.
- **A toast and an alert take their icon from their hue, and the two draw one picture.** The toast is an alert that appears for a while and leaves, so no caller passes its icon.
- **Put nothing a person needs behind hover alone.** `DSTooltip` and `DSHoverCard` hold an addition, and never the one way to a thing.
- **Never invent a pattern for an intent the table holds.** A task that fits no intent is named in the result, and the page waits. A new intent joins the patterns chapter of the book first.
- **A row of a list ends with its actions** (`RULE.SUPPORT.SURFACE.071` · MUST · skill:spn-surface/design). One action stands on the row itself, two or more go behind one action, and a press on a row opens the record. These three are proposed.

## 5. Then the blocks

Take each block from the tree by layer of the app page kind, and from the list its task pattern names. Write it by its name in the book, with each prop that differs from its default.

- **Go down the layers of the pattern's tree: the widgets, then the components.** Use the unit that step 2 chose for each part that holds many of one thing. Use the units the tree names for the rest.
- **Never invent a unit or a prop.** Every block of the tree is a unit the design system builds, written with the props `spn-surface unit show` prints for it; a unit or a prop that is not there is a gap raised in words, and the checker prints no `unknown` for the page. A record is drawn through `{State}Item` and `{State}Feature` with a `<JOB>_<FORM>` variant, the job one of `READ`, `SHOW`, `OPEN`, `CITE` and `PICK` and the form one of `HEAD`, `ROW`, `CELL`, `SIDE` and `INLINE`; `spn-surface catalogue show <CATEGORY> CONTAINERS <KIND>` prints each case's `job` and `form`, and a case with neither is a gap of the catalogue, raised and never invented.
- **Find a unit by the task's words before you look for it anywhere else: run `spn-surface unit find <words>`.** An ask names a task, not a unit, and a module or the design system may already hold the unit it needs. The command names the units whose name or line carries the words, best first, from the snapshot this plugin carries and the same symbol index `unit show` reads, each with its package, the repository it came from and the core block whose cases it leaves to; it opens no source. Place the unit it names rather than building it again from its block, and run `unit show` on it. Search the source for a unit only where `unit find` names none. From a workspace's root both commands read every member and name the one each unit came from; `--repo <name or path>` reads one alone. A note beside a Read of a unit's own `.tsx` says the same: run `unit show` on its name first.
- **For each block, run `spn-surface unit show <Unit>`, and give each closed prop the value of the first case that matches, naming the case** (`RULE.SUPPORT.SURFACE.375` · MUST · skill:spn-surface/design). It prints the unit's props, their values and defaults, whether the library draws each, its usage, its cases with the rule each rests on, and its index by value, from the snapshot this plugin carries; it opens no source and no book. The same lookup serves every unit: a core unit prints its cases, and any other, the design system's own or a module's, prints its props from the symbol index of the repository it runs in, or, from a workspace's root, of each repository in it, each with its values, its default and its description, and names the core block its name's last word points to, whose table decides what its props do not (`RULE.SUPPORT.APPS.207` · MUST · skill:spn-apps/implement); run `unit show` on that block too. Read the cases from the top: the first that matches says each prop's value and who writes it, the page, the place, the level or the unit. Write only what the case gives the page; a value it leaves to the place or the level is not written by hand. A unit with no table says where its props come from: its size from its place, and a field's check from its `DSForm.Field`. The cases are a guide: start from the first case that matches, and a partner's choice stands where they keep it, written on the line as a kept line (`steps/given-design.md`).
- **Hold each small thing to its rule of content** (`standards-core.md`). A state is a badge on the line of facts, before the other facts, or at the end of the line, and the normal state shows none. A badge that names a kind draws `OUTLINE` in `DEFAULT`, a state takes the hue its meaning gives from the book's table, and a view holds at most one `SOLID` button (`RULE.SUPPORT.SURFACE.368` · GUIDE) (`RULE.SUPPORT.SURFACE.369` · GUIDE) (`RULE.SUPPORT.SURFACE.370` · GUIDE). A button with no `variant` draws `OUTLINE` outside a header or a footer, the tints `QUIET`, `SUBTLE` and `SUBTLE_OUTLINE` are the place's and not the page's, and a button's colour says its act: `PRIMARY` the main action, `ERROR` a main action that deletes or ends, `DEFAULT` every other (`RULE.SUPPORT.SURFACE.376` · MUST · skill:spn-surface/design) (`RULE.SUPPORT.SURFACE.379` · GUIDE) (`RULE.SUPPORT.SURFACE.384` · GUIDE). What stands at the end of a line is the page's own: its actions, a badge, or both. A line that leads to a page usually shows the arrow where its end holds no action, and a line that has an action shows no arrow (`RULE.SUPPORT.SURFACE.059` · GUIDE) (`RULE.SUPPORT.SURFACE.087` · GUIDE). A field a person enters is a `DSForm.Field`, and a field a person reads is a `DSDataUnit`, each with its title above. Readings stand in a grid. The choices of one set stand in columns.
- **Every control a person sets is a `DSForm.Field`**, a lone checkbox or switch too (`RULE.SUPPORT.SURFACE.169` · MUST · skill:spn-surface/design) (`RULE.SUPPORT.SURFACE.171` · MUST · skill:spn-surface/design). A field with no label of its own keeps a blank label line, so it lines up beside labelled fields in a row; alone on its line in a column, write `showBlankLabel={false}`. A field's own action, such as *Forgot password?*, goes to `labelEndNode`, and never under the field. A switch and a checkbox take their own `label`.
- **A line of a list is an item line, `DSItem`**: a picture, a title, a line under it, and actions at its end. The header of a record has the same shape (`RULE.SUPPORT.SURFACE.064` · GUIDE).
- **Under the picture an item line holds its title, its description, then its line of facts.** The facts go to `facts`, and they stand under the description, so a line that has both shows both (`RULE.SUPPORT.SURFACE.086` · MUST · skill:spn-surface/design). Write each fact as data, in one of four forms: plain words; `TEXT`, with a `label` and icons where it needs them; `BADGE`, with a `color`; or `CUSTOM`, a block of the page's own (`RULE.SUPPORT.SURFACE.096` · MUST · skill:spn-surface/design). A fact whose value cannot be read alone, such as a count, a date or a person, carries its label before it, as *Members: 12*. A state is a `BADGE` fact.
- **Give the picture of an item line to `media` as data of one kind, and the record's own extra after its words to `afterNode`** (`RULE.SUPPORT.SURFACE.130` · MUST · skill:spn-surface/design) (`RULE.SUPPORT.SURFACE.131` · MUST · skill:spn-surface/design). The kinds are `ICON`, `MARK`, `AVATAR`, `AVATAR_GROUP` and `CUSTOM`. A kind holds no size, because the item owns the size of its picture. `DSItem` takes no `startIcon` and no `actions`. `endNode` holds the actions of the thing, a badge, or both, and it stands outside the link of the line.
- **Write the `pageLevel` of an item line, and no size, type step, heading element, badge size or picture size for it** (`RULE.SUPPORT.SURFACE.094` · MUST · skill:spn-surface/design) (`RULE.SUPPORT.SURFACE.113` · MUST · skill:spn-surface/design). `PAGE` is the head of the whole page. `CONTAINER` is the title of a panel, a dialog, a sheet or a drawer. `WIDGET` is the title of a widget or a card. `GROUP` is the title of an inner part of a widget, quiet only where no description stands under it. `CONTENT` is a row among others, and the default. `INLINE` is a value inside another unit, such as a row of a popover, a menu or a cell. The level alone decides the type of the text, the size of a badge among the facts and the box of the picture. The heading element follows the level (`RULE.SUPPORT.SURFACE.106` · MUST · skill:spn-surface/design): `PAGE` the `h1`, `CONTAINER` the `h2`, `WIDGET` the `h3`, `GROUP` the `h4`. and a title in the header of a box takes the level its box gives (`RULE.SUPPORT.SURFACE.107` · MUST · skill:spn-surface/design).
- **Give every level of a page its title** (`RULE.SUPPORT.SURFACE.112` · GUIDE). A page has one `h1` that names it, as an item line at the level `PAGE`. A panel that is the whole page says so with `fullPage`, and its header is then the page head, and any other panel is `CONTAINER` (`RULE.SUPPORT.SURFACE.107` · MUST · skill:spn-surface/design) (`RULE.SUPPORT.SURFACE.179` · MUST · skill:spn-surface/design). A panel or a card that holds parts, or more than one content part, has an item line in its header, at the level its box gives. An inner part of a widget has an item line at the level `GROUP`, with the action of the group at its end.
- **An item line cuts nothing it draws, and the page decides what its words say** (`RULE.SUPPORT.SURFACE.111` · MUST · skill:spn-surface/design). Write a short summary. Give the heads of a row of cards descriptions of one length where they should stand at one height.
- **Write the `pageLevel` of a row of tabs first, and a look only for a website's pages** (`RULE.SUPPORT.SURFACE.113` · MUST · skill:spn-surface/design) (`RULE.SUPPORT.SURFACE.209` · GUIDE). In an app, choose by level and write no `type`: the tabs that lead to the sub-pages of a whole page say `PAGE` and draw the pill, on its track and not raised (`RULE.SUPPORT.SURFACE.224` · MUST · skill:spn-surface/design), and the tabs of the parts of a panel or of a card say `CONTAINER` or `WIDGET`, each drawing the line under the open tab; tabs that say no level draw the switch, for two ways to show one thing. The top bar of a website's pages writes `type={DSTabsType.PILL}`, the floating bar. Write `size` on a unit that takes a page level only to replace the size of its place; the level still raises it, one step for each level, `PAGE` three up to `INLINE` one down (`RULE.SUPPORT.SURFACE.315` · MUST · skill:spn-surface/design). Write no colour on tabs: they take the theme's navigation colour and entry, neutral by default (`RULE.SUPPORT.SURFACE.214` · MUST · skill:spn-surface/design); write `color` or `entry`, of the navigation's own types, only on a row that must differ from the navigation, such as a second row of tabs or the tabs of a busy card.
- **Write `showArrow` on a line that leads to a page and has no action at its end.** It is a chevron at the end of the line, and it is off unless the page writes it.
- **In a list the row carries the link, the chosen fill and the reaction to the pointer, and the item line inside it carries none** (`RULE.SUPPORT.SURFACE.097` · MUST · skill:spn-surface/design). `DSItem` takes no `selected`: write `selected`, `anchor`, `endNode` and `showArrow` on the row, `DSList.Item`. A chosen row is drawn as a fill across the row, with no check. A row holds plain words, a line of facts through `DSItemFacts`, or an item line (`RULE.SUPPORT.SURFACE.132` · MUST · skill:spn-surface/design). An item line that stands alone, in a card or a header, carries its own `anchor` and `showArrow`. Write `hoverable` on a `DSList` whose rows a person acts on; it is off by default.
- **A line of the `LIST` layout of `DSDataTable` is an item line too.** The page gives the title, the description and the facts of a record. The table's rows carry no padding of their own, and they answer the pointer as the rows of its table do.
- **Where a page shows one record beside the data table or under it, give the table the id of that record** (`RULE.SUPPORT.SURFACE.125` · GUIDE). It is `selectedRecordId` in the `data` of the table's config. The `LIST` and `TABLE` layouts draw its row as a chosen row of a list. The record in view is selected, and the records a person ticks are checked.
- **A card with a head, drawn from data, is `DSCardWidget`** (`RULE.SUPPORT.SURFACE.127` · MUST · skill:spn-surface/design), narrowed by (`RULE.SUPPORT.SURFACE.221` · GUIDE): a title with its mark, actions in the head, often titled parts. A card that shows its own info, such as a number with its caption, is a `DSCard`, however many stand side by side. Give it `header`, the props of `DSItem`, then `parts`, then `footer`, any node. A part is `ITEMS`, with item lines, `LIST`, with rows of a list, or `FREE`, with any node. The widget has no paging, no search and no working state: a set that needs them is a data table. The small head of a part takes `headerActions`, drawn as the head of a group (`RULE.SUPPORT.SURFACE.181` · MUST · skill:spn-surface/design).
- **Subjects compared across the same settings are `DSComparison`** (`RULE.SUPPORT.SURFACE.181` · MUST · skill:spn-surface/design). Give it `subjects` (each may carry its own `actions`, such as an Edit, which stand in its head and take their look from the place: `RULE.SUPPORT.SURFACE.193`), `groups` of rows (a data field's config with a value for each subject, or a `CUSTOM` row with a `renderer`, and a `compareValue` where its values are to be compared) and, where wanted, `differencesOnly`. It draws every value through `DSDataFieldView`, marks a value that differs from the most common value of its row, or from the subject `baselineKey` names (`RULE.SUPPORT.SURFACE.184` · MUST · skill:spn-surface/design), and keeps the label column pinned.
- **A pitch is `DSFeature`, a section of a website is `DSSectionContainer`, and a grid of features under a heading is `DSFeatureGridSectionContainer`** (`RULE.SUPPORT.SURFACE.233` · MUST · skill:spn-surface/design) (`RULE.SUPPORT.SURFACE.243` · MUST · skill:spn-surface/design) (`RULE.SUPPORT.SURFACE.259` · MUST · skill:spn-surface/design). A hero, the head of a section with its items, a closing call and the tile of an integration are each a `DSFeature`: the tree gives it data only (an eyebrow, a title, a description, facts, `items`, `actions`, a small `media` or a `mediaNode` of art) and its `pageLevel`, which alone sizes it. It chooses `mediaPlacement` for where the media stands (with `isMediaBesideItems`, `END` or `START` stands the words across the feature and the items beside the media), `textAlign` for where the text lines up, `mediaAlign` for how the two columns of a split stand when one is taller, and `actionsPlacement` to put the actions before the items (`RULE.SUPPORT.SURFACE.248` · MUST · skill:spn-surface/design) (`RULE.SUPPORT.SURFACE.251` · MUST · skill:spn-surface/design). The feature gives its items the level that follows its own, and a small picture takes one box per level (`RULE.SUPPORT.SURFACE.235` · MUST · skill:spn-surface/design) (`RULE.SUPPORT.SURFACE.274` · MUST · skill:spn-surface/design). The items are one group, `items`, with the columns per screen class in `gridColumns` and the parting by `borderType` or a boxed `surface` (`RULE.SUPPORT.SURFACE.269` · MUST · skill:spn-surface/design). A feature frames nothing unless the page lists its `frames`, and the theme holds no feature look (`RULE.SUPPORT.SURFACE.277` · MUST · skill:spn-surface/design). A section sets one part of a page apart: a fill and the room of its `size`, holding one child (`RULE.SUPPORT.SURFACE.243` · MUST · skill:spn-surface/design) (`RULE.SUPPORT.SURFACE.247` · MUST · skill:spn-surface/design); it reaches the edges of its place and stands straight in it (`RULE.SUPPORT.SURFACE.254` · MUST · skill:spn-surface/design), and a `flush` section draws no room of its own on any side (`RULE.SUPPORT.SURFACE.313` · MUST · skill:spn-surface/design). Which section a site's page takes, and its look, is its site container kind (`site-patterns.md`). The grid section takes `section`, `heading` and `grid` and leaves out `flush`; its heading is a `DSFeature` at `CONTAINER` that holds the grid as its `contentNode`. The data decides when a section is a grid section: a set of features that are each a thing of their own under one heading, while a `DSFeature` with items holds its own parts or points, with media or without. A section frames nothing, and what stands in it takes its depth from what it does for the visitor: a point flat, a door or a choice boxed and raised at `MD`, the product's media framed and raised, a photo flush (`RULE.SUPPORT.SURFACE.293` · MUST · skill:spn-surface/design). A `TEXT` eyebrow at `PAGE` and `CONTAINER` stands out, and a state is a `BADGE` eyebrow (`RULE.SUPPORT.SURFACE.290` · MUST · skill:spn-surface/design). A hero's state is a `PRIMARY` `BADGE` eyebrow and its stack is `OUTLINE` `DEFAULT` `BADGE` facts, a grid cell's eyebrow is its group or kind as text and a badge only when it says a state, and a plan holds one eyebrow, its name, with a second word such as Most popular as a `PRIMARY` `BADGE` fact (`RULE.SUPPORT.SURFACE.371` · GUIDE) (`RULE.SUPPORT.SURFACE.372` · GUIDE) (`RULE.SUPPORT.SURFACE.373` · GUIDE). A part with a title and actions is a `DSPanelContainer`.
- **A line that says roughly when a thing last changed may show how long ago it was** (`RULE.SUPPORT.SURFACE.122` · GUIDE). Write `type` as `AGO` on `DSFormatDate` or `DSFormatDateTime`. A page that is a log of what happened shows the date and the time on each line.
- **A mark says what, and an avatar says who.** `DSMark` holds an icon, or `text`, a symbol of one to three characters, such as a step's number or a file's type; it never holds a name. `DSAvatar` holds a picture or the initials of a person, a workspace or a company. Both take `color`, and `shape` as `CIRCLE`, `ROUNDED` or `SQUARE`.
- **A mark is round unless the page chooses another shape** (`RULE.SUPPORT.SURFACE.085` · MUST · skill:spn-surface/design). Choose rounded or square where the thing is better shown so, such as an app or a file. Its `variant` takes the shared vocabulary, and `GHOST` and `LINK` draw the icon alone, with no fill (`RULE.SUPPORT.SURFACE.124` · MUST · skill:spn-surface/design). A mark is never pressed.
- **`scaleSize` says how large a picture is drawn, and `size` stays the density step** (`RULE.SUPPORT.SURFACE.100` · MUST · skill:spn-surface/design). `DSIcon`, `DSMark`, `DSAvatar` and `DSAvatarGroup` take it, from `XXS` to `XXL5`. Inside an item line the item gives the picture its scale size, so write none there. In a component of your own, a picture beside a title takes the scale size of the title's own step name (`RULE.SUPPORT.SURFACE.104` · MUST · skill:spn-surface/design); `architecture-components.md` states what stands beside a heading.
- **A number of things that wait is `count` on the navigation entry or on the button**, never a badge the page places. The entry shows it as a quiet badge, and as a dot when shut; a button with a label shows a badge after it, and an icon alone a dot. Write it only where the data gives the number (`RULE.SUPPORT.SURFACE.050` · MUST · skill:spn-surface/design).
- **A row that scrolls sideways is `DSHScroll`, with `arrow` where a pointer needs the arrows** (`RULE.SUPPORT.SURFACE.204` · GUIDE). Leave `arrowType` at `DEFAULT` on a page, a card or a section of the brand, and write `OVERLAY` only for a row over a picture. A row of tabs scrolls by itself.
- **An icon takes `tone` as a text does, and `tone` wins over `color`** (`RULE.SUPPORT.SURFACE.303` · MUST · skill:spn-surface/design). A bare icon of an item line with no `color` and no `tone` draws muted; pass `color` `DEFAULT` for the colour of the title (`RULE.SUPPORT.SURFACE.304` · MUST · skill:spn-surface/design).
- **Write no `variant` or `color` to make a mark, an avatar or a badge lighter on a coloured navigation or band.** A unit that is shown takes the lighter tints of the ground it stands on by itself, and a status badge keeps its hue (`architecture-core.md`).
- **Write no duration, ease or animation.** Each unit enters and leaves by its role, at the theme's `motionSpeed` (`standards-core.md`, *Motion*). An icon moves only through what holds it: write `motion` and `hoverNode` on `DSIcon`, `startIconMotion` or `endIconMotion` on `DSButton`, or `iconMotion` on `DSMark`, where the movement says something, such as `NUDGE_START` on a way back.
- **Give `DSDataTable` the layout that step 2 chose, and the `LIST` layout for a phone** (`RULE.SUPPORT.SURFACE.068` · GUIDE). Give `DSDataFilters` its filters, and say which are pinned, which are shown and which wait behind *More*. Never rearrange the row (`RULE.SUPPORT.SURFACE.073` · MUST · skill:spn-surface/design).
- **Choose the filter bar by where it stands, then pin, then take each control from its data.** This is guidance, the book's choice table of `DSDataFilters`; where rules 724 to 729 say otherwise, the rules win.

  | Choose | From | Take |
  | --- | --- | --- |
  | The look | a few filters over the list the page is for | `TOOLBAR` |
  | | the filters that set the question of a report or dashboard | `FIELDS`, with titles |
  | | a card's head, or any narrow place | `ADDONS`, `size` `SM` in a card's head |
  | | five filters or more over a long result, with counts | `orientation` `VERTICAL`, a rail |
  | No titles (`isLabelShown` false) | at most three text searches or selects, each named by its placeholder | otherwise `TOOLBAR` or `ADDONS` |
  | What is pinned, in order | the search, then the status that splits the list where it is no tab, then a filter whose default is not All, then those read on most visits | the rest in order of use, past `moreLimit` under More |
  | The control | a status that splits the list, up to six values | `TABS` |
  | | one of two to four values · five to fifteen | `TOGGLE_GROUP` · `SELECT` |
  | | more than fifteen, or a person, company or place | `AUTOCOMPLETE` |
  | | several of a few values | `CHECKBOXES` on a rail, `SELECT` in a row |
  | | a date | `CALENDAR` with its presets; `PRESETS` where no other date is asked |
  | | an amount or a count | `BANDS` where the domain has known steps, else `SLIDER_INPUTS` |
  | | yes or no · words | `SWITCH` · the search field |
- **A search that starts the finding is `DSSearchBar`, and one that narrows a list is `DSDataFilters`, the one unit that draws filters.** `DSDataFilters` draws the contract's filters, as a row above the records or a rail beside them, and shows back what is chosen; `DSSearchBar` takes its field kinds as data and, where the search has verticals, its tabs as `scopes`. It takes the shape of a mark, `shape`, of `DSMarkShapeType` (`CIRCLE`, `ROUNDED` or `SQUARE`), and a page writes none unless its design language asks for one.
- **Where a ref says a unit does not do a thing yet, name it under *Missing*.** `architecture-components.md` says so plainly, under *Not there yet*. Write the tree as the pattern asks, and say which line waits for the unit.

- **`variant`, `color` and `size` each mean one thing on every block.** `variant` is the surface treatment, `color` is the hue and `size` is the density step, read smallest to largest, `XS` to `XL`, with `SM` the default a theme sets. Every value comes from the vocabulary of its prop. `CUSTOM` is a value of `color` that means the caller owns the colour: a page sets a colour outside the theme only through it, as `customColor` on a block that takes it.
- **Leave `size` unset**, unless one block must differ. A block takes the size that the panel, the card, the widget or the composite above it passes on, and then the app's.
- **A prop that takes a vocabulary is written with a value of that vocabulary.** `architecture-names.md` states the values, as `TWELVE_HOUR` or `TWENTY_FOUR_HOUR` for the `type` of `DSTimePicker`. Never invent a name or a switch for such a prop.
- **Write only props the book names.** Hover, focus and pressed are shown states. The platform produces them, and the tree never sets them.
- **A block drawn from data is a host and its items.** Write the host, and then one item for each entry you want shown. One item serves every host that takes one data shape — the three menus take one shape and share `DSMenuNode`. A host whose data differs declares its own item.
- **What a block does stays in words**: where an action leads, and which permission gates it. Write it beside the block.
- **A unit the stack's design system provides on its own is written by the name its stack gives it.** The book does not name it, and its stack's docs state its props. Say in the result that it is the stack's own, because another stack may not have it and the library holds no drawing of it.
- **A run of steps is `DSStepper`, given its steps as data** (`RULE.SUPPORT.SURFACE.308` · GUIDE): a sign-up or an entry in steps, or a timeline. Write its `pageLevel`, its `activeKey` and, where a person may return to a done step, `onActiveKeyChange`; a step's `taskState` takes `IDLE`, `WORKING`, `DONE` or `FAILED`, and the stepper invents no state of its own (`RULE.SUPPORT.SURFACE.309` · MUST · skill:spn-surface/design). In a `DSFeature` it is the `contentNode`.
- **A block the design system lacks is never built inside the page.** Name it under *Missing*, with the task that needs it, and with each shared axis of the surface it would take and a reason for each it leaves out (`architecture-components.md`) (`RULE.SUPPORT.SURFACE.316` · MUST · skill:spn-surface/design), and with the neighbouring units whose props it read, reusing each field a neighbour has and naming each new one (`RULE.SUPPORT.SURFACE.627` · MUST · skill:spn-surface/design). It is proposed to the design system: one that every stack should build joins the core units, in the book first, and one that helps a single stack may be that stack's own unit.

## 6. State the page as a tree

Write one tree for each page. It reads from the top level down: the page, the layout, each panel, then each widget or component.

**The tree the render draws is JSON**: `{ title, category, sections }`, the category required and no version, then nodes of `unit` with its `props` and `children`, `slot` (with its `asset`, `{ language, path }`, where it shows a picture) and `place` (placements), as the book's render chapter states (Delivery Library, the page render). Write no prop shape the book or `spn-surface unit show` does not hold; where a unit is not known to either, say so under *Missing*.

**Write the kind of person and the flow first, then the facts above the tree, and then the pattern with its *For* line and its spec.** For a dashboard or portal page, the tree's code carries the facts line, `// Page · <KIND> · <category> · <parts> · <layout> · <filters>`, with `· departs: <why>` where the page departs from its template; `spn-surface check facts <page file>` reads it. A reader of the result names who the page is for, its facts, its pattern and its tree by layer, in that order.

| A line of the tree | Is written as |
| --- | --- |
| The page | its route, its purpose in one sentence, its main action, and its app page kind; on a site's page, its kind of page and each section's site container kind |
| The layout | `DSLayout`, then its type |
| A block | its name in the book, then each prop the page writes as `name=VALUE`, and the case only where the page writes a value or a change or a kept line stands |
| A part of a block | the name of the part: `DSPanelContainer.Header`, or a named place of the layout. A part of a panel carries `flush` after its name, where the page writes it |
| Content | the text a person reads, in quotes |
| A placement of the page's own | `row`, `column` or `grid`, in lower case. It is no block, and it carries no look. Where the stack provides a unit for it, the tree may name that unit |
| A task | at the right of the block that carries it: the intent, and what the block does |

```text
kind     Team: the sales team use the app as their job, every day, trained,   the personas: Sales rep; rows SAL.ORD.*
         at a desktop; they never forgive a slow task they repeat all day
flow     Open one and come back, step 1: the list                             flow-patterns.md
facts    one order holds a number, a customer, a state, a total and a date     the contract
         the query takes a page, a text and a filter                          the contract
         the set grows as people work                                         the contract
         the sales team comes many times a day, to find one order             asked
pattern  RECORD_HOME · For Team · Individual · Learner · spec: app-patterns/record-home.dg.json
shows    the orders: DSDataTable, layout TABLE, the Team's table that compares; on a phone, layout LIST

page  /orders · purpose: find an order · main action: New order · pattern: RECORD_HOME
└── DSLayout  RAIL
    ├── startNode         DSText "Acme"
    ├── nav               items: "Orders" selected · "Customers" · "Reports"      Move
    ├── endNode           DSAvatar
    ├── actionsNode       DSButton "Help"
    └── content
        └── DSPanelContainer
            ├── DSPanelContainer.Header
            │   ├── DSItem    title="Orders"
            │   └── DSButton  color=PRIMARY "New order"                          Move · leads to /orders/new
            │       case: the main action, in a header (RULE.SUPPORT.SURFACE.390)
            ├── DSPanelContainer.Content
            │   └── DSDataFilters                                                Find
            └── DSPanelContainer.Content  flush
                └── DSDataTable                                                  Find · Read
```

Under the tree, give one line for each task: what the person sees in each task state, and the way back from a failure. Then name what is missing.

**A public page of a web app also owns its head.** The tree names the page's title (ending in the app's name), its description, its canonical path and whether a search engine may list it, so the build sets them through the stack's one head hook when the page loads. The shell holds the default head and no canonical link, and a public site has a `robots.txt`, a `sitemap.xml` and, where it states a privacy commitment, a privacy notice (`RULE.SUPPORT.APPS.269` · MUST · skill:spn-apps/implement). The `implement` skill's `ui` step builds it.

For a flow, write the trees in the order a person meets the pages. Each Move names the page it leads to.

```text
Find · Read   DSDataTable   idle: the filters, with no search asked yet
                             working: the skeleton of the table
                             done: the orders, one row each
                             empty: nothing matches, and the filters stay shown
                             failed: what went wrong, and the search offered again
                             denied: the page says that the person has no permission
Move          New order      working: shown on the button · failed: the place says that it cannot be shown
Missing       nothing. The page reads the device and lists LIST on a phone, and gives the table a place in the panel's footer for its paging
```

**A page, a site's or an app's, is checked as a plan before any code** (RULE.SUPPORT.SURFACE.721). Write the page's plan as JSON beside the tree: its page kind, then each section in order with its `part`, its `unit` (and `isNew` with a `why` where no unit of its layer fits), its `items`, its predicted `screens` at 1440 px, what it `reads` (the names of its data in lower camel case, `[]` for none) and its `slots` (the words of each content slot, `{}` for none), and the head's predicted height as `head: { "1440": …, "390": … }`. Run `spn-surface plan check <plan.json>`, and fold each finding into the plan before the build starts. A line it marks `advice` (a part left out or added, another order, a budget of items or screens passed) fails nothing (RULE.SUPPORT.SURFACE.754): keep the plan's choice where the page means it. The build then starts from the plan: `spn-surface plan write <plan.json> --page <Name> --out <folder> --tests <folder>` writes the page's skeleton, its data wiring and its component test. Swap each section's body for the unit it names, and give each reader its contract call. The page is ready later only once a review run of it passes (RULE.SUPPORT.SURFACE.720).

## 7. Draw it in Figma — only where the window holds the connector

A tree is complete with no drawing. Draw it where the window holds the Figma connector and the developer asks for the drawing. Read `skills/design/steps/draw.md` then, and follow it. It draws the tree from the published libraries, by instances, with the look as theme modes. It then reads the page back by name. Where the window holds no connector, say so, hand over the tree, and offer the mock of step 8.

The page is a use case, composed from the published library in a file that is not a library file. It is never put into a library file. Where the drawing needs a block or a value the library lacks, that is a gap of the design system, raised in words and never drawn by hand: it is built in the book and the code first. Never ask a developer to draw, rebind or confirm anything in Figma: the page is drawn through the connector, and the developer's step is naming it in their own file.

**Of units, the library draws the core units only** (`RULE.SUPPORT.SURFACE.082` · MUST · skill:spn-surface/design). The book does not name a unit that a stack provides on its own, so the library holds no published component for one, and the order of a change does not bind it. Surface's core composites are `DSDataTable`, `DSDataFilters`, `DSComparison`, `DSQuote` and `DSFeature`, and its core widget is `DSCardWidget`. The unit that places a list beside the detail of its chosen row is the web stack's own, `DSListDetail`, so the library holds none for it (`RULE.SUPPORT.SURFACE.099` · MUST · skill:spn-surface/design).

**The library draws nothing of a pattern** (`RULE.SUPPORT.SURFACE.099` · MUST · skill:spn-surface/design). It holds the core units with their properties and their cases, the icons, and the places of the layout. It holds no task pattern, no app page kind, no skeleton and no sample page: a page or a pattern is composed from the published units on request. A stack's own unit that every stack should build joins the book first, and the library draws it then.

## 8. Draw it as skeletons — a mock, with no Figma

A mock is the tree drawn without Figma, and it needs no connector. **A unit the design system builds is drawn by the render (in docs, a `unit` fence), never as a skeleton; a skeleton is for a unit, variant or page shape not built yet, marked `"planned": true`.** Draw it where the developer asks for a mock, or asks to see a page or a flow and the window holds no Figma connector. Read `skills/design/steps/mock.md` then, and follow it: the facts first, then one skeleton for each page in the order a person meets them, each move naming its page; each page drawn once, with its errors in place and its other states in words; a phone view only where the arrangement changes; each dialog or sheet as its own view; and a flow file that orders the pages. It reads the tree the steps above wrote, and decides nothing of its own. **A unit the design system builds is shown by a `unit` fence, and a unit, variant or page shape not built yet is shown by a skeleton marked `"planned": true`** (`RULE.DEVEX.WORKSPACE.548` · GUIDE); the page writer stops a skeleton that names a built unit without the mark.

## Close

- **Convene the `ux` and `ui` lenses over the tree at the design gate**, and over the drawing where one exists, and `marketing` as well on a marketing page. Run each through the `spn-panel` subagent, with the spn-devex plugin's `refs/devex/agent/lenses/ux.md`, `ui.md` and `marketing.md`. The context that designed the page does not review it.
- **Report** the kind of person and where it was read, the flow, the purpose, the facts, the pattern with its *For* line and its spec (or the patterns a page no pattern fits is derived from), for a site's page the app's design language and each section's case line, the picture of each page, the tasks with their task states, and what is missing; the tree of each page is written for the build and shown in full when the developer asks. In the given-design mode, the reply is the one `steps/given-design.md` orders, and it stops before any code. Say which rule a choice rests on where that rule is proposed. For a drawing, add the read-back and each difference from the tree. For a mock, add its files in the flow's order, each with its views. Then give the findings of each lens.
- **Hand off by name.** The `implement` skill writes the page in real units in its `ui` step, and builds the service behind the same client once the journey is finished in them.

## Lenses

Wear the spn-devex plugin's `refs/devex/agent/lenses/ux.md` while you place the page — its purpose, pattern, containers and tasks — and `refs/devex/agent/lenses/ui.md` while you choose the blocks, their props and their look. On a marketing page, wear `marketing.md` while you write its words. The close convenes the same lenses at the design gate.

**This file and its step are the standard for anyone reading them.** Their provenance is the foundation book's Surface chapters: standards, interaction, patterns, names, layout and container, and the design library. Those chapters carry the reasoning behind each rule, for a reader who holds the book. Nothing here is deferred to them.

## The rules this step holds

<!-- Generated by the plugins build from `spn-devex/src/refs/rules.json`. Change the book, never these lines. -->

- **A page a person approved is changed only where they ask** (`RULE.DEVEX.AGENT.259` · MUST · skill:spn-surface/design)
- **A page's or a unit's look is decided on its Surface page before the go, and a Figma library, where one is kept, is drawn from the book beside the code passes, never from the built code after them** (`RULE.DEVEX.WORKSPACE.512` · MUST · skill:spn-surface/design)
- **A footer holds at most four columns, in one order: the site's own columns, then More from the product, then Company, and under them the legal bar** (`RULE.DEVEX.WORKSPACE.645` · MUST · skill:spn-surface/design)
- **A column's heading is the one word its site type uses for that kind** (`RULE.DEVEX.WORKSPACE.646` · MUST · skill:spn-surface/design)
- **A docs home opens with a Start here section, then the categories, then the popular and the latest pages** (`RULE.DEVEX.WORKSPACE.649` · MUST · skill:spn-surface/design)
- **The sidebar groups pages by their path under fixed layer captions, owner first, in the order of the settings' lists** (`RULE.DEVEX.WORKSPACE.653` · MUST · skill:spn-surface/design)
- **The guides site and the changelog site each open on a landing page, never on their first page** (`RULE.DEVEX.WORKSPACE.660` · MUST · skill:spn-surface/design)
- **A screen runs live, and a screen not built yet says so** (`RULE.DEVEX.WORKSPACE.661` · MUST · skill:spn-surface/design)
- **A record unit in a screen is picked by lookup, and a unit's own page names the unit** (`RULE.DEVEX.WORKSPACE.662` · MUST · skill:spn-surface/design)
- **A page's readers are its `For` fact, and no widget of their own** (`RULE.DEVEX.WORKSPACE.663` · MUST · skill:spn-surface/design)
- **A home's hero stands on the design language's backdrop, and takes a picture beside its words where the home's file names one** (`RULE.DEVEX.WORKSPACE.664` · MUST · skill:spn-surface/design)
- **A top bar groups its entries into dropdowns and never folds them under a More menu** (`RULE.DEVEX.WORKSPACE.665` · MUST · skill:spn-surface/design)
- **A changelog item carries its code names and its links as parts and never as raw Markdown** (`RULE.DEVEX.WORKSPACE.666` · MUST · skill:spn-surface/design)
- **A goal's work is one inline strip under its KPI tiles** (`RULE.DEVEX.WORKSPACE.670` · MUST · skill:spn-surface/design)
- **A stat's facts are metrics only** (`RULE.DEVEX.WORKSPACE.671` · MUST · skill:spn-surface/design)
- **A dashboard's Work section is five stat tiles and then the page's breakdown cards, and a workstream's pages show none** (`RULE.DEVEX.WORKSPACE.672` · MUST · skill:spn-surface/design)
- **The order of the sidebar is the settings' own** (`RULE.DEVEX.WORKSPACE.678` · MUST · skill:spn-surface/design)
- **A unit's or a screen's page is generated, compact and drawn by name** (`RULE.DEVEX.WORKSPACE.679` · MUST · skill:spn-surface/design)
- **A Surface site is a dataset of the site contract, and its settings name the language, the apps and the modules** (`RULE.DEVEX.WORKSPACE.687` · MUST · skill:spn-surface/design)
- **A Surface site has five kinds of page, and the sidebar groups them by path under fixed captions** (`RULE.DEVEX.WORKSPACE.688` · MUST · skill:spn-surface/design)
- **The agent writes only the words and runs the check** (`RULE.DEVEX.WORKSPACE.689` · MUST · skill:spn-surface/design)
- **`::surface-unit`, `::surface-screen` and `::surface-tree` draw a built unit, a routed screen and a design not built yet, and they are written once here** (`RULE.DEVEX.WORKSPACE.690` · MUST · skill:spn-surface/design)
- **The layer of a unit decides its frame, and a block refuses an attribute its layer does not take** (`RULE.DEVEX.WORKSPACE.691` · MUST · skill:spn-surface/design)
- **A Surface block takes its data only from the dataset, and an ask the dataset cannot answer adds a row to it** (`RULE.DEVEX.WORKSPACE.692` · MUST · skill:spn-surface/design)
- **A Surface block of one repository never names another repository's units, and a design may stand anywhere** (`RULE.DEVEX.WORKSPACE.693` · MUST · skill:spn-surface/design)
- **A reports page runs Goals, Work, then its evidence sections, each its own `##`, at full width with no side column** (`RULE.DEVEX.WORKSPACE.701` · MUST · skill:spn-surface/design)
- **A goal is a container whose item header holds the code as the eyebrow, the title, the facts and the description, and whose body is its KPI cards and then its work strip** (`RULE.DEVEX.WORKSPACE.703` · MUST · skill:spn-surface/design)
- **On every site kind a name with a tooltip renders as plain text, and an ⓘ goes only on a fact key or a column heading** (`RULE.DEVEX.WORKSPACE.706` · MUST · skill:spn-surface/design)
- **On every site kind the FOR line is a facts grid under the description, its readers drawn as tags; on the Workstreams, Insights and Surface sites every set-valued name in a facts grid is a tag too** (`RULE.DEVEX.WORKSPACE.707` · MUST · skill:spn-surface/design)
- **The Workstreams, Insights and Surface sites print by one set of rules** (`RULE.DEVEX.WORKSPACE.708` · MUST · skill:spn-surface/design)
- **A site's tool `SITES`, beside `SEARCH` and `THEME`, opens a switcher drawn at build** (`RULE.DEVEX.WORKSPACE.729` · MUST · skill:spn-surface/design)
- **A page only places units, and every section it draws is a container of the Artifacts package named for its layer and what it draws** (`RULE.DEVEX.WORKSPACE.735` · MUST · skill:spn-surface/design)
- **A product's site is live only, and a new idea is designed where it is made** (`RULE.DEVEX.WORKSPACE.770` · MUST · skill:spn-surface/design)
- **The home draws one door for each group of the sidebar** (`RULE.DEVEX.WORKSPACE.771` · MUST · skill:spn-surface/design)
- **Surface is only box layout and styling, and the nodes placed inside decide how they render** (`RULE.DEVEX.WORKSPACE.772` · MUST · skill:spn-surface/design)
- **A component, a property and a variable each carry the name the book gives the block, the prop and the token** (`RULE.SUPPORT.APPS.140` · MUST · skill:spn-surface/design)
- **Each shared state has one picture, on every block and on every platform** (`RULE.SUPPORT.APPS.142` · MUST · skill:spn-surface/design)
- **A panel holds one or more content parts. It can hold one header and one footer** (`RULE.SUPPORT.APPS.147` · MUST · skill:spn-surface/design)
- **The card stays a separate block beside the panel** (`RULE.SUPPORT.APPS.148` · MUST · skill:spn-surface/design)
- **A frame is drawn once on any part of a page** (`RULE.SUPPORT.APPS.149` · MUST · skill:spn-surface/design)
- **Every pattern is stated in the parts intent, blocks, task states, feedback, recovery and input, in that order** (`RULE.SUPPORT.APPS.151` · MUST · skill:spn-surface/design)
- **Selected has one picture for each kind of entry** (`RULE.SUPPORT.APPS.157` · MUST · skill:spn-surface/design)
- **Every overlay that covers a page dims it with one scrim, `surface-overlay`** (`RULE.SUPPORT.APPS.158` · MUST · skill:spn-surface/design)
- **An alert and a toast draw one picture** (`RULE.SUPPORT.APPS.159` · MUST · skill:spn-surface/design)
- **Inside a bordered frame, a line divides each two parts the frame holds, unless `divided` says otherwise** (`RULE.SUPPORT.APPS.162` · MUST · skill:spn-surface/design)
- **An overlay is drawn as its surface alone, placed over a `DSBackdrop`, and its extent is the size of the instance** (`RULE.SUPPORT.APPS.164` · MUST · skill:spn-surface/design)
- **A construct says what a thing is and everything it must support. Its folder here holds the exact rules a realization is held to. A provider says how one stack meets them, and states no rule** (`RULE.SUPPORT.SURFACE.002` · MUST · skill:spn-surface/design)
- **The one picture of focus, error and disabled reads these roles of Core, named by their one name, the book's, and no block types their values** (`RULE.SUPPORT.SURFACE.010` · MUST · skill:spn-surface/design)
- **The code of an example is shown whole, and is never cut.** (`RULE.SUPPORT.SURFACE.012` · MUST · skill:spn-surface/design)
- **Every page of a showcase follows the same rules of words, size and width** (`RULE.SUPPORT.SURFACE.013` · MUST · skill:spn-surface/design)
- **The main page explains each object in general, and a scenario page explains the one config that makes its scenario.** (`RULE.SUPPORT.SURFACE.014` · MUST · skill:spn-surface/design)
- **Every section of a page is one [container](../../../02-architecture/04-containers/01-common/01-container.md), with its parts in the panel's order: the header, the content, then the footer** (`RULE.SUPPORT.SURFACE.015` · MUST · skill:spn-surface/design)
- **The sizes of a unit are tabs of the page or the section that shows the unit, and a unit never has a page for its sizes alone.** (`RULE.SUPPORT.SURFACE.016` · MUST · skill:spn-surface/design)
- **Every control, text, row of tabs, container, table and code view on a page of a showcase is a unit of the design system the showcase proves.** (`RULE.SUPPORT.SURFACE.017` · MUST · skill:spn-surface/design)
- **No panel stands inside another panel.** (`RULE.SUPPORT.SURFACE.018` · MUST · skill:spn-surface/design)
- **A choice that a unit has under another prop's name is a tab of Cases.** (`RULE.SUPPORT.SURFACE.019` · MUST · skill:spn-surface/design)
- **The facts are the layer as a badge, then the link to the unit's drawing in the library, then the link to its Playground** (`RULE.SUPPORT.SURFACE.020` · MUST · skill:spn-surface/design)
- **A showcase names no chapter of the book, no file or folder of a repository's documents, and no row of a register.** (`RULE.SUPPORT.SURFACE.021` · MUST · skill:spn-surface/design)
- **A unit stands in its preview by its declared showcase layout, and an example never sets an alignment or a width to place it.** (`RULE.SUPPORT.SURFACE.022` · MUST · skill:spn-surface/design)
- **A reading only reads** (`RULE.SUPPORT.SURFACE.024` · MUST · skill:spn-surface/design)
- **A change of the surface is stated in the construct first, drawn in the library second, and built in the web or a native stack third** (`RULE.SUPPORT.SURFACE.025` · MUST · skill:spn-surface/design)
- **The library draws every state and every case a unit's column names** (`RULE.SUPPORT.SURFACE.026` · MUST · skill:spn-surface/design)
- **The agent changes the library through the Figma connector, and in no other way** (`RULE.SUPPORT.SURFACE.027` · MUST · skill:spn-surface/design)
- **SaaS Plane's design library is managed by its builder, and a partner is given the published library, as a copy from the Community page of each Support release, and does not change it** (`RULE.SUPPORT.SURFACE.028` · MUST · skill:spn-surface/design)
- **A page holds one section for each unit of its group, and nothing else at its top level** (`RULE.SUPPORT.SURFACE.032` · MUST · skill:spn-surface/design)
- **The Core file's pages, after its cover, are the showcase's Core entries that show tokens: Colour, Type, Scale, Icons and States** (`RULE.SUPPORT.SURFACE.033` · MUST · skill:spn-surface/design)
- **The showcase's Core pages Colour, Type, Scale, Icons and States each cover every section that the design library's Core page of the same name has** (`RULE.SUPPORT.SURFACE.034` · MUST · skill:spn-surface/design)
- **`DSTable` takes `hoverable`, a yes-or-no prop** (`RULE.SUPPORT.SURFACE.035` · MUST · skill:spn-surface/design)
- **A main page holds its sections in this order: Usage, Sizes, Levels, Colors, Cases, States, then Props.** (`RULE.SUPPORT.SURFACE.039` · MUST · skill:spn-surface/design)
- **The design library carries such a prop under the same name and the same values, and every stack takes it under the same name and the same values** (`RULE.SUPPORT.SURFACE.041` · MUST · skill:spn-surface/design)
- **A vocabulary is either the design system's own or a shared one of the platform** (`RULE.SUPPORT.SURFACE.042` · MUST · skill:spn-surface/design)
- **A unit or a prop follows one order: the construct in this book, then each stack, then the showcase** (`RULE.SUPPORT.SURFACE.043` · MUST · skill:spn-surface/design)
- **A spec in the plugin equals the spec of the same name in this folder** (`RULE.SUPPORT.SURFACE.053` · MUST · skill:spn-surface/design)
- **A badge always shows its word** (`RULE.SUPPORT.SURFACE.065` · MUST · skill:spn-surface/design)
- **A value of an enum is shown by its name, and never by its code** (`RULE.SUPPORT.SURFACE.066` · MUST · skill:spn-surface/design)
- **An icon inside an action keeps the square of the control it sits in** (`RULE.SUPPORT.SURFACE.067` · MUST · skill:spn-surface/design)
- **A search and a filter of the records are sent to the server** (`RULE.SUPPORT.SURFACE.070` · MUST · skill:spn-surface/design)
- **In every layout the actions of a record stand at the end of its row, its line or its card** (`RULE.SUPPORT.SURFACE.071` · MUST · skill:spn-surface/design)
- **A value changed in a table is changed in its cell** (`RULE.SUPPORT.SURFACE.072` · MUST · skill:spn-surface/design)
- **A realization draws the row in this form** (`RULE.SUPPORT.SURFACE.073` · MUST · skill:spn-surface/design)
- **A dialog on a phone becomes a sheet from the bottom** (`RULE.SUPPORT.SURFACE.076` · MUST · skill:spn-surface/design)
- **Both parts are in view at a desktop only** (`RULE.SUPPORT.SURFACE.079` · MUST · skill:spn-surface/design)
- **A stack's design system builds every core unit, and it can provide further units of its own that help build apps** (`RULE.SUPPORT.SURFACE.081` · MUST · skill:spn-surface/design)
- **The order binds a core unit and its props, which are the ones this book names. It does not bind a unit that a stack provides on its own** (`RULE.SUPPORT.SURFACE.082` · MUST · skill:spn-surface/design)
- **A showcase also shows the units its stack provides on its own, beside the catalogue's units and drawn the same way** (`RULE.SUPPORT.SURFACE.083` · MUST · skill:spn-surface/design)
- **A mark supports three shapes: round, rounded and square. It is round by default** (`RULE.SUPPORT.SURFACE.085` · MUST · skill:spn-surface/design)
- **The line of facts is given to `facts`, and the block places it after the title and the description** (`RULE.SUPPORT.SURFACE.086` · MUST · skill:spn-surface/design)
- **`DSConfirmDialog` asks a person to confirm an act, and it stays open while the act runs** (`RULE.SUPPORT.SURFACE.088` · MUST · skill:spn-surface/design)
- **A card can hold the parts `DSCard.Header`, `DSCard.Content` and `DSCard.Footer`, and it still frames one thing** (`RULE.SUPPORT.SURFACE.091` · MUST · skill:spn-surface/design)
- **The look of a panel is declared by these props, and by nothing else** (`RULE.SUPPORT.SURFACE.092` · MUST · skill:spn-surface/design)
- **A sheet that is not modal covers no page, so it draws no scrim** (`RULE.SUPPORT.SURFACE.093` · MUST · skill:spn-surface/design)
- **The `pageLevel` of an item line alone decides the type of its title, its description and its facts, the size of a badge among its facts, and the size of its picture** (`RULE.SUPPORT.SURFACE.094` · MUST · skill:spn-surface/design)
- **A fact is given in one of four forms, and the block draws each form the same way on every line** (`RULE.SUPPORT.SURFACE.096` · MUST · skill:spn-surface/design)
- **`DSList` takes `hoverable`, with the meaning it has on `DSTable`** (`RULE.SUPPORT.SURFACE.097` · MUST · skill:spn-surface/design)
- **The library draws only what the Surface construct says is drawn: the core units with their properties and their cases, the icons, and the places of the layout** (`RULE.SUPPORT.SURFACE.099` · MUST · skill:spn-surface/design)
- **`size` says how dense a control is, and `scaleSize` says how large a thing that is shown is drawn** (`RULE.SUPPORT.SURFACE.100` · MUST · skill:spn-surface/design)
- **An icon, a mark and an avatar are drawn at the pixels of this table for their scale size** (`RULE.SUPPORT.SURFACE.101` · MUST · skill:spn-surface/design)
- **Title runs from `TITLE_XXS` to `TITLE_XXL5`, and Heading from `HEADING_XXS` to `HEADING_XXL5`** (`RULE.SUPPORT.SURFACE.102` · MUST · skill:spn-surface/design)
- **A type step sets the size, the weight and the line of a text, and nothing else** (`RULE.SUPPORT.SURFACE.103` · MUST · skill:spn-surface/design)
- **Beside a title, an icon, a mark and an avatar take the scale size of the title's own step name** (`RULE.SUPPORT.SURFACE.104` · MUST · skill:spn-surface/design)
- **The initials of an avatar are a title step of about four tenths of the avatar** (`RULE.SUPPORT.SURFACE.105` · MUST · skill:spn-surface/design)
- **The heading element of a title follows its level, and it changes no style** (`RULE.SUPPORT.SURFACE.106` · MUST · skill:spn-surface/design)
- **A title in the header of a box takes the level its box gives, where the page names none** (`RULE.SUPPORT.SURFACE.107` · MUST · skill:spn-surface/design)
- **The way back of a header is a row of its own above the title line** (`RULE.SUPPORT.SURFACE.108` · MUST · skill:spn-surface/design)
- **An item line that is a title starts where what stands under it starts** (`RULE.SUPPORT.SURFACE.109` · MUST · skill:spn-surface/design)
- **An action at the end of a row that is a link never follows the link** (`RULE.SUPPORT.SURFACE.110` · MUST · skill:spn-surface/design)
- **An item line cuts nothing it draws, and the page decides what its words say** (`RULE.SUPPORT.SURFACE.111` · MUST · skill:spn-surface/design)
- **A block that draws itself by its place on a page takes `pageLevel` for that place, with the vocabulary `SPSurfacePageLevelType`** (`RULE.SUPPORT.SURFACE.113` · MUST · skill:spn-surface/design)
- **A box's size sets its own spacing and reaches no block it holds** (`RULE.SUPPORT.SURFACE.114` · MUST · skill:spn-surface/design)
- **In a `flush` part, the tabs place their first tab and their panel by the inset of their place** (`RULE.SUPPORT.SURFACE.118` · MUST · skill:spn-surface/design)
- **On a `RECORD_HOME` page with its `GROUPS` case, the part that holds the groups can be narrow, and a named choice says so** (`RULE.SUPPORT.SURFACE.119` · MUST · skill:spn-surface/design)
- **A drawer announces its title once** (`RULE.SUPPORT.SURFACE.121` · MUST · skill:spn-surface/design)
- **A mark takes `variant` with the shared vocabulary, `SPSurfaceLookVariantType`** (`RULE.SUPPORT.SURFACE.124` · MUST · skill:spn-surface/design)
- **A table takes `isStriped` and `hoverable` from its own prop where the prop is given, else from the design system's fixed default, stripes on and hover off, and the theme holds no table look** (`RULE.SUPPORT.SURFACE.126` · MUST · skill:spn-surface/design)
- **A card drawn from data is one core widget, `DSCardWidget`. It takes each group of its settings as the props of the unit that draws it, whole** (`RULE.SUPPORT.SURFACE.127` · MUST · skill:spn-surface/design)
- **The theme holds the card look for every card. `DSCardWidget` takes the paint of its card and the parts it covers from the theme's `widget.card`, where its own prop says nothing. The theme holds no block for a list** (`RULE.SUPPORT.SURFACE.128` · MUST · skill:spn-surface/design)
- **A unit that takes the level of the page, `pageLevel`, declares levels. Its Levels section, apart from Sizes, holds one tab for each value of `SPSurfacePageLevelType`, from `PAGE` to `INLINE`** (`RULE.SUPPORT.SURFACE.129` · MUST · skill:spn-surface/design)
- **The picture of an item line is given to `media` as data of one kind, and never as a block the page has sized. The item owns its size, and `DSItem` takes no `startIcon` beside `media`** (`RULE.SUPPORT.SURFACE.130` · MUST · skill:spn-surface/design)
- **`DSItem` takes the record's own extra as `afterNode`, a node after the words, and it takes no prop named `actions`** (`RULE.SUPPORT.SURFACE.131` · MUST · skill:spn-surface/design)
- **A row of a list holds one of three things: plain words, a line of facts, or an item line** (`RULE.SUPPORT.SURFACE.132` · MUST · skill:spn-surface/design)
- **In the `TABLE` layout, the tick column and the actions column are as wide as what they hold** (`RULE.SUPPORT.SURFACE.134` · MUST · skill:spn-surface/design)
- **The description stands directly under the title, and the line of facts 2px under whatever stands above it, at every level and in either orientation** (`RULE.SUPPORT.SURFACE.135` · MUST · skill:spn-surface/design)
- **The badge of an avatar follows the scale size of the avatar** (`RULE.SUPPORT.SURFACE.136` · MUST · skill:spn-surface/design)
- **The props table gives each prop in four parts: its name, its type, its default and what it does, and names no control a playground draws** (`RULE.SUPPORT.SURFACE.138` · MUST · skill:spn-surface/design)
- **The theme styles the layout in three parts, the body, the navigation and the content, and it holds no setting for one layout type** (`RULE.SUPPORT.SURFACE.139` · MUST · skill:spn-surface/design)
- **A panel of entries of the navigation belongs to the navigation, and a menu of actions does not** (`RULE.SUPPORT.SURFACE.140` · MUST · skill:spn-surface/design)
- **In dark, a surface is a dark grey, and never black** (`RULE.SUPPORT.SURFACE.141` · MUST · skill:spn-surface/design)
- **The Heading scale starts at `HEADING_XXS`, 14px, with `HEADING_XS` at 18px and `HEADING_SM` at 20px** (`RULE.SUPPORT.SURFACE.142` · MUST · skill:spn-surface/design)
- **A title that stands a step back takes the quiet tone, and the description of an item takes the quiet tone at every level but `INLINE`** (`RULE.SUPPORT.SURFACE.143` · MUST · skill:spn-surface/design)
- **An icon-only button that opens a menu keeps its tooltip while the pointer rests on it** (`RULE.SUPPORT.SURFACE.144` · MUST · skill:spn-surface/design)
- **A ghost or an outline control of the default hue draws `surface-hover` under the pointer when it has words, and `surface-soft-hover` when it is icon only** (`RULE.SUPPORT.SURFACE.145` · MUST · skill:spn-surface/design)
- **A pressed toggle keeps its border in every colour, and a pressed toggle of the default hue takes a fill a person can see** (`RULE.SUPPORT.SURFACE.146` · MUST · skill:spn-surface/design)
- **A control that acts on records is drawn only where there are records to act on** (`RULE.SUPPORT.SURFACE.147` · MUST · skill:spn-surface/design)
- **The control that ticks every record is a bare checkbox on the line of the rows' tick boxes** (`RULE.SUPPORT.SURFACE.148` · MUST · skill:spn-surface/design)
- **Wherever the `TABLE` layout may scroll sideways, the composite pins its tick column at the start edge and its actions column at the end edge** (`RULE.SUPPORT.SURFACE.149` · MUST · skill:spn-surface/design)
- **A unit that takes the width of its place is shown full: one case flush, and several cases as padded sections** (`RULE.SUPPORT.SURFACE.150` · MUST · skill:spn-surface/design)
- **Where the code of a tab is long, the code stands under the preview for the whole tab** (`RULE.SUPPORT.SURFACE.151` · MUST · skill:spn-surface/design)
- **Only the description of a prop wraps in the props table** (`RULE.SUPPORT.SURFACE.152` · MUST · skill:spn-surface/design)
- **A badge with no `variant` draws `SUBTLE`, the light tint** (`RULE.SUPPORT.SURFACE.153` · MUST · skill:spn-surface/design)
- **The values of `variant` are named by their strength, as the tones are, and read from the strongest to the faintest** (`RULE.SUPPORT.SURFACE.154` · MUST · skill:spn-surface/design)
- **An entry of the navigation is drawn by its kind, each with its own hover, so an open entry is never mistaken for one under the pointer** (`RULE.SUPPORT.SURFACE.155` · MUST · skill:spn-surface/design)
- **The navigation is drawn by units of its own, and a navigation unit takes its look as one prop, `look`, and never reads the theme** (`RULE.SUPPORT.SURFACE.156` · MUST · skill:spn-surface/design)
- **A place is named by where it stands, and never by what it holds** (`RULE.SUPPORT.SURFACE.157` · MUST · skill:spn-surface/design)
- **The width is the body's, and the navigation and the content stand in its box** (`RULE.SUPPORT.SURFACE.158` · MUST · skill:spn-surface/design)
- **With no drawing, the panel of a group is rows as tight as a menu bar's. A group can draw its own panel through `renderPanel`, and that drawing reaches the panel's edges** (`RULE.SUPPORT.SURFACE.159` · MUST · skill:spn-surface/design)
- **A drawing places each entry as a `DSNavEntry`** (`RULE.SUPPORT.SURFACE.160` · MUST · skill:spn-surface/design)
- **Small text that a person reads takes the muted tone at least, and the subtle tone is only for a placeholder or a disabled state** (`RULE.SUPPORT.SURFACE.166` · MUST · skill:spn-surface/design)
- **A switch takes its own `label`, drawn beside it as a checkbox draws its own, and no description; and a control with an edge steps that edge under the pointer** (`RULE.SUPPORT.SURFACE.167` · MUST · skill:spn-surface/design)
- **The drop area of an attachment is neutral in every state, takes a `title` and a `description`, and in `mini` is as wide as its content** (`RULE.SUPPORT.SURFACE.168` · MUST · skill:spn-surface/design)
- **`DSForm.Field` takes `labelEndNode` at the end of its label line** (`RULE.SUPPORT.SURFACE.169` · MUST · skill:spn-surface/design)
- **A part of the navigation draws its line and its shadow only at the sides that face the page, and none at a side that meets the window or another part** (`RULE.SUPPORT.SURFACE.170` · MUST · skill:spn-surface/design)
- **The bar's items and the page's content stand in one box in every layout type, at every width** (`RULE.SUPPORT.SURFACE.172` · MUST · skill:spn-surface/design)
- **A top navigation holds only the few entries that fit, on one line, and moves none of them** (`RULE.SUPPORT.SURFACE.173` · MUST · skill:spn-surface/design)
- **An item line draws only its content, and the place it stands in gives it its room and its highlight. Where a trigger stands on a line, its highlight reaches past the line** (`RULE.SUPPORT.SURFACE.175` · MUST · skill:spn-surface/design)
- **A box tells the blocks in each of its parts its level, the part, and whether the part is `flush`** (`RULE.SUPPORT.SURFACE.178` · MUST · skill:spn-surface/design)
- **A panel gives the title in its header the level of its box, `CONTAINER` unless the panel is the whole page, and a panel that is the whole page says so with `fullPage`** (`RULE.SUPPORT.SURFACE.179` · MUST · skill:spn-surface/design)
- **The `headerActions` of a part is drawn after the title of its head, as one group at the end of the head, with the look of the head of a group** (`RULE.SUPPORT.SURFACE.181` · MUST · skill:spn-surface/design)
- **Every tint, the quiet and the light one, is a wash of its hue: step 500 mixed into transparency, laid over whatever is beneath, in light and in dark** (`RULE.SUPPORT.SURFACE.183` · MUST · skill:spn-surface/design)
- **A value that differs from the most common value of its row is marked as the cell that stands out in its row, or, where the page gives `baselineKey`, a value that differs from that subject's** (`RULE.SUPPORT.SURFACE.184` · MUST · skill:spn-surface/design)
- **The code of an example is the usage, with the declaration of every name the usage uses** (`RULE.SUPPORT.SURFACE.185` · MUST · skill:spn-surface/design)
- **The showcase builds its page head and its section heads from the blocks it shows** (`RULE.SUPPORT.SURFACE.186` · MUST · skill:spn-surface/design)
- **The description of an item line at `PAGE` is `CONTENT_LG`, 16px, and a default mark draws its icon in the muted tone and its ring in the colour of its icon** (`RULE.SUPPORT.SURFACE.187` · MUST · skill:spn-surface/design)
- **In dark the light tint of every hue is its step 500 at 18 percent, 24 under the pointer, and the text on it is the hue's step 400** (`RULE.SUPPORT.SURFACE.188` · MUST · skill:spn-surface/design)
- **`DSForm.Field` keeps its message line always, and that line is the space between two fields** (`RULE.SUPPORT.SURFACE.189` · MUST · skill:spn-surface/design)
- **A block reads the paint tokens set on its own root and no others** (`RULE.SUPPORT.SURFACE.192` · MUST · skill:spn-surface/design)
- **A subject's `actions` stand in its own head cell, at the end beside its item, and take their size and their look from the place as the actions in the head of a card do** (`RULE.SUPPORT.SURFACE.193` · MUST · skill:spn-surface/design)
- **A mark among the item line's pictures takes its default variant from the level: `QUIET` at `PAGE` and `CONTAINER`, and `SUBTLE` at `WIDGET`, `GROUP`, `CONTENT` and `INLINE`** (`RULE.SUPPORT.SURFACE.194` · MUST · skill:spn-surface/design)
- **A field carries no space around it, and whoever places the fields spaces them** (`RULE.SUPPORT.SURFACE.195` · MUST · skill:spn-surface/design)
- **The theme's typefaces: `TEXT`, `DISPLAY` and `CODE`, named by their job, and no text names a font** (`RULE.SUPPORT.SURFACE.196` · MUST · skill:spn-surface/design)
- **A group of avatars overlaps its avatars as the design library draws it, and an overlapped avatar centres its initials in what shows** (`RULE.SUPPORT.SURFACE.197` · MUST · skill:spn-surface/design)
- **A slider shows its value on its handle** (`RULE.SUPPORT.SURFACE.198` · MUST · skill:spn-surface/design)
- **The surface a block stands on is one value, a `color` and a `strength`, set by what draws a fill and read by the tokens** (`RULE.SUPPORT.SURFACE.199` · MUST · skill:spn-surface/design)
- **A layout has three parts, the body, the navigation and the content, each with its own look and owning only what the table gives it. The width, the spacing and the phone follow from them** (`RULE.SUPPORT.SURFACE.200` · MUST · skill:spn-surface/design)
- **The temperature of the greys is a choice of three, and never takes a hue or a chroma as a value** (`RULE.SUPPORT.SURFACE.203` · MUST · skill:spn-surface/design)
- **The main page of `DSApp` keeps one sample app, the Dashboard, under its Usage and links to one page for each sample app, Marketing, Marketplace, Dashboard, Portal and Identity, each page holding one tab for each screen of the sample with its code under it, and keeps the app's theme settings in a sheet** (`RULE.SUPPORT.SURFACE.207` · MUST · skill:spn-surface/design)
- **The writer decides what a page is for, from its purpose, before writing a word of it** (`RULE.SUPPORT.SURFACE.208` · MUST · skill:spn-surface/design)
- **A `PRIMARY` badge on a grey fill keeps the brand's own tint and words** (`RULE.SUPPORT.SURFACE.210` · MUST · skill:spn-surface/design)
- **A theme that names no mode follows the device, and the mode in force stays light or dark** (`RULE.SUPPORT.SURFACE.211` · MUST · skill:spn-surface/design)
- **The theme is set in one place, a floating theme bar on every page, and the theme chosen is saved in the browser** (`RULE.SUPPORT.SURFACE.212` · MUST · skill:spn-surface/design)
- **Every `type` stands one under another and share the whole width** (`RULE.SUPPORT.SURFACE.213` · MUST · skill:spn-surface/design)
- **The tabs take their colour, and the fill of their open tab, from the theme's navigation, `theme.layout.navigation`, and a row can override each** (`RULE.SUPPORT.SURFACE.214` · MUST · skill:spn-surface/design)
- **`DSTabs` is lifted only where `isRaised` asks, and reads no card or container look** (`RULE.SUPPORT.SURFACE.215` · MUST · skill:spn-surface/design)
- **An item line at `INLINE` that shows facts beside its title gives them as `titleFacts`** (`RULE.SUPPORT.SURFACE.223` · MUST · skill:spn-surface/design)
- **The page level of the tabs decides their size, and their look where the page names no `type`** (`RULE.SUPPORT.SURFACE.224` · MUST · skill:spn-surface/design)
- **Content runs from `CONTENT_XXS` to `CONTENT_XXL5`** (`RULE.SUPPORT.SURFACE.225` · MUST · skill:spn-surface/design)
- **A navigation's colour stays in the navigation** (`RULE.SUPPORT.SURFACE.226` · MUST · skill:spn-surface/design)
- **A website's words are 14px or larger; only data and code shown inside a demo may be smaller** (`RULE.SUPPORT.SURFACE.227` · MUST · skill:spn-surface/design)
- **A suffix names where a unit is placed: `App`, `Layout`, `Page`, `Container` or `Widget`** (`RULE.SUPPORT.SURFACE.229` · MUST · skill:spn-surface/design)
- **Where the app chose no value of the card look, the theme takes the default of the card look, and never the choice of another look** (`RULE.SUPPORT.SURFACE.232` · MUST · skill:spn-surface/design)
- **A feature is sized by its `pageLevel` alone, and placed by its `mediaPlacement`** (`RULE.SUPPORT.SURFACE.233` · MUST · skill:spn-surface/design)
- **A feature's actions are data, and each takes its size from the level** (`RULE.SUPPORT.SURFACE.234` · MUST · skill:spn-surface/design)
- **A feature draws its items as item lines at a level it gives them by its own, and it gives them their orientation. Each level takes the heading element of its own level** (`RULE.SUPPORT.SURFACE.235` · MUST · skill:spn-surface/design)
- **A feature folds its form on a phone by its placement, and it reads no device** (`RULE.SUPPORT.SURFACE.237` · MUST · skill:spn-surface/design)
- **The level tokens are one set for each level from `PAGE` to `GROUP`, and a unit reads the title through the type step** (`RULE.SUPPORT.SURFACE.238` · MUST · skill:spn-surface/design)
- **The description of an item line at `GROUP` is `CONTENT_MD`, 14px** (`RULE.SUPPORT.SURFACE.239` · MUST · skill:spn-surface/design)
- **A feature frames nothing unless its `lookParts` lists a part, and it takes its paint from its `look`, else from the design system's fixed feature default, `FEATURE_SURFACE_DEFAULT`** (`RULE.SUPPORT.SURFACE.240` · MUST · skill:spn-surface/design)
- **A section of a page is `DSSectionContainer`, and it is the only unit that gives a part of a page its fill and its room** (`RULE.SUPPORT.SURFACE.243` · MUST · skill:spn-surface/design)
- **The sheet holds a draft until its button applies it** (`RULE.SUPPORT.SURFACE.246` · MUST · skill:spn-surface/design)
- **A section takes its room above and below from its size, and what it holds takes its density** (`RULE.SUPPORT.SURFACE.247` · MUST · skill:spn-surface/design)
- **A split stands its two columns by `mediaAlign`: `START`, `CENTER` or `END`, `CENTER` when unset** (`RULE.SUPPORT.SURFACE.248` · MUST · skill:spn-surface/design)
- **A unit that aligns a part takes `SPSurfaceAlignHorizontalType` or `SPSurfaceAlignVerticalType`, and never defines an alignment vocabulary of its own** (`RULE.SUPPORT.SURFACE.249` · MUST · skill:spn-surface/design)
- **A feature's actions stand after its items, or before them where `actionsPlacement` is `BEFORE_ITEMS`** (`RULE.SUPPORT.SURFACE.251` · MUST · skill:spn-surface/design)
- **A feature keeps every level of `SPSurfacePageLevelType`, and `CONTENT` and `INLINE` keep a look of their own** (`RULE.SUPPORT.SURFACE.252` · MUST · skill:spn-surface/design)
- **The side of a small picture is never a level token** (`RULE.SUPPORT.SURFACE.253` · MUST · skill:spn-surface/design)
- **A section reaches the edges of its place and no further** (`RULE.SUPPORT.SURFACE.254` · MUST · skill:spn-surface/design)
- **Each layout marks one element for each place a section can stand in as a size container, and the marked element carries no padding at its sides** (`RULE.SUPPORT.SURFACE.255` · MUST · skill:spn-surface/design)
- **A navigation unit takes every size, `SPSurfaceSizeType` from `XS` to `XL`, as every unit does** (`RULE.SUPPORT.SURFACE.256` · MUST · skill:spn-surface/design)
- **`TOPNAV` and `DOCK` take the width of the bar's items as `barWidth` in their config, and the theme holds none** (`RULE.SUPPORT.SURFACE.257` · MUST · skill:spn-surface/design)
- **The header stands before the content in every layout, and what it holds stands in the body's box, as the footer's does** (`RULE.SUPPORT.SURFACE.258` · MUST · skill:spn-surface/design)
- **A grid of features under a heading is `DSFeatureGridSectionContainer`, and it takes `section`, and can take a `heading` and a `grid`** (`RULE.SUPPORT.SURFACE.259` · MUST · skill:spn-surface/design)
- **The columns of a grid are one shape, `IDSGridColumns`, and a page sets them per screen class** (`RULE.SUPPORT.SURFACE.260` · MUST · skill:spn-surface/design)
- **The paint of every frame is an `IDSBoxLook` that went through `prepareFrameSurface`** (`RULE.SUPPORT.SURFACE.261` · MUST · skill:spn-surface/design)
- **Only `DSPanelContainer` takes its `lookParts` from the theme** (`RULE.SUPPORT.SURFACE.262` · MUST · skill:spn-surface/design)
- **A card and a panel are told apart by level and purpose, and no unit merges them** (`RULE.SUPPORT.SURFACE.263` · MUST · skill:spn-surface/design)
- **The theme groups its choices by layer, each under the layer that reads it** (`RULE.SUPPORT.SURFACE.264` · MUST · skill:spn-surface/design)
- **The parts of any box are `SPSurfaceBoxPartType`** (`RULE.SUPPORT.SURFACE.266` · MUST · skill:spn-surface/design)
- **The word before `Container` names the box a unit draws, and the unit is written in place of that box** (`RULE.SUPPORT.SURFACE.267` · MUST · skill:spn-surface/design)
- **A `…PanelContainer` takes its box's props as `panel`, and a `…SectionContainer` as `section`** (`RULE.SUPPORT.SURFACE.268` · MUST · skill:spn-surface/design)
- **The items of a `GRID` and of `STATS` keep a width of at most one column width per column, and stand where `textAlign` puts them** (`RULE.SUPPORT.SURFACE.269` · MUST · skill:spn-surface/design)
- **`DSCard` takes no height of its own, and `fullHeight`, a yes-or-no prop that is no by default, fills a place with a set height** (`RULE.SUPPORT.SURFACE.270` · MUST · skill:spn-surface/design)
- **The columns follow the screen class, and never a measured width** (`RULE.SUPPORT.SURFACE.271` · MUST · skill:spn-surface/design)
- **The side of a sign is one box per level, whatever lines the feature has** (`RULE.SUPPORT.SURFACE.274` · MUST · skill:spn-surface/design)
- **A framed feature takes each key of its `look` left out from `FEATURE_SURFACE_DEFAULT`, and the theme holds no feature look and never reaches a feature** (`RULE.SUPPORT.SURFACE.277` · MUST · skill:spn-surface/design)
- **A unit's look stands in the theme only where the unit frames by default and repeats across an app** (`RULE.SUPPORT.SURFACE.279` · MUST · skill:spn-surface/design)
- **The toolbar picks a package, Base │ Data · Analytics · Content · Artifacts, and the sidebar shows that package alone. Base's sidebar opens on one page, Home, then holds six sections in this order: Core, App, Layout, Container, Widget and Components.** (`RULE.SUPPORT.SURFACE.280` · MUST · skill:spn-surface/design)
- **`XWIDE` stands at most 1400 px, the widest step that still leaves a margin on a 1440 laptop** (`RULE.SUPPORT.SURFACE.281` · MUST · skill:spn-surface/design)
- **A reveal plays once, in the order words, media, items, and leaves the words shown without a script** (`RULE.SUPPORT.SURFACE.282` · MUST · skill:spn-surface/design)
- **`DSList` can take a `title`, and it starts where the words of the rows start** (`RULE.SUPPORT.SURFACE.283` · MUST · skill:spn-surface/design)
- **An arrow moves only while its door or its button is hovered or pressed** (`RULE.SUPPORT.SURFACE.287` · MUST · skill:spn-surface/design)
- **The eyebrow of a feature stands out over a display title** (`RULE.SUPPORT.SURFACE.290` · MUST · skill:spn-surface/design)
- **The items of a `LIST` take the width of the text part, at most the measure of the description, `62ch`** (`RULE.SUPPORT.SURFACE.291` · MUST · skill:spn-surface/design)
- **A vocabulary whose every value names one set of tokens is a mode, and the page level is one: the collection Level, whose modes are the six values of `SPSurfacePageLevelType`** (`RULE.SUPPORT.SURFACE.296` · MUST · skill:spn-surface/design)
- **A token has one name, the book's, written in small letters with dashes** (`RULE.SUPPORT.SURFACE.298` · MUST · skill:spn-surface/design)
- **A control's value is the type of the attribute it edits** (`RULE.SUPPORT.SURFACE.299` · MUST · skill:spn-surface/design)
- **A step of the open entry stands the same contrast off its bar's fill in dark as in light** (`RULE.SUPPORT.SURFACE.301` · MUST · skill:spn-surface/design)
- **The showcase's toolbar opens on a way back to its site, under the site's name** (`RULE.SUPPORT.SURFACE.302` · MUST · skill:spn-surface/design)
- **An icon takes `tone` as a text does, and `tone` wins over `color`** (`RULE.SUPPORT.SURFACE.303` · MUST · skill:spn-surface/design)
- **A bare icon of an item line that the page gives no `color` and no `tone` draws in the title's colour over or under the words, and in the muted tone beside them** (`RULE.SUPPORT.SURFACE.304` · MUST · skill:spn-surface/design)
- **A bare icon beside the words stands in the box a mark takes there, and over or under them at its own size** (`RULE.SUPPORT.SURFACE.310` · MUST · skill:spn-surface/design)
- **`DSCarousel` marks every slide that is not in view `inert` and `aria-hidden`** (`RULE.SUPPORT.SURFACE.311` · MUST · skill:spn-surface/design)
- **The page level of a stepper decides its size, as the tabs' does, and its words follow that size** (`RULE.SUPPORT.SURFACE.314` · MUST · skill:spn-surface/design)
- **The `size` of the tabs picks the step, and the level says how far from it the tabs are drawn, one step for each level** (`RULE.SUPPORT.SURFACE.315` · MUST · skill:spn-surface/design)
- **A new unit names each shared axis of the surface it takes, and gives a reason for each it leaves out, and its preview shows that table before the unit is approved** (`RULE.SUPPORT.SURFACE.316` · MUST · skill:spn-surface/design)
- **An app names the person it is for before any page kind is chosen** (`RULE.SUPPORT.SURFACE.330` · MUST · skill:spn-surface/design)
- **The persons are one closed set: Team, Individual, Visitor, Learner and Seeker, each with its answers beside it** (`RULE.SUPPORT.SURFACE.331` · MUST · skill:spn-surface/design)
- **Every pattern names the persons it serves, and one line says how it runs differently for one** (`RULE.SUPPORT.SURFACE.332` · MUST · skill:spn-surface/design)
- **A page that another person reaches takes that person** (`RULE.SUPPORT.SURFACE.333` · MUST · skill:spn-surface/design)
- **A person changes only what an app already sets, such as its density, and the lines its page kinds carry** (`RULE.SUPPORT.SURFACE.334` · MUST · skill:spn-surface/design)
- **A section's kind and its look follow from what the section holds, and not from where it stands on the page** (`RULE.SUPPORT.SURFACE.343` · MUST · skill:spn-surface/design)
- **A menu's tile panel stands three across at most** (`RULE.SUPPORT.SURFACE.347` · MUST · skill:spn-surface/design)
- **A flow ends where the person can carry on, for the site they came from** (`RULE.SUPPORT.SURFACE.361` · MUST · skill:spn-surface/design)
- **A step that holds a proof from the server is the page's state, kept in its tab across a reload and cleared when a new trip starts** (`RULE.SUPPORT.SURFACE.362` · MUST · skill:spn-surface/design)
- **An entry in a dialog or a sheet is an address, although it opens in place** (`RULE.SUPPORT.SURFACE.366` · MUST · skill:spn-surface/design)
- **A part of a panel can take the prop `flush`, and the footer can also take `isSticky`. A part never takes any other prop** (`RULE.SUPPORT.SURFACE.367` · MUST · skill:spn-surface/design)
- **A unit with a closed prop has a choice table in this chapter or in the widgets chapter, beside the unit's rules, and the table gives every value the code accepts for each of its closed props its cases** (`RULE.SUPPORT.SURFACE.375` · MUST · skill:spn-surface/design)
- **A button with no `variant` draws `OUTLINE` outside a header or a footer** (`RULE.SUPPORT.SURFACE.376` · MUST · skill:spn-surface/design)
- **One claim picks a provider: the stack claim of the repository the code stands in, `stack` in its `spn.devex.repo.json`** (`RULE.SUPPORT.SURFACE.383` · MUST · skill:spn-surface/design)
- **A mark is no link, and no level rings a mark** (`RULE.SUPPORT.SURFACE.389` · MUST · skill:spn-surface/design)
- **A unit or a prop goes construct, then stack, then showcase, and its work starts from the domain and the user's goals** (`RULE.SUPPORT.SURFACE.397` · MUST · skill:spn-surface/design)
- **A rule about how a page uses a prop of a unit is written as guidance with its cases: it names no `never` value, it says no `MUST`, and no check refuses it** (`RULE.SUPPORT.SURFACE.398` · MUST · skill:spn-surface/design)
- **After a change to the design system, the showcase is restarted with its cache cleared, and the served bundle is proved newer than the change before any page is shown** (`RULE.SUPPORT.SURFACE.399` · MUST · skill:spn-surface/design)
- **The agent never hands the developer a Figma step to draw, rebind, delete or tick** (`RULE.SUPPORT.SURFACE.400` · MUST · skill:spn-surface/design)
- **The main page stands first among a unit's pages in the sidebar, and every new unit joins the `storySort` order** (`RULE.SUPPORT.SURFACE.402` · MUST · skill:spn-surface/design)
- **A Figma task starts at the design skill's own walk, its shipped scripts and the cached surface status, and never at the connector's generic discovery calls or a script made during the run** (`RULE.SUPPORT.SURFACE.403` · MUST · skill:spn-surface/design)
- **A form shows each default as its real value, marked Default, and never as a faded placeholder** (`RULE.SUPPORT.SURFACE.405` · MUST · skill:spn-surface/design)
- **A Figma file is named `DS <n>-<Name>`, with a hyphen and no middle dot, and its theme collections are named the same way** (`RULE.SUPPORT.SURFACE.407` · MUST · skill:spn-surface/design)
- **Every new prop of the design system ships with a showcase case that shows it** (`RULE.SUPPORT.SURFACE.408` · MUST · skill:spn-surface/design)
- **The notice stands before the header, and it is the layout's one pinned place** (`RULE.SUPPORT.SURFACE.410` · MUST · skill:spn-surface/design)
- **A unit's look is read from the running showcase into records, which name the cells to draw and are what a drawn cell is checked against** (`RULE.SUPPORT.SURFACE.411` · MUST · skill:spn-surface/design)
- **Each case a unit's column names can be opened in the unit's Playground by its prop values in the address, in light and in dark, so the library's reader can open it** (`RULE.SUPPORT.SURFACE.412` · MUST · skill:spn-surface/design)
- **Surface and Strength take their variables from [the modes of the collections](../../../02-architecture/01-core/01-common/01-tokens.md#collection-modes), as Treatment and Color do: a cell of a surface table sets both modes. `PRIMARY`'s `SOLID` fill holds the result of the brand formula at the default seed. The four theme collections of the panel look hold the default theme's mode first, and a designer sets another on a frame** (`RULE.SUPPORT.SURFACE.413` · MUST · skill:spn-surface/design)
- **A site's page is a sequence of sections, and each owns its room and its fill.** (`RULE.SUPPORT.SURFACE.414` · MUST · skill:spn-surface/design)
- **A section's fill may be a gradient of its own colour.** (`RULE.SUPPORT.SURFACE.415` · MUST · skill:spn-surface/design)
- **Sections are told apart by a change of fill, never by a line.** (`RULE.SUPPORT.SURFACE.416` · MUST · skill:spn-surface/design)
- **The header and the footer each take one shape, `{ node, isSticky? }`.** (`RULE.SUPPORT.SURFACE.417` · MUST · skill:spn-surface/design)
- **A top bar and a dock stand one size step above the app's size where the config gives none.** (`RULE.SUPPORT.SURFACE.418` · MUST · skill:spn-surface/design)
- **The notice stands flush in its place.** (`RULE.SUPPORT.SURFACE.419` · MUST · skill:spn-surface/design)
- **A case prop whose look an instance cannot reach, a layout change such as an alignment, a placement of parts or a column count, is a look drawn once: one version for each value other than the default, on the default version only, crossed with nothing, named `prop=value`, and the case is an instance of that version** (`RULE.SUPPORT.SURFACE.421` · MUST · skill:spn-surface/design)
- **The library's text styles bind to the theme's typefaces and never name a stand-in font** (`RULE.SUPPORT.SURFACE.423` · MUST · skill:spn-surface/design)
- **A page's title is one step larger only on the page that leads.** (`RULE.SUPPORT.SURFACE.424` · MUST · skill:spn-surface/design)
- **Art, a picture or the product running, keeps the level's gap in every form** (`RULE.SUPPORT.SURFACE.434` · MUST · skill:spn-surface/design)
- **The states a pointer makes, hover, pressed and the Open group, which no page of the showcase holds, are driven on the case rest of the unit, and every other state is read from the page that holds it** (`RULE.SUPPORT.SURFACE.445` · MUST · skill:spn-surface/design)
- **A cell that the library plans for a unit and the unit's Main page does not draw is a gap of the showcase, and it is fixed on the unit's page before its library page is read** (`RULE.SUPPORT.SURFACE.446` · MUST · skill:spn-surface/design)
- **A part of a unit that is another unit is an instance of that unit's set** (`RULE.SUPPORT.SURFACE.447` · MUST · skill:spn-surface/design)
- **Every page of a file is read into records at once, and a unit is drawn only after every unit it is built from that the same file holds** (`RULE.SUPPORT.SURFACE.448` · MUST · skill:spn-surface/design)
- **The showcase hands its units to the reader** (`RULE.SUPPORT.SURFACE.449` · MUST · skill:spn-surface/design)
- **Whatever stands boxed in a grid stands as tall as the tallest of its row, and a grid's cell hands its height to what it holds** (`RULE.SUPPORT.SURFACE.530` · MUST · skill:spn-surface/design)
- **A feature takes no height of its own, and in a grid it carries its row's height down to its frame** (`RULE.SUPPORT.SURFACE.531` · MUST · skill:spn-surface/design)
- **A text is aligned by `textAlign`, and a page never writes a class for it** (`RULE.SUPPORT.SURFACE.532` · MUST · skill:spn-surface/design)
- **A skeleton draws a form's fields and its heading line from the size's own tokens, and a page never sizes its bones one by one** (`RULE.SUPPORT.SURFACE.533` · MUST · skill:spn-surface/design)
- **The content of a dialog, a drawer and a sheet stacks its parts one under another, the size's gap apart, and a page passes it no flex or gap class** (`RULE.SUPPORT.SURFACE.534` · MUST · skill:spn-surface/design)
- **The media tokens are what any kind of picture needs, and a kind's own roles map onto them** (`RULE.SUPPORT.SURFACE.535` · MUST · skill:spn-surface/design)
- **Two or more features stacked in one section stand the section's stack apart, two thirds of its room on the 8 grid, and at `MD` the whole of it** (`RULE.SUPPORT.SURFACE.549` · MUST · skill:spn-surface/design)
- **`spnutils apps surface render` draws a tree in the theme it is given, and its modes and devices are always given** (`RULE.SUPPORT.SURFACE.579` · MUST · skill:spn-surface/design)
- **The theme comes from the call, and no field of the look is written in a tree file** (`RULE.SUPPORT.SURFACE.580` · MUST · skill:spn-surface/design)
- **A tree carries its surface category, and a tree with none is refused** (`RULE.SUPPORT.SURFACE.581` · MUST · skill:spn-surface/design)
- **A tree holds units, placements, slots and text, and no raw element** (`RULE.SUPPORT.SURFACE.582` · MUST · skill:spn-surface/design)
- **The render prints the HTML of the tree, keyed by mode and then by device, and no document around it** (`RULE.SUPPORT.SURFACE.583` · MUST · skill:spn-surface/design)
- **The render is stateless: it writes no file, keeps no cache of a page and reads no state of an earlier run** (`RULE.SUPPORT.SURFACE.584` · MUST · skill:spn-surface/design)
- **The design system at the version the app pins is fetched once into the machine's store when no app has it installed** (`RULE.SUPPORT.SURFACE.585` · MUST · skill:spn-surface/design)
- **A second feature in a band stands at the level of the section's first** (`RULE.SUPPORT.SURFACE.587` · MUST · skill:spn-surface/design)
- **A site's bands follow the design system's three screen classes and no widths of their own** (`RULE.SUPPORT.SURFACE.588` · MUST · skill:spn-surface/design)
- **Features that each answer their own question stand in sections of their own; one section holds several features only when they answer one question** (`RULE.SUPPORT.SURFACE.593` · MUST · skill:spn-surface/design)
- **A page that shows a render links the design system's stylesheet, and the render carries the theme it was drawn in** (`RULE.SUPPORT.SURFACE.595` · MUST · skill:spn-surface/design)
- **A choice left out is refused, never defaulted** (`RULE.SUPPORT.SURFACE.596` · MUST · skill:spn-surface/design)
- **The render returns markup only, and a page that shows a copy builds the page around it** (`RULE.SUPPORT.SURFACE.597` · MUST · skill:spn-surface/design)
- **A help centre always draws `DSBreadcrumb` under the bar, one link for each level above the page and the page itself unlinked, and so does any site whose bar does not list its groups or that runs deeper than three levels** (`RULE.SUPPORT.SURFACE.598` · MUST · skill:spn-surface/design)
- **spn-surface carries the catalogue too, and the design skill reads it one slice at a time** (`RULE.SUPPORT.SURFACE.601` · MUST · skill:spn-surface/design)
- **`DSApp` takes the app's themes, `src/spn.surface.app.json`'s `themes`, as `dsContext.themes`, applies the main category's theme at the root, and holds the setting for the pages below** (`RULE.SUPPORT.SURFACE.602` · MUST · skill:spn-surface/design)
- **`DSPageCategory` gives a surface category to what it holds, and renders nothing** (`RULE.SUPPORT.SURFACE.603` · MUST · skill:spn-surface/design)
- **`DSSitePage` and `DSLayout` apply the category on the root they already render** (`RULE.SUPPORT.SURFACE.604` · MUST · skill:spn-surface/design)
- **A media field is named by its role, and a page fills a slot by that role** (`RULE.SUPPORT.SURFACE.616` · MUST · skill:spn-surface/design)
- **Unread and the accent edge are marks of the record's box, and the item line inside reads the unread mark from it** (`RULE.SUPPORT.SURFACE.620` · MUST · skill:spn-surface/design)
- **A page whose head stands in no box opens with `DSPageHead`, and every way back is one row above the title line** (`RULE.SUPPORT.SURFACE.622` · MUST · skill:spn-surface/design)
- **A page frame places its parts and gives them nothing else** (`RULE.SUPPORT.SURFACE.623` · MUST · skill:spn-surface/design)
- **`DSItem` is an item line and knows nothing of navigation** (`RULE.SUPPORT.SURFACE.624` · MUST · skill:spn-surface/design)
- **A page sets at most two containers side by side, one taking the larger share** (`RULE.SUPPORT.SURFACE.625` · MUST · skill:spn-surface/design)
- **`DSPageLevel` gives a level, a part and `flush` to what it holds, and lays out nothing** (`RULE.SUPPORT.SURFACE.626` · MUST · skill:spn-surface/design)
- **A new unit's props start from its nearest units' props: a field a neighbour already has is reused whole, with its name, its type and its meaning, and a proposal lists the neighbours it read and names each new field it could not reuse** (`RULE.SUPPORT.SURFACE.627` · MUST · skill:spn-surface/design)
- **A slot names its picture by the language and the path in that language's `assets/`, and the render writes it unchanged** (`RULE.SUPPORT.SURFACE.644` · MUST · skill:spn-surface/design)
- **Every closed list a Surface chapter names is the contract's, placed by the rule of the states folder, and each stack uses it by that name** (`RULE.SUPPORT.SURFACE.650` · MUST · skill:spn-surface/design)
- **Data carries what a record means and how its owner chose to show it, each choice typed by a Surface list, and the place decides the rest** (`RULE.SUPPORT.SURFACE.651` · MUST · skill:spn-surface/design)
- **Data first: a field says what a value is, and a view says how it is drawn** (`RULE.SUPPORT.SURFACE.653` · MUST · skill:spn-surface/design)
- **An option carries `data`, its owner's Meta, filled from the owner's own state when it is read, and never stored** (`RULE.SUPPORT.SURFACE.654` · MUST · skill:spn-surface/design)
- **`DSDataFilters` is the one unit that draws filters** (`RULE.SUPPORT.SURFACE.655` · MUST · skill:spn-surface/design)
- **A widget runs alone or in a page of blocks, and it is the same widget in both** (`RULE.SUPPORT.SURFACE.656` · MUST · skill:spn-surface/design)
- **The book holds one file that lists every token, `docs/specs/surface/tokens/sptokens.json`, beside the catalogue and the design languages** (`RULE.SUPPORT.SURFACE.658` · MUST · skill:spn-surface/design)
- **A token has one name, with no prefix, and each stack spells it by one rule of its own language** (`RULE.SUPPORT.SURFACE.659` · MUST · skill:spn-surface/design)
- **Each stack's check refuses a name the spec does not hold, and reports a name the spec holds that the stack lacks** (`RULE.SUPPORT.SURFACE.660` · MUST · skill:spn-surface/design)
- **The `ALIAS` tier is web only, and a block of the design system never reads a name of it** (`RULE.SUPPORT.SURFACE.661` · MUST · skill:spn-surface/design)
- **The surface-colour roles above are the values the re-pointing gives, and a block reads the generic tokens** (`RULE.SUPPORT.SURFACE.663` · MUST · skill:spn-surface/design)
- **each field holds one shape** (`RULE.SUPPORT.SURFACE.666` · MUST · skill:spn-surface/design)
- **Every set names its pages from the widest to the narrowest: `{SET}_HOME`, `{SET}_CATEGORY_INDEX`, `{SET}_CATEGORY`, `{SET}_AUTHOR_INDEX`, `{SET}_AUTHOR`, `{SET}_SEARCH`, then `{SET}_TOPIC`, each where the set holds it** (`RULE.SUPPORT.SURFACE.667` · MUST · skill:spn-surface/design)
- **These families are named once here, and a unit of a family takes the family's first word** (`RULE.SUPPORT.SURFACE.668` · MUST · skill:spn-surface/design)
- **A feature's title line takes facts of its own, `titleFacts`** (`RULE.SUPPORT.SURFACE.687` · MUST · skill:spn-surface/design)
- **The row draws Clear only where it saves work: two filters or more, and one of them off its default** (`RULE.SUPPORT.SURFACE.688` · MUST · skill:spn-surface/design)
- **A section of figures runs alone or in a page of blocks too, and it is the same section in both** (`RULE.SUPPORT.SURFACE.689` · MUST · skill:spn-surface/design)
- **A card holds tabs on one line with its filters** (`RULE.SUPPORT.SURFACE.690` · MUST · skill:spn-surface/design)
- **A name from code in a fact is a `CODE` fact, set in the code face, as a `CODE` text part is in running words** (`RULE.SUPPORT.SURFACE.692` · MUST · skill:spn-surface/design)
- **An `OVERLAY` stands each cell over its first child, which is the base and sets the size** (`RULE.SUPPORT.SURFACE.693` · MUST · skill:spn-surface/design)
- **The theme holds no feature look, and its card look reaches records at `WIDGET`** (`RULE.SUPPORT.SURFACE.695` · MUST · skill:spn-surface/design)
- **One size sets the density of every content block, and each block stands a fixed number of steps from it by its role** (`RULE.SUPPORT.SURFACE.697` · MUST · skill:spn-surface/design)
- **The families keep their jobs apart.** (`RULE.SUPPORT.SURFACE.698` · MUST · skill:spn-surface/design)
- **A hue role holds a contrast, and a block never mixes its own.** (`RULE.SUPPORT.SURFACE.699` · MUST · skill:spn-surface/design)
- **An app may retune the seed of a hue by overriding its token in its own stylesheet, and never sets a role; the theme carries no hue.** (`RULE.SUPPORT.SURFACE.700` · MUST · skill:spn-surface/design)
- **The edge of a box is neutral unless it is told otherwise.** (`RULE.SUPPORT.SURFACE.701` · MUST · skill:spn-surface/design)
- **A colour is picked by what it means, and the meaning is fixed in the unit.** (`RULE.SUPPORT.SURFACE.702` · MUST · skill:spn-surface/design)
- **Launching a product's website is a flow of its own** (`RULE.SUPPORT.SURFACE.703` · MUST · skill:spn-surface/design)
- **A record's tick box and menu stand once on each form of its unit** (`RULE.SUPPORT.SURFACE.704` · MUST · skill:spn-surface/design)
- **A record's units are one `<State>Item` and one `<State>Feature` for each state, with variants named `<JOB>_<FORM>` for where they stand, and no `<State>Widget`** (`RULE.SUPPORT.SURFACE.705` · MUST · skill:spn-surface/design)
- **A chart's look belongs to the theme, and a chart states only what it changes** (`RULE.SUPPORT.SURFACE.706` · MUST · skill:spn-surface/design)
- **The code of a page kind is the site type, an underscore and the page type, generated and never typed.** (`RULE.SUPPORT.SURFACE.712` · MUST · skill:spn-surface/design)
- **A row pads by its own size and room, and its floor is its own.** (`RULE.SUPPORT.SURFACE.713` · MUST · skill:spn-surface/design)
- **A feature's items stand by whether they open something** (`RULE.SUPPORT.SURFACE.716` · MUST · skill:spn-surface/design)
- **The head of a group, in a form, a card, a popover or a builder, is a `DSItem` at `GROUP`, its title and the line on what the group holds as its description** (`RULE.SUPPORT.SURFACE.717` · MUST · skill:spn-surface/design)
- **A page plan is read against its page kind's template before any code is written** (`RULE.SUPPORT.SURFACE.721` · MUST · skill:spn-surface/design)
- **An example names sample records by id** (`RULE.SUPPORT.SURFACE.722` · MUST · skill:spn-surface/design)
- **A case's name is two or three words** (`RULE.SUPPORT.SURFACE.741` · MUST · skill:spn-surface/design)
- **A module page that several apps show is written so its words suit every one of them, and an app that needs other words gives its own** (`RULE.SUPPORT.SURFACE.742` · MUST · skill:spn-surface/design)
- **A change to the design system, a unit, a token or a design language opens with a plan that names every reader of it** (`RULE.SUPPORT.SURFACE.744` · MUST · skill:spn-surface/design)
- **Where a section's picture is its bottom, `mediaPlacement` `BOTTOM`, the section's items stand in a grid and never in a list** (`RULE.SUPPORT.SURFACE.746` · MUST · skill:spn-surface/design)
- **Layout type is the app's layout setting and never a theme value, whether the value is a brand or a look** (`RULE.SUPPORT.SURFACE.747` · MUST · skill:spn-surface/design)
- **The level sizes a sign, and the place sizes a picture** (`RULE.SUPPORT.SURFACE.748` · MUST · skill:spn-surface/design)
- **`lookParts` frames one part, and a frame round the whole feature is `DSFeatureCard`'s** (`RULE.SUPPORT.SURFACE.750` · MUST · skill:spn-surface/design)
- **A card pads nothing, and the unit it holds is the whole of it** (`RULE.SUPPORT.SURFACE.751` · MUST · skill:spn-surface/design)
- **A record's controls belong to the host that holds it** (`RULE.SUPPORT.SURFACE.752` · MUST · skill:spn-surface/design)
