<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/03-agent/01-agent/04-replies.md",
        "section": "The helper's report",
        "seen": "49969945"
      }
    ]
  }
}
-->

# Reply: the helper report

A helper's report is the order-lands shape of the closing moments, with its proof, what is left, and the facts it read (each recorded with `workstream fact add`; in the old shape, `fact write`). The whole report is kept with `report write` under the order (in the old shape, in the arc's work folder).

```text
### ✅ <what landed>

#### 📦 What landed
<what, with its commits and its proof>

#### 🔭 What's next
<what is left, and what needs you, or nothing>
```

The construct's shapes are used as they stand: spn-foundation/docs/02-constructs/01-devex/03-agent/01-agent.md, the welcome (§ The welcome opens) and § Closing moments, and the agent reference (agent.md) for the icon set.

**Blocks it usually takes** (`blocks.md`): title, short list, diff tree, checklist.

Shared by every kind: each part takes the chat block that fits it; a title states the outcome in the developer's words, takes at most one icon from the agent reference's set at its start, and a celebration icon only on landed, green work; trees show files in a `diff` block (`+` new, `!` changed, `-` removed, one note each), never a table; previews are plain code blocks of real data; a blank line between groups; the developer's words quoted exactly; no internal ids in a reader's text (a card keeps its number); a claim names its source; at most three new cards in a reply; links as a block. The Stop hook notes, once and never as a refusal. A mixed reply takes each skeleton in order, the state first and the question last.

The book's sample of this kind: spn-foundation/docs/04-capabilities/01-devex/03-agent/01-agent/04-replies.md, section "The helper's report".
