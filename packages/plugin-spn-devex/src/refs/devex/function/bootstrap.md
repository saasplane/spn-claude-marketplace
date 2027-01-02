<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/02-constructs/01-devex/01-lifecycle/00-bootstrap.md",
        "seen": "cd455650"
      },
      {
        "path": "spn-foundation/docs/02-constructs/04-launchpad/01-control-plane.md",
        "section": "Partner estate",
        "seen": "be0b45bf"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/01-lifecycle/00-bootstrap.md",
        "seen": "89940a31"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/04-utils/01-spnutils/01-utils.md",
        "seen": "aca95def"
      }
    ]
  }
}
-->

# Bootstrap — Empty Folder to First Feature

**Source of truth:** the foundation's `02-constructs/01-devex/01-lifecycle/00-bootstrap.md` and `04-capabilities/01-devex/01-lifecycle/00-bootstrap.md` for the stage, the foundation's guide site (`data/sites/spn-foundation-guides-site/`) for the walk itself, and `04-capabilities/01-devex/04-utils/01-spnutils/01-utils.md` for `workspace init`. This file restates them for use inside a wired workspace and adds nothing; where the two disagree, the book wins and this file is regenerated.

Follow this walk from an empty folder to one sample platform answering on the laptop, then a first feature in flight. Every step names the command or skill that carries it; statuses are honest — ✅ runs today, 🚧 the step works but by hand, or with the agent improvising more than it should. No cloud account is needed: AWS is only for standing environments in the cloud, and that walk comes later.

## The door, the ground, the foundation, the joining path

**Getting started and bootstrap are one journey.** The person does the install (the container runtime, node, `gh` and `spnutils`, signed in to GitHub and the registry), runs `spnutils workspace init <code> --name "<Name>"` in an empty folder, opens VS Code with Claude Code there, and talks with the agent. From then on every skill and every `spnutils` command is the agent's; the walk below is what the agent runs, never a list the person types.

- **The door has three paths, and only two create anything** (`RULE.DEVEX.FUNCTION.105` · MUST · skill:spn-devex/bootstrap). *Start a new platform* writes the organization workstream; *join an existing platform* takes the joining path; *just look around* creates nothing.
- **The ground is checked, never decided** (`RULE.DEVEX.FUNCTION.106` · MUST · skill:spn-devex/bootstrap). The accounts and sign-ins no tool can create — the toolchain, the GitHub organization and sign-in, the registry sign-in, the domain and its zone, the mail records, the cloud account with Organizations, the quota case and the identity seat, and the provider keys — are the ground, each with its already-done check and what it blocks (the first build, or the cloud walk), checked when the work first needs each one. The organization and a product's shape need Node and `spnutils` only; Docker, keys and the local stack are checked at the first build. An item is Done only when its check passes, and a cloud read runs only on the developer's approval at that step. The steps M1 to M5 of the manual minimum are its cloud items.
- **The cloud is the partner's own, and Launchpad hosts none of it.** Launchpad never vends or manages a partner's AWS account; the estate lives only in the partner's own AWS account, through a role they grant, with approval for each apply. There is no vended or managed-account mode. Before AWS is connected, work runs with no cloud: the bootstrap pages and the runner's local estate.
- **A new platform starts short, and the partner plans the rest** (`RULE.DEVEX.FUNCTION.108` · MUST · skill:spn-devex/bootstrap) and (`RULE.DEVEX.AGENT.193` · MUST · skill:spn-devex/bootstrap). After a few chat questions (the path, who it is for, the product in one sentence) the first workstream, 001, the organization and its first product, is written from bootstrap's layout data, and the second, 002, that product's first build, is written from the same data when the partner takes it. The agent suggests each next workstream and never lays the whole foundation out ahead of the answers.
  - **001, the organization and its first product, is always made.** It holds the industry brief, the organization's purpose, people, functions, teams and measures, the map of products with each one's lead repository and owning team, the first product's purpose, people, journeys, goals and domains, the organization's estate, and the design language. It is a conversation and needs no Docker, no key and no cloud account. Its last act, after the read-back and the founder's yes, makes the first product's repository with its concept and its docs and no code yet. It leaves that repository, the workspace repository's docs, the infra repository declaring the organization layer without standing it up, and the Workspace docs site opening on its Concept page.
  - **002 is that product's first build.** It reads the product's repository first, asks nothing it answers and names each gap once, then scaffolds and builds the contract and the units, the platform and its first module, the first environment and the first screens; Docker and the keys are checked there, the dataset is swapped for the service behind the same client, and release 0.1 feeds the Changelog, the Guides and the Reports.
  - **The service waits on the gate** (`RULE.DEVEX.FUNCTION.147` · MUST · skill:spn-devex/bootstrap). The first build writes the contract, then the pages in real units on a dataset checked against it; a person finishes each journey in those units, and only then is the service built behind the same client.
  - **Each is a record.** `workspace init` makes the workstreams dataset `<org>-workstreams` in the devex repository, empty, and opening 001 writes its first record. Each part of the layout data is a page of the workstream, under the domain it belongs to.
  - **Three codes, each asked by its own name.** The organization's, three to eight lower-case letters, at `workspace init`; the platform's, exactly three letters, with the map of products; a partner's module's, exactly four, with the domains.
  - **Each workstream takes its own part of the layout data**, which is `refs/devex/workspace/foundation-layout.json`; `spn-devex workstream layout` writes and keeps it (`refs/devex/workspace/workstream.md` § Written from a layout). A module's states, contract, schema and journeys are decided when that module's product is shaped.
  - **Sites are declared as they are meant to be.** The agent writes each site's estate row with the exposure it will keep, public for a customer-facing site and private for the team's, and nothing is reachable until the cloud apply pushes it (`RULE.DEVEX.WORKSPACE.781` · MUST · skill:spn-devex/build). A site appears when its facts exist. At beta the agent proposes opening the customer-facing sites, with sign-up closed until the partner decides otherwise, and they open on the partner's yes.
  - **The brand is asked in the organization's workstream**, and every answer may be *not yet*.
- **Each web app's surface categories are named** (`RULE.DEVEX.FUNCTION.109` · MUST · skill:spn-devex/bootstrap), `MARKETING`, `RESOURCES`, `MARKETPLACE`, `DASHBOARD` or `PORTAL`, and never only `SITE` or `APP`. They are read from the person the app is for, which the first questions already ask, so no new question is asked at day 0; the scaffold writes the app's `spn.surface.json` naming the partner's language, and its `src/spn.surface.app.json` with a theme for each category, the app's own and never written from the language.
- **The joining path asks one question, where the team lives** (`RULE.DEVEX.FUNCTION.107` · MUST · skill:spn-devex/bootstrap), then mints the workspace, clones and wires the repositories the estate declares, walks the sign-ins and the team's keys, runs the stack from the pinned versions, and closes on an onboarding read at the newcomer's first task. It asks no estate question and creates nothing beyond the local workspace.

**`spnutils workspace init <code> --name "<Name>" [--github <org>]` takes a code and a name on every run, and `--github` only to share** (`RULE.DEVEX.UTILS.537` · MUST · skill:spn-devex/bootstrap). It makes or clones the three repositories every organization has, infra, workspace and devex, and refuses a joiner whose facts differ from the organization node. Without `--github` the repositories stay on this machine and it says so on its first line. Bootstrap also writes the organization's Compass, the page that links every address the organization has, and each product's Compass appears with the product.

**Before step 1, the machine**, in the order one thing depends on the next: **node** at the version
the repositories pin, a version manager that reads that pin (`fnm` or `nvm`), **pnpm**, **OpenTofu**
(`tofu`, never `terraform` — every infra node is OpenTofu, and its tests plan with `tofu test`),
**`jq`** — an infra node's contract cases read its declaration with it — a **container runtime** —
the local estate is real containers rather than mocks — then a **browser**, **VS Code with the Claude
extension**, and the CLI last, **because it is what turns the rest on**: step 2 is `workspace init <code> --name "<Name>"`,
which wires the agent to the versions actually installed, so whatever is on the machine when the CLI
arrives is what the agent gets. **`tofu -v` reporting OpenTofu, `jq --version` answering and
`spnutils --version` answering are the whole test**, and if all three do, the machine is ready.

**Before step 1, the accounts and tokens.** A **GitHub organization** is needed only to share: the repositories stay on
the machine without one. It must exist before `repo create` runs, and the organization node's `providers.scm.org` names it. With it goes **your own GitHub sign-in**, `gh auth login` with two-factor on. `repo create`, `repo promote` and `repo backmerge` use that sign-in; `spnutils` keeps no GitHub token, and the old `SPN_DEVEX_AGENT_GITHUB_TOKEN` is read by nothing. **Read access to the `@saasplane` packages' registry** is granted, not public: ask SaaS Plane for it. A Figma token is
needed only to work on the design library.

**The version is not written here**, because a number in prose goes out of date the first time
somebody bumps it. `.nvmrc` and the `engines` field carry it, and a version manager reads the file.

**The browser is `npm install -g playwright` then `npx playwright install chromium`**, and it goes in
before the CLI: it serves the checks that render a page rather than reading its source. Those report
*not checked* on a machine without it, so an install that skipped it still works. **The browser you
install here is for the rendering checks, not for automation**: `spnutils` provisions its own Chrome
under `~/.saasplane/state/browser/chrome`, because Chrome refuses automation on the default one, and you
install nothing for that.

**Part 1 · Your workspace**

| # | Step | Where | Runs | Status |
| --- | --- | --- | --- | --- |
| 1 | Install the CLI | Terminal | `npm install -g @saasplane/utility-ts` | ✅ |
| 2 | Mint the workspace and name it — marketplace, plugin union, permission tiers, `~/.spnenv`, `.spndevex/` with its `state.json`; every repository inside wired, and the infra, workspace and devex repositories made or cloned. The code and the name are required on every run; the code is three to eight lower-case letters, given once, and the name is how people read the organization's name | Terminal | `spnutils workspace init <code> --name "<Name>" [--github <org>]` | ✅ |
| 3 | Open the folder in VS Code and Claude | Terminal · Claude in VS Code | `code .` | ✅ |
| 4 | Read the orientation, and sign in to GitHub with `gh auth login` if it shows you signed out | Terminal | `spnutils workspace status` | ✅ |

The orientation ends with a telemetry line, printed only while the `debug` node's `telemetry` is `true`, and `status` writes nothing to the file. The plugin, not `spnutils`, writes the telemetry rows: `spn-devex debug hooks show` prints the time per check and per event, and `spn-devex debug cost show` prints the tokens spent per workstream, per arc and per part.

**Part 2 · 001, your organization and first product** (a conversation)

| # | Step | Where | Runs | Status |
| --- | --- | --- | --- | --- |
| 5 | Open 001 and write its pages from the layout data, then answer them one question at a time | Claude in VS Code | the `bootstrap` skill | 🚧 |
| 6 | Read every answer back, with the product's repository name and what stays open, and say yes | Claude in VS Code | `spn-devex workstream layout check 1` | ✅ |
| 7 | Make the first product's repository on this machine, with no package and no app | Terminal, led by the agent | `mkdir <org>-<product>-ts` · `git init -b develop` · `spnutils apps scaffold repo --stack <stack> --organization <path to the organization node> --name "<Product>"` | ✅ |
| 8 | Write its purpose pages, a page for each domain, the planned behaviours and the concept's last three sections, then make the rest of the concept from them and wire the repository | Claude in VS Code | `spnutils repo docs concept` · `spnutils repo agent-sync` | ✅ |

**Part 3 · 002, the first build** (the product's repository, and the infra repository)

| # | Step | Where | Runs | Status |
| --- | --- | --- | --- | --- |
| 9 | Read the product's repository, ask nothing it answers, and name each gap once | Claude in VS Code | the `bootstrap` skill | 🚧 |
| 10 | Declare the platform in the infra repository; `--product` also writes it as `infra.platform` in the product's `spn.devex.repo.json` | Terminal, led by the agent | `spnutils infra scaffold platform <spc> --name "<Platform>" --ports <first> --product ../<org>-<product>-ts` | 🚧 |
| 11 | Scaffold the first module with its contract, its web module, then each web app the concept names, on a dataset checked against the contract | Claude in VS Code (asks) · Terminal (runs) | the `new` skill → `spnutils apps scaffold kind <kind>` · `spnutils data dataset add <code>` | 🚧 |
| 12 | Finish each journey in the running pages, which is the gate, then scaffold the service that mounts the module | Claude in VS Code | `spnutils apps scaffold kind app-server` | 🚧 |
| 13 | Fill what the estate needs, the legal name and country, the cloud and its home region, the platform's domain and its owner, then validate | Claude in VS Code · Terminal | `spnutils infra validate` | ✅ |
| 14 | Provision the provider keys, since the first run fails fast when a provider's type or key is missing (storage, email and SMS are required, and they seed the provider rows once): the agent writes each key with `spnutils workspace env set <key>`, empty for a secret, and names the keys still unset in one Needs you line; the developer types only the values (`RULE.DEVEX.UTILS.548` · MUST · check:env-keys); confirm by name with `spnutils workspace env check`, never by value | Claude in VS Code · Terminal | `spnutils workspace status` | 🚧 |
| 15 | Bring the organization up, the machine's trust bootstrap, then the platform | Terminal | `spnutils infra organization up --apply` · `spnutils infra platform up <spc> --apply` | ✅ |
| 16 | Register each app | Terminal, led by the agent | `spnutils infra app up <package>` | ✅ |
| 17 | Run it, and say what should be seen — each app on `https://{label}.{local domain}` (label: the app row's `subdomains` entry; domain: `providers.local.domains.platform.domain`, `lc-spndemo.app` for the sample `dmo`), served on 443 with nothing added to `/etc/hosts`; the first sign-in at `https://identity.{local domain}/login`, landing on the identity dashboard; an empty console | Claude in VS Code | the `run` skill | 🚧 |

**When you share it.** Create the GitHub organization, name it in the organization node's `providers.scm.org`, then `spnutils repo create <name>` from inside each repository's folder, add `origin` and push. Before that, release the two estate packages with `spnutils infra release <package>`, organization first, and pin them by version: a path or a local version is never pushed.

**Part 4 · Your first feature**

| # | Step | Where | Runs | Status |
| --- | --- | --- | --- | --- |
| 18 | First feature — design, build, prove | Claude in VS Code | the `ideate` skill → the `implement` skill → the `verify` skill | 🚧 |

**Then**

| Step | Where | Runs | Status |
| --- | --- | --- | --- |
| After an upgrade, refresh the wiring | Terminal | `spnutils workspace agent-sync` | ✅ |

The walk ends on the laptop. What an AWS account adds is a separate walk, after this one.

Three things worth knowing on day one:

- **The agent arrives equipped.** After step 2 it holds the persona, the skills, and rules matched to what is actually installed. It reads contract surfaces on demand instead of remembering them.
- **Docs are not paperwork after the fact** — planning *produces* rows in the owning module's `docs/03-behaviors/README.md`; building flips their statuses. There is never a second record to reconcile.
- **A full platform runs on your machine** — not a mock; the same manifests that drive your laptop will drive the cloud.

## The pages you write, and where their shapes come from

**You do not have the foundation book, and you do not need it.** The shapes every repository uses
ship with these plugins, beside this file:

| What you are writing | Its shape |
| --- | --- |
| an approach page, to argue a piece of work | `spn-devex workstream open` writes it; any other hand page starts from `spn-devex docs page add <arc\|page> <path>` |
| a question you cannot answer alone | [`refs/devex/workspace/docs/decision-cards.md`](../workspace/docs/decision-cards.md) — it is a card, and a card is `div.open` wrapping an `h4` whose id is its number |
| a construct, a domain face, an overview | [`refs/devex/workspace/docs/doc-sets.md`](../workspace/docs/doc-sets.md) |
| the markdown and figures inside any of them | [`refs/devex/workspace/docs/blocks.md` and `refs/devex/workspace/docs/figures.md`](../workspace/docs/blocks.md) |

**Start the page with its command rather than writing it from memory.** The command's skeleton carries the section order
and the furniture every check reads, and a page assembled by hand is a page that passes review
and fails a gate.

**If a shape you need is not here, that is a defect in these plugins and not a licence to invent
one.** Say so, and it gets restated — the book owns the rule, and this ref set is how it reaches you.

## The local stack, and what is destructive

### The thing to unlearn

**Infrastructure usually appears twice** — a set of local scripts that work on the machine they were written on, and a cloud setup that resembles them. The two then drift, and the drift is only discovered by a deploy that fails.

**Here a local environment is not a developer convenience with its own rules.** It is the same declaration a cloud renders, rendered somewhere else. That is what makes local worth trusting: what you prove on a laptop is a claim about the declaration, not about the laptop.

### The rules

**Everything is read, and nothing is assumed.** Every provider-assigned value is discovered by the tool holding the credential and recorded as resolved state. A value typed into a file is a value that will be wrong for the next estate.

**A hosted vendor is a module, never a command of its own.** Adding a vendor adds a module; it does not add a verb. A command surface that grows per vendor is one nobody can learn.

**An unimplemented layer is absent, never stubbed.** A stub answers, so you learn what you were relying on only when the real run refuses you.

**The local stack keeps one domain for each app and one database, and a workstream resets and migrates it rather than registering a second host or database** (`RULE.DEVEX.FUNCTION.080` · MUST · skill:spn-devex/bootstrap). A second host or database is a shape no declaration describes, so a test that passes against it proves nothing about the estate.

**Diagnose down the layers, never across the symptoms.** A higher layer failing usually means a lower one is not up. Chasing the symptom where it appeared is how an afternoon disappears.

### What is destructive, and what that obliges

**`up` and `down` each take exactly one of `--plan` or `--apply`, and there is no default.** A command that plans when you forget a flag is a command doing another command's job, and a default would decide the direction of the mistake for you.

**A teardown runs only on an explicit instruction**, never as an inferred step toward something else. In alpha a local reset, a bring up and a bring down are the agent's call, and the named target and the known-good code still hold.

**A cloud mutation is never implicit.** Showing a plan reaches no account and changes nothing; performing one in a cloud takes an explicit approval. In alpha an apply, a cloud reset or teardown, and a push to spn-infra's main wait for the developer's approval, asked each time.

**Estate caution stands everywhere.** Cloud mutation goes through the CLI's own doors. `tofu apply` and `tofu destroy` are never hand-run.
