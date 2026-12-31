<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/02-constructs/01-devex/01-lifecycle/01-ideate.md",
        "seen": "081e5c24"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/01-lifecycle/01-ideate.md",
        "seen": "8252d3f0"
      }
    ]
  }
}
-->

# Ideate — Stack-Agnostic

What the `IDEATE` stage decides, where the decision lives, how a partner platform starts from its industry, what a decided section means, how a requirement is classified once the shape holds, how far a change reaches in both directions, the question that stops a mechanism being invented beside one that already works, and what a design lands as. Apply this in any stack and in any repository. Source of truth: the foundation's `02-constructs/01-devex/01-lifecycle/01-ideate.md` and `04-capabilities/01-devex/01-lifecycle/01-ideate.md`. Where this restatement and those disagree, the sources win and this file is regenerated.

## Where this stage sits, and why it runs second

**The DevEx stages are seven, and this phase covers both deciding a node's shape and designing a requirement inside it** (`RULE.DEVEX.FUNCTION.062` · MUST · skill:spn-devex/ideate). The seven run in this order: `BOOTSTRAP`, then `IDEATE`, `BUILD`, `TEST`, `DELIVER`, `MEASURE`, and `OPERATE` last. Measure and operate both lead back here. `IDEATE` runs after `BOOTSTRAP`, because a node needs a workspace before it has a concept to put there, and a repository's own root, declaration and branches are Build's.

**The phase has one exit condition, and nothing here is finished until both halves hold.** The work can be described entirely in the platform's own vocabulary, and one node owns it. A requirement arrives in a customer's words, a support ticket's, or an incident's, and turning it into the platform's words means finding which domain already has a word for it — or finding out that nothing does, which is itself an answer: the shape is decided first, before anything is designed against it.

## One phase, two kinds of work — know which you are doing

| | Decides | Produces | Changes |
| --- | --- | --- | --- |
| **Deciding the shape** | what this node **is** — boundary, domains, surfaces, shape | `CONCEPT.md`, and the node's shape drawn | the **shape** |
| **Designing inside it** | how a requirement becomes a design the docs already carry | behaviour rows and capability documents | the **content** inside that shape |

**One test tells you which you are doing.** A requirement arrives. If it fits a domain that already exists, you are designing inside the shape that holds. If answering it means adding a domain, moving a boundary or splitting a module, the concept changes first, and the design follows in the same phase.

**A feature that quietly redraws a boundary while it is being designed is the failure this stage exists to catch.** Review does not catch it — each individual change looks reasonable. What catches it is noticing that the concept no longer describes the thing.

**A repository has one concept, however many nodes it grows.** `CONCEPT.md` belongs to the repository root, never to a node — adding a package, an application or a module changes *sections* of the repository's concept. A concept file beside a node manifest is always wrong; this is the likeliest wrong turn on a growing repository, because the new node feels like the thing being decided.

## What the concept holds, and how it is agreed

**A concept opens with a head and a boundary.** The head is the punchline, the statement and the description a site draws as the masthead. The boundary comes first and shortest, and lands in the `What` section: what the node owns and what it deliberately does not, with a refusal as specific as the inclusion ("not payments", never "we will keep it focused"). The outline is the nine shared sections (Overview, Why, Vision, Who, What, How, Goals, Domains, Start here), each a glance that links its pocket, and what varies sits in Domains and the shipping sections. The concept is one file and a repository's, so its own outline follows the repository's world (a foundation repository names what it standardizes and refuses; an apps repository its domains, surfaces and why each project is separate; an infra repository the estate it declares and the packages it publishes; a general repository what its own work is, naming no nodes), while the sections about a node inside it follow that node's kind (a support package, a domain module, an application). A toolchain and a generated client have nothing to ideate, and saying so is the answer. The shape is drawn in the same diagram grammar a workstream's pages use, and open questions are written out with real options and a recommendation; a concept with open questions is normal, one that hides them is not.

**A concept is agreed in four steps, each a gate.** Boundary (until the refusal is as specific as the inclusion), then outline (until the set of sections is agreed, so nobody writes one that should not exist), then one section at a time as a glance, previewed and written (until the reviewer says so), then the open questions (each answered, deferred with a trigger, or taken to a page of the workstream).

## A partner platform starts from its industry

**On a partner platform, before the boundary is drawn, the lenses write the industry brief in the partner's own purpose part** (`RULE.DEVEX.AGENT.099` · MUST · skill:spn-devex/ideate). A partner builds for an industry, such as health, payments or logistics, and never has to learn the constructs to describe its business: that bridge is the lenses' job. The brief holds the industry, its people and buyers, its workflows and words, its data and exchange standards, its rules and its usual systems, and each fact carries its source and the date it was read. Each lens learns its share for its own discipline and maps it onto the constructs: the domain model becomes modules, a rule becomes controls, a workflow becomes journeys. Every lens convenes for it, each for its own discipline.

**The brief is a source, never an agreement.** What the concept takes from it is still shown and agreed one block at a time. Where the industry and the SaaS Plane way meet badly, the lens raises it rather than bending either one. A later lens reads the brief before it researches again, and refreshes the part it owns when that part is stale. SaaS Plane is the first case, and its own industry is software engineering. `refs/devex/agent/lenses.md` says which lens learns what, and where each lands.

## Designing runs in a fixed order

1. **Classify the nature of the work**, which decides the altitude the work enters at.
2. **Name both ends** — the highest document that must change, and the lowest shared package the change reaches.
3. **Ask the twin**, before any mechanism is proposed.
4. **Find what already covers it**, stopping at the first hit.
5. **Shape the design** — behaviours first, contract second, and what changes at each layer.
6. **Record what the design decided**, where the choice is one others depend on.

**The design is spec-first, so it produces no document beside the docs** (`RULE.DEVEX.FUNCTION.007` · MUST · skill:spn-devex/ideate). The loop is: restate the ask, classify it, locate the owner, write the delta as rows, and record any deviation as a decision entry. A breaking change never rides in as a planned row; it goes through the decision register first. It lands as planned rows in the owning node's behaviours and capabilities seats. Implementation later flips a status rather than reconciling two texts — a planned row is a design note, not a claim, and reading a seat tells you what is designed as well as what is running.

## Classify the altitude before you classify the change

You classify twice, and the order matters. First the **nature of the work**, which decides where you enter. Then the size of the change — new capability, additive, breaking, or fix — which runs inside the altitude you already chose. Reverse the two and you patch at the lowest rung, then meet the construct three rounds later. A change to a repository outside the workspace is an order, never an edit made from here: markdown stating the outcome, the constraints and the acceptance, executed in that repository's own window. Inside the workspace the declaration governs, so working across siblings is ordinary.

| Nature of the work | Enter at | The highest thing that must re-align |
| --- | --- | --- |
| a new project or platform | the concept | nothing above it — the concept is the top |
| a new capability inside a module | that module's construct | the module's own seats |
| a new idea inside a module | where it fits in the construct, before any mechanics | the module's construct section |
| an idea spanning modules | the repository's concept, and this book where it states a rule | the concept, and a register row only where a choice was weighed, an answer reversed or a conflict settled |

**The answer is a path, not a category.** If you cannot name the highest document that must change, you have not classified the work yet. Everything below that document is implementation; everything above it is untouched by what gets built.

**Ask both directions — they cost differently.**

| Direction | The question | What it costs |
| --- | --- | --- |
| upward | what is the highest document that must change? | rows, a chapter, and a handover where it reaches the book. No release |
| downward | what is the lowest shared package the change reaches? | a release and a pin bump in every consumer — and every other platform on the stack inherits it, asked for or not |

**A design is not classified until both ends are named.** The downward question is the modularity check: the lower a change reaches, the more products it commits to it. A change whose blast radius crosses a boundary is a design decision routed to the architect lens before any fix is proposed, whether it arrives as a compiler error, a repair breaking many call sites, a change to generated output or a change across a package or repository boundary, and options that all share one noun are one idea rather than several (`RULE.DEVEX.AGENT.026` · MUST · skill:spn-devex/ideate).

**The altitude is discovered, so escalate rather than absorb.** Work entered at module level routinely turns out to need the rung above — settle the higher document first, because a row written against a construct that is about to move is a row written twice. The top rung is not one document either: this book holds a construct per subject, so name *which* construct owns the idea before you climb into it, or the writing lands in the wrong chapter.

**This book's rung holds constructs, never internals** — a promise, a boundary, a vocabulary. One test separates the two: would this sentence still be true on a second stack and a second platform? Name a table, a package or a code, and the sentence belongs to the repository that realizes it.

## The twin question stops a third mechanism beside two that work

**The twin is narrower than "does this already exist."** It asks: what does this new idea most resemble, and does that thing's mechanism transfer? Answering it can replace several invented mechanisms with none — a resolver registered on the framework, a table overloaded to carry a second decision, a new store built where an existing chain already resolves the same question are each a mechanism somebody invented beside one that already worked.

**A layer promise is what makes the check concrete.** Name the promise a layer already keeps before anything is added to that layer. Breaking one silently is the defect this question exists to catch; breaking one deliberately is a decision, and a decision is a register row.

**When a problem widens, grow before you draw anew.** Before any new type, list the existing constructs the problem touches and say which one grows, and by what one field or rule. A new construct is drawn only once that list says none can grow. A preview that draws SQL reads the stack's naming chapter first.

## Find what already covers it, stopping at the first hit

1. **The installed symbol index** — what every installed package publishes. Read it before assuming an interface does not exist; this is the fastest way to discover the requirement is already served.
2. **The owning module's contract** — an existing command, or a new optional field on one, frequently covers a requirement that looked new.
3. **The shared contract primitives** — a get, a bulk get, a key lookup, an active toggle. Minting a bespoke command for a single identifier is the most common avoidable addition.

**A duplicate capability costs more than a missing one**, because two implementations of one behaviour drift apart and both keep passing their own tests.

## What a design has to settle before it is a design

| Question | Why it cannot wait |
| --- | --- |
| what is being added — a new capability, a change to one, or a correction | a correction rarely needs a design and a new capability always does |
| where it runs — server, web, or neither | it decides the kind, and the kind decides structure, toolchain and packaging |
| who owns it — the module whose contract will carry it | a requirement naming no owning module is not yet a design |
| how it is entered — a request, a queued message, a command line, a schedule, an agent call | each is an entry over one contract, never a separate implementation |
| what varies the answer — the person, the organization type, or the plan | those are a permission, an enablement and billing, and none substitutes for another |

The last row is the one that silently bakes a product decision into code. Settle it here and the gate writes itself later.

## How a partner's domain is mapped onto the constructs

**The design step maps a partner's domain onto the constructs in a fixed order, and each step waits for the one before it.** The order is the category tree, each category's journey, the relations beside it, the states with their levels, the enums or records, the enablements, the flows, and then the pages.

The hiring demo's mapping is the worked example:

| Step | What the hiring demo writes there |
| --- | --- |
| The category tree | Platform, Company, Agency, Recruiter, Candidate and Job seeker, with who sells to whom |
| Each category's journey | Company: registers itself; `company_size` at registration, required. Its people: `job_title` at invite, required and editable by the person, and `employee_number`, seen by admins only. Agency: created by a Company; `licence_number`, required, and `specialisms`. Recruiter: registers itself; `licence_number` and `specialisms`, both required, so the platform's check has evidence. Job seeker: `notice_period` and `expected_salary` on the profile, the salary sensitive and seen by the person only. Candidate: none, the candidate profile holds the rest. One journey for each, which becomes its journey tests |
| The relations beside it | `HirAgencyEngagement`, keyed by both organizations and read through the `AGENCY` relation, since the tree records only who sells to whom |
| The states and their levels | `HirJob` with the level a visitor reads, `HirJobPosting`, beside `HirJobMeta` |
| The enums or records | the `HirJobCategory` rows the operator keeps |
| The enablements | the open-jobs limit, the agencies limit and 30 applications a month |
| The flows | Day 0 to Day 6: the first run, a Company arrives, a job is posted, people apply, the team works, an agency joins, the agency's own business |
| The pages | `HirJobApplicationListPage` and the rest, each there because a step of a flow needs it |

## How a first proposal is shaped

A first proposal starts where the book already stands, so the developer reads a proposal that is mostly confirmed rather than invented. These rules carry that, and each extends one the book already holds.

- **A first proposal uses the vocabulary already written, and names the source of every name and value.** The book's constructs, the skills' step ids and the contract's `SP*Type` enums come first, and only a value no source holds is marked new (`RULE.DEVEX.FUNCTION.090` · MUST · skill:spn-devex/ideate). A name the developer used is the name, any other comes from the convention already written, a break in that convention gets a proposed fix, and the naming rules are cited only when another name is suggested. A name or a value with no source is the plausible invented detail that *a section is written, not filled* refuses. The shared interfaces a contract already holds are a source too, and `spn-devex precedent find "<subject>" --work <kind> --code` looks them up by name before a field or a type is written.
- **A field is proposed only where a report the developer asked for reads it.** A field no report reads is cut, and a field a report does read is kept (`RULE.DEVEX.FUNCTION.091` · MUST · skill:spn-devex/ideate). Sizing a proposal by what reads it never cuts a core fix: the book, the constructs, the shared libraries and the plugins. A field nothing reads is rework waiting to be done (`RULE.DEVEX.WORKSPACE.331` · MUST · skill:spn-devex/execute).
- **One name stands for each idea, in the construct that owns it, named by its group.** A second word for an idea already named is replaced by the first, and a new type is named for its domain, its group and its attribute (`RULE.DEVEX.FUNCTION.092` · MUST · skill:spn-devex/ideate).
- **Only live records are migrated.** A record nothing reads again is left as it is, a log that holds only history is skipped by its readers, and no migration is planned for either (`RULE.DEVEX.FUNCTION.093` · MUST · skill:spn-devex/ideate).
- **A proposal is explained in what the developer will see, before the code's own terms.** It leads with the printed output, the rows or the page the developer will read, and the code's terms follow (`RULE.DEVEX.FUNCTION.094` · MUST · skill:spn-devex/ideate).
- **A proposal's panel is convened before the proposal is called final.** The reader who did not write the proposal reads it first, and a block from that reader is answered in the proposal and not after it (`RULE.DEVEX.FUNCTION.095` · MUST · skill:spn-devex/ideate). The panel reads a first proposal once, with the cut test, and later replies offer no more views.
- **Every part a proposal adds is listed beside the developer's words it serves, and cut if it serves none.** A part that serves nothing is cut to one *later, not now* line. A rule that must hold, a check or a refusal names the failure it prevents and who meets it, and is guidance unless that failure is real. A proposal that sets a shape says how others solve it, marked verified or not verified. The cut test asks which part could go with nothing failing (`RULE.DEVEX.FUNCTION.096` · MUST · skill:spn-devex/ideate). It follows `RULE.DEVEX.WORKSPACE.194`, by which the agent proposes the constructs the ask needs and stops.
- **A proposal is placed where it is read.** The chat holds what the developer asked to see, whole; the workstream's Overview holds one line for each part in the *What*; its other pages hold what the developer judges, at the depth the preview rules already give: a sized unit whole at its smallest and largest size, a page as a skeleton at each screen size, a flow as its pages in order. Code shown anywhere uses today's names and real values, never placeholders (`RULE.DEVEX.FUNCTION.097` · MUST · skill:spn-devex/ideate). It follows `RULE.DEVEX.WORKSPACE.210`, that a preview holds what the developer judges.
- **A preview reads the map row of every kind of work it draws.** The row (`refs/devex/agent/work-map.md`) names the skill, the references to read first and where in the repositories to look; a part carries no Reads line, and a fact one would have held goes into its description. A public page's proposal states the site's hierarchy and the use case before its address, as the first section of the web app seat's public-pages chapter says. The full text of the first-proposal rules is kept here once, and the ideate skill holds one line for each.
- **The premise is checked before the options are written.** The first question is whether the thing is needed at all (`RULE.DEVEX.FUNCTION.099` · MUST · skill:spn-devex/ideate). Options written over an unchecked premise only compare ways to build what may not be wanted. In one review, two rounds of two lenses tightened the credential list into pairs and never asked whether the list was needed.
- **A new participant is followed to the side that changes.** The proposal asks which side changes when a new participant joins: the one that holds the fact, or every one that reads it (`RULE.DEVEX.FUNCTION.100` · MUST · skill:spn-devex/ideate). Where every reader changes, the cost grows with each participant added, and the question is what keeps it from growing. Without it the proposal prices only the first participant.
- **Trust is split by app, by module and by write.** It is never offered as one list (`RULE.DEVEX.FUNCTION.101` · MUST · skill:spn-devex/ideate). One list hides that an app, a module and a write each trust a different set. In Q32 the list was tightened round after round, and nobody asked where trust belongs.
- **One option moves where the thing lives.** A proposal offers at least one option that places the thing somewhere else, not only options that adjust it where it already stands (`RULE.DEVEX.FUNCTION.102` · MUST · skill:spn-devex/ideate). Options that all keep the placement leave its cost unexamined, as Q32's rounds did.
- **The proposal says how the laptop gets the same fact as the cloud.** A fact the cloud holds has a stated way to reach a local run (`RULE.DEVEX.FUNCTION.103` · MUST · skill:spn-devex/ideate). A proposal that is silent here works in one place and fails in the other, and the developer finds the gap at the first local run.

## What is asked of each category's journey

**After the category tree, each category is asked how its people arrive, what is asked of the org and of each person and when, and who sees it, and the answers are one journey for each category.** The journeys become the categories' journey tests, and they are written from what the partner says, never filled in by the agent. Eleven questions: how they arrive (register themselves, are invited, or are created by the parent; vetted or not); what the org must tell the platform and when; who joins and with which default roles; what each person must tell it and when, how sensitive, who sees it and whether the person edits it; what the org is offered; who sees which part of its data; how they sign in; what they are told at each step; which groups they segment by; what a demo or test environment needs to show; and whether the parent may add fields of its own for the child.

**Where an answer lands depends on what it is.** What the product's code, flows or tests rely on lands as a migration contribution the agent proposes, the same in every environment. What differs per environment (secrets, hosts, provider accounts) lands in the estate's declaration and config. A tenant's own choice is made in the console at runtime and is tenant data, never promoted. Sample records for a demo or test are a per-environment seed, never a product migration. A tenant's own fields and tags stay the extensible-records module's, added at runtime; the catalog's fields are the product's.

## An idea is unfolded on day zero in one order

A partner's or developer's idea is unfolded in the order their own words lead (`RULE.DEVEX.FUNCTION.098` · MUST · skill:spn-devex/ideate). The bootstrap and ideate skills take it in this order, and each step waits for the one before it:

1. **The idea, in their words**, quoted, and what it proves for them.
2. **The trade before the constructs.** The actors in the trade's own words, then the modules and the states by name, then the day-zero flow, and only then the cut of how deep the first version goes. Fields come when they ask for them, and each category's journey asks them once the category tree is derived.
3. **The existing twin before a new construct.** Each part names the construct the book or the platform already holds for it, and a new construct is proposed only where none fits.
4. **Several modules are planned with a split test and one table.** The test says why the modules split where they do, and one module table holds the set, which the developer decides and names.
5. **Open asks stay few.** A *settled so far* table holds what is agreed, and no more than three asks are open at once.
6. **Each new term is defined once,** where it first appears, and used the same way after.
7. **The preview follows their spine,** the order in which they told the idea, and not the order of the book's chapters.

It comes from a study of one day-zero workstream's windows, where the pages that read well followed this order and the ones the developer sent back did not. Each section of the workstream's Overview decides its figure as it is written (`RULE.DEVEX.WORKSPACE.497` · MUST · check:doc-check).

## What the design lands as

**Behaviours first.** State what an actor can do, one line each, in language the person who asked would recognise. Each becomes something provable later — a behaviour nobody can prove is a wish.

**The contract second.** One method, one command in, one state out. Sketch the names, not the fields — the shape is settled when the contract is written, not in the design.

**What changes at each layer, including storage.** A design that touches storage without saying so is incomplete.

**The design of a page comes after the contract, in real units** (`RULE.DEVEX.AGENT.194` · MUST · skill:spn-devex/ideate). The Surface design skill draws the units that will ship, with the states it added and the changes the person would feel, and keeps no tree file beside them. A page is a thin file composing the units, and its header names the person, the step of the journey and the facts of the data. A page may come with a design of its own, or with a page to follow, and the partner's choice stands where they keep it. Figma is an optional sync from the real units and never the source.

**The failure cases, as error codes rather than prose.** Which are the caller's fault and which are the system's decides the response class, and it cannot be retrofitted cheaply.

- **A structural addition needs a recorded decision.** Where the platform's own documented structure has a ceiling — a new top-level chapter, a new module, a new kind — the design produces a register row, since a structural addition is a choice weighed, and the chapter that states it with the rule's id on the rule; never a fait accompli.
- **Contracts are the only cross-module surface.** If the design needs another module's internals or its storage, the design is wrong, not the rule.
- **Additive by default.** A breaking change is a planned, versioned event with a migration path — if the design contains one, that is the headline, never a footnote.
- **The phase does not design the implementation.** Naming files, choosing loop structures or writing pseudo-code here is wasted, because the standards decide most of it. A design says *what* and *where*, never *how*.

## Construct to contract — the Contract term column is the bridge

**Every term a construct page defines has its term in the contract, and the contract holds nothing a construct did not decide** (`RULE.DEVEX.AGENT.195` · MUST · skill:spn-devex/ideate). The *Contract term* column of a construct's Terms table is the bridge, and by the time the contract is written it is a translation of decisions already made. A review reads both directions.

| What the construct decides | Its contract term |
| --- | --- |
| the things | states |
| lifecycles | enums, with their allowed moves |
| what a person does | commands and routes |
| the doors | the service interface |
| who may do what | permission codes and the gate table |
| what a plan includes | enablement codes and limit counters |
| what can go wrong | error codes |
| what others care about | events |
| the module itself | its three-letter code, its record types and page keys |
| regulated data | each field's sensitivity |
| people's words | labels |

## A decided section, and what a status means

Each section carries its status beside its heading, and the person reviewing it sets that status. **You never set one yourself.**

| Status | What it means | What may read it |
| --- | --- | --- |
| `DRAFT` | being argued; three honest lines beat a page of plausible detail | nothing downstream |
| `AGREED` | a person read it and it is safe to build against | `FRAME`, which writes the seats |
| `REALIZED` | the seats and the code carry it, and the section stays as the standing one-page view | everyone, as the summary |

**Nothing becomes `AGREED` because it reads well — MUST.** A section nobody decided stays `DRAFT`. Inventing plausible detail to make it look finished is the failure mode: invented detail reads as agreement and gets built on.

**A concept is never deleted once realized.** Throw it away after the docs are written and the node loses the only page that says what it is — the next person asking "should this belong here?" has nowhere to look.

## A new shape is drawn whole before a change opens

**Before a change opens on a new shape, the agent draws the model whole** (`RULE.DEVEX.FUNCTION.128` · MUST · skill:spn-devex/ideate): its constructs, its boundaries, its domains, what each owns and how they compose, and **walk every reader through it on paper**, such as a partner's first days with a dataset, a site and a build. A shape built piece by piece is judged piece by piece, and the seam between two pieces is where it breaks; the whole model, with each reader walked through it, shows a missing owner or a construct that two chapters both claim before any contract or code is written. A model of many layers is shown as a figure.

## Harvesting: same gate, different source

| The node has | The work is | Where the words come from |
| --- | --- | --- |
| nothing yet | ideating | the person, one agreed block at a time |
| seats that already answer it | harvesting | the seats, cited |
| an industry it is built for, on a partner platform | bridging | the industry brief, which the lenses write first |

**Harvesting never shortcuts the gate.** A harvested block says nothing the seats do not, and it names the chapters it was read from. Where the seats are silent, that part stays `DRAFT`. Two failures belong to harvesting alone: copying across instead of summarizing up (a chapter states depth, a concept states shape — a harvested field list or signature is wrong at this altitude), and resolving a disagreement quietly (two seats that contradict each other become a register row, never a sentence smoothed over).

## When a question or a design outgrows the page

| Were options weighed and one chosen? | The expansion | Where it lives |
| --- | --- | --- |
| yes — a design was argued and a cost accepted | a page of the workstream | the workstream that argues it, as a record beside its decisions |
| no — a section was expanded so it can be read | an overview | the README of the domain it expands, which the docs site draws |

A page with no options, no recommendation and no accepted cost is an overview whichever folder holds it. Either way the section names the file and the file names the section back. **An expansion is offered and never started unasked**, and one is never written to make a concept look finished — a concept whose sections have none is the ordinary case.

An argument closes by being consumed: the half that outlives it is a register row, and the construct the decision changed is rewritten fresh. The page itself stays in the workstream and closes with it. A question deliberately left unanswered is deferred with a trigger — what would bring it back; a deferred item with no trigger is a backlog entry, and the next reader relitigates it.

## The challenge round

**The thinking is checked by six questions before the change, as the change is checked after it, and the check is recorded** (`RULE.DEVEX.FUNCTION.149` · MUST · skill:spn-devex/ideate). The six are *Understood* (the ask in your words, and what it means in general), *Read enough* (opened, not remembered), *Alternatives* (what else there is and why it lost), *Reach* (each reader and user followed through), *Holes* (what could prove it wrong) and *Unknown* (what is open, and who answers it).

A small fix has none. The agent asks itself for a normal change. A new shape, a contract or what is hard to undo goes to a fresh reader who tries to reject it before you see it. The round is enough when it finds no new hole, and after two rounds what is still open comes to you as a question. The first order of a change that is no fix opens with the check as a step, and the order is not claimed while it is open. In a chat proposal one line says what was challenged and what it changed.

**What exists is listed by a command, never recalled, and what is asked depends on what is being built.**

| Subject | Listed by | Asked before the shape |
| --- | --- | --- |
| a module | `spn-devex precedent find --modules` | is it needed, what it owns and does not, who does, its name and code |
| a page | `spn-surface unit find` | who reads it, the task, the design language, the page kind |
| a contract | `spn-devex precedent find <name> --code` | who reads it, what already has that name, what is hard to change later |
| a dataset | `spnutils data dataset list` | its records, ids, what grows and what is private |
| an infrastructure change | `spnutils infra show <code>`, and `infra <layer> up --plan`; no command lists what depends on a part | which environments, what depends on it, how to go back |
| a product's shape | `spn-devex workstream todo` | the trade, the actors, the modules and the flow |

**A new module, walked.** The ask is invoices. `precedent find --modules` shows that none holds what an account owes. The module owns invoices, lines, numbering and due dates; taking money is not its work, `DOC` keeps the printed file and `NTF` sends it. In a partner's platform it is Invoices, `INVC`. Nothing is written until the boundary is agreed.

**A proposal with one sign of complexity or more goes to one fresh panel before you see it** (`RULE.DEVEX.FUNCTION.115` · MUST · skill:spn-devex/ideate). The panel is given the problem and the nearest constructs and answers first. It then reads the draft and tries to reject it with the cut test in the brief: *which layer could go with nothing failing?* The challenger is never told the agent's goal. A second round runs only if the first changed the shape.

**Before any question is raised, at any number of signs, the agent asks whether what you have already said in the exchange answers it** (`RULE.DEVEX.FUNCTION.116` · MUST · skill:spn-devex/ideate). Where it does, the agent records the answer with your words quoted and raises no question, and the stop check that asks for a whole question accepts that record. The structure of the idea is the agent's to propose, so ideation also states which chapter's shape it followed (the agent chapter, § *The agent loads what the work needs*).

**A docs finding in a file the turn wrote is sent back and fixed before the reply** (`RULE.DEVEX.FUNCTION.117` · MUST · skill:spn-devex/ideate). A finding in a file the turn did not touch stays a warning. Code, the estate and the Surface need no send-back of their own, because their hooks check a file as it is written and their validate commands run at commit.

## The product's whole shape

For a product, this stage is the Product function's work and holds the whole shape, not only a concept file. **Each part is decided once, in this order, and the stage ends in approved pages that build takes as input** (`RULE.DEVEX.FUNCTION.114` · MUST · skill:spn-devex/ideate).

| Part | What it decides |
| --- | --- |
| Purpose and people | the industry, who the product serves, the jobs they come to do |
| Business | how it earns: plans, what each plan unlocks, what is billed, the measures that say it works (no Product chapter models it yet) |
| The platform's shape | the category tree and the apps: which app serves which audience, its code and its deployments (no Product chapter models it yet) |
| Surfaces | for each app, its sites and consoles, the flows each audience walks, the page kinds |
| Domains and their data | the modules, what each owns, its records and its seams |
| Design | the design language, and the pages in real units |
| Review | the pages approved, which is the hand-off |

A page nobody approved is a draft, and nothing downstream reads a draft. A miss that measure raises comes back here as a question and is decided like any other.

## Who is in the room, and who can still block

**Which views take part, and how many, is one rule, and this phase keeps no list of its own.** A lens takes part in a discussion about a shape as a view, at any moment of a workstream and not only while a concept is written. `refs/devex/agent/lenses.md` states the rule: the views follow what is being decided, and their number follows the signs of complexity. A concept's boundary, and why the thing exists, is a decision about direction, so it starts from the group that rule names for direction, and the business manager's view joins it.

**Which lens is convened follows the section.** The industry brief convenes every lens, each for its own discipline. Boundary and why convene business, product and lead. Who and what they can do convene product. Domains, surfaces and the shape convene the architect. A design before its rows land convenes architect, lead, product, trust and quality. An open question convenes whichever lens it belongs to.

**Wearing a lens while drafting is not reviewing through it.** The context that drafted a design contains every justification for it, so it agrees with itself — the architect's lens is convened over the draft as well as worn while writing it, because the reviewer who can still block is the one who did not write the thing.

**The architect's lens blocks on a new mechanism reachable from more than one module**, and the block clears when a register row names what that mechanism was weighed against. Below that threshold the lens advises, and advice declined is dropped.

**The `UX` lens is worn where a page is designed.**

**The lead orders pieces of work against each other, and the architect orders the steps inside one.** The engineering leader's view asks whether this is the right work, in the right order among other work, at the right size. The architect's view takes one piece of work and sets the order its steps run in.

### Structure comes before content, and outside knowledge is marked

**Before the agent produces content, it designs the structure that content will live in and shows it to the developer** (`RULE.DEVEX.AGENT.088` · GUIDE). Content is what fills a structure: screens, modules, pages. The structure is the units, their names and their grouping, and the pattern each unit follows. Content made first fixes a structure nobody designed.

**While a shape is discussed, the agent says how known platforms solve the same problem, and it marks each such statement.** It brings this without being asked, and it uses the words of the platform's own domain.

| Mark | Means |
| --- | --- |
| *verified* | the agent read the source in this session, and names it |
| *not verified* | the agent states it from what it knows, and has read no source for it |

A statement about another platform that carries no mark reads as a fact, and nobody can tell whether it was checked. A fact in the industry brief already carries its mark, because it names its source and the date it was read.

## What this phase hands on, and what it never does

`FRAME` reads the agreed sections and writes the seats: why becomes the purpose seat, who becomes the personas, and the outcomes become behaviour rows with ids. Those sections then flip to `REALIZED`. The designed rows land in the owning node's behaviours and capabilities seats, and the workstream's changes carry them into build, test and deliver.

- **Deciding the shape never designs.** A field list, a table, or a method signature belongs to the design work inside this phase, or to build. A concept that specifies has become a spec nobody agreed to.
- **It never closes its own questions.** You draft options and a recommendation; a person decides.
- **A concept never writes into the docs tree.** Its output is one file at the repository root; the seats it justifies belong to `FRAME`. The planned rows of a design are the only thing this phase puts into a seat.

## What breaks if you skip this

| If you… | Then |
| --- | --- |
| design before naming both ends | you learn the real blast radius after the work is already built, not before |
| propose a mechanism before asking the twin | you invent a third way to do something two mechanisms already do |
| build against a `DRAFT` section | you build on something nobody agreed to, and `FRAME` was never meant to read it |
| put a design in a scratch file instead of the owning node's seats | it is never reconciled, and the next reader cannot find it |
| write a concept that specifies fields and signatures | you have written a spec nobody agreed to, at an altitude that should hold shape only |
| close your own open question | the gate that exists to catch a wrong boundary never fires |
