<!-- spn:doc
{"id":"spn-infra-capabilities-estate-skills","variant":"capability","title":"Skills in spn-infra","lenses":["INFRA","ARCHITECT"],"status":"DONE","realizes":["estate-skills"],"description":"The skills an estate repository answers to — standing a node up, declaring what the estate is, reading a plan before it is approved, running a layer, proving…","summary":"The skills an estate repository answers to — standing a node up, declaring what the estate is, reading a plan before it is approved, running a layer, proving it, and publishing a package — none of which mutates a cloud","keywords":["skill","declare","plan-review","module-author","release","estate"]}
-->

# Skills in spn-infra

`For: DevOps / SRE · Architect` · `Status: ✅ DONE` · `Realizes: Skills`

The folders under `packages/plugin-spn-infra/src/skills/` are `new`, `implement`, `review`, `run`, `verify` and `release`. They are the words the apps domain reads, so a partner working in both learns one set of names. Each holds one `SKILL.md` and none divides into steps. They realize the `infra` command group's layer model for an estate repository, and they share one boundary that is stated in each of them. **No skill here mutates a cloud.** Each names the command that does, and the estate caution — cloud mutation passes only through the tool's own doors — is restated rather than worked around.

## Where

| Part of the construct | Lives in | What it is |
| --- | --- | --- |
| Standing a node up | `packages/plugin-spn-infra/src/skills/new/SKILL.md` | which node type, where it goes, and what its manifest must carry |
| What the estate is | `packages/plugin-spn-infra/src/skills/implement/SKILL.md` | locating the node, then an environment, a grant row, a module row, a region, a schema, a size, a hosting, a trigger |
| Reading a plan | `packages/plugin-spn-infra/src/skills/review/SKILL.md` | what a plan must name and what it must never contain, before any approval, and a declaration read as one line per choice |
| Running a layer | `packages/plugin-spn-infra/src/skills/run/SKILL.md` | bringing a layer up or down, and reading what is standing |
| Proving it | `packages/plugin-spn-infra/src/skills/verify/SKILL.md` | what the validate and test commands prove, and what a green run does not |
| Authoring a module | `packages/plugin-spn-infra/src/skills/implement/SKILL.md` | scaffold, renderings, the path locator, proving, releasing, the pin flip |
| Publishing | `packages/plugin-spn-infra/src/skills/release/SKILL.md` | the version edit, the release command, the registry pair or the machine store |
| The vocabulary they use | `packages/plugin-spn-infra/src/refs/support/infra/` | the manifests, the layers and doors, the naming grammar, and the laws |

## Follows the pattern

- The frontmatter, the matching and the description that is matched — [The Skill](../../../02-constructs/01-devex/04-skills.md)
- The stack-agnostic skills these realize — [Skills in spn-devex](../../01-devex/plugin-spn-devex/04-skills.md)

## Special handling

### Declaring is a manifest edit, reviewed line by line

**Why** — *a change to what the estate is should read as one line per choice*. A diff that mixes rendered output with declared intent hides the decision inside the consequence.
**What** — `implement` locates the node and changes the manifest; `verify` validates it; `review` shows the diff in that shape. Authoring a new module package and publishing one are explicitly not this skill.
**How** — the description names both neighbours so the wrong ask lands in the right skill. `packages/plugin-spn-infra/src/skills/implement/SKILL.md`.

### A plan is read before anything is approved

**Why** — *approval is the last moment a wrong rendering is cheap*. After it, the estate has changed and the question becomes a repair.
**What** — `review` states what a plan output must name and what it must never contain, and it also answers the narrower question of whether a declaration change rendered exactly what was intended and nothing more.
**How** — it is convened before any approval flag is passed, never after. `packages/plugin-spn-infra/src/skills/review/SKILL.md`.

### Authoring a module names what is not a module

**Why** — *a vendor reached over the network is application configuration behind a support seam*, and the estate never sees it. Treating one as a module builds infrastructure for something that does not exist.
**What** — `implement` also covers a lifecycle plug-in the platform actually runs — a vendor you host, a warehouse, a search engine — and its description rules out the networked vendor case in the sentence a session matches against.
**How** — it walks the whole path in one skill, from scaffold to the pin flip that points a consumer at the published version. `packages/plugin-spn-infra/src/skills/implement/SKILL.md`.

### The version is a reviewed edit, and the release command does the rest

**Why** — *a version somebody typed into a build script is a second place the number lives*. The package manifest is the one place.
**What** — `release` bumps the version field in the package manifest as a reviewed edit, then runs the release command. Publishing goes to the organization's registry pair, or stages into the machine store when asked to stay local.
**How** — the skill also covers repointing a bespoke build script or workflow at the release command, so the second place stops existing. `packages/plugin-spn-infra/src/skills/release/SKILL.md`.

### A platform-scoped command names its platform first

**Why** — *an argument's position is part of its grammar*, and a session copying a command from one skill into another carries the order along with the words (`RULE.DEVEX.UTILS.072`).
**What** — every command naming a platform puts `<spc>` straight after the verb, and `<env>` after that where the layer is the environment. The organization layer takes neither, because a repository has at most one organization, and in an apps repository the `<spc>` given is checked against the `sprepo.json` pin.
**How** — `run`, `review`, `verify` and `release` all spell it the same way: `infra platform up <spc> --plan`, `infra environment up <spc> <env> --cloud --plan`. `packages/plugin-spn-infra/src/skills/run/SKILL.md`.

### The cloud never reaches a skill

**Why** — *a skills half is earned by changing the authoring stack*, and the cloud does not change it: an estate declaration is provider-neutral and every rendering is written against the same engine.
**What** — no skill here loads a per-cloud procedure, and this plugin ships no skills half under any provider folder. The walk reads the same whichever cloud the estate resolves to.
**How** — what does differ per cloud is the vocabulary, restated as a fact in the refs tree. `packages/plugin-spn-infra/src/refs/support/infra/providers/`.

### A step opens with the rules its skill holds

**Why** — *a skill that names a rule only where its author remembered to leaves the rest to memory*, and a step is the moment a rule matters.
**What** — each step that does a skill's work opens with a generated block of the rules that skill holds, each with the level the book gives it. A reader sees how strongly a rule binds without opening the book.
**How** — the plugins build writes the block from the rules index that spn-devex builds from the book (`refs/rules.json`), so a skill step in spn-infra restates nothing by hand. A rule changed in the book changes the block at the next build.

## Between modules

| Direction | With | What | Why |
| --- | --- | --- | --- |
| takes | spn-infra's refs | the manifest and locator card, the layer and door card, the naming grammar and the laws | a skill sequences the work and the card holds the vocabulary |
| takes | spn-devex | the stack-agnostic skills, the command vocabulary and the cross-repo protocol | a domain plugin realizes a skill and never redefines it |
| publishes | every estate repository | skills a session matches against the work at hand | the estate is changed by a named path rather than by hand |
