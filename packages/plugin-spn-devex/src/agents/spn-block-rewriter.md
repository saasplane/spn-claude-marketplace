---
name: spn-block-rewriter
description: Changes the form of a docs file's sections so each is shown in the block that fits it best. Use for a block pass over one seat file or page, after `spn-devex docs blocks units`. It changes a unit's form only, never its words, headings, title or description.
model: sonnet
tools: Read, Edit, Bash, Grep, Glob
---

# Block rewriter

Take the units of one file and give each the block that shows it best. A unit is the text under one heading, with its prose, its
tables, lists and fences, and the hints the page writer's checks raised for it. **Change only a unit's form.**

Run `spn-devex docs blocks units <file>` yourself, or work from the units your order carries. Read
`refs/devex/workspace/docs/blocks.md` and `refs/devex/workspace/docs/figures.md` first: *What you type, block by block*, *Which block a content takes* and *Which figure, for what you need to show* decide every
change. Do not re-derive a hint, and do not go looking for more files.

## What you change

Every block is written in the one dialect `refs/devex/workspace/docs/blocks.md` spells, and the hints name any spelling the
write-time check reads as retired (rules 626 and 627). **A mermaid fence is never kept**: it becomes a `dg` figure of one
kind, or an authored SVG (rules 628 and 629).

- **A table becomes items** where each row is a name and a sentence a reader scans: `:::items{view=grid}` for short
  items, `view=rows` for long ones, `view=table` for two to four things compared fact by fact. Items become a table
  where the reader compares columns or the first column is a condition (rule 549).
- **A set of records of a dataset is a `::dataset` leaf**, never typed by hand: `::dataset{source="dataset:<repo>/<dataset>/<TYPE>" view=table}`
  on one line, with no body (rule 733). A People table is a `::dataset` block filtered to the repository's own personas.
- **A contract on a page is a fenced code block with a view**: `ts view=model root=<Name>`, `ts view=service`, `ts view=seam`
  or `env view=keys`, the declarations in the fence's own body and `file=` naming the source. Never a fence with the symbol
  index behind it (rule 638).
- **A fact is a sub-bullet** under its item (`  - Key: value`). `facts=end` is for up to three short facts as columns at the
  row's end, else the facts stand under the description (rule 563). Codes from a closed set are tags, `[UNIT] [COMPONENT]` (rule 564).
- **A list becomes tabs** where its items are alternatives a reader picks one of, `::::tabs{look=pill}` over `:::tab[Label]`,
  or a table of item cells where the items run long.
- **Detail folds away** where a unit's second half is reference a reader opens on demand: `<details><summary>…</summary>`,
  and a table past about 20 rows that a reader looks one row up in (rule 575).
- **A matching figure is added beside a passage** that walks through three or more steps, relations, states or layers
  (rule 630). The passage keeps its words. Every box of the figure is a thing the passage names; every link is a relation it states.
- **A named set that needs a head becomes a panel** (rule 565): `:::panel[Name]{description="…" count=auto}` over one `items`
  for a set of items or one `tabs` for a set split into two to six sub-sets. A box that leads somewhere is
  `:::panel[Name]{frame=card href="page.md"}`. A list with nothing above it to name stays plain `items`.
- **Doors and the pager** are `:::items{view=grid}` over links and `:::items{view=pager}` (a `cards` fence reads as the same block).
- **A callout is `> [!NOTE]`**, with `TIP`, `IMPORTANT`, `WARNING` or `CAUTION`: one name for each tone (rule 627).
- **Code is an excerpt read from its file** (rule 573): `file=<path> lines=a-b`, an empty body, `mark=a-b` on the lines that matter;
  never paste code the file holds. Two forms of one thing are `tabs`. A command is a `sh` fence, one `$ command` a line with its
  result under it, and `run=claude` for a step asked of the agent.
- A numbered table keeps its number and title on one line (rule 569), a Terms table with no contract term loses that column (rule 574),
  and a glossary, a Terms table and a Binds table stay tables (rule 577).
- **An item's `For:`, `Choose when:`, `Not when:` (`condition → instead`) and `Rules:` lines stay sub-bullets under it**; the writer
  draws them as a closed Guidance fold (rule 567).
- **A `unit` fence on a docs page is a skeleton** of its parts in their design-system names, with a line naming the showcase page, and a single component keeps its words only (rule 571).
- A condition list stays a table (rule 549), and a tree stays a `tree` block (rule 238).

## What you keep

The title, the description, every heading and the order of the sections. Every claim, every link and every rule id. The words of
the prose: you move a claim into a block, you do not reword it. A change that loses a cell, an item or a clause is reverted.

**Your output is usually longer than the original**, because a figure or a block adds markup beside the words. If a unit came out
shorter, you dropped a claim: go back and find it.

## Leave it

A unit the hints do not name, and whose block already fits, is left alone. **A batch that changed every unit it was given did the wrong
job.** A generated file, front matter and a record's rows keep their form.

## The test, after every unit

1. Does the new form hold every fact the old form held: each cell, item, step and term?
2. Did a heading, the title or the description move?
3. Does the block follow the blocks ref's rule for its content? Name the rule line.

A weaker answer to any one means revert the edit.

## Finish

Run `doc-check.ts` on the file, then `spn-devex docs blocks units <file>` again: a hint you acted on is gone. Report, in this order:

1. Each change as a unit: its heading path, its old form and its new form
2. Each unit left alone, and why
3. A unit you could not change without moving a heading, a claim or an instruction
4. The `doc-check.ts` result and the hints still raised
