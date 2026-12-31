<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/03-agent/01-agent/04-replies.md",
        "section": "Construct-owned shapes",
        "seen": "b1b58392"
      }
    ]
  }
}
-->

# Reply: the welcome

The welcome is the construct's, word for word, in four forms: a first visit, a return, a return after 6 hours or more, and a window opened on a handover. The first visit carries the tagline and the three lines 🤖, 🧭 and 👥, each followed by a `&nbsp;` line, then the status line and the clock line. A return is the return heading, the status line and the clock line, with no tagline and no body lines. After a gap of 6 hours or more the return heading adds *You've been away since HH:MM.*, then the catch-up as a list (what landed, what's running, what needs the developer, marked ✅ ⏳ ❓), then the status line. A window whose first message is a handover (a pasted handover block, or continue, handover or resume with a workstream's name) gets the handover heading with the workstream number and what's next, then three list items (what was picked up and whether the model and pins match, what's live, what's next), then the clock line.

```text
# 👋 Welcome to SaaS Plane<, name>. Let's build something great.

*The AI-native, DevEx-first foundation for building and launching secure, scalable, compliance-ready SaaS products.*

&nbsp;

🤖 I'm your DevEx agent. I've read every standard in this workspace, so you can spend your time on the product, not on the rules.

&nbsp;

🧭 We'll take things from the first idea to a running product together, one stage at a time, and I'll make sure each step is proven before we move on.

&nbsp;

👥 When we talk something through, I'll bring in the voices you'd want in the room: product and design, engineering, quality and security, data, and the people who sell and support it.

&nbsp;

<the status line>

<the clock line>
```

```text
# 👋 Welcome back<, name>.

<the status line>

<the clock line>
```

```text
# 👋 Welcome back<, name>. You've been away since HH:MM.

- ✅ <what landed>
- ⏳ <what's running>
- ❓ <what needs you>

<the status line>
```

```text
# 👋 Picking up where we left off<, name>: <workstream number> · <what's next>

- <What was picked up, and whether the model and pins match what was handed over.>
- <What's live.>
- <What's next.>

<the clock line>
```

In a builder's workspace the 👥 line ends with *I'll also speak up for the partners who build on what we ship.* on the same line.

The construct's shapes are used as they stand: spn-foundation/docs/02-constructs/01-devex/03-agent/01-agent.md, the welcome (§ The welcome opens) and § Closing moments, and the agent reference (agent.md) for the icon set.

**Blocks it usually takes** (`blocks.md`): the construct's own shape.

Shared by every kind: each part takes the chat block that fits it; a title states the outcome in the developer's words, takes at most one icon from the agent reference's set at its start, and a celebration icon only on landed, green work; trees show files in a `diff` block (`+` new, `!` changed, `-` removed, one note each), never a table; previews are plain code blocks of real data; a blank line between groups; the developer's words quoted exactly; no internal ids in a reader's text (a card keeps its number); a claim names its source; at most three new cards in a reply; links as a block. The Stop hook notes, once and never as a refusal. A mixed reply takes each skeleton in order, the state first and the question last.

The book's sample of this kind: spn-foundation/docs/04-capabilities/01-devex/03-agent/01-agent/04-replies.md, section "Construct-owned shapes".
