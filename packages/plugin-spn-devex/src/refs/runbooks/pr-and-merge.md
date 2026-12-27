<!-- spn:plugin
{
  "id": "pr-and-merge",
  "type": "RUNBOOK",
  "title": "Open a pull request and merge it",
  "stage": "deliver",
  "owner": "spn-devex",
  "version": 5,
  "triggers": [
    "a pushed branch needs a pull request",
    "a green pull request is ready to merge"
  ],
  "steps": [
    {
      "id": "name-both",
      "do": "Open the pull request for each repository of the release with the repository and the head branch named, never the working folder's guess; it is listed on the release's pullRequests",
      "command": "gh pr create -R <repo> --head <branch>",
      "rule": "RULE.DEVEX.WORKSPACE.616"
    },
    {
      "id": "diff",
      "do": "Compare the pull request's files with the tested commit before it merges",
      "command": "spnutils repo promote",
      "rule": "RULE.DEVEX.WORKSPACE.617"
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
      "do": "Merge only once the checks are green, then remove the branch's worktree set",
      "command": "gh pr merge",
      "rule": "RULE.DEVEX.WORKSPACE.659"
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
        "seen": "c378b7c6"
      }
    ]
  }
}
-->

# Open a pull request and merge it

`Runbook: deliver · spn-devex · v5`

A pull request carries exactly the commit that was tested, into the branch the ladder names, and is merged once. These are the ship steps of a release: one pull request for each repository, compared, merged when green, then swept and marked as a milestone.

## Trigger

A branch is pushed and its change should reach `develop`, or a promotion should move up one rung. The developer's grant to merge a green pull request stands for the repository, and a refusal is reported once, never routed round.

## Steps

1. Name the repository and the head branch on `gh pr create`: `-R <repo> --head <branch>` (the workstream's `feat/<nnn>-<subject>`, or `fix/<nnn>-<subject>` for a fix change), one pull request for each repository the release carries, each listed on the release's `pullRequests`. Without the names the command takes the working folder's current branch.
2. Read the files the pull request changes and compare them with the tested commit. `spnutils repo promote <to>` opens one pull request, merges by merge commit, and says whether the files equal the tested commit; stop on a mismatch.
3. Check that every pull request this one depends on lands first.
4. Run the change reviewer on the batch before the merge; ready needs the review report and a passing proof.
5. Merge when the checks are green, then remove the worktree set once the branch is on origin.
6. Log the [milestone](milestone.md).
7. A pull request and a merge are outside changes: the developer's approval comes first, both go on the ledger from the command's own success line, and a claim of merged is checked against it.

**A workstream of the old shape** opens its pull requests from the go's plan in place of the release's `pullRequests`.

## Done when

No check reads `gh pr create`: the pretooluse hook opens the work-map row as a hint and refuses nothing. The artifact that counts is the list of changed files equal to the tested commit's, and it is yours to read.

## Why

Support 26.0.2 shipped empty on 12-21. The ship scripts ran `gh pr create` with no `-R` and no `--head`, and the merge script merged whatever number it was given; `repo promote` reported that the files did not match, and nothing stopped on it.
