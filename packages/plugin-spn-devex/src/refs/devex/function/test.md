<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/02-constructs/01-devex/01-lifecycle/04-test.md",
        "seen": "6aa4be54"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/01-lifecycle/04-test.md",
        "seen": "c9d4c74a"
      }
    ]
  }
}
-->

# Test — the proof half of a contract the documents already made

**Source of truth:** the foundation's `02-constructs/01-devex/01-lifecycle/04-test.md` and `04-capabilities/01-devex/01-lifecycle/04-test.md`. Read this as the restatement; the book governs.

## Testing is not a quality check added after the build

**Every behaviour row carries an id, and a test cites that id.** So the suite is not a second opinion about the code — it is the evidence for a claim the documents already made.

**A claim with no proof is visible.** That is the point of the id: an unproven row is findable rather than merely absent.

**A failing test names the row it breaks**, so a red run says which promise stopped being true rather than which function threw.

**Status is found rather than asserted.** Nobody types that a behaviour works; the run decides it.

**Behaviours are written as tables of `«Persona» can «behavior»` rows, each with an id, and every `✅` row cites at least one test** (`RULE.DEVEX.FUNCTION.008` · MUST · skill:spn-devex/test). The id is what a test title carries. A row with no test behind it is a claim, so it cannot be `✅`.

**A run is named by whoever starts it, and leaves its answer in a file of that name**: `tests/.output/<tier>/runs/<run>.json`, or `<run>.<phase>.json` for a journey phase. The name is required and the caller chooses it. A reused name replaces that one file, and each tier keeps its 20 newest. The stamp is told which run to read, and writes each row's `Updated at` as the time and the run's name, so a row names the run that proved it.

**The tier decides which cases carry the id** (`RULE.DEVEX.FUNCTION.064` · MUST · skill:spn-apps/implement). Every contract, component and journey case carries one, and so does every integration case proving a guarantee and every unit case proving a `UNIT` row. A case over a private rule names the rule instead.

**A row's tier equals the tier of the case that proves it.** A run writes only the rows that declare the tier it ran, so a row naming one tier, whose only case runs at another, never reads as proven.

## The tier is derived, not debated

**A node's kind fixes its consumer, and the consumer fixes the tier.** Where a test goes is not a preference.

**Pick by what would break.** If what could go wrong is the unit's own logic, it is a unit case. If it is the seam to something real, it is integration.

**A node may double a seam it owns, and nothing else.** That single rule decides where a case lives: a case reaching for a double of somebody else's seam belongs in the other node.

**A runner is not a tier.** A case that mounts one piece with nothing real around it is a unit case whichever runner shows it; what earns the browser tier is what a rendering harness cannot compute at all, such as real styles, a mode flip, layout at a real width, a hover or a portal. The rungs are a fixed list stated once in the book (unit, integration, contract, component, journey, package), and no tier substitutes for another.

**A dash in the tier map is a ruling, not a gap.** A kind that owns no journey tier is prohibited from having one, not merely unusual.

## Two distinctions people collapse

**Static gates are not tests.** A linter, a type-check and a write-time refusal all prove something, and none of them is evidence for a behaviour row. Counting them as tests inflates a number nobody can act on.

**A case that needs sample records does not make a fixture of them: it reads a dataset through the seam, and treats the dataset's `referenceDate` as now.** 

**Never infer one gate from another.** A passing build says nothing about structural conformance, and a passing lint says nothing about tests. A gate's answer is made once and read wherever it is asked: format, lint and generated-file protection at commit; freshness, structure and types at commit where fast, otherwise on the pull request; unit, component and integration suites of the touched nodes before the push, read from the verdicts of exactly the content pushed; contract tiers on the affected projects at the pull request; journeys after deployment to a quiesced stack; release gates inside the release. A commit-time gate never reaches the network, and journey credentials come from the environment, never hardcoded or defaulted.

**Harness, fixture and helper are kept apart.** A harness runs cases, a fixture is data, a helper is shared code. Merging them makes a failure in one read as a failure in another.

**Every case is classified by what it flips**: it reads only, owns throwaway data, rewrites a seeded row and restores it, destroys a session another case may hold, or flips global state. A case declaring that it rewrites a seeded row is a breach you can count. A case never names its own phase: for a tier that runs several cases at once, the phase follows from the scope (cases that cannot run beside a reader run serialized and last; a case that waits out a product clock is declared as its own window phase). A case that depends on state another case left is not a case, a seed or template change only lands on a clean re-migrate, and journeys run against a quiesced stack.

**Cases live in `tests/`, one folder per tier the node's kind owes, with fixtures and helpers beside them.** The tier is read from the folder and the engine from the file; a case in the wrong folder is a finding. A fixture holds an input, never a run's output, and a helper never asserts. A repository-root `tests/` holds only cases that reach across more than one package.

## Re-running only what a change can reach

**A run keeps a verdict for each test file, keyed by the files that file loaded, and runs again only the files whose key has no verdict** (`RULE.DEVEX.FUNCTION.124` · MUST · skill:spn-devex/test). A stack reads the loaded files from its runner's own module graph, so a small change near the base stays a small run and a change to a leaf reruns what reaches it. The key also holds the dependencies the files reach, the toolchain and runner versions, the env the test reads and, for a tier that stands on a stack, the stack's identity. A verdict is kept only for a file that passed on a clean tree, and a file that loaded nothing it can name always runs and says so. The push gate reads the same keys and the same store, and runs nothing it can reuse. A run says why each file ran: it changed, its key changed or it had no verdict.

**The full runs wait for the developer's last review** (`RULE.DEVEX.WORKSPACE.777` · MUST · check:test-run). While a workstream builds and the developer reviews, a change runs the touched projects' specs and tiers, `spnutils apps test <tier> <run> --affected`; the go's final phase runs every node the workstream changed and its dependents once, reusing each matching green verdict, and a change after it takes the next full run (`RULE.DEVEX.WORKSPACE.778` · MUST · check:split-plan).

## Reading a result honestly

**A skipped case proves nothing.** Read the count, not the colour — and remember that a run whose service was unreachable skips silently.

**A full-repository run fixes what keeps a row unproved before it writes the report**: a row whose tier is not its case's tier, a runner that wrote no run file, a case its tier binds that carries no id, and a red case. What the run cannot fix is named in the report with the reason.

**What ran on unchanged code is not run again, and only what the agent started is stopped** (`RULE.DEVEX.WORKSPACE.760` · MUST · skill:spn-devex/execute) and (`RULE.DEVEX.WORKSPACE.761` · MUST · skill:spn-devex/execute). The workstream chapter states both for an order.

**Never report a gate you did not run, and read the gate's own exit as well as its finding count.** Zero findings with a failing status means the gate refused to run; a gate piped into another command reports the wrapper's status. A cached result is a claim about inputs, not a run, so verify the artifact (timestamp, hash, marker). A cache keyed by file name outlives a rename, so a build that fails resolving something no source declares is a stale build. A tier nothing invokes proves nothing, a flake is a finding until proven environmental, and what you did not cover is said aloud. A skipped case is an open mark on the row it proves.

**Code coverage is printed after a run and never enforced**, so no project carries a coverage floor; coverage is read per surface as actions owed against actions covered, never as a percentage.

**Run the tier that owns the rule you changed.** A change to a refusal needs the tier where refusals actually run; the cheaper tiers pass straight over it.

**A check's silence or its green counts only once you know the check could see the thing** (`RULE.DEVEX.FUNCTION.077` · MUST · check:stop). The counts match, a known failure is caught, the exit status is read unpiped, the run really executed and was not a cache replay, and stderr was visible. A check that cannot see a breach stays silent, and that silence looks exactly like a pass.

**A trial or a proof run is spent only where the change needs one** (`RULE.DEVEX.FUNCTION.078` · GUIDE). A direct move is read back, and a guide or the agent's instructions need no proof run. A run where nothing could fail costs the time and proves nothing.

**In a change to an apps page, the agent changes code only and shows the look** (`RULE.DEVEX.FUNCTION.079` · MUST · short). It writes or runs tests only after the developer confirms the look, and none where the arc says no tests. The look is the developer's call, and a test written before it fixes a look nobody agreed.

**One proving command runs against a repository at a time, and the packages inside it run in parallel within the machine's budget** (`RULE.DEVEX.FUNCTION.082` · MUST · skill:spn-devex/test). Two calls against one repository share its caches and result files, so a parallel call can overwrite or read another's, and a second heavy run on one machine starves the first, so heavy runs go side by side only when the person whose machine it is says it is free. The run file the output names is how you know which run you read. What runs side by side is the command's own work, which the budget rule bounds.

**How much of a tier runs is the tests group's to say, and this stage routes there.** While work is under way, the agent runs the files of what it touched; a whole tier is a state, every owed file with a verdict for its key, and no run is made to reach it. **Prove with `spnutils repo prove`**, which runs only the files that lack a verdict, reuses the rest, and keeps a verdict for each file that passes; verdicts live in the machine's cache, the team's notes and the cloud's store, and a release never counts a teammate's. The `test` skill states the loop and the command, in § The selective loop and § When a whole tier runs, and the tests group states the one proving contract.

**Data, isolation, and what a case may destroy** are decided before the case is written, because a case that destroys shared state fails the next run rather than its own.
