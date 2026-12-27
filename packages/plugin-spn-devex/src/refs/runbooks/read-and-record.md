<!-- spn:plugin
{
  "id": "read-and-record",
  "type": "RUNBOOK",
  "title": "Read once and record what was read",
  "stage": "build",
  "owner": "spn-devex",
  "version": 3,
  "triggers": [
    "a claim about today needs a source",
    "a window starts on a workstream that holds facts",
    "a file is about to be read again"
  ],
  "steps": [
    {
      "id": "facts",
      "do": "At a window's start, and before a file is read again, read the workstream's facts for the part in hand; a fact whose source file is unchanged since its commit is reused, not read again",
      "command": null,
      "rule": "RULE.DEVEX.AGENT.228"
    },
    {
      "id": "read",
      "do": "Read what a claim needs, whole, and cite the file and line; a read of an external page or a status is a read and needs no review",
      "command": null,
      "rule": "RULE.DEVEX.AGENT.113"
    },
    {
      "id": "record",
      "do": "Record each fact that backs a claim with workstream fact write, pinned to its commit; a helper lists its facts in its report and records them itself",
      "command": "spn-devex workstream fact write <workstream>/<arc> --source <repository>/<path>[:<line>] --fact \"…\"",
      "rule": "RULE.DEVEX.AGENT.228"
    }
  ],
  "doneWhen": {
    "check": null,
    "artifact": "each fact that backs a claim recorded, and no file read again that its fact still covers"
  },
  "blocking": false,
  "trust": true,
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/01-lifecycle/runbooks/read-and-record.md",
        "section": null,
        "seen": "fc557f5c"
      }
    ]
  }
}
-->

# Read once and record what was read

`Runbook: build · spn-devex · v3`

A fact read and recorded is a fact the next window does not pay for again. A reread is fine when the file changed since the fact's commit, or when the fact does not say what the claim needs.

## Trigger

A claim about what exists is about to be made, or a file read earlier is about to be read again.

## Steps

1. At a window's start, and before a file is read again, read the workstream's facts for the part in hand; a fact whose source file is unchanged since its commit is reused, not read again.
2. Read what a claim needs, whole, and cite the file and line; a read of an external page or a status is a read and needs no review.
3. Record each fact that backs a claim with `spn-devex workstream fact write <workstream>/<arc> --source <repository>/<path>[:<line>] --fact "…"`, pinned to its commit; a helper lists its facts in its report and records them itself.

## Done when

Each fact that backs a claim recorded, and no file read again that its fact still covers.

## Why

Reading twice is tokens spent and lost; the loop log counts each reread so the cost is seen.
