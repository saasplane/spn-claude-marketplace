<!-- spn:plugin
{
  "id": "commit-and-push",
  "type": "RUNBOOK",
  "title": "Commit and push",
  "stage": "deliver",
  "owner": "spn-devex",
  "version": 1,
  "triggers": [
    "a change is ready to commit",
    "a branch is ready to push"
  ],
  "steps": [
    {
      "id": "gates",
      "do": "Run the repository's gates on the tree, and format only what the gate names; never run Prettier on Markdown",
      "command": "spnutils apps test",
      "rule": "RULE.DEVEX.WORKSPACE.281"
    },
    {
      "id": "commit",
      "do": "Commit by explicit path, on the workstream's branch, never in a main checkout",
      "command": "git commit",
      "rule": "RULE.DEVEX.WORKSPACE.382"
    },
    {
      "id": "push",
      "do": "Push once per repository per pass, from the typed command and never from inside a script",
      "command": "git push",
      "rule": "RULE.DEVEX.WORKSPACE.318"
    },
    {
      "id": "ledger",
      "do": "The commit goes on the ledger with its sha and its changed lines; a push is an outside change, recorded when it succeeds, and a claim of pushed is checked against it",
      "command": null,
      "rule": "RULE.DEVEX.AGENT.218"
    }
  ],
  "doneWhen": {
    "check": "push-tiers",
    "artifact": "a whole green run recorded at the tree being pushed"
  },
  "blocking": true,
  "trust": true,
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/01-lifecycle/runbooks/commit-and-push.md",
        "section": null,
        "seen": "7821cea0"
      }
    ]
  }
}
-->

# Commit and push

`Runbook: deliver · spn-devex · v1`

What it takes for a change to leave the working tree: proved, committed by path, pushed once.

## Trigger

A change is done and you are about to commit it, or a branch is about to go to origin. This is the moment that comes before every [pull request](pr-and-merge.md).

## Steps

1. Run the gates on the tree. The push needs a whole green run recorded at the tree, and a hidden result is refused.
2. Format only the files the gate names. Markdown in the book belongs to the docs tooling, so run no Prettier on a `.md` file.
3. Commit by explicit path. A backtick in a `-m` message goes through a heredoc, not the shell line.
4. Push from the typed command, once per repository per pass.
5. The commit goes on the ledger with its sha and its changed lines; a push is an outside change, recorded when it succeeds, and a claim of pushed is checked against it.

## Done when

`push-tiers` refuses a `git push` with no whole green run at the tree, and `commit-by-path`, `commit-staged` and `permanent-branch` read the commit. They read the call text only, so a push inside a script is not seen; no check reads Prettier on Markdown yet.

## Why

On 12-21 pushes ran from inside `ship-*.sh` scripts, where no hook reads them, and Prettier was run on Markdown because the push gate asks every changed file of a TypeScript node to be formatted. Both slipped through the one gate that reads only the typed call.
