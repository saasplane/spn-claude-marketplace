<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/README.md",
        "seen": "5cb191dc"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md",
        "seen": "4f93069d"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md",
        "section": "Masthead and opening",
        "seen": "7e989125"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/08-stylesheet.md",
        "section": "Argument and explanation outlines",
        "seen": "2c6b68b6"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/03-tree.md",
        "seen": "e1026cdb"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/02-document.md",
        "seen": "434635f9"
      },
      {
        "path": "spn-foundation/docs/02-constructs/01-devex/05-workspace/04-docs.md",
        "seen": "99898183"
      },
      {
        "path": "spn-foundation/CONCEPT.md",
        "seen": "14fc6cfd"
      }
    ],
    "decisions": [
      {
        "repo": "spn-foundation",
        "row": "DEC.DEVEX.WORKSPACE.143",
        "seen": "93b88949"
      }
    ]
  }
}
-->

# Doc sets — the shape a repository carries

**Source of truth:** the corpus standard (`04-capabilities/01-devex/05-workspace/04-docs/`), with The Docs Tree construct (`02-constructs/01-devex/05-workspace/04-docs.md`) as the standing one-page view. The repository's `CONCEPT.md` sits above both as an outline: it names the domains and subdomains a tree divides by, and states no rule of its own. Read this file as a restatement of those chapters, adding none of its own. **The book governs**, so where the three disagree the standard wins and this file is regenerated.

**A repository has ONE docs tree, and it sits at the repository root.** Its seats divide by the
domains the repository's own concept names, never by the packages it ships (decision DEC.DEVEX.WORKSPACE.070). A
node — an app, a package, a module — carries a `README.md` saying what it is and linking into the
seats it realizes, and carries no seats of its own.

The reason is the question each seat asks. *What can a person do* is answered by the platform rather
than by one of its packages: somebody signing in meets a server module, a web module and the
application hosting all three, and no package owns that sentence. A package is how delivery is
divided, which is a different question from how understanding is divided.

Three things follow, and you meet each of them in the first week: one place to look, found by domain
rather than by package name; renaming, splitting or absorbing a package moves **no argument**,
because its chapters are named for the constructs it realizes, so what moves is a folder name rather
than a page's subject; and a behaviour that crosses packages finally has a home — the domain that
would have to change if the behaviour changed. The cost is honest and small: a package extracted
into another repository takes its chapters with it as a move, and the domain list has to follow the
concept, which invariant 1 checks, reading a domain as named when the concept's `Domains` section holds a
`cards` line, a `###` heading or a link to its `README.md`.

> [!IMPORTANT]
> **A node you open carries `README.md` and no docs tree.** That README is the index: about
> twenty-five lines saying what the node is, and links into the seats it realizes. It is the only
> thing that knows where the node documents itself, because a path cannot say it —
> `packages/module-server-iam-ts` documents itself at
> `docs/04-capabilities/01-iam/module-server-iam-ts/`. It also carries a **generated index of its
> own source folders**, one line each, naming the chapter that covers it, so standing in the package
> you can still see which of its folders nobody has written about. **Read it before looking for a
> chapter**, and write what you add into the repository's one tree rather than beside the code.

## Every surface, one map

Documentation is not one place. Resolve which surface a change belongs to **before writing a word** — the commonest documentation defect is correct content on the wrong surface, and editing cannot repair it.

| Surface | Sits at | Says | Written by | Moves when |
| --- | --- | --- | --- | --- |
| `CONCEPT.md` | **repository root**, beside `spn.devex.repo.json` | what the repo **is** — boundary, domains, surfaces, refusals | `ideate`, one agreed block at a time | the shape moves |
| `README.md` | repository root | how to get in — identity, children map, doc map | scaffold, then by hand | the children change |
| `README.md` | **node** root — package, app, module | this node in a paragraph, and links into the seats it realizes. About twenty-five lines, and **none of the house words** (`RULE.DEVEX.WORKSPACE.088` · GUIDE) (`RULE.DEVEX.WORKSPACE.125` · GUIDE) | scaffold, then by hand | the node's identity moves |
| `docs/README.md` | the repository's one docs tree | the tree's face — the seats, and the map | generated map, hand-written identity | the file set changes |
| seat face | `01-purpose` · `02-constructs` · `03-behaviors` · `04-capabilities` | the fixed answer, distilled, plus the map below it | `FRAME`, then `BUILD` | the answer moves |
| domain folder | beneath a seat, named for a domain the **concept** names | that domain's share of the seat's answer | `DESIGN` lands rows, `BUILD` and `PROVE` realize them | rows land or change |
| capability chapter | `04-capabilities/<domain>/<package>/`, carrying the number of the **construct** it realizes | what this package does that the pattern does not | `BUILD` | the construct or the package moves |
| `registers/` | pocket, **governing nodes only** | the node's own rules and decision log | on a decision | a rule is decided |
| **intent comment** | every contract method and exported component | why this exists, in one line, harvested into the symbol index | `BUILD` (`RULE.SUPPORT.APPS.006` · MUST · skill:spn-apps/implement) | the symbol's intent moves |

**Three rules resolve almost every case.**

- **Altitude decides, not topic.** The same subject is legitimately stated at several altitudes — a concept states the module's boundary, a seat face states what it does, an area file states how. Repeating one altitude at another is the defect; carrying a subject up and down the altitudes is the design.
- **A repo has one concept; a node has none.** However many packages a repo grows, ideating one of them lands as sections of the repo's concept. A `CONCEPT.md` beside a package manifest is always wrong.
- **Structure is fixed, depth is earned.** Seats exist from day one and a seat holding only its face is the compact state. Everything below a seat — a second file, a folder, a child node — exists only when there is content a reader would otherwise wade past.

## One reader

**Every page has one reader: a builder of any lens.** A repository's `docs/`, its docs site and a workstream's pages are read by the same person: an engineer, a product manager, a designer, someone in operations or in security, on SaaS Plane's own team or on a partner's. The person shaping SaaS Plane is a builder like any partner. So the same words hold everywhere: you, plain terms, a house word explained where it first appears, and none of the agent's working in running text. Only the records under `.spndevex/` are written for the agent, and a reader never sees them as they are. Every page names its reader in its `For:` chip, and when a page serves no lens in particular, the reader is a partner.

- **A page speaks to you, never about "the developer".** Say *you*, *your team* or *SaaS Plane's team*. Name the role that acts when a role matters (*the architect signs off*), and say *you* when the actor is the reader.
- **A reader never meets a rule id in running text.** A rule's tag belongs to the source: it is how a check, a test and a restatement find the rule. A sentence a person reads says the rule in words and leaves the id out. The source keeps its tag, and the build that draws a page strips it, so a drawn page holds no rule id at all.
- **A house word is explained where a page first uses it, and the list of house words is data.** A house word is one this book gives its own meaning, such as seam, port, estate, lens, construct, register, enablement, seat, arc, tier, node and kind. Each page explains one in a clause the first time it appears, and then uses it. A new house word enters the list in the same change that first uses it.

## A docs page's head and its facts grid

**A page runs top to bottom in one order: the head, an optional summary, the facts grid, then the sections, and the first section is `## Overview`.** The head is the eyebrow, the title, the description and the head facts. The eyebrow is the page type's word, or, for a category, its depth: Section, Area, Domain or Subdomain. The head facts are the short ones, `Status` and `Updated`, and they are never a list. The facts grid holds `For` and the longer facts the page type carries. `For` is always in the grid, drawn from the `personaIds` records, and there is no "Who it's for" widget. Each part is read from the page's head block and never from the body.

| Page type | Head facts | Facts grid |
| --- | --- | --- |
| CONCEPT | none | `For` |
| CATEGORY | `Status` · `Updated` | `For` |
| SEAT › PURPOSE | `Status` · `Updated` | `For` |
| SEAT › CONSTRUCT | `Status` (none in a foundation repository) · `Updated` | `For` |
| SEAT › BEHAVIORS | `Status` (rolled up) · `Updated` | `For` · the domain |
| SEAT › COMPASS | `Updated` | the organization or the product · its environments |
| SEAT › GLOSSARY, RULES, DECISIONS | `Updated` | nothing |

The templates in `templates/docs/` carry the same head, so a page copied from one starts in this shape.

## Seats by repository kind

**The seats are the same in every repository, and what a kind of repository puts in them differs.** The numbers, the names and the order never change. Behaviours divide by domain and subdomain exactly as constructs do, with the same numbers.

| Repository | `01-purpose/` | `personas.md` | Its docs site |
| --- | --- | --- | --- |
| WORKSPACE, an organization's | the organization: why it exists, where it is going, who it serves, what it builds and how it works; one Products domain in `02-constructs/`, with a construct page for each product | the organization's people: the one list for the organization | the organization's site |
| FOUNDATION, the book | the Foundation product's purpose in six pages, which tell SaaS Plane's whole argument | the people the book serves | the Purpose group and the domains |
| APPS: platform, launchpad, support | the product's purpose in six pages, in its lead repository; a repository that realizes only part of a product holds one This repository page instead | names only people from the workspace's list | Home opens with that account and links to the product's page in the workspace |
| INFRA | the same | the same | the same |

A Who cell is always a person. A built repository's behaviour row names the promise it delivers in its `Realizes` cell, where the table has one, in its own `03-behaviors/` or in the book.

### Products as constructs

**An organization keeps one workspace repository, and each of its products is a construct in the workspace's one Products domain, never a domain and never a subdomain.** The workspace holds the organization and the map of its products. A product's own purpose, goals, measures, domains and promises live in the product's lead repository, the repository that realizes most of it. A product is never a domain: a domain is a part of one product, such as Orders, and a product has several. So the workspace has one domain, Products, and a page for each product in it, as the book has one page for each construct in a domain.

```text
docs/01-purpose/README.md · 01-why.md … 06-goals.md        the organization, in six pages
docs/01-purpose/07-<product>/                              a product with no repository of its own yet keeps its six pages here
docs/02-constructs/01-products/README.md                   the Products overview: the line, and every repository with its product
docs/02-constructs/01-products/01-<product>.md · 02-…      one page for each product
docs/03-behaviors/README.md · docs/04-capabilities/README.md   one paragraph each, linking the repositories that hold them
```

A product page has six sections: Overview, Realized by, Domains, Sites, Boundary and Binds. Its Overview links the product's purpose in the lead repository. Its **Realized by** table has one row for each repository that realizes the product, and each row names where the thing lives, never its detail. A repository that realizes part of a product, such as an infrastructure repository, carries one `01-purpose/README.md` page named *This repository* (Scope, Holds, Refuses, Built, Proved, Product), and its Product section links the lead repository.

The workspace repository's artifacts sit at its root, in `artifacts/`, as in every repository. It has one docs site: Products › product page. The product's own domains are read from the lead repository, and two products that share a platform each say so (`repos.md` holds the table).

**One fact has one home, and nothing is written twice by hand.** The workspace holds the organization and the map. A code repository holds its product's purpose, what it builds and what is proved.

| Fact | Its one home | Written when | The other side |
| --- | --- | --- | --- |
| the organization's purpose and goals | the workspace's `01-purpose/` | the organization changes | a code repository's Home links to the product page |
| a product's purpose, goals, measures | the product's lead repository, `01-purpose/` | the product changes | the workspace's product page links to it and never copies it |
| the map of products: the line, the repositories, what binds them | the workspace's `02-constructs/01-products/` | a product or repository arrives, or a binding moves | each lead repository's README links its product page, under "Product map" |
| people | the workspace's `personas.md` | a new audience arrives | a code repository's `personas.md` names them only, and the check refuses a name not in the workspace list |
| domains: what each owns, refuses and opens to others | the product's lead repository, `02-constructs/<domain>/README.md` | a boundary moves | the workspace's product page lists each domain with its repository, one line each |
| things and their fields | the code repository's `02-constructs/` | the contract changes | never in the workspace |
| promises: Who · Does · Sees, the asker's words, acceptance | the product's lead repository, `03-behaviors/<domain>/` | a requirement is decided, before the build | the code repository's row names it |
| where built, tier, status, updated at | the code repository's `03-behaviors/` rows | a run proves it | the workspace stores no status |
| journeys | the product's lead repository, `03-behaviors/` face | a journey changes | each step links a promise |
| how packages build it, and guides | the code repository's `04-capabilities/` and its guide site, `data/sites/guides/` over its guides items dataset | the code changes | never in the workspace |
| releases | the code repository that releases, as `CHANGELOG_RELEASE` records of its changelog items dataset | each release | the product site can list them all |
| decisions | a product's: its lead repository's `registers/`; the organization's: the workspace's `registers/`; engineering's: the code repository's `registers/` | a decision is made | linked, never copied |

**A Goals page is written for its north star and drawn for its goals.** It closes on one north star, the product's goals and the KPIs that judge them. The docs build writes one generated part, "Goals", after the north star, from the workspace's goal records: for each goal of the repository's product, matched through the workspace's product records, its code and title, its KPIs with direction and target, its period and its wrong-if. The part stands between `<!-- spn:generated goals … -->` and `<!-- /spn:generated -->` and nobody edits inside the markers. The page's Markdown holds only the north star sentence, What we refuse and Where it reads, and the organization's Goals page keeps listing its products and holds no goal of its own.

**A persona is a record, and the People table is drawn from the records.** `ORGANIZATION_PERSONA` and `ORGANIZATION_PRODUCT_PERSONA` live in the organization's public dataset, and the organization's real people stay private in the workspace dataset. A People table is a `::dataset` block filtered to the repository's own personas, a page's `For` fact names the personas of its own level after its description in the facts grid, and a lens is a review viewpoint and never a persona.

**A drift is a finding, and the check refuses it.** A row whose `Realizes` link reaches no promise, and a persona missing from the workspace list, are both refused.

### The pockets

A docs tree has one pocket, `registers/`, and no artifacts seat. **A release is a record, never a docs folder** (`RULE.DEVEX.WORKSPACE.606` · MUST · skill:spn-devex/build). The repository that releases writes a `CHANGELOG_RELEASE` record for the version in its changelog items dataset at every release, whether or not a changelog site is on. The record states the version, the date, the parts it touched, and what was Added, Changed, Fixed and Removed, in words a reader of the product uses. A breaking release also ships a move guide, on the guide site in its Moves group.

## The docs site — drawn from the seats by one map

**A repository's docs site is drawn from its `docs/` by one map, and nobody writes it by hand.** Two repositories with the same seats get the same menu. The site is `data/sites/<code>/`, whose dataset holds its settings, its home's overrides and its figures and no pages written by hand: the pages come from `docs/`, and `data site refresh <code>` writes them, the site's parts and its figures as the site dataset's derived records.

| Source file | Site page | Menu |
| --- | --- | --- |
| `docs/README.md` | Home, with the journeys that cross domains | top |
| `01-purpose/*.md` | the Purpose pages (the book and a workspace repository only) | Purpose |
| `03-behaviors/personas.md` | *Who it's for*: each person is an item, and each person has a page listing every promise made to them, by domain | Purpose › Who it's for |
| `03-behaviors/README.md` | *Behaviors*: how a promise reads, the reader's parts only | Purpose |
| `02-constructs/<domain>/README.md` | the domain overview | Domain |
| `02-constructs/<domain>/<subdomain>/README.md` | the subdomain overview, with no counted line for the promises: the Behaviors entry in its menu carries the link | Domain › Subdomain |
| `02-constructs/…/NN-x.md` | the construct page, with no Behaviors section: the subdomain's Behaviors entry in the menu holds its promises | Domain › Subdomain › x |
| `03-behaviors/<domain>/<subdomain>/` | one *Behaviors* page for each subdomain, last in its menu: a section for each construct, and each promise drawn as an item | Domain › Subdomain |
| a `CHANGELOG_RELEASE` record | one changelog page, drawn from its record by the viewer | Changelog site |
| a move guide | on the guide site, in its Moves group | Guide site |
| `04-capabilities/`, `registers/` | capability pages are on no docs site, they are for building; the Rules and Decisions pages are drawn from them, under Reference, by `data site refresh`: the Rules page lists every rule id the book states with its weight and one line, grouped by domain and subdomain, and the Decisions page lists every resolved row of `registers/decisions.md` | Reference › Rules, Decisions |

**A promise is drawn as an item, and the item carries only what a reader needs.** The person is the item's eyebrow, the outcome is its title, and what the person sees is its description. A badge appears only when the promise is proved or refused. The promise's id is an anchor and never shows as text.

**The menu uses two names for what a reader asks.** *Who it's for* holds the people, and *Behaviors* holds the promises, one entry under each domain, last in it. An overview and a construct page repeat neither as a section, because the menu carries both links. A page named *Personas* or *What the Plane Promises* is not in the menu.

### The sites by kind

**Each repository kind builds the sites below and no others.** A site is its dataset in `data/sites/<site>/` and the datasets of the repository it names, and nothing is built. Each is a folder of `data/sites/` that holds a site's settings, and its estate row's `expose` places it in the level's pair under `public/` or `private/`. `data site add` refuses a site type the repository's kind does not take.

| Repository kind | Public sites | Private sites |
| --- | --- | --- |
| WORKSPACE, one for each organization | `docs/`: the organization's site, with a page for each product | `insights/`: every repository's reports and dashboards |
| FOUNDATION | `docs/`: the book · `changelog/`: the standard's changes | `guides/` |
| APPS, many | `guides/` · `changelog/`, and a platform's customer-facing `help/` and `blog/`, and a product's own sites, each under its own code | `docs/`, and a platform's `guides/` and `surface/` |
| INFRA, one for each organization | `changelog/` once it releases its estate packages · `guides/` once one is written | `docs/` |
| CLAUDE_MARKETPLACE | none | `docs/` · `guides/` |
| DEVEX, one for each organization | none | `workstreams/` |

A repository's reports are the workspace's Insights pages, so `reports` is no site of an APPS or an INFRA repository.

**Each site has one purpose, and the repository's kind decides what it covers** (`RULE.DEVEX.WORKSPACE.730` · MUST · skill:spn-devex/build). `docs` is the repository's book, drawn from its `docs/`; `guides` the tasks of working with it, and in the foundation the stack-agnostic tasks of working the SaaS Plane way; `changelog` what changed, and in the foundation the standard's changes (`RULE.DEVEX.WORKSPACE.731` · MUST · skill:spn-devex/deliver).

**A site is private when its words are for the team.** Support's docs and reports are private, and so are Platform's docs, guides and surface. The sites a customer or a visitor reads, a product's website, help, changelog and blog, are public and go live at beta, and a site that stays internal is private at every stage. **A site's estate row declares the exposure the site is meant to have, and nothing is reachable until the cloud apply pushes it** (`RULE.DEVEX.WORKSPACE.781` · MUST · skill:spn-devex/build): the row is written once with the value it keeps, never with a temporary private value for alpha, and the stage decides when the apply runs, never what the row reads. Beta runs in the production environment and is closed, with no public sign-up page unless the developer, or a partner for its product, decides to open one; the website offers *request access* in place of *sign up*, and people come in by invitation. SaaS Plane follows the same pattern: its website, its legal pages, the book's docs site and the standard's changelog are public, and the Foundation's guides site is private. Every repository that keeps a docs tree, other than the foundation and the workspace, builds a private DOCS site, and the workspace's docs site stays public, so the organization's page for each product is the only docs a visitor reads (`RULE.DEVEX.WORKSPACE.656` · MUST · skill:spn-devex/build).

**The base language's Surface site is Support's, and the foundation builds none** (`RULE.DEVEX.WORKSPACE.681` · MUST · skill:spn-devex/build). Support hosts the site that shows the foundation's `base` language and draws each of its page kinds from Support's showcase units on the Atelier dataset. Four repositories hold a Surface site, each at most one: Support, the platform, the hiring repository and Launchpad.

## The sources of a site — content, data and artifacts

**Sites are read from three folders.** `data/sites/<code>/` is one site, a dataset of the site contract, `data/datasets/<code>/` is every other dataset, which sites and languages read as records, and `docs/` is the book a DOCS site draws. `data site add <code> --type <type>` writes the site, `data site refresh <code>` writes a Docs or Surface site's derived records, and `data validate` reads what a site needs and refuses a derived site whose sources changed. Nothing is built: the viewer draws each site from these folders. `artifacts.md` holds the agent's runbook.

| Path | Holds | Read by |
| --- | --- | --- |
| `data/sites/<code>/` | a site, as a dataset of the site contract: `SITE_SETTINGS` (the site's type, its product, its slots, its look), `SITE_PAGE`, `SITE_MENU`, `SITE_PART` and, for Surface, `SITE_LOGIN`; no company, no address | the viewer, by the site's env line, and `data site refresh` for a derived site's records |
| `records/<record-type>/<id>/body.md` of a site or an items dataset | a page's or an item's text, Markdown with no head | the viewer, and `data site refresh` |
| `data/datasets/<code>/` | one dataset: `dataset.json`, `definitions.json`, `records/` with a layout for each record type and the texts its fields reference, `assets/` and `assets.json`; a site's items and a language's sample records are examples | a site that links it as `dataset:{code}/{record-type}/{id}`, the code leading with its level's codes |
| `docs/specs/surface/languages/<name>/spdl.json` | a design language, the spec alone | a Surface site that names it, the showcase |
| the workspace's `data/datasets/<org>-company/` and `data/datasets/<org>-org/` | the organization's records, the first public (the legal entity, the policies, the contact, the locale and each product's brand) and the second private (the organization model) | every site in every repository |

**A SURFACE site is an authored site naming one design language, and a Surface page is one of four kinds** (`RULE.DEVEX.WORKSPACE.652` · MUST · skill:spn-devex/build) and (`RULE.DEVEX.WORKSPACE.688` · MUST · skill:spn-surface/design). The agent writes and keeps its pages true and no generator builds them: HOME, LANGUAGE, TOPIC or CUSTOM. A LANGUAGE page draws a part, BRAND, DRAWING, MOTION or a CATEGORY, from the language file and is never typed. A TOPIC page holds words and Surface blocks, `::surface-unit` for a built unit, `::surface-screen` for a routed screen and `::surface-tree` for a design not built yet (`RULE.DEVEX.WORKSPACE.690` · MUST · skill:spn-surface/design), each taking its data only from the dataset (`RULE.DEVEX.WORKSPACE.692` · MUST · skill:spn-surface/design). Its sidebar is three captions, Design language, Modules and Apps, owner first, with an app's screens in its menu's order and an empty layer not listed (`RULE.DEVEX.WORKSPACE.653` · MUST · skill:spn-surface/design), and its source is the site `data/sites/surface/`, whose pages are `SITE_PAGE` records with a `body.md` each, a page's slug being its path (`home`, `language/…`, `modules/<code>/…`, `apps/<package>/…`), and whose assets sit in `assets/` (`RULE.DEVEX.WORKSPACE.687` · MUST · skill:spn-surface/design).

**A workspace's docs site holds a Compass, one for the organization and one under each product's page** (`RULE.DEVEX.WORKSPACE.683` · MUST · skill:spn-devex/build). It is a page of the kind `COMPASS` that holds only links, sample sign-ins and endpoints, in a fixed order of groups, with one tab for each environment the estate declares, named by setup and region and opening on its facts (`RULE.DEVEX.WORKSPACE.684` · MUST · skill:spn-devex/build). Its file carries its own Markdown, written from declarations and holding no secret value; the build reads nothing outside the repository but the organization's estate, which gives the environment tabs, their facts and the doors of its providers, so the file writes only the tools' doors (`RULE.DEVEX.WORKSPACE.685` · MUST · skill:spn-devex/build). The pages chapter's *The Compass* states it.

**A product is not a company.** A product says what a site speaks for; the company is one dataset of the workspace. **A built page carries no address**: the viewer builds the head from the address it is served at.

**A link to another bundle names no version and no host, and each target binds through an environment key** (`RULE.DEVEX.WORKSPACE.654` · MUST · skill:spn-devex/build). A site or dataset code is unique in the organization and leads with its level's codes, so a link names no repository: a page is linked by its address, `site:spn-foundation-docs/guide/intro`; a site's home is its root and is linked with the trailing slash, `site:spn-foundation-docs/`, because no site holds a page keyed `home`. The key is `{APP}_REMOTE_SITE_{CODE}_ENDPOINTS` for a `site:` target and `{APP}_REMOTE_DATASET_{CODE}_ENDPOINTS` for a `dataset:` one, with `VITE_` before it for a web app. `infra config` offers the derived value, which is the static pair's endpoint (`{SPC}_ORGANIZATION_STATIC_PUBLIC_ENDPOINTS`, `{SPC}_SHARED_STATIC_PUBLIC_ENDPOINTS` or `{SPC}_PLATFORM_STATIC_PUBLIC_ENDPOINTS`) plus the path and pointer. Each level's keys carry their own prefix: an organization app reads `{ORG}_…` keys (`SPN_…` for SaaS Plane's); a platform's settings that point at the organization's static pair use `{SPC}_ORGANIZATION_STATIC_…`; and the shared prefix `{SPC}_SHARED_…` resolves through each environment's composition to that environment's own workload's shared level, `np`'s for an `NP` environment and `prod`'s for a `PROD` one, so one key name serves both. **A bundle is kept in a static bucket, a folder for each kind**: `{root}/artifacts/sites/{code}/{version}/` for a site and `{root}/artifacts/datasets/{code}/{version}/` for a dataset, with `{root}` `public` or `private`, and the pointer `{root}/artifacts/releases/{env}/{code}` names the version an environment serves, a shared level's naming its workload (`RULE.DEVEX.WORKSPACE.655` · MUST · skill:spn-devex/deliver). Each level's static pair holds the bundles its `artifacts.{level}` lists: the organization's, a shared level's for each workload, and each environment's.

**A docs site that opts in shows a menu of its kept majors** (`RULE.DEVEX.WORKSPACE.785` · MUST · skill:spn-devex/build). It opts in on its estate row with `versions.keep`, and the viewer reads the `versions.json` that deploy writes. `/` is the current major and `/30/…` an older one, which carries a banner with a link to the same page of the current major, names that page as its canonical address, and searches its own pages. The menu lists majors and never a patch number; the sitemap lists the current major only. A site that did not opt in draws no menu and no banner.

## Before the shape — `CONCEPT.md`

**A concept belongs to a repo root, never to a node** (`RULE.DEVEX.WORKSPACE.080` · MUST · check:doc-check) — nodes carry `README.md` alone. The repo's `CONCEPT.md` sits at the repository root and states what the repo *is* — a head (the punchline, the statement and the description, which a site draws as the page's masthead), then the outline Overview, Why, Vision, Who, What, How, Goals, Domains and Start here (the boundary lands in `What`), the shipping sections where the repo owes them, and a closing section. **Each section is a glance**: a lead sentence, at most one list, small table or figure, and one link to the pocket that holds its depth (`RULE.DEVEX.WORKSPACE.145` · MUST · skill:spn-devex/ideate).

- **A root marker, not a corpus document.** No metadata block, no tag line — found by its fixed name, walked by no validator.
- **It links to its pockets and to the outside world, and to nothing below a pocket.** The pockets are the Purpose pages, each domain's overview, the guides and the approach documents that argue it. A concept sits above what realizes it, so it never links to a seat, a chapter, or a node `README`. Cite a decision by id, never by link.
- **Sections carry status inline** — `DRAFT` · `AGREED` · `REALIZED`. **`FRAME` reads only `AGREED` sections**, which is the gate that stops undecided scope reaching the seats.
- **The sections from `Overview` to `Start here` are generated** from the Purpose pages and the domain READMEs by `spnutils repo docs concept` (`RULE.DEVEX.WORKSPACE.742` · MUST · skill:spn-devex/build): change what one says on its page and run the command again. The head is kept by hand.
- It is produced by the **`ideate` skill** and never deleted once realized: the concept stays the standing one-page view, and the seats hold the depth. Ideating a node lands as sections of its repo's concept, never as a file at the node.
- **Scaffolding a node never creates a concept.** Ask whether the repo's concept needs a section or an edited boundary when a package, app or module is added — never offer the node a concept of its own. This is the most likely wrong turn on a growing repo, because the node feels like the thing being decided.

## The shape

```text
<repository>/docs/
├── README.md              the tree's face — the seats, and the map
├── 01-purpose/            WHY — why this repository exists
├── 02-constructs/         WHAT, the model — the things it is about, and the word for each
├── 03-behaviors/          WHAT, as product — what a person can do
├── 04-capabilities/       WHAT, as engineering — what must exist for that to be possible
└── registers/             POCKET — the repository's own rules and decisions
```

**The numbering IS the mental model, so the folder listing teaches it.** The concept's framework runs
**Why → What → How**, and *What* has three parts. One folder answers Why, three answer What in the
order they are written. How is the repository's guide site, which sits beside the tree in
the guides site. Read the names top to bottom and you have read the framework.

**Constructs come first inside *What*, and that is the whole reason the seat exists.** Behaviors and
capabilities are both written in the constructs' words — one in the consumer's spelling, one in the
contract's — so neither can be written until the words exist. Put the model second and each of them
invents the vocabulary it needs, which is how one noun ends up meaning two things.

- **Seats are numbered** because they are read in order; **pockets are never numbered** because they
  are consulted. Artifacts sit at each repository's root, beside `docs/`, and `docs/` holds no artifacts folder.
- **Open every folder with `README.md`** — never `INDEX.md`. A seat's README is its **face**: the
  complete distilled answer plus the map of what sits below it, never a bare table of contents.
- **A seat holding nothing but its face is the compact state, not a defect.**
- **Number what is ordered; never number what is named.** The seats, the domain and subdomain levels, and
  every construct file with the behaviour and capability files carrying its number, are numbered.
  `README.md`, `data-model.md`, `surface-map.md`, `route-map.md`, `schema.sql`, `personas.md`, `registers/`,
  `templates/` and **every package folder in the capabilities seat** are not — a package folder's
  name must stay identical to the package it is named for.
- **One level holds numbered folders or numbered files, never both.** A file browser sorts every
  folder above every file, so a mixed level hides the reading order at the one place a reader lands.
- **Below a domain there are only files.** A construct sits at most three levels under its seat — the
  domain, the subdomain where this book has one, then the file. The capabilities seat in a built
  repository is the one place a fourth level is right, and that level is the package.

## A seat is never absent

Where a repository has nothing of its own to say in a seat, the face **states what the seat would
hold** and **cites the repository that owns the answer** — a partner repository references the
platform's constructs rather than copying them. That face is *generated*, because a citation is
derivable (`RULE.DEVEX.WORKSPACE.085` · GUIDE).

A missing seat and an empty seat read identically from outside. Making the seat present and the
answer a citation turns absence into a statement with an owner.

## The capabilities seat hangs by domain, then package, then construct

A capability document is a **chapter**: one per construct per package that realizes it, carrying the
construct's own number. A chapter named for a source folder rather than for a construct breaks the
numbering, because then nothing says which construct is documented and which is not.

The tree hangs **by domain, then by the package, then by the construct**:

```text
04-capabilities/01-iam/
├── README.md                   the domain face: its packages, and what each realizes
├── module-server-iam-ts/
│   ├── README.md               the package face: the constructs it realizes, and those it does not
│   ├── data-model.md           contract term → table and column
│   ├── schema.sql              the tables this half owns, authoritative
│   ├── 01-organization-tree.md
│   └── 04-sign-in.md        →  the server half of the Sign-in construct
└── module-web-iam-ts/
    ├── README.md
    └── 04-sign-in.md        →  the web half of the same construct, same number
```

**The folder carries the package's name**, never a layer name standing in for it. `01-server/` was
exact only while a domain had one server package, and it stopped being exact the moment a domain had
two. A package that realizes nothing of a construct has no chapter for it, and its face says so — so
what you meet is a declaration rather than a gap you have to investigate.

- **The code mirror survives, and it moved to the node.** Every node's `README.md` carries a
  generated list of its source folders with the chapter covering each, so *is this folder
  documented* is still a table rather than a hunt — asked where a developer is standing when they
  ask it (`RULE.DEVEX.WORKSPACE.138` · GUIDE).
- **`data-model.md` sits beside the migrations it mirrors** — in the realizing package that owns
  `src/migrations` — and never in a half that stores nothing. A capability is
  realized by halves and only the server half stores, so that is still one data model per domain: a
  domain has one migrations folder, and placement follows storage. It holds what a migration knows —
  which contract term is stored in which table and column — and defines no term, because the words
  are the constructs' own. **A domain that stores nothing writes none at all.**
- **A data model has three sections, in order**: `## Tables` (one row per table: `Table · Stores · The rule it keeps`), `## Indexes` (one row per index: `Index · Why it exists`, saying plainly when no query reads it), and an optional `## Seeds and order`. **A web half's `surface-map.md`** has one section per folder under `ui/`, each one table: `Surface · Kind · Contract term · What it is for`, where `Kind` is `page` · `component` · `widget` · `hook` and a surface is what the package's barrel exports. A wrong heading row is an outline finding.
- **`schema.sql` sits beside the `data-model.md` it is the authoritative form of**, in the
  capabilities seat and not in a pocket: migrations mirror it verbatim, and a repository with nine
  storage-owning domains has nine of them (`Q88`, 2026-09-18). One pocket cannot hold nine files of
  one name, and neither can one domain folder hold both halves' realizations.
- **Excluded by construction**: a private segment (anything under a `_`-prefixed path), a generated
  folder, build output, and `migrations/`. A migration's useful content is seeding and ordering,
  which is vocabulary and belongs to the data model (`RULE.DEVEX.WORKSPACE.086` · MUST · skill:spn-devex/ideate).

Which makes the seat checkable in every direction:

| Defect | What it means |
| --- | --- |
| a construct with no behaviours file at its own path | nothing can roll its status up, and the rows that would prove it are missing |
| a chapter naming a construct that does not exist | it describes something that no longer exists |
| a package the repository declares with no folder under `04-capabilities/` | the code grew a subject nobody wrote a topic for |
| a `04-capabilities/` folder naming no declared package | a chapter sits inside a package this repository does not have |
| a source folder the node's generated index shows no chapter for | a folder is documented by nobody, and now somebody notices |
| a `data-model.md` in a package with no `src/migrations` | a half that stores nothing wrote down storage |
| a domain folder holding a `data-model.md` beside its package folders | the file sits above the half that owns it |
| a pattern explained inside a chapter | the stack's standard was copied, and the copy is the stale one |

### A repository may have no `src/`, and the grammar still holds

Every rule above is written against `src/` because that is where almost every repository keeps its
source — but a repository declaring `CLAUDE_MARKETPLACE` has no nodes, and may have no `src/` and no `tests/`
at all. The marketplace's source is `packages/plugin-<name>/`; another general repository's is
whatever it is. **The grammar is untouched**: the seats are the same four, a chapter is still numbered as its
construct, and a construct with no behaviours file at its own path is still a finding.

**What changes in a general repository is only what a cell RESOLVES TO**, and the reason is the same
every time — nothing there derives from a node's kind, because there are no nodes:

| | What still holds | What it resolves to |
| --- | --- | --- |
| a **capability chapter's folder** | it names a package the repository declares, and every declared package carries one | a **plugin** is what it resolves to here, read from the marketplace's own declaration rather than from a manifest — a plugin is a package with no `spn.apps.kind.json` of its own |
| a **behaviour** row | the id, `Who`, `Does`, `Sees` and `Type` | **`Tier` derives from a node's kind, and there is none** — so the row carries the repository's own runner or `—`, and `Status` stays `PLANNED` unless that runner writes it. Nothing owes a tier it cannot have |
| the **source-folder index** | it is generated, never a list somebody maintains | it has **no node to sit on**, because a node's own `README.md` is where it is generated. That is honest rather than a gap: a folder no chapter covers is still reported against the whole tree, which is where that finding belongs |

**The id is never relaxed.** A behaviour with no id cannot be cited, proven later, or found twice —
and a repository that cannot run a tier today may ship a runner tomorrow (`RULE.DEVEX.WORKSPACE.176` · GUIDE).

## What each seat holds

| Seat | Holds | Reads as |
| --- | --- | --- |
| `README.md` | identity and orientation | what this repository is, and the map of what sits under it |
| `01-purpose` | why the repository exists | explains and persuades. Carries **no rules** — normative language here is a defect. It answers four questions — the problem it ends, the payoff of solving that once, what you get, and who it is for — and the check reads for the four answers, never for a file count |
| `02-constructs` | the model — one file per construct, under a folder per domain | contract terms: what a thing is, what it is made of, what it depends on, what it refuses. **A construct never appears before one it depends on**, and the face carries the order, generated from the declared dependencies and the concept's own sequence. **A construct declares the contract it names, as code copied from the contract** (`RULE.DEVEX.WORKSPACE.583` · MUST · skill:spn-devex/build): each closed list and shape a repository publishes, and each file a tool reads, is shown in the construct that owns it, one short comment on each, before the prose that argues it |
| `03-behaviors` | what a person can do — **one file of rows per topic**, beside the construct of the same number, with `personas.md` | one set of columns everywhere: `Id · Who · Does · Sees · Type · Tier · Status · Updated at`. In the foundation a row is a **promise**: `Type` reads `PROMISE`, and `Tier`, `Status` and `Updated at` read `—`, because this book ships no code that could write them. In a built repository the row is **proven** and fills all eight, and the table may add `Where`, and `Realizes` naming the promise the row fulfils. `Updated at` is the instant the run finished, in UTC, then ` · ` and the run's name — `2026-09-30T18:54:19Z · full-1001`. The run's name is a label, and nothing checks the row against that run's file. Written in the consumer's own words. **A behaviour belongs to the domain that would have to change if the behaviour changed**, which is what its id's prefix names |
| `04-capabilities` | what must exist for that to be possible — in this book the standard for one topic; in a built repository **one chapter per construct per package that realizes it** | engineering content in the one voice (`RULE.DEVEX.WORKSPACE.106` · MUST · check:doc-check), and **normative wherever a consumer can violate the statement** — the sequence, the guard, the reason a rule exists (`RULE.DEVEX.WORKSPACE.098` · MUST · check:book-classes) (`RULE.DEVEX.WORKSPACE.133` · GUIDE); see the altitude note below |
| `registers/` | the repository's own rules and decisions | lookup material, consulted rather than read start to end |

**A repository's guides are a guide site, never a seat** (`RULE.DEVEX.WORKSPACE.074` · MUST · skill:spn-apps/new). The source is the guides site `data/sites/guides/` over a guides items dataset in `data/datasets/<code>/` — a `GUIDE_CATEGORY` record for each category, a `GUIDE_TASK` record and its `body.md` for each guide, each named as the task — and the viewer draws it from those records. A guide is task-shaped — install, mount, configure, run. It carries no id and nothing tests it; the site's home is the adoption path in phases, each naming the guides it takes. **An app's design language guide is a page in that app's own docs, never the repository's** (`RULE.DEVEX.WORKSPACE.521` · GUIDE), because the apps of one repository serve different people; it says the pick in plain words, and the app's code holds the same pick as a data file.

**A domain's pages run Overview, topics, Behaviors, and it keeps no glossary page.** Each topic carries its words in its own `Terms` table, three columns — the word a consumer uses, the term the contract uses, and what it means. The docs site builds one Glossary from every `Terms` table, A to Z, each word linked to its row and to the pages that use it, in the rail under Reference. A domain face and an overview carry no generated glossary block, and `docs face` takes one out where it finds it.

**There is no *where it is stored* column.** It was joined from the domain's `data-model.md` and
named a table in none of 252 rows measured; deleting it repaired the defect that no correction to
the files could. Storage is read in the data model itself, which is grouped by table and says which
constraint matters and why each index exists.

**A domain's overview is its face in HTML**: it sits in the domain's folder of the docs site and links to the construct pages beside it.

**A domain overview may group its topics into reading paths, and the rail nests them** (`RULE.DEVEX.WORKSPACE.582` · MUST · skill:spn-devex/build). A path is a `##` heading, named before its colon, with its topics as `###` beneath it, each linking its construct file. Each path opens on an overview page of its own, built from its `##` section, and standing at `/<domain>/<path name>/`: it opens with a lead, then says who the path is for, what to unlearn on a first page and what you can decide after it, and it carries a figure where it walks three or more steps; each topic then gets two to four paragraphs in the path's order, a figure where one helps, its **Helps you decide** line and its door. The domain overview shows the path as one card (its name, its first paragraph, one door to the path's page); the rail shows the path as a group that opens on that page and lists it first as Overview, then the topics in order; and a domain whose overview names none stays flat. A path named as a topic of its domain stands at its name followed by `-overview`, and one whose address is still taken is refused at build. Topic addresses do not change. The rail label of a topic drops the name that already leads it (the path's, the domain's, or a word most of the domain's topics lead with), while the page title keeps every word.

**An overview moves with the construct pages it summarises: writing a construct page again rewrites each overview that
summarises it, in the same work and unasked** (`RULE.DEVEX.WORKSPACE.581` · MUST · check:doc-check). Its `spn:doc` block
carries `summarises`, one `{ "page", "seen" }` for each construct page it opens a door to, written by `docs page stamp
<overview>` after the sections are rewritten, never by hand. `docs page check` reports an entry whose seat file changed, one
that leads nowhere and a door the list does not name, and `docs page write <seat>` names the overviews it leaves owed.

**The invariants between the seats hold this shape up, and the folders are only where they land.** A
domain folder exists only where the concept names that domain. The glossary is generated, never
typed. Every noun in a behaviour row resolves to the glossary. Every
`04-capabilities/<domain>/<package>/` folder names a package the repository declares, and every
declared package carries one. Every `SUCCESS` row resolves to a case and every cited id exists — a
promise carries no status, and a proven row names a promise that exists. A construct's dependencies
are acyclic and agree with the reading order. **`03-behaviors/` mirrors `02-constructs/` file for
file, both ways**, which is what a rolled-up status reads and what pairs a construct with its rows.
That pairing is of PATHS and never of rows: a behaviours file with no rows is honest wherever the
product is not built. The two youngest report SOFT, because a new check ships SOFT first. The
glossary one decides whether the shape was worth adopting — a hand-maintained glossary moves drift
rather than removing it.

**A capability chapter is the spec the code it names realizes** (`RULE.DEVEX.WORKSPACE.098` · MUST · check:book-classes) (`RULE.DEVEX.WORKSPACE.133` · GUIDE). It is **one chapter per construct per package that realizes it**, under the construct's own domain and carrying its number — `01-iam/module-server-iam-ts/04-sign-in.md`. The per-group mirror it replaced — `cache.md`, `contract.md`, `app.md`, `entry.md`, `ui-*.md` and siblings — is retired: a package's folders are not the reader's question, and 98 of those mirrors ran to 5,000 words restating a pattern the stack's standard already states once. **A chapter has four sections and nothing else**, each one there because something would otherwise be copied into it:

| Section | Holds |
| --- | --- |
| **Where** | a short table: each part of the construct, the place it lives in this package, and what that place is |
| **Follows the pattern** | one line per pattern that applies unchanged, each linking the stack's standard |
| **Special handling** | one entry per method, flow or rule the construct forces off the pattern — **why**, then **what**, then **how**, with one place in the code. This is the chapter's substance, and a chapter with nothing here should not have been written |
| **Between modules** | what this package takes from other modules for this construct, and what it publishes to them |

**The Where table is the only place a chapter declares code** (`RULE.DEVEX.WORKSPACE.191` · MUST · skill:spn-devex/report). A path named anywhere else declares nothing. A row names a seat: a file, or a folder that is one seat of its kind, and a seat folder covers its whole tree. `src/` itself declares nothing, and neither does a layer folder that holds many seats, such as `src/app/` or `src/ui/components/`. Each kind reads its Where paths from one folder: a web module from its `entry/ui/` folder, so a path begins `pages/`, `hooks/` or `components/`, and every other kind from its own folder, so a path begins `src/`. The stack states the seats per kind. Generated code is never a seat. A seat no Where row names is *Not written* in the coverage report, and never counted as built.

**Why comes before what**, because a reader given the rule can predict the handling. **Three things are deliberately absent**: no line-by-line walk, which the code's own comments carry; no proof rows, which are the behaviours seat's; and no known gaps, which live in the workstream's split plan and the behaviour row's status. **A chapter stays under 800 words**, and that is a consequence rather than a cap — everything long has a better home above it. The two altitudes bind different people: the book's standard binds everyone building anything, and a chapter binds whoever maintains this package. So the test is one statement at a time: **does it bind someone?** If yes it takes `MUST`/`MUST NOT`/`MAY`; if it binds nobody it is commentary — advice, rationale, a trade-off note — and stays prose. **A capability chapter is normatively dense by design.**

**The spec treatment reaches chapters only.** A seat face is a **map** of what the repository contains — *where does what live*, not *what must this code do*. So is the `04-capabilities/README.md` face, which routes, and so is `data-model.md`, which is a glossary. The seat's job differs by what is being documented: a chapter of a construct yields a spec, an index or an orientation yields a map. **Seat tables are in scope for modality; record tables are not** — glossaries, behavior-row tables, data models, registries and proof-gap tables keep their form. Modality comes from the page, never from a sweeper.

**`group` is the source axis; a domain is the top division of a seat.** A group is a published top-level source folder, and it is now the **symbol index's** vocabulary alone — the capabilities seat stopped sharing it the moment a chapter became named for a construct, and what carries the source-folder axis is the generated index on a node's own `README.md` (`RULE.DEVEX.WORKSPACE.138` · GUIDE). A **domain** is a folder, and the same domains divide all three *What* seats alike, so one number names the model, the rows and the standard of one thing. **This book has four — `01-devex` · `02-support` · `03-platform` · `04-launchpad` — and it is the only repository that divides its domains into subdomains** (`RULE.DEVEX.WORKSPACE.131` · GUIDE); every other repository divides by domain alone. Three rules bound this: the concept names the domains, every seat that divides by domain divides the same way or none does, and **a domain with no subdomains holds its topic files directly** rather than a single child folder. **A domain of this book is a folder**, and `RULE.DEVEX.WORKSPACE.084` states it as one.

## The artifacts pocket — concept, overview, construct page

The pocket holds what the node **authors** rather than derives, and its three authored kinds sit at three altitudes of one progression (`RULE.DEVEX.WORKSPACE.102` · MUST · check:doc-check). **Each is earned separately, and none generates the next.**

| Kind | Path | Holds | Earned when |
| --- | --- | --- | --- |
| **Concept** | `CONCEPT.md`, the repository root | the whole model, once — shape, never depth | the repo exists |
| **Overview** | the docs site, in its domain; the Concept page at the top of the docs site | one source expanded to reading depth, one level down | the fixed set below names it |
| **Construct page** | the docs site, a page of its domain | one construct at reading depth, produced from its seat file | a construct exists |

**A concept is not an artifact.** It sits at the repository root beside `README.md`, a scaffold marker written before `docs/` exists and read by somebody who may never open the tree. It is listed here because it is the first altitude of the progression, not because the pocket holds it.

**The docs site mirrors the constructs seat folder for folder.** `<folder>` is the seat's folder path under `02-constructs/`, so the seat `02-constructs/<folder>/<slug>.md` gives the docs site's page of that construct in the domain `<folder>`. An overview is named `<name>-overview`, with no `concept-` before the name, because its folder says which domain it belongs to. An overview that no single folder owns sits beside the Concept page. That is what lets the audit pair a page with its seat file by path alone, rather than by an index somebody maintains.

**Four page kinds cover everything somebody writes by hand**, and each answers one reader: an **approach** for the person deciding, a **Concept page** for the person arriving, an **overview** for the person taking one reading path, and a **construct** for the person building against the model. Only the approach carries cards, and only the approach lives outside the pocket.

**An argument does not live here.** An approach document belongs to **the workstream that argues it**, in the workspace's planning centre, and it closes with that workstream. The pocket holds what the repository *states* and what somebody *measured*; where a design was weighed is the workstream's record. A pocket that also held the arguments made the two impossible to tell apart, which is how a stale argument came to be read as a statement of today.

**Two more kinds of page are not written as pages** (`RULE.DEVEX.WORKSPACE.218` · MUST · check:doc-check) (`RULE.DEVEX.WORKSPACE.219` · MUST · check:doc-check). A guide is a record of the guides dataset, its body Markdown written from `guide-template.md`, and the guides site draws it as a page of steps, so you change the guide's `body.md` and the site draws the page again. A repository's pages open from its site's menu and its home page, and no index file is written: each site, Docs, Guides and Changelog, carries a `site-menu` record and a home page (`site-page/home`), written from the pages the site holds, so nobody types an entry.

**The pocket has two halves** (`RULE.DEVEX.WORKSPACE.221` · MUST · check:corpus). `public/` holds `docs/`, `guides/`, `changelog/` and `surface/` (a design language's samples home, in `surface/<language>/`), and `private/` holds `reports/` and `workstreams/`, each only where the repository's kind builds that site. Each half has an index page from the index template, and the pocket's `README.md` says which to open. A repository that still holds the earlier layout keeps `docs/`, `guides/` and `reports/` directly in the pocket until the rewrite pass moves them, and the page writer keeps writing there and says so in one line.

**`public/` is self-contained** (`RULE.DEVEX.WORKSPACE.555` · MUST · check:doc-check). A public page links only inside `public/` or out of the repository, never into `private/` and never to a `.md` seat file; the page writer turns a seat link into the built page's link, or into the file's address on github.com, read from the git remote. **`private/` may link into `public/`** (`RULE.DEVEX.WORKSPACE.556` · GUIDE).

**Every HTML page of the pocket and of an arc's notes starts from the frame the tool writes** (`RULE.DEVEX.WORKSPACE.554` · MUST · check:doc-check). `docs page add` writes an `arc` page or a `page` from a skeleton in its own code, since the book keeps no HTML template; a page with no frame is refused.

**A page whose sidebar lists other pages is the index page, and it never has a sidebar of its own** (`RULE.DEVEX.WORKSPACE.550` · MUST · skill:spn-devex/ideate). A samples home, a set of previews and a set of reports are each an index of `index-template.html`, so a reader finds one rail and one set of tabs for any set of pages. **A design language's samples are one samples home, with each sample in a surface preview**, in `docs/artifacts/design-languages/<language>/`: `index.html` is the home, `shared/`, `site/` and `app/` hold one folder per group, each sample the page and its `<slot>.preview.html`, and `assets/` holds what the pages load; the list of samples is data beside the spec, `docs/specs/design-languages/<language>.samples.json`. **A design-language construct page holds its spec in a fold** (`RULE.DEVEX.WORKSPACE.551` · MUST · skill:spn-devex/ideate): a short opening states the language's picks, and one fold keeps the tables and drawings. **Done and landed read the Success badge**: border `--sds-success`, text `--on-success-subtle` and ground `--sds-success-soft`, in both themes, and the looks of `CATALOG`, `TABS`, group panels, the fold and a framed unit are the Docs look's.

**Every repository has its getting-started guide and its test-and-verify guide as a page.** A newcomer needs these before any other guide: the first says how to start, and the second says how to check that a change works. Every other guide stays markdown, unless a developer asks for it as a page. A guide page is stages, and a stage is steps. A step holds why, the command and what you see, in that order. The stylesheet numbers the steps, so nobody types a number. A guide page has no status. Where `docs guide` finds no step in a guide, it reports the guide and writes nothing.

**The index opens every page of a repository from one place.** A tree of the pages sits on the left, in the groups Docs, Guides and Reports, and a group that holds nothing is left out. One page is open at a time on the right, and a click on a tree entry changes it. The index has no masthead and no header line, because it is a frame around other pages. `docs index` refuses a repository that has no `docs/artifacts`. The Concept page stays the page you read first: it explains the model, and the index is where you look for one file among all of them.

**The folder set is fixed, and adding one is a decision**: `docs/`, `guides/`, `reports/` and nothing else, beside the one `index.html` (`RULE.DEVEX.WORKSPACE.221` · MUST · check:corpus). `docs/` holds the Concept page, the overviews and the construct pages, and the index reads its groups and its domains from these folders. A `resources/` folder for *what a document was written from* is refused by name: every such file is a file some seat needs, and **nothing in a pocket may be depended on** (`RULE.DEVEX.WORKSPACE.138` · GUIDE).

### A construct page has six sections, in one order

**A construct page is produced, never authored.** What an author writes is the seat file, `02-constructs/<domain>/<name>.md` — the metadata block with its dependencies, the six sections, and each figure as a fenced specification. The page is produced from that, and **a page edited by hand is a defect**, because the next production overwrites it and the audit checks that a page equals what production would produce.

| Section | Goes in | Never |
| --- | --- | --- |
| **Overview** | why this construct exists: the problem in the reader's own terms, what changes because it exists, and what a first-time reader has to unlearn | describing the shape — that is the `Model`, and two descriptions of one thing disagree eventually |
| **Terms** | the words this construct gives a meaning to: the word a person uses, the contract term (a column the page leaves out when every contract term is empty or a dash, rule 574), and what it means | a word every engineer already knows; a row that points somewhere else instead of explaining |
| **Model** | what it is: what you are looking at, in prose first — the general shape, then its parts, then its kinds — with a figure where seeing is faster | a field list standing in for an explanation; an argument, which is the `Overview`'s |
| **Parts** | the detail of the what: one subsection per piece the `Model` named, in that order — what it is, why it exists, and the facts that shape it | a *Where:* line — which package builds it is answered by that package's own capability chapter; a heading the `Model` did not lead the reader to expect |
| **Boundary** | in plain prose: what this page does not answer, where that is answered, and when you go there | an edge stated before the reader has seen the shape |
| **Binds** | one table: the rules that hold it, each with what it decides and how much it binds | a rule repeated; a claim about which package builds it, or a state typed anywhere |

**A term appears in exactly one `Terms` table in a repository — MUST.** One source means one source per *term*, not per table, so the same word defined in two constructs is two sources whichever is read first.

**The owner is decided by the contract, never by reading order and never by which chapter reaches the word first.** The construct whose own contract declares the type owns the term; every other chapter that needs it points at that construct rather than repeating a definition that will drift.

**Nothing new is needed to carry the pointer, because `Boundary` already does** — it is the section that says what this page does not answer and where that is answered.

**The three sections that carry the argument divide by question** — `Overview` answers why, `Model` answers what, and `Parts` carries the detail of that what, one subsection per piece the `Model` named. **`Terms` comes second because the `Model` uses those words and the `Overview` does not**, and **`Boundary` comes after the parts** because a reader can judge an edge only once they have seen the shape. **The opening above the first heading is the masthead, and nothing else**: the Title, the Description and the Summary the next subsection states. Everything that argues moves into `Overview`. `Relations` is retired: the metadata block's `dependsOn` already carries what it listed, one way and machine-readable, and a section restating a declared field is a second copy that drifts.

**A construct types no proof** (`RULE.DEVEX.WORKSPACE.132` · MUST · check:corpus). What proves it is the behaviour rows at its own path: `02-constructs/<domain>/<name>.md` is proved by `03-behaviors/<domain>/<name>.md` and by nothing else. A row's `Status` is written by the run that proved it, so never write one. In this book the rows are promises and carry no status at all. What a run proved is read in the repository's `tests` report.

**A construct's status is rolled up from those same rows, and never typed.** Nothing started, or no rows at all, is 🔮 `PLANNING`. Every row `SUCCESS` and carrying a `Tier` is ✅ `DONE`. Anything between the two is 🚧 `IMPLEMENTING`. `MANUAL` counts as started and never as proven, because no run writes it. **A construct in a `FOUNDATION` repository carries no `status` key and no `Status:` chip** — its rows are promises, and a promise has no proof state. Where the mirrored behaviours file is missing altogether, the derivation reports it rather than stamping 🔮 `PLANNING`: no rows means nothing ran, and no file means nothing was measured.

**There is no length cap on a page and none on a part.** What decides whether a part should become a construct of its own is a judgement about the concept — does a reader meet this on its own, with its own actor? — never a line count.

### Every page opens on a masthead of three levels

**Every page kind has a masthead of three levels: the Title, the Description and the Summary, in
that order** (`RULE.DEVEX.WORKSPACE.187` · MUST · check:doc-check). The Title names the page. The Description says in
one sentence what the thing is, or what the page decides. The Summary is the opening: one
paragraph that explains the page in everyday words. The page's `description` field is the Description,
word for word, so a list, a card and a search row show the sentence the reader meets first.

| Level | Where it sits | Carries |
| --- | --- | --- |
| **Title** | the `h1` | what the page is called. A construct's is its own name, in full — *Estate Shape*, never *Shape*. An overview's is its benefit line |
| **Description** | `p.sds-subtitle`, directly under the `h1`. In a construct seat it is the `description` field of the `spn:doc` block, which `docs page` renders | one sentence, in plain language |
| **Summary** | one `p.sds-standfirst`, directly under the Description, and nothing after it in the masthead. In a construct seat it is the `summary` field of the `spn:doc` block, which `docs page` renders | the opening, one paragraph, in plain language |

**A construct's Description and Summary live in its head block and never in the body**: no lead
paragraph stands between the head and `## Overview`.

**What each level holds depends on the page kind:**

| Page kind | Title | Description (one plain sentence) | Summary (one paragraph) |
| --- | --- | --- | --- |
| **Concept page** (`concept-overview.html`) | the benefit line | the what line | what the plane is · why read this page first · how it is laid out |
| **concept** (`CONCEPT.md`) | the head's bold punchline | the head's statement, the paragraph after it | the head's description, the paragraph after that. All three leave the body |
| **repository overview** | the repository's benefit line | the repository's what line | what this repository holds · why read on · how it is laid out |
| **concept overview** (one reading path, `<name>-overview.html`) | the domain's benefit line | the domain's what line | what this domain covers · why read on · what the pages below cover |
| **construct** | the construct's name | its one-line promise | what it is · why read this page · how the page runs |
| **report** | its name, such as *Progress report* | the question it answers, naming the repository by its folder name | what was counted, with no number · when to read it |
| **approach** | the page's name | the decision it plans | what changes · why read it · how the page runs |
| **preview** | the preview's name | what you are asked to decide from the page | what the page shows · why look at it · how the page runs |

**Every level is plain language — MUST** (rules RULE.DEVEX.WORKSPACE.182 and
RULE.DEVEX.WORKSPACE.187). A reader lands on the page without knowing yet whether it is the one they
need, and reads the Description before the Summary.

- **Everyday words, in short sentences with one idea each.**
- **No numbers, no slogan, and no figure of speech.** A figure of speech cannot be worked out from
  its words by somebody reading English as a second language.
- **No book word unless the same sentence explains it**: *behaviour*, *construct*, *lens*, *kind*,
  *node*, *seat*, *tier*, *arc*, *estate* and *ring*.
- **The argument goes in the first section**, below the first heading.

**The Summary is one paragraph, in the standfirst's place** (`RULE.DEVEX.WORKSPACE.401` · MUST · check:doc-check). The first sentence says what
the page is about, in everyday words. The second says why you would read it. At most two short
sentences follow, on how the page is laid out, and there is no second paragraph. **A report's
Summary carries no number**: the count moves to the Description.

**The one exception is the foundation's Concept page, whose Title and Description are the punchline's, word for word**
(`RULE.DEVEX.WORKSPACE.143` · MUST · check:doc-check). No other page copies that pair's style, and the
Summary under it still says in everyday words what SaaS Plane is.

**Write the Title and the Description of every page kind yourself, and keep them current as the page
grows** (`RULE.DEVEX.WORKSPACE.205` · MUST · check:doc-check). Read the kind's row, hold your draft against the approved
example and the poor ones for that kind, run the check below, and name the change to the developer in
one line. Do not ask them to approve one. A Description that exists today moves into place only if it
already passes the plain rule; otherwise write it again. A preview page's Title is the preview's name,
and its Description says what the developer is asked to decide from the page. **A numbered thing's name is its number, then its words, with no separator**: `<NNN> Improvements`, `N<nnn> Docs tooling`, `03 Surface Types`. The number is drawn plainly, never muted, and ` · ` separates levels only. The approach page and an arc's page carry that name in the tab, the outline's title and the `<h1>`, and their sentence stays in the description; their eyebrow chains the levels, `SaaS Plane · <NNN> Improvements` and `SaaS Plane · <NNN> Improvements · N<nnn> Docs tooling`. The ideate and follow-ups arcs have no number, so their name is their words. **A section heading is a short name with no dash**, and what a dash would have carried is the description under it: the section's first line (the next rules).

**A short name is at most three words, and never a sentence** (`RULE.DEVEX.WORKSPACE.517` · MUST · check:doc-check):
*Enablement*, never *Enablement — What a Category of Organization Is Offered*. A fourth word is kept only for one
fixed term that breaks if it is cut, such as *Identity and Access Management*: four words warn, five words or a
sentence are refused. A dash, a `·`, a section's number and a workstream's number are not words. It holds on every
page of a repository's artifacts and on an open workstream's approach page and previews, so an arc's title is
written short too. A seat file never drawn as a page, a behaviour's or a capability's, keeps its title. A guide and each of its steps are named by their imperative: *Run Launchpad locally*.

**An approach page's masthead carries no project shorthand either** — an arc number, a question
number or a release name, such as *N116* or *R2*, that the same sentence does not explain. The
workstream's number that opens its `h1` comes from the folder's name, and it is not part of the
Title: the Title is the page's name, the same words as the rail title.

**A page template holds only its structure** (`RULE.DEVEX.WORKSPACE.182` · MUST · check:doc-check).
Its sections in order with their ids, the slots an author fills (`{{…}}`), the blocks it may reach
for, the two lines that load the shared stylesheet and script, and one comment at the top naming the
chapter sections that govern it. **The
rules for filling it are stated here and in the chapter, never in the template** — what each level
holds, the approved mastheads, the poor examples and the check before saving. A rule written into a
template is a second copy that a reader takes for that kind's rule alone.

**The approved mastheads, one for each page kind.** Hold a new masthead against the one for its
kind: a good example beside a poor one shows the difference faster than the rule states it.

| Page kind | Title | Description | Summary |
| --- | --- | --- | --- |
| **construct** — the workstream | *The Workstream* | *Your work stays together in one folder, even after you close the window you started it in.* | *A workstream is a folder that holds one piece of work, from the first idea until you close it. Read this before you start a change that will take more than one working session. The page explains how the folder is named, how it moves between waiting, open and closed, and what is checked before you can close it.* |
| **Concept page** — the foundation's | *Launch and scale SaaS products on one foundation, with AI agents.* | *The AI-native, DevEx-first foundation for building and launching secure, scalable, compliance-ready SaaS products.* | *Every stage from the first idea to production comes ready, so your team spends its time on what your customers will love. Read this page first to see how the parts fit together before you open any of them. Each domain below links to the page that explains it in full.* |
| **concept overview** — `devex-agent-overview.html` | *The agent is a member of the team, not a tool beside it.* | *The SaaS Plane DevEx Agent: what it is, what you can ask it to do, and how it works in your folder.* | *This page explains the coding agent that works with you in this workspace. Read it before you install the agent or ask it for anything. The pages below cover how a session opens, the skills it runs, and the roles it looks through.* |
| **repository overview** — `spn-support-ts` | *Every app starts from the same shape.* | *The TypeScript backbone every SaaS Plane app is built on.* | *This repository holds the TypeScript libraries and the command-line tool that every SaaS Plane application is built from. Read this page to find the part you need before you open its code. Each domain below links to its own page.* |
| **approach** — `plain-language-approach.html` | *Plain Language* | *Decides how every page in the book opens, and how the agent talks to you.* | *This page plans a change to how the book's pages open and to what the agent says when you open a new window. Read it before you review the work it lists. Why comes first, then what changes, then how the work runs.* |
| **report** — the Progress report of `spn-support-ts` | *Progress report* | *How far has spn-support-ts got: how much is written, built and proved?* | *This report shows how many of the things this repository promises to do are written down, built and proved by a test that passed, and which are not yet. Read it before a release, or when you want to know what is still unproven.* |

**The poor examples, one for each level.** Each fails for the reason beside it.

| Page kind | Level | Poor example | Why it fails |
| --- | --- | --- | --- |
| construct | Title | *Work That Outlives the Window* | a slogan in place of the construct's name |
| construct | Description | *A scope of work, not a window: the log records, and the page decides.* | a figure of speech, and it promises nothing a new reader can use |
| construct | Summary | *Arcs, orders and samples sit together here until the close gate passes.* | it opens with a book word (arc) that nothing explains, and it never says why you would read on |
| Concept page | Title | *Ship at warp speed.* | a slogan and a figure of speech, and it names no gain a reader can check |
| Concept page | Description | *One plane, zero plumbing, infinite scale.* | figures of speech, and it never says what the thing is |
| Concept page | Summary | *Four domains and twelve subdomains, each a node with its own seats.* | it opens with a count, and two book words (node, seat) that nothing explains |
| overview | Title | *Agents, reimagined.* | a slogan, and it names no gain a reader can check |
| overview | Description | *The agent wears the lens, and the workspace wears the window.* | a figure of speech, and a book word (lens) that nothing explains |
| overview | Summary | *Seven nodes share one window, and every seat has the same shape.* | it opens with a count, and two book words (node, seat) that nothing explains |
| approach | Title | *Say It Straight* | a slogan in place of the page's name |
| approach | Description | *N116 pays one cycle: R2 ships the loop, and every seat follows.* | project shorthand and a figure of speech, and it never names the decision |
| approach | Summary | *Nine arcs rewrite every seat's opening before the release.* | it opens with a count, and two book words (arc, seat) that nothing explains |
| report | Title | *Proof or It Did Not Happen* | a slogan in place of the report's name and subject |
| report | Description | *Where the rubber meets the road for every promise.* | a figure of speech, and it asks no question |
| report | Summary | *72 of the 119 behaviours are proven at their tier.* | it opens with a count, and two book words (behaviour, tier) that nothing explains |

**Before you save a masthead, check it in this order.**

1. The Summary's first sentence says what the page is about in everyday words. On a report, it
   says what was counted; on an approach, what changes.
2. Its second sentence says why, or when, you would read the page.
3. No book word appears in any level unless the same sentence explains it, and on an approach no
   project shorthand either.
4. No level carries a number. A report's counts are in its Description, and the workstream number that
   opens an approach's `h1` is not part of its Title.
5. The Description is one plain sentence. On a report it is a question that names the repository by its
   folder name, on an approach it names the decision the page plans, on a preview it names what you
   are asked to decide, and on the foundation's Concept page it
   is the punchline's, word for word (`RULE.DEVEX.WORKSPACE.143` · MUST · check:doc-check).
6. Read the three levels aloud once, and rewrite any sentence you stumble on.

### The templates sit beside the chapters, in `templates/`

**A page is either written or drawn from data** (`RULE.DEVEX.WORKSPACE.719` · MUST · skill:spn-devex/build). Written words are Markdown checked against a template. A data page has neither: its page kind lists data sections, each reading typed records through a known dataset's reader, so a figure is never typed twice, and the agent writes the records and never the page. The Insights page kinds, `INSIGHTS_HOME`, `INSIGHTS_DASHBOARD`, `INSIGHTS_REPORT`, `INSIGHTS_RUN` and `INSIGHTS_SEARCH`, are data pages, and their fill-in templates do not exist (`RULE.DEVEX.WORKSPACE.720` · MUST · skill:spn-devex/build). The one written piece on an Insights page is its optional note, itself a record; a custom page of an Insights site stays Markdown.

Every page somebody writes by hand is copied from a template, and the templates live in the docs domain's own `templates/` folder — beside the chapters that state their rules. **A template holds a page's shape — its sections, its slots and the two lines that load the shared stylesheet and script — and no rule**, so a rule is stated in one place only. **A seat may hold that one folder that is not documents.** It is unnumbered, because you consult a template rather than reading the set in order, and it is excluded from the document checks **by the folder rather than per file**: a per-file exemption is a hole, and a named folder is a rule. **Each template names the chapter sections that govern it**, at the top of the file; a change to a template's shape is edited in the template, and `restates files check` reports a plugin copy that has fallen behind it.

**The plugins carry a copy built from these templates, never one edited on its own** (`RULE.DEVEX.WORKSPACE.490` · MUST · check:doc-check). The agent copies a page from the plugin's `refs/devex/workspace/docs/templates/`, because a partner holds the plugins and not the book. So the plugins' build copies every file of the book's templates folder into that one, and a template is changed in the book and nowhere else. The folder's own `index.md`, which records each template's hash, stays in the book: the plugin's copy keeps its own `README.md` instead.

| Folder | Holds | Shapes |
| --- | --- | --- |
| `templates/docs/seats/` | `construct-seat-template.md` · `schema-template.sql` | what an author writes *inside* a seat: the markdown a construct page is produced from, and the authoritative data model |
| `templates/workstream/` | `arc-record-template.md` · `order-template.md` · `handover-template.md` · `plan-template.md` | the workstream's own files. **The approach document is here because an argument is a workstream's**, never a repository's |
| `templates/plugin/` | `skill-template.md` · `agent-template.md` · `lens-template.md` · `ref-template.md` · `hook-template.ts` | the agent's own files — hand-written too, and a kind with no template gets written from the last one its author happened to see |

**The plugin and the CLI carry different sets, because they answer different moments.** `docs/pages/` and `docs/seats/` ship in both, since the agent copies one to write a page and `repo create` emits a started Concept page. `workstream/`, `surface/` and `plugin/` ship in the plugin alone: the CLI creates a workstream folder with `mkdir` and owes no shape, and it never writes a skill. The copies are stamped with the book's hash and exported on release, so a release whose copies disagree with the source fails rather than publishing drift.

**A scaffold beats a template, a template beats a document, and a document beats a conversation.** Where the CLI creates a file, that scaffold *is* the template and none is kept in the book — a seat face, a behaviour file, a capability chapter and the glossary are all made that way.

**The seat files behind the pages**: the Concept page is drawn from `CONCEPT.md`, and its sections follow `concept-template.md`. A construct and an overview page are records the docs site's refresh writes from their seat files, a guide is a record the guides site draws, and a site's menu and home page stand in for an index; an arc's page and any other hand page start from `docs page add arc` or `docs page add page`. `construct-seat-template.md` is the seat file an author actually writes, and `capability-template.md` one capability chapter. **The Concept page has no link in the masthead's first line** (`RULE.DEVEX.WORKSPACE.220` · MUST · check:corpus): it is the root, so no page sits above it for a link to lead back to.

**A surface preview is one file, the surface page template in `templates/surface/`, for reviewing a site's or an app's pages, and only once the app's design language exists** (`RULE.DEVEX.WORKSPACE.534` · GUIDE). Reach for it when the developer asks to review the pages of a surface, and never before the design language the pages follow is written; until then the review is of the design language, on the arc's page. **The page holds a bar, the frame and the page's markup and nothing else**: the bar has the page's title, then the Case switch as labelled tabs where the page is a whole screen with cases, then the width switch (Desktop, Tablet, Phone), the mode switch (Light, Dark) and Notes, off by default, as icon buttons, and pads its sides by `--sds-page-pad`; the frame takes the stage's full width with the device's width scaled to fit; the markup stands in one `<template>` for each case, device and mode rendered, named `page-<MODE>-<DEVICE>` for the default case and `page-<CASE>-<MODE>-<DEVICE>` for each other, which is what `spnutils apps surface render` prints or the body of a copy of a running page, with no wrapper, aside or attribute added. The notes stand outside the page in `<script type="application/json" id="sample-notes">`, a list, or on a page with cases an object holding a list for each case, and a `#<id>` in the address scrolls the frame to that element. The markup is the work's own, so the sample rule (`RULE.DEVEX.WORKSPACE.267` · MUST · check:workstream-state) holds for it. **The page names the design system and the app's stylesheet in two metas, and the shared script builds the frame's document**: the `surface-ds` meta names the version of the design system the markup was drawn with, the `surface-app-css` meta names the app's stylesheet by a relative path, or is empty for Surface's own look, and the script links `design-system.css` from the published `assets/docs/<docs version>/design-system.css`, the folder it was served from, links the app's stylesheet, sets `data-mode` from the Light and Dark switch and sizes the frame by the width switch; the switches set the frame's own document directly, so no message and no meta in the markup is needed. `spn-devex docs check` refuses a surface page without the template, the two metas or the bar. **The frame's document, the metas, the template names and the notes list change only with a new stylesheet version**. **A group of previews reviews the app's top navigation and footer once**, in its layout sample `00-layout` with the menus open and the phone drawer; every other page shows its own content only.

**A template's placeholders are short names in capitals, each explained once, in a comment at the top of the file** (`<!-- Placeholders: {{NAME}} … -->`), and the same value takes the same name everywhere on a page: `{{NAME}}` is the page's short name, at most three words, in the `<title>`, the outline's title, the eyebrow's last segment and the index entry; `{{TITLE}}` is the heading, in the `<h1>` alone; `{{UP-HREF}}` (and `{{HUB-HREF}}` on a construct page) are the links of the eyebrow's first line, the breadcrumb. A placeholder inside example content shows the shape of a row and stays. The block's optional `name` holds the short name where `title` is longer; the page writer fills `{{NAME}}` from `name`, and from `title` where there is none, and refuses a `name` of more than three words (`RULE.DEVEX.WORKSPACE.517` · MUST · check:doc-check). **The rules every page kind shares are stated once, in the chapter, and no template repeats them**: headings carry no count and are never links, numbers are for file names, the book's own words are translated, and a card is a title, a description and a *Read more*. **The book's own words are translated on every page a newcomer reads**: say *the agent's viewpoint*, and note once that the book calls it a lens. A word a first-time reader cannot guess is explained where it first appears, or replaced by the plain word. A count is never an explanation: *the eight phases* tells a newcomer nothing, so say what the phases are. A door is a *Read …* line under the text, naming what it opens in the words the heading already carries — *Read Agent →*. A card that carries an action — a link or a button — keeps it at the card's bottom edge: the cards of one row are as tall as the tallest, so the actions line up however long the text above each one is.

**They do not share a lifecycle** (`RULE.DEVEX.WORKSPACE.088` · GUIDE). Two describe a moment; one renders something live.

| Kind | Produced | Its relation to today |
| --- | --- | --- |
| **Report** — a measurement | on demand | none. A report of last month is a correct report of last month, and the next run supersedes it |
| **Approach** — an argument | on demand, when a design is argued | none is a defect. **Ahead** leads the code as a concept does, **level** means it landed, **behind** is a correct record of then |
| **Overview** — a face | **maintained.** A workstream changing the model owes it | it **tracks its seat**. Drift from `CONCEPT.md` is a defect, and `coherence.py` reads it |

**An instruction is recorded before it is executed — MUST.** The developer instructs and corrects while the work runs, and each one is written down before it is acted on. An instruction becomes a step row in the arc that owns it. A correction becomes a log line and a rewrite of the row it corrects. A question nobody can answer alone becomes an `Open` card, argued in the page rather than in chat. A session's context ends with the session, so anything held only there is work nobody can pick up.

**A row's state says what it reached while the work runs**, so the developer can see what they asked for
that has not happened yet. It is a field of the row in the arc's `state.json`, written only by the
`spn-devex workstream` commands (`RULE.DEVEX.WORKSPACE.249` · GUIDE):

| `state` | Means |
| --- | --- |
| `waiting` | the row is written down, and what it waits on has not landed |
| `ready` | nothing it waits on is left, and nobody has started it |
| `running` | somebody is on it now; the arc's log says since when |
| `stopped` | somebody began the row and put it down; the log says what was done and what is unsafe to touch |
| `landed` | the change is in the repository that owns it, with its commits and its proof |
| `carried` | the work moved to another workstream, which the row names |
| `deferred` | the work is parked on purpose, with the event that brings it back |

**A row with rows under it takes its state from them**, and never has one written. A row that waits on a
card names it in `blockedBy` (`q<n>`), and it is not ready while that card is open.

The last three are what the close sweep asks of every row, and a waiting, ready, running or stopped row
refuses the close. **`carried` means the work LEAVES this workstream**, so it names a successor scope that can receive it — another workstream, in `open/` or `backlog/`. A row pointing at a later arc of its own workstream is **sequencing**, not a carry, and it resolves through that arc: landed once the arc lands, pending while it has not. **The close refuses a stopped row**, and that is the one place it differs from deferred: a deferred row was parked before anything was touched, and a stopped one was not. You finish the work and mark the row landed, or you split it in two — the half that reached its node becomes a landed row, and the half that did not becomes a second row, carried or deferred.

**Carry the face and the arguments inside the workstream that changes them**, rather than tidying them afterwards. A workstream runs concept → docs → code, so the model moves first and the face moves with it. Leave the face to a later pass and the Concept page states a model the code has already left. Expansion is earned the same way. Where implementing a workstream shows a section is too big to review in place, the face gains one then — that is when somebody has read it at depth.

**Never rewrite an argument to read as though it had always argued the current shape.** That destroys the only record of what was weighed. A face is the opposite — drifting from its seat is exactly how it goes wrong.

**The outline is fixed for an argument and borrowed for an explanation.**

| | Outline | Carries `Open` / `Deferred`? |
| --- | --- | --- |
| **Approach** | **fixed** — an opening paragraph, then `Why` → `What` → `How` → `Plan` → `Open` → `Deferred`, nothing else, in that order. There is no `Terms` section: a word the reader may not know is explained in brackets where it first appears | yes — they are the argument's organs |
| **Overview** | **borrowed** — the headings of what it expands, in that thing's order | **no** — a question found while writing one is an approach waiting to be offered, or a register row |

**An overview never invents a heading its source does not have.** Lining the two outlines up is what proves it expanded rather than restated. **A settled approach legitimately lacks `Open`** — the design closed — so a missing `Open` is not a routing signal. The skeleton is: **`Why` + `What` + `How` present means it argues.**

**Depth is decided by where else the detail lives** — the kinds are not *more* and *less* detailed, they are detailed in different places.

| | Compresses | Expands |
| --- | --- | --- |
| **Overview** | everything — the source carries the depth | nothing; reaching the source's depth makes it the second copy the pocket forbids |
| **Approach** | the **mechanics** — concepts and boundaries, never an inventory of rules the chapters own | the **reasoning** — options weighed, costs accepted, the preview that made a choice judgeable |

A register row records what was decided and what it was weighed against, in one line each; the card's full reasoning stays with the closed workstream. That is why an approach carries its reasoning in full, and why `Open` cards run deeper than the body around them.

**An approach page is written for the developer who decides** (`RULE.DEVEX.WORKSPACE.225` · MUST · check:doc-check). Your own material stays in the arc and its notes: how you checked a fact, what you first proposed in chat, the names of your scripts and note files, and full lists of files or names. **A fact has one home** (`RULE.DEVEX.WORKSPACE.223` · GUIDE): the page states it once, and where a preview holds the detail the page gives two or three sentences and the link. `refs/devex/workspace/workstream.md` § *The approach page stays current* states both rules in full.

**The suffix names the kind, and the set is closed** (`RULE.DEVEX.WORKSPACE.103` · MUST · check:doc-check). It is `-overview.html`, `-construct.html`, `-approach.html`, `-report.html`, `-preview.html` and `-guide.html`, and nothing else. A suffix equals the metadata block's `variant`. The index of artifacts is named `index.html`, with no suffix, and its variant is `index`. The routing test is one question: *were options weighed and one chosen?* Yes → `-approach`. No → `-overview`. A document with no options, no recommendation and no accepted cost is an overview whichever folder holds it.

- **The overview set is the Concept page, one page per domain, and one more for every further reading path** (`RULE.DEVEX.WORKSPACE.154` · GUIDE). A reading path is a run of constructs somebody reads in order to decide one thing. **The first page in a domain is owed; every one after it is earned** — a Concept page with nothing beneath it dead-ends at the first click, so the middle rung exists wherever a domain has construct pages at all. `concept-overview.html` is the concept's readable HTML face, the Concept page, one per repository; `concept-<domain>-overview.html` is a domain's own face: it gives each of that domain's topics a section of its own, which summarizes the construct and ends in one door to its construct page, and it carries the domain's generated glossary (§ What an overview and the Concept page hold, section by section).
- **Every construct the pocket holds is linked from the Concept page — MUST.** Prove it by listing both sets and diffing them, never by scanning the page. A Concept page section standing over no construct is a **declared gap**, which is the honest kind and what the next workstream picks up; a construct the Concept page does not link is an orphan.
- **Keep reports under their own name** in `reports/`, as `<kind>-report.html`. What a report is — its report types, its header, its five sections and who decides what it finds — is the foundation's construct *The Report*, and the `report` skill carries how to write one. **There are five report types and the set is closed**: four measure a repository and one measures a run. `progress` says how far the repository has got, how much is written, built and proved, per domain, per app, per package and for the repository, and never lists a row (`RULE.DEVEX.WORKSPACE.191` · MUST · skill:spn-devex/report); its numbers come from `spn-devex coverage measure <repo> --json`, the plugin's command for that measurement today. `setup` asks whether the repository is set up the way the standard says, and never reports a finding another report owns. `code` finds where the source departs from the stack's standards, and `docs` where the corpus departs from the docs standards. The fifth, the Test run page, says what one run of the tests did and why anything failed, from the run's own files, and has no source page. There is no Coverage, Audit or Tests report. A repository also has a dashboard at `/repos/<repo>/`, whose Standards section only groups the Setup, Code and Docs tiles and is no report (`RULE.DEVEX.WORKSPACE.717` · MUST · skill:spn-devex/report). A `MANUAL` row, proved by a person following the repository's browser guide, counts in none of the progress numbers; the report lists it in one Findings line and a Records group, *Proved by hand*. Each one is replaced in place by the next report of its kind, so a pocket never holds six setup reports nobody will re-read. A report kept because the moment mattered — an incident, or what one release carried — is dated in its filename and never overwritten, and a new kind is a decision entry rather than a new filename. **A report is written by the agent and not produced by a command**: it reads the repository and fills the template, which is how it can name a fault no check could. **A report is written or refreshed only when somebody asks for it** (`RULE.DEVEX.WORKSPACE.212` · MUST · check:doc-check): a release, a close or a finished run is not a reason, and stamping the rows stays part of every run. **A report fixes nothing itself**: the agent opens an arc for the records it may close and a question card for each the developer decides. **A report is never published unless the developer asks** (`RULE.DEVEX.WORKSPACE.117` · MUST · check:publish); it is handed over as a full path. **A source a seat cites is not the pocket's to hold**, and one sentence decides it: **nothing in a pocket may be depended on.** A pocket once carried a `resources/` folder for *what a document was written from* — and every such file was a file some seat needed, so every one was a seat depending on a pocket. It is gone, and a fact a seat needs lives in a seat: the node's *why* in `01-purpose/`, what consuming it observably does in `03-behaviors/`, its *how* in the guide site. The same sentence keeps the templates with the chapters whose rules they restate, and `schema.sql` in the capabilities seat beside the `data-model.md` it is the authoritative form of (`Q88`).
- **Nothing here is validated against current state.** An artifact records a moment, so a checker that flags one for disagreeing with today's tree has misread what it is looking at.

**An approach document is never kept in step with code.** It argues at a moment, so three relations are all legitimate: **ahead**, **level**, and **behind**. **Ahead** is arguing something not built yet — early iteration, leading the code as a concept does. **Behind** is a correct record of what was argued then. A design can reach an empty `Open` long before a line exists, and is complete at that point. **The defect is a silent rewrite** — editing one to read as though it always argued the current shape destroys the only record of what was weighed and rejected. Flag the contradiction; leave the artifact as the moment it was.

### What an overview and the Concept page hold, section by section

**An overview is written for somebody new, and that includes the Concept page.** It assumes no earlier
reading. It says at the start who it is for and what the reader can do after reading it, explains
each word on first use in words the reader already has, and tells a first-time reader what to
unlearn.

**A domain's icon and hue are picked by what the domain is about** (`RULE.DEVEX.WORKSPACE.817` · MUST · skill:spn-devex/build). The icon shows the domain's subject, sibling domains take different hues and icons, red, orange and gold mark only a subject of risk or failure, and a mark once picked stays: adding, removing or reordering a domain never changes another's.

**A domain overview runs in one order**:

1. **Overview** — the reading path in a paragraph, and what you can decide after reading it.
2. **One section per topic, in reading order.** Its heading carries the topic's name in full, never
   its number. It holds a summary you can decide from — what the topic is, what it fixes, what you
   would decide there — then a *Helps you decide* line naming that decision to the reader in the
   active voice, drawn on the site as a neutral callout before the door, then one door: a *Read …*
   line that opens the construct page, named by the words the heading carries. The *Helps you decide*
   line is not a door.
3. **The rules the path shares**, only where a rule is decided on one page and relied on by the
   others: one item cell per rule — the rule in one sentence, why it holds, and where it is decided
   and relied on as facts — then the check that enforces it.
4. **Shared rules** — a domain overview carries no Glossary section: the words are in each topic's `Terms` table and in the site's one Glossary.

An overview closes on its last section and has no Next section: a neighbouring domain the reader needs is linked in the overview's own text. It has no status and no cards.

A domain overview and a construct page carry no *What people can do* or *Next* section. The menu's *Behaviors* entry under each domain and the site's one *Glossary* under *Reference* carry both links (rule RULE.DEVEX.WORKSPACE.632 · MUST · check:doc-check).

**The Concept page is the concept at reading depth.** Its Overview takes each promise the Summary makes, one
subsection each. The concept's narrative sections follow as they are, each with its figure. Then one
section per domain, then Glossary, then Where to go next.

- **A domain section explains the domain before it hands out any tile** — what the domain is, why it
  divides as it does and who reads it — with a figure where seeing is faster. Tiles alone are not a
  section.
- **Each subdomain carries a *How to read it* line for a first-time reader**: the one thing to know or
  unlearn before choosing, then for each reading path what it covers, when you read it and what you
  can decide after it. A subdomain with one reading path ends in one door under its text; one with
  several ends in one tile per path.
- **A Concept page's Glossary is written by hand, one item cell per term: the term in bold, then what it
  means.** The term links to the page that defines it. There is no *Contract term* fact; the site's one generated
  Glossary, with its contract terms, is built from the topics' `Terms` tables (`RULE.DEVEX.WORKSPACE.150` · GUIDE).

**Every page walks up one step, by the breadcrumb, which is the masthead's first line** (`RULE.DEVEX.WORKSPACE.232` · MUST · check:corpus).
Each level above the page is a link, the page's own name is plain, and ` · ` stands between the levels; there is no separate back-link line above the masthead. The top of a chain has no link. A construct page goes back to its overview: where a domain has more than one
overview, the one that links forward to it, and where it has one, that one. An overview, a guide, a report
and an index go back to the Concept page. A preview goes back to its approach page, at the subsection it serves. The
Concept page is the top of a repository's chain and an approach page is the top of a workstream's, so neither carries
a link in its first line. In its back link and its previous and next doors, a markdown file opens a markdown file and a page opens a
page; a link inside the content, *Where to go next* included, may open a markdown file, a sample or a preview.

**A preview shows, and an approach page argues** (`RULE.DEVEX.WORKSPACE.233` · MUST · check:doc-check). A preview's
sections are *Overview*, *Today*, *Proposed* and *Where it lands*, and an *Open* only for the questions it
raises: the same cards as the approach page's, rendered from the same records by the `open` block
(`RULE.DEVEX.WORKSPACE.253` · MUST · check:split-plan). In a workstream of the older format an arc has one page, `notes/<arc>/arc.html` (`RULE.DEVEX.WORKSPACE.254` · MUST · check:workstream-owner). *Overview* says what
the reader is asked to decide, what to look at first and what is not final. *Today* shows the thing as it is.
*Proposed* shows it as it will be, with its options side by side where a decision is still open. It opens
with *Shape*, which holds no code, and then holds one section for each layer set that changes, *Server*,
*Web*, *Surface*, *Plugins* and *Estate*, each with its layers and, inside a layer, one subsection for each
module; a layer that does not change has no section and no line. Each layer section carries a `data-layer`
mark. Each part is its title, one or two sentences of description, then its block or figure and nothing after it: no For and Layer line, no Reads line. A part shows a new file whole and a change as today's code
beside the proposed.
*Plugins* shows a change to the agent's own mechanics as journeys and outcomes, never as code. It is drawn
from the sheet's entries: an outline in the order they connect, and a code block only for an entry marked
`judged`, shown as the patch the sheet keeps for it. A section about a path, who speaks to whom, or the parts
of one thing carries its figure. *Where it
lands* shows the files that change as one folder tree for each repository, with the repository's Docs, the
book pages and the repository's own pages that explain the change, inside its tree, then *What proves it*,
which lists each repository in the order of the trees with its tiers, tests and case ids, and *How it ships*,
with a link to the approach page's own `How`. The
reasoning stays on the approach page, so a preview carries no `Why`, `What` or `How`. A preview never frames a
sample file: it shows a thing with the page's own blocks, and links a real file in the arc's `samples/`
folder. Its masthead names its arc, as a badge after the type that links the arc's row, then the arc's
*Progress* as a bar and `N of M landed` once the arc has a sheet, and shows one status, labelled *Status*: the arc's, `PROPOSED` until the design is decided, both written by the arc's commands
(`RULE.DEVEX.WORKSPACE.266` · MUST · check:workstream-state). A sample is the
work's own file, never a page built with the page template; only a sample of a book page the work produces
carries a masthead, its `Type` naming the page kind or its name the template it copies (`RULE.DEVEX.WORKSPACE.267` · MUST · check:workstream-state).

**A proposal shown in chat is laid out by a preview's layers, and its flow shows its steps**
(`RULE.DEVEX.WORKSPACE.504` · MUST · skill:spn-devex/ideate). The agent answers a request for a proposal in the order
the preview will read: *Shape* first, then the layers that change (*Server* by module, *Web*, *Surface*, *Plugins*,
*Estate*). Each block names its file, shows today's code beside the proposed, and ends with where its names and values
come from. A flow is drawn as a figure with its steps, one line for each actor's turn, and is never told as prose alone.

**A change agreed on an arc reaches that arc's preview before any handover**
(`RULE.DEVEX.WORKSPACE.505` · MUST · skill:spn-devex/ideate). When a change is settled in discussion, the agent applies
it to the arc's preview first, then writes any handover or asks for a new window. A handover names what the preview
shows, so a new window starts from a page that is true; a saved note the preview does not carry is not enough.

**`Where it lands` is one folder tree for each repository** (`RULE.DEVEX.WORKSPACE.238` · MUST · check:doc-check). The
section is grouped by repository, in the order the work runs, and a repository's Docs, the book pages and the
repository's own pages that explain the change, sit inside its tree. It is never a table of file paths. One line
names the repository and says what happens there. Then the repository is one `TREE` block: one folder or file
on each line, never two columns of entries, and a note in one column on the right that reads `new` or
`changed` and then says what the change is. A folder with no note only holds what is under it. A deep path is
drawn as folders on their own lines, so the note column stays near the names. A preview that is still proposed
draws the folders and the files that are certain, and says which are not known yet. Each file is one line,
taken from the sheet's entries; a change to a file shows as a block only where its entry is marked `judged`,
and a rename, a copy or a generated file stays that one line. The tree is always drawn.
The section is a mix of blocks whose first job is to show the changes. After a repository's tree come the
blocks that show its changes, such as a diff of one file, code, JSON or a figure. A code block that shows one
file, or a part of one, stands in a `FILE` frame with the path from the repository's root as its title
(`RULE.DEVEX.WORKSPACE.256` · GUIDE). You add one only where the note beside the entry is not enough to judge the change.
A table never lists the changes.

**Code shown on a page follows its stack's own standards** (`RULE.DEVEX.WORKSPACE.235` · MUST · short). A code
block in a preview or on an approach page is read as code and copied as code, so it follows the naming and
code chapters of the stack it belongs to. Before you write one, load that stack's naming and code references:
for TypeScript, `refs/support/apps/providers/ts/02-naming.md` and `05-code.md` in the `spn-apps` plugin. A
page in a workstream belongs to no stack, so nothing else loads them. A support interface in a sample names
no platform word.

**A code block is written plain, and tagged with its language** (`RULE.DEVEX.WORKSPACE.237` · GUIDE). A
page's file holds `<pre data-lang="ts">` with the code inside it, and no `<span>` or colour class. The shared
script colours the block when the page opens, from that tag. A block with no language is `<pre>` with no tag.

**The rail is built from the markup.** Every `<section id>` becomes an entry, named from its `h2` up
to the em dash, and every `<h3 id>` inside it an entry under it, named the same way: *SEQUENCE — steps in
order* is *SEQUENCE* in the rail, and the heading on the page keeps the rest (RULE.DEVEX.WORKSPACE.231,
styles `1.2.0`). **So every heading is a short name with no dash, and never a sentence**
(`RULE.DEVEX.WORKSPACE.518` · MUST · check:doc-check): at most four words, where a term of the book's registers or a
name in code counts as one word, and five words or more are refused. What would have followed a dash is the
description under the heading, the section's first line: *Candidate*, then *the candidate, and what it keeps*. A
heading that was a sentence takes a name from the section's own words, and the sentence moves under it. Join two
parts with *and* or *or*, never a comma (*Export and erasure*, not *Export, erasure*); a contrast may keep its comma
(*Steps, not rules*). A heading with no `id` never reaches
the rail, which is why a template ships every section and subsection with one. **The side gutter is
`8px` on every page, at every width, except a report at phone width (`40rem` and below), which takes
`16px`.**

**On a Concept page and an overview, the description under a heading is a plain phrase a newcomer reads in one pass** (`RULE.DEVEX.WORKSPACE.561` · GUIDE). These pages are where a reader starts, so *the one fact* under *Kind and shape* becomes *the one choice every other rule follows from*. The heading stays short, because the rail shows only the heading; the description has no word limit and keeps every term.

**A heading inside a page is in sentence case, and its description runs on in lowercase** (`RULE.DEVEX.WORKSPACE.562` · GUIDE): *Shared rules*, never *Shared Rules*. A construct's, a product's or a command's own name keeps the capitals it was given: *Module Contract Chain*. A chapter's or a page's own title keeps the book's title case.

### Every page links one shared stylesheet, in one version

**Every page links one shared stylesheet and one shared script as its base, and holds no copy of
them** (`RULE.DEVEX.WORKSPACE.214` · MUST · check:doc-check). The stylesheet is `docs-language.css`, and the script is
`docs-page.js`. Between them they carry the colours in both themes, the outline rail, the fold, the
badges and the link on each heading. A page that holds a copy of its styles keeps the faults of the
day it was written. With one shared file, a fault is fixed once, for every page that links the file.

**A stored page links one version by its address, in two lines, and each line carries that version's
hash** (`RULE.DEVEX.WORKSPACE.319` · MUST · check:doc-check). A stored page is one that sits in a repository or in a
workstream's folder. The stylesheet's line sits at the top of the page, and the script's line sits at
its end.

```html
<link rel="stylesheet" href="https://saasplane.github.io/spn-claude-marketplace/assets/docs/1.1.0/sds-docs.css" integrity="sha384-yVin2c2S1m8ldTQTtUJPqJBz8TY812j71qdtCLQqnZxqasj30NzrXSCrlc9+U+2F" crossorigin="anonymous">
<script src="https://saasplane.github.io/spn-claude-marketplace/assets/docs/1.1.0/sds-docs.js" integrity="sha384-yckWCAT0ixCn5/9TM1odr+EIGga8NIDh2ybNOXFNW6s4JXUhIjCA/s24ZLhF6jSr" crossorigin="anonymous"></script>
```

**The hash is how a browser knows a file is the one that was cut.** `integrity` holds the SHA-384 of
the file as its version was cut, so a browser refuses a file overwritten under that version, and
`crossorigin="anonymous"` lets it check a file from another address. `docs styles cut` records each new
version's hashes in the plugin's `integrity.json`, and a recorded hash never changes. A command that
writes a page writes the hash beside the version and refuses a version the table lacks; `docs styles
repoint` moves the hash with the version. A line with no hash still loads, and the code scan reports it.

- **A page may add a style of its own, for a case the shared stylesheet does not cover.** The shared
  classes come first. The page's own `<style>` block sits after the stylesheet's line, and a class it
  defines itself takes no `sds-` prefix, and never a utility's name. What several pages need goes
  into `docs-language` in a later version. The check on a page refuses a link to a version that nobody cut.
- **A callout takes a status class, and it may hold a heading and a table.** The callout is
  `sds-pull`, and the heading and the table take its status's colour. A declared gap in a Concept page is such
  a callout, with `sds-warning`.
- **The built file holds one standard set of utilities, and no other.** The set covers layout,
  spacing, size, type, borders, corners and overflow, and the colours of our tokens, such as `flex`,
  `gap-4`, `mt-2`, `text-sm`, `text-faint` and `bg-accent-soft`. Use a named class first, and a
  utility only where no class fits. A utility outside the set has no effect on a page.
- **A version is a folder that never changes.** `docs styles cut <version>` writes it, with a `fonts/`
  folder beside the stylesheet and the scripts, and it refuses a version that exists. The pages read in
  Geist and Geist Mono (`RULE.DEVEX.WORKSPACE.214` · MUST · check:doc-check): `docs-language.css` declares `@font-face` for `DSDefaultText`
  and `DSDefaultCode`, the design system's own names, on the two files in `fonts/`, by urls relative to the
  stylesheet, and each keeps the system stack after it, so a page whose fonts did not load still reads. The
  stylesheet reads the design system's token names (`RULE.DEVEX.WORKSPACE.524` · MUST · check:doc-check): its colours, corners and type read the tokens (`--surface-*`, `--fg`, `--fg-quiet`,
  `--border`, `--radius`, `--font-text`, `--font-code`), which `docs styles cut` copies from a pinned design-system
  version; a page or a section that sets `--seed-primary` gets a whole palette, and `data-mode` on the page
  sets dark. A bundled copy of a page
  carries no font file. A change to the styles is a new version, and
  `docs styles repoint <version> <folder>` moves every page under a folder to it.
- **That address is the one hosted address a page may hold.** Every link from one page to another
  stays relative.
- **A stored page needs the network once.** Your browser fetches the shared files the first time you
  open a page of that version.

**A published page carries its version's styles inside it — MUST** (decision
RULE.DEVEX.WORKSPACE.215). The publishing host does not load a stylesheet from the version's address,
so a published page that links out arrives with no styling. `docs styles bundle <page>` writes a copy
beside the page, named `<page>.bundled.html`, with the stylesheet and the script inside it. You
publish the copy, and the stored page keeps its two lines. The check before a publish refuses a page
that links a stylesheet from outside, and it names the command. **A page that somebody reads with no
network is bundled the same way**, so send the bundled copy to a reader who is offline.

**Every class and every token of ours opens with `sds-`** (`RULE.DEVEX.WORKSPACE.216` · GUIDE).
One search for `sds-` finds every name of ours in a page, and no name of ours meets a Tailwind
utility. A name is a whole word: `sds-key`, never `sds-k`. A state that a script sets opens with
`is-` or `has-`, such as `sds-is-current`. A result takes a status word. So the Description is
`p.sds-subtitle`, the Summary is `p.sds-standfirst`, an open card is `div.sds-open`, and a decided
card is `div.sds-card`. `blocks.md` lists every class.

**A status is a set of classes of its own, and never a tone of the palette** (decision
RULE.DEVEX.WORKSPACE.217). The statuses are `sds-info`, `sds-success`, `sds-warning` and `sds-error`,
and one of them on a badge or a callout says how a thing stands. The palette's tones are blue,
green, amber, red, violet, cyan, pink, olive, orange and grey. They are for a drawing or a chart,
each is one class such as `sds-tone-violet`, and a tone carries no meaning. A
chart takes its series from violet, cyan, pink and olive first, so that a red line is not read as an
error. **No page declares a token of its own.** A repository that needs other colours asks for a
version of the stylesheet that has them.

### Steward, never manufacture

**Coverage never forces an artifact into existence** (decision DEC.DEVEX.WORKSPACE.104). A concept section with no overview and no approach document has not needed one yet — a fact worth reading, not a gap worth filling. Four obligations, none of which generate content:

| Obligation | Fires when | Do |
| --- | --- | --- |
| **Offer** | options were weighed and one chosen — in conversation or in a commit | name the reasoning and offer to record it; never write one unasked |
| **Suggest** | overviews begin citing one another | offer the concept a section-by-section expansion |
| **Steward** | any artifact lands or moves | the index row, the status chip, the home link, the pointer up from the owning node |
| **Flag** | `CONCEPT.md` moves under a document that argued the old shape | report the contradiction, and stop |

**A contradiction is a decision entry naming which one is wrong, never a silent edit in either direction.** The offer trigger stays tight on purpose: *a design was discussed* is too loose and rebuilds slot-filling in a softer form. **Options weighed, one chosen** is the bar.

## Blocks and figures — what a page is made of

**A page is produced, never authored.** You write a **seat file in markdown** and `docs page write` renders it. You never name a block, never write a class, and never paste HTML into a seat file. The renderer reads ordinary markdown components and gives each one its form: a table becomes a card, a fenced block with a language becomes a code block tagged with that language, which the shared script colours when the page opens, a blockquote becomes the `MUST` callout, a numbered list becomes an ordered list, a ```` ```dg ```` fence becomes a drawn figure.

**A table cell that holds an item reads in three levels on a Concept page, an overview, a construct, an approach page and a preview** (`RULE.DEVEX.WORKSPACE.259` · MUST · check:doc-check). The title is the cell's first paragraph, in bold where it is words; the line that says what it is or does is the paragraph under it; the facts are one line of `Key: value` pairs separated by middots, in `<span class="sds-small">`. A level with nothing to say is left out, and so is a fact whose value is a dash. **A table keeps a column only where a reader compares down it** — a status, a count, a version, a weight, and a contract term beside the word a person uses for it — and what nobody reads down becomes a level of the item's cell; `doc-check` names a column whose cells hold sentences, as a note. A table of one column takes the width it is given and wraps at a phone's width, where a wider table scrolls inside its box. A construct's seat file keeps its markdown columns, and `docs page` writes the cells: `Terms` is three columns, `Term` · `Contract term` · `Description`, with the contract term in code style, taking fixed shares of the width so a term never wraps (the term 22 in a hundred, the contract term 26, the meaning the rest; under `40rem` each row stacks as term, contract term, meaning, with the shared styles from `1.10.0`), `Binds` is `Rule · Weight` with what the rule decides under it, a Model's `Piece · The question it answers · Its terms` is one column with `Terms:` as a fact, and a Boundary's `Owns · Refuses · Who owns that instead` keeps Owns beside Refuses with `Owned by:` as a fact. Any other seat table keeps its columns, except a column after the first whose cells hold sentences, which `docs page` writes under the first column's title: the line where it is the only one, or a paragraph led by its column's name where several are. A column that lists code is never one of sentences. On a Concept page or an overview, written by hand, you apply the same rule to every table. Every piece of text sits in the element whose tone it reads in — a name in an `h4`, a bold lead or a cell's first paragraph, running text in a paragraph, a fact in `sds-small` — and a page never sets a colour on text. A report's tables follow its own sections.

**Markdown keeps its own grammar and HTML keeps the blocks.** A capability chapter stays markdown and is never produced as a page, so none of this reaches it. The split is stated in the book: `02-document.md` governs markdown, `05-pages.md` governs the page.

**A block is a visual insert, not a section shape.** Normal prose needs no block. Reach for one when the content is *not* a paragraph, a list or a table — a rule the reader must not skim, a picture, a fixed list of doors, a comparison. **The set is closed**: `MUST` · `CATALOG` · `COMPARISON` · `GLOSSARY` · `CODE` · `DIFF` · `TREE` · `PROSE` · `CARDS` · `NEXT`, plus the figure kinds below, and a new kind is a decision rather than an invention. Every block and every figure kind is written out, in the spelling you actually type, in [`blocks.md`](blocks.md) beside this file — read that before authoring a document with figures in it, and read a page template beside it. **Do not open the HTML blocks template**: it is the *rendered* reference a person opens. It is much larger than the markdown form, and most of it is markup and inline SVG that the renderer and the drawer produce for you (decision DEC.DEVEX.WORKSPACE.136). Every `dg` example in the markdown form is executed by the drawer's test suite, so an example you copy draws.

**A page is written in two passes, and every block has its rule** (`RULE.DEVEX.WORKSPACE.533` · MUST · skill:spn-devex/ideate), and the rule for every block is (`RULE.DEVEX.WORKSPACE.530` · MUST · check:doc-check). The check reads the saved file at every Stop and in `docs check`, so a page written any other way is checked too. Write the text first: the page kind's sections, and under each subsection its topic name, its claim and its content, in plain sentences. Then give each subsection the block that shows it best, from the choice table in [`blocks.md`](blocks.md), and write it in that block's markdown. The same file carries one rule for every block (when to reach for it, its parts, its limit, the check that holds it), and `doc-check` names, as a SOFT finding, a paragraph that lists items, sets today against after, gives steps as prose, crowds code names, or runs past its page kind's bound (`RULE.DEVEX.WORKSPACE.531` · MUST · check:doc-check): 60 and 120 words on a preview and an approach page, 120 and 200 on a Concept page, an overview, a guide, a report and a construct seat file. `CATALOG`, `CARDS`, `NEXT` and a `FILE` frame are fenced blocks (`RULE.DEVEX.WORKSPACE.532` · GUIDE), written out in `blocks.md`: a fence tagged `catalog`, `cards` or `next`, one line a tile, a door or a link, split on a space, a bar and a space, and a code fence whose tag carries `file=<path>`; a `sh` fence is a `COMMAND` frame.

### The figure kinds

Write the specification in a ```` ```dg ```` fence and the drawer computes every coordinate. **Never hand-write SVG for a kind that has a drawer.**

| Kind | Draw it when the reader must see | 
| --- | --- |
| `MAP` | the parts of one thing, where there is no inside and no order |
| `FLOWCHART` | a path one actor walks, with the shapes a flowchart has — a diamond is a choice |
| `SEQUENCE` | a path several actors walk together, when *who said it* is the fact |
| `ENTITIES` | data and how it relates |
| `TREE` · `CODE` · `FILE` · `DIFF` | a hierarchy · source · source that is one file, framed with its path · a change, in a `FILE` frame |
| `SYSTEM` | the architecture of something you build — a server module, a web module, an estate package |

### Drawing a `SYSTEM` figure for a module you are looking at

`SYSTEM` is a constrained `MAP` (`RULE.DEVEX.WORKSPACE.135` · GUIDE), and it is the kind you will reach for most when documenting a repository. Derive it from the source rather than from a template:

1. **The container is the module**, and its name is the module's own. Anything outside it is something the module talks to.
2. **Read `entry/` for the doors.** Each door is its own box — `api`, `cli`, `queue` — and each is met by whatever knocks on it. **Draw the doors the module actually has**: a module with only `api` gets one door, and pretending otherwise draws a fiction.
3. **Read `app/` for the middle layer** — `services` and `repositories`, with `entities` and `utils` beside them.
4. **The layer at the foot is what the module is given or publishes** — `config` (the environment it is started with) for a deployable, `contract` (the surface its siblings import) for a module inside one.
5. **Read the imports for the outward edges, and attribute each to its layer.** This is the load-bearing step, because which layer owns an edge is a claim about the code. A **repository reaches the database and nothing else** — a repository importing a file store is a finding, not a drawing. **Services** reaches the queue, the cache, transactions, the file store and sibling modules.
6. **Give each outside thing the shape of what it is**: a store is a cylinder, a cache a cylinder you can afford to lose, a queue a pipe, an object store a bucket, a client a window, a way in a chevron, a service a plain rectangle.
7. **Draw every starting point, and the edges that close a loop.** A system is entered from more than one place, and some flows come back.

**Worked examples**: `samples/prj-module-system.html` is one derived from real source; the blocks page carries server, web and estate drawn on identical geometry, which is the point of the kind.

### The geometry is checked, so do not tune it by eye

`checkFigures` in `spn-devex/hooks/lib/figures.ts` reads every figure on every produced page and reports what it finds. The numbers it holds you to: **24** between unconnected shapes and parallel connector runs · **56** where a connector joins two boxes · **16** padding, leaf and container alike · **36** minimum visible shaft · **8** of clear air between a label and any shape or arrow · a side offers **three** attachment points and a lone arrow takes the middle of its side.

**Hand-placed geometry does not survive these rules.** Drawing one `SYSTEM` figure by hand took more than twenty rounds against the check, and every fault was caught by a rule rather than by eye. Use a `dg` fence.

## Metadata

Every document opens with an invisible block holding **strict JSON**, marked `spn:doc`, followed by the title and a tag line rendered from it (`RULE.DEVEX.WORKSPACE.082` · MUST · check:corpus).

```markdown
<!-- spn:doc
{
  "id": "kebab-case-unique-id",
  "title": "Human Title",
  "lenses": ["ARCHITECT", "SERVER_DEV"],
  "status": "DONE",
  "description": "One sentence — used by agents to select this doc, and by indexes.",
  "keywords": ["five", "to", "ten", "selection", "terms"]
}
-->

# Human Title

`For: Architect · Backend developer` · `Status: ✅ DONE`
```

- `stages` is optional — only where a document belongs to one DevEx stage, such as a guide.
- **A construct's block keeps eight keys and no more**: `id`, `variant`, `title`, `description`, `lenses`, `status`, `dependsOn` and `summary`. `description` is the one plain sentence under the title, which a list, a card and a search row read too, and `summary` is the paragraph the page opens with.
- **There is no `part` and no `altitude`.** Everything else is derived: the **seat** from the path and the **kind** from the node's manifest. The voice is one (`RULE.DEVEX.WORKSPACE.096` · MUST · check:doc-check). The seat decides what a document carries, never its temperature.
- **`lenses` are derived from the kind, not authored per page** (`RULE.DEVEX.WORKSPACE.100` · GUIDE) — one derivation, two clauses, because runtime says *where code runs* and `lenses` says *who reads it*. A kind you **build on** (support, module, app, client) derives from its declared runtime: `SERVER` → `SERVER_DEV`, `WEB` → `WEB_DEV`, `UNIVERSAL` → both. A kind that **serves building** — `TOOLCHAIN` and `APP_UTILITY`, and only those two — carries both whatever its runtime, because every builder uses it. Read the declared runtime, never parse the name. `ARCHITECT` is added by **seat**, never by kind. A node's doc face (`docs/README.md`) is the orientation page and carries it for every kind, leaf nodes included. The seat faces beneath it (purpose, constructs, behaviors, capabilities, guides, artifacts) carry the derived developer lenses alone. `ARCHITECT` there is authorship a scaffold never emits. The other six lenses are authored, never derived. A page MAY narrow the derived set where its subject genuinely serves one runtime, and MUST NOT widen it. **A scaffold template emits the derived set**, which is what makes generated pages compliant by construction.
- `id` is identity and **never changes**, however the path does. The path is only its current address.
- **Status is the state of what the document governs, never of the prose**: `DONE` ✅ · `IMPLEMENTING` 🚧 · `PLANNING` 🔮. A construct in a `FOUNDATION` repository carries none.

## One voice — the warm learning register

The corpus speaks one voice (`RULE.DEVEX.WORKSPACE.096` · MUST · check:doc-check), sharpened by (`RULE.DEVEX.WORKSPACE.106` · MUST · check:doc-check) and (`RULE.DEVEX.WORKSPACE.107` · MUST · check:doc-check): **every document is written for someone learning, while law keeps its force in every rule.** Writing or reviewing any doc, apply:

1. **Teach in build-up order** — show the thing, name it, then state its rule; the rule lands as the conclusion of something your reader now understands.
2. **Talk to your reader** — second person, present tense, active voice; momentum over ceremony. Three moves get you there, and the sentence decides which one fits (below).
3. **Every rule keeps its teeth** — exact terms, exact constraints, MUST-grammar wherever a statement is normative. Precision is part of the kindness. Force lives in the exact term and the MUST, never in a dense sentence: splitting a normative sentence changes neither (`RULE.DEVEX.WORKSPACE.106` · MUST · check:doc-check).
4. **The plain substrate** — one idea per sentence, and the rule stated literally before any story. No load-bearing metaphors, parables, aphorism-led paragraphs, or personification. Bold marks rules and terms, never emphasis; house terms glossed on first use per chapter.
5. **The warmth budget** — at most one light aside per section, never inside a rule's own sentence; *conversational and friendly without being frivolous*.
6. **Personas choose content, never temperature** — capabilities speak to engineers, behaviors to product personas; the lens picks the examples.
7. **The register governs prose, never records** — behavior rows, decision/glossary rows, every table and diagram, contract blocks, and code samples keep their form untouched. A warmed record is a defect.
8. **The depth guarantee** — a rewrite changes how sentences are written, never what the corpus contains. Every fact, constraint, edge case, table, and diagram survives; rewrites may add examples, never remove substance.
9. **Artifacts take the voice** (`RULE.DEVEX.WORKSPACE.106` · MUST · check:doc-check) — an approach, an overview and a report take the voice exactly as a seat does. The audience decides the examples and the depth, never the temperature. An HTML page is no exemption.
10. **Register rows take the plain substrate** (`RULE.DEVEX.WORKSPACE.106` · MUST · check:doc-check) — one clause a sentence, none past twenty-five words, and the decision column is the ruling and nothing else. A decision or glossary row keeps its exact terms and its MUST. No *you* and no aside: a row is still a record.
11. **No idioms** (`RULE.DEVEX.WORKSPACE.115` · MUST · check:doc-check) — an idiom means something its words do not say, so a reader whose first language is not English cannot guess it. Write the plain phrase instead: *ask me to continue*, never *say the word*. A house term the book defines is not an idiom, and `owes`, `carries`, `seat` and `rung` all stay. The fix is the plain phrase, never a shorter sentence. **Plain is not simplified** — a term can be looked up and an idiom cannot, so terms are not the target. One sentence may carry four of them. What must be plain is the language around them, and the exact term, the constraint and the MUST all survive the rewrite untouched.

### Reaching your reader — three moves

**RULE.DEVEX.WORKSPACE.096 asked you to talk to your reader and named no mechanism, so RULE.DEVEX.WORKSPACE.107 names three.** Third person is not the fault. A third-person sentence carrying nothing for you is.

| Move | Where it belongs | Reads like |
| --- | --- | --- |
| **The beneficiary clause** | the default, and it works in every seat | *A module MUST NOT read `process.env`. That way your config stays in one owning layer.* |
| **The imperative** | guides and procedures, where you are the one acting | *Run the plan before you approve it.* |
| **Second person as the subject** | where the actor really is you | *You never hand-run an apply against the estate.* |

- **Keep the system as the subject, then add the clause.** Say what the fact buys you, in the sentence beside it. The subject never moves, so a rule keeps the party it binds.
- **Never write an imperative on a sentence that names a bound party.** An imperative rebinds the rule from that party to you, which is a different rule. Most of the capabilities seat names a bound party, which is why the clause is the default.
- **A rule is taught, not only stated.** Beside the rule, give the why — or the symptom that shows the rule was broken. A rule with neither is a line you memorize.

**The bar is a share, and your seat sets it** (`RULE.DEVEX.WORKSPACE.107` · MUST · check:doc-check). Count the prose sentences landing on you by any of the three moves, then divide by the sentences counted.

| Seat | Sentences that reach you |
| --- | --- |
| overview · approach · report | 30 in a hundred |
| README face | 25 in a hundred |
| chapter · concept | 15 in a hundred, with normative sentences outside the count |
| register row | none — a record is never warmed |

**Watch a share, never a count of occurrences.** Splitting a long sentence is what this standard asks of you, and splitting dilutes a count. So the number to compare before and after is the share.

**Your own instruction surface is in scope** (RULE.DEVEX.WORKSPACE.096 · RULE.DEVEX.WORKSPACE.106 · RULE.DEVEX.WORKSPACE.107, stated
at depth in the book's `01-devex/05-workspace/04-docs/01-corpus.md` § What the pattern binds). The voice reaches this book,
the foundation's provider set, and these plugins — your skills, lenses, agent briefs and reference
restatements. **It also reaches what you say and print at runtime** (`RULE.DEVEX.WORKSPACE.115` · MUST · check:doc-check). A session
banner, a hook's output and your own chat reply are all held to it. Nothing you write escapes
the bar by not being a file. Layout is what those trees are free of, never how they read. The bars are identical
everywhere; only the move differs. Say *you* on a page someone reads to learn. Use the **imperative**
on a page you act from, because a passive instruction leaves you working out who acts. And where a
warmer sentence would be less exact about what you must do, keep the sentence and let the page sit
under its share. A repo that merely consumes SaaS Plane keeps its own `providers/` folder out of
scope.

**On that surface, reach is the whole measure** (`RULE.DEVEX.WORKSPACE.124` · MUST · check:doc-check). Two checks count only the
typed word — one fires when a page never says *you*, the other when it says it fewer than once in
twelve sentences. Neither can see an imperative, which is this surface's own move, so both read your
instruction file as silent when it is anything but. On a provider chapter or a plugin instruction
file, neither applies. Your reach share is what the checker measures, and it still binds — a page
that truly reaches nobody is still caught.

**A check reads how a phrase is used, never that it appeared** (`RULE.DEVEX.WORKSPACE.112` · MUST · check:doc-check). You have to
quote the mistake a rule bans, and a domain term is sometimes spelled like an everyday word — *the
reader tier* is a read facade, not your reader. Neither is a breach. Mark a counter-example as one,
in italics or backticks, and the checker reads it as quotation. That is the same courtesy a register
row already gets when it names *you* as a term.

**The share is met honestly or not at all** (`RULE.DEVEX.WORKSPACE.109` · MUST · check:doc-check). Appending a bare `for you` · `to you` · `on you` to a sentence you have otherwise left alone games the counter — it does not meet the share. The check strips the trailing phrase and asks whether what remains still reaches. If it does not, that phrase was carrying the sentence's whole claim on your reader, and it is a finding. It is graded RULE rather than BLOCK. A sentence like `stands them up for you` is real writing that ends the same way. Only you can tell the two apart. **Where a sentence cannot address your reader honestly, leave it as written and let the page sit under its share.** A page at its bar in mechanical prose is worse than one under it in good prose (decision DEC.DEVEX.AGENT.032).

**No external style guide becomes a rule** (`RULE.DEVEX.WORKSPACE.107` · MUST · check:doc-check). The construct is the corpus's own. Keep the reference measurements in the workspace as evidence, and never cite one as authority.

**The measure** (`RULE.DEVEX.WORKSPACE.106` · MUST · check:doc-check) (`RULE.DEVEX.WORKSPACE.107` · MUST · check:doc-check). The check reads the rule's numbers, never the corpus's own average. Over prose only: around fifteen words a sentence, few past twenty-five, none past thirty, *you* present, and your seat's share of reach. A sentence past thirty words is a finding. Prose that never says *you* is a finding, and that clause is the floor against silence — the share above is what you aim at. The fix is one of four moves — **split it · say *you* · define the term · land it on your reader** — never a shorter sentence. The `spn-devex` doc-check hook measures every watched document, and its sweep prints the rates a tranche moves. Reach is reported SOFT for now: the corpus is swept for length, not yet for reach.

**No document is exempt by age** (`RULE.DEVEX.WORKSPACE.106` · MUST · check:doc-check). The corpus is swept in the row's order: pilot first, then the argued pages, the book, the stack docs, the register rows. Every diff is reviewed and nothing is removed. The labeled on-ramp form (`**What this is about:**` blocks) is retired; its content folds into a natural opening paragraph.

## Documents lead code

Work runs `FRAME` → `DESIGN` → `BUILD` → `PROVE`, and each pass is the next one's contract (decision DEC.DEVEX.WORKSPACE.081).

| Pass | Convened | Produces | Leaves |
| --- | --- | --- | --- |
| **Frame** | `PRODUCT` · `BUSINESS` · `ARCHITECT` · devs · `QA` | purpose, behavior rows and stories, personas, the consumer half of the data model | rows at 🔮 |
| **Design** | `ARCHITECT` · devs · `QA` — product steps out | the capability documents, `schema.sql`, the capability half of the data model | documents at 🔮/🚧 |
| **Build** | devs | the code those documents describe, and the guides face once it runs | rows at 🚧 |
| **Prove** | `QA` | tests whose titles carry the behavior ids | rows flip to ✅ |

So a document routinely exists **before** the thing it describes, carrying 🔮 and reading as a design note rather than a fact. Iteration re-enters at **Frame** and reads the existing documents and code back, so a revision revises rather than re-derives.

**Drift runs both ways.** Read the implementation where it exists and validate against it — but do not assume it wins. A conflict between a document and running code is a **decision entry naming which one is wrong**, never a silent edit in either direction.

## The decision register

A rule lives in its chapter, with its id on it. A **governing node** carries `registers/` and keeps there only what a chapter cannot hold: a choice weighed against another, a reversal, and a conflict between the book and the code. The register **self-shrinks** — an open item is a card with a recommendation, and the moment it is decided the card compresses to a row.

**Every id names its kind, the place it lives and its number**: `RULE.<DOMAIN>.<SUBDOMAIN>.<NNN>` for a rule the book states, `DEC.<DOMAIN>.<SUBDOMAIN>.<NNN>` for a register row, and `RULE.<DOMAIN>.<GROUP>.<NNN>` for a repository's own rule. `RULE` and `DEC` share one number line for each place. In any other repository the domain is the name the repository declares in `spn.devex.repo.json`, in capitals with its spaces as underscores, never its folder or its stack, and the group is a folder of its own `docs/02-constructs/` tree, written in capitals and without its number — a register never invents a classification of its own.

| Repository | The place | Its ids | For example |
| --- | --- | --- | --- |
| The foundation | a domain, a subdomain, then its number | `RULE` or `DEC`, domain, subdomain, number | `RULE.DEVEX.AGENT.049`, `DEC.SUPPORT.APPS.034` |
| Every other repository | the domain it declares, then a group | `RULE`, domain, group, number | `RULE.PLATFORM.IAM.004`, `RULE.SUPPORT.SERVER.009` |

- **The place stops at the domain or the group, never the construct or the chapter.** A rule's id is written once, at the end of its sentence in its chapter, as `(rule RULE.<…>)`; everything else cites it bare, never as a link.
- **The number is per place**, so places grow without colliding, and `spn-devex docs id take <DOMAIN.SUBDOMAIN>` prints the next one. A place belongs to the repository whose chapters state its rules, and the command answers from that repository and refuses the place in any other. **An id is never reused**, and gaps in a sequence are expected; a row holding none of the three cases is removed, and its number is never reissued.
- **A row states present truth, and never names what it replaced.** No supersession clause, no amendment notice, and no pointer to the row that used to answer.
- **Update the row in place, at its own address.** A row is never annotated or struck through — it is rewritten so it states what is true now, and the old wording lives in git history. A standing row that says something no longer true is worse than no row.

**Writing one:**

1. **The decision is a bold sentence, first** — what is now true, never what was considered. A lead that needs the Why column to make sense is not written yet.
2. **The Why column carries the reason it was needed** — the failure the old position caused, or the cost it imposed. Not a restatement of the choice.
3. **Never write a tally.** *Closed at nineteen* is a count that rots; name a set by its rule.

**What lands here:** a document conflicting with running code; a recorded deviation from a paved path; a proposed new chapter, because the outline is frozen. On the first, **drift runs both ways**, so the entry names which side is wrong before either is touched. **Never a silent edit in either direction.**

**You draft a row; a person decides it.** The Agent never resolves a decision on its own initiative.

## What you never do

- **Never invent structure the grammar does not grant.** A new chapter, part, or domain is a decision recorded in a register (see above); anything smaller becomes a section in a document that already exists. Seats and pockets are not chapters — they appear whenever the grammar calls for them.
- **Never restate another document's rule.** Introduce it in a sentence and link. A copy still says the old rule a year from now.
- **Never write a changelog.** Documents state present truth — no *previously*, no *we used to*. Git history is the history.
- **Never write a live count.** A document states a status, never a tally; a number in prose is correct until the next addition and then silently wrong.
- **Never hand-write a generated face**, or edit inside a generated region. The source plus a regeneration is the only edit path.
