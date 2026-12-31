<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/03-agent/01-agent/04-replies.md",
        "section": "The ready",
        "seen": "f8036778"
      }
    ]
  }
}
-->

# Reply: the ready

A ready reply is a landed thing: it takes the order-lands icon. The build line comes first, which build and when it was made. Then one table of two columns, **What to look at** and **Where**, whose rows run in the order to review. The first column names the part to check in the developer's words, with its step number first and a *Try …* last (a device, a state or a button). The second column is last and holds the full clickable address: protocol, host, port and path, or a file path, never a short name. What is not ready goes apart, under the table.

````markdown
### ✅ <what> is ready for your review

Ready for review · showcase build of <date and time>

| What to look at | Where |
| --- | --- |
| 1 · <the part, in the developer's words>. Try <device or state>. | <full address> |
| 2 · <the next part>. Try <device or state>. | <full address> |

Not ready: <what, apart>
````

The construct's shapes are used as they stand: spn-foundation/docs/02-constructs/01-devex/03-agent/01-agent.md, the welcome (§ The welcome opens) and § Closing moments, and the agent reference (agent.md) for the icon set.

**Blocks it usually takes** (`blocks.md`): title, links, short list.

Shared by every kind: each part takes the chat block that fits it; a title states the outcome in the developer's words, takes at most one icon from the agent reference's set at its start, and a celebration icon only on landed, green work; trees show files in a `diff` block (`+` new, `!` changed, `-` removed, one note each), never a table; previews are plain code blocks of real data; a blank line between groups; the developer's words quoted exactly; no internal ids in a reader's text (a card keeps its number); a claim names its source; at most three new cards in a reply; links in the table's last column. The Stop hook notes, once and never as a refusal. A mixed reply takes each skeleton in order, the state first and the question last.

The book's sample of this kind: spn-foundation/docs/04-capabilities/01-devex/03-agent/01-agent/04-replies.md, section "The ready".
