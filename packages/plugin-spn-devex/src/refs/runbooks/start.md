<!-- spn:plugin
{
  "id": "start",
  "type": "RUNBOOK",
  "title": "Start a window",
  "stage": "window",
  "owner": "spn-devex",
  "version": 1,
  "triggers": [
    "a window opens",
    "a session starts in the workspace"
  ],
  "steps": [
    {
      "id": "status",
      "do": "Read the orientation: members, the law each carries, what each owes, and the workstreams",
      "command": "spnutils workspace status",
      "rule": null
    },
    {
      "id": "worktrees",
      "do": "Count the worktrees and name the owner of each",
      "command": "spnutils workspace status",
      "rule": "RULE.DEVEX.WORKSPACE.673"
    },
    {
      "id": "ground",
      "do": "Read what is decided before acting, and start each turn from it",
      "command": null,
      "rule": "RULE.DEVEX.AGENT.196"
    },
    {
      "id": "pick",
      "do": "Name the workstream the window works in, and the first thing it does",
      "command": null,
      "rule": null
    }
  ],
  "doneWhen": {
    "check": null,
    "artifact": "The window's first reply names the workstream and the first piece of work, and both come from what the status printed."
  },
  "blocking": false,
  "trust": false,
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/01-workspace/runbooks/start.md",
        "section": null,
        "seen": "32939b8f"
      }
    ]
  }
}
-->

# Start a window

`Runbook: window · spn-devex · v1`

The first minute of a window: read what stands, and say what comes first.

## Trigger

You open a window in the workspace. Nothing you remember from before this window counts until you have read what is written.

## Steps

1. Run `spnutils workspace status` and read it whole: the members, the law each carries, its wiring, what it owes, and the workstreams by status: open, paused, backlog and closed.
2. Read the worktree count from the same output. A worktree has an owner; one with none, or one whose branch is merged, is named now and swept before new work.
3. Read what the workstream and the book have already decided on the ground you will touch, so the turn starts from the decisions and not from memory.
4. Say in one line which workstream the window works in and what it does first.

## Done when

No check reads this yet. The window's first reply names the workstream and the first piece of work, and both come from what the status printed.

## Why

A window that starts from memory repeats a decision already made, or touches a worktree somebody else owns. The status is the one place both are written down.
