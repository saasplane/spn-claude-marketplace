<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/03-agent/01-agent/04-replies.md",
        "section": "The suggestion",
        "seen": "8fee2343"
      }
    ]
  }
}
-->

# Reply: the suggestion

A suggestion is a card with the same parts in the same order as a question, under its own 💡 Suggestions heading, never on the approach page; full for one not seen, short for one seen before. A 💡 reply needs its options table and its S number.

```text
### 💡 S<n> · <the idea>

**Why:** <why it helps>

**What:** <what it would touch, as a short diff tree>

**Views:** <the lenses that spoke>

| Option | What it does | What it costs |
| --- | --- | --- |
| A ★ | <option> | <its cost> |

**→ Recommended:** <one, and why>
**If unanswered:** <what happens>
```

The short card is Markdown: a `####` heading and list items (Where, each option with its effect, If unanswered).

**Blocks it usually takes** (`blocks.md`): card, table.

Shared by every kind: each part takes the chat block that fits it; a title states the outcome in the developer's words, takes at most one icon from the agent reference's set at its start, and a celebration icon only on landed, green work; trees show files in a `diff` block (`+` new, `!` changed, `-` removed, one note each), never a table; previews are plain code blocks of real data; a blank line between groups; the developer's words quoted exactly; no internal ids in a reader's text (a card keeps its number); a claim names its source; at most three new cards in a reply; links as a block. The Stop hook notes, once and never as a refusal. A mixed reply takes each skeleton in order, the state first and the question last.

The book's sample of this kind: spn-foundation/docs/04-capabilities/01-devex/03-agent/01-agent/04-replies.md, section "The suggestion".
