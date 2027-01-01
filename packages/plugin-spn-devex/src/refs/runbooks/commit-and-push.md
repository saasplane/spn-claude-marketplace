<!-- spn:plugin
{
  "id": "commit-and-push",
  "type": "RUNBOOK",
  "title": "Commit and push",
  "stage": "deliver",
  "owner": "spn-devex",
  "version": 7,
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
      "do": "Commit by explicit path with git commit -F, on the workstream's branch, never in a main checkout; the message ends with the session's Co-Authored-By trailer and the Change: and Order: trailers, and the never-committed files stay out; the verify step reads each file the commit names, so fix what it marks REFUSED and commit again",
      "command": "git commit -F <file> -- <paths>",
      "rule": "RULE.DEVEX.WORKSPACE.756"
    },
    {
      "id": "push",
      "do": "Push once per repository per pass, from the typed command and never from inside a script, to feat/<nnn>-<subject> (fix/<nnn>-<subject> for a fix change, feat/<nnn>-<subject>-<login> for a second claimant; all lowercase, never ws/*); the push is the order's LAND step",
      "command": "git push origin <branch>",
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
        "seen": "f4eb1dd1"
      }
    ]
  }
}
-->

# Commit and push

`Runbook: deliver · spn-devex · v7`

What it takes for a change to leave the working tree: proved, committed by path, pushed once. These are the TEST and LAND steps of every order that commits.

## Trigger

A change is done and you are about to commit it, or a branch is about to go to origin. This is the moment that comes before every [pull request](pr-and-merge.md).

## Steps

1. Run the gates on the tree. The push needs a whole green run recorded at the tree, and a hidden result is refused.
2. Format only the files the gate names. Markdown in the book belongs to the docs tooling, so run no Prettier on a `.md` file.
3. Run the change reviewer on the batch before the commit; ready needs the review report and a passing proof.
4. Commit by explicit path with `git commit -F <file> -- <paths>`, `<file>` the message file; a message has no backticks and ends with the session's `Co-Authored-By` trailer and the `Change:` and `Order:` trailers that lead a commit back to its ask. Workflows, code owners, `deploy.yml` and the service's debug folder are never committed. Before the commit, [the verify step](../../03-agent/01-agent/02-review-gates.md#verify-each-commit) reads each file it names: fix what is marked `REFUSED` and commit again, and leave what is *not checked by machine* to the reviewer.
5. Push from the typed command, `git push origin <branch>`, once per repository per pass, to `feat/<nnn>-<subject>` (`fix/<nnn>-<subject>` for a fix change, `feat/<nnn>-<subject>-<login>` for a second claimant; all lowercase, and no `ws/*` branch). The workstream commands commit their own records by path and push them to the same branch, in the devex repository as in every other, so a teammate sees who works on what; a push that collides on the workstream's number is refused, and the command renumbers and says so. At the order's REVIEW step the push also records branch, base and head on the order's entries, which turn WRITTEN; the push lands the order's LAND step.
6. The commit goes on the ledger with its sha and its changed lines; a push is an outside change, recorded when it succeeds, and a claim of pushed is checked against it.

**A workstream of the old shape** commits with the trailer `Workstream: <n>-<subject>/N<k>` in place of the `Change:` and `Order:` trailers.

## Done when

`push-tiers` refuses a `git push` with no whole green run at the tree, `commit-by-path`, `commit-staged` and `permanent-branch` read the commit's call, and `commit-verify` reads the files it carries. They see the typed call only, so `shell-refusals` refuses a push or a commit inside a script, and Prettier on a Markdown file.

## Why

On 12-21 pushes ran from inside `ship-*.sh` scripts, where no hook reads them, and Prettier was run on Markdown because the push gate asks every changed file of a TypeScript node to be formatted. Both slipped through the one gate that reads only the typed call, so both are now refused where they are called.
