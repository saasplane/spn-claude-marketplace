<!-- spn:plugin
{
  "id": "door",
  "type": "RUNBOOK",
  "title": "Empty Workspace Door",
  "stage": "ideate",
  "owner": "spn-devex",
  "version": 1,
  "triggers": [
    "a partner starts a platform in an empty folder",
    "a partner joins an existing platform",
    "a partner asks to look around"
  ],
  "steps": [
    {
      "id": "path",
      "do": "Offer the three paths — start a new platform, join an existing one, look around — and take the one the person names",
      "command": null,
      "rule": null
    },
    {
      "id": "mint",
      "do": "For a new platform, mint the folder as a workspace",
      "command": "spnutils workspace init <code> --name \"<Name>\"",
      "rule": null
    },
    {
      "id": "questions",
      "do": "Ask the few questions in chat: the path, who the platform is for and the product in one sentence, and the organization's code and name where `workspace init` has not run",
      "command": null,
      "rule": "RULE.DEVEX.AGENT.193"
    },
    {
      "id": "write",
      "do": "Write the organization workstream from the layout data and the answers",
      "command": null,
      "rule": "RULE.DEVEX.AGENT.193"
    },
    {
      "id": "read-back",
      "do": "Read the answers back, naming what is still open",
      "command": null,
      "rule": null
    }
  ],
  "doneWhen": {
    "check": null,
    "artifact": "The workspace is minted, `spnutils workspace status` lists the new repositories, and the organization workstream is open."
  },
  "blocking": false,
  "trust": false,
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/01-lifecycle/runbooks/door.md",
        "section": null,
        "seen": "025fdd80"
      }
    ]
  }
}
-->

# Empty Workspace Door

`Runbook: bootstrap · spn-devex · v1`

The first conversation with a partner whose workspace is empty; it leaves the workspace minted and the answers written down.

## Trigger

A person opens a window in a folder that holds no workspace. They may be starting a platform, joining one or only looking.

## Steps

1. Offer the three paths and take the one the person names; the [bootstrap skill](../00-bootstrap.md#the-first-workstream) holds the questions of each.
2. For a new platform run `spnutils workspace init <code> --name "<Name>"` from the folder, unless it has run already. It mints the floor and the working state, makes or clones the organization's infra, workspace and devex repositories, and makes the empty dataset of its workstreams.
3. Ask only the few questions that decide the first workstream, in chat, one at a time.
4. Write the organization workstream from the layout data and the answers, as the [organization runbook](organization.md) orders.
5. Read the answers back, and name what is still open. Every answer may be *not yet*.

## Done when

No check reads this yet. The workspace is minted, `spnutils workspace status` lists the new repositories, and the organization workstream is open.

## Why

A partner who is asked twenty questions before anything exists leaves. The door asks the few that decide the first piece and writes the rest down as open.
