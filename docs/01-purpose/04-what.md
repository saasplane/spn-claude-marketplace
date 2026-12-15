<!-- spn:doc
{
  "id": "spn-claude-marketplace-what",
  "title": "What You Get",
  "lenses": ["LEAD", "ARCHITECT", "SERVER_DEV", "WEB_DEV", "QA", "INFRA", "TRUST", "PARTNER"],
  "status": "DONE",
  "description": "What installing the marketplace puts into a session — four plugins, five kinds of instrument, and the checkers that read a repository — and the four things…",
  "summary": "What installing the marketplace puts into a session — four plugins, five kinds of instrument, and the checkers that read a repository — and the four things this repository declines to be.",
  "keywords": ["what", "plugins", "instruments", "hooks", "skills", "refs", "agents", "scope"]
}
-->

# What You Get

`For: Engineering leader · Architect · Backend developer · Web developer · Quality engineer · DevOps / SRE · DevSecOps / Security · Partner / integrator` · `Status: ✅ DONE`

**The way of working, installable.** This repository is both the source and the marketplace, so publishing it is pushing it. There is no build step between the two. What you install is what you can read here, folder for folder.

## Three plugins, and the set your repository loads

The marketplace ships four plugins. Which of them a repository loads follows from what that repository declares about itself, so you pick nothing by hand.

| Plugin | Carries | Loaded by |
| --- | --- | --- |
| `spn-devex` | the stage skills, the day-zero walk, the engineer persona, the review panel and its lenses, the document checks, the cross-repo protocol, and the orientation a window opens with | every repository |
| `spn-surface` | the design skill, the Surface refs with the specs a page starts from, and the guard over the Figma connector's scripts | an `APPS` repository |
| `spn-apps` | the apps skills — new, implement, review, run, verify, release — their step files, and the write-time guards over enablement grammar, naming and what proves a change | an `APPS` repository claiming `TS` |
| `spn-infra` | the estate skills, the manifest and naming cards, the estate laws, and the guard over secrets and account identifiers | an `INFRA` repository |

**A plugin is how delivery is divided, and it is not how understanding is divided.** The same hook grammar governs a check in `spn-devex` and a check in `spn-apps`. This repository's own documents do divide by plugin, one folder per plugin. But a general question — *what is a hook?* — is always answered in `spn-devex`, the plugin every repository loads, so you never have to work out which plugin answers a question before you can ask it.

## Five kinds of instrument

Everything a plugin folder holds is one of five things. A plugin carries any mix of them, and owes none of them.

| Instrument | What it is | When you meet it |
| --- | --- | --- |
| a **hook** | code the runtime calls for you, wired to a moment in the session | at the moment a write would land, when a window opens, when a turn ends |
| a **skill** | a stage's steps, loaded once the work matches its description | when you ask for the thing it covers, or name it directly |
| a **ref** | a chapter restated as markdown, stamped with the version it last saw | when a skill loads it, or when you read one for the vocabulary |
| a **lens** | one reviewer's viewpoint, with the authority that viewpoint carries | when a review is convened at a gate |
| an **agent brief** | a persona a session can convene, bound by the tools it declares | when work is delegated to a fresh context |

Beside them sit the **checkers and tools** — the programs that read a repository and report on it. Some run inside a hook, some you run by name. They cover document readability, the docs tree, contract cycles, restatement drift, and the shape a partner's copy is in.

## What it refuses to be

Each boundary below exists because crossing it would make something else here untrue.

- **Not a place a rule is authored.** A rule true of every repository belongs to the foundation book. What sits here is a restatement that names its chapter, so a checker can tell you when the two have parted company.
- **Not a package anything runs on.** Nothing here is imported by a service or shipped to a consumer. The `@saasplane` packages, the platform modules and the blueprint library travel through granted registries, separately.
- **Not a repository with nodes.** It declares `GENERAL`, holds no apps and no packages, and answers to no stack. The apps and estate commands decline it by name, which is the correct answer rather than a gap.
- **Not a second copy of the book.** You get the rules as far as a session needs them. Where you want the full argument, the ref names the chapter and you read it there.

## How a change reaches you

A change here is four moves: edit, install, sync, fresh window. A hook script is live on its next run, and everything else waits for the install — so an edit on disk and a change in behaviour are two different events, and the version field is what tells them apart.

The tasks you actually perform are written up as guides: [installing the plugins](../../content/guides/pages/set-up/01-install-the-plugins.md) and [running the suites](../../content/guides/pages/prove/02-run-the-hooks-tests.md).

Who all of this is for, and who else consumes it, is the next page: [Who it's for](03-people.md).

## From the concept: Boundary

**What it owns.** The instruments themselves, as code and as files a runtime loads: the hooks that
fire on an event, the tools somebody runs by name, the skills that carry a stage's steps, the refs
that restate a chapter, and the agent briefs. It owns how one is shaped, what it may refuse, what it
may never do, and how the set reaches a workspace.

**What it refuses.** Authoring a rule. A rule that is true of every repository belongs in the
foundation book, and a copy here is a second source that will drift — which is why every file that
carries one declares the chapter it restates, and a checker compares them.

**Why it is public while the book is not.** An instrument is loaded by a runtime on your machine,
so you have to be able to reach it without a grant. You cannot reach the book the same way, and that
is the whole reason a ref restates a chapter instead of linking to one.


## From the concept: Declared world — The world it declares

**This repository declares `CLAUDE_MARKETPLACE` in `sprepo.json`, which is a world with no stack in it.** A
manifest declares which world a repository belongs to — `FOUNDATION`, `WORKSPACE`, `DEVEX`, `APPS`, `INFRA` or `CLAUDE_MARKETPLACE` —
and a plugin marketplace is the last of those: it ships no application, no package a service depends
on, and no estate declaration, and it loads `spn-devex` and `spn-product` and no stack plugin. It holds one docs tree and no nodes at all, so the `apps` and `infra`
commands refuse it by name. It keeps its name beside the world: a partner may add `<org>-claude-marketplace` of its own.

So a tool you run here must tolerate the absence of nodes rather than refuse the repository, and if
one refuses you, that is the tool's defect and not this repository's. **A tool finds a docs tree by
the `docs/` folder on disk, never by what a manifest declares** (`Q107`, 2026-09-20).


---

<!-- book-nav -->
📖 ← [people](03-people.md) · ↑ [purpose](README.md) · [how](05-how.md) →
