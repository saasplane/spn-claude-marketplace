<!-- spn:doc
{
  "id": "spn-devex-capabilities-checks",
  "title": "Scripts in spn-devex",
  "lenses": [
    "SERVER_DEV",
    "ARCHITECT"
  ],
  "status": "DONE",
  "realizes": [
    "checks"
  ],
  "description": "The stack-agnostic checks the dispatcher composes, the tools reached by their own path, and the library both read — including the renderer.",
  "summary": "The stack-agnostic checks the dispatcher composes, the tools reached by their own path, and the library both read — including the renderer, the drawer and the figure checker that produce every page in the workspace.",
  "keywords": [
    "script",
    "check",
    "tool",
    "audit",
    "drift",
    "render"
  ],
  "type": "DOMAIN_CAPABILITY"
}
-->

# Scripts in spn-devex

`For: Backend developer · Architect` · `Status: ✅ DONE` · `Realizes: Scripts`

Everything this plugin can execute sits under `packages/plugin-spn-devex/src/scripts/`. A file under `checks/` is composed by the call moment's dispatcher and returns a verdict. A file under `commands/<group>/` is dispatched by `cli.ts` as `spn-devex <group> [<subject>] <action>`: it is a subject where it exports `actions`, and an action of its group where it exports `run`. A file under `lib/` is what more than one of the others reads. Two habits run through the whole folder. **Each file names, in its header, the chapter it restates**, so the rule has one home. And **each reads the smallest slice its question needs** — the sweep-everything shape once cost three quarters of every millisecond hooks had spent.

## Where

| Part of the construct | Lives in | What it is |
| --- | --- | --- |
| An arc's status word | `src/scripts/checks/arc-status.ts` | states the eight statuses once, which the workstream schema holds every `state.json` to, and refuses a move to `DECIDED` whose quoted words appear in no prompt of this window and in no log line of the workstream |
| What the code says about itself | `src/scripts/checks/comment-check.ts`, reading with `comments.ts` of the support library | refuses a history word, a `//` where JSDoc is owed, a comment repeating its line, a guess |
| The questions a fragment cannot answer | `src/scripts/checks/corpus.ts` | asks the corpus questions nobody would otherwise ask until they typed a command |
| Confirmed execution | `src/scripts/checks/confirmed.ts` | warns on an edit with no recorded go, and never on a read |
| The document bars | `src/scripts/checks/doc-check.ts` | measures prose against what a script can measure |
| The saasplane env | `src/scripts/checks/saasplane-env.ts` | refuses a command that would render the saasplane env |
| The governing mirror | `src/scripts/checks/mirror.ts` | names the capability document an edit belongs to |
| A publish nobody asked for | `src/scripts/checks/publish.ts` | reminds, on a publish of a page, that nothing is published unless the developer asks, and names the full path to hand over instead; never refuses |
| A release nobody agreed to | `src/scripts/checks/release-go.ts` | refuses the bump that cannot be taken back without a recorded go |
| The two workstream gates | `src/scripts/checks/split-plan.ts` | the documents-first warning, the close refusal, and the parser both read |
| A source edit during a test run | `src/scripts/checks/test-run.ts` | refuses a write under `src` or `tests` while a test run for that repository has a start file |
| Leave asked for what a grant allows | `src/scripts/checks/standing-grant.ts` | refuses a reply that ends by asking leave for a merge, a push, a commit, a pull request or a minor release that a grant already allows |
| A page handed over | `src/scripts/checks/page-path.ts` | refuses a page handed over as a bare name, a relative path or a link whose text hides the address |
| A hidden test result | `src/scripts/checks/proof-run.ts` | refuses a test or check command piped into `tail` or `head`, with its errors sent to `/dev/null`, or an nx run replayed from its cache inside a proving row |
| A raw plugin install | `src/scripts/checks/plugin-sync.ts` | refuses `claude plugin install` and `update`, and names `spnutils workspace agent-sync` |
| A workspace command run in the wrong folder | `src/scripts/checks/where-it-runs.ts` | refuses `spnutils workspace init`, `agent-sync` and a plugin install run inside `.spndevex/workstreams`, naming the scratchpad, and `spnutils repo agent-sync` run in a workspace member or a worktree, naming `spnutils workspace agent-sync` |
| The developer's browser profile | `src/scripts/checks/browser-profile.ts` | refuses a Chrome or Playwright launch that names the developer's own profile |
| A page that tells its history | `src/scripts/checks/no-history.ts` | refuses "formerly", "renamed from", "moved from", "replaced by" and "legacy" in the book, a ref, a repository's docs or a workstream page; logs and registers are never read |
| A drawing too tight | `src/scripts/checks/figure-spacing.ts` | measures each drawing a page write carries with the measure `docs figure` uses, and refuses one below the spacing contract |
| A guide's commands | `src/scripts/checks/guide-commands.ts` | refuses an `npx` or `pnpm` command in a guide and names the `spnutils` command |
| The SQL in a preview or a sample | `src/scripts/checks/sql-sample.ts` | reads the SQL a write puts in a workstream's `notes/N*/preview.html` or `samples/` and refuses what breaks the four rules of the SQL grammar, each named in its denial; the rules are the ones in `packages/plugin-support-lib/src/lib/sql-grammar.ts`, which the apps check reads for a module's migrations |
| A set of records on a page | `src/scripts/checks/dataset-cap.ts` | refuses a site page or sample page section that maps a dataset with no cap of 24 rows, filter or pager, and tells a section over three screens to split |
| A hand edit of a dataset record | `src/scripts/checks/record-write.ts` | refuses a Write or Edit of a record's JSON under `data/datasets/**/records/**`, `data/sites/**/records/**` or a bundle's `artifacts/**/records/**`, by two patterns over the path, and names `spnutils data record …` with the dataset and the record type, `append` for a LOG part file |
| A page title | `src/scripts/checks/page-title.ts` | refuses a subsection heading past five words or holding a comma, and names the lead line the sentence moves to |
| The plugin's copy of a template | `src/scripts/checks/restates-first.ts` | refuses a direct write to the plugin's copy of the book's templates, and names the book's template and `spn-devex restates files write` |
| A report nobody asked for | `src/scripts/checks/report-asked.ts` | refuses a report write when no prompt of this window asks for a report |
| A push before its tiers have run | `src/scripts/checks/push-tiers.ts` | refuses a `git push` that carries a change to a node whose touched tiers have no whole, green, stamped run on the tree at `HEAD`; the nodes are those of `origin/<base>..HEAD` |
| A commit on a permanent branch | `src/scripts/checks/permanent-branch.ts` | refuses a `git commit` on `develop`, `qa`, `uat` or `main` |
| A child agent's turns | `src/scripts/events/subagentstop.ts` | logs each turn of a child's own transcript to telemetry when the child stops |
| The workstream's Cycles | `src/scripts/commands/docs/cycles.ts` | `show` prints an approach page's Cycles table read from its arcs, each row with its arc file and its previews, and `write` puts the parts the arcs decide into the page, each arc's row under its address `id="N<nnn>"`, and writes each arc's name file, run as `spn-devex docs cycles show` and `spn-devex docs cycles write` |
| What the agent's machinery cost, and its store | `src/scripts/commands/debug/` (`cost.ts`, `hooks.ts`, `window.ts`, `switch.ts`, `store.ts`), with `lib/cost.ts` and `lib/model-prices.ts`, and the switch's `debug` node of `.spndevex/state.json` written through `packages/plugin-support-lib/src/lib/workspace-state.ts` | tokens, time and money from telemetry alone, the hook checks and events, one window's notes, the switches and the store's containers, run as `spn-devex debug cost show <target>`, `debug hooks show`, `debug window show <session\|this>`, `debug window sweep`, `debug switch show\|on\|off` and `debug store show`; `debug cost show` splits a landing's calls into change, proof, managing, refusals and waiting, and the split is printed at each landing and at the close (RULE.DEVEX.WORKSPACE.477) |
| The handover | `src/scripts/commands/workstream/handover.ts` | `workstream handover <workstream>` reads the rows, the cards, the live orders and the pins, writes the nine-label block into the arc's log and prints it, and the agent adds `continue:` and `do not touch:` (RULE.DEVEX.WORKSPACE.473) |
| The builder's workspace | `src/scripts/lib/builder.ts` | whether this workspace is the builder's, the one `SPN_DEVEX_AGENT_WORKSPACE` names, read by `events/orientation.ts` for the welcome and by the checks that differ for a partner |
| The one entry before a commit or a review | `src/scripts/commands/check.ts` | `spn-devex check [<path>]` works out which of `docs audit check`, `docs coherence check`, `docs topics check`, `docs parity check`, `docs page check`, `plugin paths check`, `restates check` and `workstream state check` the path owes, runs each, and prints one line for each with what it found; `--list` runs nothing (RULE.DEVEX.WORKSPACE.795) |
| The changed files | `src/scripts/commands/check.ts`, `src/scripts/lib/verify.ts`, `src/scripts/lib/changed-files.ts` | `spn-devex check --staged`, `--files [<path>…]` or `--base <ref> [--head <ref>]` reads the change from git, gives each file its kind and one result, and exits 1 where a check refuses and 2 where it checked less than it owes; `--brief` counts the files in order, and `--within <ms>` gives the run a limit, which only the commit hook does. `ONLY_NOTES` in `verify.ts` names the checks that note for now |
| The refusals of a write, at a commit | `src/scripts/lib/write-checks.ts` | the write checks that judge a file by its text, each asked of the added lines or of the whole text on both sides; its header says which are left at the write, and why |
| The checkers of the other plugins | `src/scripts/lib/neighbour-checkers.ts` | each installed plugin that ships `checker` is asked about each file, where the repository turns the plugin on; this plugin names none of them |
| The verify step at a commit | `src/scripts/checks/commit-verify.ts` | runs `spn-devex check` on the files a `git commit` carries, in a process of its own, with one deadline for all the commits of a command; a refusal refuses the commit, and a step that did not run, or files the command changes itself, are said |
| The workstream as data | `src/scripts/commands/workstream/`, with `lib/local-builds.ts` for the builds a close refuses on and sweeps | `status` · `state` · `rows` · `row` · `arc` · `report` · `fact` · `sheet` · `decision` · `progress` · `open` · `close` · `go` · `layout` · `value`, the only writers of what a script owns in a workstream, run as `spn-devex workstream <subject> <action>`. `layout` writes a workstream's sections whole from bootstrap's layout data (`refs/devex/workspace/foundation-layout.json`) into `layout.json` beside the workstream's record, and prints the command that adds each page, records each answer once as a cited decision, reopens the citing sections when an answer changes, and is the go's refusal while a section is Pending or cites a newer decision (MKT.SCRIPTS.622 – MKT.SCRIPTS.626). `value set` writes a workstream's `value.json` (its stream, products, bets and one line of why), `arc edit --stream` retags one arc, and `workstream-state` and the close gate read both (RULE.DEVEX.WORKSPACE.623, RULE.DEVEX.WORKSPACE.624) |
| The state library and its schema | `src/scripts/lib/workstream.ts`, `src/scripts/lib/workstream-schema.ts`, `src/scripts/lib/front-matter.ts` | where each file a script owns sits, how it is read and written, the stamp of an arc's rows, the `progress` and `open` blocks, the schema every write runs first, and an order's or a report's front matter |
| One owner per file | `src/scripts/checks/workstream-owner.ts` | refuses a direct write to a file a command owns, an edit inside a generated block, a hand edit of an arc's stamp (`sheet.json` is the `workstream sheet` commands' and the opening write of `arc edit`), a write that would make a sixth entry in an arc's notes folder, and anything but an arc's folder directly under `notes/` or `arcs/` |
| A card is its record | `src/scripts/checks/questions.ts` | refuses a card typed by hand, and finds an open record with no card and a card that differs from its record; a card's `shownIn` is read for an open card only |
| Whether a workstream is whole | `src/scripts/checks/workstream-state.ts` | `workstream state check` as a function: the data, one preview per arc, the six entries of each arc's notes folder, the arc folders under `notes/` and `arcs/`, each arc's goal, short subject and name file, each arc's `sheet.json` against its schema, each arc's Cycles row under its id and its stamp, the cards and the files of every step, run by the command and by the Stop hook |
| A release's migrations | `src/scripts/commands/plugin/migration.ts`, `src/scripts/lib/migration.ts`, `src/scripts/lib/migrations/` | each migration the plugin ships (007 takes a planning row that landed ahead of a decided arc's build out of its steps and writes one line on the log; 008 folds `.debug/switches.json` into the `debug` node of `.spndevex/state.json` once spnutils has made the file, and refuses and stays pending before it) and the workspace's ledger of the ones applied, run as `spn-devex plugin migration show · check · write`; the session-start hook tells the agent what is pending, and the Stop hook holds a turn while one still finds old shapes |
| The corpus commands | `src/scripts/commands/docs/` | `audit` · `face` · `page` · `status` · `topics` · `parity` · `figure`, one file per subject, run as `spn-devex docs <subject> <action>` |
| 🔮 planned: the rendered-unit block | `src/scripts/commands/docs/` (file proposed) | `docs page write` draws a fence tagged `unit` by sending its tree to `spnutils apps surface render` and framing the page it prints, light and dark side by side; a tree the render refuses, or one with a finding, stops the write (`RULE.DEVEX.WORKSPACE.538`) |
| The corpus against itself | `src/scripts/commands/docs/coherence.ts` | the questions answered only across documents, run as `spn-devex docs coherence check` |
| The book's proof | `src/scripts/commands/docs/book.ts` | every chapter of the book through the book check, run as `spn-devex docs book check`; with `--run`, a clean read is recorded as a named run in the book, which the book's proof row lands on, and a read with a fault records none; the same read resolves every relative Markdown link of a chapter to a file and its heading (`src/scripts/checks/book-links.ts`), and a link that points at nothing is a fault with its line |
| The book comparison | `src/scripts/commands/restates/check.ts` | each restatement re-hashed against the chapter it names, run as `spn-devex restates check` |
| The partner proof | `src/scripts/commands/plugin/partner.ts` | every script run against a plugins-only repository, run as `spn-devex plugin partner check` |
| The prose triage | `src/scripts/commands/docs/prose.ts` | the paragraphs worth a rewrite, found by pattern, run as `spn-devex docs prose list` |
| The book's templates | `src/scripts/commands/restates/files.ts` | copies the shapes every repository writes to, so a partner has them, and copies the specs of the surface's app patterns and site patterns into the apps plugin, so its skills start a screen or a section from the file the book holds (a set that sits inside the docs tree declares a block, and the book's index of it opens with that `spn:doc` block); both run as `spn-devex restates files write <book>` |
| A page as values | `src/scripts/commands/browser/probe.ts` | a page read headless, never in the developer's profile and never as a picture: the computed properties of each match, its box, the attributes of each ancestor, the stylesheet and selector of each rule that sets a property (in the cascade's order, the winning rule first: importance, then layer, then specificity, then the later rule; a nested rule matched with its parent's selector; a value written through a shorthand found through it and named), and the accessibility tree, as JSON, run as `spn-devex browser probe <url> --select <css>`; an order proves a page with it (RULE.DEVEX.WORKSPACE.277) |
| A figure as a browser draws it | `src/scripts/commands/docs/figure.ts` | the second reading of a drawing, beside the geometric one, run as `spn-devex docs figure render` |
| The row writer | `src/scripts/commands/behaviours/stamp.ts` | the one writer of `Status` and `Updated at`, in every repository, from the one run it is told to read, run as `spn-devex behaviours stamp write <run> <path>` |
| The proof check | `src/scripts/checks/behaviour-proof.ts` | every `SUCCESS` row against the run its `Updated at` cites, also reachable as `spn-devex behaviours check` |
| The tests measurement | `src/scripts/commands/behaviours/coverage.ts` | every row as the stamp wrote it, the runs each tier's rows cite, and the rows grouped by domain, printed or handed over as `--json`, run as `spn-devex behaviours coverage show`; it opens no run file; a `MANUAL` row counts in none of the numbers and is listed as `manual` instead; a case that names an unknown id, or sits at another level than its row, is listed as a finding |
| The coverage measurement | `src/scripts/commands/coverage/measure.ts` | how much of a repository is written, built and proved, and the gaps between them, per package, per app, per domain and for the repository, printed or handed over as `--json`, run as `spn-devex coverage measure`; a `MANUAL` row counts in none of the numbers and is listed as `manual` at each level |
| The report refresh | `src/scripts/commands/report/refresh.ts` | measures the repositories of the workspace's products and appends one run line per family to the workspace's data, run as `spn-devex report refresh write [--repo <repo>]` from the workspace |
| What is built | `src/scripts/commands/coverage/_join.ts` | the seat table, the Where section, each chapter joined to its construct, and the domain a behaviour belongs to — the one join both measurements read Built from |
| The id check | `src/scripts/commands/behaviours/ids.ts` | every contract, component and journey case in a repository, read from the test source, and the ones with no behaviour id in their title or an enclosing `describe`, or in the literal table a data-built title reads (its own file or one it imports); strict, so it exits 1 while any case has none |
| What a register and a run are | `packages/plugin-support-lib/src/lib/register.ts`, `packages/plugin-support-lib/src/lib/runs.ts` | the headings a register carries, each column found by its heading, a behaviour id with a first part of two to seven letters, and the files of one named run, `tests/.output/<tier>/runs/<run>.json` and every `<run>.<phase>.json`, read one way — shared with `spn-apps`, so it lives in the plain support folder rather than one plugin |
| The tiers each kind owes | `packages/plugin-support-lib/src/lib/kinds.ts` | the book's table of kind and owed tier, restated because a plugin imports nothing |
| How a command reads its words | `packages/plugin-support-lib/src/lib/command.ts` | what a command file exports, the reading of paths and options, the repository and the docs tree of a path, the scope of a run that names no path, the usage text, and the one place a run is recorded in telemetry — shared with `spn-apps`, so it lives in the plain support folder |
| The library both callers read | `src/scripts/lib/` | `render.ts` produces a page · `draw.ts` draws a figure · `flow.ts` reads a flow file against its skeletons · `figures.ts` checks one · `restates.ts` parses a stamp |
| The versions of the page styles | `src/scripts/commands/docs/sds.ts` | cuts a version, names the pages a move would change, moves pages to a version, and writes a page's bundled copy, run as `spn-devex docs styles cut`, `check`, `repoint` and `bundle` |
| The index of artifacts | `src/scripts/commands/docs/index.ts` | writes a repository's pocket index pages (`public/index.html`, `private/index.html`) from the pages on disk, run as `spn-devex docs index write <repository>` |
| A guide's page | `src/scripts/commands/docs/guide.ts` | writes a guide's page from its markdown, run as `spn-devex docs guide write <guide.md>` |
| What a page links | `packages/plugin-support-lib/src/lib/page-styles.ts` | the address of the shared files, whether a page links them and in which version, and the versions that were cut |
| The shared page styles | `src/styles/`, `scripts/build-styles.mjs`, `public/assets/docs/` | the source of the one stylesheet and the two scripts every page loads, the command that builds the stylesheet, and one folder for each version that was cut |

## Follows the pattern

- The four folders, the fast path, the grade, and the line between refusing and reporting — [Scripts](../../../02-constructs/01-devex/05-scripts.md)
- The verdict, the composition, the always-zero exit — [Hooks in spn-devex](02-hooks.md)
- The citation a header carries — [Refs](../../../02-constructs/01-devex/06-refs.md)
- What a page is made of — the foundation's `04-docs/05-pages.md`
- The one-entry, `<group> [<subject>] <action>` shape `commands/` dispatches by — the foundation's `04-plugins/02-shape.md`

## Special handling

### One command entry

One entry, `<group> [<subject>] <action>`, dispatches every command.

**Why** — *a command that writes unless an option is given is one missing option away from a wrong write*. `docs face` wrote a whole tree where `--check` was left out. A partner also has no way to list what exists short of reading the folder. The foundation's `04-plugins/02-shape.md` states the answer: one entry, one grammar, the action as a required word, and `help --json` listing every action as data.

**What** — every command is typed `spn-devex <group> [<subject>] <action> [<path>…] [options]`. A group is a folder under `commands/`. A file in it is a subject where it exports `actions`, and then the third word typed is its action. A file that exports `run` is an action of its group, with no subject, and a file directly under `commands/` is a one-word command (`spn-devex check [<path>]`, which runs every check the path owes and prints one list). An action may be two words, named with the space (`row state set`), so the grammar reads at most four words after the plugin's name; a name ends in an action, `drop --words` is the one removing verb, and `--help` at any level (the plugin, a group, a subject, an action) prints what that level holds (RULE.DEVEX.WORKSPACE.790). Where a subject is typed with no action, or with a word it does not name, the entry exits 2. It prints each usage line of the subject and says the subject needs an action. An option that spells an action, such as `--check`, is named as that action. So a form with no action never runs, and none is kept as an alias. `check` reads and reports, and it writes nothing. `write` changes the files its path names, and it refuses where no path is given. With no path, a `check` or a `show` takes the repository the caller is in, and it refuses where the caller is in none. A filter is an option named for what it selects: `--variant`, `--block` or `--finding`. A value outside the filter's set is refused, and the refusal prints the set. `help` prints one line for each action. `help --json` gives each action as `group`, `subject`, `action`, `command` and `describe`, and `subject` is null for a command that has none. `help` is the list of this plugin's groups and of what each holds, so no list is typed here.

**How** — the entry reads only the words before the path. What follows the action goes to the action's `run`, which reads it with the shared file `command.ts`. `readWords` reads the paths and the options. `scopeOf` holds the rule for a run that names no path. `repositoryOf` and `docsTreeOf` say where a path sits, and `under` says whether a file is inside the paths. A command throws a `UsageFault` and never prints a usage line itself. `runCommand` prints the action's usage line and the fault, and the exit code is 2, so every command refuses in the same words. `runCommand` also writes the one telemetry line of a run: `group`, the subject as `subgroup`, `action`, and what followed the action as `args`. So a command file imports nothing from `timing.ts`. What the path means depends on the command's kind. A `file` command acts on the files named. A `tree` command, such as `docs face`, finds the repository and its docs tree from the path, and reads only the generated regions that the path feeds. A `corpus` command, such as `docs audit check`, reads the whole repository and reports only the findings under the path, because a finding that compares pages cannot be seen from one page alone. `spn-devex` and `spn-apps` ship the entry as the same text apart from the plugin's name, and a case fails where the files differ. The entry ends only after its output is written, so `--json` sent through a pipe arrives whole, past 65,536 bytes too. `packages/plugin-spn-devex/src/scripts/cli.ts` and `packages/plugin-support-lib/src/lib/command.ts`, proven in `packages/plugin-spn-devex/tests/unit/scripts/t-cli.mjs` and `packages/plugin-support-lib/tests/unit/lib/t-command.mjs`.

### Check coverage statement

A check says which of its rules it carries.

**Why** — the comments group grades every rule on its page as a finding, and this check carries only the ones a fragment can decide. A reader who has to work out the coverage will assume it is complete, and the finding that is missing is the one they stop looking for.

**What** — the file's own header lists the chapter's whole set and marks each finding `here` or `NOT here` with the reason. The ones that are absent wait on the package's declaration set, which only the symbol index answers, or on judgement the chapter itself grades SOFT.

**How** — the header is read beside the chapter, and the withdrawn finding names what it refused wrongly when it was tried. `packages/plugin-spn-devex/src/scripts/checks/comment-check.ts`.

### Pattern narrowing

A pattern is narrowed against the corpus before it ships.

**Why** — a check that is wrong occasionally is not merely noisy. An agent handed a false refusal does not argue with it; it rewrites the sentence, and the sentence was right.

**What** — every pattern in the comments check was measured against 1,707 files under `src/` in the two TypeScript stacks, and each narrowing is written beside the pattern with the live sentence it protects: *a flag used to decide which branch runs*, *a renamed test changes the answer*, *a CLI that appears to hang*.

**How** — the same sentences are the untouched half of the suite, named with the file they came from, so nobody re-broadens a pattern without meeting them. `packages/plugin-spn-devex/tests/unit/scripts/checks/t-comment-check.mjs`.

### Route refusal

Refusing beats an allowlist of safe reads.

**Why** — *a value in the saasplane env is never printed or logged*. Three surfaces said so and a session broke it anyway, putting five live credentials into a transcript.
**What** — every route that would render the file is refused, rather than the safe ones listed. One pipeline prints key names and the next prints every value, and telling those apart in a shell string is guesswork.
**How** — the whole command is read, so even a heredoc quoting the path is refused, and the message names the door instead: `spnutils workspace env show` prints each key, and `spnutils workspace env set` writes one that is not secret. `packages/plugin-spn-devex/src/scripts/checks/saasplane-env.ts`.

### Corpus check

A fragment cannot see a corpus, so one check reads the tree.

**Why** — *every other check under `checks/` reads the fragment being written*, and a fragment cannot show that a page names a folder deleted last week or that a produced page stopped matching its seat. Until this file existed, the only time anybody asked a corpus question was when a person typed the command.
**What** — it asks a few of those questions at the moment an edit lands, so a corpus reporting itself green is caught by a run rather than by a sweep somebody remembered to do.
**How** — it declares the input it needs as data and stats the binary rather than running it, because a check that spawns the CLI would fail on every machine without one. `packages/plugin-spn-devex/src/scripts/checks/corpus.ts`.

### Repeating warnings

A warning that repeats is a warning nobody reads.

**Why** — *one turn writes many files, often into one folder*. A line printed on every write teaches you to skip it, and the time it mattered goes past unread.
**What** — the confirmed-execution warning speaks once per session, the mirror note once per mirror per session.
**How** — both remember what they said under `.spndevex/.debug/`, where the workspace keeps what its machinery says about itself. `packages/plugin-spn-devex/src/scripts/checks/confirmed.ts` and `packages/plugin-spn-devex/src/scripts/checks/mirror.ts`.

### The mirror check never refuses

**Why** — *the seams a mirror carries are prose*, and whether an edit changed one is a reading rather than a match. A gate there would be guessing.
**What** — it names the document governing the folder you are editing, and nothing else. Where no row governs it, it stays silent: that gap is the audit's, over the whole tree.
**How** — the longest governing folder wins, so a deep edit is never sent to the shallower mirror. `packages/plugin-spn-devex/src/scripts/checks/mirror.ts`.

### Workstream gates

The workstream gates ask for accounting, not completion.

**Why** — *closing a scope with work pending is good housekeeping*. What must not happen is a row nobody decided.
**What** — landed, carried and deferred all pass, and only an undecided row refuses. There is no override: recording the deferral is the way through. The other gate in the same file warns when an approach page is written into a pocket while rows sit unlanded. A tick with no date and no landed word reads as pending, so a cell such as `✅ the arc is written` does not pass as landed. A carry that writes its date before the arrow, as in `↷ carried 2026-10-01 → N006 row 1`, still names its successor.
**How** — the split plan is read from the arcs' own step tables — `Repo` is the scope column and `State` is the state — and an approach page's older `How` tables, carrying a `Scope` column, are read the same way for a workstream argued before that shape. A row is split on each pipe that has no backslash before it, as `doc-check` and `docs cycles` split it, so an escaped pipe stays inside its cell. The report run by hand as `node split-plan.ts [path]` prints each workstream's tally, and the Stop hook reads the same tally for an arc that lands. The dispatcher registers the two gates separately so anybody measuring the cost can tell which one swept the workspace. `packages/plugin-spn-devex/src/scripts/checks/split-plan.ts`.

### Cycles from arcs

Cycles is read from the arcs, and `write` puts it on the page.

**Why** — *a page a person typed drifts from the arcs it is meant to summarise*, and the close gate already reads the arcs for `split-plan.ts` — a second, hand-kept table would state the same fact twice.
**What** — `docs cycles show <workstream>` reads every file under the workstream's `arcs/` folder. For each arc it takes its heading, its status word, the sentence that follows the status (or its `Decides` field where none follows), and the rows of its `## Previews` table. It prints the table an approach page's Cycles subsection carries: one row per arc, `Arc · What it does · Status · Previews`, in the order of the arc numbers. The Arc cell holds the arc's name and a link to its file, `arcs/<file>`. The Previews cell holds one line per preview or sample: a link to the file, its kind, and its state, which is `proposed` or `decided`. An arc whose Previews section reads `None.`, or that has no such section, prints a dash. A Previews row whose File cell holds no link is printed as a `!` line that names the row. `show` writes no file. `docs cycles write <workstream>` reads the arcs the same way, and writes the parts of the page that the arcs decide (the book's RULE.DEVEX.WORKSPACE.204): the header's status, the places of `How` with their `Arcs:` lines, the Cycles table, and the heading of `Open`. Each repository the arcs' rows name has its `h3` in `How`, added before Cycles where `How` has none, and the arcs whose rows reach it on its `Arcs:` facts line; the line under the heading stays the agent's. A page that is already current is not written, so a second `write` leaves the file's bytes and its time as they are. `doc-check` compares the page's table and its header's status with this same reading when the whole page is written.
**How** — each arc's status is read through `arcStatus`, the one owner that works `RUNNING` and `LANDED` out from the steps, and an arc whose status the set does not know is still printed, named by its file, rather than guessed at. An arc number is read as the file name writes it, with one, two or three digits. An arc writes a preview's link from its own folder, `arcs/`, and the command states the same link from the workstream folder, where the page sits. `doc-check` matches each row to its arc by the arc number, so the page may list the arcs in the order they run. It compares the row's name, its file link, its line, its status and its Previews cell with the arc. A page in `open/` or `backlog/` whose table has no Previews column is told to run `spn-devex docs cycles show`; a page in `closed/` keeps the table it closed with, and only its rows and statuses are compared. `write` replaces one table, one status badge and one heading, each exactly once. It finds the table as `cyclesRule` does, by the last `h3` named Cycles inside How. A page with no such `h3` is refused with exit 1 and no write. The badge is written with its class, its glyph and its word. The heading of `Open` reads `Open — Q<n> · Q<n>`, each open card by its number, or `Open — no card is open`. The header's status follows the arcs: `PLANNING` while no arc reads `RUNNING` or `LANDED`, `IMPLEMENTING` once one does, and `DONE` when the workstream closes. A page whose header disagrees with its arcs gets a finding that names both words and the command. `write` adds no new kind of generated marker to the page. `packages/plugin-spn-devex/src/scripts/commands/docs/cycles.ts` and `cyclesRule` in `packages/plugin-spn-devex/src/scripts/checks/doc-check.ts`, proven in `packages/plugin-spn-devex/tests/unit/scripts/commands/docs/t-cycles.mjs` and `packages/plugin-spn-devex/tests/unit/scripts/checks/t-doc-check.mjs`.

### Workstream data

The workstream is kept as data, and its commands are its only writers.

**Why** — *the state written as prose in several places drifts*: an arc's status line named its first row while the arc had reached its fifty-eighth order, and a child order spent most of its tokens reading again what the coordinator had read (the book's RULE.DEVEX.WORKSPACE.249).
**What** — every workstream has two unnumbered arcs, `ideate` first and `follow-ups` last, with the numbered build arcs `N<nnn>` between them, and `workstream open` writes the ideate and follow-up arcs; each arc keeps its data in `arcs/<arc>/` and its notes in `notes/<arc>/`, its header and rows in `arcs/<arc>/state.json`, its events in `log.jsonl`, the facts it rests on in `facts.jsonl`, its change sheet in `sheet.json` (written whole by `sheet write`, one entry at a time by `sheet edit` and `sheet drop`, read by `sheet show` and `sheet check`, and opened empty with the arc; an arc without one is judged as before, and `state check --facts` names the entries a moved fact belongs to), and its name file `<subject>.md`, which leads with the arc's goal and links its row on the approach page (the book's RULE.DEVEX.WORKSPACE.264); the workstream keeps `suggestions.jsonl` and `questions.jsonl`. Only the `workstream` commands write them, and every write runs the schema first, appends its event, refreshes the approach page's `progress` block and prints the workstream's `state check` findings. `question` renders every card from its record into the `open` block of the approach page and of each preview that shows it. `arc stamp write` is the one writer of a Cycles row's `data-arc-stamp`, a hash of the arc's goal, its title and its repositories, which no row added, moved or landed inside them moves. `state check` fails a stamp behind them, a second preview or a `previews/` folder, a card that differs from its record, and a landed row's missing report; it asks no arc for a preview or a plan; the Stop hook refuses a turn on it for the window's own workstreams kept as data. In an arc that keeps a sheet, `row state … landed --run <name>` and a landed `report write` (its `run:` front matter) land a CODE row on a run taken after the row's last commit in which every id its entries name reads SUCCESS at its tier, and a PROOF row on a whole run of each tier the entries name for its repository; the run is read by the reader `behaviours stamp write` uses, in the repository's checkout and in the workstream's worktrees, and `row state … landed` reads a run for the CODE or PROOF row of every arc, with or without a sheet (RULE.DEVEX.WORKSPACE.328 · MUST), and it finds the run the marketplace's own runner writes under `tests/.output/unit/runs/`, so the agent writes no report by hand. `arc edit` refuses a title over five words or with a comma, and refuses the go while the sheet has a finding. `sheet write` needs `--because` on a decided arc whose sheet holds entries, and writes an empty sheet once. The launch check refuses an order whose row names an entry the sheet lacks or whose CODE row names none, and `status` adds a running arc's orders, tokens and rework. `docs cycles`, `plan stale`, `arc-status` and `split-plan` read the same data.
**The progress block names, for each running arc, three things:** the row in progress, the next ready row, and when the arc's log last moved. It is drawn from the arc's `state.json` (the rows and where each stands) and `log.jsonl` (the time of its last line), written between the block's markers by `workstream progress write`, and rewritten by every other `workstream` write. An arc that is not running has no line in it, so a stalled arc shows how long it has stood still.
**How** — the plugin's grammar reads three words after its name, so `arc stamp write` is the subject `arc`, the action `stamp`, and `write` as its first word. A workstream that still keeps an arc as Markdown is named by `state check` for the one-time move, and the Stop hook does not refuse on it. `workstream open` takes the six-things block with `--file <block.json>` and `--note "<the developer's words>"`, refuses a block with one missing, takes the next number, and writes the folder, the approach page and the first arc; a workstream opened into `backlog/` names its blocker with `--backlog`. `workstream close` first runs the retrospective (below), then the close gate, stamps the approach page `DONE` and moves the folder into `closed/`; the gate refuses while `go check` finds anything or a part of the plan has not landed. `row` takes `--work`, a value of `SPDevExWorkstreamWorkType` (DOCS, CODE, GENERATED, TEST, PROOF or RELEASE), in place of `--altitude`, and a sheet entry and a go part carry the same field. `workstream work write` renames altitude and pass to work in every open workstream at once, with a line in each arc's `log.jsonl`; a reader does the same for the record it meets, and a closed workstream is left as it is. `go write <workstream>/N<nnn> --scope N<nnn>,…` derives the plan from the scope's sheets and the telemetry into the lead arc's `go.json` and writes every part's brief. `go show [--part <id>] [--json]` prints the passes and parts: their files, tests, measured time and what each waits on. `go check` reads the plan against the sheets, marks a part held whose entries changed since, and exits 1 on an entry no part holds. `go start <part>` marks a baseline, a full run or a release as running, so its time starts there, and a baseline or full run lets the whole suite run (a running release opens no whole suite), `go wait <part> --on "…"` marks a part as waiting on something outside the window, which the plan derives itself for a release wait, and `go wait <part> --clear` takes a hand-marked wait off, so the part reads ready again once what it waits on in the plan has landed and waiting again when it has not. A brief asks for a report with no cost line, because a helper's cost is measured by the part its rows carry. Every one of them ends its output with the next step. `docs cycles write` and `workstream state check` write the heading of `Open` from the cards, so a page with no card reads "Open — no card is open". A command never inserts a generated block's markers, since the page around them is the agent's. `packages/plugin-spn-devex/src/scripts/commands/workstream/`, proven in `packages/plugin-spn-devex/tests/unit/scripts/commands/workstream/t-workstream.mjs`, `packages/plugin-spn-devex/tests/unit/scripts/checks/t-workstream-state.mjs`, `t-questions.mjs`, `t-workstream-owner.mjs` and `t-readers-data.mjs`.

### Cost from telemetry

A window's cost is read from telemetry alone, because a reply names no path.

**Why** — *a reply is written before the tool call that follows it*, so nothing on a transcript line says which workstream, arc or order paid for that reply.
**What** — `debug cost show <target>` reads the usage lines the `Stop` and `SubagentStop` events write, the rotated log first and the live one after it, and counts each reply once by its `turn`. The target chooses the breakdown: `all` gives a line for each workstream, a workstream one for each arc, an arc one for each row and order, and `window/<session>` or `window/this` the window and each child by its `agent`. Each line carries the replies, the four token counts, the model's own time, the models and the money, and the command says the earliest time the logs cover. Money comes from a price table the plugin carries, dated, with cache writes priced at the 5-minute rate, so it is an estimate; a model the table lacks shows its money as unknown, and no price is guessed. No transcript is read anywhere. The model's time is timed on one clock that never runs back, so a reply after an idle compaction no longer holds the hours the window sat idle, and only `v` 1 rows are read. **A workstream prints three more parts after its table.** Each arc's model time by DevEx stage, worked out when the rows are read from each row's skill and work by the book's one mapping (IDEATE is planning, and a row with no stage shows as none). A block for each go by work (docs, code, generated, test and release), with its parts, helpers, replies, model time, elapsed time and money, the lead window and any helper launched with no part on lines of their own. And each window's own time, split into the agent working, waiting on you and waiting on a background run, under planning, executing or closing as the arc's log places it. `--json` carries the stages, the goes and the windows. A helper's report states no cost: `workstream report write` reads a part's cost from the rows that carry its part.
**How** — `--json` is the only option and every `show` takes it; any other option, or a missing target, is refused with the usage line. `window/this` is the window whose start file, written by `lib/bash-timing.ts` before the call runs, reads as the command itself, and where none matches the command refuses and names `debug window show <session>`. `workstream report write` reads an order's cost through the same `readCost`. `packages/plugin-spn-devex/src/scripts/lib/cost.ts`, `lib/model-prices.ts` and `commands/debug/cost.ts`, proven in `packages/plugin-spn-devex/tests/unit/scripts/commands/debug/t-cost.mjs` and `packages/plugin-spn-devex/tests/unit/scripts/lib/t-model-prices.mjs`.

### Go phases

A go runs in three phases.

**Why** — *the full runs wait for the developer's last review, so the review rounds iterate on local releases and the touched tests* (RULE.DEVEX.WORKSPACE.777, .778 · MUST).
**What** — `go write` writes each part's `phase`: `build` for a baseline, an apply and a code part, `final` for a full run, a release, a pins part, an install and a proof, and `review` for a part a review round adds. `go finish <arc> --words "…"` records the developer's last review with their words, and deriving the plan again keeps it. Until then `go start` refuses a final part, naming the phase and that command, and the test-run refusal of a whole suite says the same. `go show` and the heartbeat name the phase. `workstream close` refuses while a repository's newest landed full run started before the newest commit there that names the workstream and changes more than pins, naming both times and the next full run. A build part `go write` adds once a build part has landed is the review round's, `review` (`markReviewParts`), and a plan's `final` is checked as `{ at, words }`.
**How** — `phaseOfPart` and `phaseOfGo` in `lib/workstream-schema.ts`; `finalHeld` and `final` in `commands/workstream/go.ts`; `staleFullRuns` in `commands/workstream/close.ts`.

### Open order steps

An open order takes the new steps.

**Why** — *an order written before an install names the steps of the runbooks as they were* (RULE.DEVEX.WORKSPACE.779 · MUST).
**What** — `go check` prints a note for each open order of its scope, one with no report beside it, that records no `writtenFor`, or that was written for an older spn-devex and cites a runbook whose head names a newer `changedIn`, with the runbook's steps as they now read; the session start counts them in one line. A note never holds the go.
**How** — `packages/plugin-spn-devex/src/scripts/lib/order-versions.ts`.

### Close-time review

A closing workstream is read beside earlier ones, and old telemetry is cleared.

**Why** — *nothing read a workstream's errors once it closed*, so the same refused call and the same misused command came back in the next one.
**What** — `workstream close` reads the workstream's rows beside earlier workstreams' and raises each pattern that stands out as a suggestion through `decision raise --kind SUGGESTION`, raised, for the developer to decide: a check that refuses a call again after it was retried (`check:<name>`), parts launched again for a second helper (`brief:<work>`), a command that fails and is run again or is refused for how it was typed (`command:<group action>`), and parts of one repository and work whose time is far from the plan's (`part-size:<repo>|<work>`). An arc whose decided shape is far from its first preview, read from its log, gives one suggestion for each pattern, naming the shaping rule in the ideate skill. A gate with no panel row, a release part or an arc's go on its preview, is a finding on its own. A code part's own tests failing and then passing inside that part are its red first, and no pattern counts them. What the workstream keeps is `retro.json` in its folder, counts and tags only, with no arguments, paths or words. `debug store reset` removes the old `usage.jsonl` and `hooks.jsonl` and their `.1` files and nothing else, and its own command row opens the new `hooks.jsonl`.
**How** — the retrospective runs before the gate and changes no plugin until the developer decides a suggestion. A pattern stands out when it occurs at least twice and its rate is more than 1.5 times earlier workstreams' rate; a pattern earlier workstreams never had stands out at two occurrences. A part size stands out when every part of one repository and work took more than twice or less than half the plan's time. A test or build that fails and is run again counts as a command run again, except a code part's own red first. `packages/plugin-spn-devex/src/scripts/commands/workstream/close.ts`, `commands/debug/store.ts`, proven in `packages/plugin-spn-devex/tests/unit/scripts/commands/workstream/t-workstream.mjs` and `commands/debug/t-store.mjs`.

### Bash call time

**Why** — *a compound call wrote a line for each command inside it, and every line carried the whole call's time*. Read on 2026-10-01, the log's Bash lines summed to 1,952,390 ms, and the calls behind them took 848,654 ms.
**What** — `debug hooks show` reads one line for each hook check and for each hook run, in two parts that are always both: each check (`script › group › action`) with its runs, time, notes, refusals and the bytes it put into the context, then each event with its runs, time and bytes, then a Send-backs part: the turn end per 100 replies and the tool calls per 100 calls, each check with its Sent back or Refused, Per 100 and Unanswered, read from `hooks.jsonl` alone, never a transcript. A send-back is a `v` 1 check row whose verdict is DENY, under `PreToolUse` or `Stop`, and no log of its own holds it; each DENY is judged by the rows after it in the same window and workstream, as a send-back line was, and the finding's words are not kept. The refusal column reads Found for a turn-end check and Denies for a tool-call check. Checks to fix names each check with more than half its send-backs unanswered, and `--json` carries the part as `sendBacks`. A command's line carries no verdict and is read by neither part, so a Bash call's time is held once, in its one line, filed under the first program the filter matched, with `programs` saying how many the call ran.
**How** — the writer is `finishCommand`, and `debug hooks show` reads the same log, so a change to the line's shape is made in the plugin and read there. `packages/plugin-spn-devex/src/scripts/commands/debug/hooks.ts` and `packages/plugin-spn-devex/src/scripts/lib/bash-timing.ts`, proven in `packages/plugin-spn-devex/tests/unit/scripts/commands/debug/t-hooks.mjs` and `packages/plugin-spn-devex/tests/unit/scripts/lib/t-bash-timing.mjs`.

### Check calibration

**Why** — *a bar set from the corpus average moves every time the corpus does*, so a sweep would approve whatever the corpus already is.
**What** — the numbers come from the register row: an average past eighteen words a sentence reports, and past twenty-four refuses, as does any sentence past thirty. Records are exempt, because a row is never warmed.
**How** — headings, tables, code and front matter come out before scoring. `packages/plugin-spn-devex/src/scripts/checks/doc-check.ts`.

### Shared check file

**Why** — *a rule answered one way at write time and another in a sweep is two rules*. A produced page writes its headings as HTML and its seat file writes them as markdown.
**What** — `commands/docs/_lib.ts` holds the read every document-check action shares, and each reads both spellings. Reading only the HTML once reported every hand-written construct as missing all six sections it carried.
**How** — fences are blanked first, so an example in a code block is content. `packages/plugin-spn-devex/src/scripts/commands/docs/_lib.ts`.

### Preview page audit

A preview page is audited against its own template.

**Why** — *a preview is a page the developer judges before the work is built*, so it carries the same furniture as every other page. Its header says different things from an approach page's, and an audit that reads it as an approach page refuses a page that is correct.
**What** — `docs audit` knows the variant `preview`. A preview's file name ends `-preview.html`, and the name and the variant must agree, as they do for every other page kind. Its header line and its `<h1>` carry the preview's own title, which is the block's `title`. Its header names the arc and the date in its Shown chip, and carries no For chips. Its Status chip reads `PROPOSED` or `DECIDED`, the arc's own words, and the audit does not compare that word with the block's `status`. A file under a workstream's `samples/` folder is a real file in its own format, and a template carries placeholders, so the audit reads neither as a page and counts neither.
**How** — the scripts and the selectors of a preview are compared with `workstream/approach-preview-template.html`, found in the same templates folder as the approach template. `packages/plugin-spn-devex/src/scripts/commands/docs/_lib.ts`, `checkHeader`, `checkFurniture`, `declaredTemplate` and `isAuditedPage`, proven in `packages/plugin-spn-devex/tests/unit/scripts/commands/docs/t-audit.mjs`.

### Audit status check

The audit runs the status check, and reads only what a figure claims.

**Why** — *a check that is wrong gets obeyed*. The page of workstream 020 was reworded so that the audit would stop misreading a tree and a diff, and both sentences had been right. A construct whose status had fallen behind its rows was found only by `docs status check`, which the audit did not run.
**What** — `docs audit` runs the status check on each construct it reads and writes nothing, so a status that differs from its behaviour rows is an audit finding. A block whose language is `diff` is not read as a figure copied from a file, because a diff shows a change and never matches the file. A tree figure's folder is read from the paragraph directly before the tree, and from no earlier one. A contract term that ends in `Type` and is not an enum is not reported as a closed value with no members. An enum whose comment holds a brace is read whole.
**How** — the status check is `statusFor`, called with its write turned off. The figure checks are `checkCodeFigures` and `checkTreeFigures`, and the vocabulary check reads `TERMS_CONTRACT` and `ENUM_HEAD`. `packages/plugin-spn-devex/src/scripts/commands/docs/_lib.ts` and `packages/plugin-spn-devex/src/scripts/commands/docs/audit.ts`, proven in `packages/plugin-spn-devex/tests/unit/scripts/commands/docs/t-audit.mjs`.

### Face write path

`docs face write` refuses without a path, and a path narrows the run.

**Why** — *a write that takes the current folder as its tree can write where nobody meant it to*. Run from the workspace root, it would walk every repository and could write into a workstream's notes. And a run that can only take a whole tree rewrites faces the work never touched.
**What** — `docs face write` with no path prints its usage line, exits 2 and writes nothing. `docs face check` with no path takes the repository the caller is in. The path may be a docs tree, a folder inside it, or one seat file, and the command reads only the generated regions that the path feeds. A region is fed where the file that carries it sits under the path, or where the path sits in the folder the region is generated from. So a seat file feeds its domain's glossary, the map of each face above it, and its own tag line. `--block` narrows the run to the blocks it names: `glossary`, `constructs`, `contents`, or `tags` for the tag lines.
**How** — `face` in `packages/plugin-spn-devex/src/scripts/commands/docs/_lib.ts` takes the paths and the blocks as its scope. `packages/plugin-spn-devex/src/scripts/commands/docs/face.ts`, proven in `packages/plugin-spn-devex/tests/unit/scripts/commands/docs/t-face.mjs`, where a narrow write is compared byte for byte with the files beside it.

### Coherence and drift

Coherence compares documents, and drift crosses a boundary.

**Why** — *the coherence tool must run in any repository*, and every question it asks compares documents inside one. No repository holds the plugins and the book together.
**What** — coherence asks the cross-document questions: a closed vocabulary saying different things, a row carrying more than one ruling, two documents ruling one subject without citing each other, a count written into a growing set, a face skipping a section of its concept, and a restatement fallen behind. Drift asks the last one alone, against a book it is handed.
**How** — both read one parser, so the block cannot be read two ways. `packages/plugin-spn-devex/src/scripts/commands/docs/coherence.ts`, `packages/plugin-spn-devex/src/scripts/commands/restates/check.ts`, and `packages/plugin-spn-devex/src/scripts/lib/restates.ts`.

### Missing book

A partner holds no book, and silence is the contract.

**Why** — *what the foundation publishes is the corrected restatement, never the checker*. A script that crashes on a missing input shows a partner a broken agent rather than a missing file.
**What** — the proof builds a repository carrying only what a partner has and runs every script against it. A crash is a failure; a finding is not, because findings are that repository's business.
**How** — it picks an interpreter from each script's extension, so it works through a port. Run it after touching any script, and before any release. An installed plugin's root holds `dist/`, `scripts/` and `hooks/`, and no `src/` folder. There the proof runs the bundled hooks, so it gives the same answer from the install cache as from a checkout. `packages/plugin-spn-devex/src/scripts/commands/plugin/partner.ts`, proven in `packages/plugin-spn-devex/tests/unit/scripts/commands/plugin/t-partner.mjs`.

### Template sync

The plugin's copy of the templates follows the book both ways.

**Why** — *a copy the book deleted is a template somebody still copies from*. `restates files write` copied each template the book holds and removed nothing, so a template the book had deleted stayed in the plugin and was removed by hand.
**What** — `restates files write` copies each template the book holds and removes each copy the book no longer holds. `restates files check` writes nothing. It reports an extra copy as drift, and its message names `spn-devex restates files write` as the command to run.
**How** — `packages/plugin-spn-devex/src/scripts/commands/restates/files.ts`. Its case builds a book folder and a plugin folder of its own, because the workspace's own copy is current.

### Manifest paths

**Why** — *a description that names a missing ref sends a reader to a file that is not there*. `plugin paths` reads the skills, the refs and the hooks and never the manifest, so it reported clean while the description named refs this plugin does not ship.
**What** — each `refs/`, `skills/`, `scripts/`, `agents/` or `hooks/` path that the manifest's `description` names is a file the plugin ships. A case reads the description and fails on a path that resolves to nothing.
**How** — `packages/plugin-spn-devex/src/.claude-plugin/plugin.json`.

### Triage candidates

The triage reports candidates, and some faults are left to a reader.

**Why** — *handing a whole corpus to a rewriting pass is the expensive way to do it*, and most of it needs no change.
**What** — the prose faults a pattern can recognise are reported with their paragraphs. A compressed claim, a rule with no action, and a merely dull abstraction cannot be told from good prose by a pattern, so they are not guessed at.
**How** — code, tables, headings and front matter come out before scoring, and a ledger of hashes lets a long sweep resume. Quotation marks written as HTML entities are read as quotation marks, so a phrase a page quotes is not scored as the page's own. `packages/plugin-spn-devex/src/scripts/commands/docs/prose.ts`.

### Row writer

One writer stamps every repository's rows.

**Why** — *rows are domain-neutral*. A stack repository, an estate repository and this one all carry registers, and `spnutils` writes the run's file and never a row (the book's RULE.DEVEX.UTILS.071). One writer here serves all of them, so two writers can never disagree about a row's width or its rules.
**What** — only `Status` and `Updated at` are written, from the one run the caller names: `<run>.json` and every `<run>.<phase>.json` under each node's `tests/.output/<tier>/runs/`. A stamp that names no run, or a run that left no file, is refused with the newest runs on disk. A run speaks for the tiers it ran, and a result counts for a row only at the row's own `Tier`. `Updated at` is the newest file of the run that named the row, then ` · ` and the run's name. `MANUAL` is never written over and a `PROMISE` row is never stamped. Rows the run did not name are left alone unless `--reach repository` says the run is the whole of its tiers; then they go back to `PLANNED`.
**How** — a column is found by its heading, so an eight-, nine- or ten-cell register is stamped alike and keeps its width, and a file is rewritten only where a row changed. This repository's own runner, `packages/plugin-spn-devex/tests/run.mjs <run> --write-status`, calls it with the run it just wrote. `packages/plugin-spn-devex/src/scripts/commands/behaviours/stamp.ts`, proven in `packages/plugin-spn-devex/tests/unit/scripts/commands/behaviours/t-stamp.mjs`.

### Proof and measurement

The proof and the measurement read the rows the writer stamps.

**Why** — *a case that exists is not a case that ran*, and a report is written by the agent and produced by no command.
**What** — the proof check reads each `SUCCESS` row against the run its `Updated at` cites, and no other run, and refuses the row where that run did not name it, found it failing, or proved it at another tier. A row citing a run whose file is not on disk, or citing no run, is counted and never judged, and neither is a `MANUAL` row. The measurement opens no run file: it reads each row's `Status`, and the run its `Updated at` names. It lists every tier the repository owes, with the runs its rows cite and the nodes that owe it and carry no case, and hands the result over as `--json`; an unchanged tree measures to the same bytes, and `measuredAt` is the newest `Updated at` it read. The measurement also groups the rows by domain, the first folder under `03-behaviors/`, with Written, Built and the four statuses per domain, and puts the behaviours of the seat's own README in a row about the whole repository. Built is read through the coverage measurement's own join, so the two reports never count it two ways. A foundation repository gets an absence and no report. Where no row cites a run, a `tests` report's block leaves `measuredAt` out and its Measured section says that no run is stamped. `docs audit` accepts that block and refuses `null`. The measurement also reads each case title from the test source. It lists a case that names an id no row declares, and a case that sits at another level than its row's `Tier`. Both are findings in the output, and the command still exits 0. An id that more than one row declares is listed with each file that declares it, by this measurement and by `coverage measure`. A node's unit cases are found in `.mjs` files as well as `.ts` and `.tsx`. So a package proven by `.spec.mjs` cases is not listed as owing a level with no case.
**How** — both read the one register grammar the writer reads, and the proof check the one run reader. That grammar returns a repeated id beside the rows, so neither row is dropped in silence. `packages/plugin-spn-devex/src/scripts/checks/behaviour-proof.ts` and `packages/plugin-spn-devex/src/scripts/commands/behaviours/coverage.ts`, proven in `packages/plugin-spn-devex/tests/unit/scripts/checks/t-behaviour-proof.mjs` and `packages/plugin-spn-devex/tests/unit/scripts/commands/behaviours/t-coverage.mjs`.

### Coverage measurement

The coverage measurement reads the Where tables against a seat table.

**Why** — *a developer asks how much of a repository is finished*, and no single measurement answered it. The foundation's RULE.DEVEX.WORKSPACE.191 answers it from three sides and counts the gaps between them. Built is declared by a chapter and then checked against the code, because code read alone would be the code approving itself.
**What** — Written counts behaviour rows and constructs, Built counts constructs and the rows under them, and Proved counts rows at `SUCCESS`, read from the tests measurement's own join and never copied. A row about the whole repository has no construct, so it is never built. A construct is built in a package when its chapter there exists and every path in its `## Where` table resolves. The gaps are counted per package, per app, per domain and for the repository; a domain's *Not built* and *Not proved* are its written rows less its built and its proved ones. *Stated, not built* counts constructs: a construct with rows and no chapter, a chapter with a Where path that resolves to nothing, or a chapter whose rows declare no code. *Built, not stated* counts seats: each seat in `src/` that no Where row names, marked proved when a test mirrors it at its own path or imports it. *Built, not proved* counts rows under a built construct that are not `SUCCESS`.
**How** — a Where path is read from its kind's root: a web module's `entry/ui/` folder, and every other kind's own folder. A bare name in a cell is the sibling of the path before it, and an ellipsis or `*` is a wildcard within one folder. A row names a seat, a path inside one, or an app's module folder, and states every seat in that tree. A row naming `src/` or a layer folder declares nothing and is named, and generated code is never a seat. The seat table is the TypeScript stack's, from the foundation's `10-providers/ts/03-structure.md` § `## Where` rows. `packages/plugin-spn-devex/src/scripts/commands/coverage/measure.ts` and `packages/plugin-spn-devex/src/scripts/commands/coverage/_join.ts`, proven in `packages/plugin-spn-devex/tests/unit/scripts/commands/coverage/t-measure.mjs`.

### Report numbers

A report's numbers are measured again by a command.

**Why** — *a report is written by the agent from a measurement*, and it is stale as soon as a run stamps a row. In workstream 008 each report pass cost about 25 minutes of an agent, and the reports were redone as each fix landed.
**What** — `report refresh write [--repo <repo>]` runs from the workspace repository only. It reads the product map, measures each repository at its default branch's head in a detached temporary worktree, and appends one run line (`SPArtifactReportRun`) for each family and one audit line, and edits no page (MKT.SCRIPTS.81). A `coverage` line and a `tests` line hold the whole of what a report page reads (MKT.SCRIPTS.745): its `source`; the repository's totals; a row for each member of each table, by `TIER`, by `DOMAIN` (the whole repository as `REPOSITORY`) and by `NODE`, each table's own total as `TOTAL` or `TOTAL.<TABLE>`, every row named by its `labels`; and a record for each gap, a behaviour a test has not proved on a `tests` line and a Where path built or written apart, a behaviour not proved or an id used twice on a `coverage` line, with the `groups` and `reasons` its causes are worded by. A record carries words and a location, and the one number it may carry is `where.count`. A metric the catalogue lacks goes to `skipped`, and an `audit`, `code` or `docs` line is written with its family skipped. `report refresh check` prints the same lines and writes nothing (MKT.SCRIPTS.169).
**How** — the measurements are `coverage measure` and `behaviours coverage`, called as functions and never spawned. The command writes numbers and words the measure names, never a page's sentence, so a page's words stay the agent's to write. `packages/plugin-spn-devex/src/scripts/commands/report/refresh.ts`, proven in `packages/plugin-spn-devex/tests/unit/scripts/commands/report/t-refresh.mjs`.

### Page production

A page is produced here, and its shape is stated in the book.

**Why** — *a page a person edited is a second source of truth*, and the edit survives until the next production run silently overwrites it. What a page is made of is not this folder's to decide either: the block vocabulary, the figure grammar and the furniture are the foundation's, and where the two disagree the chapter wins.
**What** — `page` produces, `face` writes the generated regions of a face, `figures` measures every drawing, and `audit` re-renders the seat file with the same link rewriter and refuses any difference with one message: edit the seat file and produce it again. The masthead's Subtitle is the seat's own `subtitle` field, one plain sentence rendered under the title; the produced footer is always empty, because a template's own footer is a note to whoever copies it and never furniture a reader should see. A construct's fixed tables are written as item cells — `Terms`, `Binds`, a Model's pieces and a Boundary's edges — and `face` writes a domain overview's glossary as one column of them, so a column stays only where a reader compares down it. Any other seat table keeps its columns, except one whose cells hold sentences, which is written under the first column's title; `lib/item-cells.ts` holds that measure, and `doc-check` names the same column on a page written by hand. The renderer is a few hundred lines with no dependency, because a partner installs nothing to read a document. Every box in a figure is measured from its own text, so a connector lands on an edge and a label fits by construction, and the checker reads the drawn result rather than the specification — a figure authored as drawing by hand is exactly the one nothing measured. An overview is a hand page, so `page` never writes it; `page stamp` records in its block the construct pages it summarises with each seat file's seen hash, `doc-check` reads that stamp back on every check of the overview, and `page write` names each overview a construct page it wrote leaves owed (RULE.DEVEX.WORKSPACE.581, `lib/overview-stamp.ts`).
**How** — the pocket mirrors the seat folder for folder, so the pair is found by path alone; each relative link is re-expressed against the page's own location as it is written; and a page's behaviour rows are joined from the register beside it rather than typed into the seat file. Read `packages/plugin-spn-devex/src/scripts/commands/docs/page.ts`, then `packages/plugin-spn-devex/src/scripts/lib/render.ts`, `packages/plugin-spn-devex/src/scripts/lib/draw.ts`, `packages/plugin-spn-devex/src/scripts/lib/flow.ts` and `packages/plugin-spn-devex/src/scripts/lib/figures.ts`, against `spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md`.

### Page styles

The page styles are built once here, and served in versions.

**Why** — *every page links one version of the shared stylesheet and script*. A page that held its own copy of the styles fell behind alone, so the styles have one source, and this repository is public, so it can serve them.
**What** — `packages/plugin-spn-devex/src/styles/` holds the source: `docs-language.src.css`, in which our tokens are Tailwind's theme, and the two scripts, `docs-page.js` and `docs-index.js`. `node scripts/build-styles.mjs` builds `docs-language.css` beside the source, and with `--check` it exits 1 where the built file differs from a fresh build. `public/assets/docs/<version>/` holds the three served files of one version, and `versions.json` lists each version with the hash of each file. The workflow `.github/workflows/pages.yml` serves `public/` when `develop` is pushed.
**How** — Tailwind is a development dependency of the repository's root, pinned to one version beside esbuild. An installed plugin holds the built file and never runs the tool. The tool writes no time into the file, so two builds are the same bytes. A version's folder is never edited: the case reads each file's hash from `versions.json` and fails where a served file has changed. `packages/plugin-spn-devex/tests/unit/t-styles-current.mjs`.

### Style versions

A version is cut, pages move to it, and a page is bundled.

**Why** — *a version is a folder that never changes*, and *a published page carries its version's styles inside it*. A person who copied the files by hand could change a version that pages already link.
**What** — `docs styles cut <version>` copies the three served files into `public/assets/docs/<version>/` and lists the version in `versions.json` with the hash of each file, and in `integrity.json` with the SHA-384 of each file as a browser reads it (`sha384-` and base64). It refuses a version that exists. `docs styles repoint <version> <folder>` rewrites the version in each page's lines that load a shared file, and in no other text of the page; a line that carries an `integrity` is given the new version's hash with it. It refuses a version that was never cut, and a version `integrity.json` lacks. `docs styles check <version> <folder>` names each page that `repoint` would move, and writes nothing. `docs styles bundle <page>` writes `<name>.bundled.html` beside the page, with that version's stylesheet and scripts inside it. It refuses a page that links no shared stylesheet.
**How** — `cut` runs in this repository alone, because only it holds `public/`. The produced pages (`docs index write`, `docs guide write`) put `integrity="sha384-…"` and `crossorigin="anonymous"` on the `docs-language.css` and `docs-page.js` (or `docs-index.js`) lines, the hash read from `integrity.json` beside `versions.json` and never from the network; a version the table lacks is refused by name and nothing is written. The table holds every version published so far, each file fetched once from its served address and hashed, and each hash equals the file in `public/`. GitHub Pages answers those requests with `access-control-allow-origin: *`, which is what lets `crossorigin="anonymous"` load them. A version's row never changes, so a page pinned to an old version keeps loading, and an upgrade replaces the version and its hash together. `packages/plugin-support-lib/src/lib/page-styles.ts` reads the table (`integrityFor`, `sha384Of`). `bundle` reads the version's files from `--assets`, else from a marketplace checkout beside the workspace's repositories, else from the address. A page's own style block is kept as it is. `packages/plugin-spn-devex/src/scripts/commands/docs/sds.ts`, proven in `packages/plugin-spn-devex/tests/unit/scripts/commands/docs/t-sds.mjs`.

### Produced index pages

The index and a guide's page are produced, never typed.

**Why** — *each repository's artifacts open from one page*, and *two guides are a page in every repository*. A list of pages typed by hand is behind as soon as a page is added.
**What** — `docs index write <repository>` writes the pocket's two index pages from the pages on disk: `docs/artifacts/public/index.html` with the groups Docs, Guides and Surface, and `docs/artifacts/private/index.html` with Reports; an empty group is left out. `docs index check` writes nothing: it lists each page the tree lacks and each entry that has no page. `docs guide write <guide.md>` writes the guide's page: its stages, and steps that number themselves. A heading that opens with *Step*, a number and a dash is a step. A guide that numbers its sections, `## 1. …`, numbers its steps, unless a numbered section holds a `###` heading: then the numbered sections are its stages. Where it finds no step, it names the guide and writes no page.
**How** — each fills the book's template and links the newest version that was cut. The index reads a page's block, its title, its path and its links, and never a class. `packages/plugin-spn-devex/src/scripts/commands/docs/index.ts` and `guide.ts`, with what they share in `_pages.ts`, proven in `t-index.mjs` and `t-guide.mjs` beside the suite above.

### Class names

Every script knows one set of class names.

**Why** — *every class of the shared stylesheet opens with `sds-`*, and a page finds its styles by those names alone. A script that knew a second set of names would keep the earlier ones alive.
**What** — each command and check that reads a page reads the shared stylesheet's class names, and writes no other. A page that links no shared stylesheet holds its own copy of the styles: it is named once, as a RULE, and no class of it is read. A page under a workstream's `closed/` folder is never named. A command that writes into a page refuses such a page. A page may add one style block of its own, and no script reads a class the page defines itself.
**How** — each asks `linksSharedStyles` before it reads a class. `docs audit`, `docs page check`, `docs face` and `docs figure` exit 1 on such a page. `doc-check`, the two gates and the check at the end of a turn say one `[RULE]` line and refuse nothing. `docs audit` holds a page to a version that `versions.json` lists, and knows the variants `guide` and `index`. `packages/plugin-support-lib/src/lib/page-styles.ts`, proven in `packages/plugin-support-lib/tests/unit/lib/t-page-styles.mjs` and in `t-audit.mjs`.

### Page layout module

A page's place is asked of one module.

**Why** — *the folders of the artifacts pocket are the outline the index shows*. A script that built a page's path by itself would keep a second statement of the layout, and the two would part when the layout changed.
**What** — the layout module states the pocket by domain. A domain's folder under `docs/artifacts/public/docs/` is named as its seat folder is, and it holds the domain's overviews and a `constructs/` folder. `docs page write` puts a construct page at the path its seat file gives. `docs index` reads the areas and the domains from the folders. `docs audit` and the write check name the place of a page that sits elsewhere, and they refuse a page whose suffix disagrees with its folder. A link in a glossary that `docs face` writes into an overview is expressed from the overview's own folder.
**How** — each script asks the module for a path or a kind, through `producedPageOf`, `seatOf`, `isProducedPage`, `isOverview` and `pagePlaceOf`, and none joins a folder name itself. A domain's overview is found by its title among every overview under the pocket's `docs/` folder, because a domain may hold two. `packages/plugin-support-lib/src/lib/docs-tree.ts`, proven in `packages/plugin-support-lib/tests/unit/lib/t-docs-tree.mjs`, and in `t-index.mjs`, `t-page.mjs`, `t-audit.mjs` and `t-face.mjs` beside the suites above.

### Workstream records

**Why** — *a workstream kept as prose in folders cannot be read by two people at once, nor asked what needs one of them*. A workstream whose workspace holds the workstreams dataset (shape DOMAINS) keeps each page, deliverable, decision, change, order, release, fact and correction as one file of that dataset, and the commands below are its only writers; there is no hand edit of a record (RULE.DEVEX.WORKSPACE.732). An arc-shaped workstream keeps the section above.
**What** — each command is stated here once, with the rows that prove it.
- *Open and value.* `open --file <block.json> --note "…"` with `--kpis … --how …` or `--no-kpi "…"` writes the workstream record and its value records, takes a number nobody else holds (it fetches origin first, and a number taken in the meantime is renumbered and said) and opens no arc; `value set` names the KPIs it moves, or why none, against the workspace's one catalogue; `layout` keeps bootstrap's sections beside the record (MKT.SCRIPTS.750, .751, .767, .768, .769, .777).
- *Pages, deliverables, decisions.* `page add|write` and `deliverable add|write` write a page of one domain and what it delivers; `finding add` records what a lens found on a decision, whose answer waits for it; `decision raise|add|answer|state set|drop|land` write the cards of a workstream as decisions of the kinds QUESTION and SUGGESTION, answered only by the named decider; `fact add` and `correction add` record a fact pinned to its commit and a correction with its scope; `overview write` keeps the Overview under its six headings, and it and `deliverable write` refuse the words of the arc shape (`checks/workstream-shape.ts`); no command moves an arc-shaped workstream into records, which keeps its shape until it closes (MKT.SCRIPTS.760, .761, .765, .779, .780, .782 – .784).
- *Changes and releases.* `change open|fix|batch` open work only from ANSWERED decisions; `release plan|approve|ship` carry changes to the owner's approval, and `ship` runs `spnutils apps version bump`, `apps release`, `infra release` and `infra artifacts deploy` in chain order before it stamps what shipped (MKT.SCRIPTS.762, .763, .770).
- *Orders.* `order claim|take` hold an order for three days; `order entry add` names each patch's form and why; `order step done` refuses a REVIEW or a LAND that skips what it needs; `order brief` and `order report write` send a helper its brief and fold its report back; `order usage` counts the day's work (MKT.SCRIPTS.755 – .759, .764).
- *The go, the close and the handover.* `go plan|write|start|hold|resume` run a record workstream's go; `close` accounts for every record; `handover` and `status --me --since <day>` read the records alone (MKT.SCRIPTS.766, .771 – .773, .776).
- *Sharing.* every writing command commits its records by path and pushes them to `feat/<nnn>-<subject>`; `worktree owner` keeps a worktree set to its owner (the set itself is `spnutils workspace worktree`'s); `report refresh` carries a behaviour proved by hand through the next refresh (MKT.SCRIPTS.774, .775, .778).
- *Runbook checklists.* the moment of a blocking runbook raises its checklist in the window's folder (`checklist.json`: per step a status, its evidence or the developer's words, and the runbook's version); `runbook step <id> <step|n> done|waive|na` marks a step, and the stop hook ends no reply while one is open, once for each set of open steps; `runbook show` prints the state (MKT.SCRIPTS.781).

**How** — `packages/plugin-spn-devex/src/scripts/commands/workstream/`, with the records in `lib/workstream-records.ts`, the lifecycle in `lib/record-lifecycle.ts`, the sharing in `lib/record-share.ts` and the numbers in `lib/workstream-number.ts`, each proven in its own `t-*.mjs` beside it.

## Between modules

| Direction | With | What | Why |
| --- | --- | --- | --- |
| takes | spn-foundation | the chapters and rows each header cites, the page templates, and the text a drift run re-hashes | the chapter rules, and a script is the copy that can fire |
| takes | spn-devex's events | the payload reader, and the dispatcher that composes the checks | parsing a call is written once |
| publishes | spn-devex's events | the split-plan parser, the cards and the arc rows | the close line and the turn-end warnings read one plan |
| publishes | every author in the workspace | the block vocabulary a seat file is written in, and the page production that reads it | the author types blocks, never HTML |
| publishes | every repository | the audit, the face generation, the page production | one instrument, run everywhere |
