---
name: execute
description: Carry out a go. Use the moment the developer gives the go - on a workstream of records, to run its changes and orders (claim an order, work its steps, record the review, land it, ship the release), or on one arc or several of an older workstream, where it derives the plan from the change sheets. It briefs every helper from that plan, builds and releases locally while the developer reviews, then, after the last review, runs the affected full suites once per repository and releases to the registry in chain order.
---
<!-- spn:plugin
{
  "type": "SKILL",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/02-constructs/01-devex/03-agent/02-skills.md",
        "seen": "24100fd8"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md",
        "seen": "de3e7b17"
      }
    ]
  }
}
-->


**Before step 1, read what the go covers.** On a workstream of records, each deliverable the go covers has its decisions ANSWERED (`workstream decision answer <decision-id> --words "…"`) and a change opened from them (`workstream change open <workstream> --words "…" --impact ADDITIVE|BREAKING --decision <id>`), its orders are made (`workstream order add <change-id> --repo <repo>`) and each approved line is a step of one (`workstream order step add <order-id> --words "…" --decision <id>`), and `workstream go plan <workstream>` prints the release plan from its orders; stop and say what is missing, and never start an order. A deliverable whose decision is still OPEN goes back to ideation. The order of the work is build, proof, then the release: the orders run and land, each change's proof is written, and the owner then approves the release. A step is finished by `workstream order step done <order-id> <n> --proof "…" --found "…"`, which says how it was checked and what was found, or dropped with a reason that the ready reply names; an order or a change refuses `LANDED` while a step is `TODO` (`RULE.DEVEX.WORKSPACE.822` · MUST · check:workstream-state). Each `REVIEW` step is a review of its own, with its lens and finding, by a reader other than the worker. A decision that needs no step is recorded with `workstream decision no-work <id> --reason "…"`. A wait on an order in `spn-foundation`, `spn-support-ts` or `spn-claude-marketplace` ends only when the release that carries it is installed. An old arc-shaped workstream, which `open` still reads, is checked the old way: `workstream sheet check <workstream>/<arc>` for each arc, the arc DECIDED (`workstream arc edit <workstream>/<arc> --status DECIDED`), and `workstream go write` refuses an arc that is PROPOSED.

1. The scope: every decision the go covers is ANSWERED and its change is open, or, on an arc-shaped workstream, every arc is DECIDED and its sheet reads whole (`workstream sheet check`). The go refuses an entry that is incomplete, a change with no patch or a step with no command or no proof, in every hand-written file, the book, config, migrations, contract, server, web and tests included, and no warning stands in place of the refusal; a change marked judged still carries its patch (`RULE.DEVEX.WORKSPACE.502` · MUST · check:split-plan).
2. Drift: `workstream state check --facts`, and `sheet edit` for each entry whose fact moved.
3. The plan: before a go, the lead runs `go propose` and puts the scope to the developer; then `workstream go write <lead> --scope …`, and `go show` to read it. The plan is derived from the workspace map, rebuilt from the repositories' files on every plan, and from the passes each repository's world declares, which the plugin that serves that world supplies (`RULE.DEVEX.WORKSPACE.508` · MUST · skill:spn-devex/execute) (`RULE.DEVEX.WORKSPACE.509` · MUST · skill:spn-devex/execute). Every world declares its passes, and an empty list is a finding, because the one proving command has nothing to conduct there. A workstream written from a layout, such as a partner's foundation, is refused the go while any section is Pending or cites a decision newer than itself: run `workstream layout check <NNN>` first, and `go write` refuses the same way (`RULE.DEVEX.WORKSPACE.542` · MUST · skill:spn-devex/execute).
4. Baselines: `go start` each repository's baseline, its whole suite on the base, once, and record what already fails.
   The go runs in three phases, and every part names its phase (`RULE.DEVEX.WORKSPACE.777` · MUST · check:test-run): **build and iterate**, then **the review rounds**, then **the final**. `go show` prints the phase.
   - Build and iterate, per repository in chain order (Support, the marketplace, Platform, Launchpad, Hiring): build what the change touches, `spnutils apps release --local`, then `spnutils apps pins switch --to local` in each consumer, then the next repository. Run only the touched projects' specs and tiers (`spnutils repo prove --node <package> --tier <tier>`). Bring the apps and sites up for review as soon as they are built. The steps are the `local-release-loop` runbook.
   - Review rounds: each round's changes take the same build, local release and pins loop in the repositories they touch, and no full run.
   - Final: after the developer's last review, record it with their words, `workstream go finish <lead> --words "…"`; until then `go start` refuses a full run, a registry release or the switch-back, naming the phase.
5. The parts: launch each part's brief, a pass at a time; fold each report with `report write`. On a workstream of records a part is an order: `workstream order brief <order-id> --model <model> --limits <text>` writes its brief into the order's folder, and `workstream report write <order-id> <report.md>` folds its report. A helper's scratch stays in the session's scratch folder and is never committed.
   Spread the work along the longest chain (`RULE.DEVEX.WORKSPACE.499`): `go plan` names it and the most hands go there, each helper with its files named. A new small point is not piled on the helper that holds the chain. At each hand-back and heartbeat ask who is free, what holds the next step, and what part of it can move to the free one or be prepared now against the source, a copy or a dry run: the next step's script, message and check are ready before the step before it ends. Where the developer says the machine is free, heavy runs go side by side as far as it carries them, and back to one when they return. Speed takes out no reading, check, review or gate.
   Run the parts three or four at a time, each on a Sonnet helper. Review, and the developer, stay with the main agent.
   The go is one workflow, generated from the plan across every arc it covers: patches apply, steps run, independent parts run side by side, and the waits come from the plan.
   The go applies the patches in passes and runs every tier once (`RULE.DEVEX.WORKSPACE.507` · MUST · check:split-plan). Apply each repository's patches as one pass, in release order, each after its base check, then connect. A helper is briefed only to re-cut a patch that no longer applies, and it edits and type-checks and never runs a test tier. Between passes nothing runs but what a repository's commit or push hook refuses without, and every tier runs once, in the full run. A part's proof is the type-check its pass names, and a code part formats before its proof.
   A new case is shown failing on the base before the code it proves, and it fails for the right reason (`RULE.DEVEX.WORKSPACE.511` · MUST · skill:spn-devex/execute): after the web tests pass, a worktree at the base holding only the new test files runs each case on a name the base has, and it fails at its assertion; a case on a name new to the base is red by that name's absence. The sheet holds what each case proves and its code is written in the test passes, once the names are final (`RULE.DEVEX.WORKSPACE.510` · MUST · skill:spn-devex/execute).
   A repository's apply part is the lead's own and holds every code change: `go start <lead> apply-<repo>` applies the patches and commits them. That part has no brief and no report. A patched change is never cut into a helper's part; `go write` refuses a change whose patch no longer applies, by name, and it is patched again against the new head. A step is a part of its own: run its command and check its proof.
   Each brief says the five things an order never does (`RULE.DEVEX.WORKSPACE.515` · MUST · skill:spn-devex/execute): `sed -i`, `git stash`, a commit, formatting a generated file, and starting a demo app from anywhere but the main checkout.
   Each brief carries the line that a helper meeting a name, a shape or a construct no entry holds stops, returns `needs-you` and lists it under `unnamed:`; `report write` refuses `landed` while it lists one (`RULE.DEVEX.WORKSPACE.495` · MUST · check:split-plan).
   A change from the developer mid-run: let what is running finish, `go check` to hold the parts it
   touches, update their entries and the preview and show it, then `go write` again before they run.
   A change that rewrites the approach page's What decides its figure in the same pass (`RULE.DEVEX.WORKSPACE.497` · MUST · check:doc-check): a figure, or the one `<!-- no figure: … -->` line.
6. Full runs, in the final phase only: `go start` each repository's affected full run, once, every node the workstream changed and its dependents, with matching green verdicts reused; every tier is whole here, and every code row lands on it. A change after a repository's full run takes its next full run, `full-<repo>-2`, and the close gate refuses a full run older than the last commit (`RULE.DEVEX.WORKSPACE.778` · MUST · check:split-plan). A whole tier is a state and no run is made to reach it (`RULE.DEVEX.WORKSPACE.245` · MUST · skill:spn-devex/execute): prove through `spnutils repo prove`, which runs only the files whose key has no verdict, reuses the rest and keeps a verdict for each file that passes. A red case is fixed and rerun on only what its fix reaches, with `--node` and `--tier`.
   `spnutils repo prove --plan` says what would run before anything does, and `--cold` runs every owed file and compares, before a release whose last cold run is older than its base. `spnutils repo prove show <commit>` says what is proven at a commit and by whom; `spnutils repo prove push` pushes your own team-notes ref, which is your act and nobody else's; `spnutils repo prove seed --from <run>` seeds verdicts from a clean run already made. Your own machine's verdict counts at the push gate and at your own release; a teammate's counts at the push gate only; the cloud runner's counts everywhere. Verdicts live in the machine's cache, the team's notes and the cloud's store, and a release counts only the first and the last.
   A code or proof row that names `provedBy` runs no tiers here: `go write` lists it as waiting on that arc, and it lands on that arc's proof run. A repository whose open code rows all name a later arc is released on its code alone, ahead of that proof, which the named arc's proof run supplies before the workstream closes.
   The fix pass reads each failure against its entry's trace and reruns only what the fix reaches.
7. Generated files, then the registry release chain, in the order the workspace map gives and the sheets set. After each producer's release, `spnutils apps pins switch --to registry` in each consumer and commit the pins by path; nothing that names a local build is pushed, merged or deployed (`RULE.DEVEX.FUNCTION.143` · MUST · check:local-pin). Then the landing pull requests and merges in the forms `pr-and-merge` writes.
   In the workspace that builds the agent, a decided direction is enforced the same day: the book on the branch, the plugin's check, the local plugin install (`npm run release:plugins -- prepare <version> --local`, then `spnutils workspace agent-sync --local`) and the open orders, never waiting for a registry release (`RULE.DEVEX.WORKSPACE.783` · MUST · skill:spn-devex/execute). A direction for the whole workstream is recorded as an answered decision that needs no work (`workstream decision no-work`), so a new window reads it before it acts: the session start and the handover list these under *Standing directions*, newest first and without a replaced one, ten at most, then name `workstream decision list <workstream> --state answered`. An agent improvement's parts go first, the parts that need it wait for its install, and the others run beside it (`RULE.DEVEX.WORKSPACE.784` · MUST · skill:spn-devex/execute); a partner's workspace takes improvements only as released versions.
8. Close: `go check` prints nothing, and every row of the scope is LANDED; then `workstream close <workstream>`. The close refuses while a worktree of the set holds uncommitted or unmerged work; otherwise it removes the set, the workstream's local builds and its own cache folders, and what is in doubt stays (`RULE.DEVEX.WORKSPACE.819` · MUST · skill:spn-devex/build). Name a review or temporary folder for the workstream that made it, `~/.saasplane/cache/<workstream folder>-<purpose>/`.
   An open order names its steps by the runbook and the command, and records `writtenFor: { spn-devex: <v>, spnutils: <v> }`; when `go check` names one behind an install, bring its steps up to date before its next step runs (`RULE.DEVEX.WORKSPACE.779` · MUST · check:split-plan).
   When an arc lands, the lead runs `debug cost review` and raises each finding as a suggestion.

- **A handover quotes no decision without naming where it lives** (`RULE.DEVEX.WORKSPACE.545` · MUST · skill:spn-devex/execute). Name the row, the sheet entry or the preview section that holds it; a decision with no such place is written to one first.

A helper told to write a page writes it by [`refs/devex/workspace/docs/writing-a-page.md`](../../refs/devex/workspace/docs/writing-a-page.md): its Pick table names the template and the start command for each kind of page, and the order says which kind the helper writes.

## The rules this step holds

<!-- Generated by the plugins build from `spn-devex/src/refs/rules.json`. Change the book, never these lines. -->

- **While work runs, the main agent delegates by default, and a Sonnet helper does the work** (`RULE.DEVEX.AGENT.076` · MUST · skill:spn-devex/execute)
- **A lens is worn while writing and convened at review, and the two are never substituted** (`RULE.DEVEX.AGENT.121` · MUST · skill:spn-devex/execute)
- **The moment the developer gives the go on one arc or several, the `execute` skill carries it out, so the plan is never left to memory** (`RULE.DEVEX.AGENT.158` · MUST · skill:spn-devex/execute)
- **A decided thing is quoted from its record, never invented** (`RULE.DEVEX.AGENT.236` · MUST · skill:spn-devex/execute)
- **A reply never says something was written before it was written, and a few standing habits keep a reply honest** (`RULE.DEVEX.AGENT.237` · MUST · skill:spn-devex/execute)
- **A desk review opens when the agent shows a named surface, or when you comment on one that is running, and it reads each comment by its nature** (`RULE.DEVEX.AGENT.238` · MUST · skill:spn-devex/execute)
- **A page is never called ready until the agent has looked at it against its template** (`RULE.DEVEX.AGENT.239` · MUST · skill:spn-devex/execute)
- **After every batch of work a review pass runs, in the same eight parts, and what each part reads depends on the kind of work** (`RULE.DEVEX.AGENT.240` · MUST · skill:spn-devex/execute)
- **Each gate stays, and each attaches to the moment a record moves** (`RULE.DEVEX.AGENT.241` · MUST · skill:spn-devex/execute)
- **A decision about a deliverable is answered only with its lenses' findings recorded** (`RULE.DEVEX.AGENT.242` · MUST · skill:spn-devex/execute)
- **Each direction, answer or correction becomes a decision in the same reply, and the stop hook checks it** (`RULE.DEVEX.AGENT.243` · MUST · skill:spn-devex/execute)
- **Each step a proposal shows is written into its one proposal file in the same turn, every line marked, and the go builds only from those lines** (`RULE.DEVEX.AGENT.248` · MUST · skill:spn-devex/execute)
- **An order reads each file's row, and its REVIEW step is not done while a finding has no answer** (`RULE.DEVEX.AGENT.254` · MUST · skill:spn-devex/execute)
- **Ideating owes nothing, and once it stops, any edit runs against a row that already exists** (`RULE.DEVEX.WORKSPACE.065` · MUST · skill:spn-devex/execute)
- **Every order states three things, in its own words** (`RULE.DEVEX.WORKSPACE.226` · MUST · skill:spn-devex/execute)
- **A whole tier is a state, and no run is made to reach it** (`RULE.DEVEX.WORKSPACE.245` · MUST · skill:spn-devex/execute)
- **What a change owes the documents is set by its kind, and the agent reads the kind before it writes a line of the book** (`RULE.DEVEX.WORKSPACE.306` · MUST · skill:spn-devex/execute)
- **Before a pull request, each entry that changes behaviour has its book line read against the landed code, and the verdict goes in the tiers pass's report** (`RULE.DEVEX.WORKSPACE.330` · MUST · skill:spn-devex/execute)
- **Each arc reports what its orders cost and how many rows were rework, split into what ideation missed and what a later answer of yours asked for** (`RULE.DEVEX.WORKSPACE.331` · MUST · skill:spn-devex/execute)
- **A surprise in the tiers comes back to you as a card, with the rows it holds, and is never fixed quietly in code** (`RULE.DEVEX.WORKSPACE.360` · MUST · skill:spn-devex/execute)
- **A brief is in the light form: the files to change, the one rule they follow, and the row's acceptance** (`RULE.DEVEX.WORKSPACE.367` · MUST · skill:spn-devex/execute)
- **An order states its acceptance as named behaviour ids, and never as a count of a whole tier** (`RULE.DEVEX.WORKSPACE.368` · MUST · skill:spn-devex/execute)
- **An order takes no baseline of its own where a run on the same commit exists** (`RULE.DEVEX.WORKSPACE.369` · MUST · skill:spn-devex/execute)
- **An agent launches no child agent** (`RULE.DEVEX.WORKSPACE.370` · MUST · skill:spn-devex/execute)
- **You instruct and correct while the work runs, and each one is written down before it is acted on** (`RULE.DEVEX.WORKSPACE.378` · MUST · skill:spn-devex/execute)
- **When one row waits on something, the agent carries on with every row that does not depend on it** (`RULE.DEVEX.WORKSPACE.428` · MUST · skill:spn-devex/execute)
- **A fix you ask for now is done now** (`RULE.DEVEX.WORKSPACE.431` · MUST · skill:spn-devex/execute)
- **No handover is given while a child the window launched has no report** (`RULE.DEVEX.WORKSPACE.448` · MUST · skill:spn-devex/execute)
- **The go's scope runs as one set of passes, derived by `workstream go write` from the scope's sheets and the measured times** (`RULE.DEVEX.WORKSPACE.455` · MUST · skill:spn-devex/execute)
- **The plan is written only by `go write`, into the lead arc's `go.json`, and it never appears on a preview or on the approach page** (`RULE.DEVEX.WORKSPACE.456` · MUST · skill:spn-devex/execute)
- **A change to what is being built runs as five steps, and the plan never carries on with work you have just changed** (`RULE.DEVEX.WORKSPACE.459` · MUST · skill:spn-devex/execute)
- **A row lands once every entry it holds sits in a landed part, and a code row lands on the full run** (`RULE.DEVEX.WORKSPACE.461` · MUST · skill:spn-devex/execute)
- **A part or a row that waits on something outside the window reads waiting on, and is never named as ready** (`RULE.DEVEX.WORKSPACE.469` · MUST · skill:spn-devex/execute)
- **A code part added after a repository's full run has landed opens a second full run** (`RULE.DEVEX.WORKSPACE.470` · MUST · skill:spn-devex/execute)
- **Closing a workstream runs a retrospective that raises a suggestion for each pattern it finds** (`RULE.DEVEX.WORKSPACE.483` · MUST · skill:spn-devex/execute)
- **A go plans from a map of the workspace's own repositories, derived from their files on every plan and kept nowhere** (`RULE.DEVEX.WORKSPACE.508` · MUST · skill:spn-devex/execute)
- **The devex plugin stays stack-agnostic: it asks the plugin that serves each repository's world for that world's passes** (`RULE.DEVEX.WORKSPACE.509` · MUST · skill:spn-devex/execute)
- **The sheet holds what each case proves, and its code is written in the test passes, once the names are final** (`RULE.DEVEX.WORKSPACE.510` · MUST · skill:spn-devex/execute)
- **Every new case is shown failing on the base before the code it proves, and it fails for the right reason** (`RULE.DEVEX.WORKSPACE.511` · MUST · skill:spn-devex/execute)
- **Five things an order never does, and every brief says so** (`RULE.DEVEX.WORKSPACE.515` · MUST · skill:spn-devex/execute)
- **The go on a workstream written from a layout is refused while any section is `PENDING`, or cites a decision newer than the section itself, and the refusal names each such section** (`RULE.DEVEX.WORKSPACE.542` · MUST · skill:spn-devex/execute)
- **A handover quotes no decision without naming where it lives** (`RULE.DEVEX.WORKSPACE.545` · MUST · skill:spn-devex/execute)
- **While an arc changes the agent's own tools, the agent and its helpers run those tools from the arc's branch source, and build, cut and test once at the end** (`RULE.DEVEX.WORKSPACE.559` · MUST · skill:spn-devex/execute)
- **An arc is a slice of scope, not a repository** (`RULE.DEVEX.WORKSPACE.610` · MUST · skill:spn-devex/execute)
- **Nobody has a role, and the builder decides whom to involve** (`RULE.DEVEX.WORKSPACE.612` · MUST · skill:spn-devex/execute)
- **Every step is said in Claude by whoever is working, and the agent writes the result into the devex repository with `by` and `at`** (`RULE.DEVEX.WORKSPACE.615` · MUST · skill:spn-devex/execute)
- **Deciding happens on the workstream, and a pull request only delivers a change that is already decided** (`RULE.DEVEX.WORKSPACE.616` · MUST · skill:spn-devex/execute)
- **A pull request is written from the records, and a remark on one is a delivery note** (`RULE.DEVEX.WORKSPACE.617` · MUST · skill:spn-devex/execute)
- **The agent does alone what a rule or the book's stated purpose settles, and a person decides what no rule settles** (`RULE.DEVEX.WORKSPACE.618` · MUST · skill:spn-devex/execute)
- **A gap becomes a rule** (`RULE.DEVEX.WORKSPACE.620` · MUST · skill:spn-devex/execute)
- **A worktree has an owner, is counted at the start of a window, and goes when its work lands** (`RULE.DEVEX.WORKSPACE.673` · MUST · skill:spn-devex/execute)
- **Work stays tagged, and a missing tag is refused where it would be lost** (`RULE.DEVEX.WORKSPACE.675` · MUST · skill:spn-devex/execute)
- **A decided card names the line of the docs that took it, and the close gate refuses a decided item with none** (`RULE.DEVEX.WORKSPACE.676` · MUST · skill:spn-devex/execute)
- **A reader's document says what is built and what is planned, and never names a workstream, its number or an arc** (`RULE.DEVEX.WORKSPACE.677` · MUST · skill:spn-devex/execute)
- **While work is under way, the agent runs the files of what it touched, and no whole tier** (`RULE.DEVEX.WORKSPACE.712` · MUST · skill:spn-devex/execute)
- **An arc's `PROOF` row is the one place inside an arc where the whole tiers are asked for** (`RULE.DEVEX.WORKSPACE.714` · MUST · skill:spn-devex/execute)
- **A repository's pass has four parts, and none counts as done while another is open** (`RULE.DEVEX.WORKSPACE.755` · MUST · skill:spn-devex/execute)
- **A helper does the work it is given, and nothing around it** (`RULE.DEVEX.WORKSPACE.758` · MUST · skill:spn-devex/execute)
- **The agent stops only the programs it started, and leaves the rest running** (`RULE.DEVEX.WORKSPACE.760` · MUST · skill:spn-devex/execute)
- **The agent does not run again what already passed on the same code** (`RULE.DEVEX.WORKSPACE.761` · MUST · skill:spn-devex/execute)
- **An approved proposal becomes detailed patches at once, execution runs in batches, and status is read from the rows** (`RULE.DEVEX.WORKSPACE.762` · MUST · skill:spn-devex/execute)
- **The agent picks each entry's form, and the review checks the choice** (`RULE.DEVEX.WORKSPACE.773` · MUST · skill:spn-devex/execute)
- **A decided rule is enforced the same day, and never waits for a release** (`RULE.DEVEX.WORKSPACE.783` · MUST · skill:spn-devex/execute)
- **An agent improvement lands first, and the work that needs it waits for its install** (`RULE.DEVEX.WORKSPACE.784` · MUST · skill:spn-devex/execute)
- **An arc that changes a dataset or a site adds a bump row and a deploy row to the final phase, after the code releases** (`RULE.DEVEX.WORKSPACE.786` · MUST · skill:spn-devex/execute)
- **A command refused in a helper's worktree comes back to the main window, and no settings file is edited to let it through** (`RULE.DEVEX.WORKSPACE.803` · MUST · skill:spn-devex/execute)
- **Work is called done after one audit and one final review, with a fresh reader for each landing, spot checks of a helper's claims and a walk of every touched surface on the way** (`RULE.DEVEX.WORKSPACE.808` · MUST · skill:spn-devex/execute)
- **A brief lists the decisions it applies, and its acceptance is the template** (`RULE.DEVEX.WORKSPACE.809` · MUST · skill:spn-devex/execute)
- **Each level is reviewed once it reports done, by a reader who did not do the work, against the decision's words and never the doer's report** (`RULE.DEVEX.WORKSPACE.812` · MUST · skill:spn-devex/execute)
- **For SaaS Plane's own builders, an agreed change to how the agent works ships first, in a release of its own, and the other work waits for it** (`RULE.DEVEX.WORKSPACE.821` · MUST · skill:spn-devex/execute)
- **When you have said *all approved*, the agent works at full speed and misses no step, and the push gate runs the whole proof once for each head** (`RULE.DEVEX.WORKSPACE.827` · MUST · skill:spn-devex/execute)
- **A run chooses its nodes from what changed, and the full run reruns only what changed since a node last passed** (`RULE.SUPPORT.APPS.371` · MUST · skill:spn-devex/execute)
