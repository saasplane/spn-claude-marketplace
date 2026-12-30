<!-- spn:doc
{
  "id": "spn-devex-capabilities-hook-set",
  "title": "Hooks in spn-devex",
  "lenses": [
    "SERVER_DEV",
    "ARCHITECT"
  ],
  "status": "DONE",
  "realizes": [
    "hook-set"
  ],
  "description": "The five moments this plugin wires and the shared shapes every hook in the workspace is built on: a verdict that is returned rather than printed.",
  "summary": "The five moments this plugin wires and the shared shapes every hook in the workspace is built on: a verdict that is returned rather than printed, one process for the whole call chain, and an exit code that is always zero.",
  "keywords": [
    "hook",
    "moment",
    "verdict",
    "dispatcher",
    "hooks.json",
    "timing"
  ],
  "type": "DOMAIN_CAPABILITY"
}
-->

# Hooks in spn-devex

`For: Backend developer · Architect` · `Status: ✅ DONE` · `Realizes: Hooks`

`spn-devex` is the only plugin that wires more than one moment: all five, one script each, none of them reached any other way. Two decisions shape the rest. **The moment decides the authority**: a call about to run is the only place a call can still be stopped, so the other four speak and nothing more. And **a check returns its verdict instead of printing one**: the earlier scripts each printed JSON and exited, and the dispatcher that composes many checks into one answer parsed what it could read — which is how one check fired one hundred and forty-seven times and changed nothing.

## Where

The plugin also realizes the parts every other hook in the marketplace reuses — the payload and verdict shapes, the dispatcher, and the timing that says what all of it cost.

| Part of the construct | Lives in | What it is |
| --- | --- | --- |
| The event wiring | `src/hooks/hooks.json` | eight entries, one per moment plus the write loop's own entry, `PostToolUseFailure` for Bash and `SubagentStop`, each naming a script and a timeout |
| The window opening | `src/scripts/events/orientation.ts` | `SessionStart`, on `startup`, `resume` or `clear` |
| A prompt that was sent | `src/scripts/events/prompt.ts` | `UserPromptSubmit`, with no matcher |
| A call about to run | `src/scripts/events/pretooluse.ts` | `PreToolUse`, matching `Read`, `Write`, `Edit`, `Bash`, `Grep`, `Glob`, `NotebookRead`, `Artifact`, `Skill`, `Agent` and `Task`, and the dispatcher behind it |
| A shell command that finished | `src/scripts/events/closed.ts` | `PostToolUse` and `PostToolUseFailure`, matching `Bash` |
| A branch that took `develop` in | `src/scripts/events/rebased.ts` | `PostToolUse`, matching `Bash`, beside `closed.ts` in the same entry |
| A source file written | `src/scripts/events/written.ts` | `PostToolUse`, matching `Edit`, `Write` and `MultiEdit`, in an entry of its own: the write loop |
| A turn about to end | `src/scripts/events/stop.ts` | `Stop`, with no matcher |
| A child agent that stopped | `src/scripts/events/subagentstop.ts` | `SubagentStop`, with no matcher |
| The verdict and the payload | `src/scripts/lib/payload.ts` | the `Payload` and `Verdict` types, `readPayload`, `emit`, `runAlone` |
| What a run cost | `packages/plugin-support-lib/src/lib/timing.ts` | one row for each check, in the one row shape every plugin writes, only when the developer asked for it, with the ids each row takes from what was launched; the telemetry values are copied beside it in `lib/telemetry-values.ts` |
| What a Bash command cost | `src/scripts/lib/command-reader.ts` · `lib/bash-timing.ts` | the command read into the programs it runs, and the start file the hooks before and after the call pair on, which holds no arguments |

## Follows the pattern

- The moments, the verdict shape, and the line between refusing and reporting — [Hooks](../../../02-constructs/01-devex/02-hooks.md)
- The folder and the manifest a hook is wired inside — [The Plugin](../../../02-constructs/01-devex/01-plugin.md)

## Special handling

### A verdict is a return value

**Why** — *a refusal that travels through stdout can be lost on the way*. Redirecting output, swapping arguments and parsing the last line gives a refusal several places to disappear, and it disappeared in all of them.
**What** — each check is a function returning `{ deny?, note? } | null`. The dispatcher calls it and reads the object. A file can still be run on its own, and then `emit` prints the same JSON to the same stream.
**How** — `emit` sets `permissionDecision` and `permissionDecisionReason` for a refusal and `additionalContext` for a note. A note is advice the agent acts on, so it goes to the agent alone, and `systemMessage`, the developer's pane, carries a refusal and nothing else (the book's RULE.DEVEX.AGENT.092). The dispatcher says a doc-standard finding once for a file in a window, through the window's stored note, and says a changed finding again. Proven in `packages/plugin-spn-devex/tests/unit/scripts/events/t-pretooluse.mjs`. `packages/plugin-spn-devex/src/scripts/lib/payload.ts`.

### Exit zero, always, and a throwing check is skipped

**Why** — *a hook that crashes takes every other gate in the chain with it*. One broken rule must never remove the rules beside it.
**What** — a refusal is the documented decision on stdout and never a non-zero exit. Inside the chain, a check that throws is caught and passed over; the rest still run.
**How** — the dispatch loop wraps each call, and the top level wraps the whole dispatch before emitting. `packages/plugin-spn-devex/src/scripts/events/pretooluse.ts`, the `dispatch` function and the lines under it.

### One process, cheapest check first

**Why** — *five hooks matched one edit and each paid an interpreter start-up before reading a byte*. Measured on 8 September 2026, the chain cost 117.7 ms per edit and 60 ms of that was five programs starting.
**What** — `hooks.json` declares one `PreToolUse` entry. The dispatcher imports every check, and each declares what it `applies` to and which fields it `needs`, so a call that cannot interest a check never reaches it.
**How** — the order is a path test, then a file read, then a workspace walk, and the tree-reading check is last. `packages/plugin-spn-devex/src/scripts/events/pretooluse.ts`, the `CHECKS` list.

### A hook runs a committed bundle, not its source

**Why** — *a fresh process pays for start-up on every call, and type-stripping a TypeScript source is the largest piece of it* — the foundation's `04-plugins/02-shape.md` § *Why a hook runs a bundle* states the general case and the measurements it rests on.
**What** — `hooks.json` names `dist/events/*.mjs`, never `scripts/events/*.ts`. Measured on this machine, 2026-09-28: `PreToolUse` fell from 63 ms to 26 ms.
**How** — `pnpm build:plugins` at the marketplace root rebuilds every plugin once; `pnpm build:plugins:watch` rebuilds on every source change while editing a hook; `spn-devex plugin build` runs the same script from inside any plugin checkout. An edit to a hook's source is not live until the next rebuild — `tests/unit/t-dist-current.mjs` refuses a bundle older than its sources, so an unrebuilt edit fails the suite by name rather than running silently stale. The hash of a bundle's sources follows each import inside the shared support folder. So an edit to a shared file that only another shared file imports still marks every bundle that reaches it as stale. `packages/plugin-spn-devex/src/hooks/hooks.json`, `packages/plugin-spn-devex/src/scripts/commands/plugin/build.ts`, `scripts/lib/source-hash.mjs`.

### A publish is reminded, and refused only where the page links its styles from outside

**Why** — *the agent publishes no page unless the developer asks*, and the habit came from the publishing tool's own default, which a rule in a reference file loses to at the moment of the call. The hook cannot know whether the developer asked.
**What** — `hooks.json` routes the `Artifact` tool through `PreToolUse`. A call that publishes a page — no action, or `publish`, and not an asset upload to a page already published — gets one note stating the rule and the full path to hand over instead, and the call goes ahead. One thing is refused, because the check can read it from the file: a page that loads a stylesheet or a script from an address a published page may not load. The refusal names `spn-devex docs styles bundle <page>` and the copy to publish, `<name>.bundled.html`. A file that cannot be read is reminded and not refused.
**How** — `dispatch` returns the note, or the refusal, before the check list. `packages/plugin-spn-devex/src/scripts/checks/publish.ts`, proven in `packages/plugin-spn-devex/tests/unit/scripts/checks/t-publish.mjs`.

### A page links a version that was cut

**Why** — *a stored page links one version by its address*, and a page that links a version nobody cut shows no styling at all.
**What** — a write of a page that links the shared stylesheet is refused where its version is not in `versions.json`, and the message names the version and the versions that exist. A page that links no shared stylesheet gets one RULE line, and no finding about a card or a status, because no class of it is read.
**How** — the check reads `versions.json` in the plugin's `styles/` folder, which sits beside `dist/` in an installed plugin. `packages/plugin-spn-devex/src/scripts/checks/doc-check.ts`.

### The first refusal is the answer; advice adds up

**Why** — *a refusal ends the call, so anything after it is noise*, while two pieces of advice are worth more than one.
**What** — the loop returns on the first `deny` and joins every `note` into one message.
**How** — the generated-file guard runs before the list, because it refuses from the path alone and needs nothing else read. Same file, `generatedRefusal`.

### A source edit waits while a test run is going

**Why** — *no source or test file changes while a test run for that repository is in flight* (the book's RULE.DEVEX.WORKSPACE.207). In workstream 008 an edit made during a contract run cost a full rerun.
**What** — a write under a repository's `src` or `tests` folder is refused while a test command for that repository has a start file. The refusal names the run and how long ago it started. A write to a document, to another folder, or to another repository gets no verdict. The guard knows a run only by its start file. So it sees no run while recording is off, and none that was started in the background. It sees none started by a program the filter does not name, such as `pnpm test`.
**How** — the check reads each file under `.spndevex/.debug/telemetry/pending/` by path, as the hook after the call does. A test command is `spnutils apps test`, `spnutils infra test`, `nx test`, or `nx run-many` with `test` as its target. The repository is the first folder below the workspace root, for the run and for the write. A Bash command is judged by the paths it writes. A start file older than 600,000 ms is not read as a run, because no foreground Bash call outlives the harness's longest timeout. Without that bound, a start file that no call closed would refuse every edit in its repository for a day. `packages/plugin-spn-devex/src/scripts/checks/test-run.ts`, an entry in the `CHECKS` list of `packages/plugin-spn-devex/src/scripts/events/pretooluse.ts`, proven in `packages/plugin-spn-devex/tests/unit/scripts/checks/t-test-run.mjs`.

### A push waits for a verdict on every owed file of the tree it carries, and for its files to be formatted

**Why** — *a check refuses an agent's push when an owed test file has no verdict for its key at the pushed commit* (the book's RULE.DEVEX.WORKSPACE.281 and RULE.DEVEX.UTILS.542). Three failures of one release had sat in their nodes since the changes that caused them, because each change ran only the cases it touched. The check asks the release's question with the offline tiers, so a push and a release never mean different things by *proved*. The push is the moment because a commit is made to be amended, and what leaves the machine is the tree at `HEAD`.
**What** — a Bash `git push` whose commits change an apps node in a repository whose `spn.devex.repo.json` claims the `TS` stack asks `spnutils repo prove --plan --base origin/<base>` from the repository's top, and is refused while the plan has a package and tier whose files would run. The refusal names each of them with its file count, and `spnutils repo prove --base origin/<base>`, which runs only those files and keeps a verdict for each that passes. A plan with nothing to run passes the push, with no run file and no stamp in the node. A run narrowed by files or names is no ground to refuse and no proof: the one question is whether every owed file has a verdict for its exact key, and a verdict reused for the very key of the pushed tree counts as a whole green run (RULE.SUPPORT.APPS.228). A change that touches no tier, a document or a file outside every node, never asks the plan. A repository whose world has no `repo prove` yet keeps the older question and says so: an estate node, or a `spnutils` that answers `unknown command`, is held to a whole, green run stamped by `spnutils` on the tree at `HEAD` (a run file with a stamp beside it, `narrowed` false, `content` equal to the node's content at `HEAD`, results all green), and the refusal names `spnutils apps test <tier> <run> <node>` or `spnutils infra test <run> <node>`. A plan that fails for another reason allows the push and says it could not ask. A push that carries no change to a node passes, and so does a `--dry-run`, which pushes nothing. In a repository whose `spn.devex.repo.json` claims the `TS` stack, the push is also refused when a file it adds or modifies inside a node is one the repository's own Prettier would reformat. The refusal names each file and `pnpm exec prettier --write <files>`. A push that changes no file Prettier handles passes, a repository that is not TypeScript is not checked, and Prettier not installed is refused, naming `pnpm install`.
**How** — what a push carries is the paths of `origin/<base>...HEAD`, where `<base>` is `develop` unless the branch's git config records another in `branch.<name>.spnBase`. The node is the nearest folder above a changed path that holds `spn.infra.package.json`, or `spn.apps.kind.json` beside a `package.json`. An app-owned module has the manifest alone: its cases run with its app, so its files count toward the app's run. A manifest inside another node's `tests/` folder is a fixture that node's cases read, never a node, so its files count toward the node whose tests hold it. What an apps kind owes is the book's Kind · Owes table minus the contract and journey tiers, which need a service or a stack; an infra node owes every tier its type in `src/spn.infra.estate.json` names. The older question's content is a sha256 over `<path relative to the node>\t<blob id>\n` for each file of the node at `HEAD`, sorted by path. Nothing staged counts, because a push carries commits only; `repo prove --plan` reads the checkout it runs in, so a push is judged on a clean tree. A `cd` or `git -C` moves the folder the push is read in. The check runs git, reads files and asks `spnutils repo prove --plan`, which runs no test. A folder git does not know, or a branch with no `origin/<base>`, gets no verdict. The format check runs the repository's own `node_modules/.bin/prettier`, never a global one and never a download, as `prettier --check --ignore-unknown <files>` from the repository root, so its `.prettierignore` applies. It reads the files of `origin/<base>...HEAD` that are added or modified, a hundred at a time, and writes nothing, because a write-then-diff pass is not repeatable on every Prettier release. `packages/plugin-spn-devex/src/scripts/checks/push-tiers.ts`, an entry in the `CHECKS`, proven in `packages/plugin-spn-devex/tests/unit/scripts/checks/t-push-tiers.mjs`.

### A written source file is formatted, checked and tested in the background

**Why** — *while work is under way the agent runs the files of what it touched* (the book's RULE.DEVEX.WORKSPACE.712, RULE.DEVEX.UTILS.542), and the write loop is the cheapest place to do it: a file proven on save is a verdict the push gate and the release then read, not a run they repeat.
**What** — after a `Write`, `Edit` or `MultiEdit` of a source file under a node, in a repository that claims the `TS` stack, the hook asks three questions in the background: is the file formatted (the repository's own Prettier, `--check` on that file, 60 seconds), does its package typecheck and lint (`spnutils apps lint <package>`, 180 seconds), and do the tests whose key reaches the file pass. The tests are selected by `spnutils repo prove`, never by the hook: a test file written is its own suite (`--suite <file>`), and any other source file asks `--node <package> --tier unit,component`, which runs the owed files whose key has no verdict, and a written file changes the key of every file that reaches it (300 seconds). The outcome is one line on the next write: passed with what ran and was reused, failed with each step that failed and the command to run again, or a step not run (no Prettier installed, a `spnutils` with no `apps lint` or no `repo prove` yet, or out of time). A document and a file outside every node ask nothing, and the call that writes always returns at once.
**How** — the hook starts a detached copy of its own script (`--work`), which runs the three steps and leaves one line under the session's folder in the machine's temporary directory; the next call of the same session takes the line and removes it, so it is said once. `packages/plugin-spn-devex/src/scripts/checks/write-loop.ts` and `packages/plugin-spn-devex/src/scripts/events/written.ts`, proven in `packages/plugin-spn-devex/tests/unit/scripts/checks/t-write-loop.mjs`.

### A commit on a permanent branch is refused

**Why** — *work reaches `develop`, `qa`, `uat` and `main` only by a pull request* (the book's `02-scm.md`). A commit made there cannot be pushed as a pull request's branch, so the mistake costs a rewrite of the branch.
**What** — a Bash `git commit` is refused when the checkout it runs in is on one of the four branches. The refusal names the branch and the pull request, and says to commit on the workstream's branch, `feat/<NNN>-<subject>`. A commit on any other branch, a detached `HEAD`, a `--dry-run` and a call that is not a commit get no verdict.
**How** — the check reads the call with `readCommits` in `lib/command-reader.ts`, which gives each commit the folder it runs in, so a `cd` or `git -C` into a feature branch moves where the commit is read. It then asks git for `branch --show-current` and nothing else. `packages/plugin-spn-devex/src/scripts/checks/permanent-branch.ts`, an entry in the `CHECKS`, proven in `packages/plugin-spn-devex/tests/unit/scripts/checks/t-permanent-branch.mjs`.

### A block `spnutils` writes is never edited by hand

**Why** — *the text between the `spnutils:agent` markers is written by a command*, so a hand edit there is lost at the next sync. The generated-file guard refuses whole files, and this block sits in files that also hold a person's own text.
**What** — an `Edit` whose `old_string` sits between the markers is refused. A `Write` is refused where its text between the markers differs from the file on disk. The refusal names `spnutils workspace agent-sync` and `spnutils repo agent-sync`, the commands that write the block. An edit below the end marker passes, and so does a `Write` that keeps the block's bytes. A Bash call that runs either command is not judged, because the command writes the block itself.
**How** — a marker counts only where it is a whole line: `<!-- spnutils:agent:begin -->` and `<!-- spnutils:agent:end -->`. A file that quotes a marker inside a line holds no block, so source code and plans that name the markers are left alone. A plugin imports nothing from `spnutils`, so the marker lines are written here a second time. The header of the file names their source, `managed-keys.ts` in `spn-support-ts`. `ToolInput` carries `old_string` and `replace_all` for this guard. `packages/plugin-spn-devex/src/scripts/events/pretooluse.ts`, beside `generatedRefusal`, and `packages/plugin-spn-devex/src/scripts/lib/payload.ts`, proven in `packages/plugin-spn-devex/tests/unit/scripts/events/t-pretooluse.mjs`.

### An arc's tables are judged whole when the arc is written

**Why** — *a step row with a wrong cell count is read one cell to the left*, and nothing said so until the close. In workstream 008 the close found 41 such rows at once. A preview named without a link showed on the page as plain text, and nothing reported that either.
**What** — on a write of an arc file, a step row whose cell count differs from its header's is reported with its number and both counts. A row of the arc's Previews table whose File cell holds no link is reported too, and the note shows the link form. A pipe written with a backslash before it stays inside its cell, so a row that holds one is not reported. A section that reads `None.`, an arc with no Previews section, and an arc of workstream 008 are left alone.
**How** — an `Edit` carries only its replacement, so the edit is applied to the file on disk and the whole arc is judged. Both findings are notes, and the write goes ahead. The close gate's reader splits a row the same way, so the gate and this check read one row as the same cells. `docs cycles` prints an unlinked preview row as a `!` line. `arcSteps` and the Previews reading beside it in `packages/plugin-spn-devex/src/scripts/checks/doc-check.ts`, `previewsOf` in `packages/plugin-spn-devex/src/scripts/commands/docs/cycles.ts`, and `mdTables` in `packages/plugin-spn-devex/src/scripts/checks/split-plan.ts`, proven in `packages/plugin-spn-devex/tests/unit/scripts/checks/t-doc-check.mjs` and `packages/plugin-spn-devex/tests/unit/scripts/commands/docs/t-cycles.mjs`.

### A card in an approach page's Open is asked for its Views part

**Why** — *a card showed the option the agent preferred, and nothing on it said whether any other role had read the choice*.
**What** — on a write of an approach page, a card in the `Open` section with no *Views* part is reported as a RULE finding, beside the findings for a card with no options table or no recommendation. A card in `Deferred` is not asked for it, and no check reads the part in a reply.
**How** — the check reads presence only: an element of class `sds-key` whose text is `Views`, inside the card. The word in the card's title or prose is not the part, and what the part says is never judged. The finding is a note, and the write goes ahead. `openCards` in `packages/plugin-spn-devex/src/scripts/checks/doc-check.ts`, proven in `packages/plugin-spn-devex/tests/unit/scripts/checks/t-doc-check.mjs`.

### The session's first screen is read from the ground

**Why** — *the workspace is discovered, never declared*. A file naming the members in prose is wrong the first time somebody clones another repository, and a repository that is absent is not missing.
**What** — nothing in the opening screen is typed. The script walks the root, reads each `spn.devex.repo.json` for the world and the stack claim, checks the wiring that claim implies, and lists every workstream in all three states. Where no manifest exists anywhere, it asks instead of reading and points at the `bootstrap` skill.
**How** — before it reads anything, the script fetches every member's `origin` in parallel and gives up on whatever has not answered within five seconds, so three remotes that never answer cost one budget and the window still opens. The branches behind their base then add one clause to the status line for each base, `N branches behind origin/<base>, rebase before the next push: <repo> <branch> by <count>, …`, where the base is `develop` unless `branch.<name>.spnBase` records another; a permanent branch and a detached `HEAD` are never told to rebase. The clause names the three most behind and ends `and N more, listed by spnutils workspace status` for the rest, because the list grows with the workspace and the text does not: a worktree set holds a member for every worktree, and sixteen behind, each with its own clause, took this text past 8,192 bytes. The first reply opens with the welcome, whatever the prompt, then **one status line** — `7 repos · 1 workstream open (008) · 3 other windows open here` — that drops any part reading zero and adds a clause, never a second line, for an unwired repository, a stale plugin, or a rung below an ordinary session. The tables of repositories and workstreams, and the one open question, are held back for when you ask: a reply opening on a table shows numbers before anybody asked for them. Every read is wrapped and the exit code is always zero, because this output is the session's first screen and a crash here is a window that opens on a stack trace. `packages/plugin-spn-devex/src/scripts/events/orientation.ts`.
**The instruction leads what the agent reads, and the text stays under 8,192 bytes.** Claude Code shows the agent only the first 2 KB of a long session-start text and keeps the rest in a file, so a test fails when the text of this workspace reaches 8,192 bytes. `WELCOME_LEAD`, the line that says to open with the whole welcome word for word, stands above the welcome, and a test proves the lead line, the welcome and the status line end inside the first 2,000 bytes. The developer's pane, `systemMessage`, does not carry the lead line. The session start writes which welcome it sent into the window's note, and the `welcome` check judges a first reply only where that note says whole, so a window that was given the short form is never held to the long one. Where the first reply still leaves part of the welcome out, the Stop hook's `welcome` check names the missing part and asks for one line saying it was missed, never a second welcome: a later reply that prints it again shows a short welcome and then a long one. `checkWelcome` in `packages/plugin-spn-devex/src/scripts/events/stop.ts`. The fetch and the clause are `fetchMembers`, `lateBranch` and `lateClauses` in `packages/plugin-spn-devex/src/scripts/events/orientation.ts`, proven in `packages/plugin-spn-devex/tests/unit/scripts/events/t-orientation.mjs`.

### The short rules are printed once, at session start

**Why** — *the agent follows only the rules it has read* (the book's RULE.DEVEX.AGENT.089). A reference is read when a skill names it, and a reply in the middle of an arc calls no skill. So the rules on views and on the shape of a reply did not reach that reply.
**What** — the session-start script adds a block to what the agent reads, after the ground and its note: the heading *The short rules*, then ten list lines. They cover views in a discussion about a shape, the three signs and what each number of signs brings, a view in its own voice, a reply that reads as one person talking to another and takes its register, its icon and its shape from the moment, a decision that sets a shape, structure before content, the two cases of **Needs you**, and who manages arcs and workstreams. The last line says that no script judges a prompt. The developer's pane does not show the block. Day zero prints it too.
**How** — each line ends with `→`, the path of its reference from the plugin's root, `§`, and the heading that holds the rule whole. The lines are typed in the script, as the welcome is, because the plugin runs where the book is not present. Nothing reads the prompt. `SHORT_RULES` and `shortRules` in `packages/plugin-spn-devex/src/scripts/events/orientation.ts`, proven in `packages/plugin-spn-devex/tests/unit/scripts/events/t-orientation.mjs`, which opens every file a line names and looks for every heading.

### A child agent's turns are logged when it stops

**Why** — *a window's cost is read from telemetry by a plugin command, never from a transcript* (the book's RULE.DEVEX.AGENT.082). `Stop` records the turns of the window, and a child agent stops through another event, so its turns were in no log.
**What** — `SubagentStop` runs one script. It reads the child's own transcript and logs each turn once, by message id, as `TURN` rows carrying the child's `agent_id`, the session and the part its launch named, so `plugin cost show` counts the child. A second stop of the same child logs only the turns it gained since the first. It writes nothing while recording is off, says nothing to the child, never blocks it, and exits zero on a payload it cannot read. A review panel's verdict is written here when the stop carries it, and otherwise at the next turn end, from the finished transcript.
**How** — Claude Code hands this event the child's transcript in `agent_transcript_path`; its `transcript_path` is the window's, and the script does not read it. The turns are recorded by `recordUsage` in `lib/usage.ts`, the function `Stop` uses for the window. `packages/plugin-spn-devex/src/scripts/events/subagentstop.ts`, wired in `hooks.json`, proven in `packages/plugin-spn-devex/tests/unit/scripts/events/t-subagentstop.mjs`.

### A session is named for the workstream and the arc it works on

**Why** — *a window is found in the session list by its name* (the book's RULE.DEVEX.WORKSPACE.222). A name that says nothing about the work makes the developer open each window to find one. Claude Code reads a session's name from a hook on two events, `SessionStart` and `UserPromptSubmit`, and only the prompt says which work the window takes.
**What** — `hooks.json` runs one script on `UserPromptSubmit`, with no matcher. A prompt that names exactly one workstream folder that exists in `open/`, `backlog/` or `closed/` names the session after that folder, such as `020-agent-workstream-improvements`. That form is given only while nothing is recorded for the session. A prompt that holds a handover block names the session from its `continue:` line: the workstream's number, the arc (`N<nnn>`, `ideate` or `follow-ups`) and the subject from the arc's `state.json`, such as `020-N011 artifacts-by-domain`, from `arcs/N011/state.json`, or `020-ideate`, from `arcs/ideate/state.json`. A handover names its workstream by the folder or by the number: `025-partner-web, N011` and `025 · N011` name the same workstream, because a number is never given to a second workstream, and `025` is the one folder that begins `025-`, in whichever state holds it. A prompt with no handover binds a workstream only by its folder's name, because a three-digit number in ordinary text is too often something else. A handover whose arc has no `state.json` subject in `arcs/<arc>/` gives the folder's name, and so does the reload form of `continue:`. A prompt that names no workstream gets no answer, and neither does one that names two with no handover. The script answers only where the name differs from the one it recorded last. Claude Code keeps a typed name and a given name in one record, so an answer on every prompt would write over the name the developer typed. A later prompt that names another workstream changes nothing, so a session keeps the arc it started on.
**How** — the answer is `{"hookSpecificOutput":{"hookEventName":"UserPromptSubmit","sessionTitle":"<name>"}}` on stdout. The record is one file for each session, `.spndevex/.debug/names/<session id>.json`, and it holds the name and its form. It is written before the answer is printed, and a name that cannot be recorded is not given. A payload with no session id gets no record and no name. The first workstream the `continue:` line names is the one the window works on. The arc is read only from the text before a second workstream, so the arc that waits in the reload form is not taken. The handover's lines and the patterns for a workstream and an arc are the ones the Stop hook reads, imported from `stop.ts`. Every error ends in exit 0 with nothing printed, and the script starts no other program. A run is timed as `prompt › name` and `events › prompt`. `sessionName` and `nameToGive` in `packages/plugin-spn-devex/src/scripts/events/prompt.ts`, proven in `packages/plugin-spn-devex/tests/unit/scripts/events/t-prompt.mjs`.

### A window's workstreams are bound by the path it wrote, and every hook speaks only of them

**Why** — *a window on one workstream was asked for the cards of another* (the book's RULE.DEVEX.WORKSPACE.236, from RULE.DEVEX.WORKSPACE.197 and RULE.DEVEX.WORKSPACE.198). The Stop hook took any workstream whose folder name appeared in the text of a write, a log line included, and kept it for ever, and the note before a tool runs read every open workstream with no window at all.
**What** — a window **owns** the workstream its first prompt names and every workstream a handover's `continue:` line opens with or gives work to, or, when nothing names one, the first folder a write of the window went inside; any other folder it writes inside it only **visits**, and so does every workstream a handover names after `also open:`, on a line of its own or inside `continue:`, or only waits on or cites; a visit never becomes ownership. For a visited workstream only the single-file standard on the file written and the notes rule for an arc the window itself changed apply, never its cards, `needs-you`, handover or rows. A read, a mention, a brief and a prompt that names two workstreams tie nothing. Every message names the workstream and the tie. A window that owns none hears nothing about a card, a page, an arc or a row, and a workstream that leaves `open/` drops out. A call a child makes binds its window, because it carries the window's session id, and the child itself hears no card or page note. A note before a tool runs is said once for one finding and again only when the finding changes. The session-start listing, `release-go`, the close gate and the checks of one written file stay across the workspace, because each names a version, a folder or a file. Every hook finds its workspace through `eventWorkspace`, which reads above the event's `cwd` and then above the project directory, and writes nothing outside both, so a hook whose last directory is outside the workspace still hears its checks. `corpus` does not stay across the workspace: it runs the docs commands only over the repositories the window has written under by path (the note's `repos`), marks a finding in a file that is changed and not committed as work in progress, and says of a replayed verdict only what its key compared. A child's writes count for the window because a child carries its window's session id; that is inferred and not yet proved, and where it is false the window hears less, which is the safe side.
**How** — `lib/window.ts` keeps one file for each session, `.spndevex/.debug/windows/<session id>.json`, removed after fourteen days: the workstreams bound and how, the time each arc was last written, and the last finding of each note told. `PreToolUse` records the paths a call writes (a file path, a shell write, a `mkdir`, the place a move lands) before any check reads them. `UserPromptSubmit` records the prompt and handover bindings: `bindNamed` for what the window owns, and `bindVisited`, which never turns an owned workstream into a visit, for what `also open:` names. Both write by a rename and never fail a call. `windowSet` and `windowWorkstreams` are the one reader, and they return the empty set for a window with no binding or no session id. `ownWorkstreams` in `split-plan.ts` gives the documents-first gate its pages, and `confirmed` looks for a go in the window's workstreams, and in every open one only where the window has none. A write made by an interpreter's own script, such as `python3` run from a heredoc, names no path the hook can read, so it binds nothing; the next `Edit`, `Write`, shell write or prompt does. `packages/plugin-spn-devex/src/scripts/lib/window.ts`, proven in `packages/plugin-spn-devex/tests/unit/scripts/lib/t-window.mjs`.

### An order asks for no screenshot unless the developer asked to see a look

**Why** — *an order proves a page by its computed values, and a picture is the developer's to ask for*. A screenshot in a written order costs a window to read and proves nothing a number could not.
**What** — a `Write` or `Edit` of `notes/<arc>/orders/*.md`, not its `.report.md`, is refused when a step asks for a screenshot (*shot*, *screenshot*, *take a picture*, `page.screenshot`, or a `.png` the step takes, captures, renders or saves) and the order cites no ask. A `.png` named alone is a file the step uses, such as an image imported as media, and asks for none. The ask is cited by a line containing *the developer asked to see*, or a quoted ask with a date and time. A line that says never to take one, and a section headed *Do not* or *Never*, ask for none. The refusal names the rule and says to use `spn-devex browser probe`. It is a refusal, as the agent-model check is, and it leaves the chain like any other. The agent-model check lets a launch that names no model take its agent file's model, else `sonnet`, and still refuses a fork.
**How** — `checkOrderPicture` in `packages/plugin-spn-devex/src/scripts/events/pretooluse.ts`, called by `dispatch` before the check list; an `Edit` also reads the file on disk for a citation the fragment does not carry. Proven in `packages/plugin-spn-devex/tests/unit/scripts/events/t-pretooluse.mjs`.

### The close is congratulated after it lands, not before

**Why** — *the close gate runs before the move and speaks only to refuse*. Congratulating from there would congratulate something that has not happened and might still fail.
**What** — `PostToolUse` on `Bash` reads the command's own `mv`, and when a workstream folder has actually moved into `closed/` it says what landed, counted from that page's split plan.
**How** — the subject is taken from the source of the move, because `mv <subject> closed/` is how a close is typed and the destination is then only a structural name. It reads the same parser the close gate refused with, so both count the same table. `packages/plugin-spn-devex/src/scripts/events/closed.ts`.

### A new window reads the standing directions first

**Why** — *a direction given in one window is lost in the next unless the window that opens reads it before it acts* (RULE.DEVEX.WORKSPACE.783 · MUST).
**What** — the session start quotes the bullets of the *Standing directions* section of each open workstream's newest handover (`notes/<arc>/work/handover*.md`, by time), under one heading naming the file, at most eight with the rest counted; a workstream with no such section prints nothing.
**How** — `standingDirectionLines` in `packages/plugin-spn-devex/src/scripts/events/orientation.ts`.

### An install that changes the plugins offers a new window

**Why** — *a window runs on the hooks, skills, refs and runbooks it loaded, so only a new window follows an install* (RULE.DEVEX.AGENT.103 · MUST).
**What** — the Stop hook's `window` check reads the spn-devex version this window loaded, from the `plugin.json` above the running hook, and the newest install the machine records. Where they differ, the developer is `PRESENT` by the same presence the window-size offer reads, has not said to stay, and no row or helper of the window runs, it asks the turn to write the handover and end with one line offering a new window, naming the version. It is offered once for each installed version, kept in the window's note, and never while the developer is away or watching.
**How** — `packages/plugin-spn-devex/src/scripts/events/stop.ts` (`checkInstallOffer`), with the versions read by `lib/plugin-version.ts`.

### A window's tokens are held by hooks that refuse at the line

**Why** — *each lever that keeps a window's tokens down is a hook that refuses the call at its line* (the book's RULE.DEVEX.AGENT.111). A line written in an order or a chapter is read once and forgotten a hundred turns later, and a child that ran past it spent the tokens before anyone saw. A hook is read on every call.
**What** — four levers, each with its line and what the hook does there. A refusal or a note always names the form to use instead, so it costs one turn where reading past the line cost every turn after it. The output-size check is a note after the run and never a refusal.

| Lever | The line | What the hook does at it |
| --- | --- | --- |
| a child's size | the context or the turns its order names | `PreToolUse` reads the last usage in the child's own transcript and the child's turns so far, and refuses the next tool call once either passes the line. The refusal points at the report the order says the child owes, and the call that saves that report is let through, so the child writes it and stops |
| a file read | 20 KB | a `Read` of a file over 20 KB, with no range given, passes with a one-line note that names the file's size and the ranged form: search the file first, then read the lines needed. It is a note and never a refusal, because the refusal taught what the next call had to do anyway and cost a retry (RULE.DEVEX.AGENT.106) |
| a command's output | 10 KB | a command whose output passed 10 KB gets a note after the run, never a refusal, that names the narrowed form: the command again with its output written to a file, and the part needed read from there |
| the session-start output | 8 KB | unchanged: the text of the opening screen stays under 8,192 bytes, held by a test (§ *The session's first screen is read from the ground*) |

**How** — the child-size check reads the size from the last usage line in the child's own transcript, the file `SubagentStop` already reads (§ *A child agent's turns are logged when it stops*), and the line from the order the child was given. The Read check needs only the file's size, which is known before the call, so its note comes before anything is read.
**The gap the hook model leaves.** A command's output size is known only after the call has run, and a `PreToolUse` check sees only the command text. So the output check cannot refuse that first call; after the call it can only tell the agent that the output passed 10 KB and which narrowed form to use next. The book's output line is therefore held after the first overrun and not before it. The child check has a smaller gap of the same kind: it reads the last turn that finished, so its refusal lands on the call after the line is crossed.

### A branch that takes develop in is told what moved under it

**Why** — *a rebase, merge or pull from `develop` changes what the branch was built on, and the command's own output does not say what*. The next conflict, or a silent break, sits in a file both sides changed, and an arc's pinned fact may now describe code that has moved.
**What** — after a `Bash` call running `git rebase`, `git merge` or `git pull` that names `develop`, the agent is handed two lists as `additionalContext`: the files `develop` changed since the branch's old merge base that the branch also changed, and the facts pinned by this window's open arcs whose source has moved, read as `plan stale` reads them. Only an open arc is read; an arc that has landed pins nothing it is told of. It is a note and never a refusal. It is silent where the window has no workstream, a workstream has no arcs, the arcs pin no facts, or nothing overlaps and nothing moved.
**How** — the old tip is `ORIG_HEAD`, which git sets before the command moves the branch, and the old merge base is where that tip met `origin/develop` (or `develop`). The facts come from each arc's `facts.jsonl` through `factPinsOf` and `movedFiles` of `plan stale`, over the workstreams the window's note binds. `packages/plugin-spn-devex/src/scripts/checks/rebase-moved.ts`, the first of the three entries in the `CHECKS` list of `packages/plugin-spn-devex/src/scripts/events/rebased.ts` (the rebase reader, the merge reminder and the output-size note), proven in `packages/plugin-spn-devex/tests/unit/scripts/checks/t-rebase-moved.mjs`.

### A merge into develop is followed by a reminder to tell the open workstreams

**Why** — *a merge into `develop` is told to every open workstream whose set holds that repository* (the book's RULE.DEVEX.FUNCTION.071). A window that has not fetched learns of a breaking change at its next conflict. The line is for that window, and the merging window is the only one that knows what it changed.
**What** — after a `Bash` call that merges into `develop`, the agent is handed a reminder as `additionalContext`, once, naming each open workstream whose worktree set holds the merged repository and asking a log line only on this window's own arcs, never on another workstream's arc that holds the same repository (RULE.DEVEX.WORKSPACE.472 · MUST). The reminder names each workstream once and asks for one line for each: what changed, a dependency the merge added, and, for a breaking change, its cutover: what must land with it and in what order. It is a note and never a refusal, and it is silent where no open workstream holds the repository.
**Where the line lands.** The agent writes it, with the plugin's own workstream command, as one `note` line on the log of each running arc of those workstreams: `spn-devex workstream arc edit <arc> --note "…"`, which is the only writer of a log line. A workstream with no running arc is told nothing, because no arc is working on anything the merge could move. The hook only reminds, and the agent writes, because what changed is judgement and a script reads no diff.
**How** — the reminder is a check of the same shape as the one above: it reads the workspace's open workstream folders, their worktree sets and each arc's status, which `arcs/<arc>/state.json` already carries.

### A turn that ends warns, and refuses only what the developer reads

**Why** — *the turn is already written*, and a refusal at that point would only lose it. A warning makes the agent reply again, so a check speaks once in a turn and only about the session's own work (RULE.DEVEX.WORKSPACE.197 · RULE.DEVEX.WORKSPACE.198).
**What** — warnings for a reply that puts a decision with the card's shape incomplete, a reply that owes **Needs you** at its top and does not open with it — a reply that raises a card holds it there in full once, and a reply that waits names every card open from an earlier reply in one line, while a progress reply owes nothing — an answer logged in an arc whose notes (spec, plan, previews, samples) did not move in the same turn, a proposed arc carrying a review point to a later step of itself, an arc *this session* wrote to that still has runnable rows and no card open, a reply that passes work on and leaves an open card unnamed or carries a handover block that lacks a label, and the corpus questions a whole-tree read still owes. A page left stale, an arc that landed with a row undecided, and a handover whose values start in different columns each have a section below.
**Waiting parts and findings said once.** A part or a row that waits on something outside the window, a release of another repository, a sign-in or another window's hold, reads waiting on, with what it waits on, and is never named as ready, so the turn-end note does not send the agent to say it cannot run; while a go has a part not landed, the runnable check leaves its arcs to go-next (RULE.DEVEX.WORKSPACE.469 · MUST). A finding names only this window's workstreams and is kept by what it found, so an identical one is not said again until the cards, rows or files it names change, and the window finding and a corpus finding are said once in the window and never while an order runs (RULE.DEVEX.WORKSPACE.471 · MUST). The next-step line is part of `reply-shape`, with the rest of the reply's shape, and no separate go-next check sends the agent back for it. Each send-back the hook makes is a `DENY` row of `hooks.jsonl`, and `debug hooks show` reads them, answered or not, by the kind of check.
**How** — a check that spoke at the session's last Stop is skipped while `stop_hook_active` is true, because the reply is its answer; the baseline keeps what spoke earlier in the turn beside what spoke now. The cards, the four arc-to-page checks, `notes`, `carried` and `runnable` read the workstreams this window works on, taken from the window's note (the section above), and no others; a window with none is read for none. The baseline keeps no list of workstreams, and an old baseline that holds one is not read. Every message names its workstream by folder name, and a page or an arc by its path from the workspace. The baseline also keeps the cards open at the session's last Stop, so a card open now and not then is the one this turn raised. The **Needs you** check reads only cards this window raised: `workstream decision raise` records the raising window's session id (`raisedBy`, from `CLAUDE_CODE_SESSION_ID`) in the card's record, and a card open in this window's workstream whose raiser is another window is not put to this one. A card with no raiser recorded is judged as it always was. The Stop event does not say whether the agent now waits, so `workRuns` reads the rows of this window's arcs: while one is marked `in progress`, in an arc whose status is not terminal, the reply is a progress reply and no line is owed for an older card; a row whose order is out with an agent counts as work that runs. A card this turn raised is asked for in full either way. A line that names a card open before this turn is set aside before the reply is read for a choice by letter, so the one line of an older card, with its recommended letter, never draws `reply-shape`. The baseline also keeps each open arc's log entries (hashed), its notes' size and time, and its status, so a new `answered` entry, for a card a preview shows, is judged against notes that did or did not move. That `notes` finding is a note, not a refusal: it names the card and the preview, and a preview whose only change is the `open` block the command rewrote has not moved. An arc's notes are `notes/N<nnn>/spec.md`, `plan.md`, and every file under `previews/` and `samples/` in that folder; the warning names the spec and the plan by file and each of the two folders once. The arc number is read as the file name writes it, with one, two or three digits. `runnable` reads a baseline kept per session, under `.spndevex/.debug/stop/sessions/`, comparing each open arc's step-row hash against what this session last saw and reading the window's note for which arcs it wrote since its last Stop — so an arc another window is executing never fires here. An arc not stored `DECIDED`, or one holding the developer's wait, is never runnable, whoever touched it, and a row already marked `in progress <date> <time> <offset>` is named with its age rather than counted as unfinished, because somebody may still be on it. Such a row is not reported at all while an order for it is out: an order file under the arc's `notes/N<nnn>/orders/` that has no report beside it. A background agent is carrying the row out, and the window that sent the order has nothing to run. `[handover]` reads a pass-on only where a verb sends the work to another session, or the next session is said to start somewhere, and never where a session is merely named. It strips fenced blocks, code spans, block quotes and quoted text before it looks for that phrase, so a reply quoting the check's own words, or a `diff` block previewing a change, is never mistaken for one. `packages/plugin-spn-devex/src/scripts/events/stop.ts`.

### While a row is in progress, only a finding about the reply sends the agent back

**Why** — *every finding made the agent reply again, and the developer saw that reply* (the book's RULE.DEVEX.WORKSPACE.244). While an arc ran, a finding about a page or a docs tree produced a second progress reply that said nothing new.
**What** — while `workRuns` is true, four checks still exit 2: `needs-you`, `reply-shape`, `handover` and `welcome`. Each is about the reply the developer is reading. Every other finding is held, and the hook exits 0 when nothing else spoke. At the first turn end where no row is in progress, each finding that is still true is said whole. A finding that the agent fixed in between is not said.
**How** — a held finding is not stored as text. A Stop hook can keep one thing between turns, the session's baseline file, and it already compares against it. So a turn end that holds a finding writes the baseline with its marks where they were: the time, each arc's step-row hash, each arc's log, notes and status, and the pages already named for their own copy of the styles. An arc that is new since then takes its marks from now. The next turn end compares against the same marks, and the checks that read the files as they are find their finding again by themselves. The cards open at the turn end and the checks that spoke are written as always. `splitFindings` and the hook's last lines in `packages/plugin-spn-devex/src/scripts/events/stop.ts`, proven in `packages/plugin-spn-devex/tests/unit/scripts/events/t-stop.mjs`.

### A handover block is asked for once

**Why** — *a handover block is written once, in the reply that passes the work on* (the book's RULE.DEVEX.WORKSPACE.189 and RULE.DEVEX.WORKSPACE.198). The check had no memory of a block. Any later reply that named the next window was told to write the block again, and so was the reply that answered another finding on the handover reply. A pass-on over an open card was told to put the card in full.
**What** — the finding reads every text message of the turn from the transcript, not only the last: a block written in an earlier message counts as given, so no second one is asked for, and a turn with two blocks is told which was extra. Before a tool call, when a text message of the current turn holds a handover block, the agent is told once that the handover is the turn's last message; the tool still runs. When a reply holds a whole block, the baseline keeps a hash of the step rows of this window's arcs. While those rows have not moved, a pass-on with no block draws no finding. Once they move, the old block no longer says where to start, and a block is owed again. A block printed a second time is still read. A pass-on while a card is open is asked to name each open card in one line, on the block's `open:` line, and never to put it in full.
**How** — `givesHandover` reads a filled-in block with all nine labels. `stepsMark` hashes the step-row hashes of the arcs in the window's workstreams. `checkHandover` takes the answer as its fourth argument. A reply that puts a whole card is still left alone, because it asks a question and hands nothing over. `packages/plugin-spn-devex/src/scripts/events/stop.ts`, proven in `packages/plugin-spn-devex/tests/unit/scripts/events/t-stop.mjs`.

### A page left stale is named before the turn ends

**Why** — *the parts of a page that the arcs decide are produced, never typed* (the book's RULE.DEVEX.WORKSPACE.204). A page read `PLANNING` after arcs had landed, and its table showed arcs as proposed while they ran. The write-time check sees a page only when the whole page is written. So an arc that moves leaves the page stale, and nothing says so.
**What** — when the session's own tool calls wrote an arc this turn, the page of that arc's workstream is compared with its arcs. The comparison covers the Cycles table, the header's status, each preview's status against its arc's (RULE.DEVEX.WORKSPACE.251 · MUST) and the heading of `Open`. The command the warning names writes every part it asks for, the heading of `Open` included, so a page with no card ends the turn once it is written. Where any of them differs, one warning names the workstream and the command that writes all of them, `spn-devex docs cycles write <workstream>`. A turn that wrote no arc gets no warning, and neither does a workstream another session wrote.
**How** — the check reads `touched`, the arcs this window wrote since its last Stop (from the window's note), so a first Stop with no baseline compares nothing. For each workstream it calls `cyclesRule` and the header rule that `doc-check` applies when a whole page is written. The header's status follows the arcs: `PLANNING` while no arc is past `DECIDED`, `IMPLEMENTING` once an arc runs or has landed, and `DONE` when the workstream closes. `packages/plugin-spn-devex/src/scripts/events/stop.ts`, beside `checkArcToPage`, proven in `packages/plugin-spn-devex/tests/unit/scripts/events/t-stop.mjs`.

### An arc that lands is given the close gate's report

**Why** — *the close refuses a row nobody decided*, and it said so only at the close, when every arc of the workstream is read at once. The moment an arc reaches `LANDED` is the moment its rows are easiest to account for.
**What** — an arc this session wrote is read when it reads `LANDED` now and read another word at the last Stop. Its rows are read as the close gate reads them, and a row that reads empty or pending is listed in one warning. An arc whose rows are all landed, carried or deferred gets none. An arc that already read `LANDED` at the last Stop is not read again.
**How** — the baseline keeps each arc's status, so the change is known without a second file. The report's tally is a function that returns lines, shared by the Stop hook and by `split-plan.ts` run by hand. A tick with no date and no landed word reads as pending in both readers, `stateOf` and the Stop hook's `isDone`. `packages/plugin-spn-devex/src/scripts/events/stop.ts` and `packages/plugin-spn-devex/src/scripts/checks/split-plan.ts`, proven in `packages/plugin-spn-devex/tests/unit/scripts/events/t-stop.mjs` and `packages/plugin-spn-devex/tests/unit/scripts/checks/t-split-plan.mjs`.

### The handover's labels are read as one column

**Why** — *the labels form one column, so a missing line is visible* (the book's workstream chapter, § Stopping in the middle is a handover). A block with every label present passed whatever column its values started in, and the next window read a block it could not scan.
**What** — once every label is present, each value must start in the column that `do not touch:` sets. A block whose values start in different columns gets one `[handover]` warning that names the column. A continuation line is not read as a label, so a wrapped value passes.
**How** — the labels are `continue:`, `model:`, `read first:`, `pins:`, `state:`, `live now:`, `done when:`, `do not touch:` and `open:`. The longest is `do not touch:` and one space follows it, so a value starts at column 14, counted from 0. `checkHandover` in `packages/plugin-spn-devex/src/scripts/events/stop.ts`, proven in `packages/plugin-spn-devex/tests/unit/scripts/events/t-stop.mjs`.

### A call that would prompt only by its shape is told the plain form

**Why** — *an agent that joins two allowed commands costs the developer an approval nothing needed* (the book's delivery chapter, § The three permission tiers). The harness matches each part of a joined call on its own, so a `cd`, a pipe, a loop or a program's path sends for approval a call whose every command the floor allows.
**What** — a Bash call is split as the harness splits it, at `|`, `||`, `&&`, `;`, a lone `&` and a line break, with each `$( … )` read as a part of its own, and each part is matched against the floor's `Bash(…)` rules alone. A call the harness approves on its own passes with no hint and no denial: a `cd <dir>` followed by an allowed command, a read-only pipe and a join of allowed reads, such as `grep … | head`, `… | tail`, `wc`, `sort` and `ls a; ls b`. Where a composite holds a write, a loop or a program's path, so that each part no rule allows is a shape with a plain form and every other part is allowed, the agent is told the part and the plain form: `git -C <repo>` or the tool's own path option for a `cd`, one command per call, the program by its name for a path, and `run_in_background` for a trailing `&`. A plain allowed command, a part an `ask` or `deny` rule names, and a part no rule allows for what it runs hear nothing, because then the prompt is about what the call does. It is a hint that names the plain form and never a refusal (RULE.DEVEX.WORKSPACE.318 · MUST).
**How** — the floor is the workspace's `.claude/settings.json` and its `.claude/settings.local.json`, both read as the harness reads them, the workspace found as every hook finds it, by the folder holding `.spndevex/`; a rule `x:*` names `x` and what goes on after a space, `*` stands for any text, and any other rule is the command exactly. The check reads those two files and matches text, and it starts no other program. `packages/plugin-spn-devex/src/scripts/checks/command-shape.ts`, an entry in the `CHECKS` list of `packages/plugin-spn-devex/src/scripts/events/pretooluse.ts`, proven in `packages/plugin-spn-devex/tests/unit/scripts/checks/t-command-shape.mjs`.

### A move to DECIDED must quote words the developer typed

**Why** — *a go that quotes words nobody typed is the agent deciding for the developer* (RULE.DEVEX.WORKSPACE.058 · MUST, RULE.DEVEX.WORKSPACE.307 · MUST).
**What** — a call that moves an arc to `DECIDED` is refused when the words it quotes appear in no prompt of this window and in no log line of the workstream. The message names the arc and the quoted words, and asks for the developer's own, as they wrote them.
**How** — `packages/plugin-spn-devex/src/scripts/checks/arc-status.ts`, an entry in the `CHECKS` list of `pretooluse.ts`.

### How the work runs

**An ask about how the work runs is refused.**
**Why** — *the developer decides what is built and the agent decides how the work runs, so an ask about the second costs a turn for nothing* (RULE.DEVEX.AGENT.159, RULE.DEVEX.WORKSPACE.069 · MUST, RULE.DEVEX.WORKSPACE.467).
**What** — at the turn's end, a **Needs you** part or the reply's last paragraph that asks about the order of the work, the agent's own measurements, its files, its workspace, or an act a grant covers is sent back, and the agent is told to decide it and say the outcome. An ask is a leave-asking phrase, a go for, or a question mark. A card's line, a page to look at, an act no grant covers, a boundary and a new workstream pass. The message names the act and, for an act a grant covers, the rule and the settings file that holds it.
**How** — the allow rules are read from `.claude/settings.json` and `.claude/settings.local.json`. `packages/plugin-spn-devex/src/scripts/checks/how-it-runs.ts`, a check of the turn's end in `stop.ts`. It takes the acts and the reading of the settings that `standing-grant.ts` held, and the list of acts is the one the questions check reads at raise.

### Cards at raise

**A card about how the work runs is refused at raise.**
**Why** — *a card about running the work puts the agent's decision on the developer*.
**What** — raising a question card, or raising a suggestion, whose title and every option are acts of running the work is refused with its reason, before the record is written. In the builder's workspace, a workstream with an arc in `spn-claude-marketplace` passes, since the agent's design is then the subject.
**How** — `workstream decision raise` and `workstream decision raise --kind SUGGESTION` ask `checks/questions.ts`, which reads how-it-runs' list of acts. `packages/plugin-spn-devex/src/scripts/checks/questions.ts`.

### A partner's words

**A partner is not told about the book.**
**Why** — *a partner holds the plugins and not the book, so a reply that cites ours cannot be followed*.
**What** — outside the builder's workspace, a reply's prose outside code blocks that names a rule, decision or behaviour id of ours, a book, chapter or refs path, a skill step, or a hook or check by name, or that says an ask conflicts with them, is sent back. The partner's own ids, their files, SaaS Plane by name, code blocks and a reply to a prompt that named the book pass. The builder's workspace is not read. An approach page and a preview are read for the same list by the doc check, as a soft finding.
**How** — `packages/plugin-spn-devex/src/scripts/checks/partner-words.ts`, a check of the turn's end in `stop.ts` and of the doc check in `doc-check.ts`, which share the one list.

### A page is handed over as its whole `file:///` address

**Why** — *a bare name or a relative path cannot be pasted into a browser* (RULE.DEVEX.AGENT.113 · MUST, RULE.DEVEX.WORKSPACE.117 · MUST).
**What** — at the turn's end, a reply that hands over a page as a bare name, a relative path or a link whose text hides the address is refused, and the message says to write the whole `file:///` address.
**How** — `packages/plugin-spn-devex/src/scripts/checks/page-path.ts`, a check of the turn's end in `stop.ts`.

### A test result is never hidden

**Why** — *a result piped into `tail`, or an error sent to `/dev/null`, loses the exit status the proof stands on*, and an nx run replayed from its cache proves nothing about a tree that has changed since.
**What** — a test or check command is refused when its output goes through `tail`, `head` or `grep`, when its errors go to `/dev/null`, or, inside a proving row, when it is an nx run replayed from its cache over a tree that has changed. A run whose output goes to a file and whose status is echoed, the exit-read form, is accepted, because the status is kept, and so is an nx replay of an unchanged tree. The message says to run it alone and read its status.
**How** — `packages/plugin-spn-devex/src/scripts/checks/proof-run.ts`, an entry in the `CHECKS` list of `pretooluse.ts`, reading the command with `lib/command-reader.ts`.

### Plugins are installed by `spnutils workspace agent-sync`

**Why** — *a raw `claude plugin install` leaves the workspace's plugins at versions nobody chose* (RULE.DEVEX.AGENT.034 · MUST).
**What** — a `claude plugin install` or `claude plugin update` is refused, and the message names `spnutils workspace agent-sync`, run in this window, and says to read its plugin actions.
**How** — `packages/plugin-spn-devex/src/scripts/checks/plugin-sync.ts`.

### The developer's own browser profile is never opened

**Why** — *a launch on the developer's profile drives their signed-in sessions* (RULE.DEVEX.UTILS.074 · MUST).
**What** — a Chrome or Playwright launch that names the developer's own profile is refused, and the message names `spn-devex docs page look` on the tool's own profile.
**How** — `packages/plugin-spn-devex/src/scripts/checks/browser-profile.ts`.

### A commit and a pull request carry the session's signature

**Why** — *a commit without its trailer and a pull request without its closing line cannot be told from work nobody signed* (RULE.DEVEX.WORKSPACE.756 · MUST).
**What** — a `git commit` whose message (`-m` or the file `-F` names) does not end with `Co-Authored-By: Claude <model> <noreply@anthropic.com>` is refused; a `spnutils repo pr open` with no `--body`, or a body that does not end with the `🤖 Generated with [Claude Code]` line, is refused; the command names the repository and the head itself, so only the body is read, and a body given as `$(cat <file>)` is read from the file. A commit that takes no message from the call, and a dry run, pass.
**How** — `packages/plugin-spn-devex/src/scripts/checks/signature.ts`.

### A runbook step is run in the form its runbook writes

**Why** — *a grant is a permission rule matched as text, so a step written another way matches no rule and is refused with nobody there to answer* (RULE.DEVEX.WORKSPACE.776, RULE.DEVEX.WORKSPACE.775 · MUST).
**What** — `spnutils repo pr open` and `spnutils repo pr merge`, the pull request's two steps, are held to the named parts of the forms the runbook steps write, read from the runbook pages the plugins carry: the form's named parts are written as written; other options the command accepts may follow. A short spelling of a named part, a part missing or the parts out of order is refused; the refusal names each written form with its runbook and step, and the allow rule in the workspace's settings that names the same command. A `<placeholder>` takes one word that is no flag, `"…"` any one word, and a `[…]` part is not held. A call that keeps its form but matches no allow rule written for it is told, never refused. A promotion and a merge down are not held, since their branch is any permanent one; `git push` is not held, since its grant is a wildcard and a forced push is denied by the settings; and a release is not held yet. With no runbook page or no settings file that reads, a held act passes, and a bundle with no `refs/runbooks` above it says so on stderr.

**A raw call is refused, naming the `spnutils` form** (RULE.DEVEX.FUNCTION.146 · MUST): a flow with rules runs through `spnutils`, a single local git step runs as `git`, and `gh` is for reading. A raw `gh pr create`, `gh pr merge` or `aws` is refused whatever its options, with no runbook page read, and the refusal names the command that runs it: `spnutils repo pr open` (and `spnutils repo promote` or `spnutils repo backmerge` for a permanent branch), `spnutils repo pr merge <n>`, or `spnutils infra`. It reads past an option written before the verb (`gh -R <repo> pr merge`) and a `NAME=value` before the program; a call's `--help`, a `gh` read such as `gh pr view` or `gh pr checks`, and a word that only names `aws` pass.
**How** — `packages/plugin-spn-devex/src/scripts/checks/runbook-form.ts`.

### Nothing that names a local build leaves the machine

**Why** — *nobody else has this machine's store, so a `-local` version or a store path that reaches a branch others build on breaks every build but this one* (RULE.DEVEX.FUNCTION.143 · MUST).
**What** — a `git push`, `spnutils repo pr open`, `spnutils repo pr merge`, `spnutils repo promote`, `spnutils repo backmerge`, a raw `gh pr create` or `gh pr merge`, or any command with `--cloud` is refused while the manifests `HEAD` holds (every `package.json`, `pnpm-workspace.yaml`, `pnpm-lock.yaml`) name a `<x.y.z>-local.<n>` version or a path under `.saasplane/state/store/`. It reads the committed tree with `git grep`, never the working tree, so an uncommitted local switch passes and a committed one is refused. The refusal names each file and the switch-back, `spnutils apps pins switch --to registry`. A test fixture's manifest, a repository with no manifest, a dry run and a folder git cannot read pass.
**How** — `packages/plugin-spn-devex/src/scripts/checks/local-pin.ts`.

### A server outlives the window that starts it

**Why** — *a review link that dies when the window closes sends the developer to an empty page (RULE.DEVEX.WORKSPACE.806 · MUST)*.
**What** — a server started as a background task of the agent, or with a plain `&`, is refused. `spnutils apps start`, `nohup … & disown` and `setsid` pass, since their parent chain reaches the system's first process.
**How** — `packages/plugin-spn-devex/src/scripts/checks/service-outlives.ts`.

### A migration never changes a table's columns in alpha

**Why** — *a table created in one migration and altered in another is said in two places, and its data is reset anyway (RULE.DEVEX.FUNCTION.129 · MUST)*.
**What** — a write of a migration that adds, drops, renames or alters a column is refused, naming the `CREATE TABLE` to edit. A constraint, an index, a policy and a comment pass.
**How** — `packages/plugin-spn-devex/src/scripts/checks/alter-migration.ts`.

### One heavy run at a time on a machine

**Why** — *two proofs side by side starve each other, and two against one repository read each other's result files (RULE.DEVEX.FUNCTION.082 · MUST)*.
**What** — a whole proof, a release, a test run or a showcase build is refused while another runs, in whatever repository, naming its process. It reads the machine's processes, so nothing is left to clean up. A run narrowed to a suite, a node or what changed, a plan, a dry run and a command that waits for the machine's lock pass, and so does a machine whose processes cannot be read.
**How** — `packages/plugin-spn-devex/src/scripts/checks/heavy-run.ts`.

### A fan-out says its cost first

**Why** — *three helpers cost as much as an hour of the window, and a script often does the same work*.
**What** — the third helper launched in a turn is refused once, until the turn says how many run and about what they cost.
**How** — `packages/plugin-spn-devex/src/scripts/checks/helper-cost.ts`.

### The whole work is done after its audit

**Why** — *a workstream was called done with decided items nobody had looked for (RULE.DEVEX.WORKSPACE.808 · MUST)*.
**What** — a reply that calls a workstream, an arc or everything done is sent back once with no `Audit: <n> landed · <n> partial · <n> not landed · <n> superseded` line; so is a showcase called ready after a package build with no `spnutils apps gen symbols` since (RULE.DEVEX.WORKSPACE.807 · MUST), and a proposal shown in a turn that wrote no proposal file (RULE.DEVEX.AGENT.248 · MUST). On in a builders' workspace.
**How** — `checkAuditLine`, `checkSymbolsAfterBuild` and `checkShownStep` in `packages/plugin-spn-devex/src/scripts/lib/review-gates.ts`.

### A commit is told the review it owes

**Why** — *a reviewer the agent has to remember is a reviewer that is not launched (RULE.DEVEX.AGENT.205 · MUST)*.
**What** — after a commit that takes the patch past the floor, the agent is told to launch the change reviewer in the background, one at a time, with the files to read: generated and lock files left out, split past 60,000 tokens, and on the smaller model where every file is prose.
**How** — `reviewOwed` in `packages/plugin-spn-devex/src/scripts/lib/review-gates.ts`, said by `events/closed.ts`.

### A required key is provisioned in the change that adds it

**Why** — *the agent builds the app that reads a key, so it provisions the key and the developer only types values* (RULE.DEVEX.UTILS.548 · MUST).
**What** — a `git commit` whose staged lines, or with `-a` its tracked changes, add a `# REQUIRED in shell profile` key to an app's `apps/<app>/envs/*.env` is refused while the saasplane env's keep region lacks the key, naming it, its file and `spnutils workspace env set <key>`. Only key names are read from the keep region, and nothing prints the file. After an `env set` or `env rename`, the PostToolUse note asks the reply for one **Needs you** line naming the keys still unset.
**How** — `packages/plugin-spn-devex/src/scripts/checks/env-keys.ts`, with its note in `events/closed.ts`.

### Some files are never committed, and a merge is finished with `-i`

**Why** — *a workflow, the code owners, the deploy file and a debug folder reach every window that pulls* (RULE.DEVEX.WORKSPACE.757 · MUST, RULE.DEVEX.WORKSPACE.314).
**What** — `git add` or a path after the `--` of a commit that names `.github/workflows/*`, `.github/CODEOWNERS`, `deploy.yml`, `apps/service-platform-ts/.debug/` or any `.debug/` is refused; so is `--pathspec-from-file`, and a path-limited commit while `MERGE_HEAD` exists, which names `git commit -i`.
**How** — `packages/plugin-spn-devex/src/scripts/checks/commit-by-path.ts`.

### A helper's habits are held by the hook, not by one machine's settings

**Why** — *a helper that removes recursively, resets hard, edits in place or pushes from a script does it where no review reads it* (RULE.DEVEX.WORKSPACE.758, RULE.DEVEX.WORKSPACE.318, RULE.DEVEX.WORKSPACE.757 · MUST).
**What** — `rm -rf`, `git reset --hard`, `sed -i`, Prettier on a Markdown file and a push or commit inside a script (written, run with a shell, or passed to `-c`) are refused; a program run with a variable in front of it is noted. A raw `git stash` and `git worktree add` keep their own refusals.
**How** — `packages/plugin-spn-devex/src/scripts/checks/shell-refusals.ts`.

### An order's brief names its template

**Why** — *a helper that never opened its template writes the page without it* (RULE.DEVEX.WORKSPACE.554 · MUST).
**What** — a write of `notes/<arc>/orders/<part>.md` that names no template (`…-template.md`, `…-template.html` or a `template:` line) is refused, naming the order template.
**How** — `packages/plugin-spn-devex/src/scripts/checks/helper-template.ts`.

### A reply that retires the window takes the closing shape

**Why** — *a retire line in an ordinary reply skips the thanks and the handover the construct gives a close* (RULE.DEVEX.AGENT.170 · MUST).
**What** — a reply that asks for the window to be retired and opens with no closing moment's icon is sent back once with the shapes to use.
**How** — `packages/plugin-spn-devex/src/scripts/checks/close-format.ts`, read by the turn's end.

### The loop log records every step, and the ledger records every act

**Why** — *the work's escapes are counted by the step that should have caught them, and a claim of pushed, merged or released is read against what ran* (RULE.DEVEX.AGENT.214, RULE.DEVEX.AGENT.218).
**What** — `loop.jsonl` lines carry `{ts, window, work, step, event, kind?, path?, outcome?, ms?, tokens?}` and now include `cited`, `marked`, `card-raised`, `panel-verdict` and `fixed` beside the events built before. The window's ledger adds a serve started, a serve stopped and an install to the push, pull request, merge and release it held; a handover's `live now:` line is read against the serves still up. `debug loop show [--work] [--since]` lists the event counts and the escape rate for each step. Paths, kinds and counts only; the log is renamed at 20 MB and one previous file is kept.
**How** — `packages/plugin-spn-devex/src/scripts/lib/loop-log.ts`, `lib/window.ts` (`actOf`, `runningNow`), `lib/review-gates.ts` (`checkLiveNow`), `commands/debug/loop.ts`.

### A page is ready only after a template review, a changed command only after a run

**Why** — *a page called ready that does not match its template, and a command called done that was never run, are the two defects the review pass exists to catch* (RULE.DEVEX.AGENT.239 and RULE.DEVEX.AGENT.240 · MUST).
**What** — a reply that says a showcase or a site page is ready is sent back once while the window's ledger holds no template review, naming the checks and the Ready table; a claim of done after a commit that changed a command file (`commands/<group>/<name>.ts`) is sent back once while the ledger holds no run of `<group> <name>` after it. The ledger takes a template review from the surface review skill, `docs page check`, `docs page look` and `docs audit check`, and a command run from each Bash call that succeeded.
**How** — `packages/plugin-spn-devex/src/scripts/lib/review-gates.ts` (`checkTemplateReviewed`), `src/scripts/checks/changed-command.ts`, and the ledger in `src/scripts/lib/window.ts`, written by `src/scripts/events/closed.ts` and `src/scripts/events/pretooluse.ts`.

### A long walk keeps off the hot-reload server

**Why** — *a hot-reload server compiles each page as it is opened, so a long walk on it is slow, and what it serves is not what ships* (RULE.DEVEX.WORKSPACE.753 · MUST).
**What** — a Bash call that walks, audits or compares many pages against `:9448`, which stays the developer's review server, is refused once with the words of the build-once form: build once from develop, compare page text from the static files, and take screenshots only where the question is visual. One page opened there for the change being made passes.
**How** — `packages/plugin-spn-devex/src/scripts/checks/long-run.ts` (`walksHotReload`).

### An approval becomes patches before the work starts

**Why** — *after each proposal approval the agent should prepare its patches in detail and keep executing* (RULE.DEVEX.WORKSPACE.762 · MUST).
**What** — a reply that says a proposal is approved while none of the window's workstreams holds a row or a change-sheet entry is sent back once, naming `workstream row add` and `workstream sheet add`, the same-day change of rows when a proposal changes, and the CHANGED close of a superseded item. The close gate already refuses while a row is open.
**How** — `packages/plugin-spn-devex/src/scripts/checks/split-plan.ts` (`checkApprovalPatches`), read by the turn's end.

### A desk review reads each message as an item, and a decision is looked up

**Why** — *a reviewer who comments on a shown surface wants each message fixed in a batch, not a run's reminders and a proposal's record on every reply* (RULE.DEVEX.AGENT.238 · MUST), and *a decision is looked up and never invented* (RULE.DEVEX.AGENT.100 · MUST).
**What** — `spn-devex workstream review open <workstream> --surface <where>` and `review close <workstream>` (draft) keep one fact in the window's note, the workstream and the surface under review. While it is open the prompt hook gives the desk-review reminder in place of the change-mid-run and views text, and the Stop hook skips `proposal-record`, `how-it-runs` and `area-views` and keeps `reply-shape`. A helper's brief, the write of an order's brief and a reply that say a thing was decided with the developer and cite no card, decided line, rule, dated line or quoted words are refused, once, quoting the sentence. The enough checks of the loop (read, written, proven) are the ones built before: cited Today lines, one kind card for each first write under a 1,800-byte cap, and the change reviewer and the proof before *ready* for a patch past three files or a hundred lines.
**How** — `packages/plugin-spn-devex/src/scripts/commands/workstream/review.ts`, `lib/window.ts` (`openDeskReview`, `deskReviewOf`, `closeDeskReview`), `events/prompt.ts` (`deskReviewReminder`), `events/stop.ts`, `checks/decided-anchor.ts`.

### A command group's usage is learned from the CLI's own error

**Why** — *the error a command prints names the shape it wanted, so a check that sends the agent to read the usage first spends a call to say what the error says* (RULE.DEVEX.AGENT.163 · GUIDE).
**What** — no check refuses the first write of an `spnutils` or `spn-devex` group for want of reading its usage. A bare group prints its usage and exits 0, and a bad option prints the one line of usage for that action.
**How** — `commands/` through `runCommand` in `packages/plugin-support-lib/src/lib/command.ts`; the hook has no check for it.

### A page states what is true now

**Why** — *a page that tells its own history is read as if the history still held* (RULE.DEVEX.WORKSPACE.247 · MUST, with RULE.DEVEX.WORKSPACE.142 · MUST for code).
**What** — a write of the book, a ref, a repository's docs or a workstream page is refused when it holds "formerly", "renamed from", "moved from", "replaced by" or "legacy". Logs and registers keep history, so this check never reads them. `comment-check` shares the finding for code.
**How** — `packages/plugin-spn-devex/src/scripts/checks/no-history.ts`.

### A drawing keeps the spacing the figure contract sets

**Why** — *a label that touches its box is read as part of it*.
**What** — a page write that carries a drawing is measured with the measure `docs figure` already uses, and a drawing below the spacing contract is refused. The message names the label and its clearance.
**How** — `packages/plugin-spn-devex/src/scripts/checks/figure-spacing.ts`, reading `lib/figures.ts`.

### A guide names the `spnutils` command

**Why** — *a guide that runs `npx` or `pnpm` teaches a path the paved road does not take*.
**What** — a write of a guide that holds an `npx` or `pnpm` command is refused, and the message names the `spnutils` command that does the job.
**How** — `packages/plugin-spn-devex/src/scripts/checks/guide-commands.ts`.

### SQL in a preview follows the grammar

**Why** — *a table drawn in a preview becomes the table the migration writes*, so a plural name, a missing schema or an index named by habit is cheapest to refuse where it is first drawn.
**What** — a write of a workstream's `notes/N*/preview.html` or `samples/` that holds SQL is refused, by rule name, where a table is not `{prefix}_{entity}`, snake_case and singular, or names no schema; sits outside its owner's schema; carries an enum not ending `_type`, an index not starting `idx_{table}_`, a unique constraint not `uq_{table}_` or a JSON column not ending `_json`; or is a business table whose tail is not `created_at`, `updated_at`, `created_by`, `updated_by`. This half does not cover two things. A preview names no module for the check to read, so the module prefix is judged only in a migration, by the apps half, and at `MIGRATE`'s catalog check. And the audit tail accepts any in-order subset that holds `created_at`, because the book does not fix which pairs a shape drops.
**How** — `packages/plugin-spn-devex/src/scripts/checks/sql-sample.ts`, beside the page checks that already read these writes; the four rules are written once in `packages/plugin-support-lib/src/lib/sql-grammar.ts`.

### A set of records on a page is bounded

**Why** — *a section that maps a whole dataset runs as long as the dataset does*, and a reader scrolls past what they came for; the bound is cheapest to ask where the page is first written.
**What** — a write of a site page (a record's `body.md` or a content page) or of a Markdown sample in a workstream's `samples/` folder is refused where a section holds a `::dataset` leaf, or an `:::items` block given a `source`, with no `limit=` of 24 or fewer, no `filter=` and no `view=pager` in the same section. A section is the text under one `##` heading, and the check reads the Markdown being written, since a hook never sees a built page. A section that comes to more than three screens of 900 px (a table row counts 48 px, a row 72, a fact 40, a grid item 80, a line of prose 28) is told to split, as a note and never a refusal.
**How** — `packages/plugin-spn-devex/src/scripts/checks/dataset-cap.ts`, registered beside the SQL check in `events/pretooluse.ts`; the `::dataset` leaf is read as `block-spellings.ts` reads it.

### A dataset record has one writer

**Why** — *commands are a dataset's one writer in every place* (RULE.SUPPORT.APPS.360), because a command keeps definitions, codes, links and the `createdAt` and `updatedAt` stamps consistent, and a hand edit can break any of them where the dataset check finds it only later.
**What** — a Write, Edit or MultiEdit of a `.json` or `.jsonl` file under `data/datasets/**/records/**`, a site's `data/sites/**/records/**` (a site is a dataset of the site contract), or a built bundle's `artifacts/**/records/**`, is refused. The refusal names `spnutils data record update <dataset> <definition> <id> --set …` with the dataset's code and the record type read from the path, and the other record commands (`add`, `append`, `activate`, `deactivate`). A `.jsonl` file is a LOG record type's part file, so its refusal names `spnutils data record append <dataset> <definition> --file …` and never `update`. For a bundle's copy it says to change the source record and rebuild. A record's Markdown body, `dataset.json`, `definitions.json` and `assets.json` are not records, and pass.
**How** — `packages/plugin-spn-devex/src/scripts/checks/record-write.ts`, registered beside `estate-card-first` in `events/pretooluse.ts`; two patterns over the path, one for a dataset or a site in git and one for a built bundle, and no file read.

### A page title is a topic name

**Why** — *a heading that runs on is a sentence that belongs under it*.
**What** — a write of a page whose subsection heading runs past five words or holds a comma is refused, and the message names the lead line the sentence moves to. A card keeps its question as its heading. `workstream arc edit` applies the same rule to an arc title (see the scripts doc).
**How** — `packages/plugin-spn-devex/src/scripts/checks/page-title.ts`.

### The plugin's copy of a template is changed in the book first

**Why** — *the plugin's copy is written from the book, and a direct edit is lost at the next write* (RULE.DEVEX.WORKSPACE.229 · MUST).
**What** — a direct write to the plugin's copy of the book's templates is refused, and the message names the book's template and `spn-devex restates files write`.
**How** — `packages/plugin-spn-devex/src/scripts/checks/restates-first.ts`.

### A closing moment has one shape

**Why** — *a close told five ways meant a developer could not tell a landing from a handover* (RULE.DEVEX.AGENT.170 · MUST).
**What** — six moments, each with the result it is read from and the shape it holds: a row that lands (`### ✅`), a release that ships (`### 🚢`), an arc that lands (`## 🏁`), a handover (`## ✈️`), a window's handover that is done (`## 🛬`) and a workstream that closes (`# 🚀`). A moment is read only from the result of the command that makes it: the row and the arc from the result of `row state … landed`, the handover from the result of `workstream handover`, and the workstream from the success text of `workstream close`. A release and a window's handover done have no such result, so a reply that opens with either is held to its shape and neither is demanded. A reply with a table row, a commit hash, or a bare arc, suggestion, card or row number is sent back.
**How** — `checkCloseMessage` reads the moment from the turn's tool results and holds the reply to its shape. `CLOSING_SHAPES` is parsed from the agent reference's table of closing moments, so the shapes are written in one place, and `openingOf` reads the heading a reply opens with. `packages/plugin-spn-devex/src/scripts/events/stop.ts`.

### The welcome realizes the construct

**Why** — *the agent is a Foundation construct, and the plugin realizes it* (FDN.AGENT.09). A partner installs the plugin and never holds the book, so the welcome has to be in the plugin's own code.
**What** — the name and the builder variants: the heading for a first visit or for a return, with the person's name left out when it is not known, and the partner sentence, said only in a builder's workspace. The words are the construct's, word for word.
**How** — `welcome()` in `packages/plugin-spn-devex/src/scripts/events/orientation.ts` keeps the construct's words in code, as `SHORT_RULES` keeps the short rules, and a test holds them to the construct.

### A report is written only when somebody asks

**Why** — *a report nobody asked for costs a window to write and another to read* (RULE.DEVEX.WORKSPACE.212 · MUST).
**What** — a write of a report is refused when no prompt of this window asks for one.
**How** — `packages/plugin-spn-devex/src/scripts/checks/report-asked.ts`.

### A write into a repository needs the go of the arc that names it

**Why** — *a go on one arc does not cover another repository's code* (RULE.DEVEX.WORKSPACE.239 · MUST).
**What** — `confirmed` refuses every write into a repository that no go covers. The go that counts is the one on the arc that names the repository, and the message names both. A read is never refused.
**How** — `packages/plugin-spn-devex/src/scripts/checks/confirmed.ts`.

### Documents land before the code of their repository

**Why** — *the documents say what the code is built to* (RULE.DEVEX.WORKSPACE.320 · MUST).
**What** — `documents-first` reads the arc's own rows and refuses a write under `src/` or `tests/` while that repository's documents row has not landed. The message names the row.
**How** — `packages/plugin-spn-devex/src/scripts/checks/split-plan.ts`.

### A whole suite runs only in the proving row

**Why** — *a whole suite after every row costs minutes each time, and the proof is one run at the end* (RULE.DEVEX.WORKSPACE.207 · MUST).
**What** — `test-run` also refuses a whole tier, a full app run, and a whole suite by any runner a repository declares, such as `node packages/<p>/tests/run.mjs`, unless a proving row of the arc is in progress or the go's plan has started a full run (the section below). A full run of the same tree is credited, and is not asked for again. While work is under way, only the tests of what changed run, and an order's test commands are the tests its row's entries name.
**How** — `packages/plugin-spn-devex/src/scripts/checks/test-run.ts`, with the runners it knows kept in one list that the timing reads too.

### A helper starts only from a part of the plan

**Why** — *an order cut by hand drifts from the sheet it was meant to carry out*.
**What** — once a go has a plan, the launch check refuses an order that names no part of it, and prints `workstream go show` and says to launch the part's own brief. `test-run` refuses a whole suite in the middle of a pass and names `workstream go start <part>`, which marks a baseline or full run as running so the suite may run.
**How** — the plan is the lead arc's `go.json`, read by `lib/workstream.ts`. `packages/plugin-spn-devex/src/scripts/checks/test-run.ts`, and the launch check beside it in the dispatcher.

### Each moment of the loop names the go's next step

**Why** — *a plan the agent has to remember is a plan it forgets*.
**What** — the session start names each running go in one line: its parts running, held and ready, and the next step. The prompt adds a reminder to the agent while a go has a part running or ready: read the message for what it changes, and follow the steps of a change mid-run if it changes running work. Once in every 20 minutes of the go, the prompt also carries the heartbeat (RULE.DEVEX.WORKSPACE.499): read the plan and each running run's newest output, stop a run that repeats one-cause failures and fix the cause, never end a turn on a helper's run while unlocked work is open, and give one short line on what landed. The turn's end tells the agent the next step when a part is ready and not started, or a helper's report waits to be folded, with no question open to the developer. It is a note and never a block on the developer. The close gate also refuses while `workstream go check` finds anything or a part has not landed.
**How** — `packages/plugin-spn-devex/src/scripts/events/orientation.ts`, `prompt.ts` and `stop.ts`, and `checks/split-plan.ts` for the close gate.

### The turn's end sends the agent back on what the developer reads

**Why** — *the developer reads the reply, and a rule that only warns about it is a rule nothing keeps* (RULE.DEVEX.WORKSPACE.189 · MUST, RULE.DEVEX.WORKSPACE.197 · MUST).
**What** — four checks of the turn's end refuse in this section and not warn. `runnable` refuses a reply that ends on a promise of the next step while an arc this window works on is decided, has a ready row and no open card. `reply-shape` also refuses a **Needs you** part that names a card or a suggestion by its number alone, and a reply that names a row or order number, an order's file, a bare suggestion number, a rule id, a check's file name, a named part of a go, an entry such as E7, or a path into an arc's notes work, orders or scripts: it is flagged back with the sentence to rewrite. An arc number, a card's number beside its words, and a link to a preview or a sample, pass. `cards` refuses a reply that names a question card no page of this window's workstream carries, one already answered, or one of another workstream, by number or in words, even with its workstream named, and on the `open:` line too, unless the turn's prompt names that card or workstream. `handover` also refuses a close or a handover that opens with a table, a hash heading or a count, or that has no paragraph on what was delivered and what was learned (RULE.DEVEX.WORKSPACE.206 · MUST). The doc check takes the same list of working detail for a write to an approach page or a preview.
**How** — the four checks sit in `packages/plugin-spn-devex/src/scripts/events/stop.ts` and `checks/questions.ts`.

### A page is judged by the template and by the book

**Why** — *the page template and the book's chapters are the standard, and a check that reads neither lets a page drift* (RULE.DEVEX.WORKSPACE.187 · MUST, RULE.DEVEX.WORKSPACE.228 · MUST, RULE.DEVEX.WORKSPACE.233 · MUST, RULE.DEVEX.WORKSPACE.238 · MUST).
**What** — `doc-check` refuses an approach page or preview that keeps a `{{…}}` slot or a template comment, holds a section its template does not, or puts a table in Overview. On a write to a book chapter it also runs the book's own check, and it names a compressed sentence as a note. For `comment-check`, an old name kept beside the new one in code, whether an alias export, a re-export under the old name or a `@deprecated` tag, is refused, because a rename changes every place at once (RULE.DEVEX.WORKSPACE.142 · MUST).
**How** — `packages/plugin-spn-devex/src/scripts/checks/doc-check.ts` and `checks/comment-check.ts`.

### Measuring is free; writing is the cost

**Why** — *telemetry must not make the gate slower*, and a gate that fails because timing failed is worse than a number nobody recorded.
**What** — every run is timed, every test runner the `test-run` check knows is timed, a repository's own included, so the plan prices a full run from real times, and so is each Bash command the agent runs through a program the filter names. Every row is one `SPDevExWorkspaceTelemetryRow`, at `v` 1. It opens with the thirteen fields of the base (`v`, `mtype`, `id`, `at`, `ms`, `session`, `agent`, `workstream`, `arc`, `part`, `skill`, `work` and `retryOf`), and its variant names its `event` and adds only what its kind needs: a check its `check`, `verdict` (PASS, NOTE or DENY) and `out`, a command its `call` (program, group and action) and `exit`, a test run its `test` and `status`, a model turn its `model` and `tokens`, a panel its `lens` and `verdict`. **One row is written for each check**, with the check's own time, and no row for the hook's whole run; `debug hooks show` adds an event's time up from its checks. **A row holds ids, times, counts and names, never what was typed.** The call's arguments are written nowhere, a Skill call writes only its skill, as a value of `SPDevExAgentSkillType` (null for a skill the copy does not know), and a value in `workstream`, `arc`, `part`, `retryOf`, `check` or `test.node` that does not match its pattern is written as null. **Errors and what followed are rows too:** a failed command, a check's DENY, a test run that failed and a helper launched again each have a row, and the row that retries one carries `retryOf`, the failed row's id. A send-back is a check row whose verdict is DENY, under `PreToolUse` or `Stop`, so no separate send-back log is kept. Whether any of it reaches disk is a switch the developer sets, and every path swallows its own errors.
**How** — `begin` touches no filesystem; the switch is read at the moment of writing, under a fixed size cap. **The ids come from what was launched**: a helper's rows carry the part its launch prompt names, read once, and a window's rows carry the workstream it owns and the arc or part its last workstream command named, until that part lands; a call that names no work keeps them, and a call that names other work replaces them. `retryOf` is worked out by the writer from the rows before it: the next call of the same program, group and action after a failed one, the next run of the same tier and node in the same part after a failed one, the helper launched again for the same part. **A Bash command is paired on its `tool_use_id`**: `PreToolUse` writes `telemetry/pending/<tool_use_id>.json` for a matched command while the switch is on, holding no arguments, and `PostToolUse` or `PostToolUseFailure` reads it, writes one row for the call with its time and exit code, and removes it; a background test run writes one row for each tier and node when its verdict lands, in place of the command's row. A failed call writes its `events › closed` row too, under `PostToolUseFailure`. A start file older than 600,000 ms is removed when the next one is written, because no foreground call runs longer. A log whose first line has no `v` is moved aside to `<name>.1.jsonl` before the writer appends, and every reader skips a row that is not `v` 1. The programs are `spnutils`, the plugin CLIs, `nx`, `git` and `docker`, and `.spndevex/.debug/telemetry/filter.json` adds or removes them. `packages/plugin-support-lib/src/lib/timing.ts` and `lib/telemetry-values.ts`; `packages/plugin-spn-devex/src/scripts/events/pretooluse.ts` and `lib/bash-timing.ts`.

### A direction is recorded

**Why** — *a direction the developer gave and no decision holds is lost at the next window*; on 12-26, of 28 quoted directions at least 23 left no record.
**What** — in a workspace whose dataset holds an open DOMAINS workstream, a main window's reply that quotes a direction (three words or more, in a sentence that gives it as the developer's) which no active decision's `words` holds is sent back once, naming `workstream decision add <workstream> --file <file>` (lines `quote | binds`), which records each as a question already answered; the reply that follows is let through, so a window that cannot record is never held (MKT.HOOKS.635).
**How** — `checkDirectionRecorded` in `packages/plugin-spn-devex/src/scripts/checks/direction-recorded.ts`, called by the Stop hook's `direction-recorded` entry in `events/stop.ts`, proven by the cases of `t-stop.mjs`.

### A pass is whole

**Why** — *a pass is judged on docs, source, tests and the rest together*, and a change that ships its source and leaves the docs seat or the test for later is the miss the developer named on 12-22.
**What** — a `git push` that carries a change to source (code under a `src/` or `apps/` folder) with no docs seat or no test file beside it among the commits since the base is refused once for each head, naming the open part, Docs or Tests; the same push at the same head then passes, because a part that does not apply is the author's call. A push with no source change, and a generated file, are not read (MKT.HOOKS.637). The refusal is the push gate's; the stop hook does not repeat it.
**How** — `checkPassWhole` in `packages/plugin-spn-devex/src/scripts/checks/pass-whole.ts`, wired in `events/pretooluse.ts` beside `push-tiers`, which supplies what a push carries; the head it told is a file named by the head in the repository's git folder. Proven in `packages/plugin-spn-devex/tests/unit/scripts/checks/t-pass-whole.mjs`.

## Between modules

| Direction | With | What | Why |
| --- | --- | --- | --- |
| publishes | spn-apps · spn-infra | the payload and verdict job, copied rather than imported | a plugin never depends on another plugin's internals |
| publishes | spn-devex's own scripts | `readPayload`, `emit`, `read`, `workspaceRoot` and the folder walks | parsing a call is written once |
| takes | spn-devex's checks | the dispatcher's check list, and `split-plan.ts`'s parser for the plan, the arcs and the cards | one reading of the split plan serves the gate, the close line and the turn-end warnings |
| takes | every repository in the workspace | each one's `spn.devex.repo.json`, and the `.spndevex/` workstream folders | the orientation is the ground, read fresh each time |
| takes | the Claude Code harness | the event JSON on stdin, and the decision fields it reads back | the shape of both is the harness's, not this repository's |
