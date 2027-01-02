<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/02-constructs/01-devex/04-utils/01-spnutils.md",
        "seen": "fc4b9275"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/04-utils/01-spnutils/01-utils.md",
        "seen": "aca95def"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/04-utils/01-spnutils/01-utils.md",
        "section": "`infra` commands",
        "seen": "740e35b3"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/04-utils/01-spnutils/01-utils.md",
        "section": "The machine's own layout",
        "seen": "d5472fab"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/01-workspace/01-workspace.md",
        "section": "State file nodes",
        "seen": "39dafd68"
      }
    ],
    "decisions": [
      {
        "repo": "spn-foundation",
        "row": "DEC.DEVEX.WORKSPACE.180",
        "seen": "85afe267"
      }
    ]
  }
}
-->

# spnutils — What the Command Surface Gives You

**Source of truth:** the foundation's `02-constructs/01-devex/04-utils/01-spnutils.md` for why the
CLI exists and what it may never be asked to do, and `04-capabilities/01-devex/04-utils/01-spnutils/01-utils.md`
for every command's own signature. Where this ref and those disagree, the book wins and this file is
rewritten.

## The commands you run are listed in each repository, not here

**This file lists no command by hand.** A list typed here drifts from the program the day a command
gains an argument. Each repository's generated `CLAUDE.md` imports its own context (`DEC.DEVEX.WORKSPACE.180`),
and the generated `.claude/saasplane/rules.md` among those imports carries § *Commands you
run here*: the `spnutils` commands that repository's world and stack use, each with its arguments,
read from the command tree itself. `repo agent-sync` rewrites it, so it
matches the installed release. Read it before you run a command in a repository.

- **For every command, and every option**, run `spnutils help --json` or `spnutils <command> --help`.
  Both answer from the assembled program, never from source text.
- **`<x>` is required and `[x]` is optional**, in `rules.md` and in `help` alike.
- **A command this file names in prose is an example of the grammar**, never its signature. The
  signature is whatever `help` prints.
- **The commands are declared in the contract**: `spnutils` declares its commands in
  `support-contract-utility-ts` with `@cli` tags, and the generated `cli/commands.json` is the manifest
  (`RULE.SUPPORT.APPS.309` · MUST · skill:spn-apps/implement). In the first release `apps validate` checks
  the manifest against the commands the program registers and reports each difference; in the release after
  it the program reads the manifest, and `help --json`, the agent's `rules.md` and the plugins' permission
  rules move onto the same file. Until then they read the assembled program, as above. A command's
  compatibility is read from two manifests as a route's is from two documents.

## Why one CLI

Three layers carry every piece of work: **deterministic** (mechanical — scaffold, validate,
generate, stand an estate up, release), **judgment** (needs reading and weighing — this agent),
**memory** (what was decided and why — the documents). The test that assigns a capability to one of
the three: would two competent people produce the same output? If yes, it belongs in `spnutils`. If
no, it belongs to judgment. A command the CLI lacks is a finding against the tool, never a gap you
work around by hand.

**`spnutils` is a declared contract.** The foundation states the signatures; the Support repository
realizes them. A realization may extend the contract and may never narrow it.

## Six groups, one per subject, each with its own door

| Group | Changes | Door — which repos it runs in |
| --- | --- | --- |
| `workspace` | the folder your day runs in | anywhere — needs no repository at all |
| `repo` | the repository and its remote (branches, protections, agent wiring) — never code, tests or docs | any repository |
| `data` | the datasets and sites a repository holds | any repository |
| `artifacts` 🔮 | looking at those sites and datasets and bundling them. Planned: the tool has no such group yet, and `infra artifacts` publishes | any repository |
| `apps` | the apps domain's nodes — scaffolds, generated sources, a tier's run, release | repositories declaring the apps world |
| `infra` | the estate — layers, apps, config, estate packages | authoring in estate repositories; realization wherever a declaration resolves |
| `store` | the machine store of local builds — show, sweep, move, and install a tool's local build | anywhere — it reads the machine, not a repository |

**A command exists where its subject lives, and refuses by name everywhere else.** The repository's
own `spn.devex.repo.json` is the door; nobody types which set applies. One command per domain *mints* the
claim (`apps scaffold repo`, `infra scaffold repo`) and every other command reads it back.
`workspace` is the deliberate exception with no door, because minting the folder is what you do
before any repository exists to declare one.

**A refusal is one sentence; a crash is every frame.** Ask for something the tool will not do and
you get the sentence alone. Something broke, and you get the whole trace — that split is what tells
you whether to read the message or go hunting for a bug.

## One grammar across groups

**A verb has one meaning in every group, and an act has one name** (`RULE.DEVEX.UTILS.570` · MUST · skill:spn-devex/build), so a command is guessed from the act and the group. A command name ends in an action:

| Verb | The act | Where it appears |
| --- | --- | --- |
| `validate` | reads files against the standard and writes nothing | `apps validate`, `infra validate`, `data validate [code]` |
| `lint` | typechecks then lints code, which is a code check and not a standard | `apps lint` |
| `check` | reads live state against what is declared | `infra config check`, `workspace env check` |
| `version bump` | writes the next version into the version file only | `apps version bump`, `infra version bump <package>`, `data version bump <code>` |
| `release` | checks, proves what is owed and makes a version immutable and available | `apps release`, `infra release <package>`, `infra bases release`, `data release <code>` (git), `data publish <dataset>` (dataset service) |
| `deploy` and `rollback` | land a released version at a level, and go back | `infra deployments up` and `rollback`, `infra artifacts deploy` and `rollback`; on a laptop a deploy leaves the sites on the checkouts unless it takes `--serve`, and `infra artifacts up` puts them back |
| `up` and `down` | start and stop a thing, or register and remove it | `infra app`, `infra domain`, each layer |
| `gen <what>` | writes a generated file, one group | `apps gen validators`, `barrel`, `labels`, `symbols`, `client` |
| `show`, `tail` | read one thing, or follow a stream | `workspace clock show`, `infra logs tail` |

`data dataset snapshot` and `restore` are a working backup, and `data release` or `data publish` makes a published version: two acts, two names. **The command manifest is generated from the assembled program at build and checked by `apps validate repo`** (`RULE.DEVEX.UTILS.571` · MUST · skill:spn-apps/verify). **A rename lands in one Support major with its move guide, and no old spelling answers** (`RULE.DEVEX.UTILS.572` · MUST · skill:spn-devex/deliver). A command the grammar names that `--help` does not list is planned.

## `scaffold` and `validate` read one profile, and cannot disagree

Scaffold writes a node's tree; validate reads it back — the same selector on both sides (a kind, an
app-owned module, the repo), and each selector names what follows it. **One profile per kind serves
both commands**, so adding a check to the profile is how scaffold and validate learn it at once — two
readers of one table cannot drift, two tables always will.

**Scaffold derives what it can and leaves the rest unfilled** rather than inventing a platform code,
an org name, a region. A placeholder is a state, not an error: a value that validates is a value you
ship, and `validate` is the half that names what you still owe.

## `workspace` — the folder your day runs in

`workspace` mints the folder, keeps its settings and plugins current, and reports what is open. It
needs no repository, so its commands are the one group a repository's `rules.md` does not list:
`spnutils help --json` names them. It does not turn the agent's own recording on or off, and it writes
nothing under `.spndevex/.debug/`: that folder is the plugin's. It writes the `workspace`
and `developer` nodes of `.spndevex/state.json` (and, 🔮 until it goes, the old shape's `workstreams` node) and never the plugin's `debug` or `presence`
nodes, and `workspace status` reads `debug.telemetry` for its recording line, or `.debug/switches.json`
where the file has no `debug` node yet, and writes nothing to the file.

**`workspace clock show` reads your clock, and `workspace clock set` writes the `developer` node and only that
node** (`RULE.DEVEX.UTILS.536` · GUIDE). `spnutils workspace clock show [--json]` prints your local time in the
timezone you set, your usual hours and whether now is inside them, and says so when no hours are set; it
reads only. `spnutils workspace clock set --timezone <iana> --hours <from>-<to>` writes the timezone and
the usual hours as `HH:MM-HH:MM`, a window across midnight allowed (`10:30-04:00`), and refuses an unknown
zone or a malformed hour with nothing written. The plugin's hooks read the node to tell a late night from
an afternoon, and the time of your last message is never kept there.

**`spnutils workspace init <code> --name "<Name>" [--github <org>]` is the one day-0 command, and the code
and the name are required on every run** (`RULE.DEVEX.UTILS.537` · MUST · skill:spn-devex/bootstrap). The
code is the prefix of the organization's repositories, three to eight lower-case letters, given once; the
name is how people read the organization's name. It makes or clones `<code>-infra`, `<code>-workspace` and
`<code>-devex`; `--github` only shares them, and a joiner whose facts differ from the organization node is
refused, naming both values. A partner runs it before opening a window, so they type it themselves.
**Each telemetry row names the work it was spent on, and the workspace construct states its line.** The
plugin, not `spnutils`, writes the rows: the recording switch, the row's shape, its tags and how they carry
forward are `RULE.DEVEX.WORKSPACE.185`, in the workspace construct. `spn-devex debug hooks show` prints the
time per check and per event, and `spn-devex debug cost show` prints the tokens spent for each workstream
and each part of the one you name, from the usage rows, which count each reply once, keyed by the message id. A window's cost
is read from this telemetry and never from a transcript (`RULE.DEVEX.AGENT.082` · MUST · skill:spn-devex/build).

**Workspace plumbing is the agent's own to resolve, and never a card** (`RULE.DEVEX.WORKSPACE.481` · MUST ·
skill:spn-devex/ideate). A stale checkout, tool output left uncommitted and a stash the agent names are the
agent's to fix, and it says in one line what it did. A helper never stashes: the window that coordinates does.

**The permission tiers the floor writes follow a rule of the delivery chapter.** A tier is declared on a
command or on a group of commands, and a plugin declares the tiers of its own command groups. The same
traversal that publishes `help` serves the tiers, so the commands an agent is offered and the commands a
tier classifies cannot disagree.

**There is no `spnutils` command for opening a workstream.** A workstream is records of the organization's
workstreams dataset, in its devex repository, and the DevEx plugin's `spn-devex workstream` commands open and
close it; `status` lists what is open and only reads.

**A site is never built, so no command group builds one** (`RULE.DEVEX.UTILS.546` · MUST · skill:spn-devex/build). A site is the viewer and its datasets: `data site add`, `data site page add`, `data site refresh` and `data validate` write and check a site's records in the `data` group, `infra artifacts deploy` and `rollback` move them to a level in `infra`, and the `repo` group holds repository-level change only. Locally the ingress serves each site and dataset from its checked folder, so nothing is served from a build. A derived site whose sources changed since its refresh is refused by `data validate`, naming `data site refresh <code>`.

## `repo` — the repository and its remote

`repo` means repository-level change — branches, protections, team access, agent wiring. Never the
**content** of code, tests or documents, which is `apps`'s.

**A `∗`-door command reads SPN manifests and nothing else — MUST.** Its wiring has three parts: the
core half (`spn.devex.repo.json`) reads no stack's file and always runs; the node inventory (`spn.apps.kind.json` /
`spn.infra.package.json`) is a per-world question, always run, keyed by the world rather than a stack; the
stack half runs only where the claim names that stack. A `∗`-door command reaching past those three
is broken rather than fussy.

## `data` — datasets and sites, refreshed and checked

**Authoring a dataset or a site is the `data` group's, never `repo`'s** (`RULE.DEVEX.UTILS.544` · MUST · skill:spn-devex/build). The `repo` group means repository-level change and never the content of code, tests or documents. `data dataset list|show|where|add|update|set --owner|activate|deactivate|export|import --into|remove --from|expose|snapshot|restore`, each taking `--in git|storage|service`, `data definition add|update|activate|deactivate`, `data field add|update|activate|deactivate`, `data record search|get|add|append|apply|move|fold|update|activate|deactivate` (`append <dataset> <record-type> --file <json|jsonl>` adds records to a LOG record type and refuses an id already held, writing nothing) and `data asset list|add|update|activate|deactivate` keep a repository's datasets in `data/datasets/` (`create` is named `add`). In the dataset service, `data definition edit <dataset> <definition> --remove-field <field> --map <level:grade>` takes fields out of a record type and `data definition upgrade <dataset>` stores older records at the current shape; `data publish <dataset>` releases a dataset the service holds. A dataset's `update` changes its name, description or reference date; `definition add --from-state <State>` writes the fields once from a contract State; a field's type never changes; an asset's id never changes; a command writes real values and needs the id, and a date relative to the reference date is written by `data record update` in the `ref` form, which keeps it as written and writes the stamps. A hand edit of a record's JSON is refused in every place, by the `record-write` hook and by the check. `data dataset add <code> --known <contract>` makes a dataset of exactly the record types of a known contract. A record and an asset are never deleted: each is taken out of use with `deactivate`. `data validate [code]` checks every dataset and site, or the one named: it reports everything the seam refuses, hand edits included, and writes a clean dataset's files back in their fixed form. A site is a dataset of the site contract: `data site add <code> --kind <site type> --main <dataset>` makes one in `data/sites/<code>/`, its settings in the new shape with `datasets.org` filled from the workspace, `data site page add <site> --kind <page type> --id <id> --title <title>` adds one page record, `data site record <code> --app <dir> --url <address>` saves what a running app's service answers, so a Surface site draws its screens and units with no service, `data site list` names the sites, and `data validate` reads what a site's type needs; `data site add` refuses a site type the repository's kind does not take.

**Every `data` command works on a dataset in any of its three places, and `--in git|storage|service` names the place outright** (`RULE.DEVEX.UTILS.545` · MUST · skill:spn-devex/build). Without `--in`, the command finds the dataset as a reader does, from the workspace's env lines, and `git` is this checkout's `data/`. A storage write uses the level's writer role, and a service write uses the dataset service's private API; `data dataset export`, `import --into git|storage|service` and `remove --from git|storage|service` move a dataset between places, and `expose <code> PUBLIC|PRIVATE` publishes its reads.

**spnutils carries the dataset service's client and derives where the service is from the estate.**

- **The client ships inside spnutils.** `@saasplane/client-datasets-api-ts` is a lockstep dependency of spnutils, released with Support, so installing spnutils installs it; nothing is fetched at run time.
- **`--in service` derives the base URL.** The dataset's code names its level (`spn-metrics` the organization, `spn-dmo-…` the demo platform), and the command reads that level's `DSETS` row from the estate repository: locally the private host `datasets.internal.lc-{domain}`, with `--cloud` `datasets.internal.{domain}` over the VPN; the public read host only reads. At the shared level `--workload np|prod` picks the copy, since a shared dataset's code is the platform's and never names the workload; at an environment `--env <code>`.
- **`--endpoint <url>` or `SPN_DATASETS_ENDPOINT` overrides it**, the flag before the variable. `GET /about` gives the version: a different major is refused, a different minor warned.
- **The CLI derives; a reader names.** An app or a site names the live dataset it reads in its own `envs/<env>.env`, as every reader does, and never asks the CLI.
- **No sign-in while the service is in development.** The private API and the console are gated by the private network alone (the VPN, `operatorCidrs` or the developer's machine); the level's sign-in, through `spnutils login`, is added before any cloud deploy.

**A site is never built, so no command group builds one** (`RULE.DEVEX.UTILS.546` · MUST · skill:spn-devex/build). A site is the viewer and its datasets: `data site add`, `data site page add`, `data site refresh [code] [--force]` (a Docs or Surface site's derived records, from the source its settings name) and `data validate` write and check a site's records in the `data` group, `infra artifacts deploy` and `rollback` move them to a level in `infra`, and the `repo` group holds repository-level change only. `data validate` refuses a derived site whose sources changed since its refresh, naming `data site refresh <code>`.

## `repo prove` — the one proving command

**`repo prove` is the one proving command of every world, and it conducts what exists and keeps no result of its own** (`RULE.DEVEX.UTILS.542` · MUST · skill:spn-devex/test). It reads the packages and the owed tiers from the repository's own manifests, asks the stack's toolchain its four questions, and calls `apps test`, `infra test`, the plugin suites and the book, dataset and artifacts checks for the files that lack a verdict. It replaces every hand-written run script. Its flags, its four report words and its run-file format are a published surface.

```text
spnutils repo prove [--base <ref>] [--tier <tier>] [--node <package>] [--id <behaviour>] [--suite <file>] [-t <case>] [--plan] [--run <name>] [--report] [--cold] [--runner --env <environment>] [--json]
spnutils repo prove show <commit>             what a commit holds in results, and any open key fault
spnutils repo prove push [--remote <name>] writes this machine's results for HEAD into your own note and pushes your own notes ref, and no other, to the remote (origin when none is named); pushing notes is your act, nothing else does it
spnutils repo prove seed --from <run> [--commit <sha>]    seeds the store from a run the packages already hold
spnutils repo prove prune [--keep <count>]    removes this machine's run reports past the newest 50; never verdicts or notes
```

`--tier`, `--node`, `--id` and `--suite` each pick whole files, so a file that passed counts later; `-t` filters by case, proves no file and writes no verdict. `--plan` prints what would run and what would be reused, and runs nothing. `--report` also keeps the run's two files on the machine, the last 50. `--runner --env` is the cloud runner's own way in, naming the environment it proves. Today it conducts `apps test` alone: 🔮 planned are `infra test`, the plugin suites and the book, dataset and artifacts checks. The cloud's store is 🔮 planned, and with it `show --cloud`, which reads that store; `prune` dropping the notes of commits no branch reaches is 🔮 planned too. `--cold` runs every owed file, reuses nothing and compares each outcome with the verdict held for the same key; a different outcome is a key fault, which stops releases until the key holds the missing input. A package and tier is reported as one of **ran**, **reused (unchanged inputs)**, **not affected** or **skipped (why)**.

**For tests, the contract, the stack's toolchain, spnutils and the plugins each have one job, and none does another's** (`RULE.DEVEX.UTILS.543` · MUST · skill:spn-devex/test). The contract holds the shape of a verdict and of a run record; the toolchain answers the four questions and writes the run's detail; spnutils recomputes keys, decides what to reuse, signs and stores the verdicts, writes a report when asked, and runs the push gate, the release check, `show`, `prune` and `seed`; the plugins' skills tell the agent to prove with `repo prove`, their hooks run the write loop and refuse a push that the gate refuses, and they store, sign and decide nothing.

Verdicts live in three places behind one interface: the machine's cache, the team's notes (`refs/notes/spn-proof/<login>`) and the cloud's store. A reader counts a verdict only on an exact key, a valid signature and a signer the repository's `allowed-signers` file lists, and a release never counts a teammate's.

## `apps` — the apps domain's nodes

The `gen <what>` chain is never hand-edited: validators are what the API enforces, symbols and labels are
what the agents read. `apps release` publishes every releasable project at one version, lockstep,
routed by each package's own scope; with `--local` the set goes to this machine's store and a consumer points its pins at it with `apps pins switch [<repo>[@version]] --to local|registry`, and `--candidate` publishes a release candidate. A dry run runs every tier and lists every failure. A tier whose exact
inputs a past green verdict covers is not run again unless `--run-gates` is given, and the tag names the run
behind each tier (`RULE.SUPPORT.APPS.228` · MUST · skill:spn-apps/implement). `infra release` answers the same way.

`apps surface <operation> [package]` finds where a design library and a stack's design system differ,
with no model reading either one. It is one command with an operation, as `migrate` is, so the tool
adds no group. The operations are `construct`, `snapshot`, `library`, `gaps`, `accepted`, `figma`, `status`
and `review` (`review [urls...] [--site <code>]` reads running pages against their page kind and design language, and exits non-zero on a fail; run it before a page is given for review),
and the options of the others are `--level`, `--unit`, `--file`, `--book` and `--out`. `construct` writes the CONSTRUCT
snapshot, what the library must draw, from the book, and `figma` writes the Figma library plugin into `spndesk/figma/plugin/`. For `construct`, `--book` names the book's folder, and `--out` writes
the same snapshot to a second file as well, such as the copy a plugin carries. `snapshot <package>` writes a
stack's snapshot from its code. `library` takes in the inventory of one library file that the agent prepared elsewhere, and writes
the library's snapshot when the inventories of all five are held. `gaps <package>` compares the two
snapshots and writes the gaps, with `rulesApplied` and `accepted`, and a view of one line for each gap.
`accepted <package>` takes in the differences that have been looked at and accepted, and the next `gaps`
leaves them out and counts them. `status` says what is on the machine and what is missing, and writes
nothing. `library` and `accepted` check the file they take in and copy it into place, and refuse by name
a file that fails the check, writing nothing. Only `snapshot` is realized by the stack's adapter;
the others never read a stack's code, so they need no stack. The tool never writes into a repository by itself. The one file it writes
outside its folder is the CONSTRUCT snapshot's second copy, at the path `construct --out` names: that
snapshot is written from the book alone and holds nothing of the machine, so it is the one a repository may
carry, and it differs on every run because it holds when the book was read. In Figma it does one thing: it
reads a library file with the developer's read-only token, and it changes nothing there. Every other file is
under `~/.saasplane/state/surface/`, in folders that say who writes there, and none enters a repository.

**`spnutils` never reads or writes a document** (`RULE.DEVEX.UTILS.071` · MUST · check:behaviour-proof). `apps test <tier> <run>
<package>` runs a tier and writes that run's file, `tests/.output/<tier>/runs/<run>.json`, and nothing
else; `infra test <run> [package]` does the same for the estate. **The caller names every run, and the
name is required**: build one while you work, such as `full-1001`, and give every tier of one sitting
the same name. A reused name replaces that one file, and each tier keeps its 20 newest. A run given
`--phase <phase>` writes `<run>.<phase>.json`, so one name never overwrites itself across phases, and the 20
newest count every file in the tier's folder. What that run
means for the documents is the agent's own work, through plugin scripts:
`spn-devex behaviours stamp write <run> <repo>` reads only that run's files and writes `Status` and
`Updated at` as `<time> · <run>`, and coverage and the reports read the stamped rows only. The run's
name is a label, and nothing checks a row against its run file after the stamp.

## `infra` — the estate

Layer nouns are the vocabulary: `ground` (cloud only) · `organization` · `platform` · `environment` · `app`, and in the cloud alone
`deployments`, which a person may plan and read and only the pipeline's identity applies, by image digest. **There is no
whole-estate command**, because *all layers* of an unstated subject is a context nothing can resolve.

**A command names its platform as an argument, always and first — never through the environment**
(`RULE.DEVEX.UTILS.072` · MUST · skill:spn-devex/build). Every platform-scoped command takes `<spc>` straight after its verb:
`infra platform <verb> <spc>`, `infra environment <verb> <spc> <env>`, and the same for `config`,
`show`, `logs tail`, `web` and `domain up|down`. Locally, `infra platform up|down` also takes `--space <code>` or `--module <code>` to act on that one group alone (🔮 planned for `status`); `down` names the apps that would lose it and refuses a module an app still uses unless `--force`. The organization layer takes none, because a repository
has at most one organization. In an apps repository the `<spc>` is checked against the
`spn.devex.repo.json` pin, and one that differs is refused. No environment entry selects a platform.

**Every provisioning run names its mode, and there is no default.** `up`/`down` take exactly one of
`--plan`/`--apply` (or the flag pair the local form uses); naming neither or both is refused. A
command that plans when you forget a flag is a command doing another command's job. A rehearsal
reaches no account; a cloud apply also takes `--approve` and refuses by name when it cannot reach the
account the estate **declared** — nothing in the driver names a vendor.

**A machine console is started when asked and stopped when told:** `infra console up|down|refresh <console> [spc] [env]`. `queue` is the
one Kafka UI, `spnutils-queue-console`, showing every running world's broker as a cluster at its `{world}-queue-console` host;
`storage` says where the storage console answers.

## `login` and `help`

A person needs GitHub alone to sign in. `login` is the registry sign-in, run only where a registry token is missing or
expired: a cloud session plus a short-lived token per registry endpoint, started through the sign-in portal the
organization declaration holds, `providers.cloud.signIn`. `help`
lists every runnable command, and `--json` gives each one as data: its path, intent, signature,
arguments and options. `-v` prints this build and the standards range it implements.

`login` records who signs here from GitHub and the signing key, reaches the cloud only where a registry
token is missing or expired, and writes no GitHub token: you act on GitHub as yourself, through `gh auth login`.
Every installed tool answers `help` from the **assembled program**, never from
source text, so an approximation cannot sneak in as a reading of the code.

## The derivation laws

**Nothing contextual is typed.** The stack comes from the repository's claim, the estate from its
pins or tree, the registry and package scope from the declared organization, the target node from
the folder you stand in. A flag may override; naming neither refuses by name, and a silent default
never exists.

**A mutation is reviewable or it does not exist.** Pins bump by editing a manifest — the one-line
diff is the whole review. A second stack changes no command: the groups are the platform's
vocabulary, stack adapters are its realizations. Only `apps` dispatches through a stack's adapter;
`workspace`, `repo` and `infra` are the same commands in every stack (`RULE.DEVEX.UTILS.004` · MUST · skill:spn-devex/build).

## The saasplane env — `~/.spnenv`

The second machine path, holding your own values, sitting **outside** `~/.saasplane` on purpose — a
routine `rm -rf ~/.saasplane/*` is an allowed reset, and your typed credentials are the one thing on
the machine nobody can regenerate. Five regions, one writer each, read top to bottom:

| # | Region | Writer | Holds |
| --- | --- | --- | --- |
| 1 | `producer` | derived | what only a producer workspace has, `SPN_DEVEX_AGENT_WORKSPACE` — absent from a partner's file |
| 2 | `devex` | `spnutils` writes each key once, when missing; you supply the value | the DevEx tooling's token, `SPN_DEVEX_AGENT_FIGMA_TOKEN`; the GitHub commands use your own `gh` sign-in |
| 3 | `managed` | derived | the local dev CA block, the module-facts pattern |
| 4 | `dev` | **you, entirely** | your own keys — no run writes between these markers |
| 5 | `keep` | agent writes the key, you supply the value | every key a piece of built work needs |

A partner's file starts at `devex`. The saasplane env holds only what a partner or a builder configures, so a
variable only a test sets never reaches it. `spnutils` provisions the shape and derives no key from
a declaration; it reads a token through the saasplane env's reader, where a value exported for the run wins
and the saasplane env answers otherwise. A value is never
printed and never logged — a run reports a key name and whether it is set, nothing more.

**You read it through `spnutils workspace env show`, and write a value that is not secret through `env set`, never by opening the file** (`RULE.DEVEX.UTILS.088` · MUST · check:saasplane-env):

```text
spnutils workspace env show [--json]
    Read the saasplane env without opening it: a value nobody typed prints whole, a value that
    is only a ${VAR} reference prints as written, and every typed value shows as set or unset.
spnutils workspace env set <key> [--value <value>]
    Write a key into the keep region: empty as a secret is, or with a value that is not secret.
    Refused for a key that the producer, managed, devex or dev region holds.
```

`show` prints by region. The `producer` and `managed` regions hold nothing anyone typed, so their values print whole, and a `${VAR}` reference prints as written and is never resolved. Every typed value, in `devex`, `dev` or `keep`, shows as set or unset whatever its key is called, so the command never prints a secret and never has to guess which key holds one. `set` writes only the `keep` region and refuses a key that `producer`, `managed`, `devex` or `dev` holds. You type a secret in your own editor, and no command prompts for one.

**A change that adds, renames or removes a key an app reads makes the same change in the keep region, in that change** (`RULE.DEVEX.UTILS.548` · MUST · check:env-keys). Add with `spnutils workspace env set <key>` (empty, as a secret is, or `--value <v>` where it is derived and not secret), rename with `env rename`, remove with `env delete`; an empty set never empties a key the region holds. Then name the keys still unset, by name and app, in one **Needs you** line, and never hand the developer a list of keys or a command. `spnutils workspace env check` names each required key missing or unset and each keep key no app reads, by app, and `workspace status` counts them.

## The two machine paths under `~/.saasplane`

The machine home is `~/.saasplane/`, made by `spnutils workspace init` with three folders, divided by what
deleting one costs. Everything the local realization writes is addressed by coordinate — the organization
alone at organization level, organization and platform together at platform level — so two platforms share
one laptop without evicting each other's registration. The exceptions are the genuinely machine-singleton
pieces: the trust root and the shared `:443` proxy, each named for the machine and never for an
organization. Everything under `cache/` may be deleted at any time at the cost of recomputing it.

**What you have there, by top-level folder.** Read this before you look for any of it in source.

| Path under `~/.saasplane` | Holds |
| --- | --- |
| `state/` | what is kept: the local estate, the machine store, the surface comparison, the browser profile, each plugin's own state; deleting it is a reset |
| `cache/` | what can be fetched or computed again; deleting it costs only time |
| `run/` | one record and one log for each server `apps dev` or `start` started on this machine, removed when the server is gone |

**Inside `state/`.**

| Path under `~/.saasplane/state` | Holds |
| --- | --- |
| `infra/certs/` | the machine's trust root, and each platform's certificates under `{org}/{spc}/` |
| `infra/ingress/` | the shared proxy and the machine resolver: compose file, `nginx/conf.d/` with a vhost for each registered app |
| `infra/platforms/{org}/{spc}/` | the rendered platform stack, its app registry, its routes, its spaces and its modules |
| `infra/estate/{org}/{spc}/` | resolved state, and the engine's working data for each layer |
| `store/{org}/{kind}/{name}/{version}/` | the machine store, one folder for each local release, an estate package as kind `estate` (`RULE.DEVEX.UTILS.547` · MUST · skill:spn-devex/build) |
| `infra/engine/` | the engine's working folder |
| `surface/` | the design comparison: the library's inventories and snapshot, and for each package its snapshot, its gaps and its accepted differences, as the delivery library states |
| `browser/chrome/` | the automation browser profile: the machine's own, and deliberately not the developer's Chrome |
| `plugins/{plugin}/` | what one plugin keeps, if it keeps anything |

**Inside `cache/`.** `verdicts/` holds the machine's verdicts, one for each test file proven, `opentofu-providers/` the engine's
providers, and `plugins/{plugin}/` what one plugin caches; the DevEx plugin keeps its corpus at
`plugins/spn-devex/corpus/`.

**Each tool writes only its own rooms** (`RULE.DEVEX.UTILS.076` · MUST · check:split-plan). A tool that needs data from another tool's
room asks that tool's command for it and never reads the folder. The one exception is the browser profile,
which the agent drives as a running program.

**A hook never runs `spnutils`, and no file sits between them**; only `workstream close` runs it, to sweep the store and remove the worktrees. A plugin script asks one shared module of the
plugin for the folder it needs under `~/.saasplane/`. Where the folder is missing, the script stops with one
line that names the `spnutils` command that makes it, and a hook says nothing: the corpus cache names
`spnutils workspace init`; `docs page look` does not stop, prints that the browser profile is missing and names
`spnutils infra organization up --apply`; the stop event stays silent.

**The tool's home folder is the tool's own** (`RULE.DEVEX.UTILS.075` · MUST · skill:spn-devex/build). A developer and an agent are
never asked to add or change a file in `~/.saasplane`. What the tool needs from outside is taken in by a
command, which checks the file and copies it into place, so a file is prepared elsewhere and never left
in the folder by hand. A file written for a person to pick up goes the other way, into the desk,
`spndesk/` at the workspace root, and never into the home.

**The browser profile is yours to drive, and the developer's Chrome never is.** Chrome refuses
automation on a person's default profile, so `infra organization up` provisions this separate one. It
holds live credentials for real accounts: never commit it, copy it or print from it.

**Look at a page you built before you hand it over, through one action of the plugin, and never through
a repository** (`RULE.DEVEX.UTILS.074` · MUST · check:command-shape). The action is `spn-devex docs page look <page>`. It loads the page
from disk in this profile, in light and in dark, with the global Playwright, and reports what the browser
computed: failed requests, console errors, sideways scroll, and a screenshot. It reports *not checked*
where no browser is installed. A partner holds the plugin and `spnutils`, and no application repository
does, so never write a script inside the repository you stand in to do it. Starting Chrome by hand with
a profile of your own hangs. Open a published page only when the developer asks.

## What this ref leaves to the book

Every command's exact signature is `help`'s, and the repository's `rules.md` lists the ones used
there. The reasoning behind each command lives in the capability chapter this ref restates — read
that when a command refuses you and the sentence alone is not enough. The judgment layer's own shape (this agent, its skills, its lenses) is a different chapter,
[Agent Plugins](../agent/plugins.md).
