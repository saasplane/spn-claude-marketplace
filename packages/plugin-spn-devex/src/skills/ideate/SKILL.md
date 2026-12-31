---
name: ideate
description: Decide what a node IS, and design a requirement inside that shape - its boundary, its domains, its surfaces, its architecture, captured in the repo's CONCEPT.md at the repository root (a concept belongs to a repo root, never to a node). Use when starting a platform, repo, module, app or package; when someone wants to conceptualize or think something through before building; or when a requirement turns out to need a new domain, a moved boundary, or a split module; or when a node's docs have moved ahead of its concept and someone asks for the concept to be brought up to date. Interactive by design - it works one agreed block at a time and never drafts a whole concept in one pass. Stack-agnostic.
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
        "path": "spn-foundation/docs/04-capabilities/01-devex/01-lifecycle/01-ideate.md",
        "section": "The challenge round",
        "seen": "0cdd3d65"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md",
        "section": "Masthead and opening",
        "seen": "016a0f07"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/08-stylesheet.md",
        "section": "Argument and explanation outlines",
        "seen": "306396fa"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/06-blocks.md",
        "section": "Two writing passes",
        "seen": "e8e06567"
      }
    ]
  }
}
-->

# ideate — decide the shape, one agreed section at a time

**Read [`refs/devex/workspace/workstream.md`](../../refs/devex/workspace/workstream.md) before acting.** It holds the loop this skill runs inside: how a prompt is read, where a new ask goes, what a prompt does while work runs, and how a reply closes.

A boundary nobody decides still gets drawn: the first three features draw it, implicitly, and by the time anyone notices, moving it means moving everything built inside it. **That is how projects go wrong slowly** — in the twenty minutes nobody spent deciding what the thing is and, harder, what it deliberately is not.

Your output is exactly one file: **`CONCEPT.md` at the repository root**, beside `spn.devex.repo.json`. A concept belongs to a repo root, never to a node (`RULE.DEVEX.WORKSPACE.080` · MUST · check:doc-check). Nodes carry `README.md` alone, so ideating a node lands as sections of its repo's concept. Never `docs/`, with one exception: on a partner platform the industry brief goes in the partner's own purpose part (`RULE.DEVEX.AGENT.099` · MUST · skill:spn-devex/ideate). Never code.

## One skill, three modes — and `plan` is not a fourth

**`PLAN` left the DevEx stages and folded in here** (`RULE.DEVEX.FUNCTION.062` · MUST · skill:spn-devex/ideate). It named an output as if it were a phase, which is why it never had a command surface of its own. **Planning is not a skill, and the absence is the design**: this skill covers both deciding what a node **is** and designing a requirement **inside** that shape.

Pick the mode from the argument — `shape` · `design` · `decision`. Where none was given, infer it from the request and say which you picked.

| Mode | When | What it changes |
| --- | --- | --- |
| **`shape`** | a requirement needs a new domain, a moved boundary, or a split module | `CONCEPT.md` — the boundary, the domains, the surfaces. **The rest of this file is this mode** |
| **`design`** | a requirement fits an existing domain | the owning docs, as `🔮 planned` rows |
| **`decision`** | a deviation from a golden path, a breaking change, or a doc-versus-code conflict | one register row |

### Mode: design — a requirement becomes rows in the docs that own it

**Spec-first, and no interim artifact** (`RULE.DEVEX.FUNCTION.007` · MUST · skill:spn-devex/ideate): the design is written **into the owning docs as `🔮 planned` rows** — never to a scratch file, never to a `tasks/` tree. Implementation later flips statuses instead of reconciling two documents.

1. **Restate the requirement** in one paragraph, in the asker's own words.
2. **Classify it**: new capability · additive change to an existing contract · **breaking** change · pure fix. **A breaking change stops here** — reroute through the versioning path and record it in `decision` mode. A breaking change never rides in as a plan row.
3. **Locate ownership** — which module owns the capability. Where none does, this is a scaffolding conversation first, and the ladder is *use → configure → generalize into the platform → build domain-specific*; descend only with a reason. **A partner's own list is the configure rung**: suppliers, assets or any kind of record only the organization knows the shape of is a CUSTOM record type in an organization's dataset, with Records' tags, comments, attachments, custom fields and history, and it is not a new module (the rule that tells SYSTEM from CUSTOM is in `refs/support/data/records.md`, spn-apps). Then propose **the construct the ask needs, and no more** (`RULE.DEVEX.WORKSPACE.194` · MUST · short): its patterns, correct on their own. What it makes possible later is one line, *later, not now*, never a row or an option. Until an arc row owns the subject, put what you need decided as a suggestion in chat, `S<n>`, as a whole card, in the card's own order: why, what, the views that spoke, lettered options and the one you recommend (`RULE.DEVEX.WORKSPACE.199` · MUST · check:stop).
4. **Write the rows**, into the repository's own docs tree, under the domain the module belongs to. **The seats, what each holds and the row grammar are `refs/devex/workspace/docs/doc-sets.md`** — read it there rather than from a copy. Where the node is in a declared stack, that stack's own planning notes are `providers/{stack}/skills/ideate/plan.md` in the domain plugin, and the stack comes from the nearest `spn.devex.repo.json`.

### Mode: decision — one register row

A row is `| id | construct | ruling | why | date |`, the id `RD.<DOMAIN>[.<SUBDOMAIN>].<NNN>` — the group named for a folder of the repository's own `docs/02-constructs/` tree, numbered per group. **Ids are never reused and a correct id is never renumbered.**

**The `why` column is the load-bearing one.** A row without it is a rule nobody can re-derive, and the next person to hit the same problem argues it from scratch. Say what the alternative costs, in specifics — never *for consistency*.

Name the register it belongs in: the workspace's own `docs/registers/decisions.md`, or the foundation book's for a foundation-level rule.

### Hand off by naming the next skill

`shape` and `design` → `new` where scaffolding is needed, otherwise `implement`. `decision` → done, or `review` where the ruling needs a second reading.

**Each role is served by the skills of its own work, and you fill every role nobody holds** (`RULE.DEVEX.AGENT.249` · MUST · skill:spn-devex/ideate): the founder or product person is served by `spn-product:brief`, `spn-product:shape` and this skill; the architect by this skill, `build` and a provider's `implement` contract step; the designer by `spn-surface:language`, `spn-surface:design` and `implement`'s web steps; the engineer by a provider's `implement`, `run` and `verify` and the estate's `implement`. Never ask a person to switch a skill; say which role you are taking and leave its decisions with them.

A page that the requirement holds → the `design` skill of the surface plugin, after the contract and before `implement` (`RULE.DEVEX.AGENT.194` · MUST · skill:spn-devex/ideate). It draws the real units that will ship, keeps no tree file beside them, and names in the page's header the person, the step of the journey and the facts of the data; Figma is an optional sync from those units. A section of figures that are already records is a data section that draws a known dataset's typed records, never figures typed into the page (`RULE.SUPPORT.SURFACE.711` · MUST · skill:spn-surface/language). The contract it follows is a translation of the construct's *Contract term* column (`RULE.DEVEX.AGENT.195` · MUST · skill:spn-devex/ideate), so every term the construct defines has its contract term and the contract holds nothing the construct did not decide.

**Every ask is read for who it is for before it is shaped** (`RULE.DEVEX.AGENT.223` · MUST · skill:spn-devex/build). It is about one product, or about how everyone should work. Where that is unclear, take the narrower reading, say which you took, and offer the wider one. A workstream's change records it as its `reach`, `PRODUCT` or `EVERYONE`.

## Two directions, and the source decides which

| The node has | You are | Where the words come from |
| --- | --- | --- |
| nothing yet | **ideating** — the four gates below | the person, one block at a time |
| seats that already answer it | **harvesting** — summarizing up | the seats, cited |
| an industry it is built for, on a partner platform | **bridging** — the brief, before the gates | the industry brief, which the lenses write first |

**Harvesting is not a shortcut past the gates. It is the same loop with a different source.** You read the seats, write the block at concept altitude, and show it before landing it — never a whole section, never several at once.

- **Filling is correct here; inventing still is not.** A harvested block says nothing the seats do not, and it names the chapters it was read from. Where the seats are silent, that part stays `DRAFT` and re-enters the ideating path. Do not close the gap with something plausible because the rest of the block reads complete.
- **Summarize up, do not copy across.** A chapter states depth; a concept states shape. A harvested block carrying a field list, a folder table or a signature has been copied rather than summarized, and is wrong at this altitude.
- **The person still sets the status.** A harvested block is `DRAFT` until they read it. That the seats already say it is not agreement that the concept should.
- **Where sources disagree, stop and say so.** Two seats contradicting each other, or a seat contradicting a standing decision, is a register row — never something you resolve quietly while summarizing. Harvesting is when contradictions surface, because it is the only time anyone reads a whole domain at once.

## The loop — four gates, in order

**A repo has one concept, however many nodes it grows.** Adding a package, app or module changes *sections* of the repo's concept — a `CONCEPT.md` beside a node manifest is always wrong (`RULE.DEVEX.WORKSPACE.080` · MUST · check:doc-check). When a node is scaffolded, ask whether the concept needs a new section or a moved boundary; never offer the node a concept of its own. This is the likeliest wrong turn on a growing repo, because the node feels like the thing being decided.

**You do not draft the whole document and present it.** Each step is a gate: you produce one thing, the person reviews it, and only then do you move on. This is the entire mechanism — a concept produced in one pass is a concept nobody agreed to.

### Before the gates — the industry brief, on a partner platform

**On a partner platform, the lenses write the industry brief before the boundary is drawn** (`RULE.DEVEX.AGENT.099` · MUST · skill:spn-devex/ideate). The partner describes its business in its own words and never learns the constructs to do it; that bridge is yours.

- **Each lens learns its share of the industry for its own discipline**, from named sources, and maps it onto the constructs: the domain model becomes modules, a rule becomes controls, a workflow becomes journeys. `refs/devex/agent/lenses.md` says which lens learns what, and where each lands.
- **Write it once, in the partner's own purpose part**: the industry, its people and buyers, its workflows and words, its data and exchange standards, its rules and its usual systems. Each fact names its source and the date it was read.
- **Read it before you research again**, and refresh the part your lens owns when it is stale.
- **The brief is a source, never an agreement.** What the concept takes from it still goes through the four gates below, one block at a time. Where the industry and the SaaS Plane way meet badly, raise it rather than bending either one.

### 1 · Boundary

Shortest, and first. **What this node owns, and what it deliberately does not.** Ask both; write both. It lands in the `What` section, as list items.

- **The refusal must be as specific as the inclusion.** *"Not payments"* is a boundary; *"we'll keep it focused"* is not.
- Nothing else starts until this is agreed, because every later section inherits it.

### 2 · Outline

Propose the head and the section list **for this kind** — and get the *set* agreed before writing any of it, so nobody writes a section that should not exist.

Every concept opens with a head (the punchline, the statement and the description) and runs the same outline: Overview, Why, Vision, Who, What, How, Goals, Domains and Start here, then the shipping sections where the repo owes them, then a closing section. What varies by kind is what Domains holds:

| Kind | What its Domains hold |
| --- | --- |
| `FOUNDATION` (repo) | what it standardizes · what it refuses to standardize · the parts |
| `APPS` (repo) | the domains it will hold · the surfaces · why each project is separate |
| `SUPPORT_*` | the capability offered · the engines behind the seam |
| `MODULE_*` | the outcomes · the seams it may name · what it must not reach |
| `APP_*` | what a person can do with it · what it composes · its run shapes |
| `TOOLCHAIN` · `CLIENT_API` | **none** — neither has anything to ideate. Say so and stop |

### 3 · Section by section

One section: **preview it, wait, then write it.** Never two at once, never the whole thing. **Write it as a glance**: a lead sentence, at most one list, small table or figure, and one link to the pocket that holds the depth. A sentence the glance leaves out goes to that pocket, never to the bin.

- **Ask; do not fill** — when ideating. A section the person has not decided stays `DRAFT` with three lines. **Inventing plausible detail is the failure mode**, because it reads as agreement and gets built on. When *harvesting*, the seats are the source and filling from them is the job. What stays banned in both directions is writing a sentence no person and no seat has said.
- **Status is theirs to set.** `DRAFT` while being ideated · `AGREED` once reviewed and safe to build against · `REALIZED` once the seats and code carry it. Nothing becomes `AGREED` because it reads well.
- **Draw the shape where the section is a shape.** A repository's projects and their dependencies; a module's seams. Use the diagram grammar a workstream's pages use, so a concept diagram and a workstream's diagram read as one system.
- **Stay at concept altitude.** A field list, a table schema, a method signature — all of these mean you have left ideation. Say so and stop.

### 4 · Open

**Before you raise any card, at any number of signs, ask yourself: do the developer's own words in this exchange already answer it?** Where they do, record the answer with their words quoted and raise no card. The check that stops a reply for lacking a whole card accepts that record, and a question answered once is not asked again.

Every unanswered question is a card with **real options and a recommendation**. A card with no options is a status update; a card with no recommendation makes the person do the analysis twice. **The shape is [`refs/devex/workspace/docs/decision-cards.md`](../../refs/devex/workspace/docs/decision-cards.md)** — the same one every open item uses, here and everywhere else.

- **Before a card is raised, at any number of signs, ask whether what the developer already said in this exchange answers it** (`RULE.DEVEX.FUNCTION.116` · MUST · skill:spn-devex/ideate). Where it does, record the answer with their words quoted and raise no card.
- **The stage ends when the questions are answered, not when they run out.**
- **An expansion is made on request, and which kind it is depends on what was asked.** A question too large for an Open card needs somewhere to be **argued** — that is a page of the workstream, whose Overview argues under *Why*, *What*, *How* and *Risks* (an old-shape workstream's page is `approach.html`), never a file of a repository. A section too big to review in place needs somewhere to be **read** — that is an overview, written in the README of the domain it expands, which the docs site draws. A concept states shape, so someone wanting the detail is asking for the expansion, not for a longer concept. The routing test is whether options were weighed and one chosen (`RULE.DEVEX.WORKSPACE.102` · MUST · check:doc-check) (`RULE.DEVEX.WORKSPACE.103` · MUST · check:doc-check). Either way the section names the file and the file names the section back. **Offer; never start one unasked**, and never write one to make a concept look finished. A concept whose sections have none is the normal case, not an incomplete one.
- **An approach page or an overview opens on a masthead of three levels, and each is plain language** (`RULE.DEVEX.WORKSPACE.182` · MUST · check:doc-check) (`RULE.DEVEX.WORKSPACE.187` · MUST · check:doc-check). A page template is one head, for you alone, and the clean page below it. Start a hand page with `docs page add`, which writes the two lines that load the shared stylesheet and script. Keep those two lines, and add no `<style>` block and no inline script: every page links one version of the shared files, so a fault in the styles is fixed once (`RULE.DEVEX.WORKSPACE.214` · MUST · check:doc-check). The approved masthead for each kind, a poor example for each level and the check before saving are in [`refs/devex/workspace/docs/doc-sets.md`](../../refs/devex/workspace/docs/doc-sets.md) § Every page opens on a masthead of three levels. An approach page's masthead carries no project shorthand — an arc number, a question number or a release name the sentence does not explain — and the workstream number that opens its `h1` is not part of the Title.

  | Page | Title | Description, one plain sentence | Summary, one paragraph |
  | --- | --- | --- | --- |
  | approach | the page's name | the decision it plans | what changes · why read it · how the page runs |
  | preview | the preview's name | what you are asked to decide from the page | what the page shows · why look at it · how the page runs |
  | concept overview | the domain's benefit line | the domain's what line | what this domain covers · why read on · what the pages below cover |

  Plain means everyday words, one idea a sentence, no numbers, no slogan, no figure of speech, and no book word the same sentence does not explain. The argument starts in the first section: for an old-shape approach page that is `Why`, then `What`, `How`, `Open` and `Deferred`, with no `Terms` section. **Write the Title and the Description yourself, from the kind's row and its approved example, and keep them current as the page grows** (`RULE.DEVEX.WORKSPACE.205` · MUST · check:doc-check); do not ask the developer to approve one. The foundation Concept page's Title and Description are the one exemption, fixed by `DEC.DEVEX.WORKSPACE.143`.
- **A page of every kind is written in two passes, the text first and the blocks second.** The first pass writes the page kind's sections, and under each subsection a topic name, its claim and its content in plain sentences, with no block chosen. The second pass takes each subsection in turn, reads what its content is, and picks the block that shows it best. A page shown to the developer holds no placeholder and no empty section. A page of the Docs site is the exception to the masthead above: its head is its own (eyebrow, title, one-sentence description, head facts, summary, facts grid), read from the page's head block, and its body opens on `## Overview` with nothing between the head and that heading.
- A question deliberately not answered is **deferred with a trigger** — what would bring it back.

## The views that take part

**Which views speak, and how many, is one rule, and this skill keeps no list of its own** (`RULE.DEVEX.AGENT.085` · MUST · short). Read it in [`refs/devex/agent/lenses.md`](../../refs/devex/agent/lenses.md) § *Which views speak, and how many*. It holds in every discussion about a shape, at any moment of a workstream: when it is opened, while a preview is read, and in the middle of a run. A decision made while an arc runs is built on just as a concept is.

**Pick the views from what the developer said and what the workstream is about**, starting from that section's map. A concept's boundary, and why the thing exists, is a decision about direction, so `BUSINESS` joins that group: a boundary drawn without the business is renegotiated commercially later.

**Count the signs to know how many, and how each view is made** (`RULE.DEVEX.AGENT.086` · MUST · short). A sign is read from the change itself: the choice crosses a repository, it changes what a partner builds on, or it sets a pattern others will follow. A change whose blast radius crosses a boundary is a design decision routed to the architect's view before any fix is proposed, however it arrives, and options that all share one noun are one idea rather than several (`RULE.DEVEX.AGENT.026` · MUST · skill:spn-devex/ideate).

| The choice shows | The views | How each is made |
| --- | --- | --- |
| no sign | the one view that owns the question, in one sentence | you speak from its lens file |
| one sign | the architect's view and the owning view | you speak from each lens file |
| two signs or more | the starting group, with partner always and product when the choice touches what a consumer meets, and a second pass after the developer's answer | each view is a fresh `spn-panel`, handed the brief `spn-devex workstream decision brief <workstream>/Q<n>` prints: the problem and the nearest constructs, with no options. The proposals are sent by message after the view's first answer (`RULE.DEVEX.WORKSPACE.492` · MUST · check:questions) |

- **More views, or more passes, need the developer's word.** The limit keeps a small choice from costing a wait and a long reply.
- **A view whose word is to count as a review that can block a gate is a fresh `spn-panel`, at any number of signs.** You wrote the proposal, so a lens file you read yourself gives advice and blocks nothing.
- **Show each view in its own voice** (`RULE.DEVEX.AGENT.090` · MUST · skill:spn-devex/ideate): its name in bold, such as **Architect:** or **Partner:**, then what it said, as a colleague would say it out loud: short full sentences, everyday words, one idea in each, never a slogan. Such as *"**Architect:** If we hold a finding back, we have to show it later. Let's show it in full the next time the agent stops and waits. If we don't, it gets lost."* and *"**Lead:** This is the same problem as Needs you. Let's fix both in this arc. We don't need a new one."* A view with no objection says so in its own line. Never sum up what "the views" thought, and where two views disagree, leave them as two lines. The developer can then answer one view. The form is in [`refs/devex/agent/lenses.md`](../../refs/devex/agent/lenses.md) § *A view is shown in its own voice*.
- **Say in one line which views you brought, why those, and which way each was made.** Without it the developer cannot tell an independent objection from your own. On a card that line, and each view's own line under it, are its *Views* part.
- **On a card or a suggestion, keep each view to one or two plain sentences** (`RULE.DEVEX.AGENT.090` · MUST · skill:spn-devex/ideate). The *Views* part comes after Why and What and before the options. So a view says only what Why and What do not already say, and it names no option by its letter. Name the views with nothing to add together in one line, such as *QA and Partner: no objection*. Shorten a view's words yourself, and keep its name and its meaning. Keep what a fresh view wrote in full in the arc's notes, `notes/N<nnn>/work/`. In an ordinary reply that is not a card, a view may say what it objects to at the length the point needs.
- **Tell each fresh `spn-panel` in its brief that its reply opens with its verdict, in one of three words: Pass, Pass with advice or Blocked** (`RULE.DEVEX.AGENT.181` · MUST · skill:spn-devex/ideate). The workspace records a view on its card from that first line, and a view that opens with anything else is not recorded. Check the first line of each reply before you fold it into a card.
- **A view does not replace the review.** Once a draft exists, the convened lens still reads it.

### The challenge round

**Check the thinking by six questions, in this order, before you show a shape or write the change** (`RULE.DEVEX.FUNCTION.149` · MUST · skill:spn-devex/ideate): *understood* (the ask in the developer's words, and what it means in general), *read enough* (what exists, opened and not remembered), *alternatives* (what else, and why it lost), *reach* (each reader and user followed through), *holes* (what could prove it wrong), *unknown* (what is open, and whether the code or the developer answers it).

1. Read what exists with the command for the subject: the chapter's § The challenge round names it for a module, a page, a contract, a dataset, an infrastructure change and a product's shape.
2. Answer the six. A small fix needs none; a new shape, a contract or what is hard to undo goes to a fresh reader who tries to reject it.
3. Stop when a round finds no new hole; after two rounds, ask what is still open.
4. Record it: `order step done <order> 1 --proof "<which questions, by whom>" --found "<what it changed>"`, or in a chat proposal one line saying what was challenged and what it changed.

The one loop at every stage, read, discuss, write, prove, is one table: `spn-foundation` docs, DevEx › Agent › Review gates, § One loop at every stage.

**A proposal with one sign of complexity or more goes to one fresh `spn-panel` before the developer sees it.** Convene it in its challenge mode: hand it the problem and the nearest constructs, and nothing else. It answers first, then you send the draft, and it tries to reject the draft, starting from the cut test: *which layer could go with nothing failing?* Never tell it your goal, because a reviewer who knows the goal reads the draft to confirm it. Run a second round only if the first round changed the shape.

**How much second look a piece of work gets follows its problem and what it affects.** The self-check against the developer's own words and the book's checks on the files you wrote are cheap, so they always run. A fresh challenger runs only where the choice crosses a repository, changes what a partner builds on, or sets a pattern. Show one line for each round in the reply.

**A docs finding in a file you wrote this turn is fixed before the reply.** A finding in a file you did not touch stays a warning. Code, the estate and the Surface need no send-back of their own, because their hooks check a file as it is written and their validate commands run at commit.

## Structure first, and what other platforms do

**Design the structure before you produce content, and show it to the developer** (`RULE.DEVEX.AGENT.088` · GUIDE). Content is what fills a structure: screens, modules, pages. The structure is the units, their names, their grouping and the pattern each one follows. Content made first fixes a structure nobody designed, and moving it later moves everything put into it.

**Say how known platforms solve the same problem, without being asked, in the words of the platform's own domain.** Mark each such statement: *verified* when you read the source in this session and name it, *not verified* when you state it from what you know. A statement with no mark reads as a fact nobody is known to have checked.

## What you put to the developer, and what is yours

- **A decision that sets a shape, a name, a member, a check or the direction of a dependency goes to the developer before it is built** (`RULE.DEVEX.WORKSPACE.239` · MUST · check:stop). Put it with what was weighed and the views that spoke, because other work is built on a decision of this kind and a correction undoes that work too. Decide it alone where a rule settles it, or where the purpose the book states for the construct settles it and no option shifts a boundary, adds cost or is a matter of taste; name the rule or the purpose and log it. Where a rule gives a result its own purpose would not, say the rule is wrong and propose its change in the arc in hand.
- **Managing the pages, the deliverables, the changes and the orders inside a workstream is the agent's, and creating a workstream is always the developer's decision** (`RULE.DEVEX.WORKSPACE.243` · MUST · check:workstream-open). Add, split, order or drop a page, a change or an order (an arc, in the old shape) and say so in one line; the developer may guide you at any moment. Suggest a workstream with the trigger you saw, and ask.

**Before `workstream open`, propose the KPIs and ask.** A workstream is worth what it moves, so read the active goals' KPI lists, put the KPIs the work expects to move to the developer as a proposal, and open with the ones they confirm (`--kpis <CODE>,…`). Each KPI also gets one how sentence you propose, "A … so …", saying how the work moves it (`--how <CODE>="A … so …"`); add an estimate (`--expected <CODE>=<number>` or `--expected-text <CODE>="…"`) only where the developer or the research gives one, and always with its basis (`--basis <CODE>="…"`), never one you guessed. Where the work moves none, the developer says why and that goes in `--no-kpi "<why>"`. You never pick them quietly.
- **Needs you opens a reply in two cases only** (`RULE.DEVEX.WORKSPACE.189` · MUST · check:orientation): the reply raises a card, shown there in full once, or the work is done or blocked and you now wait. A reply that shows a proposal puts each card in full in the proposal's Open questions section at its end (`RULE.DEVEX.WORKSPACE.711` · MUST · check:stop). A progress reply carries none, because a heading that opens every reply is one the developer stops reading.

The full text of all three is in [`refs/devex/workspace/workstream.md`](../../refs/devex/workspace/workstream.md).

## The file itself

- **A root marker, not a corpus document.** No metadata block, no tag line — found by its fixed name, like `README.md`. No validator walks it.
- **It links to its pockets and to the outside world, and to nothing below a pocket.** The pockets are the Purpose pages, each domain's overview, the guides and the workstream pages that argue it. A concept sits above what realizes it, so it never links to a seat, a chapter, or a node `README`. Cite a decision by id, never by link.
- **Sections carry status inline**, beside the heading.
- **It is never deleted once realized.** It stays as the standing one-page view; the seats hold the depth.

## What you hand over, and what you never do

`FRAME` reads **only `AGREED` sections** and writes the seats: `Why` → `01-purpose` (the six pages: why, vision, who, what, how, goals), `Who` → `01-purpose/03-who.md`, the outcomes → behavior rows with ids. Those sections then flip to `REALIZED`.

- **Never write into `docs/`.** One file, at the repository root.
- **Never design.** Fields, tables, signatures are `plan` and later.
- **Never close your own questions.** You draft options and a recommendation; a person decides.
- **Never mark a section `AGREED` yourself**, and never proceed past a gate because the previous step looked finished.

## How a first proposal is shaped

**Open the proposal step by reading the map row of each kind of work you draw** (`refs/devex/agent/work-map.md`). The row names the skill, the references to read first and where in the repositories to look. Run `spn-devex precedent find "<the nouns you draw>" --work <kind> --code` for what already exists. A first proposal then starts where the book already stands, so the developer reads one that is mostly confirmed rather than invented. Each rule below is one line; `refs/devex/function/ideate.md` § *How a first proposal is shaped* holds each in full.

- **Unfold an idea in the order their own words lead** (`RULE.DEVEX.FUNCTION.098` · MUST · skill:spn-devex/ideate). Each step waits for the one before it:
  1. **The idea, in their words**, quoted.
  2. **The trade before the constructs.** Actors, then modules and states, then the day-zero flow.
  3. **The existing twin before a new construct.** A new one only where none fits.
  4. **Several modules are planned with a split test** and one table.
  5. **Open asks stay few,** at most three.
  6. **Each new term is defined once,** where it first appears.
  7. **The preview follows their spine,** the order they told the idea in.
- **A preview reads the map row of every kind of work it draws.** A public page's proposal states the site's hierarchy and the use case before its address.
- **Name the source of every name and value** (`RULE.DEVEX.FUNCTION.090` · MUST · skill:spn-devex/ideate). Only a value no source holds is marked new.
- **Propose a field only where a report the developer asked for reads it** (`RULE.DEVEX.FUNCTION.091` · MUST · skill:spn-devex/ideate).
- **Give each idea one name, in the construct that owns it** (`RULE.DEVEX.FUNCTION.092` · MUST · skill:spn-devex/ideate).
- **Migrate only live records** (`RULE.DEVEX.FUNCTION.093` · MUST · skill:spn-devex/ideate).
- **Take five checks before the options are written:** the premise (`RULE.DEVEX.FUNCTION.099` · MUST · skill:spn-devex/ideate), which side changes when a participant joins (`RULE.DEVEX.FUNCTION.100` · MUST · skill:spn-devex/ideate), split trust (`RULE.DEVEX.FUNCTION.101` · MUST · skill:spn-devex/ideate), a frame that moves where the thing lives (`RULE.DEVEX.FUNCTION.102` · MUST · skill:spn-devex/ideate), and how the laptop gets the fact (`RULE.DEVEX.FUNCTION.103` · MUST · skill:spn-devex/ideate).
- **List every part beside the developer's words it serves, and cut what serves none** (`RULE.DEVEX.FUNCTION.096` · MUST · skill:spn-devex/ideate).
- **An approach page or a preview follows the blocks ref.** Its blocks and figures follow [`refs/devex/workspace/docs/blocks.md` and `refs/devex/workspace/docs/figures.md`](../../refs/devex/workspace/docs/blocks.md), read before the first block is written. A passage of three or more steps, relations, states or layers gains a matching figure beside it (`RULE.DEVEX.WORKSPACE.833` · GUIDE), a command a page shows is one the command line accepts (`RULE.DEVEX.WORKSPACE.557` · MUST · check:doc-check), and the doc-check hook's hints on what was written are acted on before the page is finished. A page that already exists gets its block pass file by file: `spn-devex docs blocks units <file>`, then the `spn-block-rewriter` agent (`RULE.DEVEX.WORKSPACE.558` · GUIDE).
- **A workstream's pages are Markdown page files on a workstreams site, each in three zones** (`RULE.DEVEX.WORKSPACE.694` · MUST · check:doc-check). Each is a page the developer reads and approves, so it is written to its outline and ends with a block check and a reader pass. A workstream of records has the pages the workstream chapter states under *Workstream pages*; one of the old shape has four pages: the approach, the ideate part, each build part and the follow-ups part, each in three zones (a drawn head, the written content, drawn containers after it). Start each from its template, `workstreams/workstream-template.md`, `arc-ideate-template.md`, `arc-build-template.md` or `arc-follow-ups-template.md` under `refs/devex/workspace/docs/templates/artifacts/`, and write only the sections it says are written: the approach writes *Why* and *What*, a build part writes *Today* and *Proposed*, the follow-ups part writes *Outcome* at close, and the ideate part writes nothing. Each written section is one `###` for each domain, a heading is a noun of one or two words, the head, GOALS and every container after the content are drawn and never typed, and the status is the floating bar, never a widget in the side column. Say *part*, *step*, *tests* and *affects*, show an id only small, and never show the agent's own records, hours, tokens or cost. Then run `spn-devex docs blocks units <file>` and give each section the block that fits it best (the `spn-devex:spn-block-rewriter` agent does the form change, never the words), and end with a reader pass: read the page as the developer who decides, section by section, and fill any section that says what without why or names a thing it does not show.
- **Write a page by the runbook:** a page the developer will open is written by [`refs/devex/workspace/docs/writing-a-page.md`](../../refs/devex/workspace/docs/writing-a-page.md): pick the template, start it with `docs page write` or `docs page add`, fill every slot and section, check, look, hand on (RULE.DEVEX.WORKSPACE.560). Its Pick table has a row for every kind of page you write here, `CONCEPT.md`, a domain or subdomain README, a seat chapter, a guide, a register and a workstream file among them, each with its template, the command that starts it and where it lives.
- **A go on a decision that is not decided is recorded first.** The patches and the preview come first, then each decision is decided (`workstream decision answer <decision-id> --words "…"`; `decision add <workstream> --file <file>` records every direction of a reply at once as a question already answered) and the change is opened (`workstream change open <workstream> --decision <id>`), then `execute` runs. An old arc-shaped workstream is decided by `workstream arc edit --status DECIDED` instead, and `go write` refuses an arc that is PROPOSED.
- **A proposal carries its settled choices and ends with its open questions in full** (`RULE.DEVEX.WORKSPACE.711` · MUST · check:stop). Write each choice you settled as *decided in this proposal: X, because …*. End with an **Open questions** section holding each card the developer must answer, in full: its `Q<n>`, why, the views, the lettered options with what each does and costs, and your recommendation with its reason, then the question asked once. Approving the recommendations answers every listed card, or the developer picks a letter per card. The cards are still raised as `Q<n>` first; never put a separate list of open questions beside the proposal or reduce a card to a one-line mention.
- **Place the proposal where it is read** (`RULE.DEVEX.FUNCTION.097` · MUST · skill:spn-devex/ideate). The chat holds what was asked for, the workstream's Overview one line a part, its other pages what is judged.
- **A proposal shown in chat is laid out by a preview's layers, and its flow shows its steps** (`RULE.DEVEX.WORKSPACE.504` · MUST · skill:spn-devex/ideate). Answer in the order the preview reads: *Shape* first, then *Server* by module, *Web*, *Surface*, *Plugins* and *Estate* for the layers that change. Each block names its file and shows today's code beside the proposed. Draw a flow as a figure with its steps, never as prose alone, so the chat reads as the preview will.
- **A change agreed on an arc reaches that arc's preview before any handover** (`RULE.DEVEX.WORKSPACE.505` · MUST · skill:spn-devex/ideate). When a change is settled in discussion, apply it to the arc's preview first. Write the handover, or ask for a new window, only after the preview shows what the developer agreed; a saved note is not enough.
- **Decide the figure while you write the What** (`RULE.DEVEX.WORKSPACE.497` · MUST · check:doc-check). A What past about 6,000 characters opens on a figure, or carries one line, `<!-- no figure: … -->`, that says why prose is clearer there.
- **Explain the proposal in what the developer will see, before the code's own terms** (`RULE.DEVEX.FUNCTION.094` · MUST · skill:spn-devex/ideate).
- **Convene the proposal's panel before the proposal is called final** (`RULE.DEVEX.FUNCTION.095` · MUST · skill:spn-devex/ideate). Ask it whether the premise is true first.
- **Workspace plumbing is yours to resolve, and never a card** (`RULE.DEVEX.WORKSPACE.481` · MUST · skill:spn-devex/ideate).

## Ideating an arc in code

When the arc changes code, the idea is worked in the code itself, one connected batch at a time.

1. **Read, change, validate, record.** Read the files the idea touches, make the change, validate it with one trace line, and record it with `sheet patch --trace --judged`. Validation here is typecheck and lint only; the suites run later, at the go.
2. **No patch while a shape is discussed; the stack once an arc or a preview is asked for.** In chat you talk and change no file. When the developer asks for the arc or the preview to be prepared, write every change as a patch, in the workstream's worktree and only on a file an entry names, in release order and, inside a repository, in the order the work builds: the book and docs, config and env files, migrations, contract, server, client codegen, web, tests. `sheet patch` keeps an uncommitted change and leaves its file as it is, and refuses a change already committed, naming the `sheet edit --landed <sha,…>` line that records it; run `sheet stack` before each entry to apply the kept patches ahead of it that the worktree does not hold yet. A generated file is a step that runs its generator and is kept as no patch. A step carries its `command` and its `proof`. The preview shows an outline of the changes and a code block only for an entry marked `judged`, drawn from its patch; tests are named by behaviour id, never as a range.
3. **One helper per connected batch.** Send the contract first, then what depends on it. Size each batch by measured tokens, never by a guess.
4. **Where an idea goes.** It joins the running arc only when that arc's goal needs it. While the shape is discussed it is a find on the ideate arc and no build arc opens for it (see below). Otherwise the developer chooses: its own arc, or the follow-ups.
5. **A later change shows `sheet reach` first.** Run `sheet reach` and show what the change reaches before you change anything.
6. **A proposal carries its preview.** It shows a code preview for apps code or a journey for a flow, and its row of the work map says what the block holds ([`refs/devex/agent/work-map.md`](../../refs/devex/agent/work-map.md); the agent chapter's section *The agent loads what the work needs*).
7. **Shape a first proposal by the agent chapter's eight rules,** in its section *A proposal shows its choice as a preview, and the first one follows eight rules*. They are stated there once; this step points at them and does not restate them.

## A discussion keeps one proposal page

**While a shape is discussed, there is one proposal page and no other.** At the first proposal of a discussion the agent writes one proposal page and changes it in place after every answer: a superseded line is rewritten, never followed by a note that it is superseded, and each point reads decided, proposed or open. The page always carries the full detail (each decision, its shape, its commands and its open points), and a reply picks the depth the developer asked for: a summary with one line and a status for each section, one section in full, or the whole page. A reply that shows the whole proposal is the page's own text, never a fresh summary written from memory, and the page is never thinned to match a short reply. When the work starts, the arcs and the workstream are made from the page.

Read `refs/devex/workspace/workstream.md` for where the page lives and how the arcs are made from it.

## While the shape is discussed, a find stays on the ideate arc

**While the shape is discussed, a find stays on the page it belongs to, and no change opens until the decision it rests on is answered** (`RULE.DEVEX.WORKSPACE.519` · MUST · skill:spn-devex/ideate). On a workstream of records, a find is a `decision add <workstream> --kind QUESTION|SUGGESTION|DIRECTION` and a part of a page (`part add <page-id>`), and no change opens until its decision is decided. On an old arc-shaped workstream, `workstream arc edit` refuses a numbered arc the ideate arc has not proposed, unless the developer's own words in `--note` open it; its refusal says the line stays in How until then.

- **Record each find the developer shares, and propose its fix.** A screenshot and a few words become one sample page under the ideate arc's samples index: the screenshot as it is, the proposed look drawn beside it, the code it changes and its case line. The next find adds a page, and nothing already reviewed is rewritten.
- **Several drawn pages are samples under one index** (`RULE.DEVEX.WORKSPACE.520` · GUIDE). On a workstream of records each is a sample record (`workstream sample add <deliverable-id> …`) and the site draws the index. In a workstream of the older format the index is `notes/<arc>/samples/index.html`, written by `spn-devex docs index write` from the pages on disk and never typed. The arc's preview links it once, says what each group holds and keeps the decisions. An arc of one page, or with no drawn page, keeps everything on its preview.
- **Iterating on samples uses the quick loop** (`RULE.DEVEX.WORKSPACE.559` · MUST · skill:spn-devex/execute): run the writers and checks from the arc's branch source, `node packages/plugin-spn-devex/src/scripts/cli.ts …`, try a stylesheet change with `docs styles preview <samples folder>`, and leave the build, `docs styles cut <version> --replace` and the tests for the end of the iteration.
- **Managing the samples is your job, never the developer's.** Write, name, group and retire the pages: the index groups them by what each is for (drawn on an app, read from a reference, how the agent works), and a page a decision has overtaken leaves it. A page is drawn with every change already decided on the arcs, never as today's code stands. Where a problem has options that each need a whole page, each option is a page; where they compare best side by side, one page holds them all.
- **Group the finds by what you would review and release together, then ask once.** When the grouping is clear, propose the arcs on the ideate preview with `--proposes`. A handover written before then names the finds and the arcs they might become, and never tells the next window to open an arc for each find.

- **Every direction becomes a recorded question already answered, and a landed change is never reopened** (`RULE.DEVEX.WORKSPACE.544` · MUST · check:stop). And **A sample follows what it depends on: an edit checks it against the current standard for its kind first, and a standard that lands under it adds a step that makes it again** (`RULE.DEVEX.WORKSPACE.546` · MUST · skill:spn-devex/ideate).

## A new shape is drawn whole before a change opens

**Before a change opens on a new shape, the agent draws the model whole** (`RULE.DEVEX.FUNCTION.128` · MUST · skill:spn-devex/ideate): its constructs, its boundaries, its domains, what each owns and how they compose, and **walk every reader through it on paper**, such as a partner's first days with a dataset, a site and a build. A shape built piece by piece is judged piece by piece, and the seam between two pieces is where it breaks; the whole model, with each reader walked through it, shows a missing owner or a construct that two chapters both claim before any contract or code is written. A model of many layers is shown as a figure.

## The rules this step holds

<!-- Generated by the plugins build from `spn-devex/src/refs/rules.json`. Change the book, never these lines. -->

- **The architect's view follows a change through every place it lands, and it designs how the work on it is laid out and ordered** (`RULE.DEVEX.AGENT.087` · MUST · skill:spn-devex/ideate)
- **A view is shown as a speaker: its name, then what it said, as a colleague would say it out loud** (`RULE.DEVEX.AGENT.090` · MUST · skill:spn-devex/ideate)
- **Each lens learns the partner's industry for its own discipline, from the internet, and maps it onto the constructs and the SaaS Plane way** (`RULE.DEVEX.AGENT.099` · MUST · skill:spn-devex/ideate)
- **On a question, a view is one or two plain sentences** (`RULE.DEVEX.AGENT.122` · MUST · skill:spn-devex/ideate)
- **The agent shortens a view's words for the question, and keeps its name and its meaning** (`RULE.DEVEX.AGENT.123` · MUST · skill:spn-devex/ideate)
- **Ideation writes each change as a patch from the moment you ask for a change or its page to be prepared, and never while a shape is only discussed** (`RULE.DEVEX.AGENT.176` · MUST · skill:spn-devex/ideate)
- **A panel's reply opens with its verdict, in one of the three words: Pass, Pass with advice or Blocked** (`RULE.DEVEX.AGENT.181` · MUST · skill:spn-devex/ideate)
- **The agent covers a function a team lacks by wearing its lenses, and says which it wore** (`RULE.DEVEX.AGENT.184` · MUST · skill:spn-devex/ideate)
- **One proposal is kept current while a shape is discussed** (`RULE.DEVEX.AGENT.185` · MUST · skill:spn-devex/ideate)
- **A review walk shows the current item whole, with a one-line tally** (`RULE.DEVEX.AGENT.186` · MUST · skill:spn-devex/ideate)
- **A change is shown as a diff against what is there today** (`RULE.DEVEX.AGENT.187` · MUST · skill:spn-devex/ideate)
- **Each kind of work states what an idea unfolds into, from the top down, and where each level is named** (`RULE.DEVEX.AGENT.190` · MUST · skill:spn-devex/ideate)
- **How much second look a piece of work gets follows its problem and what it affects, and it is the same for a discussion, docs and code** (`RULE.DEVEX.AGENT.191` · MUST · skill:spn-devex/ideate)
- **Where a domain chapter states the shape of a kind, the agent follows that shape whole and says which chapter it followed** (`RULE.DEVEX.AGENT.192` · MUST · skill:spn-devex/ideate)
- **The design of a page comes after the contract, in real units** (`RULE.DEVEX.AGENT.194` · MUST · skill:spn-devex/ideate)
- **Every term a construct page defines has its term in the contract, and the contract holds nothing a construct did not decide** (`RULE.DEVEX.AGENT.195` · MUST · skill:spn-devex/ideate)
- **The ground is two kinds, checked and decided, and each turn starts from what is decided** (`RULE.DEVEX.AGENT.196` · MUST · skill:spn-devex/ideate)
- **The agent reads the organization's stage from its record, and the business steps follow the stage** (`RULE.DEVEX.AGENT.197` · MUST · skill:spn-devex/ideate)
- **The seats of a partner's leadership speak by stage, each only on decided ground** (`RULE.DEVEX.AGENT.198` · MUST · skill:spn-devex/ideate)
- **Nothing in the business is invented, and every figure carries one of four source marks** (`RULE.DEVEX.AGENT.199` · MUST · skill:spn-devex/ideate)
- **A choice is discussed enough when the lenses were convened fresh, the open part is a card, and the marks say which parts you have not decided** (`RULE.DEVEX.AGENT.203` · MUST · skill:spn-devex/ideate)
- **A part marked New names the nearest construct that already exists** (`RULE.DEVEX.AGENT.221` · MUST · skill:spn-devex/ideate)
- **A block that shows a file or a record of a known kind starts from the map** (`RULE.DEVEX.AGENT.222` · MUST · skill:spn-devex/ideate)
- **A reply takes the skeleton of the kind it is, and the plugin holds one reference for each kind** (`RULE.DEVEX.AGENT.225` · MUST · skill:spn-devex/ideate)
- **A proposal is read as a file is** (`RULE.DEVEX.AGENT.226` · MUST · skill:spn-devex/ideate)
- **A fact read that backs a claim is recorded, and a recorded fact is reused** (`RULE.DEVEX.AGENT.228` · MUST · skill:spn-devex/ideate)
- **A reply holds three blocks, a Proposal, a Question and a Suggestion, and nothing else is a block** (`RULE.DEVEX.AGENT.245` · MUST · skill:spn-devex/ideate)
- **A question never restates a settled choice, and approving the proposal is the decision** (`RULE.DEVEX.AGENT.246` · MUST · skill:spn-devex/ideate)
- **An approved proposal and an answered question fold into the workstream's docs without rewording** (`RULE.DEVEX.AGENT.247` · MUST · skill:spn-devex/ideate)
- **Each role on a team is served by the skills of its own work, and the agent fills every role that nobody holds** (`RULE.DEVEX.AGENT.249` · MUST · skill:spn-devex/ideate)
- **spec-first** (`RULE.DEVEX.FUNCTION.007` · MUST · skill:spn-devex/ideate)
- **`IDEATE` decides the shape, and designing a requirement inside that shape is part of it** (`RULE.DEVEX.FUNCTION.016` · MUST · skill:spn-devex/ideate)
- **The DevEx stages are seven, and this phase covers both deciding a node's shape and designing a requirement inside it** (`RULE.DEVEX.FUNCTION.062` · MUST · skill:spn-devex/ideate)
- **A partner's or developer's idea is unfolded in one order, the one their own words lead** (`RULE.DEVEX.FUNCTION.098` · MUST · skill:spn-devex/ideate)
- **A proposal with one sign of complexity or more goes to one fresh panel before you see it** (`RULE.DEVEX.FUNCTION.115` · MUST · skill:spn-devex/ideate)
- **Before any question is raised, at any number of signs, the agent asks whether what you have already said in the exchange answers it** (`RULE.DEVEX.FUNCTION.116` · MUST · skill:spn-devex/ideate)
- **A docs finding in a file the turn wrote is sent back and fixed before the reply** (`RULE.DEVEX.FUNCTION.117` · MUST · skill:spn-devex/ideate)
- **Before a change opens on a new shape, the agent draws the model whole, its constructs, its boundaries, its domains, what each owns and how they compose, and walks every reader through it on paper.** (`RULE.DEVEX.FUNCTION.128` · MUST · skill:spn-devex/ideate)
- **The thinking is checked by six questions before the change, as the change is checked after it, and the check is recorded** (`RULE.DEVEX.FUNCTION.149` · MUST · skill:spn-devex/ideate)
- **A stage is a step of the lifecycle, and a function is a discipline of the team; the two are never one list** (`RULE.DEVEX.TEAM.001` · MUST · skill:spn-devex/ideate)
- **SaaS Plane serves the functions that build the product, and no others** (`RULE.DEVEX.TEAM.003` · MUST · skill:spn-devex/ideate)
- **A lens names the measures its function is judged by, so a review says which one a change moves, and which way** (`RULE.DEVEX.TEAM.004` · MUST · skill:spn-devex/ideate)
- **A measure lives in four places, and each place holds one thing** (`RULE.DEVEX.TEAM.005` · MUST · skill:spn-devex/ideate)
- **Who decides for each function is read from the workspace repository, and a question is routed to its decider** (`RULE.DEVEX.TEAM.008` · MUST · skill:spn-devex/ideate)
- **A person carries no role flag, and nothing in the platform reads one** (`RULE.DEVEX.TEAM.009` · MUST · skill:spn-devex/ideate)
- **A view from one of those lenses, in a question or a review, names the measure it moves and which way, or says it moves none** (`RULE.DEVEX.TEAM.013` · MUST · skill:spn-devex/ideate)
- **When the agent covers a function the team lacks, the work it touches names the lens it wore** (`RULE.DEVEX.TEAM.015` · MUST · skill:spn-devex/ideate)
- **A question names its function, and the agent reads that function's decider from the model before it asks, climbing the function tree toward LEADERSHIP, the product's seat first and then the organization's, where [RULE.DEVEX.TEAM.008](../../../02-constructs/01-devex/02-team/02-roles.md) says deciders are read** (`RULE.DEVEX.TEAM.017` · MUST · skill:spn-devex/ideate)
- **Teams are declared once, in `data/datasets/<org>-org/records/workspace-team.json`, and each repository has one owning team for a product** (`RULE.DEVEX.TEAM.021` · MUST · skill:spn-devex/ideate)
- **A step acting on a set carries that set** (`RULE.DEVEX.WORKSPACE.064` · MUST · skill:spn-devex/ideate)
- **`migrations/` earns you none either** (`RULE.DEVEX.WORKSPACE.086` · MUST · skill:spn-devex/ideate)
- **The agent picks the form in which it shows a proposal, and your word overrides it** (`RULE.DEVEX.WORKSPACE.201` · MUST · skill:spn-devex/ideate)
- **A preview outside any workstream uses the same template** (`RULE.DEVEX.WORKSPACE.209` · MUST · skill:spn-devex/ideate)
- **Before a change's orders are written, the architect's view sets their order from the kind of work** (`RULE.DEVEX.WORKSPACE.241` · MUST · skill:spn-devex/ideate)
- **The agent creates a workstream only on your yes to a block that says six things back to you** (`RULE.DEVEX.WORKSPACE.308` · MUST · skill:spn-devex/ideate)
- **The edge of an arc is what you review together and what releases together, and the domain gives it its name** (`RULE.DEVEX.WORKSPACE.309` · MUST · skill:spn-devex/ideate)
- **One order of questions places anything new, and the agent stops at the first yes** (`RULE.DEVEX.WORKSPACE.310` · MUST · skill:spn-devex/ideate)
- **Every behaviour a change alters is shown on its deliverable's page, before and after, in the words of the person it is for** (`RULE.DEVEX.WORKSPACE.329` · MUST · skill:spn-devex/ideate)
- **The agent proposes the starting state and you decide** (`RULE.DEVEX.WORKSPACE.354` · MUST · skill:spn-devex/ideate)
- **An order that names one file for a change touching four is not an order** (`RULE.DEVEX.WORKSPACE.362` · MUST · skill:spn-devex/ideate)
- **A move is a table, and its targets are unique** (`RULE.DEVEX.WORKSPACE.365` · MUST · skill:spn-devex/ideate)
- **Where a change must be seen to be judged, you see one real before-and-after on the page and say yes before any order goes out** (`RULE.DEVEX.WORKSPACE.366` · MUST · skill:spn-devex/ideate)
- **A suggestion is recorded when it is raised, by `workstream decision raise --kind SUGGESTION`, and moved on by `decision answer`, `drop` or `state set`** (`RULE.DEVEX.WORKSPACE.376` · MUST · skill:spn-devex/ideate)
- **One kind of decision is taken out of that: a decision that sets a shape, a name, a member, a check or the direction of a dependency** (`RULE.DEVEX.WORKSPACE.383` · MUST · skill:spn-devex/ideate)
- **A question reaches you for one of three reasons, and for no other** (`RULE.DEVEX.WORKSPACE.384` · MUST · skill:spn-devex/ideate)
- **Scope names a node** (`RULE.DEVEX.WORKSPACE.392` · MUST · skill:spn-devex/ideate)
- **A view on a card is short** (`RULE.DEVEX.WORKSPACE.423` · MUST · skill:spn-devex/ideate)
- **The agent shortens a view's words for the card, and keeps its name and its meaning** (`RULE.DEVEX.WORKSPACE.424` · MUST · skill:spn-devex/ideate)
- **A sample is drawn from the page's own data and rules** (`RULE.DEVEX.WORKSPACE.427` · MUST · skill:spn-devex/ideate)
- **The agent searches the decisions already taken before it proposes a shape** (`RULE.DEVEX.WORKSPACE.429` · MUST · skill:spn-devex/ideate)
- **Each option on a card is one decision** (`RULE.DEVEX.WORKSPACE.442` · MUST · skill:spn-devex/ideate)
- **While you are still ideating, the agent talks it through in chat** (`RULE.DEVEX.WORKSPACE.443` · MUST · skill:spn-devex/ideate)
- **Conflicts land here — always** (`RULE.DEVEX.WORKSPACE.466` · MUST · skill:spn-devex/ideate)
- **Workspace plumbing is the agent's own to resolve, and never a card** (`RULE.DEVEX.WORKSPACE.481` · MUST · skill:spn-devex/ideate)
- **Patches begin at the ask, and `sheet stack` writes each one on top of those before it** (`RULE.DEVEX.WORKSPACE.500` · MUST · skill:spn-devex/ideate)
- **A proposal shown in chat is laid out by a preview's layers, and its flow shows its steps** (`RULE.DEVEX.WORKSPACE.504` · MUST · skill:spn-devex/ideate)
- **A change agreed on an arc reaches that arc's preview before any handover** (`RULE.DEVEX.WORKSPACE.505` · MUST · skill:spn-devex/ideate)
- **Each change state says what a new piece of work does, so no fix lands outside a change** (`RULE.DEVEX.WORKSPACE.516` · MUST · skill:spn-devex/ideate)
- **While the shape is discussed, a find stays on the page it belongs to, and no change opens until the decision it rests on is answered** (`RULE.DEVEX.WORKSPACE.519` · MUST · skill:spn-devex/ideate)
- **A page of every kind is written in two passes, the text first and the blocks second** (`RULE.DEVEX.WORKSPACE.533` · MUST · skill:spn-devex/ideate)
- **A sample follows what it depends on: an edit checks it against the current standard for its kind first, and a standard that lands under it adds a step that makes it again** (`RULE.DEVEX.WORKSPACE.546` · MUST · skill:spn-devex/ideate)
- **A design-language construct page holds its spec in a fold** (`RULE.DEVEX.WORKSPACE.551` · MUST · skill:spn-devex/ideate)
- **A docs page has four regions, and each one behaves the same on every page** (`RULE.DEVEX.WORKSPACE.553` · MUST · skill:spn-devex/ideate)
- **A workstream is one reason, and every change it needs** (`RULE.DEVEX.WORKSPACE.589` · MUST · skill:spn-devex/ideate)
- **A bookkeeping command never changes a file in a worktree** (`RULE.DEVEX.WORKSPACE.774` · MUST · skill:spn-devex/ideate)
- **There is one `workstream decision` command with two kinds, `QUESTION` and `SUGGESTION`** (`RULE.DEVEX.WORKSPACE.791` · MUST · skill:spn-devex/ideate)
- **A card is raised from a template, and one refusal names every missing part** (`RULE.DEVEX.WORKSPACE.792` · MUST · skill:spn-devex/ideate)
- **A workstream's pages are fixed, and each page is its sections in order, each one known or written** (`RULE.DEVEX.WORKSPACE.797` · MUST · skill:spn-devex/ideate)
- **A deliverable's stage is counted from the records, and the workstream's stage is the earliest of its deliverables'** (`RULE.DEVEX.WORKSPACE.798` · MUST · skill:spn-devex/ideate)
- **Each thing a workstream produces is written once, in the repository that owns it, and reviewed on that repository's own site from the workstream's worktree** (`RULE.DEVEX.WORKSPACE.799` · MUST · skill:spn-devex/ideate)
- **A model agreed in chat lands in the book, the page kinds and the commands in the same turn** (`RULE.DEVEX.WORKSPACE.810` · MUST · skill:spn-devex/ideate)
- **A feature is built only when you asked for it in your own words** (`RULE.DEVEX.WORKSPACE.824` · MUST · skill:spn-devex/ideate)
- **A workstream opened to review holds the review only** (`RULE.DEVEX.WORKSPACE.825` · MUST · skill:spn-devex/ideate)
- **Registering is optional, and the chain is complete without it.** (`RULE.LAUNCHPAD.CONTROL_PLANE.001` · MUST · skill:spn-devex/ideate)
- **Launchpad is built at the partner stage, on the same backbone and with the same stack every adopter gets. It consumes the published packages rather than reading around them.** (`RULE.LAUNCHPAD.CONTROL_PLANE.002` · MUST · skill:spn-devex/ideate)
- **Launchpad is a stage, not a sixth domain.** (`RULE.LAUNCHPAD.CONTROL_PLANE.003` · MUST · skill:spn-devex/ideate)
- **A record type is system when the product's own code or promise depends on its fields, a core type that varies by organization is system with custom fields, and a type is custom only when the organization, or an outside system acting for it, knows the shape.** (`RULE.PLATFORM.MODULES.035` · MUST · skill:spn-devex/ideate)
