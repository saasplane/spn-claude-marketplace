<!-- spn:plugin
{
  "id": "correction",
  "type": "RUNBOOK",
  "title": "Record a correction",
  "stage": "build",
  "owner": "spn-devex",
  "version": 5,
  "triggers": [
    "the developer corrects something the agent made or proposed"
  ],
  "steps": [
    {
      "id": "decision",
      "do": "Record the correction as a decision in the same reply, before the work moves, with the developer's words quoted",
      "command": "spn-devex workstream decision add <workstream> --kind DIRECTION --words \"…\"",
      "rule": "RULE.DEVEX.AGENT.243"
    },
    {
      "id": "record",
      "do": "Record the change and its owner, then the reason with its scope and strength, with workstream correction add",
      "command": "spn-devex workstream correction add <workstream> --said \"…\" --answered-by book|code|review|none --ref <file[:line]> --work <kind> [--decision <id> --owner <path> --reason \"…\" --scope NONE|PRODUCT|STACK|BOOK --strength RULE|GUIDANCE --breaks <owners>]",
      "rule": "RULE.DEVEX.AGENT.223"
    },
    {
      "id": "scope",
      "do": "Write it at the highest node that owns it, and only where the reason holds: scope NONE is a decision of its owner and suggests nothing for the book or the plugins",
      "command": null,
      "rule": "RULE.DEVEX.AGENT.223"
    },
    {
      "id": "pass",
      "do": "Run a backwards pass only over the owners the reason breaks today",
      "command": null,
      "rule": "RULE.DEVEX.AGENT.223"
    }
  ],
  "doneWhen": {
    "check": null,
    "artifact": "the correction on the workstream's record with its owner and scope, and each file it breaks brought to the standard"
  },
  "blocking": false,
  "trust": true,
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/01-lifecycle/runbooks/correction.md",
        "section": null,
        "seen": "202bcd4a"
      }
    ]
  }
}
-->

# Record a correction

`Runbook: build · spn-devex · v4`

A correction is recorded in two parts, the change with its one owner, and the reason with its scope and strength, so a thing asked for one app never reaches another.

## Trigger

The developer corrects a file, a proposal or a reply the agent made, and the correction can be written down.

## Steps

1. Record the correction as a decision in the same reply, before the work moves: `spn-devex workstream decision add <workstream> --kind DIRECTION --words "…"` with the developer's words quoted, or `decision batch` when there are several. The decision is the record the next window reads, and a change opens from it.
2. State in the decision's words the change and its one owner, then the reason: whether it holds beyond that owner, its scope (`NONE`, `PRODUCT`, `STACK` or `BOOK`) and its strength (`RULE` or `GUIDANCE`). Log them with `spn-devex workstream correction add <workstream> --said "…" --answered-by book|code|review|none --ref <file[:line]> --work <kind> [--owner <path> --reason "…" --scope NONE|PRODUCT|STACK|BOOK --strength RULE|GUIDANCE --breaks <owners> --decision <id>]`; a workstream of the old arc shape logs them on its arc with `correction write <workstream>/<arc>`.
3. Write it at the highest node that owns it, and only where the reason holds: scope NONE is a decision of its owner and suggests nothing for the book or the plugins.
4. Run a backwards pass only over the owners the reason breaks today.

**A workstream of the old shape** names the arc the correction belongs to, `<workstream>/N<nnn>`, `<workstream>/ideate` or `<workstream>/follow-ups`; `correction write` takes an arc; where the workstream has records, the decision of step 1 and `correction add` are the record.

## Done when

The correction recorded as a decision with its owner and scope, and each file it breaks brought to the standard.

## Why

A settings shape made up beside a real one, and a request meant for one site, showed that a correction without an owner reaches every builder.
