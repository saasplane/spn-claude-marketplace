<!-- spn:page
{
  "mtype": "TOPIC",
  "title": "Install the Plugins",
  "description": "Put the plugin set into a workspace from a directory or from git, refresh it so the installed bytes are replaced, and prove which version a session is running.",
  "keywords": [
    "install",
    "plugins",
    "marketplace",
    "agent-sync",
    "scope",
    "cache",
    "refresh",
    "verify"
  ]
}
-->

# Install the Plugins

`For: Backend developer · Web developer · Architect · DevOps engineer` · `Status: ✅ DONE`

By the end of this you have the plugins your repository declares, installed, current with their source, and proven. The proving is the part worth your attention. **A session that carries no plugin looks exactly like a session that carries all of them** — no error, no warning, nothing. So the last section here is not a formality.

Everything below is a terminal command.

## Overview

The guide runs in four parts: know which source you install from, register the marketplace once, install the plugins the repository declares, and then prove the result with a clean reset and a verify. You finish with a live session whose plugins you have read back from the command line rather than assumed.

## Before you start

Run the `claude plugin` commands **from the workspace root**, because the install is recorded against the directory you ran it in.

## Step 1 — Install source — know which source you are installing from

A marketplace is either a folder on your machine or a repository you fetch, and which one you have decides almost everything that follows.

### Read your source

| Source | You are a | What installs |
| --- | --- | --- |
| a **directory** on this machine | builder | the checkout beside its siblings — your own edits |
| a **git repository** | partner | the published marketplace, fetched over the network |

Read it rather than assuming it:

```bash
spnutils workspace status
```

The first line names the source. A builder's workspace prints `directory:` and a path; a partner's prints a repository. The same line reports the permission floor beside it.

You can ask the `claude` CLI the same question, and it answers from its own register:

```bash
claude plugin marketplace list
```

## Step 2 — Marketplace — register the marketplace, once

A marketplace is registered before any plugin in it can be installed. **`spnutils workspace init` does this for you** as part of minting a workspace, writing the entry into the workspace's `.claude/settings.local.json`. That is the path to prefer, because it also writes the permission tiers and the plugin union in the same pass.

### Register by hand

Registering by hand is the same act, one level lower:

```bash
# from a directory on this machine
claude plugin marketplace add /opt/work/saasplane/code/spn-claude-marketplace

# or from the published repository
claude plugin marketplace add <org>/spn-claude-marketplace
```

`--scope` takes one of three values, and defaults to `user`:

- `user`
- `project`
- `local`

A workspace that is one of several on your machine wants `project`, so the registration travels with the folder rather than with your account.

Before you register a directory you are authoring, you can check that its manifest is well formed:

```bash
claude plugin validate /opt/work/saasplane/code/spn-claude-marketplace
```

## Step 3 — Declared plugins — install what the repository declares

**Prefer the CLI command.** It reads `sprepo.json`, derives which plugins that repository loads, installs them, writes the managed instruction block and the generated rules, and reinstalls any plugin that has drifted from its source:

```bash
spnutils repo agent-sync          # this repository
spnutils workspace agent-sync     # every member of the workspace, in one call
```

A repository already installed and matching its source costs one comparison and no install, so running it again is cheap and safe.

### Doing it by hand

Where you want the underlying act — a hook edit you want live in the next window, say — it is an uninstall followed by an install, per plugin:

```bash
claude plugin uninstall spn-devex@saasplane --scope project
claude plugin install   spn-devex@saasplane --scope project
```

**Sequentially, never in parallel.** The plugins share one installed-plugins register and one settings file, and concurrent installs race over both.

**One edit is live without any of this.** A change to a **hook script** is read on its next run. A skill, an agent brief, a reference file or a change to `hooks.json` waits for an install and a fresh window — so batch those edits and install once, rather than installing after each one.

## Clean reset and verify

Do this after the install, so the window you work in carries the plugins you meant it to. Nothing here touches a file you wrote: the sync rewrites only the files it generates, a fresh window loads them, and the checks prove what loaded.

### Take a fresh window

The order is load-bearing, and reversing it costs you a second reload:

1. every edit you intend to make;
2. the install, once;
3. `spnutils repo agent-sync` or `spnutils workspace agent-sync`, which re-mint the generated rules, the managed instruction block and the permission tiers;
4. one fresh window.

All three of the things step 3 writes are read when a session starts. A window opened before it loads the previous generation, and a half-reloaded session is one where you cannot tell which surface answered you.

### Prove it loaded

The checks below run in increasing strength — what is declared, what is installed, and whether the installed copy is current.

**What is installed for this directory, at which version, enabled or not:**

```bash
claude plugin list
```

For a precise answer, take the JSON and filter it by the directory you care about — the human listing shows every project on the machine at once:

```bash
claude plugin list --json | node -e \
  'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{
     for (const p of JSON.parse(s)) if (p.projectPath === process.argv[1])
       console.log(p.id, p.version, p.enabled ? "enabled" : "disabled", p.installPath);
   })' /opt/work/saasplane/code/spn-claude-marketplace
```

For this repository that prints one line, because it declares `GENERAL` and loads the core plugin alone:

```
spn-devex@saasplane 0.7.3 enabled /Users/…/.claude/plugins/cache/saasplane/spn-devex/0.7.3
```

**What that installed copy actually contains** — the inventory a session will read, and what it costs in context:

```bash
claude plugin details spn-devex@saasplane
```

**Whether the installed copy matches its source.** This is the check that catches the failure nothing else reports. Ask the CLI for the live directory, then compare it against the checkout — so no version is ever typed:

```bash
REPO=/opt/work/saasplane/code/spn-claude-marketplace
LIVE=$(claude plugin list --json | node -e \
  'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{
     for (const p of JSON.parse(s))
       if (p.projectPath === process.argv[1] && p.id === process.argv[2]) console.log(p.installPath);
   })' "$REPO" spn-devex@saasplane)

diff -rq "$LIVE/" "$REPO/packages/plugin-spn-devex/" | grep -v "__pycache__\|\.DS_Store\|\.in_use"
```

Silence means the installed bytes are the bytes you are reading. Any output means the session is running something older than your working tree, and `spnutils repo agent-sync` is what reconciles it.

Four names are excluded, because each exists in one copy for a reason of its own:

- `__pycache__`
- `.DS_Store`
- `.git`
- `.in_use`

`.in_use` is the awkward one: the CLI writes it into the installed copy, so a comparison that reads it reports drift on every single run.

## If something fails

Every one of these has cost somebody a day, so they are worth reading before you need them.

**Declaring is not loading.** `enabledPlugins` in `.claude/settings.json` names what a repository wants. Nothing reads that name and fetches it. Until an install runs, the repository's sessions carry no plugin at all. Run the install; a settings file alone never loads anything.

**Cached is not loaded.** The cache holds every version ever installed, keyed by version, and most of those directories are live for nobody. A directory being present proves nothing. Read the live path from the CLI, never from the cache listing.

**Installed is not enabled.** A plugin can sit installed in the cache and be switched off. `claude plugin list` prints a status per entry, and `claude plugin enable` and `disable` move it. Check the status line, not the presence of the folder.

**`claude plugin update` cannot refresh.** It is version-gated. At the same version it reports that you are already on the latest and copies nothing, so an in-place edit to a directory-source plugin moves no bytes. Uninstall, then install, at the same version.

**The scope defaults to `user`.** An uninstall without `--scope project` reports success against a scope holding nothing, and the project install it was meant to clear is still there. Pass `--scope project` to the uninstall as well as the install.

**The cache path carries a version.** The installed path ends in the version, and an uninstalled version can survive beside the live one carrying an orphan marker. Never type a cache path with a version in it; ask the CLI which directory is live.

## Where to go next

Once the plugins are installed and proven, [Run the Suites](../prove/02-run-the-hooks-tests.md) shows how to run the suites that prove the plugins themselves. The [guides home](../home.md) lists every guide here.
