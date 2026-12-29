<!-- spn:plugin
{
  "id": "pr-and-merge",
  "type": "RUNBOOK",
  "title": "Open a pull request and merge it",
  "stage": "deliver",
  "owner": "spn-devex",
  "version": 9,
  "changedIn": "0.187.0",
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
      "id": "name-both",
      "do": "Open the pull request for each repository of the release with the repository, written long as --repo, and the head branch named, never the working folder's guess; it is listed on the release's pullRequests",
      "command": "gh pr create --repo <org>/<repo> --head <branch> [--title \"…\" --body \"…\"]",
      "rule": "RULE.DEVEX.WORKSPACE.616"
    },
    {
      "id": "diff",
      "do": "Compare the pull request's files with the tested commit before it merges; the diff prints nothing",
      "command": "git diff --stat <tested-commit> <pr-head>",
      "rule": "RULE.DEVEX.FUNCTION.066"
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
      "do": "Merge only once the checks are green, by a merge commit, in the one form the developer's grant names: the number, then the repository written long as --repo, then --merge, then --admin; the agent merges it itself under that grant; then remove the branch's worktree set",
      "command": "gh pr merge <n> --repo <org>/<repo> --merge --admin",
      "rule": "RULE.DEVEX.WORKSPACE.775"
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
        "seen": "00960cff"
      }
    ]
  }
}
-->

# Open a pull request and merge it

`Runbook: deliver · spn-devex · v9`

A pull request carries exactly the commit that was tested, into the branch the ladder names, and is merged once. These are the ship steps of a release: one pull request for each repository, compared, merged when green, then swept and marked as a milestone.

## Trigger

A branch is pushed and its change should reach `develop`, or a promotion should move up one rung. The developer's grant to merge a green pull request stands for the repository, and a refusal is reported once, never routed round.

## Steps

1. Switch back before the first push. Every local pin of the repository goes back to a registry release: each producer is released to the registry in chain order, then `spnutils apps pins switch --to registry` runs here and the pins are committed by path. A local switch is never committed, and the `local-pin` check refuses a push or a pull request whose commits name a `-local` version or a store path (RULE.DEVEX.FUNCTION.143). The steps are [the local-release loop](local-release-loop.md).
2. A pull request into `develop` or `main` lands on the final phase's full run of this repository, taken after the developer's last review and newer than the branch's last commit (RULE.DEVEX.WORKSPACE.777, RULE.DEVEX.WORKSPACE.778). A feature branch's own commits are pushed for safety before then, and open no pull request.
3. Name the repository and the head branch on `gh pr create`: `gh pr create --repo <org>/<repo> --head <branch> [--title "…" --body "…"]`, with the repository written long as `--repo`, the same spelling the merge takes; a body from a file, `--body-file <file>`, a `--base`, `--draft` or `--label` may follow (the workstream's `feat/<nnn>-<subject>`, or `fix/<nnn>-<subject>` for a fix change), one pull request for each repository the release carries, each listed on the release's `pullRequests`. Without the names the command takes the working folder's current branch.
4. Compare the pull request's files with the tested commit before it merges: fetch the head, then `git diff --stat <tested-commit> <pr-head>` (the head as `origin/<branch>`) prints nothing. A line it prints is a file the test never saw, and the merge stops there. Every step here runs as `git` or `gh`, never through a `spnutils` wrapper (RULE.DEVEX.FUNCTION.146).
5. Check that every pull request this one depends on lands first.
6. Run the change reviewer on the batch before the merge; ready needs the review report and a passing proof.
7. Merge when the checks are green, by a merge commit, as `gh pr merge <n> --repo <org>/<repo> --merge --admin`: the number, then the repository written long as `--repo`, then `--merge` (or `--rebase`, where the grant names it), then `--admin`, and nothing after, since the grant ends there. The agent merges it itself under the developer's grant, and the grant is a permission rule written as exactly that text, so `-R` or the flags in another order match no rule and the merge is refused (RULE.DEVEX.WORKSPACE.775). Then remove the worktree set once the branch is on origin.
8. Log the [milestone](milestone.md).
9. A pull request and a merge are outside changes: the developer's approval comes first, both go on the ledger from the command's own success line, and a claim of merged is checked against it.

**A promotion is a pull request like any other** (RULE.DEVEX.FUNCTION.066). `develop` to `main` is `gh pr create --repo <org>/<repo> --base main --head develop`, then steps 4 to 7 with the tested commit of `develop`. A path through `qa` or `uat` is one pull request a rung, each merged before the next opens.

**A merge down takes a fix into each permanent branch below the one it landed on, in order, down to `develop`.** From `main` it is `main → uat`, then `uat → qa`, then `qa → develop`, one pull request each, opened as `gh pr create --repo <org>/<repo> --base <lower> --head <upper>` and merged by a merge commit as `gh pr merge <n> --repo <org>/<repo> --merge --admin`, each after the one before it has merged. A branch that already holds the fix, where `git merge-base --is-ancestor origin/<upper> origin/<lower>` succeeds, is skipped and said, and a conflict stops the merge down.

**A workstream of the old shape** opens its pull requests from the go's plan in place of the release's `pullRequests`.

## Done when

Three checks read the typed calls before they run. `local-pin` refuses a push, a `gh pr create` or a `gh pr merge` whose commits name a local build, and gives the switch-back command. `signature` refuses a `gh pr create` that names no repository, no head branch, or a body without its closing line, and `runbook-form` refuses a `gh pr create` or `gh pr merge` whose named parts are not written as its step writes them, a short `-R` or a part missing, naming that form (RULE.DEVEX.WORKSPACE.776). It refuses `spnutils repo promote` and `spnutils repo backmerge` too, naming the `gh` form above (RULE.DEVEX.FUNCTION.146).

The artifact that counts is the list of changed files equal to the tested commit's, and it is yours to read.

## Why

Support 26.0.2 shipped empty on 12-21. The ship scripts ran `gh pr create` with no `-R` and no `--head`, and the merge script merged whatever number it was given; `repo promote` reported that the files did not match, and nothing stopped on it.

On 12-29 a helper wrote a merge as `gh pr merge <n> -R <org>/<repo> --merge --admin`, after the `-R` this page then showed for the create step. The developer's grant is written with `--repo`, so the call matched no rule, auto mode refused it, and the release chain stood for seven hours. The page now writes both commands in the one form, and the hook names it.

The developer, 12-29: "that is why we had created local release so can you make sure agent follows it but before pushing to cloud u will need to update and release as otherss wont have ur local releases". Steps 1 and 2 are the answer: nothing that names this machine's store reaches a branch others build on.
