---
name: test
description: What proves a behaviour, at which tier, and what a passing suite does and does not mean. Use when deciding where a test belongs, judging whether a change is adequately proven, or reading a test result honestly. Stack-agnostic; the domain plugin supplies the runners and the gate commands.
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
        "path": "spn-foundation/docs/02-constructs/01-devex/01-lifecycle/04-test.md",
        "seen": "6aa4be54"
      },
      {
        "path": "spn-foundation/docs/02-constructs/01-devex/01-lifecycle/04-test.md",
        "section": "Case ids",
        "seen": "62048c29"
      },
      {
        "path": "spn-foundation/docs/02-constructs/01-devex/01-lifecycle/04-test.md",
        "section": "Phase duty",
        "seen": "630b9bd2"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/02-support/04-apps/06-tests/README.md",
        "section": "Case titles",
        "seen": "0b6056ff"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/02-support/04-apps/06-tests/README.md",
        "section": "Code coverage",
        "seen": "64be0e7c"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/02-support/04-apps/06-tests/README.md",
        "section": "The selective loop",
        "seen": "64cb39f3"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/02-support/04-apps/10-providers/ts/13-tests.md",
        "section": "Coverage rendering",
        "seen": "e2871b6c"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/02-support/05-infra/02-packages/02-tests.md",
        "section": "Entry and printer",
        "seen": "156313e2"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/03-tree.md",
        "section": "Guides site",
        "seen": "587ae21f"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md",
        "section": "Order rules",
        "seen": "d3f3c749"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/02-support/04-apps/06-tests/README.md",
        "section": "Whole tier runs",
        "seen": "4fb0755c"
      }
    ]
  }
}
-->

# test — proof, at the tier that means something

**Read [`refs/devex/workspace/workstream.md`](../../refs/devex/workspace/workstream.md) before acting.** It holds the loop this skill runs inside: how a prompt is read, where a new ask goes, what a prompt does while work runs, and how a reply closes.

**Read the repository's *Test and verify* guide first — the `*-test-and-verify` `GUIDE_TASK` record of the guides items dataset (`data/datasets/<code>/records/guide-task/*-test-and-verify/body.md`) — and never `CLAUDE.md` for how to run anything** (`RULE.DEVEX.WORKSPACE.181` · MUST · skill:spn-devex/test). A repository that can run owes that guide: the keys the run reads, the numbered steps with their commands, what you should see, and what to do when a step fails. `CLAUDE.md` is generated and states nothing about running. The repository's `.claude/saasplane/rules.md` § How this repository is tested names the guide's path, or says there is none. Where there is none, say so in your report rather than guessing a sequence.

**A behavior is a claim that someone can do something. A test is what makes the claim checkable.** A behavior nobody can prove is a wish, and a claim marked done without a test citing it is a status nobody verified.

## The tiers, and what each actually proves

| Tier | Proves | Cannot prove |
| --- | --- | --- |
| **Unit** | a rule, transformation, or rendering decision behaves as specified, in isolation | that it is wired to anything |
| **Component** | what a rendering harness cannot compute — styles, mode flips, layout at real breakpoints, hover and portals, visual change | that anything is wired to anything |
| | **A browser is a runner, not a tier.** A case that mounts one piece with no fakes is unit tier whichever runner shows it. Only a package owning its own components owes this tier by name | |
| **Integration** | the code against its **real backing resources** — scoping, isolation, invalidation, delivery | that a caller can reach it, or may |
| **Contract** | the **published surface** under a real principal — gates, error shapes, read levels, compatibility | why a person gave up halfway through |
| **Journey** | a person completing an outcome through a real entry | which rule failed when it fails |

**A node may double a seam it owns, and nothing else.** That one rule decides where a case lives, and everything below follows from it. A case reaching for a fake of something its node does not own belongs in another repository, however green it runs.

**The tier is derived, not debated: a project's KIND fixes its consumer, and the consumer fixes what proof means.** A package consumed by other code is proven where that code meets it; an application consumed by people is proven where people meet it.

| The project is | Its consumer is | It owes |
| --- | --- | --- |
| A support package | Modules and apps | Unit, and component where it owns web components. It **carries** integration wherever it fronts a real resource, and the kind does not owe it. It invented its own seam, so it may double there |
| A domain module | The composing application | **Unit alone.** It ships no shell, so a server module **cites** the composing application's contract and a web module **cites** its journey |
| A service application | Other systems, and the web applications that put it in front of people | **Contract** through its entries, and **no journey** — a journey is a person at a screen, and a service deploys none. Its API client's contract run is credited to it; its own `tests/integration/` cases are integration |
| A web application | People | **Journeys** over its own surfaces, and **component** for its shell components. One journey run from the repository root is credited to every application whose surfaces it drives |
| An API client | Other systems | **Contract** against a running service — its suite **is** that service's contract tier, sits in `tests/contract/`, and reports under that name |
| A command-line tool | Operators and pipelines | Unit · integration of the invoked command |
| The workspace | — | **Only what no single application can resolve** — a hand-off between two deployables, and nothing else |

**A module ships no shell on either face.** Its services need an application's configuration, resources and entries; its components need an application's providers, session and routing. So a module cannot stand either one up alone, and a suite that appears to is faking the application around it.

**Pick the tier by what would break.** A validation rule breaks in a unit; an authorization gate breaks against the real service; a journey breaks end to end. Writing a unit test for something that only fails when wired is a green that proves nothing.

**Neither substitutes for the other.** A passing unit suite with a broken wiring is a passing build of a broken product. A passing journey with untested rules is a change nobody checked at the level where it is decided.

## Where a gate belongs

Format, lint, and generated-file protection run **pre-commit**. Codegen freshness, structure, and type checking run pre-commit where fast and otherwise on the **pull request**. The unit, component and integration suites of the nodes a change touches run **before the push**, read from a run of exactly the tree at the pushed commit, and the check at the push runs nothing and stays offline. The tiers that need a running stack run in the **pull request into `develop`**, in the job that stands the local stack. Journeys run there against the local stack until a rung is hosted, and on that rung after its deploy once it is, and release gates run **inside the release**, before anything is versioned.

Two rules: a gate's answer is **made once and read wherever it is asked**, and a pre-commit gate **never reaches the network or a resource** — a commit must work offline.

**Credentials for a journey come from the environment** — never hardcoded, never defaulted. A suite missing one fails loudly rather than signing in as the wrong actor.

## Static gates are not tests

Codegen freshness, structural conformance, type checking, lint — these prove the code is **well-formed**, not that it **works**. They are cheap and they run first, but passing all of them says nothing about behavior. For anything user-visible, the running system is the exit criterion.

Equally: **never infer one gate from another.** A passing build says nothing about structural conformance; a passing lint says nothing about tests.

## Reading a result honestly

- **Report the count, not the color.** A suite that silently stopped collecting tests is green. The number is what tells you it ran.
- **Never report a gate or a check you did not run.** An assumed pass is worse than an unknown, because it stops anyone looking.
- **A flake is a finding until proven environmental.** Confirm from evidence — the observed failure mode, not the inconvenience of the timing. A consistent failure is a regression no matter how much it looks like the last flake.
- **Say what you did not cover.** The gap a reader does not know about is the one that ships.
- **Read the gate's own exit AND its finding count.** Zero findings with a non-zero status means the gate refused to run, not that the code is clean. A gate wrapped in a shell block or piped into another command reports the *wrapper's* status, so a runner can announce success over a failure. When the two numbers disagree, the answer is **unrun**.
- **A cached result is a claim about inputs, not a run.** A build system replays a cached task's output verbatim — same ticks, same counts — and a cached build reports success having rewritten nothing. To prove a change you just made, verify the **artifact**: the timestamp moved, the hash changed, the marker is present, and what is served matches what was built. Capture that state *before* rebuilding, or a silent no-op is invisible.
- **A cache fails in the other direction too.** A build cache keyed by file name outlives a rename. The next build then fails resolving something no source declares any more. Read that red as a **stale build, not a defect**. Then clear the cache in the change that renamed, moved or deleted what it compiled.
- **A tier nothing invokes proves nothing.** Check the command you ran actually covers the tier you mean — a `test` target may drive one runner while another tier sits behind a script no gate calls. A tier declared, written and never executed is the most expensive absence, because every row resting on it reads as covered.

## Harness, fixture, helper — three things, kept apart

- **Harness** — what stands the system under test up and tears it down: a test application, substitutable providers, a principal, resource lifecycle. It holds no scenario data and **never asserts**. A stack's support family ships it; no module assembles its own boot.
- **Fixture** — the data one test creates before it asserts, scoped to that test. Not the baseline a migrated system starts with, which is shared and owned by migrations.
- **Helper** — assertion-free convenience. The moment it starts or holds something, it is harness and belongs with the setup.

A **double** stands in for a collaborator and belongs to the unit tier only; a **test provider** satisfies the real capability interface and behaves — the two are not interchangeable.

**Behaviour does not cross a harness's process boundary.** A component tier's harness may drive the browser from another process. What it marshals across is data. A function handed over as an input answers nothing on the far side. A component declared inside the case may not be mountable at all. So you define that behaviour in the build the browser runs. It covers a render prop, a child that is a function, or a callback whose answer the component reads. The case imports that module and drives it through serializable inputs alone. **Most components need none of this**, and the case keeps its own mount by default.

## Managing the case set

- **A case belongs to the node whose claim it proves and travels with it** — deleting a capability deletes its cases in the same change.
- **Cases land with the claim, not after it.** A surface merged with its cases deferred has no status anyone can read.
- **Suites group by consumer**: by actor where people consume the node (one auth setup, one fixture set per actor), by capability where a system does.
- **Placement is derived, never chosen** — kind fixes the tier, the tier fixes the folder, and suites mirror the source seats they prove.
- **A skipped case is a 🚧 on the row it proves**, never a silence behind a green summary.

## Where tests live

**In their own tree, never beside the code they test.** Co-located tests ship with the implementation or need an exclusion rule that then has to be maintained forever.

## Which case carries an id

**The tier decides which cases bind an id** (`RULE.DEVEX.FUNCTION.064` · MUST · skill:spn-apps/implement). The id opens the case's title and the sentence follows it — `IAM.LOGIN.01 a person signs in with a password` — because a person reading a failed run in cloud needs both what broke and what it means.

| Tier | Which cases carry an id | What a case with no id names instead |
| --- | --- | --- |
| contract · component · journey | every case | nothing: each of these tiers proves what a consumer or a person meets, so a case with no id is a finding |
| integration | every case proving a guarantee only the real resource can hold, which in practice is every real case | a fixture or a helper's own check names what it checks |
| unit | a case proving a row whose `Tier` is `UNIT` | a case over a private rule names the rule, because nothing outside the node can see it |

**A row's `Tier` equals the tier of the case that proves it.** A run writes only the rows that declare the tier it ran. So a row declaring one tier, whose only case runs at another, is written by neither run and never reads as proven. Where the two differ, read the case and correct the side that is wrong: change the row when the case proves it at the tier that owns the claim, and move the case when it sits in the wrong tier.

**Where the id sits is the runner's to say**, and each runner has one place for it:

| Runner | Where the id sits | Example |
| --- | --- | --- |
| Jest, Vitest, Playwright | the case title, or the `describe` title around it; a journey adds its phase tag to the same title | `IAM.LOGIN.01 a person signs in with a password` |
| bash `*.sh`, in an estate package | the case line `helpers/case.sh` prints, `ok <TIER> <ID> <title>` | `ok CONTRACT PLT.DOMAIN.01 one local apex has one owner, and none is a cloud apex` |
| node `*.test.mjs`, in an estate package | the test's name, opening with its tier and its id | `UNIT BLU.ROUTE.01 a tenant host is served from the environment its route names` |
| `tofu test` `*.tftest.hcl` | the `run` block's name, with an underscore for each dot of the id | `MOD_SEAT_01_the_module_seat_plans_for_its_world` |

**A case the tier binds that carries no id is a finding**, because it proves a row nobody can find.

## Data and isolation

- **A test that depends on state another test left is not a test.** Seed what you need, or derive it.
- **The sample data is one source in two layers.** A small fixed **base layer** serves the tests, and every row in it exists to make a named case fail once. Named **scenario layers** serve the demo, and no test reads them; the Surface site reads both, so the site, the tests and the demo use one dataset (`RULE.SUPPORT.APPS.356` · MUST · skill:spn-devex/build). A test reads the dataset only through the seam, never by importing a record file, and treats its `referenceDate` as now, so relative dates are the same on every run. Never add a minimum row count, filler rows, a test that reads demo rows, or records that change between runs; the dataset's `gen` reports a state with no record, a dangling reference, a record nothing reads and a scenario layer with no named story, and never gates (`RULE.SUPPORT.APPS.357` · GUIDE). `refs/support/data/datasets.md` (spn-apps) holds the whole coverage list.
- **A shared local stack is shared.** A destructive reset wipes data belonging to work that is not yours; it runs on an explicit instruction and against a named target.
- **Seed and template changes only land on a clean re-migrate.** A warm database keeps the old row, so a seed edit tested against a warm stack proves nothing about a fresh one.
- **Run journey tests on a quiesced system.** Building, provisioning, or resetting concurrently produces timeouts that read as failures and are not.
- **A case that destroys a session runs where nothing else depends on that session.** Revoking a sign-in, logging out, revoking a device or changing a credential destroys the session other cases are working in, and worker isolation cannot help because the damage is server-side. Classify by what a case flips — nothing, its own throwaway data, a shared session, or global state — and let that decide both where it runs and when.

## The selective loop: run the cases of what you touched

**While work is under way, the agent runs the files of what it touched, and no whole tier** (`RULE.DEVEX.WORKSPACE.712` · MUST · skill:spn-devex/execute). A whole tier answers a question about every row a node holds, and a change to one module asks about a few of them. With a verdict for each file, the files the change did not reach are not run again, so the question the loop asks is which files lack a verdict. The loop holds for the unit, component, contract and integration tiers, in every kind. Journeys are not part of it, because they need a quiesced running stack.

**A run chooses its nodes from what changed** (`RULE.SUPPORT.APPS.371` · MUST · skill:spn-devex/execute). While a workstream builds and the developer reviews, the iteration run is `spnutils apps test <tier> <run> --affected [--base <ref>]`: the changed nodes and every node that depends on one, with the skipped ones named in the run file. **The full runs wait for the developer's last review** (`RULE.DEVEX.WORKSPACE.777` · MUST · check:test-run): the go's final phase runs every node the workstream changed and its dependents once, at every tier it owes, reusing each matching green verdict, and a change after it takes the next full run (`RULE.DEVEX.WORKSPACE.778` · MUST · check:split-plan).

**The plugin runs the loop on every write.** After the agent writes a source file, the post-write hook runs `spnutils repo prove --suite <that file's tests>` in the background and says the outcome in one line, on the next write. A file with no tests is skipped without a word, and the hook never blocks a write. The verdict a green file leaves is the same verdict the push gate and the release read, so a file proven here is not run again there.

**An order's gate is `spnutils apps lint` on each node it touched, and it runs no test tier** (rule RULE.DEVEX.WORKSPACE.207 · MUST · check:doc-check). Documents come first, and then source. Then the agent type-checks each node it touched and stops. It runs no spec, no whole tier, no browser walk and no probe, because a tier run between passes repeats minutes of work for each defect it shows; every tier runs once, in the repository's full run, and a new case is shown red as the workstream chapter's Red-first tests section says. The PROVE step keeps its place as the final re-check (the `PROOF` row in an old-shape arc).

**Five things an order never does, and every brief says so** (rule RULE.DEVEX.WORKSPACE.515 · MUST · skill:spn-devex/execute). An agent never rewrites a file with `sed -i`; it changes a file with the edit tool. It never runs `git stash`, because a stash takes the shared checkout's work from whoever is writing in it, and only the coordinator names one (`RULE.DEVEX.WORKSPACE.481` · MUST · skill:spn-devex/ideate). It never commits: the coordinator commits by explicit path, so one agent's commit never carries another agent's file. It never formats a generated file, since a generated file is changed only by running the command that writes it. It starts a demo app only from the main checkout, through `spnutils apps dev` (`RULE.SUPPORT.APPS.264` · MUST · skill:spn-apps/run), never from a worktree.

**Count what you touched in behaviour rows, never in folders.** The capability page that claims the changed code names the rows it realizes, and each row names its cases through the id in their titles.

| What changed | What it touched |
| --- | --- |
| the source of a module | the rows its capability page claims, and the cases that carry their ids |
| a contract state | those rows, and the cases of every caller of the state |
| a generated client | the cases of every node that calls through the client |

**Select by the command's own narrowing, and by the plan's list of files only where the command cannot.** `spnutils repo prove` names the packages the change reaches, reads each package's owed tiers from the kind table, runs only the test files whose key has no verdict, and reuses the rest. Four flags narrow it, each picking whole files, so a file that passed counts later:

| Flag | Picks |
| --- | --- |
| `--tier` | the files of one tier |
| `--node` | the files of one package |
| `--id <behaviour>` | the files whose cases carry that behaviour |
| `--suite` | the files of one named suite |

```bash
spnutils repo prove --plan                         # what would run, be reused or not be affected; runs nothing
spnutils repo prove --node <package> --tier <tier> # the files of one package and tier that lack a verdict
spnutils repo prove -t "<case name>"               # cases only: proves no file and writes no verdict
```

A case filter (`-t`) runs only those cases, so it proves no file, and the report says *cases only*. Where a selection needs the runner's own words, they follow `--` and reach the runner unchanged:

```bash
spnutils apps test <tier> <run> <package> -- <the runner's own selection>
spnutils infra test <run> <package>          # an estate package is selected whole
```

A path given to the runner is allowed here, because the node's own configuration has already decided which cases the node owns. The selection only picks, among those, the ones this change touched.

**Use two run names for a step.**

| Run name | Used for | Why |
| --- | --- | --- |
| one working name, reused | every selective run made while coding | a reused name replaces its own file, so the 20 files a tier keeps are not spent on small runs |
| one fresh name, used once | one run over every case the step touched, once they pass | this is the run the rows are stamped from; a row whose status it moved takes an `Updated at` naming it |

**Stamp from the freshly named run, and never with `--reach repository`.** The stamp writes the rows that run names whose status changed, and leaves every other row as it is: a row the run only confirms keeps its `Updated at` (`RULE.DEVEX.WORKSPACE.306` · MUST · skill:spn-devex/execute). `--reach repository` says the run was the whole of its tiers, and it sets every row the run did not name back to `PLANNED`. So a `SUCCESS` row says that its own case passed when that case last ran, and `Updated at` says when it reached that status.

**State acceptance as named behaviour ids, read as `SUCCESS` from the run file** (rule RULE.DEVEX.WORKSPACE.368 · MUST · skill:spn-devex/execute). The order names the ids its change must prove. The ids are read as `SUCCESS` from the repository's full run, and the order's own proof on the way is the type-check its pass names. It is never an exit code: the runner exits clean when a selection matches no case, so a mistyped selection passes. It is never a count of a whole tier, which only a whole run can meet. **Report an id the full run does not name as *nothing proves this*.**

## When a whole tier runs

**A whole tier is a state, and no run is made to reach it** (`RULE.DEVEX.WORKSPACE.245` · MUST · skill:spn-devex/execute). A tier is whole when every file it owes has a verdict for its exact key. The command runs the files that lack one and reuses the others, so a whole tier costs what changed. The state is asked for at a push, at a pull request, at the final re-check of a change, at the dry run and at the release, and each asks the same question of the same store. **A tier cannot be made whole by narrowing:** a run narrowed by id, by files or by case names proves only the files it ran, and it never counts as proof of a tier or of a release.

**The five cases that used to force a whole run are the key's work.** A changed test configuration, a global setup or a runner file, a renamed, moved or deleted file, a new version of a dependency and a changed export of a package other nodes import each change the key of every file they reach, so those files lose their verdict and run, and no list of cases has to name them. Two cases remain outside any key: a cold run, and the developer's word.

- **What already passed on the same code is not run again** (`RULE.DEVEX.WORKSPACE.761` · MUST · skill:spn-devex/execute). Between steps only the touched spec file and a type check run, no test runs during a desk review until it stops, and a failure that also fails on the baseline is recorded and not fixed.
- **`TOOLCHAIN` and `APP_UTILITY` also owe the package tier** (`RULE.SUPPORT.APPS.287` · MUST · skill:spn-apps/implement): it scaffolds a node the way a consumer does, builds it against the packed packages, and loads each package's entry point.
- **A failure that points outside the touched area is your judgement.** Say what you saw, and say that the choice to widen the run was yours.
- **A flake stays a finding until it is proven environmental.** A wider run is never the way to set one aside.
- **For a partner, a whole tier means a whole tier of their own nodes.** A failure that points into a published package is a report to the platform, and not a wider run. A version move of the platform or of the toolchain changes every key and so reruns the files of every node, under one run name.

**The PROVE step is the one place inside a piece of work where the whole tiers are asked for** (`RULE.DEVEX.WORKSPACE.714` · MUST · skill:spn-devex/execute; the `PROOF` row in an old-shape arc). It asks, on clean trees, that every tier of each node the change touched is whole, so it runs only the files the commits left without a verdict, and it lands on the full run of the go's final phase. The browser walks and the look are asked for there too, once, and the look of a batch is shown to the developer as soon as the batch lands. An order runs none of the whole tiers.

**Before a push, each node the commits touch must have a verdict for every offline file it owes, at the tree being pushed.** The offline tiers are unit, component and integration without its live cases, and for an infra node its offline contract tier too. A source change touches every owed tier of its node, a case file touches its own tier, and a document touches none. A check refuses an agent's push when an owed file has no verdict for its key at `HEAD` (`RULE.DEVEX.WORKSPACE.281` · MUST · check:push-tiers): it asks `spnutils repo prove --plan` against the base, and the push passes only when the plan has nothing to run. On a refusal it names the packages and tiers whose files would run, and the command to prove them, `spnutils repo prove --base <base>`. A repository whose world has no `repo prove` yet, an estate node among them, keeps the older check, a whole, green run stamped on the tree at `HEAD`, and the refusal says so. The commit itself runs no test check of the agent's.

**The dry run is the release's question asked before the release** (`RULE.SUPPORT.APPS.222` · MUST · skill:spn-apps/implement). It asks, for every package and tier the release ships or reaches, whether every owed file has a verdict for its exact key, runs those that have none, and lists every failure at once. It starts the service a contract tier calls, so a client's contract tier is run and never named as not run. A tier the machine cannot stand up is reported as *skipped (why)*, and the release go waits on it. Ask for the release go after the dry run is whole.

**A release is proven when every owed file of every owed tier has a verdict for the exact key it ships** (`RULE.SUPPORT.APPS.228` · MUST · skill:spn-apps/implement). A verdict is a past green run on that key, and the push check, the dry run and the release each read the same store before they run a file, so one change pays for one real run of each file. The key is computed from the checkout every time, and it holds what the file loaded, the dependencies it reaches, the versions of the toolchain and the runner, the env it reads and, for a tier that stands on a stack, the stack's identity. A commit is not a key, because merging `develop` into `main` makes a new commit over the same files. Only a green run on a clean tree writes a verdict a release may count, and a verdict has no expiry: its key is what bounds it. `--run-gates` runs every tier anyway. The tag of a release names the evidence behind each tier.

The one exception is the release that adds a kind: the installed tool does not know the new kind, and a release keeps only the packages whose kind the running tool knows. That release is made once with the tool built from its source, says so in its release record, and is followed by a patch with the same code, made by the tool it installed (Support 25.0.0, which added `CONTRACT`, was made this way).

### The one command, the three places and whose verdict counts

**Prove with `spnutils repo prove`, and read what it says.** It is the one proving command of every world: it conducts what exists, `apps test`, `infra test`, the plugin suites and the book's checks, and it keeps no result of its own (`RULE.DEVEX.UTILS.542` · MUST · skill:spn-devex/test). Its prints say, for each package and tier, one of four things: **ran**, **reused (unchanged inputs)**, **not affected**, or **skipped (why)**, and a skipped tier is never a pass.

| Command | Does |
| --- | --- |
| `spnutils repo prove [--base] [--tier] [--node] [--id] [--suite] [-t]` | proves a change, narrowed by whole files |
| `spnutils repo prove --plan` | prints what would run and what would be reused, and runs nothing |
| `spnutils repo prove --report` | also keeps the run's two files on this machine, the last 50, to read as files; they never reach a bucket |
| `spnutils repo prove --cold` | runs every owed file, reuses nothing, and compares each outcome with the verdict held for the same key; a different outcome is a **key fault**, that file always runs and releases stop until the key holds the missing input |
| `spnutils repo prove show <commit>` | prints what is proven at that commit, by whom, and any open key fault |
| `spnutils repo prove push` | pushes your own team-notes ref, and no other; pushing notes is your act |
| `spnutils repo prove seed --from <run>` | seeds verdicts from a clean run already made, for a file whose key is unchanged since that run's commit |

**Verdicts live in three places, behind one interface.** The machine's cache is written and read by that machine. The team's notes are git notes, one ref for each developer (`refs/notes/spn-proof/<login>`), written signed on push and read on pull. The cloud's store 🔮 is the organization's private bucket, written by the cloud runner only. A reader recomputes the key from its own checkout and reuses a verdict only on an exact key, a valid signature and a signer the repository's `allowed-signers` file lists (`RULE.SUPPORT.APPS.337` · MUST · skill:spn-apps/implement).

**Whose verdict counts depends on who signed it and what is being decided** (`RULE.SUPPORT.APPS.338` · MUST · skill:spn-apps/implement). A release never counts a teammate's.

| Signed by | Push gate | Promotion | Release |
| --- | --- | --- | --- |
| The cloud runner | counts | counts | counts |
| Your own machine | counts | no | counts, for your own release |
| A teammate's machine | counts | no | no |
| A deployed environment (dev, qa, uat) | only the runner's | only the runner's | only the runner's |

**A verdict and a run report are two things.** A verdict says one test file passed or failed at one key, and it decides reuse, the gates and the stamps. A run report is the whole run as data, and it only records (`RULE.SUPPORT.APPS.334` · MUST · skill:spn-apps/implement). Where a page says what a test proved, it says verdict, or ran and reused.

## After a run: stamp the rows

**Every run is named, and `spnutils` runs a tier and writes that run's file, never a row** (`RULE.DEVEX.UTILS.071` · MUST · check:behaviour-proof). Give a name to every test command: `spnutils apps test <tier> <run> <package>`, `spnutils infra test <run> [package]`. While you code, that is the working name of the selective loop, and the fresh name for the run you stamp from. A full pass gives every tier of the pass one name, such as `full-1001`. The run writes `tests/.output/<tier>/runs/<run>.json`, and a journey phase writes `<run>.<phase>.json`, so one run name never overwrites itself across phases. A reused name replaces that one file and no other, and each tier keeps its 20 newest. What the run means for the documents is yours, through this plugin's scripts:

```bash
spn-devex behaviours stamp check <run> .        # what it would change
spn-devex behaviours stamp write <run> .        # Status and Updated at, from that run
spn-devex behaviours coverage show . --json     # the Progress report's measurement
```

The writer reads only the run you name, `<run>.json` and every `<run>.<phase>.json` in every node, and refuses a stamp that names none, listing the newest runs it found. It writes a row only where its status changed, and `Updated at` as `<time> · <run>`, so a row names the run that moved it. It stamps a row only from a result at the row's own `Tier`, never writes over `MANUAL`, and leaves a row the run did not mention alone unless `--reach repository` says the run is the whole of its tiers. It reads a register by its headings, so an eight-, nine- or ten-cell row is stamped alike. A repository's one root journey run is read wherever it wrote its file, so the rows of every web application it drove are stamped from it (`RULE.SUPPORT.APPS.135` · MUST · skill:spn-apps/implement). The run's name in `Updated at` is a label: it tells a reader which run last moved the row's status, and when. A run file is temporary output, so nothing requires it to be kept and you may delete it at any time. Nothing checks a row against its run file after the stamp. The coverage measurement and the reports read the stamped rows only, and open no run file. A stack's plugin adds what knows the stack — where a case lives, for the join.

## Code coverage is reported, never enforced

**Code coverage is measured and reported, never enforced** (`RULE.SUPPORT.APPS.133` · MUST · skill:spn-apps/implement). The rows answer *what was claimed and proven*; coverage answers a different question, *how much of the code does any suite run at all?* A run that collects it prints its summary — lines, statements, functions and branches — and the test tool writes `coverage-summary.json` beside its report.

- **No configuration carries a threshold, and nothing fails a run on a percentage.** A percentage used as a gate gets met the cheapest way: by editing the number down, or by writing cases that run code without checking what it does.
- **An exclude carries its reason beside it.** Code no automatic test can reach, such as a proof-of-person challenge or a vendor round trip, is excluded by name with a comment on the same entry saying why. A reader can then tell code that cannot be tested from code nobody tested.
- **A journey configuration collects no coverage.** It drives a browser against a running stack, and a code-coverage number there measures nothing a person reads.

## Lenses

Wear `refs/devex/agent/lenses/qa.md` while writing tests. Convene no panel over a build's close; the hooks and the test gates refuse a ✅ status with no test behind it while you write, and `qa` is convened only at a judgment gate: the design gate, a change to the published surface, or a release.

## Finish

Report per tier: what ran, the count, and what failed with its actual output. Then state the honest coverage — which behaviors are now proven, which are asserted but unproven, and what tier would settle the difference.

**A full-repository run fixes what keeps a row unproved before the report is written.** A run over the whole repository is not only a report. Each of these keeps a row unproved, and each one is the run's own work:

- a row whose tier is not the tier of the case that proves it;
- a runner that ran and wrote no run file, so its cases prove nothing;
- a case its tier binds that carries no id;
- a red case.

Fix each one, run that tier again, and then write the report. Anything the run cannot fix is named in the report with the reason.

## The rules this step holds

<!-- Generated by the plugins build from `spn-devex/src/refs/rules.json`. Change the book, never these lines. -->

- **Behaviors are written as tables of `«Persona» can «behavior»` rows, each with an id, and every `✅` row cites at least one test** (`RULE.DEVEX.FUNCTION.008` · MUST · skill:spn-devex/test)
- **One proving command runs against a repository at a time, and the packages inside it run in parallel within the machine's budget** (`RULE.DEVEX.FUNCTION.082` · MUST · skill:spn-devex/test)
- **A run keeps a verdict for each test file, keyed by the files that file loaded, and runs again only the files whose key has no verdict** (`RULE.DEVEX.FUNCTION.124` · MUST · skill:spn-devex/test)
- **`repo prove` is the one proving command of every world, and it conducts what exists and keeps no result of its own** (`RULE.DEVEX.UTILS.542` · MUST · skill:spn-devex/test)
- **For tests, the contract, the stack's toolchain, spnutils and the plugins each have one job, and none does another's** (`RULE.DEVEX.UTILS.543` · MUST · skill:spn-devex/test)
- **While a re-check or a sweep runs against a served API, nothing that API imports is edited** (`RULE.DEVEX.WORKSPACE.447` · MUST · skill:spn-devex/test)
- **Heavy runs go one at a time on a machine, and side by side only while you have said the machine is free** (`RULE.DEVEX.WORKSPACE.805` · MUST · skill:spn-devex/test)
