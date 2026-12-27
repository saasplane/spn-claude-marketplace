<!-- spn:plugin
{
  "id": "commit-and-push",
  "type": "RUNBOOK",
  "title": "Commit and push",
  "stage": "deliver",
  "owner": "spn-devex",
  "version": 4,
  "triggers": [
    "a change is ready to commit",
    "a branch is ready to push"
  ],
  "steps": [
    {
      "id": "gates",
      "do": "Run the repository's gates on the tree as the order's TEST step; the push needs a whole green run recorded at the tree",
      "command": "spnutils apps test",
      "rule": "RULE.DEVEX.WORKSPACE.281"
    },
    {
      "id": "format",
      "do": "Format only the files the gate names; Markdown in the book belongs to the docs tooling, so run no Prettier on a Markdown file",
      "command": null,
      "rule": null
    },
    {
      "id": "review",
      "do": "Run the change reviewer on the batch; ready needs the review report and a passing proof",
      "command": null,
      "rule": "RULE.DEVEX.AGENT.206"
    },
    {
      "id": "commit",
      "do": "Commit by explicit path with git commit -F, on the workstream's branch, never in a main checkout; the message ends with the session's Co-Authored-By trailer and the Change: and Order: trailers, and the never-committed files stay out",
      "command": "git commit -F",
      "rule": "RULE.DEVEX.WORKSPACE.756"
    },
    {
      "id": "push",
      "do": "Push once per repository per pass, from the typed command and never from inside a script; the push is the order's LAND step",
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
        "seen": "e9cdc6a5"
      }
    ]
  }
}
-->

# Commit and push

`Runbook: deliver · spn-devex · v4`

What it takes for a change to leave the working tree: proved, committed by path, pushed once. These are the TEST and LAND steps of every order that commits.

## Trigger

A change is done and you are about to commit it, or a branch is about to go to origin. This is the moment that comes before every [pull request](pr-and-merge.md).

## Steps

1. Run the gates on the tree. The push needs a whole green run recorded at the tree, and a hidden result is refused.
2. Format only the files the gate names. Markdown in the book belongs to the docs tooling, so run no Prettier on a `.md` file.
3. Run the change reviewer on the batch before the commit; ready needs the review report and a passing proof.
4. Commit by explicit path with `git commit -F <message file> -- <paths>`; a message has no backticks and ends with the session's `Co-Authored-By` trailer and the `Change:` and `Order:` trailers that lead a commit back to its ask. Workflows, code owners, `deploy.yml` and the service's debug folder are never committed.
5. Push from the typed command, once per repository per pass, to `feat/<nnn>-<subject>` (`fix/<nnn>-<subject>` for a fix change; all lowercase). At the order's REVIEW step the push also records branch, base and head on the order's entries, which turn WRITTEN; the push lands the order's LAND step.
6. The commit goes on the ledger with its sha and its changed lines; a push is an outside change, recorded when it succeeds, and a claim of pushed is checked against it.

**A workstream of the old shape** commits with the trailer `Workstream: <n>-<subject>/N<k>` in place of the `Change:` and `Order:` trailers.

## Done when

`push-tiers` refuses a `git push` with no whole green run at the tree, and `commit-by-path`, `commit-staged` and `permanent-branch` read the commit. They read the call text only, so a push inside a script is not seen; no check reads Prettier on Markdown yet.

## Why

On 12-21 pushes ran from inside `ship-*.sh` scripts, where no hook reads them, and Prettier was run on Markdown because the push gate asks every changed file of a TypeScript node to be formatted. Both slipped through the one gate that reads only the typed call.
