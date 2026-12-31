<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/03-agent/01-agent/04-replies.md",
        "section": "The question",
        "seen": "5285cd8e"
      }
    ]
  }
}
-->

# Reply: the question

A question is a card, in two sizes. **Short**, four to six lines, for a card whose record or window note shows it was shown before, in this exchange or an earlier one: the number and the decision as a question; where it shows and when it was discussed, quoting the developer's words; each option on its own line with its effect in a few words; the recommendation with its reason; and what happens if it goes unanswered. It drops only the long why, the code, the previews and the views. **Full**, the whole card, for one not seen before, in the layout decision-cards.md states. A card shown whole again unasked is noted, and so is a short card that lacks its where, an option's effect or its unanswered line. The options stand in the chat and on the question's record, so its page under *Questions* shows the same card while it is open; the answer recorded holds the developer's words and the letter of the option taken. **The recommended option's row carries ★ after its letter** (`A ★`), in a chat card's table; exactly one row is starred, the recommendation line with its reason stays under the table, and a card with none or two starred rows is noted. **At most three new cards in a reply** (`RULE.DEVEX.AGENT.229` · GUIDE), ordered by how much each blocks; the rest are recorded when found and raised when those are answered or the work reaches them, and a status or a closing says how many wait.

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
Views: <the lenses, each in a line>

| Option | What it does | What it costs |
| A ★ | <option> | <its cost> |

→ Recommended: <one, and why>
If unanswered: <what stays while it is open>
```

**Blocks it usually takes** (`blocks.md`): card, inline contract, code diff, before and after.

Shared by every kind: each part takes the chat block that fits it; a title states the outcome in the developer's words, takes at most one icon from the agent reference's set at its start, and a celebration icon only on landed, green work; trees show files in a `diff` block (`+` new, `!` changed, `-` removed, one note each), never a table; previews are plain code blocks of real data; a blank line between groups; the developer's words quoted exactly; no internal ids in a reader's text (a card keeps its number); a claim names its source; links as a block. The Stop hook notes, once and never as a refusal. A mixed reply takes each skeleton in order, the state first and the question last.

The book's sample of this kind: spn-foundation/docs/04-capabilities/01-devex/03-agent/01-agent/04-replies.md, section "The question".
