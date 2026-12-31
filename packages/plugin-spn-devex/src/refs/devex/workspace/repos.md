<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/02-constructs/01-devex/05-workspace/03-repos.md",
        "seen": "a54d9740"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/03-repos/01-repos.md",
        "seen": "968b87dd"
      }
    ]
  }
}
-->

# Repositories — What One Declares, and What Each World Grants

What a repository declares about itself, which manifests carry identity, how a package reference resolves, and what shape each world's root carries. Apply this in any stack and in any repository. Source of truth: the foundation's `02-constructs/01-devex/05-workspace/03-repos.md` and `04-capabilities/01-devex/05-workspace/03-repos/01-repos.md`. Where this restatement and those disagree, the sources win and this file is regenerated.

## One declaration decides everything that follows

**A repository carries one manifest at its root, `spn.devex.repo.json`, and that manifest names its world.** The world is not a label for humans to read — it decides which kinds of node may exist below the root, which command families work inside it, and which rules you apply to a file you open there. The same command can be correct in one world and refused by name in another.

```ts
export enum SPDevExRepoType {
  FOUNDATION = 'FOUNDATION',  // states the standards — the book and the providers, no runtime
  APPS = 'APPS',              // realizes them — its nodes declare a kind, and `apps` commands act
  INFRA = 'INFRA',            // provisions for them — its nodes declare an estate type
  WORKSPACE = 'WORKSPACE',    // an organization's own documents; it names the organization in `org`
  DEVEX = 'DEVEX',            // an organization's workstreams and the site that draws them, with a docs tree of its purpose and its guides
  CLAUDE_MARKETPLACE = 'CLAUDE_MARKETPLACE',        // no nodes and one docs tree; `apps` and `infra` refuse it by name
  GENERAL = 'GENERAL',        // datasets, sites and docs with no SaaS Plane role; no claims, no nodes
}

export interface SPDevExRepo {
  mtype: SPDevExRepoType;            // the world, and the whole of what a tool dispatches on
  name: CDTString;              // what a person calls this repository — declared, never taken
                                 //   from the folder a checkout happens to sit in
}

export interface SPDevExRepoApps extends SPDevExRepo { mtype: SPDevExRepoType.APPS; stack: SPAppsKindStackType; infra: SPDevExRepoAppsInfra; }
export interface SPDevExRepoWorkspace extends SPDevExRepo { mtype: SPDevExRepoType.WORKSPACE; org: CDTString; }
```

**Each world is defined by what it grants, never by what it withholds.** A world defined by what it lacks cannot tell two repositories apart when both lack the same thing for different reasons — it is an absent decision wearing a value's clothes. Defining a world by its grants gives every command a by-name answer instead of a fallback.

**The declared `name` is a fact of its own, never the checkout's folder name.** A checkout can be renamed, cloned twice, or nested under a path nobody chose, so read the declared name — it is the readable half of every place a document says where it came from.

## The worlds, and what each one grants

| World | What it is | What its nodes declare |
| --- | --- | --- |
| `FOUNDATION` | **states** the standards — the book, and the providers that realize it | nothing; the root itself is the corpus |
| `APPS` | **realizes** them as one repository holding a stack's projects | an apps node manifest, naming one of the declared kinds |
| `INFRA` | **provisions** for the stacks — an estate, or the shared material behind one | an estate node manifest, naming one of the estate types |
| `WORKSPACE` | **holds** an organization's own documents: its purpose, product docs, domain maps, journeys and decisions | nothing; the root is one docs tree, and its manifest names the organization in `org` |
| `DEVEX` | **keeps** an organization's workstreams and the site that draws them, with a small docs tree of its purpose and its guides | nothing; the root holds the workstreams dataset, `data/datasets/<org>-workstreams/`, and the site that draws it in `data/sites/` |
| `CLAUDE_MARKETPLACE` | is a plugin marketplace: it grants **no nodes and one docs tree**, loads spn-devex and spn-product and no stack plugin, and answers to no stack | nothing beneath it declares a kind |
| `GENERAL` | **holds** datasets, sites and docs and has no SaaS Plane role; a sample repository is one | nothing; it declares `mtype` and `name` alone, and it grants no nodes |

**The worlds that grant no nodes are worth reading twice.** The `apps` and `infra` command families refuse each of them by name rather than failing through to a default. What you manage there is the repository's own files and, in the workspace repository, its docs tree. `GENERAL` is the world of a repository that holds datasets, sites and docs and nothing a stack could claim, such as a sample workspace: it has no SaaS Plane role and it claims nothing. A tool that looks for the workspace by the `WORKSPACE` `mtype` never takes a `GENERAL` repository for it. A world is admitted only when its nodes need a law no existing world dispatches, and it arrives as a decision, never as a folder that appeared.

**Each kind of file a repository holds has a row in the file kinds** (`spn-foundation/docs/04-capabilities/01-devex/03-agent/01-agent/03-file-kinds/`). The rows say where each kind lives and what goes with it, and a partner adds rows of their own for folders no row names.

## A world is a value, never an absence

**Before this value existed, a repository with no manifest was handled by each reader's own catch.** The orientation printed "no claim," the documentation generator defaulted to "not the foundation," the status command said "no law." That is one fact restated once per reader, and a stale restatement describes a repository wrongly.

**Absence cannot tell two things apart.** A repository nobody has declared yet and a repository deliberately holding nothing but documents read identically from outside.

**Absence is still the right signal in exactly one place: access control.** A repository you were not given is genuinely not there. It is the wrong signal for a repository sitting in your workspace with an opinion about itself — with a value it could have declared, forgetting to declare is a finding again.

## Three manifests carry identity, each read by exactly one system

| File sits at | Answers | Read by |
| --- | --- | --- |
| every repository root, alone (`spn.devex.repo.json`) | which world this repository is, and its claims | the rulebook dispatch, an agent's descent, and which commands exist here |
| an apps node's root (`spn.apps.kind.json`) | what this node **is** in the apps domain | the kind system, and nothing else |
| an estate node's root (`spn.infra.estate.json`) | what this node **is** in the estate domain | the estate, and nothing else |

**No system reads another system's file.** That is what lets a new domain arrive as one world value plus its own manifest family, with nothing existing touched. **Roots are never nodes** — a repository root carries its own manifest and nothing else that identifies it, and every node beneath it self-declares. You never find a second repository manifest further down.

**The packaging manifest, `spn.infra.package.json`, is not a fourth identity file.** It shares the family's naming and is easy to mistake for one. The release and reference-resolution machinery reads it, nothing else does, and it never decides what a node **is** — it says what an artifact publishes. The one word it shares with the others is `version`: inside a package reference it is what a pin resolves to; inside the packaging manifest it is the artifact's own number. Same word, same fact, wherever you meet it.

**Every SaaS Plane file is named by its root type, in the pattern `spn.<domain>.<noun>.json`.** A root type is the kind of root the file belongs to, such as repo, kind or estate. The names above, `spn.devex.repo.json`, `spn.apps.kind.json` and `spn.infra.estate.json`, are the only ones read. A repository that still holds an older name is not read, and the move guide of the Support major that renamed them carries it across.

**The file's own name says which system owns its values.** No value inside any of these files carries a system prefix, because you already know which system a value belongs to from the file it sits in.

## What an apps repository claims, and what it is coupled to

Only an apps repository carries claims. A `WORKSPACE` repository adds its organization as `org`, and every other world writes `mtype` and `name` alone, because there is nothing there for a claim to be about.

```jsonc
// an apps repository that deploys
{ "mtype": "APPS", "name": "Platform", "stack": "TS",
  "infra": { "organization": { "package": "@spn/infra-organization",  "version": "1.2.0" },
             "platform":     { "package": "@spn/infra-platform-dmo", "version": "0.3.0" } } }

// an apps repository that only builds — the organization coupling is never optional
{ "mtype": "APPS", "name": "Support", "stack": "TS",
  "infra": { "organization": { "package": "@spn/infra-organization", "version": "1.2.0" },
             "platform": null } }

// the estate repositories and the foundation
{ "mtype": "INFRA",      "name": "Estate" }
{ "mtype": "FOUNDATION", "name": "Foundation" }
```

Two different things sit in those claims, and confusing them is the common mistake. The **stack claim** says which language ecosystem this repository builds in, and the organization's own declaration is what grants it. The **couplings** are package references. The organization reference is always required, because the stack's grant and the registry wiring both resolve through it. The platform reference is a coupling and **never a grant** — naming a platform gains no right to deploy. Writing it as `null` states exactly that nothing here deploys.

**There is no demand file.** Nowhere in a code repository do you write what the estate must give you, because a grant belongs where it is reviewed. The join a deployable node depends on is three-sided: the node claims its code, the repository claims its platform, and the estate row grants the pair.

## One grammar for every package reference

```ts
export interface SPDevExRepoPackageRef {
  package: CDTString;          // starting with `@` means published; anything else is a path
  version: CDTString | null;   // the semantic version when published, null for a path
}
```

The locator carries the whole meaning. A name beginning with the scope marker is **published**, and `version` is a required version number. Anything else is a **path** to a node in a sibling checkout, and `version` is ignored and written `null`. There is no prefix distinguishing the two, because the shape already says which it is.

**Every reference is verified when it resolves**, path or published alike — the role must match the manifest it resolves to, and a platform must name this repository in its own list. A path reference works only where the sibling checkout exists, which is every machine in the standard workspace layout, and deliberately not a pipeline. The day a pipeline needs the pin is the day it gets published.

You change a pin by editing this one file, and the one-line difference is the whole review.

## The shape a root carries, per world

| World | Its root carries |
| --- | --- |
| `FOUNDATION` | the book, authored by hand, and the providers tree with one folder per domain and one per instance beneath it; **no source** |
| `APPS` | the deployable projects, everything else a node may be, the repository's own operations, the journeys that cross projects, and one docs tree — plus the stack's workspace manifest, lockfile and build graph |
| `INFRA` | self-declaring estate nodes, the repository's own operations, and one docs tree; **no workspace manifest, no lockfile, no build graph** |
| `WORKSPACE` | the manifest, `README.md`, `CONCEPT.md` and one docs tree (purpose, constructs, behaviors, capabilities and the registers pocket), with its sites in `data/sites/` and its datasets at the root, and nothing built |
| `DEVEX` | the manifest, `README.md`, `CONCEPT.md`, the workstreams dataset, `data/datasets/<org>-workstreams/`, and the workstreams site, `data/sites/<code>/`, that the viewer draws from it; and a docs tree of its purpose and its guides, owed once the organization works in a way of its own that the book does not say |
| `CLAUDE_MARKETPLACE` | the manifest, the plugins, and whatever shape that source takes |
| `GENERAL` | the manifest and what its datasets, sites and docs need; no nodes |

**Every root shares the manifest and one docs tree, and the tree is as large as the world needs.** A foundation root's tree is the book. An apps, an estate, a workspace and a marketplace root each keep the numbered seats their work fills. A devex root keeps its purpose and its guides, since its work is records. A general root keeps the seats it has something to say in. Nothing else has to agree, because nothing else is shared work — an apps root builds and ships, an estate root provisions, a foundation root publishes, and a `GENERAL` root does whatever it is for.

**Two absences are deliberate.** An apps root carries no estate file anywhere, because the estate is its own repository and is reached only through the reference in the manifest. An estate root carries no workspace manifest, lockfile or build graph, because nothing in it is a language package — each node declares itself instead of joining a shared toolchain root.

**A marketplace root has no canonical folder set beyond its plugins**, and that follows from its own grant: it declares no nodes, so nothing derives a layout from a kind. What does not vary in any world is the declaration at the root.

**An estate repository's package count is bounded by a rule, not by taste**: at most one organization resolution package per repository, one platform package per platform, and the organization's own modules beside them.

## One workspace

An organization has one workspace repository, however many products and platforms it builds. Each product is a construct page in the workspace's one Products domain, and the product's own purpose, domains and promises live in its lead repository, the one that realizes most of it (`docs/doc-sets.md` § *Products as constructs* shows the folders). The workspace repository keeps its artifacts at its root, in `artifacts/`, like every other repository. It also keeps the organization's two datasets, the public `data/datasets/<org>-company/` that every site in every repository reads (`records/organization.json`) and the private `data/datasets/<org>-org/` that holds the organization model, and its products as `ORGANIZATION_PRODUCT` records of the public one; a product is what a site speaks for, and the company is the organization behind all of them.

Each product page carries a **Realized by** table: one row for each kind of thing that realizes the product, and each row names where that thing lives, never its detail. A row says where to look, so a reader and the agent can reach the thing. It never restates a value that lives there, such as a region, a port, a grant, a colour or a key.

| Kind | What the row names | The detail stays in |
| --- | --- | --- |
| apps | the platform repository, with its modules and apps | the code repository |
| estate | the estate repository, with its platform and environments | the estate declaration, where grants stay in the app rows |
| design | the design language and its Figma files | the language folder and its `spdl.json` |
| sites | the product docs site, the guide site and the changelog site | each repository's `data/sites/<code>/` and the datasets it names, built into its `artifacts/` |
| work | the DevEx repository: the workstreams | the workstream records |

The check reads each locator and refuses one that does not resolve. Each workspace domain's face also carries one line for each repository that realizes it, naming the repository and the module or node in it, and a product's page lists its repositories from those lines.

A code repository writes nothing new for this. Its `spn.devex.repo.json` already names its organization, so the workspace is found by the organization, and the code repository's link back is drawn from the map and never typed. The check refuses a code repository's domain that the map does not name, and a mapped repository with no such domain.

## Documentation follows the same dispatch

A root's documentation seats derive from its world, and a node's from its own manifest — the same dispatch this file has described throughout, applied to one more consumer. A repository that declared one world and carries another's shape is a repository whose declaration nobody is reading.

## Services across repositories

**Where teams build their own services in their own repositories, each service is known to the others by its published client and its events, never by its source** (rule RULE.DEVEX.WORKSPACE.513 · MUST · skill:spn-devex/scm).

| How one service's repository knows another's | What it is | In the workspace map |
| --- | --- | --- |
| Its client | each service publishes a `CLIENT_API` package generated from its own contract. A consumer pins a version of it, and a breaking change is a new major version, through the contract review gate | an edge from the pin |
| Its events | the events a service publishes are contract artifacts, and a client carries the published API | no edge of its own: the map reads edges from pins and couplings only |
| The organization's book | where several teams build on one platform, a `FOUNDATION` repository states what spans them: the platform's concept and domains, which service owns which domain and client, and the shared standards. Each service's own detail stays in its repository's concept and docs | upstream of every repository |
| The estate | the platform node names the apps and modules that run, and where | an edge from each coupling |

A team's workspace then holds its own service, and usually the organization's book. Every other team's service is a pinned client from the registry, so a change across teams is the upstream team releasing its client and the downstream team taking it in its pins pass. The map needs no knowledge of the organization beyond what each repository's files say.

## What breaks if you skip this

| If you… | Then |
| --- | --- |
| write a config claim in a `FOUNDATION`, `DEVEX`, `INFRA`, `CLAUDE_MARKETPLACE` or `GENERAL` repository | there is nothing for the claim to be about — declare `mtype` and `name` alone |
| infer a repository's world from what you find inside it | you have replaced a declared fact with a guess, and the guess disagrees with the next reader's guess |
| add a second `spn.devex.repo.json` beneath the root | roots are never nodes — no system expects to find one there, and nothing reads it |
| write a "demand" file naming what the estate must grant | there is no such file — a grant belongs where it is reviewed, in the estate's own row |
| use a path package reference in a pipeline | it resolves only where the sibling checkout exists, which a pipeline does not have |
| run an `apps` or `infra` command against a `CLAUDE_MARKETPLACE` repository | it refuses by name — that repository grants no nodes for the command to act on |
| carry a value from one identity manifest into another | each is read by exactly one system, and a value the wrong system reads means nothing there |
| read a service through another service's source rather than its published client | the two repositories cannot change or release alone |
