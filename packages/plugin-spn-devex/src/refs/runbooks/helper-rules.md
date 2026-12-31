<!-- spn:plugin
{
  "id": "helper-rules",
  "type": "RUNBOOK",
  "title": "Helper Rules",
  "stage": "build",
  "owner": "spn-devex",
  "version": 2,
  "triggers": [
    "a helper is carrying out an order",
    "a helper's commits are checked"
  ],
  "steps": [
    {
      "id": "place",
      "do": "Work only in the worktree the order names, never in the main checkout or another repository",
      "command": null,
      "rule": null
    },
    {
      "id": "commit",
      "do": "Commit by path, never `git add -A`, never `git stash`, one commit for each patch, with the trailer the session names",
      "command": "git commit -F <file> -- <paths>",
      "rule": "RULE.DEVEX.WORKSPACE.314"
    },
    {
      "id": "never",
      "do": "Never commit a file that holds a secret",
      "command": null,
      "rule": null
    },
    {
      "id": "deps",
      "do": "Check the dependency of the patch before the pull request, so a pull request this one depends on lands first",
      "command": null,
      "rule": null
    },
    {
      "id": "load",
      "do": "Run only the unit tests of the projects a patch touches, one heavy run at a time unless the brief says the machine is free",
      "command": null,
      "rule": null
    },
    {
      "id": "report",
      "do": "Report in the order's length, one line for each patch",
      "command": null,
      "rule": null
    }
  ],
  "doneWhen": {
    "check": null,
    "artifact": "Each patch is one commit by path, the branch is pushed, and the report names the check for each patch."
  },
  "blocking": false,
  "trust": false,
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/01-lifecycle/runbooks/helper-rules.md",
        "section": null,
        "seen": "fa504fb6"
      }
    ]
  }
}
-->

# Helper Rules

`Runbook: build · spn-devex · v2`

The rules a helper works under while it carries out an order, and how the lead checks them.

## Trigger

A helper works in a worktree on the order's branch while you coordinate. These are the rules it is held to.

## Steps

1. The helper works only in the worktree the order names.
2. It commits by path with `git commit -F <file> -- <paths>`, the form the [commit runbook](commit-and-push.md) writes, one commit for each patch, with the trailer the session names; it never adds everything and never stashes.
3. It never commits a file that holds a secret, such as an `.env` or a credentials file.
4. Before a pull request, it checks that every pull request this one depends on has landed.
5. It runs only the unit tests of the projects the patch touches, one heavy run at a time unless the brief says the machine is free.
6. It reports each patch in a line, with the check it ran and the result.

## Done when

No check reads this yet. Each patch is one commit by path, the branch is pushed, and the report names the check for each patch.

## Why

A helper that commits everything, or stashes a worktree it does not own, takes a peer window's unfinished work with it. By path, the commit holds only what the patch changed.
