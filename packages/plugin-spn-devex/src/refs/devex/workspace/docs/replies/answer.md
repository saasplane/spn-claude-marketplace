<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/03-agent/01-agent/04-replies.md",
        "section": "The answer",
        "seen": "346d5c66"
      }
    ]
  }
}
-->

# Reply: the answer

An answer is one sentence, then the facts, each naming its source, then what it means in one line. No title, ever.

```text
Asked: <the developer's words, quoted>

<The answer, in one sentence.>

- <Fact> (<file:line, record or command>)
- <Fact>

What it means: <one line.>
```

**Blocks it usually takes** (`blocks.md`): opening sentence, short list, table, tree, inline contract, quote.

Shared by every kind: each part takes the chat block that fits it; a title states the outcome in the developer's words, takes at most one icon from the agent reference's set at its start, and a celebration icon only on landed, green work; trees show files in a `diff` block (`+` new, `!` changed, `-` removed, one note each), never a table; previews are plain code blocks of real data; a blank line between groups; the developer's words quoted exactly; no internal ids in a reader's text (a card keeps its number); a claim names its source; at most three new cards in a reply; links as a block. The Stop hook notes, once and never as a refusal. A mixed reply takes each skeleton in order, the state first and the question last.

The book's sample of this kind: spn-foundation/docs/04-capabilities/01-devex/03-agent/01-agent/04-replies.md, section "The answer".
