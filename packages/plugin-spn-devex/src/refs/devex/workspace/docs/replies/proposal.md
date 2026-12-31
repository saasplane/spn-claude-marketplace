<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/03-agent/01-agent/04-replies.md",
        "section": "The proposal",
        "seen": "d0beed42"
      }
    ]
  }
}
-->

# Reply: the proposal

A proposal opens with a title and a one-line why, then where it lands, the shape, previews, what does not change, costs and timing, and views, with a Code section (compact by default, full when asked or for a wholly new state or unit) after where it lands. Sections appear only where the proposal has something for them. Names, labels, paths and diffs are read as a file is.

```text
## Proposal: <what it is>
<One line: why.>

Where it lands
<a diff tree of real paths: + new, ! changed, - removed, one note each>

Code
<compact: a diff against today, one line of comment for each member; full: the code as committed, with doc comments. Each block's first line names its package and file; a contract comes before the units that use it>

The shape
<parts, each marked Today (with its source), Decided (with its anchor) or New (with its nearest existing construct)>
<Proposed, optional: a line diagram when the proposal has a flow, or a model of several parts or connections>

Previews
<line previews from real data, in plain code blocks, in the words a person reads; optional: a line preview of what a person will see, when the proposal changes it>

What doesn't change
<what stays as it is>

Costs and timing
<what it costs, and when it can land>

Views
<the lenses that read it, and what each said>
```

Its parts, the diff tree, code, the inline contract (chat only), the line diagram, the text mockup, cards and marks, are the shared chat blocks (`blocks.md`, and in full at the chapter's § Chat blocks). The Stop hook notes a diagram block wider than 80 characters.

**Blocks it usually takes** (`blocks.md`): title, diff tree, code diff, inline contract, line diagram, text mockup, card.

Shared by every kind: each part takes the chat block that fits it; a title states the outcome in the developer's words, takes at most one icon from the agent reference's set at its start, and a celebration icon only on landed, green work; trees show files in a `diff` block (`+` new, `!` or `~` changed, `-` or `−` removed, one note each), never a table; the final form is a real tree with `├──`, `└──` and `│`, the repository root first, one aligned note per file and a bare `│` line between groups; previews are plain code blocks of real data; a blank line between groups; the developer's words quoted exactly; no internal ids in a reader's text (a card keeps its number); a claim names its source; at most three new cards in a reply; links as a block. The Stop hook notes, once and never as a refusal. A mixed reply takes each skeleton in order, the state first and the question last.

The book's sample of this kind: spn-foundation/docs/04-capabilities/01-devex/03-agent/01-agent/04-replies.md, section "The proposal".
