<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/02-constructs/02-support/04-apps/06-tests.md",
        "seen": "c84262ec"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/02-support/04-apps/06-tests/",
        "seen": "e10453e3"
      }
    ]
  }
}
-->

# Proof tiers — what proves a behaviour, at the apps level

Source of truth: the foundation's proof-tiers construct (`docs/02-constructs/02-support/04-apps/06-tests.md`) and its capability chapters (`docs/04-capabilities/02-support/04-apps/06-tests/`).

A behaviour row states what a person or another system can do. Marking it done with nothing exercising it produces a status somebody asserted rather than one anybody verified. Reach for this file when you decide which tier a case belongs on, or how a case you write joins the row it proves.

**Get the join direction right, because this is the mistake the corpus has made before: never make a behaviour row cite a test.** Carry the behaviour id in the test's title instead — that makes the test the citing party and the row derivable from it. Read a row's `Status` cell as a place a scan writes; never write a case's name into it yourself.

## The tier ladder

Six tiers, each buying something the others cannot. When you place a case, pick the tier by what would break: a rule breaks in a unit, a style or a layout breaks in a browser, a scoping guarantee breaks against the real resource, a gate breaks through the contract, a flow breaks for the person walking it.

| Tier | Proves | Cannot prove | Stands on |
| --- | --- | --- | --- |
| `UNIT` | a rule, a transformation, or a rendering decision, in isolation | that any of it is wired to anything | nothing running; doubles at seams the code owns |
| `COMPONENT` | what a rendering harness cannot compute — styles, mode flips, layout at real breakpoints, hover and portals, visual change | that anything is wired to anything | a real browser, real CSS, no application |
| `INTEGRATION` | the code against its real backing resource — scoping, isolation, invalidation, delivery | that a caller can reach it, or may | a freshly migrated resource, provisioned for the run, and only what the local stack provides — never a hosted registry, repository or marketplace (`RULE.SUPPORT.APPS.248` · MUST · skill:spn-apps/implement) |
| `CONTRACT` | the published surface under a real principal — gates, error shapes, read levels, compatibility | why a person gave up halfway through | a running application reached the way consumers reach it |
| `JOURNEY` | a person completing an outcome through a real entry | which rule failed when it fails | a quiesced running stack |
| `PACKAGE` | a node made the way a consumer makes one builds against the packages as released (`RULE.SUPPORT.APPS.287` · MUST · skill:spn-apps/implement) | that the running product behaves | the scaffold templates, the toolchain and the packed libraries |

```text
SPAppsTestTierType      UNIT · INTEGRATION · CONTRACT · COMPONENT · JOURNEY · PACKAGE
SPTestNegativeType  REFUSAL · BAD_INPUT · ABSENT_ROW · CONFLICT · LIMIT
```

`SPTestNegativeType` is the refusal kind: one of five ways a case names a refusal, the same on every platform. The toolchain publishes it beside the mutation scopes, so no platform writes the set again.

**No tier substitutes for another.** A green unit suite over broken wiring is a passing build of a broken product; a passing journey over untested rules is a change nobody checked where it was decided. **A static gate is not a test at all** — structural validation, type checking and lint prove shape, never behaviour, and a green run at one **MUST NOT** be read as passing another. **A test runner is not the runtime that ships.** It may load source under a different module system than the published artifact meets, so anything reading its own module identity passes under the runner and breaks on the first install. The other five run source rather than the published artifact, so that claim is proven by running what is published, installed the way a consumer installs it.

## Kind decides the tier

Derive the tier — never debate it. A project's kind fixes its consumer, and the consumer fixes what proof has to mean: prove a package where other code meets it, and prove an application where people meet it. The set of kinds is closed, so read the row for the kind in front of you rather than guessing. A tier the kind owes and the node carries no case for is a warning from the gate and never an error, because it says proof has not been written yet, not that something broke.

| Kind | Owes | Why |
| --- | --- | --- |
| `CONTRACT` · `SUPPORT_UNIVERSAL` | unit | runtime-free rules, proven under server unit regardless of which runtime later imports them |
| `SUPPORT_SERVER` | unit | it may **carry** integration where it fronts a real resource, and the kind does not owe it |
| `SUPPORT_WEB` | unit · component | unit under a rendering harness, component in a real browser |
| `MODULE_SERVER` | unit | ships no shell — its services need an application's configuration, resources and entries, so it cites the composing application's contract tier |
| `MODULE_WEB` | unit | ships no shell on the other face — cites a journey of the composing application; may carry a component tier it does not owe, in `tests/component/`, with the scaffold's `playwright-ct.config.ts` (`RULE.SUPPORT.APPS.134` · MUST · skill:spn-apps/implement) |
| `CLIENT_API` | contract | against a running service — the suite is its service's contract tier, sits in `tests/contract/` (the only kind that carries that folder, laid out by the service's modules), and reports under that name |
| `APP_SERVER` | contract | it is the runtime, so it owns the API face of every behaviour it composes · **no journey** — a journey is a person at a screen, and an `APP_SERVER` deploys none |
| `APP_WEB` | journey · component | it is the runtime, so it owns the UI face — actions, states, refusals, whether a screen is offered |
| `TOOLCHAIN` | package | it is built to make other nodes, so it is proven by making one |
| `APP_UTILITY` | unit · package · integration | integration is the invoked command, end to end, against the local stack alone · may carry a journey, a person at the terminal against the published world, in `tests/journeys/` under its own `jest.config.journey.cjs`, which `apps release` runs once the tag is pushed |

**Read the owed set as a floor, never a ceiling.** A node carrying more than it owes is correct rather than in breach, and the tiers a node can actually run are the tiers it has cases for — if you derive from the ladder alone and delete a working suite that went beyond it, you have deleted proof the project actually had. **A tier declared with no cases behind it is a finding, not a pass.** A target naming a tier the node holds no cases for reports green every run, and every row resting on that tier reads as covered when it is not — either the node owes those cases and nobody wrote them, or the tier was declared by copying a sibling; the first is a gap, the second is a deletion, and neither is served by a green tick.

**One journey run can meet several applications' journey tier.** Where a repository runs its journeys from one configuration at its root, that run is credited to every application whose surfaces its cases drive, and an application's owed journey tier is met by it. The run writes its file at the root, or under the node that invoked it, never beside each application. That does not matter to the rows: `behaviours stamp write <run> <repo>` reads every file of the run it names, wherever the run wrote it, so each `JOURNEY` row a case cites is stamped whichever application it belongs to.

A repository root declares no kind, so a run asked from there collects only the scenarios that cross two deployables — the workspace's own cases are what no single application can resolve, such as signing in on one application and acting inside another.

## Doubling: where a case may stand in for a seam

Decide where a case belongs with one rule, and read the node's kind to see which side of it you are standing on:

> A node may double a seam it owns, and nothing else.

| Node | Owns | Owes here |
| --- | --- | --- |
| a support package | its own primitives and its own seams | proof of every row it declares, in isolation, doubling those seams freely |
| a module | a capability, no seam of its own | a case that must double the generated client, the design system, or the application shell is proving the composing application's wiring — it belongs to that application |
| an application | the runtime | no doubles at all |

A support package that creates runtimes proves that one can be created with it — the proof is doing it, never unit-testing the parts and inferring the whole.

## What a partner tests

**A partner tests what they build, on the same tiers, and never the modules they take.** It works the way a repository uses its ORM: you test your functions and not the ORM. A partner owes the tiers their own nodes owe, on their own modules, screens and journeys. A journey that passes through a published module on its way to the partner's own screen proves nothing about that module, and the module's rows stay proved by the node that owns them. The one thing a partner proves about a module they take is the wiring: one journey for each module, showing their category's enablement, their roles and their grants reach their screen, and one contract case in its place for a module with no screens. SaaS Plane ships no test cases for a partner to run (`RULE.SUPPORT.APPS.262` · MUST · skill:spn-apps/implement).

**Test support ships as code only when a partner's own journey needs it** (`RULE.SUPPORT.APPS.263` · MUST · skill:spn-apps/implement). Two questions decide each helper: is its answer the same for every partner, and does a partner's own journey need it to reach or drive their own screen? A helper that passes both ships, with the package it drives: the helpers that drive the design system come with the design system, and signing a person in comes with the identity module, each as a `./test` door released with that package. A set of names every platform must read the same, such as the refusal kinds, ships in the toolchain.

| A helper | Ships? |
| --- | --- |
| drives a package's controls, or signs a person in through a module's screens | yes, as a `./test` door on the package it drives |
| names a set every platform must read the same | yes, in the toolchain |
| tests a module's own screens, such as enrolling a second factor or resetting a password | never: a partner does not test those screens, and the helper stays with the platform that owns the module |
| reads a platform's own routes, seed, tables or hosts | never: the answer differs for each partner, and their agent writes its own from the plugin's steps |

**A published helper takes values and never a choice about how the partner is built.** A host, a credential and a secret are values; an organization category, an enablement cell and a persona are choices. What follows a partner's choices does not ship as code: their agent writes that setup from the plugin's steps, after reading how they built.

## Scope: the folder decides what a run collects

| Standing in | Is | The run collects |
| --- | --- | --- |
| a folder declaring a kind | a node | that node's cases, and no other node's |
| a repository root, declaring no kind | a repository | the cross-application scenarios only |
| neither | nothing named | a refusal that says so, never a guess |

Tier follows scope, and the question differs on each side: a node is asked what its kind **owes** — the kind's ladder, plus any tier it carries, a floor never a ceiling; a repository is asked what it **carries** — whatever it holds, since it declares no kind and no ladder owes it one.

**What a case must stand on is decided by its tier**, not by the node:

| Tier | Stands on | Whose setup |
| --- | --- | --- |
| unit | nothing | none |
| component | a real browser, no application | the node's own |
| integration · contract | a real backing resource | the node's own |
| journey | a running stack | shared — one stand-up for the run |

A journey cannot have a per-node setup even in principle: a walk that signs in on one surface and acts on another needs both of them up, so a per-node stack would have to be the whole stack anyway. **A node's own collection stays narrow; the setup a tier stands on is shared where the tier is** — a node asked for one tier **MUST** run that node's cases at that tier, and a run that silently collects its neighbours' cases is reporting about a product nobody asked it about.

## The behaviours join, and which side cites which

A behaviour row and a case are joined by the row's id, and the join is mechanical rather than editorial:

- **The id appears in the case title**, so the trace runs both ways: a row leads to its proof, and a failing case leads to the row it breaks. The title also carries the sentence a person reads — a title that is an identifier alone hands a reader something to look up and nothing to understand.
- **Internals are exempt.** An id binds contract-visible behaviour; a unit test over a private rule names the rule rather than an id.
- **The acceptance line is the assertion.** A case that passes while its row's acceptance line is false is a defect in the case, never a nuance.
- **A cited row is proven by the node that owns it.** A web module citing a domain row does not re-prove it; it proves only what a screen can fail.
- **Two cases may cite one id**, and the row then takes the worse of the two outcomes — a behaviour with one failing proof is not proven.

**A `SUCCESS` row MUST resolve to a case that ran.** A row with no case behind it reads `PLANNED`, and a whole run of its tier sets a row it did not name back to `PLANNED`. A row whose case the run met and could not run reads `PENDING`. A selective run is not a whole run: it leaves a row it does not name as it found it. Neither is green, and they are different findings that call for different work: *no case of the run names this id* means a case is owed, or the run did not carry it; *a case exists and the run could not run it* means the case is owed a run that can. Telling a developer to write a case that already exists is the worst thing a check can say, so the two are never collapsed into one.

## Status sync: a title scan, run at prerelease, that goes both ways

**The row's `Status` and `Updated at` are written by a scan of case titles, run at prerelease — never by hand, and never by a case citing a row that then trusts itself forever.** The scan reads every case title reachable in the repository, checks which behaviour ids they carry and whether the case they belong to ran and passed, and writes the finding onto the row it names.

**That sync promotes and it demotes, and both directions matter equally.** A row moves from `PLANNED` to `SUCCESS` the first time a case citing its id runs and passes — that is the promotion everyone expects. It moves the other way just as mechanically: delete the case, or break it, or let the run stop reaching it, and the next stamp of a run that covers the whole tier finds no passing evidence and writes the row back down to `PLANNED` or `PENDING`. **A row is never left reading `SUCCESS` on the strength of a proof that no longer exists.** Treating the sync as promotion-only is how a corpus ends up with green rows behind deleted suites — the scan has no memory of what a row used to say, only of what the last run found.

**A run speaks for the tiers it ran and for nothing else.** A contract run updates the rows declaring the contract tier and leaves every journey row exactly as it found them — without that scoping, a narrow run would reset every row it never covered, and the register would swing on each run rather than hold steady between them. That is also why the tiers a run spoke for are declared in its own artifact rather than inferred from its results: a tier that ran and found no case must still speak, or a whole tier's rows would freeze on the day its last case was deleted, never demoted at all.

**One status value is never written by the sync: `PROMISE`.** That value belongs to the foundation book alone, where a row says what the standards make possible and carries no tier and no status. A row here that read `PROMISE` beside a tier and a status would be two grammars in one line.

**There is no `skipped` status.** A case that could not run says so as its own finding — an admission rather than a silence — and that is a different fact again from *nothing cites this id yet* or *a case exists and the run did not reach it*.

## The selective loop: what runs while work is under way

**While work is under way, the agent runs the files of what it touched, and no whole tier** (`RULE.DEVEX.WORKSPACE.712` · MUST · skill:spn-devex/execute). With a verdict for each file, the files a change did not reach are not run again, so the question the loop asks is which files lack a verdict. The loop holds for `UNIT`, `COMPONENT`, `CONTRACT` and `INTEGRATION`, in every kind. `JOURNEY` stays outside it, because a journey needs a quiesced running stack. The plugin's write loop runs `spnutils repo prove --suite <the written file's tests>` in the background after each write and says the outcome in one line; a file with no tests is skipped without a word.

**Count what a change touched in behaviour rows, never in folders.** The capability page that claims the changed code names the rows it realizes, and each row names its cases through the id in their titles. One row can be realized by a server module, a web module and the application that hosts them.

| What changed | What it touched |
| --- | --- |
| the source of a module | the rows its capability page claims, and the cases that carry their ids |
| a contract state | those rows, and the cases of every caller of the state |
| a generated client | the cases of every node that calls through the client |

**Select by the command's own narrowing**: `spnutils repo prove --node <package> --tier <tier>`, and `--id <behaviour>` or `--suite <file>` where the change names one. Each flag picks whole files, so a file that passed counts later; `--plan` prints what would run and what would be reused and runs nothing, and a case-name filter (`-t`) proves no file and writes no verdict. Where a selection needs the runner's own words, pass them after `--`: `spnutils apps test <tier> <run> <package> -- <the runner's own selection>`. Everything after `--` reaches the runner unchanged, so the words are the runner's own; the stack's test step shows them. A path given to the runner is allowed here, because the node's own configuration has already decided which cases the node owns, and the selection only picks among those.

**Use one working run name while coding, and one fresh name for the run you stamp from.** Every selective run of one node reuses the working name, so each replaces the one before it and the 20 files a tier keeps are not spent on small runs. One run with a fresh name, over every case the step touched, comes last.

**Stamp the rows from the freshly named run, and never with `--reach repository`.** The stamp writes the rows the run names whose status changed and leaves every other row as it is, and each row it writes gets an `Updated at` naming the run; a row the run only confirms keeps its `Updated at` (`RULE.DEVEX.WORKSPACE.306` · MUST · skill:spn-devex/execute). `--reach repository` says the run was the whole of its tiers and sets every row it did not name back to `PLANNED`. So a `SUCCESS` row says that its own case passed when that case last ran.

**State acceptance as named behaviour ids, read as `SUCCESS` from the run file — MUST.** It is never an exit code, because the runner exits clean when a selection matches no case. It is never a count of a whole tier, because only a whole run can meet one. Report a selection that matched no case as *nothing proves this*.

**Before a push, each node the commits touch must have a verdict for every offline file it owes, at the tree being pushed.** The coordinator pushes a batch of orders together, so the question is asked once for the batch. These are the tiers that need nothing running: unit, component and integration without its live cases, and for an infra node its offline contract tier too. A source change touches every owed tier of its node, a case file touches its own tier, and a document touches none. A check refuses an agent's push when `spnutils repo prove --plan` reports files to run, for each node the commits in `origin/develop..HEAD` touch, and it names the packages and tiers whose files would run and the command that proves them (`RULE.DEVEX.WORKSPACE.281` · MUST · check:push-tiers). A repository whose world has no `repo prove` yet keeps the older question, a whole, green run stamped on the tree at `HEAD`, and the refusal says so. The commit itself runs no test check of the agent's. The tiers that need a running stack run in the pull request into `develop`.

**A release is proven when every owed file of every owed tier has a verdict for the exact key it ships** (`RULE.SUPPORT.APPS.228` · MUST · skill:spn-apps/implement). A verdict is a past green run on that key, whoever made it and whenever, the previous release's included, and the push check, the dry run and the release each read the same store before they run a file, so one change pays for one real run of each file. The key holds the files the test loaded, the dependencies it reaches, the versions of the toolchain and the runner, the env it reads and, for a tier that stands on a stack, the stack's identity. A commit is not a key, because merging `develop` into `main` makes a new commit over the same files. Only a green run on a clean tree writes a verdict a release may count, and a verdict has no expiry: its key is what bounds it. Tests are written with the code and proved in the full run, and each new case fails once on the base commit before the code that makes it pass. `--run-gates` runs every tier anyway. The tag of a release names the evidence behind each tier.

The one exception is the release that adds a kind: the installed tool does not know the new kind, and a release keeps only the packages whose kind the running tool knows. That release is made once with the tool built from its source, says so in its release record, and is followed by a patch with the same code, made by the tool it installed (Support 25.0.0, which added `CONTRACT`, was made this way).

**A whole tier is a state, and no run is made to reach it** (`RULE.DEVEX.WORKSPACE.245` · MUST · skill:spn-devex/execute). A tier is whole when every file it owes has a verdict for its exact key, and `spnutils repo prove` runs the files that lack one and reuses the others. A run narrowed by id, by files or by case names proves only the files it ran, and never counts as proof of a tier. An arc's `PROOF` row is its one final re-check (`RULE.DEVEX.WORKSPACE.714` · MUST · skill:spn-devex/execute): it asks, on clean trees, that every tier of each touched node is whole, and the browser walks and the look run there, once for the arc; no order runs them. The dry run asks the release's question before the release: it runs the owed files that have no verdict, starts the service a contract tier calls, and lists every failure at once. The five cases that once forced a whole run are the key's work now: a changed test configuration or runner file, a renamed, moved or deleted file, a moved dependency and a changed export of a package other nodes import each change the key of every file they reach. Two cases remain: the cold run, `spnutils repo prove --cold`, and the developer's word.

A failure that points outside the touched area is your judgement, and you say it as that. A flake stays a finding until it is proven environmental. **For a partner, a whole tier means a whole tier of their own nodes**: a failure that points into a published package is a report to the platform, and a version move of the platform or of the toolchain changes every key, so the files of every node run under one run name.

**Verdicts live in three places, and whose verdict counts depends on who signed it.** The machine's cache, the team's notes (`refs/notes/spn-proof/<login>`) and the cloud's store (🔮 planned) hold the same verdict, one for each test file. Your own machine's verdict counts at the push gate and at your own release; a teammate's counts at the push gate only; the cloud runner's counts everywhere (`RULE.SUPPORT.APPS.338` · MUST · skill:spn-apps/implement). `spnutils repo prove show <commit>` says how many results a commit holds and names every open key fault, `repo prove push` pushes your own notes ref, and `repo prove seed --from <run>` seeds verdicts from a clean run already made.

**A run chooses its nodes from what changed, and the full run reruns only what changed since a node last passed** (`RULE.SUPPORT.APPS.371` · MUST · skill:spn-devex/execute). `spnutils apps test <tier> <run> --affected [--base <ref>]` runs the tier only in each changed node and each node that depends on one through the project graph, measured from `--base` or the merge base with `origin/develop`, and its `<run>.affected.json` names every node it skipped and why. It is the iteration run while a workstream builds and the developer reviews; the full run of the go's final phase asks the same graph and reuses each node's matching green verdict.

## What a run owes

A suite that passes tells nothing until it says what it proved. A run owes two outputs, read by two different readers, and neither is a fallback for the other. spnutils writes the last two facts of the run file, the content it ran on and whether a selection narrowed it, to a stamp file beside it after any run it starts, so no stack's runner does:

| Output | Written for | What its absence costs |
| --- | --- | --- |
| the run file, `tests/.output/<tier>/runs/<run>.json` — the run's name, the ids and outcome of each case, the tier, the phase, the environment, the instant, the content it ran on and whether a selection narrowed it | the agent, told the run's name, writing `Status` and `Updated at` (`<time> · <run>`) from it | the run said nothing, and a claim with no evidence behind it is a finding |
| the framework's own readable page, at a named place | a person, and the pipeline that uploads it — what gets read in a pipeline, where no agent runs | the run still proved what it proved; only the reading of it is poorer |

**A pipeline produces evidence and never writes a document.** Nothing in a pipeline judges what a result means (an agent reads a pull request's failed checks afterwards and proposes the fix, as the source-control chapter states), and a pipeline committing into the repository it built from commits into its own trigger — the artifact is published, a row keeps whatever the last scan wrote, and the release gate still fails the build on a claim with no evidence behind it.

## Case titles carry the id and the sentence

```text
IAM.LOGIN.01 a person signs in with a password
└── id ──┘  └──────── the sentence a person reads ────────┘
```

A title of the id alone hands a reader in a pipeline an identifier and no way to know what broke. **Write a case title that carries both, at every tier that binds an id** — the id for the scan to join against, the sentence for the person reading the framework's own page.

**The tier decides which cases bind an id** (`RULE.DEVEX.FUNCTION.064` · MUST · skill:spn-apps/implement). A tier that proves what a consumer or a person meets binds every case; a tier that proves the code's own inside binds only the cases that prove a row.

| Tier | Which cases carry an id | What a case with no id names instead |
| --- | --- | --- |
| contract · component · journey | every case | nothing: a case with no id is a finding |
| integration | every case proving a guarantee the integration tier owns, which in practice is every real case | a fixture or a helper's own check names what it checks |
| unit | a case proving a row whose `Tier` is `UNIT` | a case over a private rule names the rule |

**A row's `Tier` equals the tier of the case that proves it — MUST.** A run writes only the rows declaring the tier it ran, so a row declaring `CONTRACT` whose only case runs at integration is written by neither run and stays unproved. Where the two differ, read the case and correct the side that is wrong.

## Managing the case set

- **A case belongs to the node whose claim it proves, and travels with it.** Delete a capability and delete its cases in the same change; a case outliving its subject fails for reasons nobody owns.
- **Add cases in the change that adds the claim, not after it.** A capability merged with its proof deferred has no status anyone can read.
- **Grouping follows the consumer.** Where the consumer is people, suites group by persona, so one suite shares one authentication setup and one fixture set. Where the consumer is a system, suites group by capability.
- **Name a case for the claim, not the code path.** Write the title as what is true when it passes.

## Coverage: what a release-gating sweep must reach

A percentage is not the answer — it moves when a case is added and says nothing about which case. What this section measures is the proved side of a repository's coverage: the `tests` report shows it row by row, and the `coverage` report sets it beside what is written and what is built, per package, per app and for the repository. **What a route owes is read from the behaviour rows that claim it.** An action is an interaction whichever way it is reached: a person reaches it through a browser, another system reaches it through the published client, so the published surface *is* the behaviour surface and a row is what both answer to. An action that no behaviour row claims is a defect, because nobody has said who may perform it and nothing tests it on either surface.

| Surface | Driven by | Proven at |
| --- | --- | --- |
| view components in a browser | a person | journey |
| the published methods | another system, through the generated client | contract |

**A row owes proof on each surface that exposes it.** A row proven on one surface alone says which, never that it is fully proven. **An absent action is a designed fact and owes its own row that reads *cannot*, in the same grammar as one that reads *can*** — without it, nothing distinguishes *this cannot be created by design* from *nobody has built create yet*. A refusal is a behaviour too, and it owes proof on both surfaces exactly as a permission does. **A row is proven once per app — MUST**, on the tenant's own site where one exists, since that resolves an organization and exercises more of the path.

**A release gate is a named subset of the rows — MUST.** Absent that name, every case blocks a release in principle, which in practice means a red is waved through on judgement and the gate means nothing. Two exclusions, each excluded for a stated reason: anything requiring a real vendor round trip, because a vendor's outage is not a regression in the code; and what only a person can complete, such as a proof-of-person challenge, kept as a short list that is never claimed empty. A skipped case still leaves its row `PENDING` — a run reports the rows it did not reach as well as the ones it did.

**The join is checked in both directions.** A cited id **MUST** exist — a case title naming a row no document declares resolves to nothing. A `SUCCESS` row **MUST** resolve to a case — review alone never enforces that. The pattern a scan reads ids with **MUST** match every id shape the registers actually use, a digit in a middle segment included, or the scan silently indexes part of the register and reports green over the rest. **You run the check; `spnutils` never reads a row** (`RULE.DEVEX.UTILS.071` · MUST · check:behaviour-proof) — this plugin's join check reads both directions, and it opens no run file. The run's name in `Updated at` is a label, and nothing checks a row against its run file after the stamp. **A case proving the toolchain's own machinery is not join evidence** — the join excludes every case found under a `TOOLCHAIN`-kind node, so a sample id in the toolchain's own suites is never read as an uncited row or an undeclared id.

**A second number answers a different question: how much of the code does any suite execute at all.** That number is a percentage. It shows where code has no case, and it never decides anything on its own: **code coverage is measured and reported, never enforced** (`RULE.SUPPORT.APPS.133` · MUST · skill:spn-apps/implement). A run that collects coverage prints its summary after the tests — lines, statements, functions and branches — and the test tool writes `coverage-summary.json` beside its report, so you can read the numbers again later. No configuration carries a threshold, and nothing fails a run on a percentage, because a percentage used as a gate gets met the cheapest way: by editing the number down, or by writing cases that run code without checking what it does. **An exclude carries its reason beside it — MUST.** Code no automatic case can reach, such as a proof-of-person challenge or a vendor round trip, is excluded with a comment on its entry saying why, so a reader can tell code that cannot be tested from code nobody tested; this plugin's check refuses an exclude with no reason. A journey configuration collects no coverage.

## Isolation, and reading a result honestly

- **Seed or derive — never inherit.** A test depending on state another test left is not a test; suites **MUST** pass alone, in any order, and concurrently.
- **A baseline is not a fixture.** What a freshly migrated system starts with is shared and pre-existing; what a case needs, the case creates.
- **Integration and contract tiers start from a known state**, and a warm resource proves nothing about a fresh one — baseline and template changes are proven only on a clean re-migrate.
- **Journeys run against a quiesced stack.** Building or provisioning alongside one produces timeouts that read as failures and are not.
- **A shared stack is shared.** A destructive reset **MUST** run on an explicit instruction against a named target, never as a suite's own setup.
- **A case that destroys a session runs where nothing else depends on that session**, and declares that it does — worker isolation cannot help, because the damage happens on the server.

**Report the count, never the colour.** A suite that silently stopped collecting cases still shows green, and a tier nobody invoked proves nothing however green the command that skipped it prints. **A cached result is a claim about inputs, never a run** — a cached task replays its output verbatim, so verify the artifact it produced (a moved timestamp, a changed hash, bytes actually served) whenever a run must prove a change just made. **Prove a gate against input it must refuse before you trust its green as evidence** — feed it a deliberate fault, watch it refuse, then restore what you fed it, and hash the restore so a fault left behind cannot make a later red lie.

## What this file leaves out

Which command runs a tier, and what a run mode wakes, belongs to the application's own lifecycle — ask for `app.md` in this plugin. The row grammar itself — the cells a behaviour row carries, who writes each of them, and how a foundation promise differs from a proven row — is the documentation standard's own subject and is not restated here.
