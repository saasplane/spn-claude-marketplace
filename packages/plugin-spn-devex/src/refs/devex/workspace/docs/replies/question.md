<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/03-agent/01-agent/04-replies.md",
        "section": "The question",
        "seen": "7be773be"
      }
    ]
  }
}
-->

# Reply: the question

A question is a card, in two sizes. Full, for a card not seen before, in the layout decision-cards.md states. Short, four to six lines, for a card shown before. At most three new cards in a reply, ordered by how much each blocks.

```text
Short (Markdown, never fenced):
#### Q<n> · <the decision, as a question>

- **Where:** <where it shows, and when it was discussed, quoting the developer's words>
- **A ★** <option>: <its effect>. Recommended, because <why>.
- **B** <option>: <its effect>.
- **If unanswered:** <what happens>

Full:
### Needs you
#### Q<n> · <the decision, as a question>
Why: <why it blocks>
What: <what today does, cited, before and after>

| Option | What it does | What it costs |
| A ★ | <option> | <its cost> |

→ Recommended: <one, and why>
Views: <the lenses, each in a line>
Unanswered: <what stays while it is open>
```

Shared by every kind: a title states the outcome in the developer's words, takes at most one icon from the agent reference's set at its start, and a celebration icon only on landed, green work; trees show files in a `diff` block (`+` new, `!` changed, `-` removed, one note each), never a table; previews are plain code blocks of real data; a blank line between groups; the developer's words quoted exactly; no internal ids in a reader's text (a card keeps its number); a claim names its source; at most three new cards in a reply; links as a block. The Stop hook notes, once and never as a refusal. A mixed reply takes each skeleton in order, the state first and the question last.

The book's sample of this kind: spn-foundation/docs/04-capabilities/01-devex/03-agent/01-agent/04-replies.md, section "The question".
