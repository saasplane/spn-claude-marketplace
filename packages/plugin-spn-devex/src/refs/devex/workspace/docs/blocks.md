<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md",
        "section": "Masthead and opening",
        "seen": "016a0f07"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/06-blocks.md",
        "section": "Blocks over prose",
        "seen": "1d53c61f"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/06-blocks.md",
        "section": "One dialect",
        "seen": "128e8be6"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/06-blocks.md",
        "section": "Each block, once",
        "seen": "00652811"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/06-blocks.md",
        "section": "Block type guidance",
        "seen": "c365f61c"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/06-blocks.md",
        "section": "Block and fence choice",
        "seen": "faccd9d8"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/06-blocks.md",
        "section": "Records panels and tabs",
        "seen": "d38af461"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/06-blocks.md",
        "section": "Code from files",
        "seen": "e2bdf683"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/06-blocks.md",
        "section": "Code fence body",
        "seen": "bc0369c7"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/06-blocks.md",
        "section": "Dataset in pages",
        "seen": "53986ef9"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/06-blocks.md",
        "section": "Earning a figure",
        "seen": "543e7c1d"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/06-blocks.md",
        "section": "Domain README",
        "seen": "e6112dbf"
      }
    ]
  }
}
-->

# Blocks, in the one dialect you actually write

**Source of truth:** the foundation's `04-capabilities/01-devex/05-workspace/04-docs/06-blocks.md` — *The blocks*, *One dialect, and one reader that holds it*, *Each block, once* and *Which block a content takes, and how its fence is written* — and `05-pages.md` — *The masthead, and the opening*. This file restates them for an agent that ships without the book beside it; where the two disagree, the book wins. The figures a block holds are restated in the figures ref beside this file.

**You write markdown.** `docs page write` produces the HTML, and the shared stylesheet that every page
links supplies every border, background and colour. That gives a block the same form on every page
and in both themes, so you never add styling to a page. So this file is the whole vocabulary you
need: what a block is *typed as* in a seat file. The HTML blocks template is the **rendered**
reference a person opens to see what a block looks like. It is much larger than this file and tells
you nothing you can type, so do not open it.

The rules behind this file are `06-blocks.md § The blocks`. When the two
disagree, the chapter wins and this file is wrong.

## The masthead comes first, and it is three levels

**Every page kind opens on a Title, a Description and a Summary, in that order, and nothing else sits above the first heading.** The Title names the page, the Description says in one sentence what the thing is or what the page decides, and the Summary is the opening: one paragraph in everyday words. The page's `description` field is the Description, word for word. In a construct seat you type them in three places:

| Level | What you type in the seat | What it holds |
| --- | --- | --- |
| **Title** | the `# Title` line, matching the block's `title` | the construct's own name, in full |
| **Description** | the `description` field of the `spn:doc` block; `docs page` draws it as the subtitle directly under the title | one plain sentence: the construct's one-line promise |
| **Summary** | the `summary` field of the `spn:doc` block, and never a lead paragraph in the body; `docs page` draws it as the standfirst | what it is · why read this page · at most two short sentences on how the page runs |

**A Docs page's head is its own, and its body opens on `## Overview`.** The head runs: the eyebrow (the page type's word, or a category's depth), the title, the `description` (one sentence under the title, read from the head block and never from the body), the head facts (Status and Updated), the optional `summary` paragraph, the facts grid (`For` and the longer facts the page type carries), then the body. After the head block the file holds nothing until its first `##`: no `# Title` line, no lead paragraph, no `For:` or `Status:` line, and the build refuses text there. Every block sits under a `##` section or a `###` sub-section.

**All levels are plain language** (`RULE.DEVEX.WORKSPACE.182` · MUST · check:doc-check) (`RULE.DEVEX.WORKSPACE.187` · MUST · check:doc-check): everyday words, one idea a sentence, no numbers, no slogan, no figure of speech, and no book word the same sentence does not explain. **You write the Title and the Description of every page yourself and keep them current as the page grows** (`RULE.DEVEX.WORKSPACE.205` · MUST · check:doc-check): hold the draft against the kind's approved example, run the masthead check, and name the change in one line; nobody is asked to approve it. The only exemption from the plain rule is the foundation Concept page, whose Title and Description are fixed by `DEC.DEVEX.WORKSPACE.143`. What each level holds on the
other page kinds is [`doc-sets.md`](doc-sets.md) § Every page opens on a masthead of three levels.

## The site owns the layout, and you own the words

**A site draws the page, and a writer fills its written parts** (`RULE.DEVEX.WORKSPACE.764` · MUST · skill:spn-devex/build). The head, the rail, the drawn sections and their order belong to the site, so never write a layout, a title, a status or a count into the words. The same block is spelled the same way in every place. What differs is how much a place can hold:

| Where the words stand | What fits | How they get in |
| --- | --- | --- |
| a docs page | every block below | the file itself, `docs/**/*.md` |
| a page or an article of a site | every block below | edit `body.md` in the record's folder, or `spnutils data record update <dataset> <record type> <id> --set body=@<file>`; then `spnutils data validate <dataset>` |
| a workstream's Overview, its pages, a release's note | every block below; a note's headings are drawn two levels down | `spn-devex workstream overview write`, `workstream page write`, `workstream release write` |
| a long text of a record, such as a question's words | paragraphs, lists, tables, quotes, code and links; no block that opens with `:::` or `::` | the command that writes the record |
| a description or a summary | one or two sentences, with `**bold**`, `*emphasis*` and `` `code` `` | the command that writes the record, or the page's head |

**The place a dataset is kept changes the command and never the words.** For one kept in a bucket or in a service, read the text first with `spnutils data record get … --in storage` or `--in service`, and write it back with the same `--in`. A record's JSON is never edited by hand.

## Most of a page is not a block

Paragraphs, lists, numbered steps and subheadings are what a section is made of. Write them plainly
and label them as nothing at all. **A section holds none, one or several blocks**, and nothing
declares *the* block of a section.

**Every page kind bounds its prose, and a paragraph that does a block's job is flagged.** A preview and an approach
page hold a paragraph to 60 words beside another block and 120 as a part's only content, a list to seven items each
under 25 words, and a callout to one sentence. A Concept page, an overview, a guide, a report and a construct seat file explain,
so they hold 120 and 200 words, ten items each under 60 words, and three sentences (rules 522 and 531). `doc-check`
names, as a SOFT finding, a paragraph that lists items, sets today against after, gives steps, or crowds code names
(rule 530; the table below). A card's line holds at most 30 words on every page kind. **Text over a limit is rewritten to
fit, by moving a sentence into the section below or splitting the paragraph at a sentence break, and never cut.**

## A page is written in two passes

**Write the text first, then give each subsection the block that shows it best** (rule RULE.DEVEX.WORKSPACE.533).
The first pass is the page kind's sections and, under each subsection, its topic name, its claim and its content, in
plain sentences with no block chosen. The second pass takes each subsection in turn, reads what its content is,
picks the block by its entry in *The blocks, one by one*, and writes it in its own form. A seat file's blocks are the
spellings in this file, and `docs page write` renders them; an approach page and a preview take the same blocks
as HTML from this chapter's table. Then run `docs page check` or `docs audit`, whose SOFT findings name each
paragraph that should have been a block. The check runs on the saved file at every Stop and in `docs check`, not only on Write and Edit, so a page written any other way is checked too.

What `doc-check` flags, each as the block it should have been:

| The paragraph | The block |
| --- | --- |
| lists four things after a colon, or three clauses joined by semicolons | a list, or a table of item cells |
| sets today against what is proposed | a table with a Today and a Proposed column |
| gives steps as First, then Then | a numbered list, a chain or a flowchart |
| holds a run of four code names joined by commas, or five in a sentence | a list, a table or a `file=` fence |
| runs past its page kind's bound | a subsection, or a table |

## One dialect, one reader

**The book, a site's source and a workstream page are written in one Markdown dialect, and one reader reads it** (`RULE.DEVEX.WORKSPACE.626` · MUST · check:doc-check). Markdown for text, tables and code; a fence for a literal; a `dg` fence for a figure; a colon container for every block Markdown has no spelling for. The reader is `packages/support-ts/src/utils/markdown.ts`, and gen, the showcase and the viewer read through it.

**A spelling the reader does not read is refused with its file and line** (`RULE.DEVEX.WORKSPACE.627` · MUST · check:doc-check). Write time reads a page's fences and containers the same way: one that has no entry below is a finding naming what to write instead. The retired spellings are the `catalog` and `next` fences, the tilde fences `tabs`, `group` and `fold`, and the uppercase container `:::KIND {json}`.

**A mermaid fence is refused, and the refusal names `dg`** (`RULE.DEVEX.WORKSPACE.628` · MUST · check:doc-check). Every figure is a `dg` block of one of `map`, `chain`, `flowchart`, `sequence`, `skeleton`, `entities` or `system`, or an authored asset (`RULE.DEVEX.WORKSPACE.629` · MUST · check:doc-check).

A container opens on a line of three or more colons and closes on a line of the same number; an outer container has more colons than the one inside it, and a box opens and closes once (`RULE.DEVEX.WORKSPACE.579` · MUST · check:doc-check).

## Which block a content takes

A page's own sections come from its `##` headings, and a site's one marketing section is set in `site.json`; the layout blocks below are the only layouts a body writes. A whole file of the work is a link to it where it lives, never framed in the page.

**A fenced block with no language is never coloured**, so tag it. **Every figure has a sentence before it** saying what you are looking at and **a caption after it** saying what to notice.

**Read down these questions to the first yes** (rule RULE.DEVEX.WORKSPACE.549 · GUIDE). Headings and fact keys are words, never sentences.

1. Is the first thing on each line a condition, a question or a case ("when…", "if…")? Write a plain table.
2. Are two to four things compared fact by fact? Write `items view=table`.
3. Is each line a thing with a name and a sentence a reader reads? Write `items view=grid`, or `view=rows` when the names are long.
4. Otherwise, write a plain table.

- **Grid or rows:** a grid for a fixed set a reader scans, when every item fits a tile (a name of up to four words, a line of about fifteen words, at most three short facts); rows for anything longer. A set too long for one list takes a panel each.
- **Two to four things make a table of records; five or more, or seven facts or more, stay a plain table.**
- **A record needs a name for each item, once.** A table whose first column repeats a name, or has none, stays a table. A column of numbers, owners, states or one-word values stays a table.
- **Facts are sub-bullets, `  - Key: value`, and records name where they stand** (`RULE.DEVEX.WORKSPACE.563` · GUIDE): `facts=end` for up to three short facts as columns at the row's end under a header row (`name=` heads the main column); the default is under the description, one `Key: value` line or a cell for each key. A keyed fact always shows its key. A longer value or a fourth column under `end` stops the write. In a list `facts=` is for rows only: in a grid, a tile with two or more facts places them at its foot, in columns across its width, `facts=after` keeps them under the description, and a tile with one fact keeps it there.
- **Codes from a closed set are tags** (`RULE.DEVEX.WORKSPACE.564` · GUIDE): `Owes: [UNIT] [COMPONENT]`, one badge each; a line of tags with no key, `  - [UNIT] [COMPONENT]`, is bare badges, an item's one fact.
- **Which part of an item?** A short value compared down the list is a fact with `facts=end`. Words that describe the item are its line. What the item prints is a `> ` line under it. A phrase that holds only under a condition is a `~ Label: phrase` line. A sentence-long fact, or more than three facts, goes under the description. A few codes with no name are a line of tags.
- **The writer holds a list to what it can draw** (`RULE.DEVEX.WORKSPACE.576` · GUIDE): four or more fact keys in rows stop the write, and so does `facts=end` over items that name more than three; `facts=end` with no fact is a finding.
- **A glossary, a Terms table and a Binds table stay tables** (`RULE.DEVEX.WORKSPACE.577` · GUIDE); a table of links to parts of the same page stays a table; a first column of conditions is a table; Today and Proposed stay a workstream page's words.
- **A fact whose value is a JSON object or list draws as a chip that opens its JSON** (`RULE.DEVEX.WORKSPACE.580` · GUIDE): write `Value: `{"seats":12}``.
- **A numbered table reads its number and title on one line** (`RULE.DEVEX.WORKSPACE.569` · GUIDE): a first column of numbers only.
- **A Terms table with no contract term draws no Contract term column** (`RULE.DEVEX.WORKSPACE.574` · GUIDE).
- **Order decides between a list and a figure:** steps in turn are a numbered list; a flow between named things is a `chain`; layers inside a boundary are a `system`; anything else that connects things is a `map`. A tree is for a hierarchy; flat paths stay a list or a table.
- **A command a page shows is a form the command line accepts today** (`RULE.DEVEX.WORKSPACE.557` · MUST · check:doc-check), held to `refs/spnutils-commands.json` and the plugin tables.

## Panels, tabs and the rows inside them

**A door shows its link's address as a small third line when the link leaves the site** (`RULE.DEVEX.WORKSPACE.686` · GUIDE). A door shows its title as the link and its line, and, for a link to another site or an app, the address it opens as a small third line under them. A link inside the same site shows no address.

**A panel is one box with its title, description and count in its head, holding one `tabs` or one `items`** (`RULE.DEVEX.WORKSPACE.565` · GUIDE). Its body is flush, and panels never nest. A panel that leads somewhere is `frame=card` with an `href`, one block and never a card beside a panel. A named set of items is a panel over `items view=rows`; a set split into two to six sub-sets is a panel over `tabs`; peer sets are a run of panels; groups in one card are `frame=widget`; a list with nothing to name is plain `records`; alternatives with no group to name are `tabs` alone.

- **A row in a panel draws the title, its description, one line of facts, and one closed-set fact as a badge at its end** (`RULE.DEVEX.WORKSPACE.566` · GUIDE).
- **An item's `For:`, `Choose when:`, `Not when:` (`condition → instead`) and `Rules:` sub-bullets are one closed Guidance fold under the row** (`RULE.DEVEX.WORKSPACE.567` · GUIDE).
- **A fact drawn with its item has one look** (`RULE.DEVEX.WORKSPACE.568` · GUIDE): the key in the fact colour at medium weight, the value in the card title colour; only a fact in a column of its own keeps the column's look.
- **A panel's name, description and count are the construct's own words** (`RULE.DEVEX.WORKSPACE.570` · GUIDE); a row holds two to six tabs, a label is one or two words, tabs never nest, and forms a reader compares are a table of records.

````markdown
:::panel[Course]{description="the workshops a course is made of" count=auto}
- **Wheel-throwing weekend** — two days at the wheel
  - For: a learner who has never thrown a pot
  - Not when: the learner has thrown before → Glaze masterclass
:::

::::tabs{look=pill}
:::tab[Rooms]
- **Wheel room** — twelve wheels and a glaze shelf
:::
:::tab[Teaching]
- **Mornings** — wheel work from nine to noon
:::
::::
````

## Code on a page is read from a file, and a long table folds

**Code on a page is read from its file, never pasted** (`RULE.DEVEX.WORKSPACE.573` · GUIDE): `file=<path> lines=a-b` with an empty body draws that excerpt, titled with the path and lines and linking the whole file; `mark=a-b` shades the lines that matter; code past 20 lines folds with its first 10 showing; two forms of one thing are `tabs`; every frame has syntax colours and a copy button. A missing file, a range past the file, a body beside `lines=` or a mark outside the excerpt stops the write. A code block that is one file takes `file=<path>` and stands in a frame: the path from the repository's root as its title and the language as a badge; a block that is no one file stays plain `CODE`.

**A long table folds** (`RULE.DEVEX.WORKSPACE.575` · GUIDE): `<details>`, `<summary>one line</summary>` on the next line, a blank line, the table, `</details>`. A table past about 20 rows that a reader looks one row up in folds; one read down stays open. A fold with no summary stops the write.

## A code fence holds its code, and a view reads only that

**A code fence holds its code in its body, and its view reads only that body** (`RULE.DEVEX.WORKSPACE.638` · MUST · check:doc-check). The view tag is `view=model`, `view=service`, `view=seam` or `view=keys`, and a fence never mixes views. **Views name drawings:** a fence that shows a contract (a state, command, event or enum, a service interface, a module's `_ENV_KEYS`, a provider interface with its classes) names its view; a plain fence shows source as text. **Whole bodies:** a fence with a view holds the code it draws in its own body, from the contract file (`file=` names it): the root and every type its fields name, a doc comment on each declaration and field, `@deprecated`, a comment on each enum value; a `sql` model holds each `CREATE TABLE` with keys, indexes and one-line comments; env keys are `# Group`, `# meaning`, an optional `# secret · required · number`, then `KEY=default`; a `ts` seam holds the interface methods with types, the doc comment with `@gate` and `@throws`, and one class for each provider. The agent writes the body from the contract file when it writes the page. Nothing reads the symbol index, at generation or when the page is drawn, so a name the body does not hold is drawn as plain code, never as a link.

A page shows a module's contract in separate fences, split as the contract's folders, and each sits in the chapter that owns it:

| The contract folder | The fence | It sits in |
| --- | --- | --- |
| `contract/states/` (states, commands, events, enums) | `ts view=model file=contract/states/order.ts`, the construct's declarations in the body | the construct chapter |
| `contract/services/I<Mod><Entity>Service` | `ts view=service file=<path>`, the service in the body | the capability chapter |
| Support's `I<X>Provider` | `ts view=seam file=<path>`, the interface and its provider classes in the body | the capability chapter where that technology is chosen |
| a module's keys | `env view=keys`, the env lines in the body | the capability chapter's configuration section |

| Word or key | Reads | The write stops when |
| --- | --- | --- |
| `view=` | the body, by its language, drawn as its view | the word is not one of the four, or the body cannot be drawn as the view |
| `root=` | the declaration a view starts from | the body does not declare that name |
| `opens=code` | the face the fence shows first, the code instead of the map | the value is not `code` |
| `group=` and `tab=` | fences with one group name become one block of tabs, each tab named by `tab=` | `tab=` stands with no `group=` |
| `file=` `lines=` `mark=` `fold` | an excerpt of a file | as in the section on code read from a file |

A word the reader does not know stops the build and is named in the error. A view needs a language its reader reads: TypeScript and SQL for a model, TypeScript for a service and a seam, env for keys. **A planned contract is written in a `ts view=model` fence, and its body is the plan**; when the contract step moves the code into the package, the body becomes the declarations from that file. The keys `symbol=` and `package=` are retired: a fence names its view and its source file. `root=` stays, on a `view=model` fence only.

## A dataset in a page

**A `::dataset` block draws a dataset's records as the table, items or facts block, has no body, and is filled from the seam** (`RULE.DEVEX.WORKSPACE.733` · MUST · check:doc-check). A page that shows records of a dataset needs no copy of them: `::dataset{source="dataset:<dataset>/<TYPE>" view=table columns=name,stage sort=name limit=10}`. The keys are `source` (the dataset link to a record type), `view` (`table`, `rows`, `grid` or `facts`), `columns` (the field codes shown, in order), and `sort`, `limit`, `filter` and `latest`. `latest=CODE:DATE_CODE` keeps one record for each value of the field `CODE`, the newest by `DATE_CODE`, applied after `filter` and before `sort` and `limit`, and leaves out a record with no value for either. A static site's build fills the rows through the seam and refuses a private dataset in a public site, a field the record type does not hold and a link whose target is gone; an app reads the published bundle live. `:::items` draws a list a writer types by hand, and `::dataset` draws records somebody else keeps.

## Figures, and when a section earns one

**Every figure is a `dg` block of one of the drawer's kinds, or an authored asset** (`RULE.DEVEX.WORKSPACE.629` · MUST · check:doc-check). `map`, `chain`, `flowchart`, `sequence`, `skeleton`, `entities`, `system`; the kinds are in `figures.md`. A figure no kind can say is an authored SVG in the site's figure folder, placed by an image line, and its kind is `AUTHORED`, never a `map` standing in for it. A mermaid fence is refused (628).

**A section earns a figure where its words walk through a shape** (`RULE.DEVEX.WORKSPACE.630` · GUIDE): three or more steps, relations, states or layers, a flow that turns, participants that exchange messages, or the parts of one thing. The passage keeps its words, every box is a thing it names, every link a relation it states. A section that explains no shape takes none.

**A built unit made of parts a reader places is drawn on a docs page as a skeleton** (`RULE.DEVEX.WORKSPACE.571` · GUIDE): each part under its design-system name, with a line naming its showcase page. It is for a composite, a widget, a container, a layout or a page; a single component has none.

## A domain README is the overview

**A domain's README is its overview: one hand-written section for each chapter, kept current with every chapter change as `CONCEPT.md` is** (`RULE.DEVEX.WORKSPACE.631` · GUIDE). In order: `## Overview`, the intro and the promise, in the reader's words (the readers are the page's `For` fact and no section of their own, and no *first session* section stands on any page); a map, a `map` or `chain` figure of the chapters in reading order; one section for each chapter, headed by the chapter's name alone (at most four words, with no dash, and never `Name: sentence`), 120 to 180 words: a lead sentence, one paragraph on what the chapter decides and why, one figure where it has a model or a flow, then `**Helps you decide:**` for what the reader settles there, written to the reader in the active voice, and the link; shared rules as a table (rule, where decided, where relied on), where the overview ends. A README opens on its first `##` and writes no `# Title` line, no lead paragraph and no `For:` or `Status:` line: the head block carries them. Where the chapters fall into reading paths, a `##` heading names each path and its chapters stand beneath it as `###`, each with two to four paragraphs, its `**Helps you decide:**` line and its door. A generated block of constructs may stand under the intro; the sections are written by hand and never generated. A change that touches a chapter moves its section with it.

## Generated surface blocks

**The Surface Catalogue and a language's whole spec are generated blocks** (`RULE.DEVEX.WORKSPACE.578` · GUIDE): `docs face write --block surface-catalogue` writes the Foundation Catalogue from `docs/specs/surface/catalogue/`, its outline `spcatalogue.json` and each category's kinds; `--block surface-design-language` writes the spec its marker names (`spec=<path from docs/>`), each kind tagged PICKED, INHERITED, CUSTOMISED, NEW or NOT_USED. Never edit inside the markers: change the JSON and write again. `docs face check` exits 1 on a block that no longer matches its source.

## The blocks, one by one

Each entry has the same parts: when to use the block, what to take instead, its limit, its options, the pages that draw it, the Markdown to copy and a filled example. Open the one you need by its name (`RULE.DEVEX.WORKSPACE.832` · GUIDE) (`RULE.DEVEX.WORKSPACE.836` · GUIDE). A name is the contract's `SPContentBlockType`. `DATASET` is the one that is not a type of its own: it fills a table, items or facts with a dataset's records.

**Every block is open to every page, and the content picks it by purpose.** A page refuses one only where it cannot draw it or must not hold it: beyond each entry's *Drawn on*, a Surface site's home takes only the hero and the doors, a construct's *Terms* takes only a table, and a drawn section such as *Questions* or *Goals* takes no written block.

**`EXTENSION` has no entry, because nobody writes one by hand.** It draws a block of an app's own kind, and that app's page says how its `ext` fence is filled.

## Text blocks

### `HEADING` · Heading

- **Use when** a section starts and needs a title and an anchor.
- **Not for** big words that open no section (use PARAGRAPH).
- **Its limit:** levels 1 to 6; `#` is the page's own title, so a section starts at `##`.
- **Options:** the level: `##` for a section, `###` for a part of it, `####` for a part of that.
- **Drawn on** every written page.

Copy this:

```markdown
## {Section}

### {Part of it}
```

Filled:

```markdown
### Bringing in a school's teachers
```

### `PARAGRAPH` · Paragraph

- **Use when** you make one claim with its grounds: an explanation, an argument, a part.
- **Not for** four things after a colon (use LIST) or two states side by side (use TABLE).
- **Its limit:** 60 words beside another block, 120 as a part's only content; an explaining page may run to 120 and 200.
- **Options:** `**bold**`, `*emphasis*`, `` `code` `` and `[links](page.md)` inside the words.
- **Drawn on** every written page.

Copy this:

```markdown
{One claim, then the reason for it}
```

Filled:

```markdown
A lead can invite a whole staff room in one go. Today each teacher is invited one at a time, so a school of eighteen fills the same form eighteen times.
```

### `LIST` · List

- **Use when** you give a few loose points with no order, or steps where the order is the content.
- **Not for** things that each carry facts (use TABLE or ITEMS) and a path that turns (use DIAGRAM).
- **Its limit:** 7 items, each under 25 words; a longer page kind allows 10, each under 60.
- **Options:** `-` for loose points, `1.` for steps, `- [ ]` and `- [x]` for a checklist, `- ❌` for a cross; a first number other than 1 is kept.
- **Drawn on** every written page.

Copy this:

```markdown
- {A point}
- {A point}
```

Filled:

```markdown
1. Open *Teachers* and choose *Invite teachers*.
2. Paste up to twenty addresses, one a line.
3. Check the list, then send.
```

### `QUOTE` · Quote

- **Use when** you give words someone said, or a sentence that is stated rather than explained.
- **Not for** a rule the reader must follow (use CALLOUT).
- **Its limit:** one speaker and a sentence or two.
- **Options:** the last line `> — Name, role` names the speaker.
- **Drawn on** every written page.

Copy this:

```markdown
> {What was said}
>
> — {Name}, {role}
```

Filled:

```markdown
> I typed the same form eighteen times, and I still missed one teacher.
>
> — Mira, lead of Studio Mira
```

### `CALLOUT` · Callout

- **Use when** one thing must not be skimmed past: a rule, a warning or a note.
- **Not for** ordinary explanation (use PARAGRAPH) or a decision still open (use CARD).
- **Its limit:** one sentence; a longer page kind allows three.
- **Options:** the marker sets the tone: `NOTE`, `TIP`, `IMPORTANT`, `WARNING`, `CAUTION`; words after the marker on its line become the title.
- **Drawn on** every written page.

Copy this:

```markdown
> [!{TONE}] {Title}
> {The one thing the reader must not miss}
```

Filled:

```markdown
> [!WARNING] An invitation holds a place
> A school of eighteen on a plan for twenty has room for two more names, whether they have answered or not.
```

### `FACTS` · Facts

- **Use when** a record needs a few labelled values read in one line, such as its status, owner and date.
- **Not for** things compared down a column (use TABLE) or things with a title and a line each (use ITEMS).
- **Its limit:** a handful of pairs; a table cell's own facts stay on the cell.
- **Options:** `display=line` for a row of pairs, `display=grid` for columns; a value in brackets is a badge, a value in backticks is code.
- **Drawn on** every written page.

Copy this:

```markdown
:::items{view=facts display=line}
- {Label}: {value}
- {Label}: {value}
:::
```

Filled:

```markdown
:::items{view=facts display=line}
- Status: [Waiting]
- Role: Teacher
- Ends: 14 August
:::
```

## Code blocks

### `CODE` · Code

- **Use when** the reader needs a literal read character by character: a contract, a manifest, a command's output.
- **Not for** something the reader runs (use COMMAND) or what a file will become (use DIFF).
- **Its limit:** declarations only for a public shape; past 20 lines it folds with its first 10 showing.
- **Options:** the language after the fence; `file=` names the file, `lines=a-b` takes a part of it, `mark=a-b` shades lines, `fold` starts it closed; `view=` draws a contract, as *A code fence holds its code* says.
- **Drawn on** every written page.

Copy this:

````markdown
```{language} file={path/in/the/repository}
{the code}
```
````

Filled:

````markdown
```ts file=src/modules/academies/contract/invitations.ts mark=4
export interface SendInvitationsCommand {
  orgId: string; // the academy
  role: InvitationRole; // one role for the whole list
  emails: string[]; // 1 to 20
}
```
````

### `DIFF` · Diff

- **Use when** a file says one thing today and will say another, under *Proposed* on a workstream's domain page, on its custom page where a study compares, or in a release's *For developers*.
- **Not for** a construct page or any page that states current truth (use CODE).
- **Its limit:** one file for each block.
- **Options:** `lang=` colours the lines; `-` is today, `+` is proposed, and a line with neither is unchanged; it takes no `file=`.
- **Drawn on** a workstream's domain page and its custom page, and a release's *For developers*.

Copy this:

````markdown
In `{path/in/the/repository}`:

```diff lang={language}
 {a line that stays}
-{a line that goes}
+{a line that comes}
```
````

Filled:

````markdown
In `src/modules/academies/contract/invitations.ts`:

```diff lang=ts
 export interface AcademyInvitationService {
-  inviteTeacher(academy: string, email: string): Promise<IInvitation>;
+  sendInvitations(command: SendInvitationsCommand): Promise<SendInvitationsResult>;
 }
```
````

### `COMMAND` · Command

- **Use when** the reader runs something in a terminal or asks the agent to.
- **Not for** a script (use CODE).
- **Its limit:** one command a line, its result the line under it, never the whole output pasted.
- **Options:** `run=claude` marks a step you ask of the agent; the line under a command is what the reader sees.
- **Drawn on** every written page.

Copy this:

````markdown
```sh
$ {command}
{what the reader sees}
```
````

Filled:

````markdown
```sh
$ spnutils apps dev atelier-studio-web
The Teachers page opens with its four groups
```
````

### `TREE` · Tree

- **Use when** a hierarchy of files and folders is easier read than drawn.
- **Not for** the parts of something you build (use DIAGRAM).
- **Its limit:** paths and short notes, never sentences.
- **Options:** a folder ends in `/`; a note stands after two spaces and may open on `new`, `changed` or `removed`.
- **Drawn on** every written page.

Copy this:

````markdown
```tree
{folder}/
  {file}  {a short note}
```
````

Filled:

````markdown
```tree
atelier-studio-web/
  src/academy/
    teachers/
      TeachersPage.tsx         changed · the groups and the places left
    invitations/
      InvitationsList.tsx      removed · its rows stand in the page's groups
      InviteTeachersSheet.tsx  new · paste, check, send
```
````

### `JSON` · JSON

- **Use when** the reader may open a data sample that is too long to read inline.
- **Not for** a public shape (use CODE) or a short value (use FACTS).
- **Its limit:** one document.
- **Options:** `inspect` is what makes it open and close; without it the fence is plain code.
- **Drawn on** every written page.

Copy this:

````markdown
```json inspect
{the data}
```
````

Filled:

````markdown
```json inspect
{ "email": "zara@zaramehta.in", "state": "SENT", "sentAt": "2026-08-07", "expiresAt": "2026-08-14" }
```
````

## Data blocks

### `TABLE` · Table

- **Use when** a record is read down a column, or several things are compared.
- **Not for** a few labelled values (use FACTS) or things with a title and a line each (use ITEMS).
- **Its limit:** a column only where a reader compares down it.
- **Options:** `:---:` centres a column and `---:` sets it right; a line `Table: …` right under it is its caption.
- **Drawn on** every written page.

Copy this:

```markdown
| {What is looked up} | {What it holds} |
| --- | --- |
| {name} | {value} |
Table: {what the table shows}
```

Filled:

```markdown
| The invitation is | Holds a place | The lead can |
| --- | :---: | --- |
| waiting | yes | withdraw it, or send it again |
| expired | no | send it again |
| withdrawn | no | invite the teacher again |
Table: What each state means for the plan
```

### `DATASET` · Dataset

- **Use when** a page shows a record type's records, as a table, items or facts.
- **Not for** a set of named things you write by hand (use ITEMS).
- **Its limit:** the rows are filled from the seam at build or read live; the block's own `view` picks the form.
- **Options:** `source` names the record type; `view` is `table`, `rows`, `grid` or `facts`; `columns`, `sort=CODE:desc`, `limit`, `filter="CODE=A|B"` and `latest=CODE:DATE_CODE` narrow it.
- **Drawn on** a page of a site that reads the dataset.

Copy this:

```markdown
::dataset{source="dataset:{dataset}/{RECORD_TYPE}" view=table columns={code,code} sort={code} limit={10}}
```

Filled:

```markdown
::dataset{source="dataset:spn-atelier/INVITATION" view=table columns=email,state,expiresAt sort=expiresAt limit=10}
```

## Media blocks

### `IMAGE` · Image

- **Use when** one picture earns its place: a screen, a photo, a mark.
- **Not for** several pictures to browse (use GALLERY) or a shape that can be drawn from data (use DIAGRAM).
- **Its limit:** one picture, with its alt words and caption.
- **Options:** the words in brackets say what the picture shows, for a reader who cannot see it; the words in quotes are its caption.
- **Drawn on** every written page.

Copy this:

```markdown
![{What the picture shows}](assets/images/{file.png} "{caption}")
```

Filled:

```markdown
![The teachers of an academy, three of them waiting](assets/images/teachers-waiting.png "Waiting teachers stand above the ones who joined")
```

### `VIDEO` · Video

- **Use when** the reader plays a film.
- **Not for** a few pictures in a row (use GALLERY) or a recording of sound alone (use AUDIO).
- **Its limit:** one film, with its caption.
- **Options:** `poster` is the picture shown before it plays; the words in brackets are its caption.
- **Drawn on** every written page.

Copy this:

```markdown
::video[{Caption}]{src=assets/{file.mp4} poster=assets/{file.png}}
```

Filled:

```markdown
::video[Inviting your teachers, in one minute]{src=assets/films/invite-teachers.mp4 poster=assets/films/invite-teachers.png}
```

### `AUDIO` · Audio

- **Use when** the reader plays a recording of sound.
- **Not for** a film (use VIDEO) or a file to keep (use FILE).
- **Its limit:** one recording, with its caption.
- **Options:** the words in brackets are its caption.
- **Drawn on** every written page.

Copy this:

```markdown
::audio[{Caption}]{src=assets/{file.mp3}}
```

Filled:

```markdown
::audio[Mira on her first week with a whole school]{src=assets/sound/mira-first-week.mp3}
```

### `FILE` · File

- **Use when** the reader fetches a file to open or save.
- **Not for** a picture to look at (use IMAGE) or a page to go to (use ACTIONS).
- **Its limit:** one file, with its title.
- **Options:** the words in brackets are the name the reader sees.
- **Drawn on** every written page.

Copy this:

```markdown
::file[{Name}]{src=assets/{file}}
```

Filled:

```markdown
::file[A sheet to collect your teachers' addresses]{src=assets/files/teachers.csv}
```

### `GALLERY` · Gallery

- **Use when** several pictures or films are browsed together.
- **Not for** one picture (use IMAGE).
- **Its limit:** every item at one height; a ratio crops every item to one shape.
- **Options:** `type=grid`; each line is a picture with its caption.
- **Drawn on** every written page.

Copy this:

```markdown
:::gallery{type=grid}
- ![{What it shows}](assets/images/{file.png} "{caption}")
- ![{What it shows}](assets/images/{file.png} "{caption}")
:::
```

Filled:

```markdown
:::gallery{type=grid}
- ![The invitation email on a phone](assets/images/email-phone.png "The email")
- ![The page that accepts it](assets/images/accept-phone.png "The page behind its link")
:::
```

### `DIAGRAM` · Diagram

- **Use when** a shape explains better drawn: parts, a path, participants, data.
- **Not for** a hierarchy of files (use TREE) or a screen of the design system (use SURFACE_TREE).
- **Its limit:** the drawing's own scale, with a sentence before it and a caption after.
- **Options:** `kind` is `chain`, `map`, `flowchart`, `sequence`, `entities`, `system` or `skeleton`; the figures chapter has what each kind takes.
- **Drawn on** every written page.

Copy this:

````markdown
```dg
{ "kind": "chain",
  "title": "{What it draws}",
  "caption": "{What to notice}",
  "boxes": [{ "id": "{a}", "label": "{Name}", "note": "{a few words}" },
            { "id": "{b}", "label": "{Name}", "note": "{a few words}" }] }
```
````

Filled:

````markdown
```dg
{ "kind": "chain",
  "title": "The life of an invitation",
  "caption": "A place is held from the moment it is sent, and given back when it expires.",
  "boxes": [{ "id": "sent", "label": "Sent", "note": "a place is held" },
            { "id": "accepted", "label": "Accepted", "note": "the teacher joins" }] }
```
````

### `SURFACE_UNIT` · Surface unit

- **Use when** a page of a surface site shows a built unit of its own repository on the dataset.
- **Not for** a docs page, which draws the parts of a built unit as a diagram (use DIAGRAM).
- **Its limit:** one unit, its layer's frame and cases; no raw element.
- **Options:** `from` names the package, `dataset` the data it draws on, `size` is `inline` or `full`, `each` repeats it; a longer form holds `:::case[Label]{login= record= records= state= variant=}`.
- **Drawn on** a Surface site of the repository that builds it, and a workstream's Surface page.

Copy this:

```markdown
::surface-unit[{Title}]{name={UnitName}}
```

Filled:

```markdown
::surface-unit[An invitation in the list]{name=ACDInvitationRow}
```

### `SURFACE_SCREEN` · Surface screen

- **Use when** a page of a surface site shows a routed page of an app of its own repository, in the app's shell.
- **Not for** a screen not built yet (use SURFACE_TREE).
- **Its limit:** one routed page, signed in as a login row.
- **Options:** `record` opens one record, `dataset`, `size` and `each` as on a unit; the same `:::case` lines, each with the `login` it is seen as.
- **Drawn on** a Surface site of the repository that builds it, and a workstream's Surface page.

Copy this:

```markdown
::surface-screen[{Title}]{app={app} page={PAGE_KEY}}
```

Filled:

```markdown
::surface-screen[The teachers of an academy]{app=atelier-studio-web page=ACD_TEACHER_LIST}
```

### `SURFACE_TREE` · Surface tree

- **Use when** a page of any site, or an arc's sample page, shows a design not built yet, drawn from design-system units by name.
- **Not for** a built unit or screen (use SURFACE_UNIT or SURFACE_SCREEN).
- **Its limit:** one tree, with its cases and numbered notes; no raw element.
- **Options:** `case` names what is shown, in two or three words; `size` is `inline` or `full`; `records` fills its values from the dataset.
- **Drawn on** every written page.

Copy this:

```markdown
::surface-tree[{Title}]{src=assets/trees/{file}.tree.json case={name}}
```

Filled:

```markdown
::surface-tree[Asking a whole school]{src=assets/trees/invite-sheet.tree.json case=five-names}
```

## Layout blocks

### `TABS` · Tabs

- **Use when** whole alternatives, or one block in several forms, and each reader needs one.
- **Not for** parts every reader needs (use ACCORDION or a run of sections).
- **Its limit:** two to six tabs, and no tabs inside a tab.
- **Options:** `look` is `line`, `pill` or `switch`; `group=` keeps the reader's choice and gives each tab an address.
- **Drawn on** every written page.

Copy this:

```markdown
::::tabs{look=pill}
:::tab[{Label}]
{what this reader needs}
:::
:::tab[{Label}]
{what the other reader needs}
:::
::::
```

Filled:

```markdown
::::tabs{look=pill}
:::tab[I lead an academy]
Open *Teachers* and choose *Invite*.
:::
:::tab[I was invited]
Open the link in the email. It works for seven days.
:::
::::
```

### `ACCORDION` · Accordion

- **Use when** only some readers want the detail, such as a long list or table a reader looks one row up in, past about 20 rows.
- **Not for** alternatives of one thing (use TABS) or what every reader needs.
- **Its limit:** one fold for each question; `open` for one that starts open.
- **Options:** `<details open>` starts it open; folds one after another become one accordion.
- **Drawn on** every written page.

Copy this:

```markdown
<details>
<summary>{The question it answers}</summary>

{the detail}

</details>
```

Filled:

```markdown
<details>
<summary>What if a teacher already has an account?</summary>

They sign in as they always do, and the academy appears beside their own pages.

</details>
```

### `ARRANGE` · Arrange

- **Use when** two or three short things stand side by side, a contrast.
- **Not for** a set of named things with facts (use ITEMS) or a long text in a column (use PARAGRAPH).
- **Its limit:** three columns.
- **Options:** `count` is two or three; each part is a `:::col`.
- **Drawn on** every written page.

Copy this:

```markdown
::::columns{count=2}
:::col
{the one side}
:::
:::col
{the other side}
:::
::::
```

Filled:

```markdown
::::columns{count=2}
:::col
**A teacher alone** starts on a plan of their own and pays for it.
:::
:::col
**A teacher of an academy** takes a place on the academy's plan.
:::
::::
```

### `CONTAINER` · Container

- **Use when** a named set needs a head, a description and a count, or a section of a page needs a foot.
- **Not for** one picture or one link that leads somewhere (use CARD).
- **Its limit:** one block in its body; containers never nest.
- **Options:** `description` is the line under the name, `count=auto` counts what is inside, `id` gives it an address.
- **Drawn on** every written page.

Copy this:

```markdown
:::panel[{Name}]{description="{one line}" count=auto}
{one block}
:::
```

Filled:

```markdown
:::panel[Waiting]{description="asked, and not answered yet" count=auto}
- **Zara Mehta** — asked three days ago, ends in four days
- **Aanya Ahuja** — asked a week ago, ends today
:::
```

### `CARD` · Card

- **Use when** one thing carries a state, or a box leads somewhere, with a picture on top.
- **Not for** a named set with a head and a count (use CONTAINER) or groups in one card (use WIDGET).
- **Its limit:** a body of any blocks but a box; the whole card is one link where `href` is set.
- **Options:** `accent` is a state colour such as `warning`, left out for none; `href` makes the whole card a link; `description` is the line under its title.
- **Drawn on** every written page.

Copy this:

```markdown
:::card[{Title}]{accent={state colour}}
{its words}
:::
```

Filled:

```markdown
:::card[Two places left]{accent=warning}
Five names are on the list. Take out three, or see the plans.
:::
```

### `WIDGET` · Widget

- **Use when** groups are read as one card, each with its own small head.
- **Not for** one list with a name above it (use CONTAINER) or one thing with a state (use CARD).
- **Its limit:** groups one under another, no box inside.
- **Options:** each `::::group[Name]` may take a `description`.
- **Drawn on** every written page.

Copy this:

```markdown
:::::panel[{Name}]{frame=widget}
::::group[{Name}]
{one block}
::::
::::group[{Name}]
{one block}
::::
:::::
```

Filled:

```markdown
:::::panel[An academy's places]{frame=widget}
::::group[Taken]
Eighteen teachers have joined.
::::
::::group[Held]
One invitation is waiting.
::::
:::::
```

### `ITEMS` · Items

- **Use when** you list named things with no order between them, each with a name, a line and facts.
- **Not for** a record read down a column (use TABLE) or loose points (use LIST).
- **Its limit:** one line an item.
- **Options:** `view` is `rows` for longer lines, `grid` for tiles (two across for two or four of them, else three), `table` for two to four things compared, `pager` for the pages before and after; `facts=end` sets up to three short facts as columns at the row's end, and `name=` heads the first; a linked name is a door.
- **Drawn on** every written page.

Copy this:

```markdown
:::items{view=rows}
- **{Name}** — {what it is, in one line}
  - {Fact}: {value}
- **{Name}** — {what it is, in one line}
  - {Fact}: {value}
:::
```

Filled:

```markdown
:::items{view=rows name=Teacher facts=end}
- **Zara Mehta** — teaches portrait photography
  - State: [Waiting]
  - Asked: 7 August
- **Indira Ahuja** — teaches block printing
  - State: [Joined]
  - Asked: 22 May
:::
```

### `FEATURE` · Feature

- **Use when** the top of a marketing or a help page needs its words, items and a call together.
- **Not for** the middle of a docs page, where plain sections serve (use PARAGRAPH and ITEMS).
- **Its limit:** one feature to a section.
- **Options:** `description` is the line under its title; the bullets are its items, and `::::actions` holds its buttons.
- **Drawn on** a help, marketing or custom page.

Copy this:

```markdown
:::feature[{Title}]{description="{one sentence}"}
- **{Name}** — {one line}
::::actions
- [**{Main action}**]({/path})
::::
:::
```

Filled:

```markdown
:::feature[One page for your whole school]{description="An academy gathers its teachers under one name on Atelier."}
- **Bring everyone in at once** — paste up to twenty addresses and send once
- **Pay once** — each teacher takes a place on the academy's plan
::::actions
- [**Start an academy**](/academies)
::::
:::
```

### `ACTIONS` · Actions

- **Use when** buttons or links go somewhere, as the call at the end of a section.
- **Not for** a link inside a sentence (use PARAGRAPH) or pages to go to next (use ITEMS).
- **Its limit:** one main action first, and a few beside it.
- **Options:** bold marks the main one.
- **Drawn on** every written page.

Copy this:

```markdown
:::actions
- [**{Main action}**]({/path})
- [{Another action}]({/path})
:::
```

Filled:

```markdown
:::actions
- [**Invite your teachers**](/teachers/invite)
- [See the plans](/plans)
:::
```

### `DIVIDER` · Divider

- **Use when** the subject changes inside one section.
- **Not for** a new section (use HEADING).
- **Its limit:** a line across, nothing in it.
- **Options:** none.
- **Drawn on** every written page.

Copy this:

```markdown
---
```

Filled:

```markdown
An invitation ends after seven days.

---

The rest of this section is for a teacher who was asked.
```

## Embed blocks

### `HTML` · HTML

- **Use when** a rare embed is needed that no other block covers, and never first.
- **Not for** anything a block above draws (use that block).
- **Its limit:** raw HTML in a frame of its own, never the first choice.
- **Options:** none: it stands as you write it, in a frame of its own.
- **Drawn on** every written page.

Copy this:

```markdown
{the embed's own HTML}
```

Filled:

```markdown
<iframe src="https://maps.example.com/embed/studio-mira" title="Where Studio Mira is"></iframe>
```

### `MARKDOWN` · Markdown embed

- **Use when** text kept in a file of its own is shared by several pages.
- **Not for** text only one page uses (use PARAGRAPH).
- **Its limit:** one file; CommonMark with GitHub's tables, raw HTML dropped.
- **Options:** none.
- **Drawn on** every written page.

Copy this:

```markdown
::markdown{src={path/of/the/shared/file.md}}
```

Filled:

```markdown
::markdown{src=content/shared/how-places-are-counted.md}
```

## Analytics blocks

### `ANALYTICS` · Analytics

- **Use when** a number is drawn from an answer: a trend, a share, a figure that asks for its own data.
- **Not for** a value known when the page is written (use FACTS or TABLE).
- **Its limit:** follows only the filters of the boxes it stands in; a content page has no filter bar.
- **Options:** the JSON is the block's own: `STAT` for one figure, `CHART` for a drawing, `CONTAINER` to hold several with their filters. Copy one from the block's showcase page and change the source and the codes, and never type the shape from memory.
- **Drawn on** a page with a source that answers it.

Copy this:

````markdown
```chart
{
  "mtype": "STAT",
  "code": "{code}",
  "header": { "title": "{What it counts}" },
  "stat": { "metricCode": "{metric}", "bands": [], "changeDisplay": "BADGE", "sparklinePlacement": "BOTTOM" },
  "query": {the search over one source}
}
```
````

Filled:

````markdown
```chart
{
  "mtype": "STAT",
  "code": "accepted",
  "header": { "title": "Invitations accepted" },
  "stat": { "metricCode": "accepted", "bands": [], "changeDisplay": "BADGE", "sparklinePlacement": "BOTTOM" },
  "query": {
    "parts": ["RECORDS"], "page": {}, "sorts": [], "filter": { "fields": [], "range": {} },
    "sourceCode": "ATL.INVITATIONS",
    "aggregate": {
      "metrics": [{ "code": "accepted", "isCumulative": false }],
      "dimensions": [{ "code": "month", "interval": "MONTH" }],
      "comparison": { "mtype": "PREVIOUS_PERIOD" }, "hasTotals": true
    }
  }
}
```
````

## To be cut: the pages of an old workstream

Only an approach page, an arc page and a preview of an old workstream take what stands here. Nothing here is for a page of a site or a docs page.

**Each block has its own rule: when to reach for it, its parts, its limit and the check that holds it** (rule
RULE.DEVEX.WORKSPACE.530). Where a limit has two numbers, the first is a preview's and an approach page's, and the
second an explaining page's.

| Block | Reach for it when | Its parts | Its limit | Held by |
| --- | --- | --- | --- | --- |
| **Paragraph** | one claim with its grounds | the claim, then the reason | 60 words beside another block, 120 alone · 120 and 200 | `doc-check` (531) |
| **List** | a few loose points, no order | one line a point | 7 items, each under 25 words · 10, each under 60 | `doc-check` (522, 531) |
| **Numbered list** | steps, the order is the content | one step a line | the list's limit; a path that turns is a flowchart | `doc-check` (530) |
| **Callout** (`MUST`) | a rule somebody must follow | the rule, then its check | one sentence · three | `doc-check` (522, 531) |
| **Table** | a record, or things compared down a column | a header, a row a thing | a column only where a reader compares down it | `doc-check` (259) |
| **Item cells** | several things, each with facts | title, its line, its facts | three levels, no inline style | `doc-check` (259) |
| **Comparison** | two states of one thing | a Today and a Proposed column | prose that sets them side by side is this table | `doc-check` (530) |
| `CODE` | a literal | a fence tagged with its language | declarations only for a public shape; two code names in a sentence | `doc-check` (530) |
| `file=` fence | code that is one file, or part of one | path as title, language as badge | the path from the repository's root | the page writer (532) |
| `UNIT` | a unit of the design system shown as it draws, on a surface sample page only | a fence tagged `unit`, one tree | one tree; no raw element, no finding left; never on a docs page (`RULE.DEVEX.WORKSPACE.571` · GUIDE) | the page writer (538) |
| `TREE` | a hierarchy easier read than drawn | a fence tagged `tree`, one path a line, a folder ending in `/`, its note after two spaces | paths and short notes, never sentences | `doc-check` (233, 238) |
| `COMMAND` | something the reader runs, in a terminal or asks of the agent | a fence tagged `sh` (or `bash`), one command a line, `run=claude` after the tag for a step asked of the agent; in a guide, a step's command. Drawn in a frame: where it runs with a copy button, a quiet `$` never selected or copied, the step's What you see below | one command a line, never a script (a script stays `CODE`); its result is a line, not pasted output | the page script and `doc-check` |
| `diff` fence | what a file says today and will say | a `diff` fence, `lang=ts` for its lines; the path stands in the sentence above it | a workstream's domain page, under *Proposed*, its custom page, or a release's *For developers*; in the old shape an arc page, an approach page or a preview | the page writer (532) |
| **Figure** | a shape: parts, a path, participants, data | a sentence before, the drawing, a caption after | drawn from a `dg` spec, or an authored asset (629) | `docs figure check` |
| **Items** | a set of named things, no order | an item: name, line, facts | one line an item | the page writer (532) |
| **Dataset** | the records of a dataset, kept by somebody else | `::dataset{source=… view=…}`, no body | not for a set of named things you write by hand (use items) | `doc-check` (733) |
| **Panel** | a named set with a head, or a box that leads somewhere | `:::panel[Name]{…}` over one `tabs` or `items`; `frame=card href` for a door | one block in its body, never nested (565) | the page writer (565) |
| **Doors** | pages a reader might go to next | a link, its title and its line | one grid for a subsection | the page writer (532) |
| **Pager** | the two pages either side | a title and a direction | two doors, no paragraph | the page writer (532) |
| **Sample link** | a whole file of the work | a link to the file where it lives | never framed in the page | read at review |
| **Card** | a decision still open | options side by side, and the card | the card section of the book | `doc-check` |
