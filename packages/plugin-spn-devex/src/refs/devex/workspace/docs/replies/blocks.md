<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/03-agent/01-agent/04-replies.md",
        "section": "Chat blocks",
        "seen": "d61cede9"
      }
    ]
  }
}
-->

# Chat blocks: compose every reply from these

Put each part of a reply in the block that fits it; words say only what the block cannot (RULE.DEVEX.AGENT.260).

| What the part is | Block and limit | Not |
| --- | --- | --- |
| the answer | 1 or 2 sentences, first; alone it needs no block | a preamble |
| loose points | list: 5 items, a line each | order or structure |
| steps whose order matters | numbered list | loose points |
| separate items, done or not; a status | checklist: `- ✅ **item**: one fact`; done, running, waiting | a tree, a fence |
| facts compared on the same columns | table: 3 short columns | structure, one column, file changes |
| one thing inside another | `tree` fence: real names, a short note a line | a status, a flat list |
| files added, changed, removed | `diff` tree: `+` `!` `-` at line start, `├── └──` | a table |
| a State, command or enum today | contract, inline (below); chat only | a doc or a page |
| a change to code or a contract | `diff` against today, one comment a member | two paragraphs |
| a contract or code asked in full, or new | `ts` as committed, with its comments | a glance |
| a record or a setting | `json` or `yaml` fence, real values | words |
| how a screen will look | plain fence: text mockup with real data, 80 wide | a description |
| who calls whom, with branches | plain fence: `a ──▶ b`, 80 wide | steps with no branch |
| the developer's words | `>` quote, exact | a paraphrase |
| something to run | `shell` fence, one command | inside a sentence |
| a choice for the developer | card: options, ★ one, if unanswered | "we could" prose |
| places to open | table, full address in the last column | bare names |
| numbers over time or categories | chart tool if there, else a table | a long sentence |

Contract, inline (chat only; docs, sites, pages and guides take formatted code): members in a row in source
order, `;` between, no comments; a type only where the name does not say it; enums by their members;
`| null` kept; all names, or `+ n more: a, b`. Copied from the source.

```ts
// support-contract-ts · contract/states/common/workstream/workstream.ts
interface SPDevExWorkstreamDecision {
  id; kind: QUESTION | SUGGESTION; title; words; answer: string | null;
  noWork: string | null;
  // + 12 more: isActive, workstreamId, status, card, decider, raisedBy, deliverableIds,
  //   raisedAt, decidedAt, writtenInIds, replacesIds, choice
}
```

One idea a block, a short sentence before it, blank lines between, nothing said twice. The ask sets the
length. The chat panel is narrow: no wide table, no long line in a fence.
