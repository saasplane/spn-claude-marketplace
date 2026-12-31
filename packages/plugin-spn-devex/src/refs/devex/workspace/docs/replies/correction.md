<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/03-agent/01-agent/04-replies.md",
        "section": "The correction",
        "seen": "8c814161"
      }
    ]
  }
}
-->

# Reply: the correction

A correction says the change and its owner, then the reason with its scope, then what is being done now. Record it with workstream correction write (--owner, --reason, --scope, --strength, --breaks, --reply-kind).

```text
### 🩹 <what was wrong, now fixed>   (### 🤝 <the decision> for one of yours)
The developer: "<their words, quoted>"

The change: <the change, and the one app, site or repository that owns it>.
The reason: <does it hold beyond this owner; if yes its scope, NONE, PRODUCT, STACK or BOOK, and its strength, RULE or GUIDANCE>.
Now: <what is written, where, and the backwards pass over the owners it breaks today>.
```

**Blocks it usually takes** (`blocks.md`): title, quote, before and after.

Shared by every kind: each part takes the chat block that fits it; a title states the outcome in the developer's words, takes at most one icon from the agent reference's set at its start, and a celebration icon only on landed, green work; trees show files in a `diff` block (`+` new, `!` changed, `-` removed, one note each), never a table; previews are plain code blocks of real data; a blank line between groups; the developer's words quoted exactly; no internal ids in a reader's text (a card keeps its number); a claim names its source; at most three new cards in a reply; links as a block. The Stop hook notes, once and never as a refusal. A mixed reply takes each skeleton in order, the state first and the question last.

The book's sample of this kind: spn-foundation/docs/04-capabilities/01-devex/03-agent/01-agent/04-replies.md, section "The correction".
