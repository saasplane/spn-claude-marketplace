<!-- spn:plugin
{
  "id": "correction",
  "type": "RUNBOOK",
  "title": "Record a correction",
  "stage": "build",
  "owner": "spn-devex",
  "version": 3,
  "triggers": [
    "the developer corrects something the agent made or proposed"
  ],
  "steps": [
    {
      "id": "record",
      "do": "Record the change and its owner, then the reason with its scope and strength, with workstream correction write",
      "command": "spn-devex workstream correction write <workstream>/<arc> --said \"…\" --answered-by book|code|review|none --ref <file[:line]> --work <kind> [--owner <path> --reason \"…\" --scope NONE|PRODUCT|STACK|BOOK --strength RULE|GUIDANCE --breaks <owners> --reply-kind <kind>]",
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
        "seen": "76421a05"
      }
    ]
  }
}
-->

# Record a correction

`Runbook: build · spn-devex · v3`

A correction is recorded in two parts, the change with its one owner, and the reason with its scope and strength, so a thing asked for one app never reaches another.

## Trigger

The developer corrects a file, a proposal or a reply the agent made, and the correction can be written down.

## Steps

1. Record the change and its owner, then the reason with its scope and strength, with `spn-devex workstream correction write <workstream>/<arc> --said "…" --answered-by book|code|review|none --ref <file[:line]> --work <kind> [--owner <path> --reason "…" --scope NONE|PRODUCT|STACK|BOOK --strength RULE|GUIDANCE --breaks <owners> --reply-kind <kind>]`.
2. Write it at the highest node that owns it, and only where the reason holds: scope NONE is a decision of its owner and suggests nothing for the book or the plugins.
3. Run a backwards pass only over the owners the reason breaks today.

**A workstream of the old shape** names the arc the correction belongs to, `<workstream>/N<nnn>`, `<workstream>/ideate` or `<workstream>/follow-ups`; the command takes an arc.

## Done when

The correction on the workstream's record with its owner and scope, and each file it breaks brought to the standard.

## Why

A settings shape made up beside a real one, and a request meant for one site, showed that a correction without an owner reaches every builder.
