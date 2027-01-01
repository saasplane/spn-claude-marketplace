<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/03-agent/01-agent/02-review-gates.md",
        "seen": "35a71073"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/03-agent/01-agent/03-file-kinds/README.md",
        "seen": "631c276d"
      }
    ]
  }
}
-->

# Review gates and file kinds — read, discuss, write, prove, each closes with an enough check

Read this when you propose a shape, write a file of a kind you have not written in this window, commit, or are about to say *done* or *ready*. A **step** is one of read, discuss, write, prove. An **enough check** says a step has gone far enough to leave. A **patch** is the commits since the last change review was started.

## An ask reaches only the steps it needs

Decide which steps an ask reaches before you act, and record them as the work context's `steps`: a question or a read **reads**; a discussion **reads and discusses**; a small fix **reads, writes and proves**; a change or a go takes **all four**. Only the checks of those steps run, and the review and proof check at *Stop* applies only when write or prove is among them, so a read-only answer is never sent back for a missing review. An ask can move up a step (a question turns into *so fix it*); the step is gained from there and never backdated. When nothing sets it, the last request reads only, until the window writes a file, which adds write and prove from that write on.

## How far an ask reaches

Read every ask for how far it reaches before the work starts (`RULE.DEVEX.AGENT.223` · MUST · skill:spn-devex/build): **about one product** (its pages, words, look or data), which changes that product only, or **about how everyone should work**, which changes the standards, the agent's commands and Support. The place the person points at decides first. Where it is unclear, take the narrower reading, say in one line which you took, and offer the wider one; ask only where the wider change would alter what partners get. A standard, or any text a partner reads, never states one product's own choices as the rule. A workstream's change records it as `reach`: `PRODUCT` or `EVERYONE`.

## A review is owed by what an act changes

**1 · Read only** (a file, an external website, a doc, a status, `infra show`, `git log`): no review and no ledger check; a claim drawn from a read names its source (file, URL or command). **2 · A change in the workspace**: the thing's own review, from its card. **3 · A change beyond the workspace** (infra local or cloud, a registry release, a GitHub push or merge, anything another person receives): its review and the developer's approval before; for infra, the declaration diff as one line for each choice, then `spnutils infra validate`, `spnutils infra test <run>`, the plan read back against the spn-infra review skill, approval, then the pipeline (cloud) or the layer's own up or down command (local). The loop stream counts only acts that change something, and the read ledger feeds source checks alone.

**One loop at every stage.** Idea, pages, patches, plan, change and release each run read, discuss, write and prove on their own material. The chapter's § One loop at every stage is the one table, with the rule that holds each cell. A small fix runs it once.

## The loop, the checks and the hook events

| Step | Enough means | The check | Hook event |
| --- | --- | --- | --- |
| **Read** | every claim about today has a source you read | a source cited before the claim; the paths you read are on the ledger | `PreToolUse` on a read, `Stop` |
| **Discuss** | the choice was argued, and what is open is the developer's | marks with an anchor, the challenge round, cards | `Stop`, `SubagentStop` (the panel) |
| **Write** | each file has its kind's place, name and shape, and the patch was read whole | the kind's card and notes at the write, the verify step before a commit, one reader for each patch | `PreToolUse` on a write and on a commit, `PostToolUse` on a commit |
| **Prove** | reviewed and run before ready | a review and a passing proof on the ledger | `PostToolUse` on a proof run, `Stop` on a claim |

In **ideation** (a workstream's Product page) read and discuss dominate (facts recorded on the workstream, a page whose parts are marked, a fresh panel view for each sign). In **discussion** a reply that sets out a shape carries marks and sources. In **a go** write and prove dominate, and a helper's report lists what it read, the files it touched and its proof.

## Twelve things, each with a card, a gate and a proof

Files (the map below), workstream records (by command only), briefs and helpers, git (commit by path, branches, push tiers), pull requests and merges, releases, running things, the estate (the declaration only; *applied* is the developer's approval and the pipeline's, never your claim), the machine (plugin installs, env values, caches, worktrees), words (replies, proposals, handovers, commit and PR text), memory, and telemetry (hooks only). Most gates exist already (the check names are in the book's table); the ledger holds commits, pushes, pull requests opened, merges, releases, proof runs, reviews and reads today, each put there from the command's own success line (a refused, failed or dry-run command is never an act). It holds server starts and stops and installs too. A server is held by its process id: from the record `spnutils apps dev` or `start` writes, or printed by a `nohup` start (`echo "pid $!"`); a `kill` of it is its stop, and a dead process is not running. At *Stop* a handover that says nothing is live while one runs is sent back, as is a claim that all are stopped or that you left one running when none does. A thing's measure is its slip rate, the share of acts on it that needed a correction after the gate and the proof had passed: name the thing with `workstream correction write … --thing`, and `debug loop show` lists the rate of each of the twelve.

## The gates attach to a workstream's records

Each gate stays and each attaches to the moment a record moves. The three levels of review above become three places in a workstream: a read writes nothing and opens no change; a change inside the workspace is an order's REVIEW step, placed before its LAND step, and the change reviewer's findings are that step's proof; a change beyond the workspace needs the release's approval, and an Infra order's apply waits for it. A discussion opens no change; a write opens a change and its orders; proving is the orders' TEST and PROVE steps. An order never lands with a REVIEW step undone.

**A decision about a deliverable is answered only with its lenses' findings recorded** (`RULE.DEVEX.AGENT.242` · MUST · skill:spn-devex/execute):

| The deliverable's domain is | The lenses that read it |
| --- | --- |
| Product | product, voice |
| Surface | ux, ui, voice, and marketing on a marketing page |
| Apps | architect, server, web |
| Infra | infra, trust |
| Analytics | data, product |

An order that writes page code carries a REVIEW step for the same lenses. An estate order proves itself with a PROVE step: the plan is read back against the estate review before any apply, and the apply follows only the release's approval. Every command writes one line to the ledger of acts, with who ran it and when; the ledger is the workstream's event log.

## The map: where a file may stand

Read the map before you write, not only at the write. Levels: the workspace (repositories, `.spndevex`, `.worktrees`, `spndesk`, `.claude`), a repository (its fixed top folders, from `spn.devex.repo.json`), a node (its internals by kind, from `spn.apps.kind.json`), a workstream (its records in the workstreams dataset, written by commands; an order's `brief.md`, `report.md` and `patch/` in `workstreams-order/<order-id>/`), the machine (`~/.saasplane`). Every file is one kind in one of four families: **hand-written** (a card), **command-written** (never by hand: run the command; a hand edit is refused and names it), **built** (never edited or committed: rebuild) and **never touched** (secrets, signing files, personal settings). `spn-devex rules show --path <file>` says what a path is and who writes it; `spn-devex rules place <kind> [--for <subject>]` says where a new file goes; `spn-devex rules show --unknown [<repository>]` lists tracked files no kind names. A card names the file's reader, where its facts are kept, the files that change with it, its check groups and its owner; a row for code with no row of its own says it holds the general rules only. A folder deeper than a row names has that row. A new file in a folder no row names is told once, never refused (`RULE.DEVEX.AGENT.251` · MUST · skill:spn-devex/build). A partner gives it a row in `spn.devex.kinds.json` at the workspace root (`RULE.DEVEX.AGENT.253` · MUST · skill:spn-devex/build), and of the rows that hold a path the one with the strongest claim is read (`RULE.DEVEX.AGENT.250` · MUST · skill:spn-devex/build). `rules place` answers a real path in this workspace for the kinds a new file most often is (contract state, service, entry, web module page, record unit, test spec, docs seat page, dataset record, site page, order and report, work note): its folders are derived from the workspace's repositories (`spn.devex.repo.json`) and nodes (`spn.apps.kind.json`), never typed, and the file's own name is `--for <subject>`. A kind with several files names each (`rules place workstreams-order:report`).

## An order reads each file's row

`order entry add` prints the file's kind, its reader and a file that changes with it and is not in the order, and the brief carries each file's row (`RULE.DEVEX.AGENT.254` · MUST · skill:spn-devex/execute). The REVIEW step asks of each file whether it is in the right place, keeps its kind's rules, has words that suit their reader and changed with its related files; `order step done … --review <file>` holds the answers, and a finding with no answer keeps the step open. The change reviewer reads each file's card first and judges against its reader, facts and related files (`RULE.DEVEX.AGENT.255` · MUST · skill:spn-devex/execute).

## The work context

The window's note keeps what the work is for (purpose), what it rests on (anchors: the order, the decided lines, the developer's words it quotes) and its scope. An order's brief read or written under `workstreams-order/<order-id>/` sets it; before that, the last request is the purpose. The first write of a kind repeats the purpose beside the kind's card. The note also holds the ledger: paths read, commits (success only, with sha), pushes, pull requests opened, merges and releases (success only), reviews, proof runs.

## Read and discuss: mark every part

Mark each part of a proposal **Today** (what exists, with the file and line, record or rule it was read from), **Decided** (settled, with an anchor: the card, the decided line, or the developer's words in quotes) or **New** (added, with why and the book rule the shape follows). A mechanism the developer asked to see proposed is **New**. Open choices are cards. The stop hook sends a reply back once when a part has no mark, a Today line has no source or a Decided line has no anchor; it checks the form, and the panel checks the truth.

```
| Today   | The write hook reads a docs page against its template by path | checks/page-template.ts:5 |
| Decided | Notes only, never a refusal                                    | "it should not slow"       |
| New     | A card of 900 bytes on the first write of a kind               | follows RULE.DEVEX.AGENT.190 |
```

A **New** part names its nearest existing construct: the file and lines of the nearest real record, type, page or rule and what the part adds, or that you searched and found none; a rule id alone is not a neighbour. A block that shows a file or record of a known kind (a site settings record, a manifest, a definition, a contract state) starts from the map: resolve the kind with `rules show --path` or `rules place`, read its card and one real file of it, and cite that file and its lines beside the block. The stop hook sends a reply back once when either is missing. A correction is a book rule, a plugin check and a backwards pass over the files of that kind that already hold the mistake.

A proposal that adds, changes or removes files shows them as a **tree**, never a table: real paths from the repository root down, each line marked `+` new, `~` changed or `−` removed with one short note, and an unchanged folder only where it places a changed file. A reply that lists three or more files with such marks in a table gets a note to show a tree.

## Write: the kind's card, three notes, the verify step, one reader

The first write of a kind in a window gets the kind's card (place, name, header and comments, template, up to five rule ids) and the work's purpose; a later write says nothing unless a note fires. The index is `refs/file-kinds.json`, written from the book's file-kinds chapter, and each kind names the work-map row it belongs to. `spn-devex rules show --path <file>` prints the whole entry. A new file in a folder no row names gets one line for the folder. The three notes: a file name that departs from its pattern or from the export that names it, an exported declaration with no doc comment (contract states and web module pages), and a comment that names a symbol your edit removed. A fourth, for a NEW file whose name only one kind can have (`JOBFooService.ts`) and whose path no kind names: the right place, from `rules place`. A built or never-touched path gets one line, and the loop stream counts it. None refuses; the one refusal of the families is a hand edit of a command-written file.

**Every file a commit carries is verified before the commit, however it was written** (`RULE.DEVEX.AGENT.261` · MUST · check:commit-verify). The hook runs `spn-devex check` on the files a `git commit` names, else on what is staged; run it yourself with `--staged`, `--files <path>…`, or `--base <ref>` for a branch (no workflow runs it on a pull request). By hand it has no time limit, and it exits 1 on a refusal and 2 where it checked less than it owes. Each file gets its kind and one result: `ok`, `found`, `not checked by machine`, `unknown kind` or `not hand-written`. Only what the change adds or touches is judged, and a check that refuses a file at the write refuses it here too (a history word and a long subsection heading only note), except where it asks who wrote the file (a dataset record, generated output) or what the window did first. A published name with no line saying what it is for and a file name off its kind's pattern are notes; a fault marked REFUSED stops the commit, so fix it and commit again. Name the files on the commit, after `--`, and run a `git mv` or a `git apply` in a command of its own before it: what the same command stages or changes is not read, and the note says so. *Not checked by machine* is never a pass, and the line says why (no checker, no text, past 1 MB, out of time, a check that broke): that file waits for the reader below. Every readable text is searched for a secret, templates and lock files too.

After a commit, start `spn-devex:spn-change-reviewer` in the background with the patch's files and the work context (for a page, sample data or showcase cases, also the writer's list of what was known), and go on. Its whole report goes to a file in the session's scratch folder, outside every repository, and what must outlive the work goes into the order as the REVIEW step's answers and finding; it hands back at most 300 words. It runs on `sonnet` for every patch; after twenty reviews compare cost (`debug cost show`) with escapes (`debug loop show`), and move docs-only patches to a smaller model only if their escape rate holds. One runs at a time; a commit made meanwhile joins the next patch.

## Prove: a review and a proof before ready

At `Stop`, on a claim of *done* or *ready*, a patch past the floor (more than three files or more than a hundred changed lines, or a contract, doc, ref or agent path; the lines are read once after each successful commit) with no review started after its last commit, or code, a book page or data with no passing proof in its project, is sent back once. A smaller patch is checked only at *ready*. A claim that the work is *pushed*, *merged* or *released* is sent back once when the ledger holds no such act; a sentence that denies, plans or reports somebody else's act is no claim. It is on in the builders' workspace; `SPN_REVIEW_GATES=on` turns it on elsewhere and `off` turns it off. A change is ready when its changed files are read whole once more, its pages walked on a static build, and the proof has passed. A showcase or site page is never called ready until you have looked at it in a browser against its template, home pages first; ready means full, not built.

**The reader who did not write it gets the list of what was known, and answers three questions first** (`RULE.DEVEX.AGENT.239` · MUST · skill:spn-devex/execute), for a page, sample data and showcase cases alike. The list is the one the writer made before writing (`RULE.DEVEX.WORKSPACE.837` · MUST · skill:spn-devex/build), with the answered questions in it: what is known and missing (for an answered question, each page it touches where its result cannot be found); what is said and not known; and what the person it is for would still ask, three at most. A short page is no finding. One round, the corrections folded, and a second only where something blocking remains. No list handed over is itself the first finding.

## A review pass follows every batch of work

After a batch a pass runs in eight parts: check each result against the agreed item, not the helper's brief; have the change reviewer read every changed file; convene the lenses the work calls for; run the tests of what changed; walk every site or page touched with a headless browser (each navigation link resolves, nothing says `/undefined`, no section is empty, the data is drawn, the layout matches the template, and a page is never called up only because its address answered); run every changed command once; give every correction a rule, a check and a pass over every place it applies; log the batch's outcome. What the pass adds depends on the kind of work:

| Kind of work | What the pass adds |
| --- | --- |
| Doc | every touched file brought up to date for its purpose; the voice lens and the prose reviewer; every link resolved; the site regenerated and walked |
| Code | the contract first; generated files regenerated; comments, docs and tests brought up to date; the unit tests of the touched projects; the showcase case of any changed unit; the change reviewer |
| Command | one run from a real checkout; the help text, the guide and the plugin's restate brought up to date; the plugin rebuilt and installed |
| Data | the dataset check; every site and screen that reads it drawn and looked at |
| Infra | `spnutils infra validate` and `infra test`; the plan read back before any apply |

Only an order whose check passed closes.

**Run `spn-devex workstream review pass` at the end of a batch.** It says which of the eight parts are done, not owed and open from the window's record, and what each kind of work adds. State the three no record shows with `--agreed`, `--walked` and `--corrections`. It exits 1 while a part is open.

## What each check may cost

Lookup at a write 1 ms median, 5 ms slowest 1 in 100; write notes 3 ms and 20 ms (at most 256 KB read, a 50 ms deadline); the verify step at a commit 300 ms and 3 s (at most 1 MB a file, an 8-second deadline for all the commits of one command); a ledger append under 1 ms; the stop check 1 ms and 10 ms, reading the ledger only; the reviewer 1 to 3 minutes in the background, about 60,000 tokens in. A check that fails or times out passes, and the verify step then says that it did not check.

## The loop stream

`spn-devex debug loop show [--work <arc>] [--since <date>]` shows, for each step, how often its checks fired, were acted on and escaped, what the step cost in replies, tokens and dollars, and each thing's slip rate. `workstream correction write … --step read|discuss|write|prove` records an escape. Estate work owes `infra validate` and `infra test` on the ledger before *ready*. Paths, kinds and counts only.

## Two rules for every window

- **Bring every touched file fully up to date for the change's purpose**: code comments, docs in the same detail for a sample as for the core, tests' names. Never fix one line and leave the rest stale. On a file that already departs from its standard, bring the edited lines to standard and count the rest.
- **When the direction is clear, act, and ask only what is the developer's to decide.** In the builders' workspace a correction is recorded in two parts: the change and its one **owner** (the app, site or repository it lands in, and nowhere else; a partner never inherits SaaS Plane's own words or layout), then the **reason** with three answers. Does it hold beyond this owner? No is scope `NONE`: stop, it is that owner's decision, and no book or plugin change is suggested. If yes, how far: `PRODUCT`, `STACK` or `BOOK`, written at the highest node that owns it. How firmly: `RULE` with a check when it can fail, `GUIDANCE` when it is judgment. It becomes a book rule, a plugin check and a backwards pass only when the scope is `BOOK` and the strength `RULE`, and the pass runs only over the owners the reason breaks today. `workstream correction write` takes `--owner`, `--reason`, `--scope`, `--strength` and `--breaks`.
