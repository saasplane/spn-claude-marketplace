<!-- spn:plugin
{
  "id": "read-and-record",
  "type": "RUNBOOK",
  "title": "Read once and record what was read",
  "stage": "build",
  "owner": "spn-devex",
  "version": 5,
  "triggers": [
    "a claim about today needs a source",
    "a window starts on a workstream that holds facts",
    "a file is about to be read again",
    "a direction, answer or correction is quoted in a reply"
  ],
  "steps": [
    {
      "id": "direction",
      "do": "Record each direction, answer or correction the developer gave as a decision in the same reply, before the work moves, with the developer's words quoted; several go in one batch",
      "command": "spn-devex workstream decision batch <workstream> <file>",
      "rule": "RULE.DEVEX.AGENT.243"
    },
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
      "do": "Record each fact that backs a claim with `workstream fact add`, pinned to its commit; a helper lists its facts in its report and records them itself",
      "command": "spn-devex workstream fact add <workstream> --source <repository>/<path>[:<line>] --fact \"…\" [--used-by <decision-id,…>]",
      "rule": "RULE.DEVEX.AGENT.228"
    }
  ],
  "doneWhen": {
    "check": null,
    "artifact": "each direction quoted in the reply recorded as a decision, each fact that backs a claim recorded, and no file read again that its fact still covers"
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
        "seen": "f78d36b2"
      }
    ]
  }
}
-->

# Read once and record what was read

`Runbook: build · spn-devex · v4`

A direction recorded as a decision is a direction no window loses, and a fact read and recorded is a fact the next window does not pay for again. A reread is fine when the file changed since the fact's commit, or when the fact does not say what the claim needs.

## Trigger

A claim about what exists is about to be made, a file read earlier is about to be read again, or a reply is about to quote what the developer directed.

## Steps

1. Record each direction, answer or correction the developer gave as a decision in the same reply, before the work moves: `spn-devex workstream decision batch <workstream> <file>`, the file's lines being `quote | decided`, or `decision add <workstream> --kind DIRECTION --words "…"` for one. Quote the words; only the named decider decides, and a reply puts at most three decisions to its reader as proposed. The stop hook sends back once a reply that quotes a direction no decision's words hold.
2. At a window's start, and before a file is read again, read the workstream's facts for the part in hand; a fact whose source file is unchanged since its commit is reused, not read again.
3. Read what a claim needs, whole, and cite the file and line; a read of an external page or a status is a read and needs no review.
4. Record each fact that backs a claim with `spn-devex workstream fact add <workstream> --source <repository>/<path>[:<line>] --fact "…" [--used-by <decision-id,…>]`, pinned to its commit (a workstream of the old arc shape takes `fact write <workstream>/<arc>`); a helper lists its facts in its report and records them itself.

## Done when

Each direction quoted in the reply recorded as a decision, each fact that backs a claim recorded, and no file read again that its fact still covers.

## Why

Of 28 directions quoted on 12-26, at least 23 left no record, and the next window began without them. Reading twice is tokens spent and lost; the loop log counts each reread so the cost is seen.
