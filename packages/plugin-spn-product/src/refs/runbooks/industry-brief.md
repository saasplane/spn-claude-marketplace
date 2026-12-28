<!-- spn:plugin
{
  "id": "industry-brief",
  "type": "RUNBOOK",
  "title": "Write or refresh the industry brief",
  "stage": "ideate",
  "owner": "spn-product",
  "version": 2,
  "triggers": [
    "a partner describes its business and no brief exists",
    "a part of the brief is older than the work leaning on it"
  ],
  "steps": [
    {
      "id": "lenses",
      "do": "Name the lenses the brief covers",
      "command": null,
      "rule": null
    },
    {
      "id": "sources",
      "do": "Research each lens from named, dated sources, and record each reading",
      "command": "spn-devex workstream fact add <workstream> --source <repository>/<path>[:<line>] --fact \"…\"",
      "rule": null
    },
    {
      "id": "write",
      "do": "Write the brief into the purpose part of the workspace repository, one agreed page at a time",
      "command": null,
      "rule": null
    },
    {
      "id": "marks",
      "do": "Give every figure one of the four source marks",
      "command": null,
      "rule": "RULE.DEVEX.AGENT.199"
    },
    {
      "id": "refresh",
      "do": "Mark a part stale when it is older than the work leaning on it, and refresh that part only",
      "command": null,
      "rule": null
    }
  ],
  "doneWhen": {
    "check": null,
    "artifact": "Each lens has a page with sources and dates, and no figure stands without a source mark."
  },
  "blocking": false,
  "trust": false,
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/01-lifecycle/runbooks/industry-brief.md",
        "section": null,
        "seen": "e482d18f"
      }
    ]
  }
}
-->

# Write or refresh the industry brief

`Runbook: ideate · spn-product · v1`

The research behind a partner's lens of the industry, written as pages from named, dated sources.

## Trigger

A partner has described its business and the brief does not exist yet, or a part of it has aged under the work that rests on it.

## Steps

1. Name the lenses the brief covers, in the reader's words.
2. Research one lens at a time from named and dated sources, and record each fact read with `spn-devex workstream fact add <workstream> --source <repository>/<path>[:<line>] --fact "…"`.
3. Write the brief into the purpose part of the workspace repository, one agreed page at a time, with the [brief skill](../01-ideate.md).
4. Give every figure its source mark; nothing in the business is invented.
5. When a part is stale, refresh that part and leave the rest.

## Done when

No check reads this yet. Each lens has a page with sources and dates, and no figure stands without a source mark.

## Why

A brief written from memory sounds right and cannot be checked. Named, dated sources let the next reader see how old a claim is.
