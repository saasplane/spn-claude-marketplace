---
name: report
description: Write one of the four reports on a repository — progress (how far it has got: how much is written, built and proved), setup (is it set up the way the standard says), code (where the source departs from the stack's standards) or docs (where the documents depart from the docs standards) — as records of the insights dataset, which the workspace's Insights site draws as a data page (the agent writes data and the optional note, never a page, and never a number, a unit or a band); the fifth report type, the Test run page, shows one run from the run's own files and has no page file. Use when the user asks where a repository stands, how finished it is, what is proved or unproved, whether it is set up right, or what breaks the standards. Never run unasked, and never publish the page unless asked. Stack-agnostic; the domain plugin supplies the commands a code or setup report runs.
---
<!-- spn:plugin
{
  "type": "SKILL",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/02-constructs/01-devex/03-agent/02-skills.md",
        "seen": "d6afc946"
      },
      {
        "path": "spn-foundation/docs/02-constructs/01-devex/05-workspace/05-docs-pages.md",
        "seen": "d3665638"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md",
        "section": "The masthead, and the opening",
        "seen": "4c902a0f"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md",
        "section": "Reports and templates",
        "seen": "722a9801"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md",
        "section": "The header — two lines, six fields, produced from the block",
        "seen": "c680717f"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md",
        "section": "Nothing is published unless the developer asks",
        "seen": "4d4898f1"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/06-blocks.md",
        "section": "A page is written in two passes",
        "seen": "f07278bf"
      }
    ]
  }
}
-->

# report — where one repository stands, at one moment

**Read [`refs/devex/workspace/workstream.md`](../../refs/devex/workspace/workstream.md) before acting.** It holds the loop this skill runs inside: how a prompt is read, where a new ask goes, and how a reply closes.

**When the report is a page of an Insights site, read [`refs/devex/workspace/artifacts.md`](../../refs/devex/workspace/artifacts.md) first.** Its DOCS step holds the REPORT page kind and the blocks it takes.

**A report measures one repository against one question, at one moment** (`RULE.DEVEX.WORKSPACE.149` · MUST · skill:spn-devex/report). It has two readers. A leader reads it to learn where things stand and presents it for review, so its first screen stands alone. You read it as a work list: you close the gaps a rule lets you close, and you bring the developer only the decisions that need a person.

**A report is a data page, so you write its records and never the page** (`RULE.DEVEX.WORKSPACE.719` · MUST · skill:spn-devex/build). Written words are Markdown checked against a template; a data page has neither. Its page kind lists data sections, each reading typed records through a known dataset's reader, so a figure is never typed twice. You measure, append the records, and add the optional note, which is itself a record; the site draws the page.

**A report is written on request and never on initiative.** If nobody asked, do not write one and do not refresh one.

**The report fixes nothing.** It says what was found. You then open an arc for the records you may close, marking the flagged ones, and raise a `Q<n>` card for each record only the developer can decide. Running the measurement again is how the next report shows what closed.

**Every number is measured, never estimated — MUST.** A number nobody measured is written as *not measured*. The page names the command behind each number, so anybody can run it again and get the same answer.

## The five report types

**The set is closed** (`RULE.DEVEX.WORKSPACE.149` · MUST · skill:spn-devex/report); a sixth is a decision entry, never a new filename. **Four types measure a repository and one measures a run**, and **no report states a finding another report owns**, so one problem is counted once.

| Report | Answers | Its unit | Its states |
| --- | --- | --- | --- |
| **`progress`** | how far has this repository got: how much is **written, built and proved**? | behaviours | Written · Built · Proved, and the gaps Not written · Not built · Not proved |
| **`setup`** | is this repository **set up** the way the standard says? | checks: one setup check each | PASS · WARN · FAIL |
| **`code`** | where does the **source** depart from the stack's standards? | checks: one rule applied to one package | PASS · WARN · FAIL |
| **`docs`** | where do the **documents** depart from the docs standards? | checks: one page each | PASS · WARN · FAIL |
| **`run`**, the Test run page | what did **one run** of the tests do, and why did anything fail? | cases, with each package, tier and file above them | passed · failed · flaky; ran · reused (unchanged inputs) · not affected · skipped (why) |

The block names the type with one `SPDevExDocReportType` value: `PROGRESS` · `SETUP` · `CODE` · `DOCS` for a page you write, and `TEST_RUN` for the run page, which the site draws at `/repos/<repo>/run?run=<id>` from the run's own files and which you never write. There is no Coverage, Audit or Tests report: Progress holds what the first and the third said, Setup what the second said, and a run's detail is the Test run page's.

**Each report type has one set of states that divides its whole unit with no overlap.** The same states drive the tiles, the table columns, the breakdown bar and the groups in Records, so the tiles and the tables add up to the same totals.

## Where it lands, and how it is handed over

**A report is written in the workspace, never in the repository it is about.** Its records go into the workspace's insights dataset, and the workspace's Insights site draws them as data pages: a PRODUCT, TEAM, FUNCTION and REPO dashboard (the repository dashboard at `/repos/<repo>/`, one tile for each report), the Measures page, and the REPORT pages `progress`, `setup`, `code` and `docs` of each repository. The Insights page kinds are `INSIGHTS_HOME`, `INSIGHTS_DASHBOARD`, `INSIGHTS_REPORT`, `INSIGHTS_RUN` and `INSIGHTS_SEARCH`, and all are data pages whose fill-in templates do not exist (`RULE.DEVEX.WORKSPACE.720` · MUST · skill:spn-devex/build). **A page never holds a number, a unit or a band.** A data section names a source (`DVX.*`, or a product module's code) and a query, and the build fills the number from the records. A custom page of an Insights site stays Markdown. No repository keeps its own Insights site. A report kept because the moment mattered is a new page of its own and is never overwritten. A report may link into `public/`, and no public page links into a report (RULE.DEVEX.WORKSPACE.555, .556).

**Write it as an analytics page** (`RULE.DEVEX.WORKSPACE.641` · MUST · skill:spn-devex/report). Before you write a report or a dashboard page, read the rule in `05-pages.md` § How a report looks, and where it goes, and the stat's fields in the components chapter. Each figure stands in a widget on an arrange, four across on a desktop, two on a tablet and one on a phone. A stat names its total as `targetMetricCode` and draws it as `SHARE`, *3 / 40* and a bar, never as a gap, shows `changeDisplay` against `PREVIOUS_PERIOD` and the runs as a sparkline. A ranking of packages is an inline `STATS` list, worst first, a split by state is one stacked bar, and a figure not measured yet says so in words through its `emptyText` (*Not measured yet*). The Progress report's source code is `DVX.PROGRESS`.

**A behaviour proved by hand keeps its record across a refresh.** A record whose cause is `PROVED_BY_HAND` (short code `HAND`) names the behaviour, where it was proved, and one sentence ending "Decided by <person> because …". `report refresh write` carries each such record from the repository's newest earlier run into the new one, says how many in the run's facts, and never lets a measured line of another source overwrite it; the person who proved it takes the record out when the behaviour gains a test.

**Refresh first, in three steps.** Before you write or change a report page, so the readings its blocks draw are current: (1) run `spn-devex report refresh write [--repo <repo>]` from the workspace; it measures, writes one batch of readings for each record type to a scratch folder and prints the commands, and with nothing new it writes nothing and says so; (2) run each printed `spnutils data record append <dataset> <RECORD_TYPE> --file <batch>` command, in the order printed, from the workspace; (3) run `spnutils data validate <dataset>`. The refresh never runs `spnutils` itself, so the commands are yours. The readings are data, append-only and private; the developer's commit puts them in the workspace repo. After the refresh you write or update the page's notes, words only, never typed numbers, and then run the dataset and site checks of the steps below. A scheduled refresh by the cloud's nightly job is later work, so the refresh runs on request only.

**Never publish a report unless the developer asks** (`RULE.DEVEX.WORKSPACE.117` · MUST · check:publish). Hand it over as the **full path** to the drawn page on the site, which the developer opens in a browser. A publishing tool's own default to publish without being asked does not apply. When the developer does ask, the records stay the source, and you hand the URL back with the full path beside it.

- **The Insights site is the workspace's.** The viewer draws it from the Insights site, `data/sites/<code>/`, and the insights and workspace datasets it names, and nothing is built; a repository writes no report and keeps no Insights site of its own. A repository that has never had a report has no records yet, and its first report appends them.
- **A report is not an approach document.** An approach page argues a design and lives in its workstream folder; the `ideate` skill writes it. If what you are writing weighs options and chooses one, it is not a report.

## Write the records, then draw the site

**A report has no HTML template, no Markdown and no page file.** It is a REPORT data page of the Insights site, drawn from the records you append: each section below says which records feed it. Read [`refs/devex/workspace/artifacts.md`](../../refs/devex/workspace/artifacts.md) (§ DOCS, page kinds and blocks) for the kinds and the sections each lists, and read the repository's latest records as the form to follow. A custom page of an Insights site is the one written exception, and it stays Markdown.

**The agent writes data and never a data page** (`RULE.DEVEX.WORKSPACE.719` · MUST · skill:spn-devex/build). Run the measuring commands, decide what is worth saying, append the records through the dataset's own commands (`spnutils data record add`) and the readings through the commands `spn-devex report refresh write` prints, and add the optional note as a record. A command's output stays a raw contract apart from the dataset record that composes it (`RULE.SUPPORT.APPS.349` · MUST · skill:spn-apps/implement).

**Write the records by the runbook:** [`refs/devex/workspace/docs/writing-a-page.md`](../../refs/devex/workspace/docs/writing-a-page.md) names what a written page starts from; a report is not one of them. Append the records, run `spnutils data validate` and `spnutils data validate`, look at the page on the site, hand on (`RULE.DEVEX.WORKSPACE.560` · MUST · check:doc-check).

**Write a report's notes in two passes, the text first and the blocks second** (`RULE.DEVEX.WORKSPACE.533` · MUST · skill:spn-devex/ideate). A note's paragraphs hold the bound of an explaining page, 120 words beside another block and 200 alone (`RULE.DEVEX.WORKSPACE.531` · MUST · check:doc-check).

**The report kind lists its sections in one order**, as the outline: `## Summary`, `## Findings` (one axis for each table), `## Records`, `## Measured` and `## Recommendations`. A section with nothing in it is left out.

**The records hold content only.** The site draws the forms, in both themes, so a record carries no markup, no class name and no style.

**A report is written by you, not produced by a command.** No tool decides what it says. You run the measuring commands, decide what is worth saying, and append the records, which is how a report can name a fault no check could.

## The header

```text
Type: Report | For: <roles>
Repo: <folder name> | Commit: <short hash> | Generated: <time>
```

- **Title**: the report's name, such as *Progress report*.
- **Description**: the question, naming the repository by its folder name — *How far has spn-support-ts got: how much is written, built and proved?*
- **Summary**: one paragraph saying what was counted, **with no number**, and when you would read it. The count stands in the Description and never here.
- **Generated** is `generatedAt`, a date and a time with its offset (`2026-09-30T12:57+05:30`), as the page's `measuredAt` is, and the site shows it in the reader's own time zone.
- **No status, and no comparison with an earlier report** (`RULE.DEVEX.WORKSPACE.192` · MUST · skill:spn-devex/report). A report is a snapshot, and Generated says when its numbers were true. `docs audit` refuses a report that carries a status.
- **The page head** carries `reportType`, the title, the repository, `generatedAt`, a summary and keywords. A report that reads the tree itself, such as `setup`, `docs` or `progress`, is generated in the same moment as its measurement, so it needs no `measuredAt`. A Test run page, which shows a run that ended before the page was generated, carries `measuredAt`, the moment its run started, and the site writes it; `docs audit` refuses the key written as `null`.

**Each report type has one approved Description**, copied word for word with `{repo}` replaced by the repository's folder name:

| Report | Description |
| --- | --- |
| `progress` | *How far has {repo} got: how much is written, built and proved?* |
| `setup` | *Is {repo} set up the way the standard says?* |
| `code` | *Where does {repo}'s source depart from the stack's standards?* |
| `docs` | *Where do {repo}'s documents depart from the docs standards?* |
| `run` | *What did this run of {repo}'s tests do?* |

The approved masthead, the poor examples and the check before you save a masthead are in `refs/devex/workspace/docs/doc-sets.md` § Every page opens on a masthead of three levels. **You write any other Title or Description yourself, hold it against that check, and name the change in one line** (`RULE.DEVEX.WORKSPACE.205` · MUST · check:doc-check).

## The five sections, always in this order — MUST

Each section is a HEADING block, in page order.

| # | Section | Answers | Holds |
| --- | --- | --- | --- |
| 1 | **Summary** | where do we stand? | a verdict · three or four tiles · one breakdown bar · **Top gaps**, three lines |
| 2 | **Findings** | the facts, by axis | the report type's own axis tables first, then **Repository → Apps → Packages** |
| 3 | **Records** | what exactly do I fix? | list items in folded groups by cause |
| 4 | **Measured** | how were these numbers produced? | **Scope**, **Measure again** and **Not looked at**, shown; the **Method** table, folded |
| 5 | **Recommendations** | what closes the gaps? | **Agent closes — The agent closes these** · **Closes and flags — The agent closes these and flags them** · **Needs you** |

Records and Recommendations are left out only when there is nothing to put in them.

### Summary — it stands alone as a slide

Every section fits about one screen, and Records is folded so it never swamps the page.

- **The verdict** is short sentences with one fact each, the first under about twenty words. It answers the Description with the headline number and its unit, and says how many items need the developer: *All 21 design topics are built. Tests prove 318 of 324 behaviours. 1 item needs your decision.* It names the unit in plain words, so the count is never met before the thing counted.
- **The terms line** is at most one short paragraph under the verdict, of two or three sentences: the words the tiles use, each explained, and one real member quoted from what was measured. On the setup, code and docs reports it says once what PASS, WARN and FAIL mean.
- **The tiles** are three or four of the report type's own measures. The title says what is counted (*Pages passed*). The big number carries its total (*119 / 149*): the first number bold, ` / 149` lighter, in the page's sans font. The share sits on the same line, right-aligned, smaller, in the mono font (*80%*), with the bar directly below. A count with no total shows its title and its number only: no total, no share and no bar. **A tile's bar is green only for a measure that is done**; a tile that counts a gap takes the gap or failure colour, and every other tile the accent. **No donut, no pie, and no Needs you tile**: that count is in the verdict and heads the Needs you group.
- **The breakdown bar** is one stacked bar split by the report type's states, each segment as wide as its share. A state at 0 stays in the legend and leaves the bar, and a segment above 0 keeps a small minimum width so it can always be seen. **Colour is never the only signal**: the legend names every state with its number, stripes mark the states colour alone cannot tell apart, and each segment carries its count as a tooltip.
- **Top gaps** are the three largest gaps, worst first, one line each, and each line names its count, its unit and where it sits. Where fewer than three exist, the next finding fills the slot.

### Findings — one axis per table

- **Each table is a widget with two views, the table and its bars, and the table shows first.** A switch in the widget's head moves between them, so the page never draws the same figures twice. The bars draw the table's own rows, worst first, without the total row.
- **The report type's own axis tables come first** (per type, below).
- **Then Repository → Apps → Packages**, headed by those plain nouns, with no *By*. The docs report has no owner tables.
- **Repository has one row per domain** — the folders under `02-constructs/` and `03-behaviors/` — **in the docs tree's order**, then the whole-repository row, then the total. It is not sorted worst first. It has **no Project type column and no design topics column**: its columns are Name, then the report type's counts, and a column only a project can have is left out or shows —.
- **Apps and Packages share the same columns.** Apps has one row per app and no module rows; a module's behaviours and checks count in its app, and a module-level gap shows in Records. **Only the code report keeps module rows**, because each module has violations of its own.
- **The owner tables carry only the report type's states.** Anything else lives in an axis table or in Records.
- **A name cell has two levels, never three — MUST**: a bold title, and at most one second line. The second line starts with the project type, never a column, and joins a second fact with ` - ` (`SUPPORT_WEB - unit · component`). **A second line describes; it never counts.** A project's name is the bold title, never a `code` chip.
- **Every table is worst row first**, except the tables in the docs tree's order, and has a **total row**, marks its gap cells, and carries **one sentence naming its units**. A gap cell holds a number above 0 in a gap column, or a state that is not done, and a failing cell carries the stronger mark. Under the owner tables, one sentence states **the totals rule**: each table totals its own level, and anything that spans several owners is counted in each owner and once at repository level.
- **Tables with the same columns have the same widths — MUST.** Each TABLE gives its columns the same widths: name and text columns first, counts last. Count columns are one fixed width per report — progress `7rem`, setup and code `5.5rem`, docs `7.5rem` — and the name column takes the rest. Text tables keep percent widths: the docs Rules table 64 · 18 · 18, Measure again 30 · 22 · 28 · 20, Recommendations 6 · 46 · 24 · 24. **A column heading never wraps.** A grid's minimum width is its count columns plus `12rem`.

### Records — list items, never a table — MUST

- **One group per cause**, a LIST under its own heading, worst group first — every FAIL group before every WARN group, and Not proved before Not built before Not written on the progress report — and within one grade the larger group first. **Level 1 is the cause**, the thing one fix closes. **Level 2 is where it happens**, added only when a cause spans two or more places: nodes by most records first, tiers and docs folders in their own order. On the code report, level 2 is the node for Lint and the rule for every other group. Items are worst first, and every item is listed, with none cut.
- **The group's summary line**: the state's mark · the cause in the Findings' own words · the count with its unit · the worst state · the Decided by mix, leaving out a decider at 0 — *Naming · 175 · WARN · Agent 150 · Developer 25*. Every group starts closed.
- **An item** is a state dot, the location in code type, one plain sentence, and a small second line. The dot is filled in the failure colour for the worst state, filled in the gap colour for the middle one, and an empty ring for the least, so its shape carries the grade as well as its colour; the grade is also its accessible name.
- **Every item has a stable id** `<KIND>.<GROUP>.<nnn>` (`CODE.HIST.047`), a **Decided by** value with its reason, with its rule, severity, decider (`agent`, `agent-flagged` or `developer`) and location each written in the same order in every item, so you can read the list back without parsing sentences.
- **One item per file inside a group** (`RULE.DEVEX.WORKSPACE.208` · MUST · skill:spn-devex/report). Where one cause occurs many times in one file, the item names the file once, with the count and the first line it occurs on. Never one item per occurrence.
- **One list.** The page and the data file it is built from flag the same records.

### Measured — shows three things and folds one

- **Scope**: one sentence saying what was read — which trees and packages, and whether the working tree was clean — and the run-time window where it differs from Generated. It never repeats what the header carries.
- **Measure again**: the one or two commands that rerun the measurement, then, for a `progress` report, one LIST item in exactly this form: `Digest: sha256:<hex>`. A setup, code or docs report has no digest and says why.
- **Not looked at**: what was out of scope, what could not be read, and so what a clean result does not prove. Never left out: a report never says a thing is fine because it did not look.
- **Method**: Step · Read from · Command · Result, one row per step in the order it ran, folded under *How each number was produced* — closed on screen. Read from is a path, Command is the exact command, and Result is its number with its unit. A count no command prints is worked out in a step of its own that says how. Further scope facts, such as the tools and their versions, follow the table as a list.
- Under the table, one paragraph states the rule that set each record's Decided by (§ Who decides, below), and one says how each project's behaviours, pages or checks were attributed to it.

### Recommendations — three groups, by who decides — MUST

The first two groups are a table of **# · Recommendation · Closes · Done when**:

| Column | Holds |
| --- | --- |
| **#** | the order to do them in: a FAIL fix first, then the fix that closes the most |
| **Recommendation** | a verb first, the command or the file, then a **Why:** line naming the rule that allows it |
| **Closes** | the gap, how much of it, its unit and the record ids, then an **Owner:** line naming a role, a package or a path |
| **Done when** | a condition a person can check, usually what this report reads when it is run again |

**No Decided by column and no Effort column**: the group heading says who decides, and Closes says what an action is worth.

**Needs you is short cards**, headed with its count (*Needs you — 4 records, in 4 decisions*). Each card has a heading naming the decision as a question, then *Why it needs you*, *What* and the *Options*, in that order, and a closing line with the option you would take. A report's card reads Why first, as a card on the page does, because a card has one order. **You copy each card unchanged to a `Q<n>` card on the arc's page**, so write it as a card from the start (`refs/devex/workspace/docs/decision-cards.md`). A card on the page also carries a *Views* part, which is added when the card is copied. It sits after the card's Why and What and before its options: one line on who spoke and why, then each view's reason in one or two plain sentences, as a colleague would say it out loud, such as *"**Product:** A person never sees the request key, so a version kept there tells them nothing."*

## Who decides — MUST

Every record and every recommendation says who decides it, by one rule:

| Decided by | When |
| --- | --- |
| **Agent** | the fix is local, a rule states the answer, and no consumer or shared system changes |
| **Agent, flagged** | you can make the fix, but it changes behaviour, a published file, or code people copy, so the developer sees it in review |
| **Developer** | the book does not decide it or contradicts itself, a consumer breaks, or the fix touches a release or shared infrastructure |

**Each report type starts from these rules**, and a case they do not cover is judged by the table above. Decide first what the book, the plugin references and the lenses settle (`RULE.DEVEX.WORKSPACE.193` · MUST · short); Developer is for what they leave open.

| Report | You close it | You close it and flag it | The developer decides |
| --- | --- | --- | --- |
| Progress | a Where row for a built seat; a path that resolves to nothing; writing a missing case; fixing a flaky wait | retiering or rewriting a row no case can prove; retiering a row | removing a construct; changing what a row promises; a product gap, such as a screen that does not exist |
| Setup | a self-dependency, which is no finding where the package's own source imports the package by its name; a missing `envs/` | removing a duplicate `project.json` | the release model; plugin version policy |
| Code | history comments; unawaited promises; label-key case | naming inside one package | renaming a published export; a rule the book has not settled |
| Docs | restamping a status the rows deny; writing a glossary term as code | adding a persona the rows name | a new persona; a contradiction in the book |

## Plain words — MUST

Developers and leaders who have not learned the book's words read a report, so it uses plain ones. The book's term stays only in `code`, where a reader would search for it — a folder or file name, or a value such as `APP_WEB`.

| The book says | A report writes |
| --- | --- |
| seat | docs folder (`03-behaviors/`) |
| construct, construct page | design topic (a page under `02-constructs/`) |
| kind | project type (`APP_WEB`) |
| derive, add up to | worked out from |
| realize | implement |
| pocket | folder |
| behaviour row | behaviour, defined once as *something the code promises to do* |
| case, test case | test |
| owed tier | a test level the project type owes |

- A word is defined only when the page has to use it, in one short clause.
- **No sentence narrates the page's own order** (*the layers come first, then …*). A section opens with its first table, or with at most one plain sentence saying what it answers.
- Tables keep their column names — PASS, WARN, FAIL, the status values, Written, Built, Proved — and the prose around them uses the plain words.
- **Define the unit before you count it.** *This repository writes down 58 things it should be able to do* comes before *16 are tested*, because a reader cannot picture a count of something they have not met.
- **Quote one real member of whatever you counted**, taken from what you measured.
- **Name a set by what its members do, never by their labels**: *the ones that check a screen, a published interface, several pieces working together, or a whole journey*, rather than a list of tier names.
- **The test**: a reader who has never opened the book finishes the Summary knowing what the number means.

## Each report type

### Progress — how far has the repository got: written, built and proved?

| Part | What you write |
| --- | --- |
| **Measure** | `spn-devex coverage measure <repo> --json`, the plugin's command for this measurement today. Put its `digest` in Measure again. Stamp `generatedAt` with the `measuredAt` it returns; the block carries no `measuredAt` key |
| **Tiles** | **Written** (a count, no bar) · **Built** x / y (behaviours whose design topic is built, of behaviours written) · **Proved** x / y (of behaviours written) · **Not written** (a count only: files and folders in `src/` no document names) |
| **Breakdown bar** | behaviours: proved · not proved |
| **Findings** | **Repository** by domain, plus the whole-repository row: Name · Written · Built · Proved · Not written (— for a domain) · Not built · Not proved → **Apps** → **Packages**: Name · Written · Built · Proved · Not written · Not built · Not proved |
| **Records** | level 1 the gap — Not written · Not built · Not proved · Not proved: whole repository · Ids used twice; level 2 the package or app. An item is a path, a seat or a row id, and the gap |

**Every side counts behaviours, so the numbers compare directly** (`RULE.DEVEX.WORKSPACE.191` · MUST · skill:spn-devex/report). A design topic is built when its capability chapter exists and every path its `## Where` table names resolves in `src/`; each of its behaviours then counts as built. **A whole-repository behaviour has no design topic, so it is never built**, even when a test proves it. Not built is Written minus Built, and Not proved is Written minus Proved. Not written counts files and folders in `src/` that no Where row names, so it is never Written subtracted from anything.

**Proved counts a behaviour when a verdict matches its key, whether the file ran or was reused** (`RULE.DEVEX.WORKSPACE.716` · MUST · skill:spn-devex/report). A proved behaviour says whether it ran or was reused, by whom (the cloud's runner, your own machine or a teammate's), in which environment, and links the Test run page of the run that proved it. The report rolls up and never lists a behaviour or a case: the Test run page keeps every file and every case, so the proved detail lives in one place.

**A `MANUAL` row counts in none of the numbers — MUST.** A person proves it by following the repository's *Check in a Browser* guide, and no run records it, so counted as written it would read as *Not proved* and open a gap that is not there. The command already leaves it out of Written, Built and Proved at every level and lists it per level as `manual: [{ id, file }]`. Show it in two places: **one line under Findings** — *N behaviours are proved by hand, in Check in a Browser* — and a Records group **Proved by hand** that lists each with the guide's check that names it. A manual row no check in the guide names is listed there as a gap. A count says how much, never how well.

### The Test run page — what did one run do?

You never write this page. The site draws it for any run from the run's own files, `summary.json` and `report.json`, at `/repos/<repo>/run?run=<id>`, and `RUN` is the address type that carries the run, the way `SEARCH` carries `?q=`. It shows a case as **passed · failed · flaky** (flaky: it passed on a retry) and a package, a tier and a file as **ran · reused (unchanged inputs) · not affected · skipped (why)**, with the cause of each failure and its attachments. `spn-devex report refresh write` reads each new `summary.json` and appends one pointer line to `DVX.TEST_RUNS.jsonl` in the workspace's report data; the dashboard's latest runs and the page's list read those lines. A run on a developer's machine never reaches the workspace: it prints in the terminal, and `spnutils repo prove --report` keeps its two files on that machine only. Link the page from a Progress item; never copy a run into one.

### Setup — is the repository set up the way the standard says?

| Part | What you write |
| --- | --- |
| **Measure** | `spnutils apps validate repo`, `spnutils apps validate`, `spnutils apps validate package <name>`, and the plugin list (`claude plugin list --json`, from the workspace root). No digest: there is no single command |
| **Tiles** | Checks passed · **Apps clean** · **Packages clean** · Plugins current. *Clean* means no WARN and no FAIL |
| **Breakdown bar** | checks: PASS · WARN · FAIL |
| **Findings** | **By area**: Area · Checks · PASS · WARN · FAIL · **Plugins**: Plugin · Declared · Installed · Source · State · **Repository → Apps → Packages**: Name · Checks · PASS · WARN · FAIL |
| **Records** | level 1 the area, level 2 the check. An item is the check, the file, and what was expected against what was found |

**The setup report is about setup only — MUST**: the repository and project manifests, build, tool and release configuration, dependencies and versions, environment files, and the agent's plugins. **It never reports a finding another report owns**: a test a project owes is the Progress report's, what a page says — a file it names, a file name it gives — is the docs report's, and what source does, such as a command's own defect, is the code report's. A check that a configuration exists stays in the audit; what a document calls it belongs to the docs report. A failing module check counts in its app and is a record named by the module's folder.

### Code — where does the source depart from the stack's standards?

| Part | What you write |
| --- | --- |
| **Measure** | `spnutils apps lint <package>` for every project, the scans behind each rule, and what was sampled rather than read in full. No digest |
| **Unit and states** | one check is one rule applied to one package, where the rule applies. **Lint is one check per package**: PASS with no warnings, WARN with warnings, FAIL with errors. A violation is FAIL when it changes behaviour or breaks consumers, WARN when it is a name, a layout or a comment. Never HIGH, MEDIUM or LOW |
| **Tiles** | Checks passed · **Apps clean** · **Packages clean** · FAIL violations. *Clean* means no WARN and no FAIL in this report, and an app is clean only when its modules are too |
| **Breakdown bar** | checks: PASS · WARN · FAIL |
| **Findings** | **By layer**: Layer · Checks · PASS · WARN · FAIL · **By rule group**: Group · Checks · PASS · WARN · FAIL · **Repository → Apps → Packages**: Name · Checks · PASS · WARN · FAIL, with one row per module under Apps. No *By rule* table: Records lists every rule under its group |
| **Records** | level 1 the rule group, level 2 the rule. An item is `file:line`, what the code does, and what the rule wants |

**Rule groups** are the stack standard's own files: Naming (02) · Structure (03) · Lifecycle (04) · Code patterns (05) · Service (06) · Data (07) · Web (08) · Errors and output (09) · Configuration (10) · Generation (11) · Toolchain (12) · Libraries (14) · **Lint**. Tests (13), kinds (01) and conformance (15) belong to the Progress and Setup reports. **Layers** are the book's: Frame · Contract · App · Entry · Migrations · Feature folders. `src/generated/**`, `_shadcn/**` and `tests/` are not judged.

### Docs — where do the documents depart from the docs standards?

| Part | What you write |
| --- | --- |
| **Measure** | `spn-devex docs audit check <repo>/docs`, `spn-devex docs parity check <repo>`, `spn-devex docs topics check <repo>`, and `spn-devex docs status check <repo>/docs/02-constructs` — **the action is `check`, never `write`**, which would rewrite the pages. No digest |
| **Unit and states** | one check is one page. FAIL is a page with a RULE finding, WARN a page with SOFT findings only; the page says so once, because RULE and SOFT are the command's own words |
| **Tiles** | Pages passed · Docs folders complete · Design topics done |
| **Breakdown bar** | pages: PASS · WARN · FAIL |
| **Findings** | **Standards — Standard by docs folder**: Docs folder · Pages · PASS · WARN · FAIL · **Status — Status by docs folder**: Docs folder · Pages · DONE · IMPLEMENTING · PLANNING · No status — both in the docs tree's order (`01-purpose` → `02-constructs` → `03-behaviors` → `04-capabilities` → `registers` → `artifacts` → `README.md`), not worst first · **Rules**: Rule · State · Pages. **No Repository, Apps or Packages tables** |
| **Records** | level 1 the rule, FAIL rules first; level 2 the docs folder. An item is `page:line` and the finding |

**A construct page counts at the status its behaviours work out to, and every other page at the status it states**; a report states none. A construct page stating another status than its behaviours work out to is the FAIL finding *status contradicts rows*. `docs audit` runs the same status check on each construct page it reads and writes nothing, so count that finding once.

## How it looks

- **Worst first everywhere, green only for what is done, and every number carries its unit.**
- **A chart is the page's own block**, drawn by the site, never a picture. No pie chart, donut, Pareto chart or status grid, and every value a chart draws is also written as a number beside it.
- **At phone width, `40rem` and below, there is no sideways page scroll**; a wide table scrolls inside its own box, and the side gutter is `16px` rather than the `8px` every page has above that width.

## Voice

**A report takes the one voice** (`RULE.DEVEX.WORKSPACE.096` · MUST · check:doc-check) (`RULE.DEVEX.WORKSPACE.106` · MUST · check:doc-check), with the plain words above: second person where you address the reader, present tense, short sentences. The tables stay records and are never warmed. Load `refs/devex/workspace/docs/doc-sets.md` § One voice before writing. `spnutils data validate` checks the records the page is drawn from.

## How to write one

1. **Confirm the report type and the repository.** If the request names no repository and the workspace holds more than one, ask — never infer from the last file touched.
2. **Run the measuring commands** for the type, from a clean working tree, and keep what each printed. Record the commit you read.
3. **Read the sources, not summaries of them.** The point of a report is the difference between what the tree contains and what the docs claim.
4. **Append the records** to the workspace's insights dataset: the findings, the records and the measured rows the five sections below draw, in that order, from what you measured, and the optional note. Write no page.
5. **Set Decided by on every record**, by § Who decides, and write the Needs you cards.
6. **Check and look at the site**: run `spnutils data validate` and `spnutils data validate`, look at the page on the site, and make sure every number on it traces to a Measured row.
7. **Hand it over as the full path.** Say the verdict in one line. Then open an arc for the records you may close, and raise the Needs you cards as `Q<n>` cards on its page. Publish nothing unless the developer asks.

## What a report's "current" is, the dashboard, and the repair loop

**A report's "current" is named, and one Test run page shows any run** (`RULE.DEVEX.WORKSPACE.715` · MUST · skill:spn-devex/report). *Current* is develop's head for what is being built, the newest release tag for what shipped, what each environment runs for what is running, and another branch's head only on that branch's own run pages. Every page says which: *being built* is develop's head, on the repository's Progress report and dashboard; *shipped* is the newest release tag on main, beside develop with how many commits develop is ahead; *running* is what is deployed in each environment, on each environment tab of Compass; and any other branch's head shows only on its own run pages and the pull request's pipeline output, never on a dashboard. A behaviour is proven at a commit when its key matches a verdict wherever it was made, which `report refresh` computes and never runs (`RULE.DEVEX.WORKSPACE.716` · MUST · skill:spn-devex/report).

**A repository has a dashboard, and Standards is only a section of it** (`RULE.DEVEX.WORKSPACE.717` · MUST · skill:spn-devex/report). It stands at `/repos/<repo>/` and shows the repository's stamp, its release check, one tile for each report, its latest three runs and its delivery figures. Its tiles sit in two sections, the work and **Standards**: the Setup, Code and Docs tiles. Standards groups and is no report: it has no page, and each of the four reports keeps its own page at `/repos/<repo>/progress`, `/repos/<repo>/setup`, `/repos/<repo>/code` and `/repos/<repo>/docs`, and the Test run page stands at `/repos/<repo>/run?run=<id>`. A code is never renamed or reused, so a link to a dashboard or a report keeps working as names change.

**Setup, Code and Docs are also your repair list, and their target is no finding** (`RULE.DEVEX.WORKSPACE.718` · MUST · skill:spn-devex/report). Each finding names its fix and the command that checks it again. Repair what a rule lets you close, run that command, and refresh the report when the developer has asked for it, until the report is green. A finding you may not close goes to the developer as a question card, and it stays on the page until it is decided.

## Bring the numbers of an existing page current

**`spn-devex report refresh check|write [--repo <repo>]` measures the repos of the workspace's products and appends the run to the workspace's data.** Run it from the workspace repo; anywhere else it refuses and names the workspace. Run it when a developer asks for the reports to be brought current, and before writing a report page (`RULE.DEVEX.WORKSPACE.212` · MUST · check:doc-check). A release, a close or a finished run is not a reason to run it.

- **What it reads**: the product map, the Repository column of each product page's `## Realized by` table under `docs/02-constructs/01-products/`, the first row being the lead repo. With `--repo` it measures that repo alone.
- **What it appends**: one `SPArtifactReportRun` JSON line per family, and one audit line (who ran it, when, which repos), into the workspace's insights data: the run lines are the insights dataset's LOG layout, committed append-only (`RULE.DEVEX.FUNCTION.119` · MUST · skill:spn-devex/report). `check` prints those lines and writes nothing.
- **What it never does**: write a page, or write a number into a note. A record holding anything but a rule, a location and a severity is refused. A run that stopped is `partial: true`.
- **A family it cannot measure yet** (today setup, code and docs, and a repo that owes no progress report) is listed in the line's `skipped`, never guessed. Read those by the steps above; the run line stays the place the build reads.
- **What it leaves to you**: every sentence of every page.
- **A page draws no stale notice**: the evidence names the day each repository was measured, and only a run from the default branch or a release, taken from a clean tree, feeds a dashboard; any other run shows only on its own report page, labelled with the reason (`RULE.DEVEX.WORKSPACE.705` · MUST · skill:spn-devex/report).

## What this skill never does

- **Never write a report page, and never a number into a page or a note.** The agent writes records in the workspace's insights dataset. A finding that belongs in a standard is a decision entry someone else makes.
- **Never generate on a schedule or a hunch.** On request only.
- **Never leave two live copies of one type.** The report is replaced in place.
- **Never fix what it finds.** The arc and the cards do that, after the report.
- **Never soften a result.** A repository that fails its own standards is reported as failing, with the specific records.
- **Never publish unless asked.**

## The rules this step holds

<!-- Generated by the plugins build from `spn-devex/src/refs/rules.json`. Change the book, never these lines. -->

- **A lens's sweep is a report over the whole, for drift that no single change shows. It runs before a major release or when a lead asks where things stand, never on every change** (`RULE.DEVEX.AGENT.101` · MUST · skill:spn-devex/report)
- **A measure is read only from a named source, and each source states when it lands** (`RULE.DEVEX.FUNCTION.110` · MUST · skill:spn-devex/report)
- **After a change ships, the agent reads back each measure the change was for against the product's goals, through the `report` skill, and raises one card for each miss, a miss being a reading past a target or past a goal's wrong-if** (`RULE.DEVEX.FUNCTION.111` · MUST · skill:spn-devex/report)
- **Measure owns none of the targets, what a source emits, the measure vocabulary, user-facing dashboards or the fixing of an outage** (`RULE.DEVEX.FUNCTION.112` · MUST · skill:spn-devex/report)
- **`report refresh` runs from the workspace and appends one run line for each report type of each repository** (`RULE.DEVEX.FUNCTION.118` · MUST · skill:spn-devex/report)
- **A run line is committed in the private workspace repository, append-only, and each run adds an audit line** (`RULE.DEVEX.FUNCTION.119` · MUST · skill:spn-devex/report)
- **Freshness is by commit, and a page shows it as a measured date** (`RULE.DEVEX.FUNCTION.120` · MUST · skill:spn-devex/report)
- **A goal sits at a product or a function, never at a team or a person, and a KPI has one owner and sits in at most one goal in a period** (`RULE.DEVEX.FUNCTION.121` · MUST · skill:spn-devex/report)
- **Every report source is a dated series, and each metric states how it rolls up** (`RULE.DEVEX.FUNCTION.122` · MUST · skill:spn-devex/report)
- **The time ledger records how long each command took and in which stage, and a report reads it** (`RULE.DEVEX.FUNCTION.123` · MUST · skill:spn-devex/report)
- **A command that runs a test is recorded with the stage Test, whatever stage the window is in** (`RULE.DEVEX.FUNCTION.125` · MUST · skill:spn-devex/report)
- **The KPI readings a refresh derives, such as releases, rework and the proving share, sit in the work source as one row for each day and value** (`RULE.DEVEX.FUNCTION.126` · MUST · skill:spn-devex/report)
- **Every figure on the workspace Insights site is answered from a recorded file, collected by `report refresh`, built, published and then only read** (`RULE.DEVEX.FUNCTION.127` · MUST · skill:spn-devex/report)
- **A KPI names its collector when it is written: the source, the interval and the audience** (`RULE.DEVEX.FUNCTION.137` · MUST · skill:spn-devex/report)
- **Every reading carries its audience: `INTERNAL`, `PARTNER` or `VISITOR`** (`RULE.DEVEX.FUNCTION.138` · MUST · skill:spn-devex/report)
- **Measuring is sized before it is added** (`RULE.DEVEX.FUNCTION.139` · MUST · skill:spn-devex/report)
- **Anything shipped to others carries its standards and its trust frameworks, and a framework reads *supported* only when its control-map rows are met with a case** (`RULE.DEVEX.FUNCTION.140` · MUST · skill:spn-devex/report)
- **Performance and accessibility are compared with a budget at a real release only** (`RULE.DEVEX.FUNCTION.141` · MUST · skill:spn-devex/report)
- **A local build is never a release** (`RULE.DEVEX.FUNCTION.142` · MUST · skill:spn-devex/report)
- **The Agent stewards artifacts and never manufactures them** (`RULE.DEVEX.WORKSPACE.104` · MUST · skill:spn-devex/report)
- **A report says where a repository stands at one moment, for two readers** (`RULE.DEVEX.WORKSPACE.149` · MUST · skill:spn-devex/report)
- **The header names the report and says when its numbers were true** (`RULE.DEVEX.WORKSPACE.192` · MUST · skill:spn-devex/report)
- **One item per file inside a group** (`RULE.DEVEX.WORKSPACE.208` · MUST · skill:spn-devex/report)
- **Every number is measured, never estimated** (`RULE.DEVEX.WORKSPACE.405` · MUST · skill:spn-devex/report)
- **A report has five sections, always in this order** (`RULE.DEVEX.WORKSPACE.406` · MUST · skill:spn-devex/report)
- **Findings holds the facts, one axis per table, and its tables run in one order** (`RULE.DEVEX.WORKSPACE.407` · MUST · skill:spn-devex/report)
- **A name cell in Findings has two levels, never three** (`RULE.DEVEX.WORKSPACE.408` · MUST · skill:spn-devex/report)
- **Tables with the same columns have the same widths** (`RULE.DEVEX.WORKSPACE.409` · MUST · skill:spn-devex/report)
- **Records are list items, never a table** (`RULE.DEVEX.WORKSPACE.410` · MUST · skill:spn-devex/report)
- **Recommendations is three groups, by who decides** (`RULE.DEVEX.WORKSPACE.411` · MUST · skill:spn-devex/report)
- **Every record and every recommendation says who decides it** (`RULE.DEVEX.WORKSPACE.412` · MUST · skill:spn-devex/report)
- **A report is read by developers and leaders who have not learned this book's words, so it uses plain ones** (`RULE.DEVEX.WORKSPACE.413` · MUST · skill:spn-devex/report)
- **A `MANUAL` row counts in none of the numbers** (`RULE.DEVEX.WORKSPACE.415` · MUST · skill:spn-devex/report)
- **The Setup report is about setup only** (`RULE.DEVEX.WORKSPACE.416` · MUST · skill:spn-devex/report)
- **A section that holds only a table or a code block is drawn flush, and the fix is made for the whole kind** (`RULE.DEVEX.WORKSPACE.438` · MUST · skill:spn-devex/report)
- **A written page of an artifact site has a Markdown template, which the agent reads before it writes the page file** (`RULE.DEVEX.WORKSPACE.621` · MUST · skill:spn-devex/report)
- **Every report of every repository is a page of the workspace's Insights site, and no repository keeps its own Insights site** (`RULE.DEVEX.WORKSPACE.639` · MUST · skill:spn-devex/report)
- **A page is answered from raw rows, and a repository whose head has moved shows it** (`RULE.DEVEX.WORKSPACE.640` · MUST · skill:spn-devex/report)
- **A report page and a dashboard page are analytics pages** (`RULE.DEVEX.WORKSPACE.641` · MUST · skill:spn-devex/report)
- **A report runs when somebody asks for it, and each run is stamped. Only a run from the default branch or a release, taken from a clean tree, feeds a dashboard, and every page shows its stamp** (`RULE.DEVEX.WORKSPACE.642` · MUST · skill:spn-devex/report)
- **A reading is derived, and the record kept is the run** (`RULE.DEVEX.WORKSPACE.643` · MUST · skill:spn-devex/report)
- **A home holds doors only** (`RULE.DEVEX.WORKSPACE.644` · MUST · skill:spn-devex/report)
- **A reports page draws its work from what the work was aimed at, and says its date once** (`RULE.DEVEX.WORKSPACE.669` · MUST · skill:spn-devex/report)
- **Each dashboard covers the goals its node holds** (`RULE.DEVEX.WORKSPACE.702` · MUST · skill:spn-devex/report)
- **No goal is typed into a page, and the build draws goals from the records** (`RULE.DEVEX.WORKSPACE.704` · MUST · skill:spn-devex/report)
- **"Current" on a report is one of four things, and every page says which** (`RULE.DEVEX.WORKSPACE.715` · MUST · skill:spn-devex/report)
- **The Progress report names how each behaviour was proven, and one Test run page shows any run** (`RULE.DEVEX.WORKSPACE.716` · MUST · skill:spn-devex/report)
- **A repository has a dashboard, and Standards is only a section of it** (`RULE.DEVEX.WORKSPACE.717` · MUST · skill:spn-devex/report)
- **Setup, Code and Docs are also the agent's repair list, and their target is no finding** (`RULE.DEVEX.WORKSPACE.718` · MUST · skill:spn-devex/report)
- **Each dashboard type has its own sections, and a section that is neither Goals, Work nor evidence has no place on it** (`RULE.DEVEX.WORKSPACE.769` · MUST · skill:spn-devex/report)
- **A measure whose source has not landed reads "not measured yet" and raises no card, as [RULE.DEVEX.FUNCTION.110](../../../01-devex/01-lifecycle/06-measure.md#every-measure-names-its-source) says** (`RULE.SUPPORT.ANALYTICS.022` · MUST · skill:spn-devex/report)
- **An organisation defines every KPI once, in one catalogue** (`RULE.SUPPORT.ANALYTICS.037` · MUST · skill:spn-devex/report)
- **A reading is graded against the current bands, and a change of counting shows as a break** (`RULE.SUPPORT.ANALYTICS.038` · MUST · skill:spn-devex/report)
- **A source code names its family, and REPO, NODE and TEAM are dimensions** (`RULE.SUPPORT.ANALYTICS.039` · MUST · skill:spn-devex/report)
- **A KPI's catalogue entry names its collector: the `source` it reads, the `interval` it is read on and the `audience` its readings describe, and a measure with a performance or accessibility budget states the `budget` there** (`RULE.SUPPORT.ANALYTICS.042` · MUST · skill:spn-devex/report)
- **A run's detail stays outside git, and the dataset keeps only its summary** (`RULE.SUPPORT.APPS.370` · MUST · skill:spn-devex/report)
