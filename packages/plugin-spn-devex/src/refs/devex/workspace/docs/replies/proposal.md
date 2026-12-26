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

Previews
<line previews from real data, in plain code blocks, in the words a person reads>

What doesn't change
<what stays as it is>

Costs and timing
<what it costs, and when it can land>

Views
<the lenses that read it, and what each said>
```

Shared by every kind: a title states the outcome in the developer's words, takes at most one icon from the agent reference's set at its start, and a celebration icon only on landed, green work; trees show files in a `diff` block (`+` new, `!` changed, `-` removed, one note each), never a table; previews are plain code blocks of real data; a blank line between groups; the developer's words quoted exactly; no internal ids in a reader's text (a card keeps its number); a claim names its source; at most three new cards in a reply; links as a block. The Stop hook notes, once and never as a refusal. A mixed reply takes each skeleton in order, the state first and the question last.

The book's sample of this kind: spn-foundation/docs/04-capabilities/01-devex/03-agent/01-agent/04-replies.md, section "The proposal".
