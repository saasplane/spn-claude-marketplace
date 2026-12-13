<!-- spn:doc
{
  "id": "spn-claude-marketplace-people",
  "title": "Who It's For",
  "lenses": ["LEAD", "ARCHITECT", "SERVER_DEV", "WEB_DEV", "QA", "INFRA", "TRUST", "PARTNER"],
  "status": "DONE",
  "summary": "The developers who meet these plugins through their agent, the CLI that installs and syncs them, the builder who authors them, who this repository is not for, and the one table of who acts in it, by kind and group.",
  "keywords": ["people", "who", "audience", "developer", "spnutils", "builder", "partner", "kind", "group"]
}
-->

# Who It's For

`For: Engineering leader · Architect · Backend developer · Web developer · Quality engineer · DevOps / SRE · DevSecOps / Security · Partner / integrator` · `Status: ✅ DONE`

## Overview

Who is this repository for, and who acts in it? Developers meet these plugins through their agent, `spnutils` reads the marketplace as a machine, and a builder authors it beside the book, and the people its behaviour rows speak for sit in one table, sorted by kind and group. This page holds who it is for, who it is not for, and that table of who acts in it.

## Who it is for

Two kinds of reader consume this repository, and only one of them is a person. **Developers meet these plugins through their agent.** And **`spnutils` reads the marketplace as a machine** — it is the CLI that decides which plugins a repository loads, installs them, and keeps the installed copies matching the source. Both consumers are served by the same files, and neither is an afterthought of the other.

### The developer working in a SaaS Plane workspace

You do not read this repository to use it. You install it, and then it is simply how your agent behaves.

That is the shape of the relationship, and it changes what the audience means here. A hook you never invoke answers a write you were about to make. A skill you never open loads because the work matched it. A lens you have not heard of argues a review at a gate. So the thing you notice is not a document — it is that your session already knows your standards.

Every engineering function meets them, because the standards are not a developer's alone. Each behaviour row in [03-behaviors](../03-behaviors/README.md) names the person who does the behaviour. Those people are defined once, in [the table of who acts in it](#who-acts-in-it) below, and they come from the lens register rather than from this repository's imagination.

| You are | What reaches you | Where you meet it |
| --- | --- | --- |
| a **backend or web developer** | the skills, the write-time guards, the orientation a window opens with | on nearly every turn |
| an **architect** | the review panel, the lenses, the plan and ideate skills, the document checks | at a design gate, and when a boundary moves |
| a **quality engineer** | the test skill, the tier ladder it derives, and the rows a run writes back | when you decide what proves something |
| a **DevOps or SRE engineer** | the estate skills, the manifest and naming cards, the guard over an estate write | when you declare or bring up an estate |
| a **security engineer** | the refusals — secrets, account identifiers, estate mutation — and the fact that each one is a decision rather than a crash | when you assure what the tooling allows |
| an **engineering leader** | the release discipline, and the review that is convened rather than remembered | when you want to know which bytes ran |

#### Builder or partner — the same plugins, a different checkout

What you hold depends on where you stand — beside the book or outside it — and that is the only difference between the two that matters here.

- A **builder** holds this repository beside the book, as a folder in their own workspace. Their agent installs from that folder, so an edit here is something they can install and feel in the next window.
- A **partner** holds neither. They build on a platform from outside the team that owns it, and they install from the published repository over the network. They report a standard that is wrong rather than editing one, because the copy they hold is replaced by the next install.

A partner is not a reduced audience. Every instrument in the set reaches them, which is exactly why a reference card restates a chapter instead of linking to one — the link would resolve for a builder and dead-end for everybody else.

### `spnutils`, which installs and syncs the set

The second consumer is a program, and it is the one with the closest reading of this repository.

`spnutils` manages plugin installation for a workspace. It registers the marketplace, derives from each repository's `sprepo.json` which plugins that repository loads, installs them, and then keeps them honest: it compares the installed copy against this checkout file by file, and reinstalls whatever differs. That comparison exists because a stale installed copy is invisible — a session missing a whole gate looks exactly like a session that has it.

So the things this repository keeps stable are the things that program reads:

| What it reads | Why it matters to a machine |
| --- | --- |
| `.claude-plugin/marketplace.json` | the list of what is shipped, and the folder each plugin lives in |
| each plugin's `plugin.json` | the name and the version, which is what the installed path is keyed by |
| the plugin folder itself | the tree the installed copy is compared against, entry for entry |

**The version in `plugin.json` cannot find a stale copy on its own.** It names what is published, not what you are editing, so it does not move while you edit, and an edited plugin and its installed copy can carry the same version. So the file-by-file comparison decides a reinstall, not the version. That is the whole reason the sync compares trees instead of trusting a version.

### The builder who works in it

Somebody authors all of this, and that person works here rather than anywhere else. They hold this checkout beside the foundation book, which makes them the only reader able to run the drift checker — the one program that reads across both trees at once. They also carry a habit nobody else has to: every file here that states a rule names the chapter it restates, and the stamp it carries is re-read before a release.

### Who it is not for

- **Not for somebody looking for the standards themselves.** The full argument is the foundation book. What is here is as much of it as a session needs, restated.
- **Not for a team that wants to run SaaS Plane code.** Nothing here is imported or deployed. The packages and modules arrive through granted registries.
- **Not for a repository outside a SaaS Plane workspace.** The plugins assume the manifests, the folder shapes and the vocabulary the rest of the estate declares.

If you install it and your next window simply knows more than your last one, you are the reader this was written for.

## Who acts in it

A behaviour is only meaningful once you know whose outcome it is. **Every `Who` cell in this repository's [behaviour rows](../03-behaviors/README.md) resolves to the table below**, and a person is invented nowhere else. Where each area names its own people, the same person arrives twice under two words and no check can see it, and this one table is what stops that.

Each row has a **Kind**: a `ROLE` somebody holds in a team that installs the plugins, or a `SYSTEM` that reads this repository as a machine. Each row also has a **Group**, which gathers the rows one kind of reader looks for. Most roles are the lens register's own functions, the closed set [the lens construct](../02-constructs/01-devex/03-agents.md) defines, so nothing here is a new word.

| Kind | Group | Who | Who they are | What the rows promise them |
| --- | --- | --- | --- | --- |
| ROLE | Builders in a workspace | **Backend developer** | Builds in a TypeScript repository with the plugins installed, and meets them on every turn — the hooks at write time, the checks on demand, the skills a session loads | That an install leaves every wired path resolving, that a window opens with the ground already read, that a refusal reaches the agent rather than only the developer's pane, that a rule answers the same at write time and in a sweep, and that an ordinary edit pays almost nothing for the gates |
| ROLE | Builders in a workspace | **Web developer** | Builds web surfaces in a repository with the plugins installed | Five rows today. A host is compared as a parsed host rather than matched inside a longer string. A journey assertion with a trailing comma and no message gets its note. An ask is classified before any step runs, so the classification decides which steps apply. A page is designed as a tree of named blocks, in a window with a Figma connector or with none |
| ROLE | Builders in a workspace | Developer | Works with the agent in a SaaS Plane workspace and gives it the go — the person a proposal is put to, a handover is written for, and a close is decided with | That every proposal made in chat is recorded, that a handover carries its state, that the retrospective's suggestions are decided before a close, and that the skills say plainly what the agent does and what is still proposed |
| ROLE | Design and review | **Architect** | Shapes the plugin set and the review procedure — the person who decides what a skill is, which document governs a folder, and how far a reviewer's authority reaches | That the plugin set is readable from one file, that a broken gate does not take the rest of the chain down, that a job takes a folder wherever it would take a file, that a produced page's links land where the seat file meant, and that a viewpoint fallen behind the book is reported rather than trusted |
| ROLE | Design and review | **Engineering leader** | Owns the release and the standard of review — the person who has to know which bytes a session is running and who read the work | That a review is convened from a context which did not write the work, that it reports rather than edits as it reads, that a finding is told apart from a suggestion, that work stops on a stated threshold rather than on taste, and that no report arrives unasked |
| ROLE | Design and review | **Quality engineer** | Proves behaviour, and owns what a run is allowed to say about it — the person who reads a results file back onto the rows | That the rows are joined from the register beside the construct without the seat file being touched, that a run writes only the status and the moment it was found, that it writes only rows declaring a tier it covered, and that a row a person checked by hand is never written over |
| ROLE | Design and review | Designer | Reviews the pages of a running site against the standard for their kind | That a running page copied for review is written into the surface page template |
| ROLE | Estate and security | **DevOps / SRE** | Runs the estate and authors what plugs into it — the person who declares an environment, reads a plan, and takes a module from its first scaffold to its pin | That a change to what the estate is reads as one line per choice, that what a change would render is readable before anybody approves it, that a layer which will not start can be diagnosed from the order alone, that a package version lives in one place, and that the guard keeps working when it cannot read its own input |
| ROLE | Estate and security | **DevSecOps / Security** | Assures what the plugins may do — the person who has to know that a door cannot be walked around and that a refusal is never a crash | That estate caution is enforced at the moment a write would land, with the law named in the message; that the whole command is read, a quoted path inside a here-document included; that a delegated brief is bound by the tools it declares; and that every path exits zero, so a refusal is a printed decision rather than a failure code |
| ROLE | Writers | **Editor** | Writes and maintains the corpus — the person who scores a paragraph, produces a page, draws a diagram, and keeps a restatement honest against the chapter it came from | That the readability numbers come from the register row rather than from the tool, that a page is produced from its seat file and never typed, that a diagram is measured from its own text and then checked as drawn, and that a stamp is re-read against the chapter as it stands today, per citation |
| ROLE | Plugin authors | Builder | Authors the plugins in this repository, beside the foundation book — the one reader able to run the drift checker across both trees | That a card, an arc and a helper's stop each carry what the next reader needs, that the go skips a change already committed, that a release runs only the suites whose inputs changed and never reuses a red run, and that the plugin's templates and catalogue are built from the book |
| ROLE | Outside the team | **Partner / integrator** | Reads the standards from outside the team, having been granted nothing | That the whole marketplace is public and publishing it is pushing the repository, that a restatement carries its chapter's content and cites the chapter by name, and that the renderer covers the seat file's grammar while pulling in no dependency |
| SYSTEM | Tools | `spnutils` | The CLI that registers the marketplace, derives which plugins a repository loads, installs them and keeps the installed copies matching the source | That the marketplace list, each plugin's name and version, and each plugin folder stay where it reads them |

**Two of the register's functions name no row here.** A business manager and a product manager are consumers of a platform built on these standards, not of the plugins themselves, and nothing this repository ships promises either of them an outcome. They keep their place in the lens register, because a document may still declare them as its audience.

**No row carries a list of the rows that name it.** The join already knows which rows name which person, and a list of ids typed by hand is the kind of thing that goes wrong without anybody noticing.

---

<!-- book-nav -->
📖 ← [approach](04-approach.md) · ↑ [purpose](README.md) · [goals](06-goals.md) →
