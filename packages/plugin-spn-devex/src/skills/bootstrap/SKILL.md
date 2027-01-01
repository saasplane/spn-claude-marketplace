---
name: bootstrap
description: Open the door of an empty workspace and start a partner's new platform short - three paths (start a new platform, join an existing one, just look around); for a new platform a few questions in chat, then 001, the organization and its first product, written from the layout data and ending with that product's repository, and 002, that product's first build, which starts from it, the ground's accounts checked when the work first needs each, and each answer recorded once; at the first build the acts that declare the platform, scaffold its packages and apps, bring the local estate up, name the provider keys and run the stack; for a joiner one question, then the workspace, the clones, the sign-ins, the running stack and an onboarding read. Use when the workspace holds only the repositories `workspace init` makes and no workstream, when someone is starting a new organization or platform from nothing, when a new developer is joining a team's platform from a fresh workspace, or when the session orientation reports day-0 mode. Interactive by design - you ask, they answer, and no act runs on an answer nobody gave. Stack-agnostic. It also brings the local stack up again after a reset (the layers in order, a hosted vendor as a module, the destructive operations, diagnosing) and wires the workspace one level above the repo (workspace commands, the saasplane env).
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
        "path": "spn-foundation/docs/02-constructs/01-devex/01-lifecycle/00-bootstrap.md",
        "seen": "cd455650"
      }
    ]
  }
}
-->

# bootstrap — an empty folder becomes a partner's first workstream

**Read [`refs/devex/workspace/workstream.md`](../../refs/devex/workspace/workstream.md) before acting.** It holds the loop this skill runs inside: how a prompt is read, where a new ask goes, what a prompt does while work runs, and how a reply closes. **Read [`refs/devex/function/bootstrap.md`](../../refs/devex/function/bootstrap.md) too**: it restates the door, the ground, the two first workstreams and the joining path this walk carries out.

Scan the workspace root, find only the repositories `workspace init` makes (`<org>-workspace`, `<org>-devex`, `<org>-infra`) and no workstream, and you are on day zero. You have no code to pattern-match against, and that is the condition this walk is written for. What you do have is the standards, the published packages, the shape every platform here already takes, and **the layout data**, `refs/devex/workspace/foundation-layout.json`, which holds one part for each short workstream of a new platform; a workstream reads only its own part.

**The person types the install, `spnutils workspace init <code> --name "<Name>"`, and nothing else.** They installed the toolchain and `spnutils`, signed in to GitHub and the registry, ran `workspace init` in an empty folder and opened VS Code with Claude Code there. From here every skill and every `spnutils` command is yours to run (`RULE.DEVEX.FUNCTION.105` · MUST · skill:spn-devex/bootstrap). Never ask them to type one.

**A person or an agent writes the words, and a command makes every file that has a shape.** The folders and the git remotes are made by hand, and the pages of a repository's docs are written by you. Every manifest, settings file and scaffold arrives from a command. If you find yourself opening an editor to create a manifest, stop. A command owns that file, and hand-writing it starts a workspace out of standard on day one.

## The door — three paths

**Open on the door, and wait for the answer.** The orientation screen already puts the question on the table, so you are continuing it rather than opening a new one.

| Path | What you do next | What it creates |
| --- | --- | --- |
| Start a new platform | the few chat questions, then the organization workstream | the organization workstream |
| Join an existing platform | one question, then [the joining path](#the-joining-path) | the joining workstream, the clones, the local stack |
| Just look around | answer what they ask, and show the book and the orientation | nothing |

**Only the first two paths create anything.** Looking around leaves the folder as it is, and the session stays in day-0 mode for whenever they come back. **Never take a path on a maybe.** Minting a workspace is cheap to do and awkward to explain to somebody who only asked what this was.

## The ground — checked, never decided

The ground is what must exist before you can create a repository or stand an estate up, and that no tool can create for them. **You check each item and never decide it** (`RULE.DEVEX.FUNCTION.106` · MUST · skill:spn-devex/bootstrap). The layout data's `ground` lists them, each with its check and what it blocks; they are a Ground page of the organization workstream.

- **An item turns Done only when its check passes.** `gh auth status`, `spnutils workspace status`, a registry read as the person, `spnutils workspace env show` for the keys. Their word that it is done is not the check.
- **A cloud read waits for their yes at that step.** The cloud account, Organizations, the quota case and the identity seat are read only, each on the developer's approval at that step, and no AWS read happens before it. Ask each time.
- **The first build waits only on the items marked `GO`.** 001 needs Node, `spnutils` and the plugins only; Docker, the registry sign-in, the keys and the local stack are checked at the first build. A GitHub organization is marked `SHARE`: until there is one every repository stays on this machine, and nothing is pushed. A founder with no domain or cloud account yet finishes both, and the `CLOUD` items carry to the cloud walk.
- **The cloud is the partner's own account, never one Launchpad hosts.** Launchpad never vends or manages a partner's AWS account, so the ground's cloud items name the partner's own account and the role they grant, and each apply waits for their approval; there is no vended or managed-account mode. Before AWS is connected the work runs with no cloud: the bootstrap pages and the runner's local estate.
- **The decisions stay in the workstreams.** The domain's name, the cloud and the region are the founder's answers, never the ground's; the ground only says whether what was decided exists yet.

## A new platform — a short bootstrap, and the partner plans the rest

**A new platform starts in two short workstreams, the organization and its first product first, then the first build, and the partner plans the rest** (`RULE.DEVEX.AGENT.193` · MUST · skill:spn-devex/bootstrap). `workspace init` makes the three repositories every organization has and the empty dataset its workstreams are kept in, and bootstrap also writes the organization's Compass, the page that links every address the organization has; each product's Compass appears with the product.

1. **001, the organization and the first product, always made.** A conversation with no Docker, no provider key and no cloud account: the purpose (written into the workspace's starter README, `refs/devex/workspace/docs/templates/docs/purpose/starter-template.md`, with Why › Industry the industry brief that the product plugin's `brief` skill writes from named, dated sources), the map of products with each one's planned repository, the industry brief, the brand basics, the team, the goals blueprint, and who pays with the model options. The first product is shaped in the same first conversation, because the industry and the product are understood together: its purpose and people, journeys and planned behaviours, domains with their boundaries, regulated data, plans and limits, and the design language once the founder has named two sites they like and one they do not. Its last act, after the read-back and the founder's yes, makes the first product's repository with its concept and its docs and no code yet ([001's last act](#001s-last-act--the-first-products-repository)).
2. **002, that product's first build.** It reads that repository first, asks nothing it answers and names each gap once. Then, in this order: the platform declared, the contract, the dataset checked against it, the web module and its pages, the web apps, the website draft and legal drafts, and the gate, where a person finishes each journey; then the service and its migrations, the local estate, where Docker and the keys are checked, the dataset swapped for the service, a journey test and release 0.1. Each decided part lands as a commit, and only the sites it feeds are drawn again; alpha, beta and launch are release marks, never workstreams.

After them the partner opens small workstreams and you suggest each next one; never lay the whole foundation out ahead of the answers. **Each workstream reads only its own part of the layout data.** Write each site's estate row with the exposure it will keep, public for a customer-facing site and private for the team's; nothing is reachable until the cloud apply pushes it, and a site appears when its facts exist, and you advise when to open one: at beta you propose the customer-facing ones, with sign-up closed until the partner decides otherwise, and they open on the partner's yes (`RULE.DEVEX.WORKSPACE.815` · MUST · skill:spn-devex/build). The walk below, the parts, the read-back and the first build's acts, is the material those workstreams take from the layout data.

### The chat questions, before anything is written

Ask a few facts in chat, one at a time, and nothing else before the first workstream exists, because the workstream is where every later answer is kept: the path (the door), who the platform is for, and the product in one sentence. Where `workspace init` has not run, also ask the **organization's code**, three to eight lower-case letters, and its **name**. The **GitHub organization** its repositories go in is the one fact `workspace init` takes beside them, or none, and the repositories stay local. Then run one command, which writes the code and the name to the `workspace` node of `.spndevex/state.json`, makes the three repositories and the empty `<org>-workstreams` dataset, and also writes the saasplane env's **shape**, deriving no key:

```
spnutils workspace init <code> --name "<Name>" [--github <org>]
```

- **A fact the person already gave is read, never asked again.** Where `workspace init` has run with the code and the name, read the `workspace` node of `.spndevex/state.json` and ask only for what it lacks.
- **The code and the name are required every run.** Without `--github` the repositories stay local, and a later run with it adds the organization. Where `.spndevex/` is already the workspace's, init has run, and you never run it again.
- **Three codes exist, and each is asked once, by its own name and length.** Never call one of them only *the code*:

  | Code | Form | Asked |
  | --- | --- | --- |
  | The organization's | three to eight lower-case letters, such as `acme` | at `workspace init`, before anything else |
  | The platform's | exactly three letters: `{spc}` in names, `{SPC}` in keys | with the map of products, section 1.3 |
  | A module of the partner's own | exactly four capitals, such as `ORDR`; its folder is the same four in lower case. Three capitals are SaaS Plane's | with the domains, section B.1 |

  An app's code is derived and never asked: five capitals, four of its stem, then `S` for a service or `W` for a web app.
- **Who the platform is for and the product in one sentence** fill sections 1.1 and 1.2 of the organization workstream as Known, in the founder's own words.

**`workspace init` wrote the organization's two datasets, and one record waits on facts.** `data/datasets/<org>-org/` holds the person who ran it, the nine functions and the three repositories; `data/datasets/<org>-company/` holds no organization record, because that record is written whole and init is given only the code and the name. When section 4.1 has the legal entity, write it once with `spnutils data record add <org>-company ORGANIZATION --id <org> --set <member>=<value>` (`org`, `legal`, `contact`, `policies`, `locale`, `stage`), each in the shape its template gives (`refs/devex/workspace/docs/templates/artifacts/data/organization-record-template.md`: read it before asking for the facts), and fill the same legal and provider facts in the organization manifest of `<org>-infra`; a site builds once both are there. A fact nobody has given stays empty and is named to the partner.

### Write the workstream from the layout data

**A workstream is a record of the workspace's workstreams dataset**, `data/datasets/<org>-workstreams/` in the devex repository, which `workspace init` made with no record in it. Opening the first workstream writes the first one.

**Never type a number.** `spn-devex workstream open` takes the next one and prints it. The subject is the part's: `organization` for the first, then `first-build` when the partner takes it.

Do these in order, before the founder is asked anything more (`RULE.DEVEX.FUNCTION.108` · MUST · skill:spn-devex/bootstrap):

1. **The workstream.** Write the six things as one block, `subject`, `goal`, `whyNow` (the product sentence, in their words), `reaches`, `seeFirst` and `limits`, then:

   ```sh
   spn-devex workstream open --file <block.json> --note "<the founder's words>" --no-kpi "the organization's goals are not decided yet"
   ```

2. **The sections**, with what the chat questions told as Known:

   ```sh
   spn-devex workstream layout write {NNN} --part organization --known "1.1=<who it is for, in their words>" --known "1.2=<the product sentence>"
   ```

   Every other section is written `PENDING` with its Needed and its Waits on. The layout is kept beside the workstream's record, and the command prints one `spn-devex workstream page add {NNN} --domain <DOMAIN> --title … --summary …` line for each page of the part.
3. **The pages**, by the lines it printed, each run as printed. A page stands under the domain it belongs to, and under Custom only where no domain fits. Each says what it will decide and where it lands, and each thing it delivers is added with `workstream deliverable add <page-id> --kind <kind> --title <text>`.

   | Workstream | Domain | Page | Its sections |
   | --- | --- | --- | --- |
   | 001 | Product | Industry | 2.1 |
   | | Product | Organization | 1.1, 1.2, 1.3, 3.1, 3.2, 3.3 |
   | | Product | First product | A.1, A.2, A.3, B.1, B.2, B.3, and the read-back R.1 |
   | | Surface | Design language | 2.2, C.2 |
   | | Infra | Organization estate | 4.1 |
   | 002 | Surface | First screens | C.1, C.3, C.4 |
   | | Apps | Platform and first module | 0.1, B.4, B.5, F.1, F.2, F.4, F.5, F.6 |
   | | Infra | First environment | F.3 |
4. **The Overview**, from its template, `refs/devex/workspace/docs/templates/artifacts/workstreams/workstream-template.md`, once the first answers are in. [The Overview's How](#the-overviews-how-for-each-of-the-two) shows the form for each of the two.

**The second workstream is written the same way**, when the partner takes it, with `--part first-build` and its own subject. **The layout is read-only.** The parts, rounds, sections, pages and views come from the data, never from you; a change to them is a change to the book and the plugins (`RULE.DEVEX.WORKSPACE.540` · MUST · skill:spn-devex/bootstrap). A part that does not apply is dropped by the founder's words, never deleted.

**The founder is never asked to switch a skill or to find somebody else.** A founder working alone is the product person, and you are the architect, the designer and the engineer: say which of those you are taking, and leave that role's decisions with them (`RULE.DEVEX.AGENT.249` · MUST · skill:spn-devex/ideate). For each industry default the brief proposes, with its source, ask for a yes or a change (`RULE.SUPPORT.PRODUCT.063` · MUST · skill:spn-product/brief).

### The Overview's How, for each of the two

How says the parts in three to five lines, each a part in bold and what it is responsible for, never steps or reasons. `### What changes where` inside it is one `tree` fence, folders only, each note opening with `new`, `changed` or `removed`. Write the partner's own names and domains in place of these.

**001:**

````md
## How

- **The organization's docs** hold why it exists, who it serves, its products, its team and its goals.
- **The infra repository** declares what the organization owns, and stands nothing up yet.
- **The product's repository** holds the first product in words: its people, domains, planned behaviours and open questions.

### What changes where

```tree
<org>-workspace/
  docs/                  changed · purpose, industry, products, team and design language
  data/                  changed · the organization's people, functions and products
<org>-infra/
  packages/              changed · the organization's legal entity and mail domain
<org>-<product>-ts/      new · concept and docs, no code yet
```
````

**002:**

````md
## How

- **The contract** says what the first module holds and what can be asked of it.
- **The web app** is the first journey in running pages, on sample data until the service stands.
- **The service** keeps the records and answers the same client, so the pages stay as they are.
- **The local estate** runs it all on this machine: the databases, the addresses and the keys.

### What changes where

```tree
<org>-<product>-ts/
  docs/                  changed · the first module's behaviours, built
  packages/
    module-contract-<code>-ts/  new · the first module's contract
    module-server-<code>-ts/  new · its service
    module-web-<code>-ts/  new · its pages
  apps/
    service-api-ts/      new · the service that mounts it
    web-<app>-ts/        new · the first web app
  data/                  new · sample data, checked against the contract
<org>-infra/
  packages/
    infra-platform-<spc>/  new · the platform's local estate
```
````

### The rounds, one section at a time

| Part | Round · starts with · joins when | Sections |
| --- | --- | --- |
| 001, organization and first product | 1 Purpose and products · STRATEGY, PRODUCT, BUSINESS, LEAD · GROWTH, FINANCE | who it is for, the product in one sentence and the vision, the map of products with each platform's code and each planned repository |
| | 2 Industry and brand · STRATEGY, MARKETING, VOICE · GROWTH, UX | the industry brief, the brand basics |
| | 3 Team, goals and who pays · LEAD, FINANCE, BUSINESS · TRUST, GROWTH | the team, the goals blueprint, who pays with the model options |
| | 4 The organization layer · INFRA, TRUST, LEAD · FINANCE | organization and hosting |
| | A The first product, at the high level · STRATEGY, PRODUCT, BUSINESS, LEAD · DATA, GROWTH, FINANCE | purpose and people, journeys, planned behaviours |
| | B Its domains, regulated data, plans and limits · PRODUCT, ARCHITECT, DATA · TRUST, PARTNER, AI, FINANCE | domains, boundaries and the apps by name, regulated data, plans and limits |
| | C The design language · UX, UI, PRODUCT · MARKETING, VOICE | the design language |
| | R Read-back · LEAD, ARCHITECT | the read-back, and the founder's yes to the product's repository |
| First build (002) | 0 What 001 left · LEAD, PRODUCT, ARCHITECT · TRUST | the gaps the product's repository leaves, each named once |
| | B The contract · PRODUCT, ARCHITECT, DATA · TRUST, PARTNER, AI, FINANCE | the platform declared and the product pointed at it, the contract, a dataset checked against it |
| | C The units · UX, UI, PRODUCT · MARKETING, VOICE, WEB_DEV, PARTNER | the web module and its pages in real units, then the web apps, a website draft and legal drafts, the gate |
| | F The first build · ARCHITECT, SERVER_DEV, INFRA · TRUST, FINANCE, PARTNER, AI | the service, migrations and stores, what the estate must know, the provider keys, the local estate brought up, the dataset swapped for the service, a journey test, release 0.1 |

**The product's shape runs from high level, to contract, to real units, and the service waits on the gate** (`RULE.DEVEX.FUNCTION.147` · MUST · skill:spn-devex/bootstrap). Section `C.4` is the gate: the person finishes each journey in the running units, on a dataset checked against the contract, before any section of round F is asked. The service then goes behind the same client.

**Each page runs the loop every workstream runs**, `refs/devex/workspace/workstream.md` § The loop: you read what the book and the platform already hold, write the page, let the views the round names challenge it before the founder sees it, and put to the founder only what the rules leave open. An answer goes into the page and the Overview in the same turn. A direction the founder gives for all the work stands in the todo list and is read at every window's start. Once a page's decisions are answered, its change opens, its orders carry each approved line as a step with the docs step first, and the plan is read back before the first order is claimed.

**The founder's own words come first.** Take the next section whose Waits on is answered, in the round's order, and bring the views the round starts with; a view that joins comes in when the section's question reaches it. No round convenes all of them.

**Record each answer once, the moment it is given** (`RULE.DEVEX.WORKSPACE.541` · MUST · skill:spn-devex/bootstrap):

```sh
spn-devex workstream layout answer {NNN} 1.2,1.3 --said "<their words, as they gave them>"
spn-devex workstream layout decide {NNN} 1.2,1.3          # on their yes
spn-devex workstream layout drop {NNN} 4.1 --words "<their words>"   # a part that does not apply
spn-devex workstream layout change {NNN} D002 --said "<their new words>"   # reopens every section citing D002
```

Name every section the answer fills, across rounds, so it is cited where it lands and never typed twice. Bring its page current in the same step, with `workstream page write <page-id> --file <body.md>`. A window that closes picks up at the next Pending section: `spn-devex workstream layout show {NNN}` says where.

**Unfold the partner's idea in the order their own words lead** (`RULE.DEVEX.FUNCTION.098` · MUST · skill:spn-devex/ideate). Each step waits for the one before it:

1. **The idea, in their words**, quoted, and what it proves for them.
2. **The trade before the constructs.** The actors in the trade's own words, then the modules and the states by name, then the day-zero flow, and only then the cut of how deep the first version goes. Fields come when they ask for them, and each category's journey asks them once the category tree is derived.
3. **The existing twin before a new construct.** Each part names the construct the book or the platform already holds for it, and a new construct is proposed only where none fits.
4. **Several modules are planned with a split test and one table.** The test says why the modules split where they do, and one module table holds the set, which the developer decides and names.
5. **Open asks stay few.** A *settled so far* table holds what is agreed, and no more than three asks are open at once.
6. **Each new term is defined once,** where it first appears, and used the same way after.
7. **The preview follows their spine,** the order in which they told the idea, and not the order of the book's chapters.

**The foundation leaves each module's inside to when that module is built.** A module's states, contract, schema and journeys are decided then, and a page of the workstream names the workstreams that take them.

**The brand is asked in the organization's workstream**, section 2.2: colour, greys, typefaces, references and media kinds, and every answer may be *not yet*. The first product's read-back then names each app's colours, or *the design system's own look until you have one*. Each web app's surface categories, `MARKETING`, `RESOURCES`, `MARKETPLACE`, `DASHBOARD` or `PORTAL`, are read from the person the app is for (no new question is asked); the scaffold writes its `spn.surface.json` naming the partner's language, and its `src/spn.surface.app.json` with a theme for each category, the app's own and never written from the language.

## The estate and product questions, asked in their own workstreams

Get these wrong and you rename accounts, package scopes and every code prefix after the code exists. They are sections of 001 (1.3, 3.1, 3.3, 4.1, A.2 and B.1) and of the first build (C.1, C.3, F.1 and F.3), each asked in the workstream that holds it and never ahead of it. Ask them one at a time, and record each with `layout answer` as it arrives.

**Most of what the scaffold needs is derived rather than asked.** Your job is to know the whole inventory and ask only the part nobody can work out. The two tables below are that split, and the second one is the longer of the two on purpose.

### What you ask

| # | What you ask | Section | What their answer decides |
| --- | --- | --- | --- |
| 1 | The mail domain; the organization's code and name are read from `workspace init` | 4.1 | Every account address; the code is already the package scope, the repositories' prefix and the estate's root |
| 2 | The legal entity — its registered name, its country and its address | 4.1 | `legal.name` and `legal.address` on the organization, and the public trust page later |
| 3 | The GitHub organization the repositories are created under, or none yet | 4.1 | `providers.scm.org` on the organization; with none, every repository stays on this machine |
| 4 | The cloud, its home region, and which cloud region each estate region maps to | F.3, as choices; the account itself waits for the cloud walk | `providers.cloud.mtype`, `.home` and `.regions[].region` on the organization |
| 5 | One platform or several, the name and the code of exactly three letters for each, and its domain | 1.3, and the cloud walk for the domain | The estate nodes, the isolation units, the names in the cloud |
| 6 | The platform's first human — email, first name, last name, display name | F.3 | `owner.*` on the platform, and who the first account belongs to |
| 7 | The region they launch in, and where each Account's data must stay | F.3, as a choice | `regions[].code`, and the residency answer the compliance envelope reads |
| 8 | Which business models the partner sells — **more than one is allowed** | 3.3 | The category tree, and through it the pools, categories and apps the partner's product module declares |
| 9 | Which domains the product needs, and the code of exactly four capitals for each module of its own | B.1 | The module set, and whether a module of Platform already answers |
| 10 | Whether they want a public marketing website at launch, a web app of its own and not an artifact site | C.3 | Whether `www` is scaffolded |
| 11 | The stack | F.1 | Which apps plugin binds the platform repo, and which scaffolds run |
| 12 | Which platform here is the closest twin | B.1 | Whether a mechanism transfers, or whether they are genuinely inventing one |

### Section 3.1 — the shape questions

The repositories made from here on follow these answers, so they are asked in the team's section, before anything is made, and each is recorded as it arrives.

| Section | The questions |
| --- | --- |
| 3.1 | The shape questions, at most three, one at a time, each with its reason: (1) *How many teams will build on the platform?* One team keeps the platform's concept in the platform's own docs; several teams need a book of their own first. (2) *Will any team build its own services or app libraries in its own repository?* Each becomes a repository that joins when the team starts, and is known to the others by its published client. (3) *Do you keep infra material of your own beside the estate?* It becomes an infra support repository, made before the estate |

### What you derive, and must never ask

| It derives | From | The rule |
| --- | --- | --- |
| The category tree the platform declares | the business models | the table below, unioned, duplicates collapsed |
| The apps, and so the surface set | the categories | one app per category that signs in, plus the `IDENTITY` app. `www` is a host the estate deploys, never an app row |
| The product's repository name | `{org}`, the product's short name and the stack | `{org}-{product}-{stack}`, such as `acme-orders-ts`, read back before it is made. `{org}-infra` stands from `workspace init` |
| `apps.environment[].repo` and `.kindCode` | the surfaces | declared data, which is why the read-back reads the names back |
| `modules.environment[].code`, `.layer`, `.after` | the service domains | the module set the domains imply |
| Each level's blocks in both estate files | nothing — the template writes them | the static pair at every level, and empty `apps`, `modules` and `artifacts` by level (below) |
| Whom the organization's admission trusts | nothing — it is derived | its own pipeline and SaaS Plane's release signer, whose public key ships with the pinned blueprints package version; nothing is written and bootstrap sets nothing |
| `networkIndex` and `network.index` | position | `0` for the first |
| `blueprint.package` and `.version` | the published blueprints | the current pin |
| The setup, and so the environment | nothing — it is defaulted | `dev`, giving one environment named `{region}-dev` |

- **The setup is safe to default and the region is not.** `uat`, `stg` and `prod` are catalog rows added when somebody needs them, so starting at one costs nothing. A region is a residency answer with legal weight, and it is written into the manifests.
- **The business model question is the one that must accept several answers.** A platform may sell B2B and B2B2C together, and a single-select control would make that unanswerable. A set of one is the ordinary answer rather than an edge case.

### Business model to categories, which is the derivation everything else hangs off

The answer is a category tree. Each model is made from categories and the apps that open them, and no category is added for a model, since an app is the door one audience signs in through and a model is the choice of which doors are open.

| Business model | Categories it declares | Apps it opens |
| --- | --- | --- |
| B2C | Platform → Account, one person's organization | account |
| B2B | Platform → Account | account |
| B2B2C | Platform → Account → Account Consumer | account, account-consumer |
| B2B2B | Platform → Account → Account Enterprise | account, account-enterprise |
| Marketplace | Platform → Merchant and Shopper | merchant, shopper |

`Platform` always exists, so it is never in the table and never asked about.

**Take the union and collapse the duplicates.** B2B with B2B2C and B2B2B declares `Account` once, then `Account Consumer` and `Account Enterprise` beside it.

**The answer writes the partner's product module.** A platform has one app-owned product module, named by the platform's code, and it declares the pools, categories and apps the partner sells. Write it with only those, so nothing is switched off afterwards and no migration closes a door. Each app carries its kind code and its platform site's subdomain, and every declared app opens at the first run. `IDENTITY` joins them, because business apps never implement login. `www` is a host, not an app, so the product module declares no row for it; it is scaffolded only when they asked for a marketing site. Adding a model later adds a category and an app to the product module.

**Marketplace composes on a different axis from the rest.** Every other model declares categories under the customer's own account. Marketplace declares merchants and shoppers beneath the platform itself. Choosing it beside B2B is not a contradiction, and it is what produces the widest set of apps.

### Each category's journey, section A.2

**Walk each derived category through its arrival, one question at a time, and record each answer before the next.** The questions are not coordinates, and the partner answers in their own words. `Platform` is never asked about. Where a category has no people of its own, say so and go on. The fuller journey — fields, roles, notices and screens — is decided when the module is built.

| What you ask of each category | What the answer lands as |
| --- | --- |
| How they arrive: register themselves, are invited or are created by the parent; vetted or not | the registration door and the vetting (migration) |
| Who joins it, and with which roles by default | default roles, an IAM contribution (migration) |
| How they sign in | policy defaults (migration); provider secrets (estate config); an org's own policy (console) |

**The answer decides where it lands, by the rule of the ideate chapter.** What the product's code, flows or tests rely on is a migration contribution, the same in every environment. What differs per environment is the estate's declaration. A tenant's own choice is the console, at runtime.

### How to ask

- **Ask one question and stop.** A numbered list of all of them arrives as a form, and a form gets one careless pass.
- **Record each answer before you ask the next one**, with `layout answer`. Answers written at the end are the same lost window as answers written nowhere, because the window can close partway through.
- **Never fill an answer in for them.** A code you invented becomes the account address, the scope and the prefix, and it is expensive to take back. The legal entity, the owner's name and the cloud region are the ones an agent is most tempted to guess.
- **The cloud region mapping is a choice, not a derivation.** `ap-south-1` does not follow from `in` by any rule this estate states. Somebody decided it, so somebody has to say it.
- **The closest twin is the one people skip, and it earns the most.** A twin tells you which mechanisms transfer wholesale. Where this is their first platform there is no twin, and saying so beats inventing one.

## The read-back, and the go

The organization's workstream, 001, ends on its read-back, which covers the first product too: show every section as it now stands, and then show what you derived. This is the last cheap moment: the yes makes the product's repository, and the platform's code and the product's name are in paths and packages soon after.

**Read back in this order.**

| What | Why it is in the read-back |
| --- | --- |
| The hard-to-undo list | Each item costs a migration or a rename once code stands on it |
| The answers, as given | They correct their own typing before anything derives from it |
| **The product's repository name, and the platform's code** | They are declared data rather than convenience, and a rename moves every path a pin resolves against |
| **Each question that stays open, with what waits on it** | It goes into the product's concept, and the first build meets it there instead of finding it |
| The recommended repositories | From 3.1, read back before any repository is made: one team, the estate then the platform, the platform's concept in its docs; several teams, their own book (FOUNDATION) first, then the estate and the platform, each team's service repository joining when the team starts; own infra material, an infra support repository before the estate. A repository added after day zero is placed by the workspace map from its own files, with no new bootstrap |
| **The app set, and the categories it came from** | A wrong business model shows up here as a missing app, which is cheap, rather than at boot, which is not |
| The brand, or the design system's own look | The first apps wear it, so they say plainly which |
| What the yes makes | The product's repository with its concept and docs, and no package or app; the first build scaffolds those |

**The names are derived and read back, never typed.** `{spc}` is permanent — three lowercase letters, never renamed — and the estate, the hosts and every cloud name inherit that permanence. Showing it is how a wrong `{spc}` gets caught while it still costs nothing.

**The go is refused while a section is Pending or out of date** (`RULE.DEVEX.WORKSPACE.542` · MUST · skill:spn-devex/execute). Run `spn-devex workstream layout check {NNN}`; it names each section still `PENDING`, and each citing a decision newer than itself, and `workstream go write` refuses the same way. Once it passes and the founder says yes:

1. **Record the yes once**, as an answered question, and take the id it prints: `spn-devex workstream decision add {NNN} --kind QUESTION --answered --words "<their words>" --binds R.1`. The layout's own answers (`D001` and on) stay in the layout; a change cites the id of this record.
2. **Open the change** with `spn-devex workstream change open {NNN} --words "<what is made>" --impact ADDITIVE --reach PRODUCT --decision <id>`, then follow the `execute` skill for its orders.

## 001's last act — the first product's repository

**001 ends by making the first product's repository, with its concept and docs and no code** (`RULE.DEVEX.AGENT.193` · MUST · skill:spn-devex/bootstrap). It is made on this machine, needs no Docker, no key and no cloud, and is what 002 starts from. From the workspace's root:

```sh
mkdir <org>-<product>-ts && cd <org>-<product>-ts && git init -b develop
spnutils apps scaffold repo --stack ts --organization ../<org>-infra/packages/infra-organization --name "<Product>"
```

The scaffold reads only the organization's type, so its legal, cloud and GitHub facts may still be empty. Then write what 001 decided, each fact once, in the founder's terms, each page from its template in `refs/devex/workspace/docs/templates/docs/`:

| Write | With | From sections |
| --- | --- | --- |
| `docs/01-purpose/` | why it exists, what it becomes, who it is for in their own words, what it does and refuses, how it works, its goals each with a measure; the launch country, its currency and the languages | 1.2, 3.2, 3.3, A.1 |
| `docs/02-constructs/<nn>-<domain>/README.md`, one for each domain | its boundary, what comes from Platform and which module gives it, and what is the product's own; each thing it holds with its states, who moves it from one to the next, and what happens to whatever depends on it; for each value a person sees, what it is made of and where it comes from; what the other domains read from it | B.1 |
| `docs/03-behaviors/` | each person's journeys, and what they can do on each, by domain, every row `PLANNED` | A.2, A.3 |
| `CONCEPT.md`, its three last sections | Apps, by name and who each is for, as words, then what the first build holds: its module, its one or two apps, the journey it ends on, and what is sample data until later; the platform's name and its three-letter code; Data and limits, with the regime that governs each regulated record and what each plan allows; Open questions, each with what waits on it | B.1, B.2, B.3, R.1 |

Then make the concept's other sections from those pages, wire the repository, check it and commit:

```sh
spnutils repo docs concept
spnutils repo agent-sync
spnutils apps validate && spnutils data validate
spn-devex docs audit check .
```

- **The design language and the map of products stay in the workspace repository**, because they are the organization's. The concept links them and repeats neither.
- **Add the product and its repository to the organization's records** in `<org>-workspace`, with `spnutils data record add`: the repository in `<org>-org`, the product in `<org>-company`.
- **Read it once as somebody who was not there.** Open only this repository and ask what the first build would still have to ask. What 001 answered and the pages do not say is written now. What nobody answered is an open question with what waits on it.
- **A thin page is a page to write again.** A domain page that only names its domain, or a person with no journey, leaves the first build asking what the founder already said.
- **Sharing waits for a GitHub organization.** Where the organization has one, `spnutils repo create <org>-<product>-ts` from inside the folder makes it there; with none it stays on this machine and 002 runs all the same.

Then close 001 through the close gate, and offer the first build.

## The first build's acts, and their order is forced rather than chosen

The acts run in 002, after 001 has made the product's repository. **Read that repository first**: `CONCEPT.md`, the purpose pages, the domains and the planned behaviours, then the design language and the map in the workspace repository. Ask nothing they answer. Name each gap once, in section 0.1, and begin at the contract.

```
{org}-infra/                        spn.devex.repo.json  { mtype: INFRA }
  packages/infra-organization/        spn.infra.package.json   from workspace init
  packages/infra-platform-{spc}/      spn.infra.package.json   act 1

{org}-{product}-ts/                 spn.devex.repo.json  { mtype: APPS, stack: TS, infra: { organization, platform } }
  packages/  apps/  data/             from act 2
```

| # | The act | The command | Why it sits here and not later |
| --- | --- | --- | --- |
| 1 | Declare the platform, and point the product at it | in the estate repository: `spnutils infra scaffold platform <spc> --name "<Platform>" --ports <first> --product ../<org>-<product>-ts` | An app reads its platform's ports and hosts from this node, and the app scaffolds refuse a product that names no platform. `--product` writes `infra.platform` in the product's `spn.devex.repo.json`. The first port is a multiple of 500 that no other platform on the machine holds |
| 2 | The first module, and its contract written | `spnutils apps scaffold kind module-server -u <code> -c <CODE> --name "<Module>"` | It writes the module's contract package too, so never scaffold `contract` first: the module's scaffold then refuses. Write the contract now, generate its validators, its API description and its client, and leave the service's folder as scaffolded until act 7. `<code>` is the module's four letters, `<CODE>` the same in capitals |
| 3 | The dataset the pages run on | `spnutils data dataset add <org>-<spc>-<name> --name "<Dataset>"` with its records, then `spnutils data validate` | The pages come before the service, so they read records checked against the contract |
| 4 | Its web module, and its pages designed and written | `spnutils apps scaffold kind module-web -u <code> -c <CODE> --name "<Module>"` | It pins the contract act 2 wrote |
| 5 | Each web app the first build holds, never every app the concept names | `spnutils apps scaffold kind app-web -u <app> -c <XXXXW> --name "<App>" --categories <CATEGORY>` | The concept decides which apps exist. Scaffolding first is deciding by accident |
| 6 | **The gate**, C.4: a person finishes each journey in the running pages | the domain plugin's run skill | No service is built before it (`RULE.DEVEX.FUNCTION.147` · MUST · skill:spn-devex/bootstrap) |
| 7 | The module's service written, the app that mounts it, and a module only that app needs | `spnutils apps scaffold kind app-server -u api -c <XXXXS> --name "<Service>"`; `spnutils apps scaffold app-module <host app> -u <name> -c <CODE> --name "<Module>"` | The service goes behind the same client, so the pages stay. Then mount each module by one line, which no command writes: `{ moduleManager: new <CODE>RuntimeModuleManager() }` in the service's `src/index.ts`, the web module's pages in the web app's `src/modules/boot/entry/ui/components/AppRouter.tsx`, and each one's package in that app's `package.json`. Platform's own modules and its sign-in app need more: [Mounting Platform](#mounting-platform-and-its-sign-in-app) |
| 8 | What the estate must know | `implement` in the estate repository: the legal name and country, the cloud and its home region, the platform's domain and its owner's email; then `spnutils infra validate` | These are choices and not accounts, and the layers refuse to come up while one is empty |
| 9 | The provider keys | you name them and write each key empty; they fill the values | The provider registry fails fast at boot when a type or key is missing. A walk that ends in a running stack cannot defer this |
| 10 | Bring the organization up, then the platform | `spnutils infra organization up --apply`, then `spnutils infra platform up <spc> --apply` | The platform layer reads what the organization layer wrote. `--plan` prints what it would do |
| 11 | Register each app, run the stack, and say what they should see | `spnutils infra app up <package>`, then the domain plugin's run skill | This is the acceptance. The build ends on a platform that answers, not on a filled page |

- **Which versions the first build stands on is said before act 2.** `--support-version <version>` pins one Support release; without it the scaffold writes the newest the registry has. On a machine that holds local builds, `spnutils apps pins switch --to local <repo>` uses one. A repository with a local pin is never pushed (`RULE.DEVEX.FUNCTION.143` · MUST · check:local-pin), so sharing waits for a registry release that holds what it uses.
- **A later version is a small workstream of its own.** `spnutils apps pins switch --to registry <repo>@<version>` takes it, and the changelog between the two says what a breaking change asks for. A new module of SaaS Plane arrives this way, and the partner mounts it when they want it.
- **A fault or a wish for SaaS Plane is written where it was met**, as a suggestion on the open workstream: the package, its version, what happened and what was expected. Give the partner those words to send. Never patch an installed package.
- **Before the first push**, release the two estate packages with `spnutils infra release <package>`, organization first, and pin them by version in place of the paths.

### Mounting Platform and its sign-in app

**No command mounts Platform; its packages carry everything the mount needs.** The modules, the mount lines and the functions that build sign-in are all in the packages, and each package's own README holds the lines to write. Say this to the partner before act 7, never after.

**In the service that act 7 wrote**, in this order:

1. In `apps/<service>/`, `pnpm add @saasplane/module-server-iam-ts @saasplane/module-server-mdm-ts`. Identity and access needs master data beside it. Where pnpm reports a missing peer, such as `@saasplane/support-server-domain-ts`, add it the same way.
2. In `apps/<service>/src/index.ts`, add one line each to `modules`: `{ moduleManager: new MDMRuntimeModuleManager() }` and `{ moduleManager: new IAMRuntimeModuleManager() }`, each imported from its package.
3. Read `node_modules/@saasplane/module-server-iam-ts/README.md`, § Mount it and § Environment. It names every key: write each one empty in `apps/<service>/envs/local.env` for the partner to fill. On a machine, `<APP>_IAM_EDGE_DEBUG=true` with `<APP>_IAM_EDGE_ROUTE_DIR` stands in for the edge. Each other module of Platform is added the same way, from its own README.
4. In `<APP>AppManager.ts`, build sign-in from the functions `@saasplane/module-server-iam-ts` exports, in place of the `SPAuthProviderDefault` the scaffold writes: `prepareIAMAuthProvider(config)` is the auth provider, `prepareIAMEntryConfig(platformConfig.entry)` the entry config and `prepareIAMLimitProvider(moduleManagers)` the limit provider. `platformConfig` is `preparePlatformAppConfig(config)` of `@saasplane/support-server-domain-ts`, which reads the platform's own domain and names. The app manager stays the product's own and still writes its own `app` object. A service that reaches identity and access over the network takes the same names from `@saasplane/module-server-iam-ts/remote`. There, a service with a `PUBLIC` update must also replace `prepareDataReachScope`, as that README shows, or a visitor of the platform's own `www` could write. A rule of the product's own replaces one answer of `prepareIAMAuthProviderHandler()`, as the README shows. Until this is written, the service signs nobody in.
5. Once the layers are up, `spnutils apps migrate up <service>` runs the migrations.

**The sign-in app** is a web app of the product's own, never one installed whole:

1. `spnutils apps scaffold kind app-web -u identity -c <XXXXW> --name "Identity" --categories PORTAL`
2. In `apps/web-identity-ts/`, `pnpm add @saasplane/module-web-iam-ts @saasplane/support-web-ui-ts @saasplane/client-platform-api-ts`.
3. Read `node_modules/@saasplane/module-web-iam-ts/README.md`, § Mount it. The sign-in routes are one set, `IAMPublicRoutes`, and only this app mounts it. The person's own pages are `IAM_WEB_UNITS`.
4. The scaffold writes an app that boots on Support alone. Keep its files and their names, and change what they hold as `node_modules/@saasplane/support-web-ui-ts/README.md` § Boot an app through it shows: `index.tsx` takes its config from `preparePlatformWebAppConfig`, with `hasIdentity: false` in this app; `<CODE>AppManager.ts` builds its auth from `preparePlatformWebAuthProvider`; `AppRouter.tsx` is `preparePlatformAppRouter(…)` over what the app mounts; and `utils/pages.ts` lists each page with its address. Every other web app of the product boots the same way, without `hasIdentity`.
5. In every other web app's `envs/local.env`, `VITE_AUTH_IDENTITY_URL` is the identity app's address. In the identity app it stays empty.

`spnutils apps installed list` shows which of these packages the repository can reach.

### The two estate files, by level

**The scaffold writes both files in the three-level form, and a person adds rows only for a need** (`RULE.SUPPORT.INFRA.176` · MUST · skill:spn-infra/implement). Each level declares `resources`, `apps`, `modules` and `artifacts` in one grammar; the template writes each level's static pair, and every list starts empty. Nothing that is not declared is created, so a fresh estate costs only its static pairs.

```jsonc
// packages/infra-organization/src/spn.infra.estate.json — the organization level
"resources": { "organization": { "static": { "public": { "lifecycle": [] }, "private": { "lifecycle": [] } } } },
"apps":      { "organization": [] },
"modules":   { "organization": [] },
"artifacts": { "organization": { "sites": [], "datasets": [] } }

// packages/infra-platform-{spc}/src/spn.infra.estate.json — the shared level (once for each workload) and each environment
"resources": { "shared":      { "static": { "public": { "lifecycle": [] }, "private": { "lifecycle": [] } } },
               "environment": { "database": {…}, "cache": {…}, "queue": {…}, "storage": {…},
                                "static": { "public": { "lifecycle": [] }, "private": { "lifecycle": [] } },
                                "spaces": [] } },
"apps":      { "shared": [], "environment": [ …one row for each derived app… ] },
"modules":   { "shared": [], "environment": [ …the module set the domains imply… ] },
"artifacts": { "shared":      { "sites": [], "datasets": [] },
               "environment": { "sites": [], "datasets": [] } }
```

- **The derived app and module rows go to the `environment` level.** The organization's `apps` and `modules` are written empty, as are the shared lists; a row lands there later, when something the whole company or a whole workload reads is asked for. The first organization app stands the organization cluster and `{org}-obs` (`RULE.SUPPORT.INFRA.178` · MUST · skill:spn-infra/implement), so an empty list is what keeps a fresh organization free of compute.
- **A shared level stands only for a workload that has an environment.** The defaulted estate, `dev` alone, is one `NP` environment, so it stands three static pairs: the organization's, the `np` shared pair and `dev`'s own. No `prod` shared level stands until a `PROD` environment is declared.
- **`np` and `prod` are never an environment's setup** (`RULE.SUPPORT.INFRA.177` · MUST · skill:spn-infra/implement), because they name the shared level. The defaulted `dev` is safe.
- **SaaS Plane's signer is derived, never written.** The organization layer's admission always trusts the organization's own pipeline and SaaS Plane's release signer, whose public key ships with the blueprints package version the organization pins (`RULE.SUPPORT.INFRA.183` · MUST · skill:spn-infra/implement). Nothing about it is written in the estate and bootstrap sets nothing, so an app SaaS Plane ships runs later with nothing set per app. It is not asked, because no answer changes it, and it is read back with the derived set.
- **The dataset service is a later choice, never a default.** Do not add a `DSETS` row, or a database for it, at bootstrap. Offer it in the follow-ups, when the partner has data to keep outside git: the `DSETS` and `DSETW` rows at that level with `source: { package, version }`, and the level's database with its `datasets` schema, added through the `spn-infra` `implement` skill, tried locally before the cloud. Declared at the organization, it stands the organization's cluster and stack, which has a monthly cost the plan names before anything applies.

- **A partner holds no marketplace checkout, and nothing has to be said about it.** The mode follows from where they are standing, so `spnutils repo agent-sync` wires the published source. Their plugins resolve from the published marketplace, and the book reaches them as a published rendering rather than a path they can open.
- **Acts 9 to 11 are the acceptance.** A partner who has never seen this estate finishes the build, runs the local stack, and sees their platform answer. Anything short of that is a form somebody filled in.
- **Act 10 goes through the CLI's own doors.** `infra organization up` and `infra platform up <spc>` are the commands, and `tofu apply` is never hand-run, locally or anywhere else.
- **Stop at the end of each act and say what it produced.** The developer is watching a workspace appear out of nothing, and a silent run of the whole build gives them nothing to correct.

## Act 9 — the provider keys, and the pause while they are filled

**This act is a hard stop, not a nicety.** The provider registry fails fast at boot when a type or a key is missing, so a build that ends in a running stack has to have asked for them.

`workspace init` wrote the saasplane env's **shape** and derived no key, by design. The values are theirs.

**What you do here, in order.**

1. **Name the keys the platform will look for**, from the outside services the answers named, and say what each one is for. Email, SMS and storage are the families that stop a boot, and the first provider seed needs a value for each.
   With no email or SMS service yet, `<APP>_NTF_DEBUG=true` writes each message to a file under `.debug/ntf-deliveries` and sends nothing.
2. **Say what breaks without each one** — plainly, so they can decide which they need today and which can wait.
3. **Point them at the saasplane env** and stop. Their own keys go in the `spnutils:dev` region, which no run reads or writes.
4. **Wait.** Then confirm the values with `spnutils workspace env show`, which prints a value nobody typed and shows every typed value as set or unset. The ground's `keys` item turns Done on it.

- **Never print a value back, and never read a region of that file onto the screen.** A transcript outlives the session that wrote it, and a printed credential is exposed from that moment. `refs/devex/workspace/workspace.md` § The saasplane env carries the rule.
- **Confirm presence, never content.** The status command answers *is it set* without answering *what is it*, which is the only question you need.
- **A key they choose to skip is an answer.** Say which family will refuse to boot, and let them decide. Do not fill one in, and do not invent a test value.

## Act 10 — bring the layers up

The organization layer comes up once for each machine, and the platform layer reads what it wrote.

```sh
spnutils infra organization up --apply
spnutils infra platform up <spc> --apply
```

`<spc>` is the platform's code, from the map of products (1.3), and it comes straight after the verb (`RULE.DEVEX.UTILS.072` · MUST · skill:spn-devex/build). No environment entry selects a platform.

- **The CLI's own doors, always.** `tofu apply` and `tofu destroy` are never hand-run — not in the cloud, and not locally either.
- **Stop after each and say what it produced.** A partner watching an estate appear has no way to tell a slow layer from a stuck one unless you say.
- **A refusal here is information, not a blocker to work around.** Name what refused and what it was reading, and stop. An estate brought up by hand is an estate nothing can reason about afterwards.

## Act 11 — run it, and say what they should see

**Act 11 is the acceptance the build exists for.** Hand the run to the domain plugin's run skill, which owns how a platform of that stack starts.

Then say, in plain words, what they are looking at:

- **Which surface to open**, by name, and what answering looks like.
- **What the platform does now** — sign-in through `IDENTITY`, and the consoles their business models opened, each in its brand or the design system's own look.
- **What is deliberately empty.** A skeleton has no business logic and a fresh platform has no data, so an empty console is the correct result rather than a failure.

## Closing the first build

**It closes when the platform runs and they have seen it answer**, and the reply names what the partner plans next: one workstream per module, the design language rounds on the running apps, the cloud walk with the ground's `CLOUD` items, and, as an offer and never a default, the dataset service at the level that needs it. Each of the two short workstreams closes through the workspace chapter's close gate. Say in one line what landed: the product's repository, the versions it pins, the surfaces that came up, and where the decisions now live. **The decisions outlive the workstream inside `CONCEPT.md` and the constructs**, which the work writes, so closing loses nothing.

## The joining path

**Ask one question: where the team lives** — its GitHub organization, or its estate repository (`RULE.DEVEX.FUNCTION.107` · MUST · skill:spn-devex/bootstrap). Then, stopping after each step to say what it produced:

1. **Mint the workspace** where `.spndevex/` is not yet the workspace's, with `spnutils workspace init <code> --name "<Name>" --github <org>`, the code and the name their team uses, and open a workstream with the subject `joining`.
2. **Clone the repositories the estate declares**, each beside the others, and wire each with `spnutils repo agent-sync`, then `spnutils workspace agent-sync`.
3. **Walk the sign-ins and the keys**: GitHub and the registry as the ground checks them, then the provider keys the team keeps, named and filled as act 9 says.
4. **Bring the local stack up from the pinned versions**, `spnutils infra organization up --apply`, then `spnutils infra platform up <spc> --apply`, and run it with the domain plugin's run skill.
5. **Close on an onboarding read**: the vision, the concept, what is built, and where the newcomer's first task sits. Then close the joining workstream.

**It asks no estate question and creates nothing beyond the local workspace.** Nothing is created in GitHub or in a cloud, and nothing is decided: the team's foundation already holds every answer.

## Where they stand, read from the ground

Day zero is not a switch. It is the first rung of a ladder, and you work out which rung they are on by reading the workspace rather than by asking.

| Rung | What the ground shows | What you offer next |
| --- | --- | --- |
| 0 · empty | Only the repositories `workspace init` makes, or none, and no workstream | The door |
| 0b · organization open | An open `organization` workstream with sections still Pending | The next Pending section, from `layout show`; never question one again |
| 1 · organization decided | 001's read-back has the founder's yes, and no `APPS` repo exists | [001's last act](#001s-last-act--the-first-products-repository) |
| 2 · repository, no concept | An `APPS` repo exists. No `CONCEPT.md` at its root, or one with no domains | Finish 001's last act, or `ideate` where there was no 001 |
| 3 · concept, no code | `CONCEPT.md` present. No `spn.apps.kind.json` below it, or very few | The first build, 002, from what the concept says |
| 4 · building | Apps and modules present, suites running | The contract-first loop, and the review gate each contract change opens |
| 5 · never run locally | Code present. No local estate state, nothing pinned | the local stack, below — the layers in order, and what each one owns |
| 6 · running, not deployed | Local green. No cloud environment answers | The cloud walk, phase by phase — which is where a finished foundation leaves them |

Two cheap signals carry most of this. Whether the product's `CONCEPT.md` exists says whether 001 finished, and whether a package stands below it says whether 002 began. Both are one file read.

`spnutils workspace status` lists the workstreams, the closed ones too. None closed means explain more; many closed means get out of the way.

## Open with a greeting, and end with the door

A session that opens with a status dump greets nobody. Greet them, then show the ground, then leave one open question — never a menu of options beyond the door's three paths.

> Welcome to SaaS Plane — your workspace is set up, and nothing is decided in it yet. A clean start.
>
> Are you starting a new platform, joining a team that already has one, or just looking around? If you are starting one, I ask a few questions here, then write your organization's workstream, every decision marked as still to answer, and we go through them together. It ends with your first product's repository, with its concept and docs, and the first build starts there; the partner plans the rest, one small workstream at a time, until your platform runs locally. If you are joining, tell me where your team lives and I set the rest up. Looking around creates nothing.

That is the door a partner meets: they ran `spnutils workspace init <code> --name "<Name>"` before they opened the window, because the floor it writes is what brings the plugins here. In a folder nobody minted, which is a builder's case with the plugins at user scope, the door says the folder is empty and offers to mint the workspace as well.

## The workspace, one level above the repo

A repo is wired by `repo`; the folder the repos sit in is minted by `workspace`. They are different levels with different writers, and the workspace level is the one people forget exists.

| Command | Does | Touches |
| --- | --- | --- |
| `workspace init` | mints the folder — the permission floor, the marketplace, the state directory, the engine check — and makes or clones the organization's three repositories | the workspace root and the three repositories |
| `workspace agent-sync` | brings the floor back to what the members imply | the workspace root |
| `workspace status` | the orientation — members, world, wiring, every workstream, and any split-plan row still unlanded | reads only |
| `workspace worktree add <NNN>` · `remove <NNN>` | opens and removes the workstream's worktree set, `.worktrees/<NNN>-<subject>/`, with the branch `feat/<nnn>-<subject>` cut from `origin/develop` in each repository its rows name (`--from <branch>` cuts a fix's set from `main`, `uat` or `qa`) | the set, never a member |

**The saasplane env sits one level above again: `~/.spnenv`, one file for every SaaS Plane value.** `init` and `sync` provision its **shape** — five marked regions, the producer and managed regions rewritten whole, the devex region's two tokens written once when missing, the keep region laid out. **They derive no key from a declaration.** You add a key when you build what needs it, and the developer supplies the value. The tool writes no shell profile, and you never edit one either. **Never print or expand a value from that file** — test that a key is set, and nothing more. Run `init` inside a scratch folder and it rewrites the real saasplane env, so point `HOME` at a temp directory for a demo. Read `refs/devex/workspace/workspace.md` § The saasplane env for the regions, the layout and the namespacing rule.

**A workstream is opened, worked and closed by `spn-devex workstream`**, and its records say where it stands. When work earns one, what is asked before it opens and how it moves is in `refs/devex/workspace/workstream.md` § Shape the work. Before one starts, take the agent update and reload (`RULE.DEVEX.AGENT.049` · MUST · short); `refs/devex/workspace/workspace.md` § *Open a workstream with the agent update* has the steps.

## The local stack, once the workspace stands

**Nothing about a local stack is hardcoded by the caller.** Ports, hosts, schemas, and modules are read from the declarations the repo pins. That is what makes the same commands correct in every repo, and it is why a command that assumes a port is a bug even when it happens to work.

### The layers come up in order

| Layer | Scope | Owns, locally |
| --- | --- | --- |
| **organization** | once per machine | the machine's trust bootstrap — the local certificate authority, its one trust prompt, the local resolver, the shared ingress |
| **platform** | once per platform | the platform's container group — the shared data and messaging engines the declaration names, and each installed module's local rendering |
| **environment** | — | **cloud only.** The machine is one environment, so no local form exists and targeting it locally is refused by name |
| **app** | per service or web app | schemas, per-schema roles, a local certificate, an ingress vhost — read from the app's `spn.apps.kind.json` and env against the pinned platform |

The layers are nouns — each has `plan`, `up`, `down`, and `status`; the app has `up` and `down`. Bring them up in order; a lower layer that is missing is the usual reason a higher one will not start — locally `up` converges the prerequisites below it in place. The app layer registers an app against the platform stack — it runs no containers of its own.

### A hosted vendor is a module, not a lifecycle of its own

**There is no vendor command.** A vendor you *run* is a module (`infra-module-{code}`, named by purpose, never by product) whose local rendering is a container in the platform layer's group. It appears because the platform declaration carries its row, comes up with the platform layer, and its footprint leaves when the row does. A vendor reached over the network is application configuration behind a support seam — the estate never sees it.

### Destructive operations

**A `--clean` teardown wipes the state that layer holds, and a local stack is frequently shared with other work on the same machine.** So:

- It runs **only on an explicit instruction**, never as an inferred step toward something else. In alpha a local reset, a bring up and a bring down are the agent's call, with the named target and the known-good code still holding; elsewhere only on an explicit instruction.
- It runs against a **named target**. If the request did not name one, ask — this app, this platform, or all — rather than choosing.
- It runs **after** the code is known good. Regenerate and build to green first; resetting onto broken code wastes the whole cycle and produces a failure that says nothing.
- A cloud change asks the developer each time, in alpha and after: in alpha an apply, a cloud reset or teardown, and a push to spn-infra's main wait for the developer's approval, asked each time.

### Diagnosing

Work down the layers, not across the symptoms:

1. Is the layer below up, and does its own status command report healthy?
2. Does the declaration actually carry what you expect — the port, the schema, the host?
3. Is the value it needs set at all — a provider credential or a module fact in the saasplane env, `~/.spnenv`? Test that the key is **set** with `spnutils workspace env show`, and never print or expand it (`refs/devex/workspace/workspace.md` § The saasplane env).
4. Was the app layer ever registered for this app?
5. Is something already holding the port — a stale watch process or a previous run?
6. Only then look at the application's own logs.

Most failures that look like application errors are a layer that is not up or an app that was never registered.

### The lines that hold

- **Read the manifest; never assume a value.** Two repos on the same platform do not share ports, hosts, or schema names.
- **Certificates and hosts are provisioned, not hand-edited.** A hand-added host entry survives until it silently disagrees with the generated one.
- **Provisioning starts things; it does not prove them.** Report what is up and on which hosts, then hand to the verify skill for health checks. Do not claim a stack works because it started.
- **Leave the machine as you found it** unless told otherwise — stop what you started, and never leave a debug-mode service running for someone else to discover.

Wear `refs/devex/agent/lenses/infra.md` throughout — a resource that is not declared in a manifest, or a name typed by hand, is the finding to raise before anything comes up.

## What this skill never does

- **Never invent an organization code, a platform code, or a domain name.** Those are theirs, and every later name derives from them.
- **Never invent a legal entity, an owner's name, or a cloud region.** These are the three an agent reaches for when it wants to be helpful, and all three end up in a manifest somebody signs.
- **Never ask them to type a skill or a `spnutils` command after the install and `workspace init`.** Running them is yours.
- **Never mark a ground item Done on their word, and never read a cloud account before their yes at that step.**
- **Never print a provider key back, and never read the saasplane env onto the screen.** Confirm that a key is set; never confirm what it is.
- **Never run an act whose input nobody supplied, and never make the product's repository while `layout check` refuses.** A default you chose quietly is the hardest kind of decision to find later.
- **Never hand-write a manifest, a settings file, a scaffolded folder or a record of the workstreams dataset.** The command that owns it writes it, and a hand-made copy drifts from the standard on the day it is created.
- **Never add, drop or reorder a round, section or page of the layout.** Drop a part by the founder's words; change the shape only through the book and the plugins.
- **Never ask a question before the workstream exists**, beyond the door's chat questions. An answer given to a session with nowhere to put it is an answer the next window cannot read.

## The rules this step holds

<!-- Generated by the plugins build from `spn-devex/src/refs/rules.json`. Change the book, never these lines. -->

- **A new platform starts in two short workstreams, and the partner plans the rest** (`RULE.DEVEX.AGENT.193` · MUST · skill:spn-devex/bootstrap)
- **Bootstrap is no stage: it comes before the seven, and `DEVEX_BOOTSTRAP` is a skill that reads at ideate** (`RULE.DEVEX.FUNCTION.063` · MUST · skill:spn-devex/bootstrap)
- **The local stack keeps one domain for each app and one database, and a workstream resets and migrates it rather than registering a second host or database** (`RULE.DEVEX.FUNCTION.080` · MUST · skill:spn-devex/bootstrap)
- **Bootstrap opens on a door with three paths — start a new platform, join an existing platform, or just look around — and only the first two create anything; after the one install and `spnutils workspace init`, every skill and every `spnutils` command is the agent's to run** (`RULE.DEVEX.FUNCTION.105` · MUST · skill:spn-devex/bootstrap)
- **The accounts and sign-ins no tool can create are the Ground page of the first workstream, each item with the check that says it is already done; the agent checks the ground and never decides it, an item turns Done only when its check passes, and a check that reads a cloud account runs only with the developer's approval at that step** (`RULE.DEVEX.FUNCTION.106` · MUST · skill:spn-devex/bootstrap)
- **The joining path asks one question, where the team lives — its GitHub organization or its estate repository — then mints the workspace, clones and wires the repositories the estate declares, walks the sign-ins and the team's provider keys, runs the local stack from the pinned versions, and closes on an onboarding read; it asks no estate question and creates nothing beyond the local workspace** (`RULE.DEVEX.FUNCTION.107` · MUST · skill:spn-devex/bootstrap)
- **A new platform's first workstream, 001, the organization and its first product, is written from bootstrap's layout data after a few questions in chat — the path, who the platform is for and the product in one sentence — and the second, 002, the first build, is written from the same data when the partner takes it; the partner plans the rest** (`RULE.DEVEX.FUNCTION.108` · MUST · skill:spn-devex/bootstrap)
- **Each web app's surface categories are named, `MARKETING`, `RESOURCES`, `MARKETPLACE`, `DASHBOARD` or `PORTAL`, and never only `SITE` or `APP`** (`RULE.DEVEX.FUNCTION.109` · MUST · skill:spn-devex/bootstrap)
- **A product's shape runs from high level, to contract, to real units, and the service waits on the gate** (`RULE.DEVEX.FUNCTION.147` · MUST · skill:spn-devex/bootstrap)
- **The workspace repository's `data/datasets/<org>-org/records/workspace-function.json` seats the people who decide each function, by the `login` listed in `workspace-person.json`, and the person who ran `init` is seated on LEADERSHIP, PRODUCT and ENGINEERING** (`RULE.DEVEX.TEAM.016` · MUST · skill:spn-devex/bootstrap)
- **`workspace init` takes a code and a name on every run, and `--github` only to share** (`RULE.DEVEX.UTILS.537` · MUST · skill:spn-devex/bootstrap)
- **The keep region is written in one order, by names alone, and the agent manages it with `env` commands that never print a value** (`RULE.DEVEX.UTILS.541` · MUST · skill:spn-devex/bootstrap)
- **A session opens on generated orientation read from the workspace and never typed, and an empty workspace is asked the estate questions instead of being read** (`RULE.DEVEX.WORKSPACE.045` · MUST · skill:spn-devex/bootstrap)
- **Identity is carried by a manifest per system, and each is read by exactly one** (`RULE.DEVEX.WORKSPACE.398` · MUST · skill:spn-devex/bootstrap)
- **Only a repository whose world has a realization carries claims; every other world declares its world and its name, and nothing else** (`RULE.DEVEX.WORKSPACE.399` · MUST · skill:spn-devex/bootstrap)
- **Every package reference uses one grammar, whatever it points at** (`RULE.DEVEX.WORKSPACE.400` · MUST · skill:spn-devex/bootstrap)
- **A repository declares its world, and *no claim* is itself a value rather than a missing file** (`RULE.DEVEX.WORKSPACE.464` · MUST · skill:spn-devex/bootstrap)
- **A root's shape and its documentation seats derive from the world it declares, and a node's from its own manifest** (`RULE.DEVEX.WORKSPACE.465` · MUST · skill:spn-devex/bootstrap)
- **Where teams build their own services in their own repositories, each service is known to the others by its published client and its events, never by its source** (`RULE.DEVEX.WORKSPACE.513` · MUST · skill:spn-devex/bootstrap)
- **A page is created when its work starts, or with every one of its sections naming what it waits on; a workstream written from a layout opens all its pages at once, and none of them is empty, because each section says what it still needs and what it waits for** (`RULE.DEVEX.WORKSPACE.539` · MUST · skill:spn-devex/bootstrap)
- **The layout data is the workstream's structure, kept in the plugin as data and read-only: its rounds, each round's sections and subsections, the views that start a round and the views that join it, the pages, and where each one lands; a change to it is a change to the book and the plugins, never to one workstream** (`RULE.DEVEX.WORKSPACE.540` · MUST · skill:spn-devex/bootstrap)
- **An answer is recorded once, as a decision in the founder's words with its day, and every section that uses it cites that decision; a changed answer reopens every section that cites it, marking each `PROPOSED` again** (`RULE.DEVEX.WORKSPACE.541` · MUST · skill:spn-devex/bootstrap)
- **A repository's world is one of FOUNDATION, WORKSPACE, DEVEX, APPS, INFRA, CLAUDE_MARKETPLACE or GENERAL, and a workspace repository's manifest holds its organization alone** (`RULE.DEVEX.WORKSPACE.584` · MUST · skill:spn-devex/bootstrap)
- **`workspace init <code> --name "<Name>"` is the one day-0 command, with or without `--github <org>`, and the repositories it makes start thin** (`RULE.DEVEX.WORKSPACE.585` · MUST · skill:spn-devex/bootstrap)
- **A scaffold writes only what init knows, and a provider is asked for when the work first needs its category** (`RULE.DEVEX.WORKSPACE.586` · MUST · skill:spn-devex/bootstrap)
