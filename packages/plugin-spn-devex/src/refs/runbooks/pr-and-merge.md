<!-- spn:plugin
{
  "id": "pr-and-merge",
  "type": "RUNBOOK",
  "title": "Pull Request Merge",
  "stage": "deliver",
  "owner": "spn-devex",
  "version": 11,
  "changedIn": "0.187.0-local.4",
  "triggers": [
    "a pushed branch needs a pull request",
    "a green pull request is ready to merge"
  ],
  "steps": [
    {
      "id": "switch-back",
      "do": "Before the first push the pull request carries, every local pin of the repository goes back to a registry release: each producer released in chain order, the pins switched back and committed; a local switch is never committed",
      "command": "spnutils apps pins switch --to registry",
      "rule": "RULE.DEVEX.FUNCTION.143"
    },
    {
      "id": "full-run",
      "do": "A pull request into develop or main lands after the final phase's full run of this repository, after the developer's last review and newer than the branch's last commit",
      "command": null,
      "rule": "RULE.DEVEX.WORKSPACE.777"
    },
    {
      "id": "open",
      "do": "Open the pull request of the branch checked out, for each repository of the release: the command pushes the branch and names the repository from origin and the head explicitly, never the working folder's guess, and returns one already open; it is listed on the release's pullRequests",
      "command": "spnutils repo pr open [--base develop] [--title \"…\"] [--body \"…\"]",
      "rule": "RULE.DEVEX.FUNCTION.146"
    },
    {
      "id": "read-files",
      "do": "Read the files the pull request changes; the merge compares them with the tested commit and says a mismatch on its ledger line",
      "command": null,
      "rule": "RULE.DEVEX.FUNCTION.146"
    },
    {
      "id": "check-dependency",
      "do": "Check that every pull request this one depends on lands first",
      "command": null,
      "rule": "RULE.DEVEX.WORKSPACE.759"
    },
    {
      "id": "review",
      "do": "Run the change reviewer on the batch; ready needs the review report and a passing proof",
      "command": null,
      "rule": "RULE.DEVEX.AGENT.206"
    },
    {
      "id": "merge",
      "do": "Merge once the checks are green, through the one merge step: the command waits for the required checks and a review where a second member can give one, merges by the base branch's method, says whether the base holds exactly the files of the tested commit, and prints one ledger line; then remove the branch's worktree set",
      "command": "spnutils repo pr merge <n>",
      "rule": "RULE.DEVEX.FUNCTION.146"
    },
    {
      "id": "milestone",
      "do": "Log the milestone",
      "command": null,
      "rule": "RULE.DEVEX.WORKSPACE.275"
    },
    {
      "id": "approval",
      "do": "A pull request and a merge are outside changes: the developer's approval comes first, both go on the ledger from the command's own success line, and a claim of merged is checked against it",
      "command": null,
      "rule": "RULE.DEVEX.AGENT.218"
    }
  ],
  "doneWhen": {
    "check": null,
    "artifact": "the pull request's changed files, equal to the tested commit's"
  },
  "blocking": true,
  "trust": true,
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/01-lifecycle/runbooks/pr-and-merge.md",
        "section": null,
        "seen": "18238af0"
      }
    ]
  }
}
-->

# Pull Request Merge

`Runbook: deliver · spn-devex · v11`

A pull request carries exactly the commit that was tested, into the branch the ladder names, and is merged once. These are the ship steps of a release: one pull request for each repository, compared, merged when green, then swept and marked as a milestone.

## Trigger

A branch is pushed and its change should reach `develop`, or a promotion should move up one rung. The developer's grant to merge a green pull request stands for the repository, and a refusal is reported once, never routed round.

## Steps

1. Switch back before the first push. Every local pin of the repository goes back to a registry release: each producer is released to the registry in chain order, then `spnutils apps pins switch --to registry` runs here and the pins are committed by path. A local switch is never committed, and the `local-pin` check refuses a push or a pull request whose commits name a `-local` version or a store path (RULE.DEVEX.FUNCTION.143). The steps are [the local-release loop](local-release-loop.md).
2. A pull request into `develop` or `main` lands on the final phase's full run of this repository, taken after the developer's last review and newer than the branch's last commit (RULE.DEVEX.WORKSPACE.777, RULE.DEVEX.WORKSPACE.778). A feature branch's own commits are pushed for safety before then, and open no pull request.
3. Open the pull request with `spnutils repo pr open [--base develop] [--title "…"] [--body "…"]` from the branch checked out (the workstream's `feat/<nnn>-<subject>`, or `fix/<nnn>-<subject>` for a fix change), one for each repository the release carries, each listed on the release's `pullRequests`. The command pushes the branch, names the repository from `origin` and the head explicitly, never the working folder's guess, and returns the pull request already open. A pull request is a flow with rules, so it runs through `spnutils`, and a raw `gh pr create` is refused (RULE.DEVEX.FUNCTION.146).
4. Read the files the pull request changes. `spnutils repo pr merge <n>` compares them with the tested commit when it merges, so a mismatch is said on its ledger line, and the merge of a promotion stops on it.
5. Check that every pull request this one depends on lands first.
6. Run the change reviewer on the batch before the merge; ready needs the review report and a passing proof.
7. Merge with `spnutils repo pr merge <n>`. It waits for the required checks and, where the organization has a second member, an approving review, merges by the base branch's own method (a rebase into `develop`, a merge commit into a branch above it), and says whether the base now holds exactly the files of the tested commit, the pull request's head. It prints one ledger line from its own success, which the ledger reads; a raw `gh pr merge` is refused (RULE.DEVEX.FUNCTION.146). The agent runs it under the developer's grant for `spnutils repo pr merge`. Then remove the worktree set once the branch is on origin.
8. Log the [milestone](milestone.md).
9. A pull request and a merge are outside changes: the developer's approval comes first, both go on the ledger from the command's own success line, and a claim of merged is checked against it.

**A workstream of the old shape** opens its pull requests from the go's plan in place of the release's `pullRequests`.

## Done when

Three checks read the typed calls before they run. `local-pin` refuses a push, a `repo pr open` or a `repo pr merge` whose commits name a local build, and gives the switch-back command. `signature` refuses a pull request body without its closing line, and `runbook-form` refuses a raw `gh pr create`, a raw `gh pr merge` and a raw `aws`, naming the `spnutils` form, and a `spnutils repo promote` whose named parts are not written as its step writes them (RULE.DEVEX.WORKSPACE.776, RULE.DEVEX.FUNCTION.146).

The artifact that counts is the list of changed files equal to the tested commit's, and it is yours to read.

## Why

Support 26.0.2 shipped empty on 12-21. The ship scripts ran `gh pr create` with no `-R` and no `--head`, and the merge script merged whatever number it was given; `repo promote` reported that the files did not match, and nothing stopped on it.

On 12-29 a helper wrote a merge as `gh pr merge <n> -R <org>/<repo> --merge --admin`, after the `-R` this page then showed for the create step. The developer's grant is written with `--repo`, so the call matched no rule, auto mode refused it, and the release chain stood for seven hours. The page now writes both commands in the one form, and the hook names it.

The developer, 12-29: "that is why we had created local release so can you make sure agent follows it but before pushing to cloud u will need to update and release as otherss wont have ur local releases". Steps 1 and 2 are the answer: nothing that names this machine's store reaches a branch others build on.
