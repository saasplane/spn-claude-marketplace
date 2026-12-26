<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/03-agent/01-agent/04-replies.md",
        "section": "The ready",
        "seen": "2dafb035"
      }
    ]
  }
}
-->

# Reply: the ready

A ready reply is a landed thing: it takes the row-lands icon and says where it is, what is in it, what is not yet, and what to look at first. Links come as a block: the build's stamp first, then each link as a full address with a short name and one line of what to look at (and the device to try), and what is not ready, apart.

```text
### ✅ <what> is ready for your review: <address or command>
- In it: <what it holds>
- Not yet: <what it does not hold>
- Look first at: <where to begin>

Ready for review · <build> of <date and time>
<Name>   <full address>
         look at: <what>; try <device>

Not ready: <what, apart>
```

The construct's shapes are used as they stand: spn-foundation/docs/02-constructs/01-devex/03-agent/01-agent.md, the welcome (§ The welcome opens) and § Closing moments, and the agent reference (agent.md) for the icon set.

Shared by every kind: a title states the outcome in the developer's words, takes at most one icon from the agent reference's set at its start, and a celebration icon only on landed, green work; trees show files in a `diff` block (`+` new, `!` changed, `-` removed, one note each), never a table; previews are plain code blocks of real data; a blank line between groups; the developer's words quoted exactly; no internal ids in a reader's text (a card keeps its number); a claim names its source; at most three new cards in a reply; links as a block. The Stop hook notes, once and never as a refusal. A mixed reply takes each skeleton in order, the state first and the question last.

The book's sample of this kind: spn-foundation/docs/04-capabilities/01-devex/03-agent/01-agent/04-replies.md, section "The ready".
