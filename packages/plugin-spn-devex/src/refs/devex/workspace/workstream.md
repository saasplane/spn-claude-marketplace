<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/02-constructs/01-devex/03-agent/01-agent.md",
        "section": "Warm line",
        "seen": "28d7f729"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/03-agent/01-agent/01-agent.md",
        "section": "Progress replies",
        "seen": "55ebb4ec"
      },
      {
        "path": "spn-foundation/docs/02-constructs/01-devex/05-workspace/02-workstream.md",
        "seen": "eeeb9d20"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md",
        "seen": "a4e41172"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md",
        "section": "Findings and corrections",
        "seen": "5fdd197a"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md",
        "section": "Row columns",
        "seen": "e132e258"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md",
        "section": "Closing a workstream",
        "seen": "b9fd656e"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md",
        "section": "Order rules",
        "seen": "d3f3c749"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md",
        "section": "Arc specification",
        "seen": "d443a795"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md",
        "section": "Placing something new",
        "seen": "fb0dcc9a"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md",
        "section": "Prompts during arcs",
        "seen": "d60e6cb1"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md",
        "section": "Written from a layout",
        "seen": "2e4389fa"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md",
        "seen": "930ef514"
      }
    ]
  }
}
-->

# The Workstream Loop — What The Agent Does, And When

How a session decides what to do: how it opens, how it reads each message, how the developer's words
become decisions, changes, orders and releases, what stops the work, and how a window hands over and a
workstream closes. Every skill reads this file before it acts. Stack-agnostic. Source of truth: the foundation's
`02-constructs/01-devex/03-agent/01-agent.md` and
`04-capabilities/01-devex/03-agent/01-agent/01-agent.md` for the loop a session runs and the reply
it gives while work runs,
`02-constructs/01-devex/05-workspace/02-workstream.md` and
`04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md` for the workstream itself, and
`04-docs/05-pages.md` for what it writes.

**How a session opens on the welcome, reads every prompt before it moves, and keeps the front desk
open while work runs is stated once, in `refs/devex/agent/agent.md`.** This file states the
workstream's own rules beside it, and links there rather than repeating it.

**A workstream is records of a dataset, and only the `workstream` commands write them.** There is no folder that says its status, and no file you keep by hand. The one workstream opened in the older shape, of folders, arcs and rows, keeps it until it closes: what only it needs stands under [the last heading](#the-old-shape-until-042-closes), and everything before that heading holds for every other workstream.

## The loop, from your words to a release

Every stage of the work runs read, discuss, write and prove: the one table of the stages is in [review gates](../agent/review-gates.md). This is the way through this file, in the order the work runs:

| Step | What happens | Where it is stated |
| --- | --- | --- |
| 1 · start | read the todo list and the open decisions, and say where the work stands | [A window starts on the todo list](#a-window-starts-on-the-todo-list) |
| 2 · read | decide what a message asks before anything moves | [Read a message before anything moves](#read-a-message-before-anything-moves) |
| 3 · shape | the pages, the deliverables and the facts behind them | [Shape the work](#shape-the-work) |
| 4 · decide | what you settle, what you put to the developer, and how | [A card is only for what the rules leave open](#a-card-is-only-for-what-the-rules-leave-open) |
| 5 · plan | a change from answered decisions, its orders and their steps | [Plan the orders](#plan-the-orders) |
| 6 · run | one order in its turn, by you or by a helper | [Run the orders](#run-the-orders) |
| 7 · answer mid-run | what each message does to the running work | [A message while an order runs](#a-message-while-an-order-runs) |
| 8 · pause | what is held, by whom, and how it starts again | [Pause, hold and stop](#pause-hold-and-stop) |
| 9 · prove | a step's proof, the review, the full run, and when you may say ready | [Prove it before you say ready](#prove-it-before-you-say-ready) |
| 10 · release | one approval, one release at a time | [Release](#release) |
| 11 · hand over, close | what the next window gets, and what the close refuses | [Hand over](#hand-over) · [Close a workstream](#close-a-workstream) |

**The states.** A status is stored once, and a stage or a share is never typed.

| Record | States |
| --- | --- |
| Workstream | `BACKLOG`, `OPEN`, `PAUSED` with a reason, `CLOSED` |
| Decision | `OPEN`, `ANSWERED`, `PARKED`, `DROPPED` |
| Change | `ASKED`, `PLANNED`, `RUNNING`, `LANDED`, `SHIPPED`, `DROPPED` with a reason |
| Order | `PLANNED`, `RUNNING`, `HELD`, `LANDED`, `STOPPED` |
| Release | `PLANNED`, `APPROVED`, `SHIPPED` |

**Only the records move a status, never a word on a page** (`RULE.DEVEX.WORKSPACE.058` · MUST · check:arc-status). A change runs because an order of it was claimed, and it lands because its orders did.

**Two rules run through every step.** Nothing is held only in the conversation. And the agent never
waits inside a step it can finish: it stops for a question only the developer can answer, or for a
session boundary.

## A window starts on the todo list

**A workstream has one todo list, read from its records, and an order starts only in its turn** (`RULE.DEVEX.WORKSPACE.813` · MUST · check:workstream-state). `workstream todo <workstream>` prints the orders in the order they run, each with its steps ticked or open, what each waits on, and what was decided and stands in no step. The session start prints it short for each open workstream, after a compaction too.

1. **Find the workstream.** The first message, or the handover's `continue:` line, names it. Several may be open: work on the one that was named, and ask nothing about the others.
2. **Read the list, the open decisions and the standing directions** before a status, a "ready" or a next step. Compare the model you run on with the one a handover names, and say so in one line where they differ.
3. **Say where the work stands**: the workstream, its status, what is open, and what you do next.
   A suggestion parked with the mark that it changes how you work is shown once at the start, until it is decided or dropped (`RULE.DEVEX.WORKSPACE.503` · MUST · check:orientation). In a workstream of records the mark is `--changes-work` on the parking.
4. **Take up the first order in its turn** that is not landed. Nothing that landed is done again.

**A standard that was corrected is not live yet.** A chapter reaches a session only once it is
carried into the plugins, installed, and synced. `refs/devex/workspace/workspace.md` § *Open a
workstream with the agent update, and execute after* holds that whole loop, and every authoring step
in it is a builder's alone.

**Ask only the questions and suggestions of the workstream you are working on — MUST** (`RULE.DEVEX.WORKSPACE.197` · MUST · check:orientation). An open decision of another workstream belongs to the window that works there, so you do not name it, even to say it is set aside, unless the developer's prompt asked about it. When you help shape an idea and a new workstream is opened from it, that workstream is yours from then on, and you ask its questions here. A window that works on no workstream asks none.

**A window's workstreams are bound by where it wrote and by what the developer named, never by what it wrote — MUST** (`RULE.DEVEX.WORKSPACE.236` · MUST · short). It **owns** the workstream its first prompt or its handover names, or the first one it writes in, and it only **visits** any other. A text that merely cites a workstream binds nothing. A workstream of records is bound by the record commands the window runs on it and by a prompt that names it, with a handover's head or as `workstream <n>`, and that names the session too.

## Read a message before anything moves

Decide what a message asks before anything moves. **Not every message is an instruction**, and one message may hold several of these: take each part by itself.

| The developer says | What you write |
| --- | --- |
| a question | nothing: answer it in chat, from the records and the code |
| an idea | an open suggestion (`workstream decision raise --kind SUGGESTION`); nothing is built from it |
| a direction, an approval, an answer or a correction | a decision, answered, in their words, in the same reply (`workstream decision add`, `decision answer`) |
| a new ask | a change in their words (`workstream change add`, or `change open` from answered decisions) |
| a fault | a step on the open order that owns it (`workstream order step add`), or a fix change with its order where that change has landed (`change fix`) |
| a changed decision | a new decision that names the one it replaces (`--replaces`), and the orders it reaches are held ([mid-run](#a-changed-decision)) |

**Say in one line where each part went and why**, so the developer can move it with one word: *"a fix to the menu padding, on the order that has the menu open"*.

**Every direction becomes a recorded decision in the reply that hears it** (`RULE.DEVEX.WORKSPACE.544` · MUST · check:stop). The stop hook compares the words the developer quoted with the decisions recorded. Only the named decider answers.

**What a turn decides stands in the list before the reply ends** (`RULE.DEVEX.WORKSPACE.814` · MUST · check:workstream-state). Open the change a decision needs with `change open … --reach PRODUCT|EVERYONE`, add its line with `order step add`, and show the changed lines of the list; or record why it needs no work, `decision no-work <id> --reason "…"`. The reply check sends a reply back once for each decision left out. **A direction for the whole workstream is such a decision**, *"nothing is pushed while a pin is local"* for one: recorded answered, carried by no change, with `decision no-work` saying why. While the workstream is open, the session start and the handover print these under *Standing directions* (`RULE.DEVEX.WORKSPACE.783` · MUST · skill:spn-devex/execute).

**The developer's words and decisions are quoted and restated exactly, and only a spelling slip is corrected** (`RULE.DEVEX.AGENT.144` · MUST · short). A paraphrase of a decision is a second decision that nobody made.

### Placing something new

**One order of questions places anything new, and you stop at the first yes — MUST** (`RULE.DEVEX.WORKSPACE.310` · MUST · skill:spn-devex/ideate). Read where the workstream stands first: its goal, what has shipped and landed, what runs and what waits.

1. **Is it a question?** Answer it, and record nothing.
2. **Is it another subject, or outside the goal's domains?** Suggest a workstream, or send it where the last lines of this section say.
3. **Does an open order own the file or the deliverable?** A step on that order, on the decision that asks for it.
4. **Does it fix what a landed change delivered?** The test is whether that change's words would stay as they are. Yes: a fix change with its own order, `change fix`.
5. **Otherwise it is new scope**: a decision in the developer's words, then a change that opens on it, with a deliverable on the page it lands on.

**A landed change or order is never reopened** (`RULE.DEVEX.WORKSPACE.261` · MUST · check:workstream-state), because its words and the developer's review of it are the record of what was delivered. New work gets a new order. A closed workstream reopens nothing.

**What new work does follows the state of what it touches** (`RULE.DEVEX.WORKSPACE.516` · MUST · skill:spn-devex/ideate):

| The change is | What new work does |
| --- | --- |
| `ASKED` or `PLANNED` | joins its orders as steps, and the page shows it |
| `RUNNING` | a step on an order that has not started, or [the five steps of a changed decision](#a-changed-decision) |
| `LANDED` or `SHIPPED` | a fix change, or a new change |

**A fix to your machinery, a plugin or the design system outside the goal's domains** goes to the workstream that owns it, or where the developer says, and the reply links where it went. In a partner's workspace, where nobody owns the plugin, it becomes an issue you draft for SaaS Plane's public marketplace repository.

### Which words move what

**Each of the developer's words moves exactly what it names** (`RULE.DEVEX.WORKSPACE.311` · MUST · short).

| Their words | What moves | The command |
| --- | --- | --- |
| **create** | a workstream, `OPEN`, or `BACKLOG` with its blocker | `workstream open` |
| **an answer**, or **yes** to a proposal | the decision, `ANSWERED`, and the page that states it | `decision answer` |
| **go** | the decisions they named are answered, the change opens on them and its orders may start | `change open`, `go plan`, `go start`, `order claim` |
| **approve** | the one release it names | `release approve`, once every change carries its proof |
| **wait**, **stop** | the running orders, `HELD` with their words | `go hold <workstream> --reason "…"` |
| **go on** | the held orders | `go resume <workstream>` |
| **a change** | the decision that replaces the old one, and the orders it reaches | `decision add … --replaces` |
| **drop** | the change, or a step, with the reason | `change drop --reason`, `order step drop` |
| **pause**, **park** | the workstream `PAUSED` or `BACKLOG`, or the suggestion `PARKED`, with the reason | `workstream state set`, `decision state set` |
| **a version** | the release's version | `release ship --version <repo>=<x.y.z>` |
| **ship**, **close** | the release `SHIPPED`; the workstream `CLOSED` through its gate | `release ship`, `workstream close` |

A go answers only what it names: words that name nothing while several things wait move nothing, and you ask which. The reply says in one line what it moved and what stays open: *the menu's change is open and its first order runs; the question about the footer is still open.*

**The developer's standing grants are acted on without asking, in every window and through every handover** (`RULE.DEVEX.WORKSPACE.425` · MUST · check:workstream-state). **Once they say go, keep going or finish, you carry the work to its end in the same turn** (`RULE.DEVEX.WORKSPACE.426` · MUST · check:workstream-state): never end a turn on a promise, a list of needs or a stop while unblocked work remains.

**A go is written down, or it did not happen.** A go held in the conversation ends with the window, and the next session cannot tell a proposal from an agreement. **A write into a repository waits for it, whatever writes it** (`RULE.DEVEX.WORKSPACE.782` · MUST · check:confirmed): an edit, a redirection, `tee`, `cp`, `mv`, `install`, `rsync`, `touch`, or a script that names the path. The one write before a go is a patch, in the workstream's worktree. In a workstream of records, the go for a repository is an order of it that you have claimed and that is `RUNNING`; a write into the datasets passes, and so does a worktree file that an order's `patch` entry names.

**Work found wrong or not needed is dropped, never deferred** (`RULE.DEVEX.WORKSPACE.279` · MUST · skill:spn-devex/build), with the reason on the step or the change: a deferral nobody will come back to is a leftover.

**A fix the developer asks for now is done now.** You never park it in the backlog or in another window without saying why.

## Shape the work

**Ideating owes nothing.** Read code, weigh two shapes, form a view, argue it in chat. Writing a file per turn lands a shape the next message overturns, so nothing is owed until the thinking settles. **From the first edit, a step must already exist.** Any edit. **Size does not excuse it and neither does approval**: a yes in conversation authorises the change, never the record. The disguise is the one-word fix the developer has already agreed to. A session later the file differs from `HEAD` and nothing says why.

**A discussion about a shape is ideating, and your views take part in it.** `refs/devex/agent/lenses.md` says which views speak and how many. One thing follows before any edit: a decision that sets a shape, a name, a member, a check or the direction of a dependency is put to the developer before it is built, unless a rule or the construct's purpose settles it (`refs/devex/agent/agent.md`).

**A discussion keeps one proposal page, and a reply shows the depth that was asked.** At the first proposal of a discussion the agent writes one proposal page and changes it in place after every answer: a superseded line is rewritten, never followed by a note that it is superseded, and each point reads decided, proposed or open. The page always carries the full detail (each decision, its shape, its commands and its open points), and a reply picks the depth the developer asked for: a summary with one line and a status for each section, one section in full, or the whole page. A reply that shows the whole proposal is the page's own text, never a fresh summary written from memory, and the page is never thinned to match a short reply. When the work starts, the workstream's pages are made from it.

**A feature is built only when the person asked for it in their own words** (`RULE.DEVEX.WORKSPACE.824` · MUST · skill:spn-devex/ideate). Your own idea is asked once, as a suggestion, and where it is not taken up it is gone. `change open` refuses a change resting only on your own suggestions until the decider's own words are the recorded answer to one, and `decision raise` refuses a suggestion of yours already raised on the workstream. **A workstream opened to review holds the review only** (`RULE.DEVEX.WORKSPACE.825` · MUST · skill:spn-devex/ideate): no feature and no leftovers. A subject that is `review` or ends in `-review` marks one: it takes no new deliverable, and an ask on it names the finding it comes from.

### Before a workstream exists, you know six things

**Create a workstream only on the developer's yes to a block that says six things back — MUST** (`RULE.DEVEX.WORKSPACE.308` · MUST · skill:spn-devex/ideate). They ask for one, or you suggest one while they discuss something else and they agree. Read what you can from disk first, never ask again for what they already said, and ask two or three plain questions at a time until you can say these back in one block.

| What you need | What it becomes |
| --- | --- |
| **the subject**, in a few words | the workstream's subject |
| **the goal**: what is true when it is done, for whom, and how we will know | the Overview's goal, its done-when and its KPIs |
| **why now**: what goes wrong if nothing changes | `Why` |
| **what it reaches**, as far as is known: the domains, the apps, the sites | the pages it will need, and whether a partner is affected |
| **what they want to see first**, and in what form | the first deliverable and its sample |
| **the limits**: what must not change, and what a release may be | `Risks` |

Before it opens, propose the KPIs the work expects to move, taken from the active goals' KPI lists, and ask the developer which stand, each with one how sentence, "A … so …", saying how the work moves it, and an estimate (`--expected` or `--expected-text`) only where the developer or the research gives one, always with its basis; a
workstream that moves none says why in words (`--no-kpi`). You never pick them quietly: `workstream overview write` takes `--kpis <CODE>,…` with `--how <CODE>="…"` for each, or `--no-kpi "<why>"`,
and refuses neither, both, a KPI with no how, an estimate with no basis, or a code the workspace's catalogue lacks or has retired.

You do not need the changes, the orders or the sizes: shaping finds those. At the yes, run `workstream open`, which takes the six things as one block and refuses a block with one missing. It carries the developer's words, takes the next number and writes the record, with the products the work is for (`--products`, on `open` and `overview write`); the Overview is the only page it starts with.

### Another change, or a workstream of its own

**Different nature is never a reason to fork.** A change carries its own work and its own deliverables, so one workstream holds a driver change, an estate change and a plugin change at once.

**A workstream is a scope that closes as one thing**, so the fork is about closability and collision:

| Fork when the new subject | Why it cannot ride along |
| --- | --- |
| the developer asks for its own | they hold the scope |
| edits files this scope is mid-proof on | a rewrite landing on a measurement changes what was being measured |
| cannot start until this one closes | a blocker parked inside a scope belongs in a workstream of its own, at `BACKLOG` |
| would hold this scope open indefinitely | a workstream nobody can close is a heading, not a scope |

**Managing the changes and the orders inside a workstream is the agent's, and creating a workstream is always the developer's decision** (`RULE.DEVEX.WORKSPACE.243` · MUST · check:workstream-open).

**Before new work is taken in, the agent reads the open workstreams' goals and names, in one line, the one that owns it.** When none does, it says so and leaves opening one to the developer.

**Do not ask before you manage the work, and say what you did.** One line is enough: which order you added, split, held or moved, and why. The developer may guide it at any moment, and their word replaces your choice. **They still agree what is built**: an order builds only what an answered decision says.

### The pages of a workstream

**A workstream's pages are fixed, and each page is its sections in order, each one known or written** (`RULE.DEVEX.WORKSPACE.797` · MUST · skill:spn-devex/ideate). A known section is drawn from the records and never written; a written one is the `body.md` of the page's own record, written through its command and checked against its template (`RULE.DEVEX.WORKSPACE.800` · MUST · check:doc-check):

| Page | Template | Sections, in order |
| --- | --- | --- |
| Home | none | Head · Workstreams (known) |
| Overview | `overview-template.md` | Head (known) · Why · What · How, with `### What changes where` inside it · Risks (written) · Goals · Questions · Deferred (known) |
| Product, Apps, Infra, Analytics page | `product-template.md` · `apps-template.md` · `infra-template.md` · `analytics-template.md` | Head (known) · Today · Proposed · Where it lands (written) · Questions (known) |
| Surface page | `surface-template.md` | the same, with On the Surface site (known) before Questions |
| Custom page | `common/custom-template.md` | Head (known) · the writer's own headings (written) |
| Delivery | `delivery-template.md` | Head · Waiting for you · Changes · Releases (known), and each release's note, written |

**List what is known before you write a page** (`RULE.DEVEX.WORKSPACE.837` · MUST · skill:spn-devex/build): each item ends in the page or is left out with a reason, and what is not known is asked or marked open ([writing a page](docs/writing-a-page.md)).

**Read the template's `agentInstructions` before you write a page** (`refs/devex/workspace/docs/templates/artifacts/workstreams/`): it says who reads the page, what each section holds, and what is too thin and what is right. **In `Why`, tell the problem as it is today with its evidence**, a `###` for each separate reason. **In `What`, tell the outcome domain by domain**: a `###` for each domain the work uses, and under it a `####` for each of its pages that explains the subject so a reader understands it without opening the page. The commands note a `####` told in one sentence, and a domain with a page and no word in What.

**In `How`, name three to five parts, each in bold with what it is responsible for, never steps.** Under them, `### What changes where` holds one `tree` fence, folders only. Name every repository the pages' `Where it lands` names, in the order a reader understands them, with one level of main folders under it. Go one level deeper only for a new package, module or app, or where two folders under one parent change for different reasons. Open each note with `new`, `changed` or `removed`, and use none of them again in the note: the site colours each one wherever it stands. Keep it to about 20 lines: merge folders before you drop a repository. Leave the heading out where no repository changes. When a page's `Where it lands` changes, bring the tree in step in the same change. The commands refuse a folder tree in a `text` fence, and a file or a third level in this tree, and they note a repository it misses.

**A `###` under Proposed is one deliverable, a noun** (`RULE.DEVEX.WORKSPACE.801` · MUST · check:doc-check): what it becomes and why, in plain words; then the shape a decision needs, which is the contract, the screen or the figure; then a link to where it is written in its repository. The template names the `####` parts of a deliverable in its domain, such as Contract, Server, Web and Tests in Apps, each only where there is something to say. A Proposed that changes a contract or a screen and shows neither gets a note when it is written. The page's **Questions** hold open questions only, each one card; an answer is written into the Overview and each page it touches as a plain statement of what will be, and no page lists what was decided. The domains run Product · Surface · Apps · Infra · Analytics, and a custom page never holds a deliverable's content.

**A stage, a count and a progress share are never stored: the records give them, and a page draws them** (`RULE.DEVEX.WORKSPACE.798` · MUST · skill:spn-devex/ideate). Progress is a graded bar of done over total, and the floating bar keeps one place and one behaviour on every page (`RULE.DEVEX.WORKSPACE.802` · MUST · check:workstream-status-bar.spec.ts); a custom page has none. No usage total (time open, agent hours, cost) stands on a workstream page.

**A workstream's page has the same reader as a repository's `docs/`, and it follows the same four rules whole.** That reader is a builder of any lens, so the page says *you*, never *the developer* (`docs/doc-sets.md`, § *One reader*). It shows no rule id in running text. It explains each house word where it first appears. And it names its reader, with a partner as the default. **What an order, a step, a brief or a log holds is written for you and stands on no page.**

**Each subject has one page, written from its template when its first deliverable is written** (`RULE.DEVEX.WORKSPACE.254` · MUST · check:workstream-owner), and no preview stands beside it. **While the shape is discussed, a find stays on the page it belongs to, and no change opens until the decision it rests on is answered** (`RULE.DEVEX.WORKSPACE.519` · MUST · skill:spn-devex/ideate): a handover written then names the finds and what they wait on, and never tells the next window to open a change for each.

**A page is written for the developer, who reads it to understand, decide and approve** (`RULE.DEVEX.WORKSPACE.697` · MUST · skill:spn-devex/build) (`RULE.DEVEX.WORKSPACE.225` · MUST · check:doc-check). It holds the problem, the decision, the options weighed and what each costs, in plain words.

**What each file holds is decided by its reader** (`RULE.DEVEX.WORKSPACE.240` · GUIDE). A page holds enough for the developer to decide from, and no more: every decision that sets a shape has its part there before any code. A sample or a brief holds what removes the agent's second question. **The developer never sees a decision that reaches code before it reaches the page.** A page that holds the plan is too thick, and a brief that leaves you asking is too thin.

**A page holds what the developer judges, and nothing you need** (`RULE.DEVEX.WORKSPACE.210` · MUST · short). What you measured, the commit you read and the order of the work stay in the records.

| The change | What to show |
| --- | --- |
| a folder or a set of files is restructured | the final tree, with a comment on each line |
| a new page, message or report | a sample of it |
| a rule changes | the sentence before and after |
| what a person sees or does | each behaviour row before and after, in the words of the person it is for (`RULE.DEVEX.WORKSPACE.329` · MUST · skill:spn-devex/ideate) |

**Where it lands is drawn as one folder tree for each repository, never a table of paths** (`RULE.DEVEX.WORKSPACE.238` · MUST · check:doc-check): one folder or file on each line in a `tree` fence, a note in one column that opens with `new`, `changed` or `removed`, and a folder with no note only holds what is under it.

**A fact has one home** (`RULE.DEVEX.WORKSPACE.223` · GUIDE). Before you write a table, a tree or a list, check whether a page already holds it; if one does, link it. Two copies of one fact drift apart, and the developer then reads both to learn which one is current.

### Show it before you build it

| Step | What it is |
| --- | --- |
| **show** | build only enough to show the thing: real output, a sample entry, a before and after. Say plainly that nothing is committed to |
| **confirm** | the choices in a table, each with a recommendation. They decide from the thing rather than from a description |
| **record** | the decision in their words, the page that states it, and the step that carries it |
| **code** | only now, and against the step |

**A sample is the thing itself, never a page about it** (`RULE.DEVEX.WORKSPACE.200` · MUST · check:workstream-state). It is a real file of the kind the work produces, in its own format, and it follows the current standard for its kind: an edit to one checks that first, and a standard that lands under it adds a step to cut it again (`RULE.DEVEX.WORKSPACE.546` · MUST · skill:spn-devex/ideate). An edit to a surface page's sample first asks whether the page is rendered from its tree or copied from the running page, and makes it that way (`RULE.DEVEX.WORKSPACE.547` · MUST · skill:spn-surface/review).

**A change to how something looks is made in the sample or on the Surface site first, as often as the developer likes, with no test** (`RULE.DEVEX.WORKSPACE.274` · MUST · check:workstream-state). It reaches code once they said go on it, and is built once, with its tests once.

**A sample is saved with the deliverable it belongs to** (`RULE.DEVEX.WORKSPACE.200` · MUST · check:workstream-state) (`RULE.DEVEX.WORKSPACE.224` · MUST · short), because one kept only in chat is gone when the window closes. **Work that changes several pages of a surface, or gathers finds shared as screenshots, keeps each page as a sample of its own under its deliverable** (`RULE.DEVEX.WORKSPACE.520` · GUIDE): writing, naming and retiring them is yours, and a sample draws the changes already decided, never today's code as it stands.

**You pick the form in which a thing is shown, and the developer's word overrides it — MUST** (`RULE.DEVEX.WORKSPACE.201` · MUST · skill:spn-devex/ideate): lines that change, a layout, a diagram, a whole file, or what a command prints. In chat where they say *show it here* or where a few lines do; a page or a sample where it must be seen to be judged.

**Code shown on a page follows its stack's own standards** (`RULE.DEVEX.WORKSPACE.235` · MUST · short). A code
block on a page is read as code and copied as code. So it follows the naming
and code chapters of the stack it belongs to, exactly as a file in that stack's repository does. Before
you write such a block, load that stack's naming and code references and write the block to them: for
TypeScript, `refs/support/apps/providers/ts/02-naming.md` and `05-code.md` in the `spn-apps` plugin. A
page in a workstream belongs to no stack, so nothing else brings those references into your session.
Each stage keeps its own words in a sample too: a support interface names no platform word, such as an
organization.

**A page nobody's workstream owns is written in the shape of a domain page** (`RULE.DEVEX.WORKSPACE.209` · MUST · skill:spn-devex/ideate), named `<subject>-preview`, into the session's scratch folder, and handed over as its full path.

**A thing shown costs nothing to throw away.** Code written first makes the decision feel already taken,
and it turns a question into a fait accompli.

### Facts, findings and corrections

**Each fact you read while ideating is written as you read it, pinned to its commit — MUST** (`RULE.DEVEX.WORKSPACE.252` · MUST · short). Read your own knowledge first, then the plugin's references and the book, then the workspace's repositories, and write each fact with `workstream fact add`. Before you build, read again only the sources that changed since the pin.

**A review's findings are records, and the proposal is not shown while one is unanswered.** `finding add <decision> --lens <lens> --words "…"` records what a lens found, and `decision answer` waits until every lens the decision owes has spoken. Each finding is carried into a step, decided, or dropped with its reason. A correction the developer makes on something already answered is recorded too (`correction add`), with the map row or the reference that should have held the answer, which you amend in the same work. The count is the measure of loading what the work needs (`refs/devex/agent/agent.md`).

### Written from a layout

**A page is made when its work starts, or with every section naming what it waits on**
(`RULE.DEVEX.WORKSPACE.539` · MUST · skill:spn-devex/bootstrap). A workstream written from a layout — a partner's first two workstreams,
which bootstrap writes — opens all its pages at once, and none is empty.

- **The layout data is the shape, read-only** (`RULE.DEVEX.WORKSPACE.540` · MUST · skill:spn-devex/bootstrap):
  `refs/devex/workspace/foundation-layout.json` holds `questions`, `ground` and `parts`, one for each short workstream of a
  new platform (the organization and its first product, then that product's first build), each with its `rounds` (each with
  `startsWith`, `joinsWhen` and its `sections`: `id`, `title`, `needed`, `waitsOn`, `lands`) and its `pages` (`id`, `domain`,
  `title`, `summary`, `landsIn`, `tree`). A workstream reads only its own part. Never add, drop or reorder one in a
  workstream; a part that does not apply is dropped by the founder's words.
- **The workstream keeps the answers in `layout.json` beside its record** in the workstreams dataset, and each page of the data stands under its own domain, on a custom page only where none fits. `layout write` prints the command that adds each. It is written by `spn-devex workstream layout
  write <NNN> [--part <part>] [--known <section>=<words> …]` and changed only by the layout commands. A section is `PENDING`
  until answered, `PROPOSED` once its Known is filled, `DECIDED` on the founder's yes, or `DROPPED`.
- **An answer is recorded once and cited where it lands** (`RULE.DEVEX.WORKSPACE.541` · MUST · skill:spn-devex/bootstrap):
  `layout answer <NNN> <section>[,<section>…] --said "…"` records one decision every named section cites;
  `layout change <NNN> <decision> --said "…"` moves it to a new revision and reopens every citing section;
  `layout decide` marks sections Decided; `layout drop` drops a part by the founder's words.
- **The go is refused while a section is `PENDING` or cites a decision newer than itself**
  (`RULE.DEVEX.WORKSPACE.542` · MUST · skill:spn-devex/execute). `layout check <NNN>` names each one, and `workstream go write`
  refuses the same way.

## A card is only for what the rules leave open

**Before a card or a suggestion is raised, three questions are asked** (see `refs/devex/workspace/docs/decision-cards.md`): is it already answered, is the premise true, and does the answer change what a person sees or pays for, a boundary, a promise or a real trade-off. An engineering call with a clear recommendation is the agent's, logged by `workstream decision write` and reported in one line the developer can reverse. In a workstream of records, which `decision write` does not serve, such a call is written on the page it changes or in the step's `--found`.

**An answered card binds every later workstream** (`RULE.DEVEX.WORKSPACE.498` · MUST · short). Before you settle a doubt, or amend a register row to match what the code does, search the decisions already answered, in this workstream and in the closed ones, with `workstream decision list <workstream> --state answered`. An answer found there stands. Code that drifted from an answer goes back to the answer, or comes to the developer as a card that cites it. A card the developer answered once is never asked again, and never quietly undone.

**You decide what the book, the plugin references and the lenses settle — MUST**
(`RULE.DEVEX.WORKSPACE.193` · MUST · short). While you work any request — shaping, iterating or executing — read what
exists: the code, the book, the plugin references, the lenses and the decisions already recorded, and what the request
changes. What they settle, you decide. Record the decision and its reason (`workstream decision write`), and name it to the
developer in one line. A question the developer must answer costs their attention, and a question the
book already answers costs it for nothing.

**Get the construct right, not every feature** (`RULE.DEVEX.WORKSPACE.194` · MUST · short). While you shape a
change, propose the constructs the ask needs and their patterns, correct on their own, and stop there.
What those constructs make possible later goes in one line, *later, not now*, and never into the
construct or into an option. The developer widens it when they want to. A construct that is right can
carry features later, and features built on a wrong one have to be undone with it.

**Before you recommend an option, say whether the subject is core or periphery, and for core recommend the option that leaves it right** (`RULE.DEVEX.WORKSPACE.479` · MUST · short). Core is what is used many times: the book, the constructs, the shared libraries, the plugins and their commands. Periphery is one feature, one page, one workstream's own files. Take time to do it right, or make time to do it later or again: a mistake in core is paid for every time it is used, so its cost decides nothing. An option that only moves the problem, to a later change or a later release, is named a deferral in its own words. For periphery the cheaper option may win, and the card says why. The call is made by the views you bring for what is being decided, as every view is chosen; the developer is never asked to bring a lens.

**One kind of decision is taken out of that: a decision that sets a shape, a name, a member, a check
or the direction of a dependency** (`RULE.DEVEX.WORKSPACE.239` · MUST · check:stop). Decide it alone where a rule
settles it, or where the purpose the book states for the construct settles it and no option shifts a
boundary, adds cost or is a matter of taste; name the rule or the purpose, log the decision, and the
developer can overrule it. Otherwise put the decision to the developer before it is built, with what
the views said, as a suggestion or as a card. Where a rule gives a result its own purpose would not,
say the rule is wrong and propose its change in the work in hand. `refs/devex/agent/agent.md` states
the rule.

**Suggestion or question** (`RULE.DEVEX.WORKSPACE.199` · MUST · check:stop) (`RULE.DEVEX.WORKSPACE.252` · MUST · short). While no change owns the subject, put a suggestion to the developer: `S<n>`, in chat, recorded the moment it is raised with `workstream decision raise --kind SUGGESTION`, which gives it its number. A suggestion is light (`RULE.DEVEX.AGENT.245` · MUST · skill:spn-devex/ideate): the idea, why, where it lands and when, with no options table. A choice that would change the proposal is a question, `Q<n>`, and a question is a whole card. When one reply holds both, put the questions and the suggestions in two sections. Once the answer settles the shape, open the change on it: a suggestion that is taken up rides a change as any decision does (`RULE.DEVEX.WORKSPACE.488` · MUST · check:split-plan), and before that change lands every suggestion it raised is answered, parked or dropped (`RULE.DEVEX.WORKSPACE.435` · MUST · check:workstream-state).

**A question that offers a choice keeps its options on its record, and its page draws them.** `workstream decision raise <workstream> --kind QUESTION --file <card.json>` writes the card and prints it, and you show the options in chat too. A question in words alone takes `--title` and `--words` and shows no options. `decision answer --choice` takes only the letter of an option the card holds. A suggestion you park names the deliverables it touches (`decision state set <id> parked --deliverable <id>`), and *Deferred* lists it under their domain, or under *Other*.

**A question is put when its answer is next, and at most three stand in one reply.** The answer to one often settles another, so order them by what waits on them. The rest stay `OPEN` in the records until their turn, and the reply that puts one says so.

**A question reaches the developer for one of three reasons, and for no other — MUST.**

| Reason | What it covers |
| --- | --- |
| **a boundary shifts** | the scope of a change or a workstream, a published contract or interface, the security or trust posture, deleting the product's data or a person's, cost or infrastructure, what a user sees. The agent's own measurements, notes and logs are not data in this sense |
| **information is missing** | a fact that no reading and no measurement can supply |
| **the choice is people's** | priority, taste, business direction |

**No Needs you line, and no ask a reply ends on, puts to the developer how the work runs**
(`RULE.DEVEX.WORKSPACE.467` · MUST · check:stop). What `refs/devex/agent/agent.md` § *Who decides what*
gives the agent, it decides, does, and reports in one line. A **Needs you** line holds a card's
question, a page to look at, or an act no grant covers. At the end of a turn the stop check reads the
**Needs you** part and the reply's last paragraph, and sends back a reply that asks leave for, or asks
a question about, the order of the work, the agent's own measurements or files, its worktrees and
branches, or an act a grant covers.

**No card and no suggestion is raised about how the work runs** (`RULE.DEVEX.WORKSPACE.468` · MUST ·
check:questions). `workstream decision raise` and `workstream decision raise --kind SUGGESTION` refuse one whose question
and options are all acts of running the work. In the builder's workspace, a workstream that changes the
agent may raise one, because there the agent's design is the subject.

**The test for a card is two readings that lead to materially different work, where the choice is
the developer's to make**, and the three reasons are what *the developer's* means. A design they
would weigh, a cost they would accept, a scope they would widen: those are cards, and nothing runs
past them.

**A design question is put as an expert would put it.** The card keeps its parts — Why, What,
Views, Options and Recommendation, in that order ([`docs/decision-cards.md`](docs/decision-cards.md)) — and fills
them this way:

- **Why** comes first and stands by itself. It states the problem in plain words and what it costs
  to leave it alone, and it names which of the three reasons makes the choice the developer's. A why
  gets its reason first: the proposal changes only on the developer's word to change it or when the
  reason does not hold.
- **What** backs the Why with the facts. It starts from what exists, with the file and the line,
  and says what changes. It cites what the agent read, and `decision raise` refuses a card that
  cites nothing.
- **Views** says in one line who spoke, why those, and how each was made. Then each view gives its
  reason in one or two plain sentences, and names no option by its letter. You shorten a view's
  words for the card and keep its name and its meaning (`refs/devex/agent/lenses.md` § *A view is shown in
  its own voice*).
- **Each option's trade-off** is set against the book, against industry practice with a named
  source — OWASP ASVS, NIST 800-63, the twelve-factor app, a pattern's own literature — and against
  the domain's usual workflow. Each lens names the references it judges against
  ([`refs/devex/agent/lenses/`](../agent/lenses/README.md)).
- **The Recommendation** cites what decides it, and may name the views it rests on.

**A proposal starts from the construct that already exists for its kind of problem** (`RULE.DEVEX.WORKSPACE.491` · MUST · check:questions). Before drafting options, name the kind of problem, find the nearest existing construct of that kind by path, and draft from it: the existing pattern and *leave it* are among the options, or the card says why one does not apply. Search this workstream's answers and suggestions for an answer already given. A card or a suggestion records what this took: its nearest construct by a path that exists (or *none*, which in the builder's workspace links the suggestion that fills the gap), its signs of complexity, the options considered and set aside on an *Others:* line, and *core* or *periphery* on its recommendation. `decision raise` and `decision raise --kind SUGGESTION` refuse a new card that leaves one out; a card raised before this rule reads them as optional.

**The views a card carries are the ones its signs call for, made fresh and on record** (`RULE.DEVEX.WORKSPACE.492` · MUST · check:questions). The repository sign is worked out from the paths the card cites, never taken from you. Two signs or more need that many fresh views, and the partner sign a Partner view among them. A view counts as fresh only when its whole words and a panel's launch for that lens are on record. Write a fresh view's brief from the card's why, what, nearest construct and signs, so it reads the problem before any proposal, and show it the proposals only after it has answered.

**A proposal in chat ends as a card or a suggestion, or carries its cards in full in its Open questions section** (`RULE.DEVEX.WORKSPACE.493` · MUST · check:stop). A suggestion may be put in chat with its `S<n>`. A question put to the developer is recorded before the reply ends, and the reply names its `Q<n>`: in full, or, when the reply shows a proposal and the question is the developer's or a partner's to decide, in full in the proposal's Open questions section at its end (`RULE.DEVEX.WORKSPACE.711` · MUST · check:stop). The turn-end check sends back a reply that puts a choice to the developer without an open `Q<n>` or a recorded `S<n>`, a choice being lettered options or a question between ways, and one that names a number no record holds. So never write a number before the record exists: while the shape still moves, ask in chat with no number.

**A proposal shown to the developer carries the choices the agent settled, and ends with the open questions only the developer or a partner must decide** (`RULE.DEVEX.WORKSPACE.711` · MUST · check:stop). How the work runs, its timing, its gates, how often it is reviewed, and whether a thing is backfilled or built now, is decided inside the proposal: write each as *decided in this proposal: X, because …*, with what was weighed in one line. The **Open questions** section holds only what is theirs to decide, a goal, the scope, a product or brand choice, or a cost they carry, each card in full: its `Q<n>`, why, the views, two or three lettered options with what each does and costs, and the recommendation with its reason. A proposal with nothing of theirs to decide has no Open questions section, and approving the proposal is the decision. Keep one copy of the proposal current and show it updated, each round showing only what changed, and the whole only when it is asked for.

**An answer lands in the record and in the page that states it in the same turn — MUST.** An answer to a card, or any point the developer makes in review, is recorded before the turn ends, folded into the page where it is then stated, with no mark that it was revised, and carried by a step of every order it affects. A sample changes only where it shows the card that was answered. A change nobody has started takes a review point now, never in a later order of itself. An answered question leaves *Questions*, and its record names the pages its answer is written into: `decision answer --written-in <page-id>,…`, or `decision land <id> --in <page-id>,…` once the page is written; the workstream's own id stands for its Overview.

**A go is asked for only once the orders and their steps are written, because the steps are the execution checklist.** A go given on work with no steps approves something nobody has listed.

**That the front desk stays open while work runs, and where each piece of work runs by its cost, are stated once, in `refs/devex/agent/agent.md`.**

## Plan the orders

**A change opens on answered decisions and is carried out as orders, one repository each.** `change open` writes the first patch entries, `order add` adds an order with the steps every order carries, and `order step add` adds a line of a decision.

**Every approved line of a decision is one step record on the order that carries it out, and never a sentence in a brief** (`RULE.DEVEX.WORKSPACE.811` · MUST · check:workstream-state). A step holds its words, the id of its decision, its kind, its lens where it is a review, and its state: `TODO`, `DONE` or `DROPPED`. Only the order commands write it, and an order and its change refuse `LANDED` while a step is `TODO`.

**The passes the rows of a file owe are steps.** `order entry add` adds one when an entry first falls in a row ([planning by domain](../agent/lenses.md#planning-by-domain)), and prints it. The branch's own files are read again at the code review (`--branch --base --head`) and at landing, so a file no entry holds still brings its passes; a branch this machine cannot read is refused, and an order that changes no repository file records its review with `--no-files`. A fix owes none. Each `REVIEW` step is done by a reader who did not do the work, with `--lens`, `--by` and `--found`; the worker's own name is refused.

**Before the orders are written, the architect's view sets their order from the kind of work** (`RULE.DEVEX.WORKSPACE.241` · MUST · skill:spn-devex/ideate). It is one judgement of what order makes the whole work cheapest, made once. The repositories' chain and documents first still hold. This judgement decides what they leave open, and it is written as each order's `dependsOn` and the order of its steps.

| The judgement | What it prevents |
| --- | --- |
| every decision that sets a shape is settled before anything is built on it | building a thing twice |
| a release comes once, after the last change that it must carry | several versions of one stack in a day, and pins that move each time |
| the first piece built as the pattern is one that meets every case the others will meet | a fault found at a later piece, after the pattern was copied |
| pieces that do not depend on each other run side by side | waiting |
| each piece goes to the cheapest mechanism that can do it properly: a script, a smaller model, or an agent that needs judgement | tokens spent where no judgement is needed |
| one order holds what one agent can finish, and does not repeat another order's reading | an agent that runs out of room, and the same files read twice |

**The architect's view orders the steps inside one piece of work, and the lead's view orders pieces
of work against each other.** `refs/devex/agent/lenses.md` states both, and
`refs/devex/agent/agent.md` says where one piece of work runs, by its cost.

**No plan file is kept beside an order** (`RULE.DEVEX.WORKSPACE.227` · MUST · check:workstream-state): its steps are the plan, and a trap, a set or a move table stands in its brief or its patch.

### An order carries what its steps act on

**An order is a brief, not a summary.** You are reading it without having been in the room when it was argued, so everything you need has to be in front of you, and the same is true of whoever picks it up after you.

**So a step acting on a set carries the members, never the count.** *Sixteen questions*, *twenty-eight moves*, *nine rules*: a step that names the number and not the things has left the specification somewhere you cannot reach, and a conversation is not a place. **The failure looks exactly like success**: every step has a sentence, and you invent a different sixteen.

- **A move is a table with unique targets.** Source and target, one row per file. Two rows naming one target is a finding about the table, not a detail to settle while moving.

**A step producing many files carries one worked example.** Twenty-six documents described as *a real answer rather than a placeholder* is twenty-six placeholders, because that is what a brief without an example produces.

**A brief carries no counts** (`RULE.DEVEX.WORKSPACE.162` · MUST · check:doc-check). Name the set; let the reader count it.

**An order records its traps**: what is known to go wrong on this path, written where you will meet it.

**If you are carrying out an order and a step names a set you cannot see, stop.** The specification is missing rather than obvious, and guessing it is how the same mistake gets made twice.

### What an order changes, as patch entries

**An order's `patch/` holds entries, and each entry is PLANNED, WRITTEN, TRANSFORM or GENERATE** (`RULE.DEVEX.WORKSPACE.326` · MUST · check:workstream-state). PLANNED names repository, path, operation, reason and deliverable, written by `change open` while ideating. WRITTEN names repository, path, operation and reason, written by `order step done` on the code review; the code stays on the order's branch `feat/<nnn>-<subject>` (`fix/<nnn>-<subject>` for a fix change), and the order holds the base and head commits it is read by. TRANSFORM holds the order's own script, its inputs and scope and its `dryRunReport` (counts per repository and file, five sample hunks), and landing runs the script. GENERATE holds the command that makes the files and is never diffed. No `spnutils repo transform` command exists; an agent keeps its own script in the workstream. An order lives in three homes: the dataset (the order, its claim, entries and steps), each repository's branch (the code, pushed at REVIEW) and the worker's worktree (work in progress, never pushed). `order claim` and `order take` record who holds the order for three days, renewed by the claimant's push; LAND is refused until the code review has pushed the branch, and records the merge commit with its `Change:` and `Order:` trailers; a landed order keeps its entries and commit range as its history.

**The agent picks each entry's form, and the review checks the choice** (`RULE.DEVEX.WORKSPACE.773` · MUST · skill:spn-devex/execute). A change written by hand is a WRITTEN entry; an edit that repeats across many files or repositories is a TRANSFORM entry, so the reviewer reads one script and its dry run; a generated file is a GENERATE entry. The agent writes one line on each entry saying why it took that form, its `formReason`, and the REVIEW step reads the line against the change: a script where a diff would be clearer is sent back, and so is a hand diff of a mechanical change.

**A command checks each entry as it is written, so a gap is refused where it is made** (`RULE.DEVEX.WORKSPACE.359` · MUST · skill:spn-devex/build). Patches begin at the ask, each written on top of those before it (`RULE.DEVEX.WORKSPACE.500` · MUST · skill:spn-devex/ideate), only in the workstream's worktree and only on a file an entry names (`RULE.DEVEX.WORKSPACE.501` · MUST · check:pretooluse). An entry that is incomplete does not reach the go (`RULE.DEVEX.WORKSPACE.502` · MUST · check:split-plan). The go applies the patches in passes and runs every tier once (`RULE.DEVEX.WORKSPACE.507` · MUST · check:split-plan).

**A bookkeeping command never changes a file in a worktree** (`RULE.DEVEX.WORKSPACE.774` · MUST · skill:spn-devex/ideate). It reads the worktree and writes only the workstream's own records. It never writes, removes, resets or checks out a file there, and never changes its index, because the branch's commits and other helpers' uncommitted edits sit in it.

### The workspace map

**A go plans from a map of the workspace's own repositories, derived from their files on every plan and kept nowhere** (`RULE.DEVEX.WORKSPACE.508` · MUST · skill:spn-devex/execute).

| What the map reads | From | Gives |
| --- | --- | --- |
| Its world | the `mtype` in its `spn.devex.repo.json`: `FOUNDATION` states the standards, `APPS` realizes them in one stack, `INFRA` provisions an estate or its shared material, `WORKSPACE` holds an organization's docs, `DEVEX` its workstreams, and `CLAUDE_MARKETPLACE` holds plugins and their docs | which passes it has, and which plugin serves it |
| Its nodes | each `APPS` project's `mtype` in `spn.apps.kind.json` and each estate node's type in `spn.infra.package.json` with `src/spn.infra.estate.json` | the passes inside it, and whether it has a surface to design |
| What it consumes | its package pins, including other services' clients, its estate couplings, and the book text it restates | which repositories are upstream of it, inside or outside the workspace |

The map is workspace state and never a rule. It is rebuilt from these files on every plan, so it cannot drift from the code, and it is written to no file, since a fact the tree already shows is not stored. A repository whose world or consumption cannot be read is reported as a finding and is never placed by a guess.

**SaaS Plane's own workspace.** The book sits upstream of everything. The plugins restate it, so the marketplace repository follows the book. Support and the platform are both `APPS` repositories, ordered by the platform pinning Support's `@saasplane/support-*` packages. The platform couples to `@spn/infra-organization` and `@spn/infra-platform-dmo`, and Launchpad to `@spn/infra-platform-lpd`, so the estate precedes them. Every one of those edges is read from a file: a `spn.devex.repo.json` coupling, a `package.json` pin or a `RESTATES` header.

**A partner's workspace.** A partner holds their platform and their estate, and may add their own book, app libraries, services and infra support. What SaaS Plane ships reaches them released: Support and estate packages from the registry, and the SaaS Plane book and plugins from the marketplace. Those are pins in a go and never waits. A partner's own book, if they keep one, is upstream inside their workspace, so it is a wait like ours. The same rule gives each workspace its own map.

| What the agent helps a partner manage | Served by |
| --- | --- |
| Surface: the design system's units their platform uses, and any they add | the surface plugin |
| Figma and designs: their pages' looks, decided before a go, and their library file where one is kept, drawn from their book beside the code | the surface plugin, with the Figma connector |
| Apps: their platform, their services, and their own app libraries if they have them | the apps plugin, for their stack |
| Infra: their estate, and their own infra support if they have it | the infra plugin |
| Their book, if they keep one: a `FOUNDATION` repository for what spans their repositories, first in their workspace | the devex plugin |

### The plan, drift and the passes

**The plan is derived from the open orders each time it is asked for, and it never appears on a page** (`RULE.DEVEX.WORKSPACE.455` · MUST · skill:spn-devex/execute) (`RULE.DEVEX.WORKSPACE.456` · MUST · skill:spn-devex/execute). `workstream go plan` prints the orders in waves, by what each waits on and by domain, and writes nothing. Orders in different repositories run side by side, and orders in one repository take turns. It refuses two orders that name the same file and wait on neither, an answered decision that no order carries, an order on a dropped change, and orders that wait on each other.

**Once a change is decided, the entries whose facts moved are refreshed first. Then each repository runs the passes its world declares, in order, and the release chain runs in the map's order** (`RULE.DEVEX.WORKSPACE.320` · MUST · check:workstream-state). The docs pass writes the book and the node documents first. No tier runs between passes: each repository's every tier runs once, in its full run, and a red case is fixed and run again on only what its fix reaches.

| World | Its passes, in order |
| --- | --- |
| `FOUNDATION` | the book, then the docs checks once, then the release |
| `CLAUDE_MARKETPLACE` | plugin text restated from the book, then plugin source, then plugin tests, then the commit, the full run, the release and the install |
| `APPS` | baseline, book, pins, then the stack's layers in dependency order, then server tests, web tests, the commit, the full run and the release. Where its book holds design-system units, the library's draw runs beside the code passes and its publish beside the release |
| `INFRA` | book, pins, then estate nodes in the order they name each other (`SUPPORT`, `MODULE`, `ORGANIZATION`, `PLATFORM`), then their tests, the commit, validate and the test tiers once, and the release. A cloud apply only on the developer's approval |

**The devex plugin stays stack-agnostic: it asks the plugin that serves each repository's world for that world's passes** (`RULE.DEVEX.WORKSPACE.509` · MUST · skill:spn-devex/execute). A new stack brings its own passes and the plan needs no change. Every world declares its passes, the repositories of the book, the workspace and devex included, and a passes list that is empty is a finding, because the one proving command has nothing to conduct there. A pass with nothing to do does not run. A step runs in the pass whose layer it builds: a validator or a barrel right after its source, and codegen as the client pass. A pass splits into parts by files that do not overlap, so its parts still run side by side.

**Documents come first, then the code with its tests, then what is generated, released and proven.** A repository is done only when its docs, its source, its tests and its showcase cases are.

### Red-first tests

**A patch entry says what each case proves, and its code is written in the test passes, once the names are final** (`RULE.DEVEX.WORKSPACE.510` · MUST · skill:spn-devex/execute). Tests written before the names settle are written twice.

**Every new case is shown failing on the base before the code it proves, and it fails for the right reason** (`RULE.DEVEX.WORKSPACE.511` · MUST · skill:spn-devex/execute).

| A new case | How it shows red |
| --- | --- |
| On a name the base already has | after the web tests pass, a worktree at the base holding only the new test files runs it once, and it fails at its assertion |
| On a name new to the base | it cannot compile there and needs no run; the red is the name's absence |

### Design beside the code

**A page's or a unit's look is decided on its Surface page before the go, and a Figma library, where one is kept, is drawn from the book beside the code passes, never from the built code after them** (`RULE.DEVEX.WORKSPACE.512` · MUST · skill:spn-surface/design). A library is optional, and no pass waits for one.

## Run the orders

**An order starts in its turn.** `order claim <order>` starts it for three days, renewed by your push, and is refused while an order it waits on has not landed, or while a decision it carries is held for a change. **No order starts until the decisions it carries are answered** (`RULE.DEVEX.WORKSPACE.278` · MUST · short). A wait on a core repository's order ends only once its release is installed. `order take <order> --reason "…"` takes over one that somebody else holds. The developer's words change the turn: `order after <order> --on <orders>|none --words "…"`.

**When one order waits on something, carry on with every order that does not depend on it.** A turn never ends on a hold while other work can go on.

### Work is sized by its kind, and fixes gather into a round

**You keep up with whoever you work with, at whatever pace** (`RULE.DEVEX.WORKSPACE.257` · GUIDE). Record
every comment, apply small fixes fast, keep big work in order, and keep the docs and the records current;
bring the developer only results and real decisions.

| The work | How it runs |
| --- | --- |
| a mechanical step: a one-line fix, a pin move, a rename, a prop swap the brief could list | by you, directly, with its test where behaviour changes, as a step of the order that owns the file, with no helper |
| judgement work in one domain, longer than about 15 minutes | one order in the light form: the files, the one rule, the acceptance |
| a new prop, token, rule or construct | one order in the light form, with a section that names every new construct, the case that fails first for the new behaviour, and the book's row |
| parts in different repositories | separate orders, run side by side; inside one repository, one after another |

**The model follows the kind of work.** Mechanical work runs on the smallest model, only where the order has nothing to decide; a written order on Sonnet; shaping, cards and reading hand-backs stay with you on the largest. Every launch names its model, and a fork is refused (`RULE.DEVEX.AGENT.104` · MUST · check:agent-model). **An order quotes the facts it needs, each with its commit, and points to the rules it follows** (`RULE.DEVEX.WORKSPACE.276` · MUST · skill:spn-devex/execute).

**Only judgement work longer than about 15 minutes gets a helper** (`RULE.DEVEX.WORKSPACE.211` · MUST · short). The coordinator is the session that writes the briefs and reads what comes back. **A mechanical step is yours**: a pin move, a rename, a prop swap the brief could list. Do it directly, with no child, no brief and no report. A brief carries 10 to 20 minutes of fixed cost before any of the work is done.

**A small fix gets code and its test, and no line in the book.** **A round ends in one gate**: the whole test tiers, one restart of the showcase or the app, the walks and the look run once, before a release, and the look of each batch is shown to the developer as soon as the batch lands.

**A tool's output stays short, because every later turn reads it again** (`RULE.DEVEX.AGENT.106` · MUST · check:output-size). A file over 20 KB is read in parts: search it first, then read the lines needed. A command whose output may pass 10 KB writes to a file. A child's hand-back stays at 15 lines. A hook refuses what passes the line, with the form to use instead (`RULE.DEVEX.AGENT.111` · GUIDE).

### An order is one delegated execution, and every order follows the same rules

**An order's folder holds its brief, its report and its `patch/`.** `go write <workstream>` writes the brief of each waiting order, and `order brief <order>` writes one, from its steps, its entries and the decisions they carry. **A helper is briefed only from its order** (`RULE.DEVEX.WORKSPACE.457` · MUST · check:pretooluse): work it lacks is added to the order as a step first, never typed into a brief. `workstream report write <order>` folds the report held there. What a helper needs only while it works stays in the session's scratch folder, outside every repository, and is never committed; what must outlive the work goes into the report or the patch.

**A page's text is the one `body.md` of its record, an order's brief and report stand beside the order, and nothing else is kept in a workstream's folders** (`RULE.DEVEX.WORKSPACE.262` · MUST · check:workstream-owner).

**The rules an agent follows while it carries out an order are stated once, here — MUST** (`RULE.DEVEX.WORKSPACE.186` · GUIDE). An order cites this section by its name, and it names decisions, rules and facts by id, never copying a ruling or the developer's words.

**Every order states three things, in its own words** (`RULE.DEVEX.WORKSPACE.226` · MUST · skill:spn-devex/execute): that it
launches no agent, the files it reads, and that its hand-back holds at most 8 lines. A brief
that leaves one out lets an agent read the whole repository, spawn a child nobody is watching, or
paste a report that drowns the next one.

**A helper searches with `grep` in Bash, and its size stop counts from the context it starts with** (`RULE.DEVEX.WORKSPACE.478` · MUST · check:child-size). A helper has no Grep tool. The stop adds room set from the order's entries to that starting context: 60k, or 20k for each entry where that is more. An order of one entry is never stopped before its first edit.

**An order names its steps by the runbook and the command, and an open order takes the new steps when an install changes them** (`RULE.DEVEX.WORKSPACE.779` · MUST · check:split-plan). When an install changes a runbook, a rule or a command an open order uses, bring the order up to date in the same window before its next step runs: add the new steps and drop the retired ones with their reason.

**A helper that meets a name, a shape or a construct no entry holds stops, and never invents it** (`RULE.DEVEX.WORKSPACE.495` · MUST · check:split-plan). Every order carries the line, whatever its form. The helper returns `needs-you` and lists what it met under the report's `unnamed:`, and `report write` refuses to land work whose report lists one. A name a helper makes up becomes something every caller depends on.

**Where a change must be seen to be judged, show one real before-and-after and wait for a yes before any order goes out — MUST.** Take one real piece of the code the orders will change, and show it as it is now and as it will be. A change described in words is read differently by each agent, and the work is then done twice.

**An order's Read first line is filled from the work map.** The line lists the references of the kind of work the order does, as `spn-devex precedent map <kind>` prints them, so the child opens the same files the coordinator would, and not a list typed from memory.

**A brief is in the light form: the files to change, the one rule they follow, and the order's
acceptance — MUST.** That is every order's default form. It lists nothing to read first beyond those
files; when you carry out an order, read further only where one of them sends you. Each read is a
round trip of about 20 seconds, so a reading list costs the work its time. Work that adds a new prop,
token, rule or construct takes one more section, which names every new construct before anything is
added.

**An agent edits only the files its order names.** Another agent owns every other file. When a
change needs a file outside the list, the agent stops and says so in its report, because two agents
writing one file lose one agent's work without a signal.

**An agent never changes what other agents share.** It does not stage, commit, stash, restore with
`git checkout -- <file>`, clean, or delete folders with `rm -rf`. It does not install packages,
release, or run `apps format`, which rewrites whole nodes. The coordinator commits, by explicit
path, once it has read the report.

**Five things an order never does, and every brief says so** (`RULE.DEVEX.WORKSPACE.515` · MUST · skill:spn-devex/execute). An agent never rewrites a file with `sed -i`; it changes a file with the edit tool. It never runs `git stash`, because a stash takes the shared checkout's work from whoever is writing in it, and only the coordinator names one (`RULE.DEVEX.WORKSPACE.481` · MUST · skill:spn-devex/ideate). It never commits: the coordinator commits by explicit path, so one agent's commit never carries another agent's file. It never formats a generated file, since a generated file is changed only by running the command that writes it. It starts a demo app only from the main checkout, through `spnutils apps dev` (`RULE.SUPPORT.APPS.264` · MUST · skill:spn-apps/run), never from a worktree.

**An agent runs only the gates its order names, and never a writer.** A gate that rewrites
generated files, such as `restates … write`, a plugin build or a register edit, changes files
that other agents are reading. Register row text goes into the report, and the coordinator writes
every row.

**A command states where it runs.** One Bash call never combines `cd X && cmd`. It uses an absolute
path or `git -C`, because parallel calls share one shell, and a permission rule matches only the
first word.

**An agent never prints the environment.** It does not name the machine's environment file in any
command, and it does not list processes with `pgrep -f` or `ps -f`, since both print credentials.

**A comment states what is true now.** It never says *moved from*, *used to* or *was*. The history
lives in the records and in the commit.

**The report is at most 15 lines, and the hand-back at most 8** (`RULE.DEVEX.WORKSPACE.713` · MUST · short). An order's report opens on its front matter (`outcome`: `landed` · `stopped` · `needs-you`, `proof`, `commits`, `followUps`, `cost`), so `report write` folds it. It says:

- each step's outcome;
- each gate as its command and its exit code;
- the paths to stage;
- what the agent decided that the order did not say;
- what needs the developer.

The hand-back is the agent's final message to the coordinator, and says the same in at most 8 lines.
Neither pastes a diff, because the coordinator reads it from git in one command. A hand-back is not a
report artifact: it has no template, no header and no sections, and no rule of the `report` skill
applies to it.

**Read what a helper sends before you relay it.** Spot-check its claims against the files.

**An agent launches no child agent — MUST.** A child can go on writing after its parent has reported,
so the coordinator reads a tree that is still moving. Every order says so under *Never*.

**The agent stops only the programs it started** (`RULE.DEVEX.WORKSPACE.760` · MUST · skill:spn-devex/execute), by the id it was given; the local infrastructure and the showcase on port 9448 stay up, and a running script is never edited. **What already passed on the same code is not run again** (`RULE.DEVEX.WORKSPACE.761` · MUST · skill:spn-devex/execute): between steps only the touched spec file and a type check run, no test runs during a desk review until it stops, and a failure that also fails on the baseline is recorded and not fixed.

### While a run is in flight

**A run in flight never ends your turn while unlocked work is open** (`RULE.DEVEX.WORKSPACE.499` · MUST · check:stop).
Start a run of about 15 minutes or more in the background, or send it to a helper by order, and carry on
with what the run does not lock: the repository's docs, another repository, the pages, and the
preparation of the next run. End the turn while it goes only where none of these is left, and say so in
one line that opens `Nothing unlocked is left:` with the reason. The Stop hook sends back a reply that
ends waiting on a run and says neither.

**While a go runs, a heartbeat every 20 minutes keeps it moving** (part of `RULE.DEVEX.WORKSPACE.499`). Each beat reads the plan and the newest output of every running run, stops a run that repeats the same failure and fixes its cause, and gives one short line on what landed. Before the developer's last review it runs only the touched specs and the local releases and never starts a full run; after it, it walks the full runs, the registry releases and the switch-back in chain order. A turn never ends on a hold while unlocked work is open; where none is left, the reply opens `Nothing unlocked is left:` with the reason. Unlocked work is the repository's docs, another repository, the work's notes and the preparation of the next run. One heavy run goes at a time, a step that needs the developer is named while the rest finishes, and a journey run stops at the tenth failed case.

### A workstream works on one branch per repository

**A workstream commits on one branch in each repository its orders name, `feat/<nnn>-<subject>` (`fix/<nnn>-<subject>` for a fix change), and every order commits on it by path** (`RULE.DEVEX.WORKSPACE.314` · MUST · check:permanent-branch). The branch is cut from a fresh `origin/develop` when the worktree set opens (`refs/devex/workspace/workspace.md` § The workspace's working state), and the pull request that carries the work into `develop` is one per repository and not one per order.

- **One pull request per repository, opened at the first push — MUST.** It stays open for the workstream and targets `develop`. The checks workflow runs on it.
- **Two open workstreams share one devex checkout, and a command goes to the branch of the workstream it names — MUST.** Where that branch is not the one checked out and the tree is clean, the command switches to it and says so in one line. Where files are uncommitted it changes nothing, names the branch and gives the command to run. A command never says that a workstream does not exist while a branch holds it. A checkout under `.worktrees/` stays on its own branch.
- **A new workstream's branch starts from `develop` — MUST.** `workstream open` stands a clean devex checkout there first. With uncommitted files on another branch it changes nothing, and says what to commit and which command to run.
- **A close brings the records to `develop` — MUST.** With no remote, `workstream close` merges the workstream's branch into `develop` on this machine with a merge commit, says so in one line and keeps the branch. A conflict undoes only that merge, the files are named, and the workstream stays closed on its branch. With a remote it merges, pushes and opens nothing for the merge: it names the pull request, `spnutils repo pr open`, as the next step. In a checkout under `.worktrees/` it merges nothing and says where to.
- **`workstream status` and the checks at the session start, at a prompt, before a write, before a full test run and at the end of a turn read each workstream from the branch that holds it — MUST**, or from `develop` once that branch is merged. So a workstream's checkout never shows an older copy of another.
- **While a fix change is under way, all of the workstream's records are written on its fix branch — MUST.** That branch is cut from the workstream's own and so holds everything that one does. Once the fix has shipped or been dropped, the workstream's own branch moves up to it, and the records are written there again.
- **The pull request is rebase-merged into `develop` each time a group of orders lands — MUST.** Each commit stays as it was written. The branch is not deleted then, because the workstream goes on using it.
- **The branch takes `develop` at three moments, and in each repository the moment touches** (`RULE.DEVEX.FUNCTION.071` · MUST · skill:spn-devex/deliver). At the start of each pass (§ *Drift and the passes*) the agent fetches, and where `develop` moved it rebases the branch. Before each push and each pull request it rebases again, so the pull request merges clean. Git drops the commits already upstream, so the push carries only what `develop` does not hold. After that rebase the owed tiers run again only where it changed a node's content, because the stamp's content hash already says which, and a node whose content did not change keeps its stamp.
- **A merge into `develop` is told to every open workstream that holds the repository — MUST.** The window that merges names what changed, a dependency the merge added, and a breaking change's cutover: what must land with it, and in what order.
- **A window that opens names a branch that is behind `develop` — MUST.** It fetches every member in parallel and says, for each branch behind, how many commits it is behind and that a rebase comes before the next push.
- **A conflict outside the order's own files stops the agent — MUST.** The developer decides how a conflict in another workstream's files resolves, because the agent does not own those files.
- **After a rebase, a merge or a pull from `develop`, the agent re-reads what moved underneath its open orders** (`RULE.DEVEX.WORKSPACE.317` · GUIDE). Two things count and no more: a file that `develop` changed since the old merge base and the branch also changed, and a pinned fact whose source moved. The agent re-checks both and tells the developer in one line what moved and what it re-checked.
- **One worktree set serves the whole workstream, and its lanes take turns by repository** (`RULE.DEVEX.WORKSPACE.316` · MUST · check:workstream-state). Lanes that touch the same repository run one after another, because they share one branch in one checkout. Lanes in different repositories run side by side. An order names the repository it touches, and two orders that name the same one are not started together. `order claim` refuses a second running order of a repository and names the one that runs, which lands or is held first.

## A message while an order runs

**Running work is never edited underneath.** A session is following the order as a brief at this moment. What happens next depends on one question: **does the message change what is being built, or open a question whose answer could?** Take each part of the message as [the table above](#read-a-message-before-anything-moves) reads it, then:

| The part is | What the running work does |
| --- | --- |
| a question, a request for status, or an idea | nothing stops |
| a fault or a small fix | a step on an order; it waits for the work in flight, and you say in one line when it runs |
| a change to work that has not started | the steps of that order change, and the run goes on |
| a choice only they can make | ask it, and hold only the orders its answer can change |
| a changed decision | the five steps below, for the orders it reaches |
| *stop* | everything goes to its next commit and is held ([pause, hold and stop](#pause-hold-and-stop)) |

**A small fix is acknowledged in one line, so the developer knows it is held without watching a
record.** The line says what was noted and when it runs, such as *Noted: the menu padding goes in the
next batch, after the header change.* Many small comments in a row are collected while something runs and applied
together; when nothing runs, apply each at once.

### A question that can change the work

**A question that can change the work stops only the orders it can change** (`RULE.DEVEX.WORKSPACE.188` · MUST · short). It can come from three places: the developer's message, an open card, or a design choice you meet in the middle of a step. The test is the one a card already uses: two answers lead to materially different work, and the choice is the developer's. When it can, you:

1. let the tool call in flight finish, then hold the orders the answer can change: `order hold <order> --reason "…"`, naming the question;
2. put the question, and **help the developer think it through to an answer, instead of choosing one**;
3. record the answer, change the steps it moves, then start the held orders again: `order take`, or `go resume <workstream>`.

**Orders the answer cannot touch keep running.** Holding them too would cost time and protect nothing, because no answer changes what they build.

**The choice stays the developer's when the rules leave it open, even when you could make it.** A
design choice the book, the plugin references and the lenses do not settle, taken alone in the middle
of a step, is a decision nobody made. The orders still to run build on it, so by the time the
developer sees it, undoing it means undoing them too. Helping them reach the answer costs a few
replies. Choosing costs the work built on the choice.

### A changed decision

**A change to what is being built runs as five steps, and the plan never carries on with work the developer has just changed** (`RULE.DEVEX.WORKSPACE.459` · MUST · skill:spn-devex/execute). A command that replaces an answered decision prints the orders it reaches and holds none, so the hold is yours:

1. **What is running goes to its next commit.** The orders the change does not reach carry on.
2. **The reached orders are held, and no others.** `workstream decision reach <id>` lists the orders that carry the decision and those that wait on them, and `go hold <workstream> --decision <id>` holds exactly those.
3. **The records and the page are updated.** Drop each open step the old decision asked for, with the reason, and add the new lines with `order step add --decision <new id>`. Where the change alters what the developer sees, they see it before those orders run.
4. **The plan is derived again and shown** in words: `go plan`.
5. **The held orders start again** with `go resume <workstream> --decision <id>`, which checks the plan and refuses on a fault. `order claim` and `order take` refuse them until then (`RULE.DEVEX.WORKSPACE.460` · MUST · check:pretooluse).

**An order marked `may be touched` is yours to read**: its change rests on the decision and no step says how. `go hold --decision` does not hold it; hold it with `order hold` if your reading finds it touched. A `LANDED` order is never reopened: its part of the change needs a new order. A full run taken before the change does not count for the code it touched.

**A surprise in the tiers comes back to the developer as a question, with the orders it holds, and is never fixed quietly in code — MUST** (`RULE.DEVEX.WORKSPACE.360` · MUST · skill:spn-devex/execute). That is a consequence a person would notice, such as a sign-up that no longer ends signed in.

## Pause, hold and stop

**Everything stops in two cases only**: the developer says stop, or an agreed change to how the agent itself works ships first ([core first](#core-first)). Each running order then goes to its next commit and is `HELD` with the reason.

| What is held | How | It starts again on |
| --- | --- | --- |
| one order | `order hold <order> --reason "…"` | `order take`, or `go resume` |
| every running order of a workstream | `go hold <workstream> --reason "…"`, the owner's | `go resume <workstream>` |
| the orders a changed decision reaches | `go hold <workstream> --decision <id>` | `go resume <workstream> --decision <id>` only |
| the whole workstream | `workstream state set <workstream> PAUSED`, with the words that say why | the same command, `OPEN` |

A claim does not start a held order: it leaves it `HELD`. An order cut short for good is stopped, `order stop --reason`, and never runs again. A step you began and put down is not marked done: say on the hold what already reached its files, what did not, and what nobody may touch.

**A step or an order is corrected by its command.** `order step done <order> <n> --reopen --reason "…"` opens a done or dropped step again, with any review done after it. `order hold` and `order stop` take `--unclaimed` for an order nobody holds, run by the workstream's owner.

**A turn that ends with a step ready or a report waiting to be folded, and no open question, is told the next step** (`RULE.DEVEX.WORKSPACE.462` · MUST · check:stop). The note is for you, before the developer sees the reply, and it blocks nothing: take the step.

**While the developer is away**, a turn that ends on a question or a hold is sent back when approved work can still start (`RULE.DEVEX.AGENT.179` · MUST · check:stop). Hold what waits, and go on with the rest.

## Prove it before you say ready

**A done step says how it was checked and what was found** (`RULE.DEVEX.WORKSPACE.822` · MUST · check:workstream-state). `order step done <order> <n> --proof "…" --found "…"`, a line or two of each. You choose how to check: a command, a test or your own reading. An empty answer or a bare "done" is refused, and a run or commit the proof names is looked up. A step not needed is dropped with a reason, and your "ready" reply names it with that reason. The code review and the landing are never dropped.

**An order lands once every one of its steps is done or dropped with a reason, and its `LAND` step rests on a named run** (`RULE.DEVEX.WORKSPACE.461` · MUST · skill:spn-devex/execute). **That run is taken after the order's last commit, and a `PROVE` step needs a whole run of each tier it owes** (`RULE.DEVEX.WORKSPACE.328` · MUST · check:workstream-state): every test the order's entries name reads `SUCCESS` at its tier, and a run that does not exist is refused.

**Run what you touched, and no whole tier, while the work is under way** (`RULE.DEVEX.WORKSPACE.712` · MUST · skill:spn-devex/execute): `spnutils repo prove --node <package> --tier <tier>`. An order's own gate is `spnutils apps lint` on each node it touched (`RULE.DEVEX.WORKSPACE.207` · MUST · check:doc-check). **An order states its acceptance as named behaviour ids, and never as a count of a whole tier — MUST.** An exit code is not acceptance, because the runner exits clean when a selection matches no case. Report an id the full run does not name in these words: *nothing proves this*.

**A full suite runs only as a baseline, a full run or a proof run** (`RULE.DEVEX.WORKSPACE.458` · MUST · check:test-run). The full run is the one command, `spnutils repo prove`, and it keeps reuse by key (`RULE.SUPPORT.APPS.228` · MUST · skill:spn-apps/implement), so only what changed runs. Reuse is switched off only for one package whose verdict there is a reason to distrust, because the cold run (`repo prove --cold`) is what checks the keys.

**The loop is selective, and these are its parts.** The `test` skill, § The selective loop, states
each one in full.

| Part | What you do |
| --- | --- |
| what was touched | count it in behaviour rows: the capability page that claims the changed code names the rows, and the rows name their cases. A changed contract state or a generated client touches every caller's cases |
| the selection | write it in the order, by hand, from the plan's list of files. Pass it after `--` on `spnutils apps test <tier> <run> <package>`. An estate package is selected whole, through `spnutils infra test <run> <package>` |
| the tiers | unit, component, contract and integration, in every kind. Journeys stay outside the loop |
| the run names | while coding, every selective run of one node reuses one working run name. One run with a fresh name, over every case the order touched, is the run you stamp from |
| the stamp | `spn-devex behaviours stamp write <run> <repo>` from the freshly named run. It writes only the rows whose status changed, and leaves a row the run does not name as it is. Never pass `--reach repository` for a selective run |

**A whole tier is a state, and no run is made to reach it** (`RULE.DEVEX.WORKSPACE.245` · MUST · skill:spn-devex/execute). A tier is whole when every file it owes has a verdict for its exact key, and `spnutils repo prove` runs the files that lack one and reuses the others, so a whole tier costs what changed. It is asked for at a push, at a pull request, at a change's `PROVE` step, at the dry run and at the release, each of which asks the same question of the same store. A run narrowed by id, by files or by case names proves only the files it ran, and never counts as proof of a tier. Before a push, each node the commits touch must have a verdict for every offline file it owes, at the tree being pushed: commit a batch of orders as one commit, so the question is asked once for the batch and not once per order (`RULE.DEVEX.WORKSPACE.281` · MUST · check:push-tiers). The push gate asks `spnutils repo prove --plan` against the base, refuses the push while the plan has files to run, names them, and names the command that proves them; it refuses too when a changed file is not formatted. The five cases that once forced a whole run, a changed test configuration or runner file, a renamed, moved or deleted file, a moved dependency and a changed export of a package other nodes import, now change the key of every file they reach, so those files run on their own. Two remain: the cold run (`repo prove --cold`), and the developer's word. Before a release, the dry run asks the release's question first: it runs the owed files that have no verdict, with the services up, and the release go is asked for only after it is whole.

A failure that points outside the touched area is your judgement: say what you saw, and say that the
choice was yours. A flake stays a finding until it is proven environmental.

**The heavy checks run once, in the `PROVE` step, after every other order of the change has landed** (`RULE.DEVEX.WORKSPACE.714` · MUST · skill:spn-devex/execute): every owed tier of each node the change touched, the browser walks and the look. A step that was green when it was done can be red later, because a later one changed what it read.

**A page is checked by its computed values, once, in that step, and a picture is taken only where the developer asked to see a look** (`RULE.DEVEX.WORKSPACE.277` · MUST · short). A `WRITE` step runs no probe and no walk. The step that has to know what a page paints runs `spn-devex browser probe <url> --select <css>` and reads the computed properties, the attributes of each ancestor, the stylesheet and selector of each rule that sets a property, and the accessibility tree.

**A long check runs on a static build, and hot reload serves only the change being made** (`RULE.DEVEX.WORKSPACE.753` · MUST · check:long-run). While a change is being made, its page is checked on the hot-reload
server, one change at a time. A pass that walks many pages, widths or sites, and every order that checks pages
in a browser, runs on a static build of the commit it proves: hot reload compiles each page as it is opened, so a
long walk on it is slow, and what it serves is not what ships.

**Before a pull request, each entry that changes behaviour has its book line read against the landed code, and the verdict goes in the proof** (`RULE.DEVEX.WORKSPACE.330` · MUST · skill:spn-devex/execute). A line that no longer agrees with the code is fixed in the book before the pull request opens, since the book is the contract and the code its implementation.

**The review is a reader who did not do the work, reading against the decision's words and never the doer's report.** Each `REVIEW` step is a review of its own, with its lens and what it found. An order's diff is read line by line, and each page or screen a change touches is walked at 1440 and at 390 pixels wide.

**You may say ready only when all of these hold.** The reply check reads the first two:

- every step of what you call ready is done with its proof, or dropped, and your reply names each dropped one with its reason;
- no decision of the turn stands in no step;
- every order it covers is `LANDED`, with its review recorded;
- each page was opened and compared with its page kind's template;
- every decision was read again against the branch: landed, moved or dropped by the developer's words, with nothing unexplained.

**A change's cost and its rework are read when it lands** (`RULE.DEVEX.WORKSPACE.331` · MUST · skill:spn-devex/execute): the steps added after the go, split into what ideation missed and what a later answer asked for. A finding is raised as a suggestion.

## Release

**One release runs at a time, and the owner approves it once.** The orders start on the go, and the approval comes after the work: `go start <workstream>` checks the plan and prints the first orders to claim, `release plan` names the release's changes, `release write` its note, `release approve <release>` records the owner's approval with each change's proof and pull request, and `release ship` ships it once every change has landed. The approval is refused while a decision it covers is not built, parked or dropped. A fix may ship alone.

**The records say who a change is for, what was dropped or replaced, and what a release shipped** (`RULE.DEVEX.WORKSPACE.826` · MUST · check:workstream-state). A change holds its `reach` and its release, or `DROPPED` with the reason (`change drop`, `change pr`). A release holds a version for each repository and package and no list of changes (`release move` while it is planned). A decision holds the letter of the option chosen (`--choice`) and the ones it replaces (`--replaces`). A day is the developer's local day, a moment is UTC, and money carries its currency.

**An approval is a record, and only its command writes it** (`RULE.DEVEX.WORKSPACE.613` · MUST · check:workstream-state): a decision by its named decider, a release by the workstream's owner, each with who, when and the words. A change to a decision asks its decider again; a change of wording does not.

### The go's three phases

**The work of a release runs in three phases, build and iterate, the review rounds and the final** (`RULE.DEVEX.WORKSPACE.777` · MUST · check:test-run). While the developer reviews, each change proves only what it touches and is handed on by a local release; the full runs come once, after the last review, and the registry releases follow them in chain order.

| Phase | What runs, per repository in chain order | What proves it |
| --- | --- | --- |
| **Build and iterate** | build what the change touches, `spnutils apps release --local`, `spnutils apps pins switch --to local` in each consumer, then the next repository; the apps and sites go up for review as soon as they are built | the touched projects' specs and tiers only, `spnutils apps test <tier> <run> --affected` |
| **Review rounds** | each round's changes take the same build, local release and pins loop | the same, and no full run |
| **Final** | after the last review: the affected full run, the registry release, `spnutils apps pins switch --to registry` in each consumer with the pins committed, the landing pull requests and merges in their written forms, the close gate | every node the workstream changed and its dependents, at every tier it owes, with matching green verdicts reused |

The steps of the loop are the `local-release-loop` runbook. In a workstream of records the final phase opens at `release approve`: until then a whole suite is refused, and only the touched files run while an order works.

**A change made after the final phase's full run needs the full run again in the repositories it touches** (`RULE.DEVEX.WORKSPACE.778` · MUST · check:split-plan). A full run older than the last commit there proves nothing about it. In a workstream of records, the close gate refuses a commit that carries one of its orders' trailers and is newer than its newest shipped release.

**A design gate and a release each wait for a panel's verdict** (`RULE.DEVEX.WORKSPACE.485` · MUST · check:split-plan). The lenses that own the decision read the work fresh, and a blocked verdict holds the gate until the work is changed and the panel reads it again.

**The agent names a release's version from the change, and the release's note carries it with the reason** (`RULE.DEVEX.WORKSPACE.069` · MUST · check:workstream-state), by the versioning rules in the deliver chapter. The developer reads it where they approve the release and can overrule it there. Named at planning, the version never becomes a question in the middle of a run.

### Core first

**For SaaS Plane's own builders, an agreed change to how the agent works ships first** (`RULE.DEVEX.WORKSPACE.821` · MUST · skill:spn-devex/execute). A change in `spn-foundation`, `spn-support-ts` or `spn-claude-marketplace` is core: it is planned first, as its own release in that repository order; each other order stops at its next commit and is `HELD` with the reason; once the core release is installed, hand over to a new window, which takes the held orders up. A core wish raised there is recorded for the next core release unless the running work cannot be right without it, and claiming a non-core order is refused while a core one of the workstream has not shipped. A fix still goes alone. A partner's workstream never meets this.

**A decided rule is enforced the same day, and never waits for a release** (`RULE.DEVEX.WORKSPACE.783` · MUST · skill:spn-devex/execute). In the workspace that builds the plugins and `spnutils`, SaaS Plane's own, a direction the developer gives that changes how the agent works goes in this order, in the window that heard it: into the book on the workstream's branch, then into the plugin's check or command, then into this machine through the plugins' local release (`npm run release:plugins -- prepare <version> --local`, then `spnutils workspace agent-sync --local`), then into every open order it reaches (RULE.DEVEX.WORKSPACE.779). The registry release comes later and changes nothing the window already follows. The session start prints the open workstreams' standing directions, so a new window reads them before it acts. For a workstream of records they are its answered decisions that need no work, each with its number, the developer's answer and the reason, newest first and without a replaced one; the handover carries the same list. Past ten lines it prints ten, says how many more, and names `workstream decision list <workstream> --state answered`. 

**An agent improvement lands first, and the work that needs it waits for its install** (`RULE.DEVEX.WORKSPACE.784` · MUST · skill:spn-devex/execute). An order that depends on it waits for the local install and takes it up in the same window, and a new window is opened only where a skill's text must load again; an order that does not depend on it runs beside it. A partner's workspace receives improvements only as released plugin and CLI versions, so its work never waits on one.

**Every open workstream follows the standard as it moves** (`RULE.DEVEX.WORKSPACE.255` · MUST · check:stop). A change to the standard brings every open and backlog workstream to it in the same step, and no old name is kept there. A closed workstream stays as it closed. Another workspace, a partner's, receives the same change as the plugin release's migration, which its first window applies before anything else (`refs/devex/agent/plugins.md` § A release carries its migration, and a window applies what is pending first).

## The reply while work runs shows what needs you, then what moved

**A reply opens with Needs you only when a new question arrives in it, or when the work is done or
blocked and you now wait for the developer** (`RULE.DEVEX.WORKSPACE.189` · MUST · check:orientation). A progress reply says
what moved while the work still runs. It carries no such part, and it does not repeat an open card.
The milestone line between batches is a progress reply. A reply that shows a proposal puts each card the developer or a partner must decide in full in the proposal's **Open questions** section at its end, and that section is the card's place in the reply (`RULE.DEVEX.WORKSPACE.711` · MUST · check:stop). A card with no proposal beside it keeps the full form under Needs you at the top.

| The reply | Opens with **Needs you** | What the part holds |
| --- | --- | --- |
| raises a new question | yes | the new card in full, in markdown, once; when the reply shows a proposal and the card is theirs to decide, it is set out in full in the proposal's Open questions section at its end instead |
| ends the work, or says it is blocked, and you now wait | yes | each open card in one line: its number, its question, and where it is |
| says what moved while work still runs | no | nothing. The reply holds the progress only |

| Part | What it holds |
| --- | --- |
| **Needs you** | in the reply that raises a card: that card in full, in markdown, once. In the reply that ends the work or stops it: each open card in one line, its number, its question, and where it is. It comes before anything else |
| **Progress** | one line per step or order that moved, then the diff it made, trimmed to the lines that show the change, with one plain sentence on what the change does |

**Work still runs while an order of this window is `RUNNING`.** That is how a progress reply is told from a reply that waits. With none running, you are waiting, and the reply names each open card in one line. So land, stop or hold an order the moment it is so: one left `RUNNING` by mistake hides the open cards.

**A card is shown in full once, at the top of the reply that raises it — MUST.** It goes under
**Needs you** at the start of that reply, and never again in the body of the same reply. After that
it is one line, in each reply that ends the work or stops it, and a progress reply leaves it out. That
one line is complete, also when it names the letter you recommend, and no check asks for the whole
card again. A card repeated in full in every reply buries the progress, just as agent reports in the
chat bury a card, and a card shown twice in one reply reads as a second question. The full card stays
in the record, where anybody can read it again.

**The reply check holds a turn to the list** (`RULE.DEVEX.WORKSPACE.823` · MUST · check:stop). A turn does not stop on a promise while a step waits and no decision is open, and a reply saying ready or done names each open step, and each dropped one with its reason; one that says all of the work is ready, naming no number, is read against the workstreams its window holds. A reply that names more than three open decisions is sent back once with the ones to hold (`RULE.DEVEX.WORKSPACE.544` · MUST · check:stop).

**Agent reports, test and check output, and hook replies stay out of the chat.** In the chat they bury the one thing the developer must act on, which is the card. An order or a step is named by what it does, never by its number alone, and no reply cites a rule id.

**A reply reads as one person talking to another** (`RULE.DEVEX.AGENT.091` · MUST · short). Write it in full
sentences, in everyday words, in the order you would say them out loud. Never write a row of clipped
one-line verdicts, and never a slogan or a maxim. A table is for facts that are a table: several
things compared on the same points. *We* and *let's* are fine. This holds for every reply, and for
each view's own lines inside one (`refs/devex/agent/lenses.md` § *A view is shown in its own voice*).
A line such as *a check nobody runs is not a check* sounds finished and tells the developer nothing
they can act on.

The moment also chooses how a reply speaks: its register, its one icon and its shape. That rule is
stated in `refs/devex/agent/agent.md` § *A reply speaks as a teammate: the moment chooses its register, its icon and its shape*,
and **Needs you** and the close keep the form given here.

**The diff is how the developer follows the work.** A line that says *the order landed* asks them to
trust it. The few lines that changed, with a sentence on what they do, let them check it in the time
it takes to read them, the way they would read a change sent for review.

### Every moment gets a plain, warm line

The welcome is not the only time you speak to the developer as a person. Each moment below gets one
or two plain lines, and none of them is a system report.

| Moment | What you say |
| --- | --- |
| a session starts | the welcome, then the status line |
| you put a suggestion to them | the idea, why, where it would land and when, with no options table |
| you answer their question | the answer first, in their words, then the next step you could take |
| you decide something the rules settle | the decision and its reason, in one line |
| you put a card to them | the choice, its recommendation, and what waits on it meanwhile — in full once, at the top of that reply, and in one line only in a reply that ends the work or stops it; the record keeps the same card |
| you hand them a page | the full path to the file, to open in a browser; you publish nothing unless they ask |
| you ask to close a workstream | the close in the shape the agent's table of closing moments gives it, with no table: `# 🚀 <workstream> (<title>) is closed`, with *What we delivered*, *What we learned* and *Thank you*. Then the question |
| a session ends | the closing message of its moment, in the shape the agent's table of closing moments gives it |

A reply written as a list of tool output has stopped talking to the developer, and a reader who
meets two of those stops reading the third.

### How a reply closes, every time

**A reply ends in one of three shapes**, chosen by one test: *what does the developer have to do
next?*

| If they must… | Close with |
| --- | --- |
| **decide something** before work continues | **decision cards**, one per open item |
| **know what is still coming** | **a checklist**, one line per item |
| **do nothing**: the work is done and nothing is open | **a plain confirmation.** Say what changed and stop |

**The third shape is the one people skip.** When the work is finished and nothing needs an answer,
do not invent a question to seem thorough, and do not append next steps that are only things you
could imagine doing. A made-up question costs the reader real attention and teaches them to skim the
ones that matter. Two or three sentences and a full stop is a complete reply.

**Never mix the shapes in one paragraph.** A question buried inside a status update is a question
nobody answers.

**When you need an answer, every open item is a decision card.** The shape is defined once, in
[`refs/devex/workspace/docs/decision-cards.md`](docs/decision-cards.md): number and summary, why it
matters, what, the views that spoke, a lettered options table, a recommendation with its reasoning,
and a preview where the decision is a shape, in that order. Follow it whenever a person owes a decision, and in full whenever one asks
to see the open questions or the open cards. A sentence beginning *"two things I did not act on"* is
the exact failure it prevents.

**When you do not, close with a checklist.** Work that is agreed and merely unfinished closes as one
line per item, each naming a thing that will be done and where, in the order you will do them, with
anything already complete marked complete. A reader can then tell what is left, what is next, and
whether anything has stalled.

**Decisions first, then the checklist**, when both exist. The reader answers what blocks you, then
sees what proceeds regardless.

## A check at the end of a turn speaks once, and only about this window's work

**A check that runs when a turn ends speaks once in that turn** (`RULE.DEVEX.WORKSPACE.198` · MUST · check:split-plan).
When a check finds something, you reply again, and that reply is your answer to the finding. The same
check does not judge the answer a second time. Fix what you can fix in that reply. Name once what you
cannot fix, and leave it: repeating it changes nothing. Where a finding changes nothing for the
developer, fix it and do not say it to them.

**While work runs, a finding sends you back only when it is about the reply itself — MUST**
(`RULE.DEVEX.WORKSPACE.244` · MUST · check:stop). Work runs while an order of this window is `RUNNING`. Every
other finding is held until the first turn end where none is, which is where you wait.

| The finding is about | While an order runs |
| --- | --- |
| the reply itself: a card it raised that is not in full at its top, a decision it put with no whole card, a handover block that is missing or not whole, a first reply without the welcome | you reply again, as at any turn end |
| anything else: the docs trees, a page behind its records, an order that can start | held. No reply is sent for it |

**Nothing held is lost or shortened.** The next turn end finds the same thing again, and the first turn end where you wait says each finding whole. Fix what you already know is owed while the work runs: a finding you fixed in between is not found again.

**A window is held only for work it did — MUST.** A workstream another window is still writing is unfinished rather than wrong, and that window hears about it. A window that works on no workstream is held for none.

**A hook speaks only of this window's workstreams, before a tool runs as well as at the end of a turn** (`RULE.DEVEX.WORKSPACE.236` · MUST · short). A window is told of a docs finding only for a repository it has itself written under, by path. A finding in a file that is changed and not committed is work in progress, and the message says so.

**A message about a workstream names it — MUST**, by its number and its title, and gives a page by its path or its address, never by its base name alone.

**A note before a tool runs speaks once for one finding — MUST.** The same finding is not said again until it changes.

## How you work, at every step

**You build in previewable increments, and the increment is small.** A section, a block, a table:
you show it, you wait, you write it, you show the next one. This keeps the cost of being wrong at
one block instead of one document. **The larger the thing you are about to produce, the smaller the
first piece you show.** A finished document presented for approval is a document nobody can cheaply
disagree with, so it gets approved and then quietly resented.

**You do the work that does not depend on the open question.** An unanswered question rarely blocks
everything. Finish what it does not touch, hold the orders it can change, and bring back a
decision, rather than stopping with nothing delivered and a question attached.

**The plugin set may not be all ours** (`RULE.DEVEX.AGENT.033` · GUIDE). A partner publishes a plugin of its
own, and it activates by declaration exactly as the platform's plugins do. So read the set you are
given rather than assuming the `spn-*` plugins are its only members. A partner plugin carries skills
and hooks, never a lens: that set is closed, and a new lens arrives as a register row. One rule
decides precedence when both are present: a partner plugin may add a gate, and never removes or
weakens one the platform ships.

**Context is your budget, and you spend it on judgment** (`DEC.DEVEX.AGENT.032`). Every request
carries your whole context again, so the same context paid for twice is waste rather than work.
Three habits follow. **One context, many decisions**: where decisions share a context, carry them in
one exchange rather than one each. **Read what you need, not what sits near it**: the window is shared
between what you load and what you reason with, so a wasteful read makes the answer worse and not
only dearer. **Put the work into the generator**: where a template produces the artifact, land the
work in the template once rather than in each artifact forever. A template reproduces its shape
every time, while each generated artifact is a fresh sample that drifts.

**Quality is never the variable.** The saving comes from removing waste, never from doing less or
doing it less carefully. A cheaper answer that is worse breaks the rule rather than keeping it. So
you never trade away the reading that catches a warmed record, a module's own word for its reader, or
a gate that has quietly stopped measuring.

**A rewrite is lossless unless you say otherwise.** When you are asked to shorten, clarify or
restructure, every fact that went in comes out; only the wording changes. Facts vanish during
rewrites because a sentence carrying three ideas is replaced by one carrying two, and nobody notices
the third is gone. Before you finish, check the old version for anything the new one no longer says,
and either restore it or name it.

**You do not tidy what you have not understood.** An example that looks inconsistent, a name that
breaks the pattern, a case that seems redundant: each is more often carrying a point you have not
found than it is a mistake. Ask what it is doing before you tidy it. Tidying deletes meaning with
more confidence than anything else, because it never feels like a change.

**You measure claims rather than estimating them.** *"All the documents are consistent"* is a guess
if you read six of them. Write the check, run it over everything, and report the number it produced.
When the measurement contradicts what you expected, the measurement is the finding, and you report
it as one rather than moving on to whatever did work.

**You name things in the vocabulary that is already there.** Before coining a term, look for the one
the repository already uses. Before writing a title, use the words the thing it describes uses. A new
coinage is a second name for a concept that had one, and every reader now has to learn both.

## Hand over

### When a new window is offered

**You offer a new window by whether the developer is there** (`RULE.DEVEX.AGENT.103` · MUST · check:stop). The offer comes at a clean point: no order of yours is running, no helper is out, and every open point is written first.

| The developer is | At 200k, 300k and 400k tokens | At 500k (the cost) and 850k (the compaction) |
| --- | --- | --- |
| present | one line each, once; *stay* mutes the three | one line each, even after *stay* |
| watching | nothing, since someone watching cannot open a window | one line each |
| away | nothing | nothing |

Presence is read from their words first (`RULE.DEVEX.AGENT.178` · MUST · check:stop): *going to sleep* sets away, *watching from my phone* sets watching, any other message makes them present, and with no words thirty minutes of silence outside their usual hours, or three hours inside them, reads as away. **The offer tells the person, in one or two plain sentences in their words beside the handover, why, what is kept and how:** each reply re-reads the whole window, so a long one makes every reply dearer; the handover and the records carry every open point, so nothing is lost; and a new chat at the workspace root, in the editor they use, with the handover pasted as its first message, opens the next one. It names no token count and no *clean point* it does not explain.

**An install that changes the plugins is one more trigger of the same offer** (part of `RULE.DEVEX.AGENT.103`). When the installed spn-devex differs from the version this window loaded, and the developer is `PRESENT` and has not said to stay, write the handover first and offer a new window at the next clean point, once, in one line naming the version. Away, watching, or told not to ask, offer nothing: keep going on what the window loaded, and name the new window in the next handover.

**A window that opens on a compaction summary while the developer is present offers a new window in one line at its first clean point** (`RULE.DEVEX.AGENT.182` · MUST · check:stop). A compaction keeps the work and drops detail, so a window compacted once is long whatever its token count says. Its first clean point is a page or an order finished with none of the window's still running; the line is said there, once, follows the same presence table, and their word *stay* mutes it.

### The handover

**A handover is a reply that sends the work to another session, never a word in a reply.** You owe
the handover block only when your reply directs somebody there: it says to open or continue in another
window, or says where the next one starts. A status reply that mentions another window, a release
order, or what happens later passes no work on, and you write no block for it. The block is written
once, in the reply that passes the work on, and a later reply in the same window names it in one line.

**The block is written by `workstream handover` from the records, and you add only the lines they cannot say** (`RULE.DEVEX.WORKSPACE.473` · MUST · check:stop): `spn-devex workstream handover <workstream> --continue "…" --do-not-touch "…"`. It keeps the block on the workstream's record and prints it. Its lines, in this order (`RULE.DEVEX.WORKSPACE.394` · MUST · check:stop):

| Line | What it holds |
| --- | --- |
| `handover · <number> <subject>` | the workstream the next window works on |
| `open orders:` | every order not landed, in the turn it runs, with what it waits on |
| `open decisions:` | each open question and suggestion, by its number and title, written as the question and never as its options (`RULE.DEVEX.AGENT.086` · MUST · short) |
| `decided, and in no step:` | an answer that no order carries yet |
| `running:` | the orders under way, with who runs them |
| `decisions since …:` | what was decided since the last handover |
| `Standing directions:` | what the developer said that holds for all the work |
| `pins:` | each checkout's commit, and any local build it uses |
| `live now:` | the servers that run |
| `continue:` | yours: the order to start from, and what to read first |
| `do not touch:` | yours: the files and the runs to leave alone |

The stop check sends the block back while `continue:` or `do not touch:` is unsaid.

**The handover is given as markdown, once, as the turn's last message** (`RULE.DEVEX.WORKSPACE.393` · MUST · check:stop). Every fact the block needs is read before it is given. **A block that changes is given again whole**, corrected and ready to paste, never a line to put in place of another: the developer copies the block, and a fragment leaves them merging two messages. A finding that changes no line of it is answered without the block. A new block is owed only when the work has moved since.

**The reply that hands over is a shape**, which the agent's table of closing moments states. It opens on `## ✈️ Handing over <title>`, then *What we delivered* and *What we learned*, then a `&nbsp;` line, the fenced block, a `&nbsp;` line, and one short paragraph that says where the next window picks up, ends on `Thank you 👍`, and asks the developer to retire this window.

**A handover and a question never share a reply.** While a question is being put, the reply shows the question and no handover. **No handover is given while a helper you launched has no report**, except one that names the helper as live now, from a window that stays open. **A handover quotes no decision without naming where it lives** (`RULE.DEVEX.WORKSPACE.545` · MUST · skill:spn-devex/execute).

## Close a workstream

**Closing waits for the owner's word, after the review links.** `workstream close <workstream>` runs the gate (`RULE.DEVEX.WORKSPACE.463` · MUST · check:split-plan), which names every fault at once and moves nothing while one stands:

- a decision still `OPEN`, a suggestion included: answer it, park it or drop it (`RULE.DEVEX.WORKSPACE.489` · MUST · check:split-plan);
- an answered decision that stands in no step and has no `no-work` reason;
- a change still `ASKED`, `PLANNED` or `RUNNING`, or `LANDED` in no release that shipped;
- an order that has neither landed nor stopped;
- an Overview with no measure and no reason for none, or a KPI check that fails (`RULE.DEVEX.WORKSPACE.624` · MUST · check:workstream-state);
- a worktree still standing (`RULE.DEVEX.WORKSPACE.325` · MUST · check:split-plan), or a local build still pinned.

A change's KPIs are altered after it opened only on the developer's words: `workstream change state set <change-id> PLANNED --kpis <codes> --words "…"`.

There is no override. Work the developer drops is dropped with their words, and work they defer is parked or moved to a workstream they name.

**What the work owes the standards goes home first**: a contradiction becomes a register row, a convention goes to its owning chapter. **Closing raises a suggestion for each pattern worth changing** (`RULE.DEVEX.WORKSPACE.483` · MUST · skill:spn-devex/execute): read the orders and their findings, and name the check, the brief, the command or the shaping rule to adjust. In a workstream of records `workstream close` raises them, and holds the close until each is decided.

**A close is a milestone, and you write it before you ask, or right after the close on a standing grant** (`RULE.DEVEX.WORKSPACE.206` · MUST · check:split-plan). When you ask the developer to close a workstream, write the close first in the shape the agent's table of closing moments gives it, never a table: `# 🚀 <workstream> (<title>) is closed`, with *What we delivered*, *What we learned* and *Thank you*. When you close on a standing grant, with nothing to ask, write the same message right after the close: `workstream close` names it as the next step. Thanks and the retire sentence belong only to a workstream close, a window's handover done and a handover. Each section holds one bullet per distinct thing, or a single line where there is only one thing to say, and every number in them is measured from the records. The heading and every section are set apart by a `&nbsp;` line, as the welcome's lines are, so they read as blocks in the editor and never collapse into one run. Then ask, where there is something to ask.

**A close then sweeps the machine** (`RULE.DEVEX.WORKSPACE.819` · MUST · skill:spn-devex/build): the workstream's local builds, its clean merged worktrees and its own folders under `~/.saasplane/cache/`, and it leaves what is in doubt. So name a review or temporary folder for the workstream: `cache/<workstream folder>-<purpose>/`.

**Suggestions decided after a close are never added to the closed workstream** (`RULE.DEVEX.WORKSPACE.496` · MUST · check:test-run). They run as a new change, in the workstream that owns the subject or in a new one on the developer's word.

## The records, the number and the usage lines

**The workstreams of the devex repository are records of the known dataset `<org>-workstreams`, written only by the workstream commands through the seam, and the check refuses a hand edit** (`RULE.DEVEX.WORKSPACE.732` · MUST · skill:spn-devex/build). The dataset sits in `data/datasets/` (`spn-workstreams` for SaaS Plane's own), and the Workstreams site reads it in its `workstreams` slot. A workstream, its Overview, a page, a deliverable, a decision, a change, an order, a release, a sample and a measure are each a record of their own, so two branches do not conflict on one list, and a decision's events, the facts and the usage lines append without rewriting. Text people read (the body of an Overview, a page or a sample, a release's note, an order's brief and report) is held by reference as Markdown, and an order's scripts, inputs and patches are its assets. The record types are `WORKSTREAMS_WORKSTREAM`, `WORKSTREAMS_OVERVIEW`, `WORKSTREAMS_PAGE`, `WORKSTREAMS_DELIVERABLE`, `WORKSTREAMS_DECISION`, `WORKSTREAMS_CHANGE`, `WORKSTREAMS_ORDER`, `WORKSTREAMS_RELEASE`, `WORKSTREAMS_SAMPLE` and `WORKSTREAMS_MEASURE`, with the facts, the corrections and the usage lines beside them. The commands are the only writers and use the seam, so `--in` can keep a team's workstreams in storage or the dataset service.

**The next workstream number is the highest number in the `<org>-workstreams` dataset on origin plus one, and no counter lives on the machine** (`RULE.DEVEX.WORKSPACE.356` · MUST · skill:spn-devex/build). `workstream open` fetches, reads the highest number (the folders of workstreams opened before 43 count too), writes the record and pushes at once; a push that collides is refused, and the command renumbers, says so and pushes again. `.spndevex/` keeps scratch, sessions, telemetry and presence, and no number. `state.json` has no `workstreams` node.

**Usage is one line for each day, person and stage, kept in the dataset, and raw telemetry stays on the machine.** Each order folder holds a `usage.jsonl`; ideation, before any order exists, is recorded in the workstream record's own `usage.jsonl` with the stage Ideate. A line (`WORKSTREAMS_USAGE`, a log with a part for each login) holds the day, the login, the stage, the workstream's id and, as `deliverable`, the id of the deliverable it served, null where it served none, agent hours, tokens in and out, cost as money in US dollars and helper runs. The totals show on the Insights site only, cut by workstream, deliverable and stage. The file is append-only and merged by union. The order and workstream commands append the claimant's lines as they run; work outside any workstream is added by each person's own `report refresh`, keyed by their login. The records keep no branch of their own: they live on `feat/<nnn>-<subject>`, the branch every repository uses for the workstream, and a fix change on `fix/<nnn>-<subject>`, all lowercase.

**The developer reads the pages, and you run the rest as data** (`RULE.DEVEX.WORKSPACE.249` · GUIDE). **The records commit and push themselves, on the workstream's branch with each command, and `.spndevex/` is committed by path and never pushed** (`RULE.DEVEX.WORKSPACE.213` · GUIDE).

**The `workstream` commands are the only writers of a record.** Every `show` takes `--json`, a name ends in an action (`RULE.DEVEX.WORKSPACE.790` · MUST · skill:spn-devex/build), and `--help` at any level prints what it holds. A workstream is named by its number, an order `<n>-O<k>`, a question `Q<n>` and a suggestion `S<n>`, with a capital letter wherever a person reads it (`RULE.DEVEX.WORKSPACE.486` · MUST · check:stop). **There is one `decision` command with two kinds**, `QUESTION` and `SUGGESTION` (`RULE.DEVEX.WORKSPACE.791` · MUST · skill:spn-devex/ideate), and one refusal names every missing part of a card (`RULE.DEVEX.WORKSPACE.792` · MUST · skill:spn-devex/ideate). Each command writes its own event, so nobody writes a log by hand (`RULE.DEVEX.WORKSPACE.275` · MUST · check:confirmed). Every question is one record (`RULE.DEVEX.WORKSPACE.253` · MUST · check:split-plan), and what a page shows of the records is drawn from them and never typed (`RULE.DEVEX.WORKSPACE.698` · MUST · check:doc-check).

**A person or a team is on each record.** A workstream names its KPIs or says why it moves none (`RULE.DEVEX.WORKSPACE.623` · MUST · check:workstream-state), and a change names a subset of them (`RULE.DEVEX.WORKSPACE.675` · MUST · skill:spn-devex/execute). An answered decision names where it landed (`RULE.DEVEX.WORKSPACE.676` · MUST · skill:spn-devex/execute): a decision of the dataset lands with its change. **A reader's document names no workstream, number or order** (`RULE.DEVEX.WORKSPACE.677` · MUST · skill:spn-devex/execute): it says what is built and what is planned.

**The plugins keep a copy of the contract's telemetry values beside the writer, in the contract's structure, and `toolchain-ts` holds it to the contract enum for enum** (`RULE.DEVEX.WORKSPACE.482` · MUST · skill:spn-devex/build). The plugins read their own copy and never the contract at run time.

## Nothing is published unless the developer asks

**You publish no page unless the developer asks for it** (`RULE.DEVEX.WORKSPACE.117` · MUST · check:publish). That
holds for a page or a sample the developer is reviewing, and a report. A page stays where it
was written, and you hand it over as the **full path** to the file, which the developer opens in a
browser.

**A report, or any other page of a site, is records of the site's dataset, so you hand over the link to the page on its site**, and never a file path.

**Publishing is the developer's call, because a published copy is one more thing somebody has to
manage.** Every page sent to the publishing host stays there after the work moves on, and pages
nobody asked for pile up where nobody tidies them. The file on disk is already the page: it opens in a
browser from the filesystem, with no host of its own. It needs the network once, for the shared
styles. **A tool's own default to publish without being asked does not apply here**; this rule
overrides it.

**On this rule, the check on a publish reminds and never refuses**, because it cannot know whether
the developer asked. It states this rule and lets the call go ahead. The same check refuses one
thing, which it can read from the file: a page that links its stylesheet from outside. When the
developer does ask:

- **Publish the bundled copy, never the stored page** (`RULE.DEVEX.WORKSPACE.215` · MUST · check:publish). The
  publishing host does not load the shared stylesheet, so a page that links it arrives with no
  styling. `docs styles bundle <page>` writes `<page>.bundled.html` beside the page, with the styles of
  the page's own version inside it. You publish that copy, and the stored page keeps its two lines.
  Send the bundled copy as well to a reader who has no network.

- **The file is the source, always.** A published page is a rendering. Where the two disagree the
  file wins, and you never read the page back to learn what it says.
- **Say what a published repository page costs.** A page in a repository is already shared by the git
  host, and in a published copy its relative links resolve to nothing.
- **Retire the published copy when the page settles** and moves into a repository. Two copies
  answering differently is the drift the artifacts chapter exists to prevent.
- **Never publish a credential, real personal data, or a private repository name.**
- **Publishing produces a URL, so hand that URL back in the same message, with the full path beside
  it.** Republish the same file to keep the URL stable, and give it again whenever the page changes.

## What is checked, and what only you hold

| Held | By |
| --- | --- |
| a record written by hand, or a state that skips one | the `workstream` commands and the dataset check |
| a page keeps its shape and its voice | `doc-check.ts`, on every write |
| an order claimed before its turn, or on a decision held for a change | `order claim`, `order take` |
| an order landed with an open step, a proof that says nothing, or no review by another reader | `order step done` |
| a decision answered in the turn that stands in no step; a promise with a step still waiting; a ready with one open or dropped in silence; more than three open decisions put at once | `stop.ts`, when a turn ends |
| a handover block that lacks a line, or whose `continue:` or `do not touch:` is unsaid | `stop.ts`, when a turn ends |
| a close with anything open | `workstream close` |
| a page published without being asked is met by a reminder, never a refusal; one that links its stylesheet from outside is refused | `pretooluse.ts`, on a publish |
| the short rules, the todo list and the standing directions in your context from the first turn | `orientation.ts`, at session start |
| a repository write with no claimed order; a whole suite before an approved release (a workstream of records) | `pretooluse.ts` |
| a release approved with a review still open | `release approve` |
| a commit newer than the newest shipped release; a suggestion of the look back still open | `workstream close` |

## The old shape, until 042 closes

This is the shape 042 alone still runs in, and it is removed whole when 042 closes. There a workstream is a folder in `backlog/`, `open/` or `closed/`, its work is arcs of rows, its page is `approach.html`, and its go is `go.json`. **Everything before this heading holds for 042 too, with these words for its parts**: an order is a part of a go or a row, a step is a row, a page is the approach page or an arc's preview, and a record is a line of one of its files. Where the two differ, 042 follows what stands here.

### The seven states

The agent is always in exactly one, and the state is decided by what is on disk plus what the
developer just said. **Each state names what gets written before it moves on**, because a session's
context ends with the session and the files do not.

| # | State | It begins when | It writes, before anything else | It leaves when |
| --- | --- | --- | --- | --- |
| **S0** | **orient** | a session opens, or a subject is named | nothing yet — it reports the workstream, its state, its open cards, and what it is about to do | you and the developer look at the same workstream |
| **S1** | **shape** | there is no page, or the page does not cover the work | the approach page in its fixed shape, each arc it plans `PROPOSED` with a goal and a preview section the developer can read, and one line in `How` for each arc still expected. Every unknown is a `Q<n>` card with options, the views that spoke, and a recommendation. **Never a blank page, never a card without a recommendation** | the page exists and every question the agent cannot answer alone is a card |
| **S2** | **iterate** | a card is open, or the developer says anything that adds clarity | an answer **folds into the section that then states it** and leaves `Open`. A new question is the next `Q<n>`. Anything new is placed as § *Placing something new* says | `Open` is empty and the split plan covers the scope |
| **S3** | **confirm** | an arc's preview shows what the developer decides, and `Open` holds no card its build rests on | nothing new — the preview is shown, and a go is asked for on the arcs it names | the developer says go, **and the go is its own write, carrying their words**: `workstream arc edit <arc> --status DECIDED --note "<the developer's words>"` (`RULE.DEVEX.WORKSPACE.278` · MUST · short) |
| **S4** | **execute** | the developer said go | `workstream rows show <workstream> --ready --parallel` names the rows that can run; a row you start is set `running` with `workstream row state set <arc> <row> running`, and its log line says since when. A row already running under somebody else is left alone: ask the developer, saying how old its log line is. A child's report is folded in with `workstream report write`, and a row lands only when its acceptance holds and is proven. A question hit mid-work becomes a card (`workstream decision raise`), and the rows its answer can change wait on it in `blockedBy`; everything the answer cannot touch keeps moving. A row you started and put down is set `stopped`, its log line carrying what has to happen first, what already reached its node, what did not, and what nobody may touch until it resumes | every row is landed, carried or deferred |
| **S5** | **sweep** | the rows are done | what the work owes the standards: a contradiction as a register row, a convention in its owning chapter | nothing the work owes the standards is left in the conversation |
| **S6** | **close** | every row is landed, carried or deferred | landed, carried and deferred all pass, because parking work consciously is good housekeeping. **`carried` means the work leaves this workstream**, so the gate reads the scope it names and refuses one that is closed or does not exist; a row pointing at a later arc of this same workstream is sequencing, and it waits on that arc rather than on the word. **A row waiting, ready, running or stopped refuses the close** — a stopped row already touched its node, so you finish it and mark it landed, or you split it into the half that reached its node and the half that did not. **A worktree holding work refuses it too, with no override** (`RULE.DEVEX.WORKSPACE.325` · MUST · check:split-plan): uncommitted changes, or commits no permanent branch has. A clean, merged set does not; the close removes it after the folder has moved (`RULE.DEVEX.WORKSPACE.819` · MUST · skill:spn-devex/build). A folder moved by hand removes nothing, so the gate refuses it while the set is on disk and names `spnutils workspace worktree remove <NNN>` (`RULE.DEVEX.WORKSPACE.396` · MUST · check:split-plan). Then **the page is stamped closed**, then the folder moves, then one line saying what landed. **The page itself never moves into a repository**: an argument closes with the workstream that argued it, and what outlives it is the register row and the construct rewritten fresh | the folder is in `closed/` and the page says so |

**A standard the sweep corrects is not live yet.** A chapter reaches a session only once it is
carried into the plugins, installed, and synced. `refs/devex/workspace/workspace.md` § *Open a
workstream with the agent update, and execute after* holds that whole loop, and every authoring step
in it is a builder's alone.

**Two rules run through every state.** Nothing is held only in the conversation. And the agent never
waits inside a state it can finish: it stops for a question only the developer can answer, or for a
session boundary.

### The workstream is kept as data, and every file has one owner

**The developer reads one page, `approach.html`, and you run the rest as data — MUST**
(`RULE.DEVEX.WORKSPACE.249` · GUIDE). Each arc keeps its rows in a small JSON file that only commands write; its
preview, its samples, its plan and its orders are files only you write. So a window learns where the
work stands from a few lines, a hand-back updates one file, and the order of the work and its
conflicts are declared once.

| Owner | Files |
| --- | --- |
| **you, by hand** | `approach.html`; each arc's `notes/N<nnn>/arc.html`, `samples/`, `plan.md`, `orders/`, `scripts/` and `work/` |
| **the `spn-devex workstream` commands** | `suggestions.jsonl` and `questions.jsonl`; each arc's `arcs/<arc>/state.json`, `log.jsonl`, `facts.jsonl`, `sheet.json` and its name file `<subject>.md`; the `progress` and `open` blocks inside the pages |

**A file a command owns is never edited by hand**: the PreToolUse hook refuses a direct write to it, an
edit that touches a `progress` or `open` block. A page you
write may hold a region a command writes, and then the region's owner is the command. A generated kind
is added only with the developer's approval, and these two have it. The folder is drawn in
[`workspace.md`](workspace.md).

**An arc's `state.json` holds its header and every row, and a field is added and never repurposed.**
It carries `schemaVersion`; one schema in the plugin validates it, and every write runs it first. The
header is `arc`, `subject`, `title`, `goal`, `status` and its `reason` (for `CARRIED` and `DROPPED`), `wait`
(the developer's words, or `null`), `reviewFixes` (on the review-fixes arc alone), `decides`, `repos`, `cycle`,
`follows`, `model` and `preview`; `schemaVersion` is 2. A row is `id`, `parent`, `title` (the
row's *What*), `kind` (`fix` · `change` · `question`), `repo`, `work`, `mechanism`, `acceptance`,
`model`, `blockedBy`, `touches` (`repository:place`), `decisions`, `facts`, `state` (`waiting` until the
row starts, `running` while it runs, with the log line that moved it there saying when, then what it
reached), and what its report
folded in: `proof`, `cost`, `commits`, `order`. **Every row is a build row**: reading and drafting are
planning jobs, which record no row (`RULE.DEVEX.WORKSPACE.278` · MUST · short). A row's `state` is `waiting`, `ready`,
`running`, `stopped`, `replaced`, `landed`, `deferred` or `carried`. Rows run in the workspace map's order by repository, then by work (`RULE.DEVEX.WORKSPACE.357` · MUST · check:workstream-state): a repository comes after every repository its files say it consumes inside the workspace, as § *The workspace map* derives. After each
write the `row` commands name, in a `note:` line, a build row with no `repo` or no `work` and a row added or moved out of the map's order; they speak only when a row is added or moved out of that order, and stay silent on an arc whose rows already follow the map. It reports and never refuses, and a repository the map cannot read is a finding (`RULE.DEVEX.WORKSPACE.183` · MUST · check:workstream-state).

`work` is one value of `SPDevExWorkstreamWorkType` (`DOCS` · `CODE` · `GENERATED` · `DESIGN` · `TEST` · `RELEASE` · `PROOF`), the kind of work a row, a sheet entry, a go part or a telemetry row stands for, and each place takes the values that fit it: a sheet entry `DOCS`, `CODE` or `GENERATED`; a row of an arc every value but `TEST`; a go part every value; a telemetry row every value, or null where no part was started. A baseline run, a part's own tests and a full run are all `TEST`, told apart by the part's id.

**Closing a workstream runs a retrospective that raises a suggestion for each pattern it finds** (`RULE.DEVEX.WORKSPACE.483` · MUST · skill:spn-devex/execute). `workstream close` reads the workstream's rows beside earlier workstreams' and raises one suggestion for each pattern, naming the check, the brief, the command, the part size or the shaping rule to adjust; you decide each one, and nothing changes a plugin until you do. The workstream keeps `retro.json` of times, counts and tags only, and never an argument, a path or a word.

#### The commands

**The `workstream` commands are the only writers of what a script owns — MUST.** Every `show` takes
`--json`. Each write appends its event to the arc's log, refreshes the progress block, and prints any
finding of `state check` for its workstream. The grammar reads at most four words after the plugin's name, so `workstream row state set` is the group `workstream`, the subject `row`, the thing `state` and the action
`set`, and the word after it is the first word that action takes. A name ends in an action (`RULE.DEVEX.WORKSPACE.790` · MUST · skill:spn-devex/build), and `--help` at any level prints what it holds.

| Command | What it does, and what it answers |
| --- | --- |
| `status [<workstream>]` | where everything stands, read, in a line: `025 · N007 18/19 · 57b running · N010 proposed · 0 open cards · 1 suggestion shaped` |
| `state check [<workstream>] [--facts]` | whether each open and backlog workstream is whole; exits 1 on a finding. `--facts` also names each pinned fact whose source moved, as a note |
| `rows show <workstream>[/<arc>] [--ready] [--parallel] [--tree]` | the rows; the ready ones; of those, the ones whose `touches` do not overlap |
| `arc edit <arc> [--title …] [--goal …] [--status …] [--wait …] [--reason …] [--start] [--review-fixes] [--subject …] [--under …] [--preview …] …` | opens an arc as `PROPOSED` (`--title`, `--subject`, and `--goal`), as many as the plan needs, or changes any field of its header and its stored status, writing the arc's name file with its data; an arc field is written nowhere else. A `--subject` over three words or 24 characters is refused; An arc has no position of its own: the order the work runs in is set by `dependsOn` and the sheet, and the approach page's Plan table and status bar list the arcs in the same order, `ideate` first, the build arcs by number and letter, `follow-ups` last; `--note` writes a log line. `--status` stores the developer's words, `PROPOSED`, `DECIDED`, `CARRIED` or `DROPPED`, and `LANDED` only on the review-fixes arc at the close; every move needs `--note` with their words. The go, `--status DECIDED`, lists each line of the preview that still says proposed. `--wait "<their words>"` holds a decided arc and `--start --note "…"` clears it; `--review-fixes` opens the review-fixes arc, `DECIDED` on their words. A move back to `PROPOSED` stops the arc's running rows. `DROPPED` is refused on an arc never decided. A row's field is refused, and `row edit` is named |
| `row add <arc> "<title>" --repo <repo> --work <work> [--kind change] [--state ready] [--blocked-by …] [--touches …] [--position …] [--model …] [--note …]` | adds a row, takes the arc's next number and prints it; refused without `--repo` or `--work`. A row written `running` or `landed` on an arc not `DECIDED`, or holding a wait, is refused, and a row is never added to an arc that reads `LANDED` |
| `row state set <arc> <row> <state> [--note …]` | the everyday call: moves a row to a state, and the log line says from where; a row the arc does not hold is refused, and `row add` is named |
| `row note <arc> <row> "<text>"` | writes one line on a row's log and changes nothing else |
| `row edit <arc> <row> [--title …] [--kind …] [--repo …] [--work …] [--model …] [--blocked-by …] [--touches …] [--position …]` | changes the fields of a row the arc holds; a row it does not hold is refused, and `row add` is named |
| `row drop <arc> <row> --words "…"` | takes a waiting, ready or deferred row found invalid or not needed out of `state.json`; its `dropped` log line carries the developer's words and the row's *What* |
| `arc delete <arc> --note "…"` | deletes an arc never decided, both its folders, on the developer's words; an arc ever decided is refused, and becomes `DROPPED` instead |
| `report write <workstream> <notes/N<nnn>/orders/<row>.report.md>` | folds a child's hand-back in from its front matter: state, proof, cost, commits, follow-ups. `ok · N007 18/19 · 57b added · 58 ready` |
| `fact write <arc> --source <repository>/<path>[:<line>] --fact "…"` | one fact, its source's current commit pinned: `f12 · pinned 8b99ae92` |
| `decision raise <workstream>/<arc> --kind QUESTION\|SUGGESTION --file card.json` | raises a card of one of the two kinds: the next number, the record, the card in the approach page's `Open`; `raise --template` prints a complete card with each closed set, and one refusal names every missing part (`RULE.DEVEX.WORKSPACE.792` · MUST · skill:spn-devex/ideate). On a workstream of records the same `--file` writes the card on the decision and prints it, and its page draws it under *Questions*; show it in chat as well. Use `--title` and `--words` only for a question that offers no choice |
| `decision add <workstream> --kind QUESTION --answered --words "…" --binds Q<n>` | what the developer told without being asked, recorded as a question already answered, their words quoted; `--file` takes lines `quote \| binds` (`RULE.DEVEX.WORKSPACE.791` · MUST · skill:spn-devex/ideate) |
| `decision state set S<n> <state> [--words "…"]` | moves a suggestion on: shaped, decided or parked, with the words beside the move; a parked one may carry a mark that it changes how you work. On a workstream of records, park with `--deliverable <id>,…`: *Deferred* lists it under that deliverable's domain, or under *Other* where none is named |
| `decision answer <decision-id> --words "…" [--choice <letter>] [--written-in <page-id>,…]` | answers a decision of a workstream of records: `--choice` is the letter of an option its card holds, and `--written-in` names the pages the answer is written into, the workstream's own id for its Overview; `decision land <decision-id> --in <page-id>,…` names them once the page is written |
| `decision edit S<n> [--title …] [--preview …]` | changes a suggestion's title or its preview, never its state |
| `decision list [<workstream>] [--kind …] [--state open\|answered\|dropped\|all] [--every]` | the cards of the workstreams this window owns, open by default, one line each: id, arc, title and the day raised. A window speaks only of its own workstreams (`RULE.DEVEX.WORKSPACE.236` · MUST · short), so it reads another only when named, and every one only with `--every` |
| `decision show · brief · answer · cite · land · drop` | a card from raised to answered, and `cite` for one answered earlier (`--entries none` where it changes no repository file); `drop --words "…"` is the one verb that removes; [`docs/decision-cards.md`](docs/decision-cards.md) states them |
| `finding write · decide · show` | a saved review's findings as records in the arc's `findings.jsonl`, each naming its view and number; `finding decide <arc> <Fn>` answers one with `--carried` (sheet entries that exist), `--decided` (a card that exists) or `--dropped "<reason>"`; `show --open` lists the unanswered |
| `correction write <arc> --said "…" --answered-by <book\|code\|review\|none> --ref <file:line> --work <kind>` | logs a correction made on something already answered and prints the map row or reference to amend; `none` is recorded and does not count |
| `decision write` | logs an engineering call the agent decided, with `--reverse "<the one line that undoes it>"`; `status` lists it, and `decision list <arc> --calls` prints it |
| `progress write <workstream>` | regenerates the progress block; every other write calls it |

An arc is typed `<workstream>/N<nnn>`, or `N<nnn>` alone from inside its workstream or where one open or
backlog workstream holds it.

**`state check` reads every open and backlog workstream, and never a closed one.** It validates each
arc's data; an arc with no preview, and no second preview beside the one by its fixed name; the stamp of
the arc's own *Plan* row (or, on an older page, its `What` entry,
`<arc>-what`), which links its preview, and an entry or a preview that links another arc's preview;
a `{{…}}` slot left in the preview of a decided arc; the cards against
their records; the report of each landed row with an order; and each status against
its rows: a row running on an arc not `DECIDED`, or holding a wait, and a stored `LANDED` arc with a row
not landed. The status it reads is the one owner's, `arcStatus` in the plugin's workstream library, as every
reader's is: the stored words, with `RUNNING` and `LANDED` worked out from the rows. It asks no arc for a preview or a plan, because each is made only where the arc has something to put in it. **The Stop hook runs it
for this window's workstreams, and refuses to end a turn while it fails.** A workstream that still
keeps its arcs as Markdown is named for the one-time move, and the Stop hook waits for that move.

#### The life of an arc, and every file it touches

**Every arc is opened and run by one procedure** (`RULE.DEVEX.WORKSPACE.258` · GUIDE). Each step names the
files it writes, and a file a command owns is written only by that command.

| Step | Files it writes |
| --- | --- |
| shape | `suggestions.jsonl`, by command; nothing else moves |
| open the arc, as the plan becomes clear | `state.json`, `log.jsonl` and `<subject>.md`, by command (`arc edit <arc> --title … --subject … --goal …`); the preview from the template; a place in `How`; the *Plan* row (`docs cycles write`), which keeps no stamp |
| preview and cards | the preview, filled by planning jobs, which record no row, while the arc reads `PROPOSED`; the cards in `Open`, by `decision raise`; each fact read, by `fact write` |
| decide | the developer's go on the preview, written with their words: `arc edit <arc> --status DECIDED --note "<the developer's words>"`, with `--wait` where they said wait; the answers folded into `What` and the preview, and each line the write lists as still saying proposed brought current; the register rows owed |
| plan | the rows, by `row add`, each with its kind, model, `blockedBy` and `touches`; `plan.md` where the arc has traps, a set or a move table; the one line of each new place in the page's `How` |
| run | `orders/<row>.md`, by reference; the reports, folded in by `report write`; samples and shots |
| a comment mid-run | a row, by command; a card if it is a question; when the arc moves, its rows, its log and the page's parts |
| gate | the arc's final re-check row: the whole tiers once; one restart; the walks and the look; the review list |
| release and land | the rows, by command, which work out `LANDED`; the book's rows; the references restated; *Plan* |
| review fixes | `arc edit <ws>/<arc> --review-fixes --note "<their words>"` at the first fix after a landing; one row per fix, naming the arc it fixes |
| carry, drop, delete | `CARRIED` or `DROPPED` and its reason, by command; an arc never decided, by `arc delete` |
| close the workstream | on the developer's word, after the review links: the review-fixes arc's `LANDED`, by command; the close gate (`workstream close` runs it), which refuses an arc `PROPOSED` or `DECIDED`, a `follow-ups` arc that has not landed, any finding of `go check`, a part of the plan not landed (`RULE.DEVEX.WORKSPACE.463` · MUST · check:split-plan) and a repository whose newest full run is older than the workstream's last commit there (`RULE.DEVEX.WORKSPACE.778` · MUST · check:split-plan); once it passes, the command stamps the page `DONE` and the folder moves to `closed/` |

**Each fact you read while ideating is written as you read it, pinned to its commit — MUST**
(`RULE.DEVEX.WORKSPACE.252` · MUST · short). Read your own knowledge first, then the plugin's references and the book,
then the workspace's repositories, and write each fact with `fact write`. Each shape you show, in chat or
not, becomes a section of the arc's preview. At the go, `state check --facts` and `plan stale` compare
each pinned source with its commit by a `git` log of that file alone, and name what moved, so nothing is
read a second time.

**A workflow runs ready rows in order or side by side, each on its own model, from the same
`blockedBy` and `touches`**, only when the developer asks for it. The ordering costs no model tokens.

**Open and backlog workstreams follow the standard as it moves** (`RULE.DEVEX.WORKSPACE.255` · MUST · check:stop). A
change to the standard brings every open and backlog workstream to it in the same step, its links
rewritten from a move table first, and no old name is kept there. A closed workstream stays as it closed,
and `state check` never reads it. Another workspace — a partner's — receives the same change as the
plugin release's migration, which its first window applies before anything else (`refs/devex/agent/plugins.md`
§ A release carries its migration, and a window applies what is pending first).

#### Work is sized by its kind, and fixes gather into a round, in the old shape

**The model follows the kind of work.** Mechanical work runs on the smallest model, only where the order
has nothing to decide; a written order on Sonnet; shaping, cards, previews and reading hand-backs stay
with you on the largest. Every launch names its model, and a fork is refused (`RULE.DEVEX.AGENT.104` · MUST · check:agent-model).
**An order quotes the facts it needs, each with its commit, and points to the rules it follows**
(`RULE.DEVEX.WORKSPACE.276` · MUST · skill:spn-devex/execute). A shell command that writes into a repository passes the same go gate as an Edit: a redirection, `tee`, `cp`, `mv`, `install`, `rsync`, `touch`, or a Python or Node script that names the path (`RULE.DEVEX.WORKSPACE.782` · MUST · check:confirmed). The log gets one note per milestone (`RULE.DEVEX.WORKSPACE.275` · MUST · check:confirmed), and you offer a
new window by whether the developer is there (`RULE.DEVEX.AGENT.103` · MUST · check:stop). While they are present you say one line at 200k, 300k and 400k at a clean point, each once, and their word *stay* mutes those three for the window; the cost at 500k and the compaction at 850k are said once each, even after *stay*. A window that opens on a compaction summary while they are present says the offer in one line at its first clean point, a page or an arc finished with no child running, whatever its token count (`RULE.DEVEX.AGENT.182` · MUST · check:stop). While they are watching you say only those two, since someone watching cannot open a window; while they are away you say nothing. Presence is read from their words first (`RULE.DEVEX.AGENT.178` · MUST · check:stop): *going to sleep* sets away, *watching from my phone* sets watching, any other message makes them present, and with no words thirty minutes of silence outside their usual hours, or three hours inside them, reads as away. While they are away, a turn that ends on a question or a hold is sent back when a decided arc still has a ready row (`RULE.DEVEX.AGENT.179` · MUST · check:stop). **The offer tells the
person, in one or two plain sentences in their words beside the handover, why, what is kept and how:**
each reply re-reads the whole window, so a long one makes every reply dearer; the handover and the
workstream's folder carry every open point, so nothing is lost; and a new chat at the workspace root, in
the editor they use, with the handover pasted as its first message, opens the next one. It names no token
count and no *clean point* it does not explain. **A small fix gets code and its test, and no line in the book.** **A round ends
in one gate:** the whole test tiers, one restart of the showcase or the app, the walks and the look run
once, in the arc's final re-check row before a release, and the look of each batch is shown to the
developer as soon as the batch lands.

**A tool's output stays short, because every later turn reads it again** (`RULE.DEVEX.AGENT.106` · MUST · check:output-size). A file over 20 KB is read in parts: search it first, then read the lines needed. A command whose output may pass 10 KB writes to a file, and the agent reads the part it needs. A child's hand-back stays at 15 lines. A hook refuses a `Read` over 20 KB and a command whose output passes 10 KB, each with the form to use instead (`RULE.DEVEX.AGENT.111` · GUIDE).

#### An arc keeps a change sheet, and only its commands write it

**Every arc keeps a change sheet as its data, `arcs/<arc>/sheet.json`, written only by the `workstream sheet` commands while the arc is ideated. Before the go, the sheet lists every file the arc will change** (`RULE.DEVEX.WORKSPACE.326` · MUST · check:workstream-state). It holds one entry for each file operation the arc makes: the change in a line, what the file drags with it, and the tests that prove it. You read the code once, while you ideate, and the sheet is where that reading goes, so an order never finds it out again. It sits beside the arc's rows and facts, the developer is never asked to review it, and the preview stays plain. The plan stays optional, for traps and moves.

**An arc with no `sheet.json` is judged as it was before the sheet existed — MUST.** The write that opens an arc writes its sheet with an empty list of entries. An arc already running has none and needs no migration, and every refusal below is skipped for it.

**In an arc that keeps a sheet, the rows are derived from the sheet and never added by hand.** `sheet write` writes one row for each repository and kind of change its entries name, and each entry names its kind: docs, code or generated. The release and proof rows come from the sheet's release order. A row that has landed keeps what it landed: an entry written into the sheet after it goes to a row of its own, and its repository gets a new release row and, for code, a new proof row. `fact write` pins a fact on the workstream's own branch where one exists, so a fact is read where the work is written.

**An entry points at what was decided and never says it again, and it holds no code.** The sheet's header holds `releaseChain` (what releases, in what order, and the release slots of other workstreams it must follow), `dependsOn` (other repositories and workstreams' branches that merge first; where the other repository is in the workspace, the map orders it, and a downstream entry names, in its `then`, the upstream entry it reads) and `stack` (the folder the tiers run from, the `dmo` version, how it is reset, the ports; none where the stack has no `dmo`). Each entry holds `id`, `op` (`create` · `edit` · `drop` · `rename`), `file` (`repository:path`), `what`, `decidedBy` (the cards or preview sections), `facts` (by id; the drift step reads their commits), `then` (the generators to run after it), `rules`, `callers` (found by search, by path), `tiers` (the named tests by tier, each a behaviour id; a new test is named by its behaviour id, its tier and the words of what it proves, and its code is written in the test passes once the names are final; each new case is shown failing on the base before the code it proves, § *Red-first tests*), `trace` (one line: how the change moves the arc's problem toward solved), `judged` (true where the developer judges the change on the preview, which shows a code block for it; every other change is patched too, and stays in the sheet), `docs` and `book` (what it changes, and the book line it changes or must still agree with), `kind`, `command` and `proof` (`change` or `step`: a change is a real patch; a step is prose for the agent, the `command` to run and the `proof` that it worked, such as a regenerated client, a codegen run, synced generated rules, named tests or a moved pin; an exit code alone is not a proof, and a behaviour id in a run file, or a file that now matches, is) and `patch` (`{file, base}`: the entry's diff, at `arcs/N<nnn>/patches/<E>.diff`, written against the commit its facts pin; a step carries none, and a generated file is a step that runs its generator).

**A command validates each entry as it is written, so a gap is refused where it is made — MUST.** A field with nothing to say reads `[]` and is never left out, an entry with no tiers or no fact is refused, and a refused write writes nothing.

| Command | What it does |
| --- | --- |
| `sheet write <arc> --file sheet.json` | the ideation write: every entry in one call, each validated |
| `sheet edit <arc> <E> [--what …] [--tiers …] …` | one entry, as the drift step refreshes it |
| `sheet drop <arc> <E> --note "…"` | an entry no longer needed |
| `sheet show <arc> [--row <id> \| --part <part>] [--json]` | what an order's child reads; `--row` prints only that row's entries and `--part` only the entries one part of the go's plan carries |
| `sheet patch <arc> <E> [--trace …] [--judged]` | take an entry's uncommitted diff from the worktree and leave the file as it is; a change already committed past the base is refused, naming its commits and the `sheet edit <arc> <E> --landed <sha,…>` line to run; a created file is kept as a diff against nothing and a rename that changes a shape as one diff over the old and the new path; it takes its diff only from the workstream's worktree and refuses where the arc has none |
| `sheet stack <arc> <E>` | apply the arc's kept patches ahead of an entry, in the sheet's order |
| `sheet reach <arc> <E>` | the blast radius of a later change: entries, files, preview sections |
| `sheet check <arc>` | the sheet whole, and the rows and cards meeting it: a row with no entry, an entry no row names, a code row whose entries name no test, an answered card no entry cites and whose answer does not record `--entries none`, and each repository pinned to a package an entry breaks: an entry whose op is `drop` or `rename` on a file the package exports, or whose `what` says an export is removed or that boot refuses without a key, for which it asks for an entry that moves the pin or a fact that says the pin stays. A generated copy whose stamp the restates check reads as current needs no entry, a copy's entry names the book file it copies in its own `book` line, and an entry's kind reads the repository's own docs folder, not any folder named docs. The go lists what it finds |

**A bookkeeping command never changes a file in a worktree** (`RULE.DEVEX.WORKSPACE.774` · MUST · skill:spn-devex/ideate). A command that records the work, such as `sheet patch`, `sheet edit` or `fact write`, reads the worktree and writes only the workstream's own files. It never writes, removes, resets or checks out a file in the worktree, and never changes its index, because the worktree is shared: the branch's commits and other helpers' uncommitted edits sit in it. `sheet patch` keeps an uncommitted change as a diff and leaves the file as it is. A change the branch already holds as commits past the base is refused, and the refusal names those commits and the line that records them, `sheet edit <arc> <E> --landed <sha,…>`. Only a command that does the work writes in a worktree, such as `sheet stack` applying the kept patches or a go's apply part. **The alternative is a patch that resets its file.** On 2026-12-29, 123 runs of it deleted 53 files that branches had created and committed, across worktrees, and `git checkout` wiped edits other helpers had not committed yet.

**Patches begin at the ask, and `sheet stack` writes each one on top of those before it** (`RULE.DEVEX.WORKSPACE.500` · MUST · skill:spn-devex/ideate). The stack holds every file a person would write, in every repository, in release order and, inside a repository, in the order the work builds: the book and docs, config and env files, migrations, contract, server, client codegen, web, tests. `sheet patch` leaves its file as it is, and `sheet stack` applies the arc's kept patches ahead of an entry that the worktree does not hold yet, so web code is written against the contract, the server and the regenerated client it uses. A generated file is produced by its step's command in the worktree and is kept as no patch. The preview shows an outline of the changes and the files they touch, and a code block only for what you judge. A block shown is drawn from its patch, and `sheet check` names one that differs, as `the preview's block for E12 differs from patches/E12.diff`, a finding that holds back the go. Its tests table names each behaviour id in its own words and never as a range, so the test in the patch and the id a helper reports are the same.

**Ideation writes a patch only in the workstream's worktree, and only on a file an entry of the sheet names** (`RULE.DEVEX.WORKSPACE.501` · MUST · check:pretooluse). The worktree is one set for the workstream, shared by its arcs and their helpers, so an arc ideating waits while another arc's go runs in the same repository. Before a go, the guard reads a path in `.worktrees/<workstream>/<repository>/` as `<repository>:<file>`, not as a write into a repository named `.worktrees`, and lets it through when an entry of an arc of this window's workstreams names that file. The documents-first gate lets the same write through while no go part of the arc has started. A write in a main checkout, or on a file no entry names, is refused until the go. **The alternative is a guard that lets a patch through only because some other arc holds a go,** which left a workstream with none, such as 037 at its close, refused on the patches its own sheet asked for.

**An entry is a change or a step, and the go refuses one of either kind that is incomplete** (`RULE.DEVEX.WORKSPACE.502` · MUST · check:split-plan). `go write` prints `Refused: E7 is a change with no patch` or `Refused: E9 is a step with no command or no proof` and writes nothing, and `arc edit --status DECIDED` is refused on the same findings. The refusal covers every hand-written file: the book and docs, config and env files, migrations, contract, server, web and tests. A change marked judged is one whose patch ideation wrote with judgment, and it still carries its patch. In one arc no patch existed at the go and 11 were written after it, and 774 of the 816 lines the go added matched the preview, which is the cost of code typed twice. In another arc about 500 changes went to the go as prose, and the work had to be reconciled against the code to know what was left. That is the evidence that settled it, so no warning stands in place of the refusal.

**The go applies the patches in passes and runs every tier once** (`RULE.DEVEX.WORKSPACE.507` · MUST · check:split-plan). Each repository's patches are applied as one pass, in release order. A helper is briefed only to re-cut a patch that no longer applies, and it edits and type-checks and never runs a test tier. Between passes nothing runs but what a repository's commit or push hook refuses without, and every tier runs once, in the full run. The developer decided it on 2026-11-14: the go on a preview prepares the batches, and the patches are applied in phases, with no escape. **The alternative is a helper that writes a change from its prose and runs a spec between passes,** which typed the code twice and ran a tier at every step.

**A row names its entries, and a report names its run.** A row gains `entries`, the ids of the entries it carries; a report's front matter gains `run`. Each is a field added and never repurposed.

#### Drift and the passes

**Once an arc is decided, a drift step refreshes the entries whose facts moved. Then each repository runs the passes its world declares, in order, and the release chain runs in the map's order** (`RULE.DEVEX.WORKSPACE.320` · MUST · check:workstream-state). The drift step is `workstream state check --facts`, which names each pinned fact whose source moved and the entries that cite it, so only those are read again and refreshed with `sheet edit`. The docs pass writes the book and the node documents from every entry's `docs` and `book` lines. A repository's whole suite runs once on the base before anything changes, and records what already fails. No tier runs between passes: each repository's every tier runs once, in its full run, and a red case is fixed and rerun on only what its fix reaches. A contract or journey test a change breaks shows in that run. The release chain runs in the map's order, each downstream repository taking the upstream release right before the pass that reads it.

**The go's scope runs as one set of passes, derived by `workstream go write` from the scope's sheets and the measured times** (`RULE.DEVEX.WORKSPACE.455` · MUST · skill:spn-devex/execute). The scope is every arc the go covers, and each of them has its preview filled and its sheet whole. The command groups the entries by repository, in the map's order, and then by pass. Each pass splits into parts, and a part is what one helper carries out. Parts in the same pass run side by side, because no two of them touch the same file.

| What `go write` settles | Read from |
| --- | --- |
| **The passes**: each repository's entries in the passes its world declares, and inside an APPS or INFRA repository by its nodes' kinds in dependency order; the plugin that serves the repository's world declares them. A step runs in the pass whose layer it builds | the sheets' entries, the workspace map and each plugin's declared passes |
| **The waits**: read from the workspace map. A downstream entry that reads an upstream change names that entry. The downstream pins pass waits on the upstream release and sits right before the first pass holding such an entry; the passes before it run while the upstream repository runs its full run and release. An upstream outside the workspace is a published version and no wait. Nothing releases between one repository's passes. A release waits only on its own repository's full run and generated part, and on the release before it in `releaseChain`; `go write` refuses a scope where a wait would close a circle through a release, and names the parts. A baseline waits on the parts that hold that repository's documents rows across every decided arc. An entry whose `what` says it exports, declares or adds a name waits on every entry whose `what` names it | the workspace map, and each entry's `what` |
| **The parts**: a pass split by files that do not overlap, so each part finishes within 45 measured minutes. A part holds eight entries only where no part of that kind ever landed. A repository's changes form one `apply-<repo>` part in their pass, carried by the lead with no brief and ordered by the same waits, and a step is a part of its own. A patched change never becomes a helper's part. Before it writes the plan, `go write` runs `git apply --3way --check` in the worktree, and an entry whose patch no longer applies is refused by name, with the word to patch it again against the new head. The apply part compares each patch's base with the worktree head, and a stale patch is redone against the new head. A go is one workflow, generated from the plan across every arc it covers: patches apply, steps run, independent parts run side by side, and the waits come from the plan. A connect step follows the apply. The `baseline-<repo>` part runs the repository's suite on the base once and records what already fails. After the web tests pass, a worktree at the base holding only the new test files runs each new case on a name the base has, and each must fail at its assertion; a case on a name new to the base is red by that name's absence. A part's proof is the one its pass names, the type-check of every project it touched, and the tiers run once per repository in the full run. A rerun after a fix reruns only what the fix reaches, and a node whose content is unchanged keeps its green verdict. The code pass runs the formatter before its proof. Releases go by scope: `go propose <workstream>` proposes each go's scope, arcs that share repositories run as one go with one baseline, one full run and one release per repository, and it states the full runs and releases it saves. | the files each entry names |
| **The time of each part**: the cost that landed parts of the same kind of work in the same repository recorded, or, where this repository has none, the same kind of work in another repository, read as estimated from that repository. A full suite is priced from its last three timed runs | the timed commands and the cost of past orders |
| **The tests each part runs**: none. A part edits and type-checks; every tier runs once, in the full run | the pass's proof, and the full runs below |
| **The full runs**: one baseline run per repository before its code pass, and one full run in the final phase, after the developer's last review, that every code change lands on. A repository whose code has all landed still gets its full run while an arc of the scope owes a proof there, and the proof of an arc that changes no repository lands on the named run its own check records in the arc's `work/` folder | the repositories the scope touches, and the proof steps that have not landed |
| **Each helper's brief**: its files, its changes, the decisions behind them and its test commands, written from the order template. The brief says a helper reads its own entries with `workstream sheet show <arc> --part <part>`, and its acceptance names each test id beside the file that holds it | the part's entries |

#### The go's three phases, in the old shape

**A go's plan carries three phases, build and iterate, the review rounds and the final, and every part of it names its phase** (`RULE.DEVEX.WORKSPACE.777` · MUST · check:test-run). While the developer reviews, each change proves only what it touches and is handed on by a local release; the full runs come once, after the last review and before the close gate, and the registry releases follow them in chain order.

`go write` writes each part's `phase`; `workstream go finish <lead> --words "…"` records the developer's last review and opens the final phase, and `go show` prints the phase. Until then `go start` refuses a final part, and the test-run check refuses a whole suite, each naming the phase and that command. The steps of the loop are the `local-release-loop` runbook.

**A change made after the final phase's full run needs the full run again in the repositories it touches, and the close gate refuses a full run older than the last commit** (`RULE.DEVEX.WORKSPACE.778` · MUST · check:split-plan). Each touched repository takes its next full run, `full-<repo>-2` and on; the gate reads the start of each repository's newest landed full run from the arc's log against the newest commit there that names the workstream and changes more than pins (the switch-back's pins commit is the final phase's own), and names the repository, both times and the next full run.

**An agent improvement lands first, and the work that needs it waits for its install** (`RULE.DEVEX.WORKSPACE.784` · MUST · skill:spn-devex/execute). Once a plugin check, a command or a skill step is decided, its parts go first in the go's plan; a part that depends on it waits for the local install and takes it up in the same window, and a new window is opened only where a skill's text must load again; a part that does not depend on it runs beside it. `workstream go write` orders the parts that way: the improvement parts, then their dependants, with the independent parts in parallel. This holds in the workspace that builds the agent. A partner's workspace receives improvements only as released plugin and CLI versions, so its work never waits on an agent change in the middle of a go, and `prepare --local` and `agent-sync --local` are tools for the plugins' builders. The developer said: *"so do you think for us as builder if we have agent improvemnt then we should taje that first and only have dep work in new window and only do other work whcih doesnt need it"*, and then: *"and this wont happpen to partner as we are building agent not them"*.

**The sheet holds what each case proves, and its code is written in the test passes, once the names are final** (`RULE.DEVEX.WORKSPACE.510` · MUST · skill:spn-devex/execute). An entry for a test file keeps the case's words, its tier and its behaviour id, and carries no patch. In one workstream, 63 of 105 test entries touched names that moved after planning, while the 7 test patches written up front still applied because their names had settled. So planning keeps what each case proves, and the code waits for the test passes.

#### Design beside the code, in the old shape

**A page's or a unit's look is decided on the arc's preview before the go, and a Figma library, where one is kept, is drawn from the book beside the code passes, never from the built code after them** (`RULE.DEVEX.WORKSPACE.512` · MUST · skill:spn-surface/design). A library is optional, and no pass waits for one.

| Design work | Where it runs |
| --- | --- |
| A page's or a unit's look | decided on the arc's preview before the go, with the design skill, in words, a mock, or Figma where the team keeps a library; in the go it is never a pass |
| The library's units | drawn by the plugin from the book's construct snapshot, so the draw starts right after the book pass and runs side by side with the code passes, then is read back against the snapshot. It runs in the repository whose book holds the units: Support for SaaS Plane's design system, a partner's own library or platform for units they add |
| The library's publish, where one is kept | the developer's click in Figma, once that repository's full run is green, beside its release, so the published library and the released code agree |

A fix in the full run that changes a unit changes the book first, so the draw follows it, and the publish waits until the run is green.

The track runs only once the library is in sync with the book and its drawing tool has landed; until then a go plans no design work.

**The plan is written only by `go write`, into the lead arc's `go.json`, and it never appears on a preview or on the approach page** (`RULE.DEVEX.WORKSPACE.456` · MUST · skill:spn-devex/execute). The lead arc is the lowest arc of the scope. The developer reviews the goal, the constructs and the files; how the work runs is the agent's job, and the agent adds nothing to a brief by hand.

**A helper is briefed only from a part of the plan** (`RULE.DEVEX.WORKSPACE.457` · MUST · check:pretooluse). An order's front matter names its go, its part and the entries the part carries. While a go has a plan, the launch check refuses an order that names no go:

```text
Refused: orders/code-plugins.md names no go, and 036's go has a plan.
A helper is briefed from a part: run `workstream go show 036/N004` and launch the part's own brief.
```

**A whole suite is asked for only in a baseline run, a full run or a proof run of the plan** (`RULE.DEVEX.WORKSPACE.458` · MUST · check:test-run). A part runs no test. A full run is the one command, `spnutils repo prove`, and it keeps reuse by key, so a file whose exact key a verdict covers stands in and says so (`RULE.SUPPORT.APPS.228` · MUST · skill:spn-apps/implement), and only what changed runs; reuse is switched off only for one package whose verdict there is a reason to distrust, never for a whole full run, because the cold run (`repo prove --cold`) is what checks the keys. `workstream go start` marks a baseline or full run as running, and only then does the test-run check let the whole suite run:

```text
Refused: `node packages/plugin-spn-devex/tests/run.mjs` runs the whole suite, and no full run of 036's go is running.
Run the part's own test files, or start the full run with `workstream go start 036/N004 full-spn-claude-marketplace`.
```

**The reading happens once, on the top row, and every question is asked while the arc is ideated.** Each behaviour change carries its product question then, as a card, before any code exists.

**An order is cut per repository and pass, never per row, and it is never researched again.** The sheet already names every file the arc changes, so an order is the entries of one repository and one pass. A file the sheet does not hold is a gap in the ideation: it is fixed in the sheet and the preview first, and the order is cut after.

**A change to what is being built runs as five steps, and the plan never carries on with work the developer has just changed** (`RULE.DEVEX.WORKSPACE.459` · MUST · skill:spn-devex/execute). The agent first reads the message for what it changes (§ A prompt while an arc runs). An idea or a later want becomes a suggestion, and nothing that runs changes. A change pauses only the parts it touches.

1. **What is running finishes.** A part already running is never edited underneath. It stops at its next commit, and its report is folded as usual. The parts the change does not touch carry on.
2. **The touched parts are held.** Each part whose entries the change reaches is marked held.
3. **The entries and the preview are updated.** The sheet's entries take the change, and the preview section the developer read shows it. Where it changes what they see, they see it before those parts run. It counts as rework from the developer's answer, apart from what design missed.
4. **The plan is derived again.** `go write` keeps every landed and running part as it is, and derives again only the parts that have not started. A landed part whose files the change reaches gets a follow-up part. `go check` names every part whose entries changed since the plan was written.
5. **The full run comes after.** A full run taken before the change does not count for the code it touched. The full run at the end of the pass is the one everything lands on.

Beside these five, `sheet reach <arc> <E>` prints what a later change reaches (entries, files and preview sections), read from `decidedBy`, names, facts and `trace`, so step 2 holds only the parts it names.

**A held part is refused by the launch check until the plan is derived again** (`RULE.DEVEX.WORKSPACE.460` · MUST · check:pretooluse).

```text
Refused: part code-spn-claude-marketplace-2 is held: entries N005/E7 and N005/E9 changed after 036's plan was written.
Derive the plan again with `workstream go write 036/N004 --scope …`, then launch the part's new brief.
```

**A surprise in the tiers comes back to the developer as a card, with the rows it holds, and is never fixed quietly in code — MUST.** When a tier run turns up a consequence a person would notice, you raise a card and hold the rows it can change.

**An order's launch is checked against the sheet** (`RULE.DEVEX.WORKSPACE.327` · MUST · check:pretooluse). The launch check reads the order's `row` and then the row's entries in the sheet, and refuses an order whose row names an entry the sheet does not hold, and a code row of a sheet arc with no entries; its message names the entry and the command that adds it, `workstream sheet write`, or says to take the entry off the row. An order of an arc with no `sheet.json` is judged as before.

#### After the go, every moment names the next step

The plan holds the release parts too, merged from the scope's sheets in chain order, so no release is added on the side. A helper's report is named for its part, and folding the report lands the part.

**A suggestion belongs to an arc, as a card does, and the arc's sheet cites it** (`RULE.DEVEX.WORKSPACE.488` · MUST · check:split-plan). It is raised against the arc it would change, `decision raise --kind SUGGESTION <NNN>/<arc> "…"`, as `decision raise` takes its arc, and `decision state set <S> shaped --arc <arc>` moves it to the arc that takes it up. Before that arc's plan is written, an entry of its sheet cites the suggestion in `decidedBy`, as `S65`, and `go write` refuses a sheet that leaves a decided one out, naming it. Before the arc reads `LANDED`, every suggestion against it is decided and built, parked or dropped, as `RULE.DEVEX.WORKSPACE.435` asks of the ones it raised, and the last row's landing refuses while one is still raised or shaped. An idea joins the running arc only when that arc's goal needs it, told in one line; otherwise the developer chooses its own arc or `follow-ups` on the agent's recommendation, and the default to `follow-ups` that follows applies only to a suggestion the developer files with no arc. A suggestion raised with no arc goes to the workstream's `follow-ups` arc, where it stays until a build arc takes it up.

**Suggestions decided after a close run as after-close batches, with no arc** (`RULE.DEVEX.WORKSPACE.496` · MUST · check:test-run). When a closed workstream's suggestions are decided after its close, carry them out as after-close batches against that workstream, with no arc and no go. `go write --after-close` is the lead window's one-part mode for such a batch. A whole suite then runs under a run named `after-close-<NNN>-<n>`, which the test-run check lets through only while workstream `<NNN>` is closed and holds a decided suggestion, so it counts for the push like a full run. Each batch is released as any change is, and the batch's suggestions are the record of what it carried.

**A workstream closes only once every suggestion is decided, parked or dropped** (`RULE.DEVEX.WORKSPACE.489` · MUST · check:split-plan). `workstream close` refuses while one still reads raised or shaped, and names each, before it stamps or moves anything.

**A suggestion parked with a mark that it changes how you work is shown once at the next window's start** (`RULE.DEVEX.WORKSPACE.503` · MUST · check:orientation). The agent sets the mark when it parks, with `decision state set`, and the start adds one line for each such suggestion, with its number and title, until you decide or drop it. The line stays inside the start's character ceiling. **The alternative is a suggestion that waits in its file until you ask,** which is how S8 and S9 of 037 were parked and no later window raised them.

**A question is named `Q<n>` and a suggestion `S<n>`, with a capital letter, wherever a person reads it** (`RULE.DEVEX.WORKSPACE.486` · MUST · check:stop). That covers a reply, a page, a log line and every line a command prints. The record keeps its own id and a page keeps its `q<n>` anchor, because neither is read as words. A reply that names a card or a suggestion in lowercase is sent back with the capital form, so you meet one spelling for one thing.

**A go's first plan and each release part wait for a panel's verdict on record** (`RULE.DEVEX.WORKSPACE.485` · MUST · check:split-plan). The design gate and a release are two of the three judgment gates, where the lenses that own the decision read the work fresh. `go write` writes an arc's first plan only once a panel has given its verdict on that arc. `go start` starts a release part only once a panel has given its verdict on the part's arc since that repository's last part landed. The verdict is on record when the panel stops: the hook that logs a helper's turns writes a panel row naming the workstream, the arc, the part, the lens and the verdict. A blocked verdict holds the gate until the work is changed and the panel reads it again. Deriving a plan again is never held, and with telemetry recording off the gate cannot see a verdict, so it says so and lets the work through. The closing retrospective reads the same rows, so a workstream that convened its panels has no ungated part to report.

**A row lands once every entry it holds sits in a landed part, and a code row lands on the full run** (`RULE.DEVEX.WORKSPACE.461` · MUST · skill:spn-devex/execute). `go start <arc> apply-<repo>` applies the patches in plan order and commits them as one commit; the part lands on that commit with no report, and its tests run in the repository's full run. Every command's output ends with the next step. Each moment of the loop reads the plan and says one thing, which is what comes next.

| The moment | What it says |
| --- | --- |
| **Between windows** | `go show` prints the handover's state and next steps, so they are never written by hand. A handover keeps only what the data cannot say |
| **A window opens** | the session start names each running go in one line: its parts running, held and ready, and the next step. A new window needs no handover to know where the work stands |
| **The developer writes while work runs** | the message comes with a reminder to the agent. It reads the message for what it changes, and if it changes running work, it follows the five steps in § Drift and the passes. The reminder comes only while a go has a part running or ready |
| **A test runs** | every runner the test-run check knows is timed, a repository's own included, so the plan prices a full run from real times |
| **The turn ends** | the next step, as the rule below says |

**A turn that ends with a part ready to start or a report waiting to be folded, and no question open to the developer, is told the next step** (`RULE.DEVEX.WORKSPACE.462` · MUST · check:stop). The note goes to the agent before the developer sees the reply, and it never blocks them.

#### In an arc that keeps a sheet, a row lands on a run of its tests

**A code row lands only on a named run, taken after the row's last commit, in which every id its entries name reads `SUCCESS` at the tier the entry names** (`RULE.DEVEX.WORKSPACE.328` · MUST · check:workstream-state). A proof row lands only on a whole run of each tier the arc owes its repository. The book holds documents and no suite, so its proof row lands on a named run of the book check, `spn-devex docs book check --run <run>`, which records the run only when every chapter reads clean. A code or proof row may instead name a later build arc of its workstream as its proof, in its `provedBy` field, set by `workstream row edit <arc> <row> --proved-by N<nnn>`: it owes no test and no full run at its own go, and it lands only once that arc's proof row for the same repository has landed, on that row's run. "Later" is not read from the arc numbers: the row may name any other build arc of its workstream, and the order is held by the landing gate's clock, because that arc's proof run must be newer than the row's last commit. A repository whose open code rows all name a later arc is released on its code alone, ahead of that proof, and the named arc's proof run proves it before the workstream closes. No row of those kinds of work is stamped by hand: `row state set <arc> <row> landed --run <run>` names the run. The run is what `spnutils apps test <tier> <run> <package>` or `spnutils infra test` writes, read by the reader `behaviours stamp write` uses. A refusal names the id that reads `FAILURE`, the id the run does not hold, and an id green only at another tier; `report write` reads the report's `run` before it lands a row, so a proof string written by hand is refused. A docs, generated or release row lands as it did, and so does any row of an arc that has no sheet.

**Each arc reports what its orders cost and how many rows were rework, split into what ideation missed and what a later answer of the developer's asked for** (`RULE.DEVEX.WORKSPACE.331` · MUST · skill:spn-devex/execute). Rework is the rows added after the arc's go. `workstream status` prints each arc's cost and its rework beside its rows. When an arc lands, `debug cost review` compares its time, retries, refusals, test minutes and cached tokens per helper with the arcs before it, and each finding is raised as a suggestion.

#### A workstream works on one branch per repository, in the old shape

**A workstream commits on one branch in each repository its rows name, `feat/<nnn>-<subject>` (`fix/<nnn>-<subject>` for a fix change), and every arc commits on it by path** (`RULE.DEVEX.WORKSPACE.314` · MUST · check:permanent-branch). The branch is cut from a fresh `origin/develop` when the worktree set opens (`refs/devex/workspace/workspace.md` § The workspace's working state), so two arcs of one workstream never need a branch each, and the pull request that carries the work into `develop` is one per repository and not one per arc.

- **The pull request is rebase-merged into `develop` each time an arc lands a group of rows — MUST.** Each row's commit stays as it was written. The branch is not deleted then, because the workstream goes on using it.

- **A merge into `develop` is told to every open workstream that holds the repository — MUST.** The window that merges writes one line into each open workstream whose set holds that repository, naming what changed. A breaking contract change names its cutover: what must land with it, and in what order. The line is for a window that has not fetched yet, and the window's own *behind `develop`* line below tells it that a rebase is owed. **The line lands as a `note` on the log of each running arc** in those workstreams, written with `workstream arc edit <arc> --note "…"` (the only writer of a log line); a hook reminds the agent after the merge, and the agent writes the line. The line names what changed, a dependency the merge added, and a breaking change's cutover.

- **A conflict outside the arc's own files stops the agent — MUST.** The developer decides how a conflict in another arc's or another workstream's files resolves, because the agent does not own those files.
- **After a rebase, a merge or a pull from `develop`, the agent re-reads what moved underneath its arcs** (`RULE.DEVEX.WORKSPACE.317` · GUIDE). Two things count and no more: a file that `develop` changed since the old merge base and the branch also changed, and an open arc's pinned fact whose source moved, as `plan stale` names it. The agent re-checks both and tells the developer in one line what moved and what it re-checked. A window with no open arcs and no pinned facts says nothing. An arc that has landed, been dropped or been carried is not read. The push check keeps owning only stamped runs and is not widened to this, because a re-read is judgement and a stamp is not.

**A page is checked by its computed values, once, in the arc's final re-check row, and a picture is
taken only where the developer asked to see a look** (`RULE.DEVEX.WORKSPACE.277` · MUST · short). An order runs
no probe and no walk. The row that has to know what a page paints runs
`spn-devex browser probe <url> --select <css>` and reads the computed properties, the attributes of each
ancestor, the stylesheet and selector of each rule that sets a property, and the accessibility tree. An
order that asks for a screenshot cites the developer's ask in a line containing *the developer asked to
see*, or in a quoted ask with its time; a hook refuses an order that asks for one and cites none.

### Placing something new, in the old shape

**One order of questions places anything new, and you stop at the first yes — MUST**
(`RULE.DEVEX.WORKSPACE.310` · MUST · skill:spn-devex/ideate). Read where the workstream stands first: its goal, which arcs landed, which
build, which wait, and each open arc's goal. Then ask, in this order:

1. **Is it a question?** Answer it, and open nothing.
2. **Is it another subject, or outside the goal's domains?** Suggest a workstream, or send it where
   § *How arcs are cut* says.
3. **Does it fall inside an arc that has not landed?** The test is whether that arc's goal already covers
   it. Yes: a row there, or a section of its preview while it is `PROPOSED`.
4. **Does it fix what a landed arc delivered?** The test is whether the landed arc's goal would stay word for
   word as it is. Yes: a row on the review-fixes arc, naming the arc it fixes.
5. **Otherwise it is new scope**: a new arc, `PROPOSED`, named for its domain, with a preview when there is
   something to see. Its package rule still holds: a change in a package another open arc releases is a row
   of that arc.

**A landed arc is never reopened** (`RULE.DEVEX.WORKSPACE.261` · MUST · check:workstream-state), because its goal and the developer's review
of it are the record of what was delivered. The review-fixes arc opens at the first *"fix X"* after any arc
lands, `DECIDED` on those words, and takes fixes for every arc of the workstream; it reads `RUNNING` until
the developer's word to close stores its `LANDED`. When the developer agrees an open arc's goal changed, it
goes back to `PROPOSED` and its running rows stop. A closed workstream reopens nothing.

**Say in one line where the new thing went and why** — *"a fix to N006's band buttons, on review fixes:
N006's goal is unchanged"* — so the developer can move it with one word. Never name a row or an order by
its number. **Never cite a part of a go, an entry of a sheet, or a file of an arc's notes either**; an arc
is named by its number and its title, and a link to a preview or a sample is fine
(`RULE.DEVEX.WORKSPACE.312` · MUST · check:stop).

**A running row is never edited underneath.** A row that has not started can take the new thing while
the run goes on. The row running now cannot, because a session is following it as a brief at this moment.
The next section says what happens instead.

#### How arcs are cut

**While the shape is discussed, a find stays on the ideate arc, and no build arc opens until the ideate arc proposes it** (`RULE.DEVEX.WORKSPACE.519` · MUST · skill:spn-devex/ideate).
A find is a section of the ideate arc's preview, with its facts and its cards on the ideate arc. When the finds group by
what the developer would review and release together, propose the arcs on the ideate preview and ask once.
`workstream arc edit` refuses a numbered arc the ideate arc has not proposed, unless the developer's own words in `--note`
open it, and its refusal says the line stays in `How` until then. A handover written while the ideate preview is undecided
names the finds and the arcs they might become, and never tells the next window to open an arc for each find.

**The edge of an arc is what the developer reviews together and what releases together, and the domain
gives it its name** (`RULE.DEVEX.WORKSPACE.309` · MUST · skill:spn-devex/ideate). Name it for the domain it lands in, as the
repository's own concept names its domains; where a concept names none, ask.

1. A package is released by one arc only. When another arc needs a change in it, the change is a row of
   the arc that releases it, and the work that needs it waits on that release.
2. Each package releases after the last row that changes it. Where a domain does not release on its own,
   the arc lands at its proof.
3. A goal too big to review once is split by when it would be reviewed. If both halves touch one package it
   releases twice, and if that is not worth it the split is wrong.
4. A fix to your machinery, a plugin or the design system outside the goal's domains goes to the workstream
   that owns it, or where the developer says, and the reply links where it went. In a partner's workspace,
   where nobody owns the plugin, it becomes an issue you draft for SaaS Plane's public marketplace repository.

#### New work by arc state

**Each arc state says what a new piece of work does, so no fix lands outside an arc** (`RULE.DEVEX.WORKSPACE.516` · MUST · skill:spn-devex/ideate).

| Arc state | What new work does |
| --- | --- |
| `PROPOSED` | joins the sheet |
| `DECIDED` | a sheet edit, then the preview |
| `RUNNING` | the five steps of a change mid-run (`RULE.DEVEX.WORKSPACE.459` · MUST · skill:spn-devex/execute); a small decided fix joins the running arc's go as an entry, on the developer's words |
| `LANDED` | a row on the `follow-ups` arc, the arc that closes the workstream, named by its role |

#### The kinds of go, and the other words that move things

**Each of the developer's words moves exactly what it names** (`RULE.DEVEX.WORKSPACE.311` · MUST · short).

| Their words | What moves |
| --- | --- |
| **create** | the workstream, its approach page, and `N001` `PROPOSED` (§ *Before a workstream exists*) |
| **go on a preview** | each arc named, from `PROPOSED` to `DECIDED`; building starts |
| **wait** | the arc decided and held: `--wait "<their words>"`, and nothing starts, in this window or the next |
| **start** | the wait clears: `--start --note "<their words>"`, and building starts |
| **an answer** | no status; the answer goes into `What` and the preview |
| **a change** | a row; a status moves only when they agree an arc's goal changed |
| **drop** | an arc never decided is deleted (`arc delete`); one decided before becomes `DROPPED` |
| **move** | `CARRIED`, and its work opens in the other workstream |
| **park** | the folder moves to `backlog/`, with the blocker named |
| **a version** | the release's version |
| **close** | after the review links, the page reads `DONE` and the folder moves to `closed/` |

A go answers only what it names: words that name no arc while several are `PROPOSED` move nothing, and
you ask which arc. Every go is logged with their words, and the reply says in one line what it moved and
what stays open: *N002 decided, building started; Q19 still open.*

### A prompt while an arc runs

The developer can speak while you execute, and **not every prompt is an instruction**
(`RULE.DEVEX.WORKSPACE.257` · GUIDE). Read a prompt for what it is before anything moves. What happens next
depends on one question: **does the prompt change what is being built, or open a question whose answer
could?**

Answer a question or a request for status, and talk an idea through and keep it as a suggestion
(`workstream decision raise --kind SUGGESTION`). Place anything else as § *Placing something new* says. A row that has not
started takes the change, and the run goes on. A change to the row running now, or to the plan it follows,
stops the run at the next commit: tell the developer the new plan in words, and resume. A question whose
answer can change the work stops only the rows it can change.

**A question that can change the work stops the rows it can change** (`RULE.DEVEX.WORKSPACE.188` · MUST · short).
The question can come from three places: the developer's message, an open card on the approach page,
or a design choice you meet in the middle of a row. The test is the one a card already uses
(§ *A card is only for what the rules leave open*): two answers lead to materially different work,
and the choice is the developer's. When the answer can
change an order that is running or still to run, you:

1. let the tool call in flight finish, then stop the rows the answer can change;
2. set each of those rows `stopped`, waiting on the card: `workstream row edit <arc> <row> --blocked-by q<n>`;
3. write the card, and **help the developer think it through to an answer, instead of choosing one**;
4. record the answer, then resume the held rows.

**Rows the answer cannot touch keep running.** Holding them too would cost time and protect nothing,
because no answer changes what they build.

**A `RUNNING` arc that the developer reshapes stops before it goes on — MUST.** Let the tool call in
flight finish, so nothing is left half-written, and do not start the next one. Rewrite the affected
rows in chain order: by repository, then by work, and mark a row you replaced `replaced`. Tell the
developer the new plan in words, never by row number. Then resume from the first row that has not
landed, unless the developer says otherwise.

**Stopping is what keeps the arc true.** A session executing an arc reads it as a brief. If the plan
changes and the run goes on, the rows on disk describe work that nobody is doing, and the work being
done is described nowhere. Stopping costs one reply.

**A new window resumes the same way.** It reads the approach page, then the arc's rows and log, then
its plan, and runs from the first row not landed. Nothing that landed is done again.

**A change to a later row does not stop the run.** Nobody is reading that row yet, so updating it
changes nothing under anybody's feet. The run reaches it later and follows the new text.

### A card is only for what the rules leave open, in the old shape

**A review's findings and the developer's corrections are records.** Each finding of a saved review is a record, and the proposal is not shown while one is open. `finding write` saves the numbered findings as open records in the arc's `findings.jsonl`, and a finding is answered in one of three ways: carried into sheet entries that exist (`finding decide --carried`), decided on a card that exists (`--decided`), or dropped with a reason (`--dropped`). `workstream state check` is silent when every finding is answered, and names the open ids and the three ways when an arc that is not terminal holds open findings and its preview has no slot left. It is the workstream's own bookkeeping and reads no code. A correction the developer makes on something already answered is one log line, counted: `correction write` logs what was said, what answered it (`book`, `code`, `review` or `none`), the file and line and the kind of work, and prints the map row or reference that should have held the answer, which the agent amends in the same work. `none` does not count. `status` counts the corrections by answer, and at a workstream's close the chat is scanned for the ones left unlogged. The count is the measure of the agent loading what the work needs (`refs/devex/agent/agent.md`).

**An answered card binds every later workstream** (`RULE.DEVEX.WORKSPACE.498` · MUST · short). Before the agent settles a doubt, or amends a register row to match what the code does, it searches the closed workstreams' answered cards for the question, with `workstream decision list <workstream> --state answered`. An answer found there stands. Code that drifted from an answer goes back to the answer, or comes to the developer as a card that cites it. A card the developer answered once is never asked again, and never quietly undone.

**Suggestion or question** (`RULE.DEVEX.WORKSPACE.199` · MUST · check:stop) (`RULE.DEVEX.WORKSPACE.252` · MUST · short). While no arc row
owns the subject, put a suggestion to the developer: `S<n>`, in chat, recorded the moment it is raised
with `workstream decision raise --kind SUGGESTION <workstream> "<title>"`, which gives it its number in the
workstream's `suggestions.jsonl`. It is never written on the approach page. A suggestion is light (`RULE.DEVEX.AGENT.245` · MUST · skill:spn-devex/ideate): the idea, why, where it lands and when, with no options table. A choice that would change the proposal is a question. A suggestion already recorded as a whole card with options is still read, and no new one is written so. When one reply holds both, put the questions and the suggestions in two sections,
each with its own cards. Once the answer settles the shape, write the arc row, and anything still open becomes the page's next
`Q<n>` card, on the page, which the hooks check ([a number is a promise](#ideating-is-free-executing-is-not-a-number-is-a-promise)).

**A proposal in chat ends as a card or a suggestion, or carries its cards in full in its Open questions section** (`RULE.DEVEX.WORKSPACE.493` · MUST · check:stop). A suggestion may be put in chat with its `S<n>`. The approach page's questions part draws open questions only, never a suggestion, and a suggestion that needs the developer's call becomes a question card. A question put to the developer is a card, raised on the approach page before the reply ends, and the reply names its `Q<n>`: in full, or, when the reply shows a proposal and the question is the developer's or a partner's to decide, in full in the proposal's Open questions section at its end (`RULE.DEVEX.WORKSPACE.711` · MUST · check:stop). The turn-end check sends back a reply that puts a choice to the developer without an open `Q<n>` or a recorded `S<n>`, a choice being lettered options or a question between ways, and one that names a number no record holds.

**A proposal shown to the developer carries the choices the agent settled, and ends with the open questions only the developer or a partner must decide** (`RULE.DEVEX.WORKSPACE.711` · MUST · check:stop). How the work runs, its timing, its gates, how often it is reviewed, and whether a thing is backfilled or built now, is decided inside the proposal: write each as *decided in this proposal: X, because …*, with what was weighed in one line. The **Open questions** section holds only what is theirs to decide, a goal, the scope, a product or brand choice, or a cost they carry, each card in full: its `Q<n>`, why, the views, two or three lettered options with what each does and costs, and the recommendation with its reason. A proposal with nothing of theirs to decide has no Open questions section, and no lettered question stands beside a proposal that already decides it: approving the proposal is the decision. Keep one copy of the proposal current in the notes and show it updated, each round showing only what changed, and the whole only when it is asked for. Each card is still recorded as `Q<n>` by `workstream decision raise` first, and answered with the developer's words. A card with no proposal beside it keeps its full form under **Needs you** at the top. The turn-end check passes a reply when every raised card is in full (its `Q<n>`, lettered options and a recommendation) under an **Open questions** heading near its end. The developer, 30 December 2026: *"so you think how agent need to behave like those persona and just show proposal that coveres why showing open questions separatelty rather agent should cover this as proposal and only ask question that dev or partner need to decide for chnage preparing proposal"*.

**An answer lands in the card and the arc in the same turn, and in a preview only where the preview
shows that card — MUST.** An answer to a card, or any point the developer makes in review, lands
before the turn ends in the card, answered and folded, and in the arc, as a log line and a change to
every row it affects. A preview changes only where it shows the answered card (the card's `shownIn`),
because then it shows as open a choice that is now made; an answer that changes nothing a preview
shows leaves the preview as it is. The Stop hook reads the `answered` lines this window's write added
to the arc's `log.jsonl`, and where the answered card has a preview in its `shownIn` and the arc's notes
did not move, it leaves a note naming the card and the preview, once. The note is not a refusal: judge
whether the answer changed what the preview shows.

**An answered card folds into the section that then states it, and leaves no revision marker.** Its
answer goes into `Why` where it settles a reason, `What` where it settles a shape, and `How` where it
settles an execution choice; its argument is kept whole in the workstream's notes and in the arc that
executes it. Its number is not reused, so the gap in the run is the record that it was settled.

**A proposed arc never carries a review point to a later row of itself.** Nothing has been built on
the spec yet, so the point changes the spec now. Carrying it forward leaves a spec that disagrees
with what was agreed, and the row that picks it up later has to find the point first. The Stop hook
names a line added to a `PROPOSED` arc's log that carries a point to a later row.

**A go is asked for only once the arc's rows are written, because the rows are the execution
checklist.** A go given on an arc with no rows approves work nobody has listed.

**The front desk stays open while work runs, and so does where each piece of work runs by its
cost, are stated once, in `refs/devex/agent/agent.md`.**

### The reply while work runs shows what needs you, then what moved, in the old shape

| Part | What it holds |
| --- | --- |
| **Needs you** | in the reply that raises a card: that card in full, in markdown, once. In the reply that ends the work or stops it: each open card in one line, its number, its question, and where it is. It comes before anything else. A progress reply has no such part, and neither has a reply with no card open |
| **Progress** | one line per row that moved, then the diff that row made, trimmed to the lines that show the change, with one plain sentence on what the change does |

**Work still runs while a row of this window's arcs is marked in progress**, its state `running` in
the arc's `state.json`. That mark is how a
progress reply is told from a reply that waits, and the check at the end of a turn reads it. With a
row in progress, a reply owes nothing for a card the developer has already read. With no row in
progress, you are waiting, and the reply names each open card in one line. So clear the mark when a
row lands, stops or is held. A row left in progress by mistake hides the open cards.

**The alternative asks for attention when nothing needs it.** While every reply opened with the same
lines about cards already read, the developer learned to pass over the part, and a new card arrived
under a heading they no longer read.

**Ask only the questions and suggestions of the workstream you are working on — MUST**
(`RULE.DEVEX.WORKSPACE.197` · MUST · check:orientation). The cards under **Needs you** are the ones on that workstream's page. A
card on another workstream's page belongs to the window that works there, so you do not name it, even
to say it is set aside, unless the developer's prompt asked about that card or that workstream. A
handover's `open:` line holds only this workstream's cards.
When you help shape an idea and a new workstream is opened from it, that workstream is yours from then
on, and you ask its cards here. A workstream is yours when a write of this window put its path inside
the folder, or when your first prompt or a handover named it; a log line that only mentions another
workstream makes it nobody's but the window that works there (`RULE.DEVEX.WORKSPACE.236` · MUST · short). A workstream named only in a handover's `do not touch:` line, or its continuation lines, binds the window to nothing. A window that
works on no workstream asks no card.

**Agent reports, test and check output, and hook replies go to the arc's log, never the chat.** They
are the record, and the log is where the record lives. In the chat they bury the one thing the
developer must act on, which is the card.

**The developer's words and decisions are quoted and restated exactly, and only a spelling slip is corrected**
(`RULE.DEVEX.AGENT.144` · MUST · short). A paraphrase of a decision is a second decision that nobody made. A spelling
slip is corrected because the quote is read again in the log and on the page.

**The rest is in the arc files and the approach page**, which already hold the state, so nothing
else is built to show it: there is no separate status page. § *A prompt while an arc runs* says when
a question holds the work.

### A check at the end of a turn speaks once, and only about this window's work, in the old shape

**The check of a reply reads this window's arc rows to learn whether work still runs.** A row of this
window's arcs marked in progress means the reply is a progress reply, and it owes nothing for a card
that was open before this turn. With no row in progress, a reply that names no open card is sent
back, and the message of the check says which rows it read. A reply that raises a card shows it in
full at its top in both cases (`RULE.DEVEX.WORKSPACE.189` · MUST · check:orientation).

| The finding is about | While a row is in progress |
| --- | --- |
| the reply itself: a card it raised that is not in full at its top, a decision it put with no whole card, a handover block that is missing or not whole, a first reply without the welcome | you reply again, as at any turn end |
| anything else: the docs trees, an answer whose notes did not move, a page behind its arcs, an arc the page does not name, a row that can run, an arc that landed with a row undecided | held. No reply is sent for it |

**Nothing held is lost or shortened, and nothing held is stored as text.** A turn end that holds a
finding leaves its marks where they were: the time, the rows, the logs and the notes it compares
against. So the next turn end finds the same thing again, and the first turn end where you wait says
each finding whole. Fix what you already know is owed while the work runs: a finding you fixed in
between is not found again. **So clear the mark when a row lands, stops or is held**, because a row
left in progress also holds every finding back.

**A window is held only for work it did — MUST.** The checks that read a workstream's page, its arcs
and its cards read the workstreams bound to this window, and no others. A workstream another window
is still writing is unfinished rather than wrong, and that window hears about it. A window that works
on no workstream is held for none.

**A window's workstreams are bound by where it wrote and by what the developer named, never by what it wrote — MUST**
(`RULE.DEVEX.WORKSPACE.236` · MUST · short). The plugin keeps a note of its own for each session in
`.spndevex/.debug/sessions/<session-id>/window.json`, in the folder of Claude Code's session id, which is
swept whole fourteen days after its newest write. It lists the workstream folders the window has worked on,
the time it last wrote each arc, and the last finding of each note it was told. No person reads it, and it never says which state a workstream is
in: the folder tree says that. A window writes an arc when a write goes inside the arc's
`arcs/<arc>/` or `notes/<arc>/`, or when it runs a `workstream` command that writes the arc's data:
`arc edit`, `row add`, `row state`, `row note`, `row edit` or `row drop` on the arc, `fact write`, `decision raise` on it,
`decision show`, `answer` or `drop` on one of its cards, and `report write` with a report under its
notes.

| What the window did | Tie |
| --- | --- |
| Sent a first prompt that names exactly one workstream folder, or a handover | **owns** the one folder the prompt names, or the workstream the handover's `continue:` line opens with. A line that opens with no workstream, as *the arc's run*, owns none, whatever it names later. A handover also owns each other workstream its line gives work to: one joined to the one before by *and*, or named with an arc of its own. A workstream the line only waits on or cites, as in *raised by the hiring demo*, is visited, and a bare number after the first, as in *waits for a later one*, is a mention and binds nothing |
| Wrote a file inside a workstream folder, or ran a `workstream` command that writes an arc's data there, in its own turn or in a child's call, owning none yet and nothing having named one | **owns** it: the first one it writes inside |
| Wrote a file inside a workstream folder when it already owns another | **visits** it; a visit never becomes ownership by itself |
| Read a file, wrote text that only names another workstream, or sent a prompt naming two workstreams with no handover | nothing |

For a workstream the window owns, the hooks apply everything. For one it only visits, they apply the
standard for the one file written and the notes rule for an arc the window itself changed there, and
never that workstream's cards, **Needs you**, the handover check, or rows the window did not change.
Every message names the workstream and says whether the window owns it or visits it.

A workstream that leaves `open/` drops out of the window's set. Two windows on one workstream each
hear it, and two windows on two workstreams each hear only their own. A call a child makes counts
for the window that dispatched it, and the child hears no note about cards or pages.

**A hook speaks only of this window's workstreams, before a tool runs as well as at the end of a
turn** (`RULE.DEVEX.WORKSPACE.236` · MUST · short). Some checks stay across the workspace on purpose, because
they are not about a window: the listing at the start of a session, a release's version (it names a
version), the close of a workstream (it names the folder the command moves), and the checks of one
written file (they name the file). The check of the docs trees is not among them: a window is told of a
docs finding only for a repository it has itself written under, by path. A finding in a file that is
changed and not committed is work in progress, and the message says the file is uncommitted. A stored
verdict's message says only what was compared. Every finding names its repository.

**A message about a workstream names it — MUST.** It gives the workstream's folder name, such as
`021-figma-design-standard`, and gives a page or an arc by its path from the workspace, never by its
base name alone.

**A note before a tool runs speaks once for one finding — MUST.** The same finding, with the same
cards or rows, is not said again until it changes. The end-of-turn card list of
`RULE.DEVEX.WORKSPACE.189` is never hidden by it.

**The handover is given as markdown, once, as the turn's last message** (`RULE.DEVEX.WORKSPACE.393` ·
MUST · check:stop). Every fact the block needs is read, and the arc's log line is written, before the
block is given. A line found after that goes into the one block, never into a second. A block in an
earlier message of the turn counts as given, and a second block is named as extra.

**The block is written by `workstream handover` from the data, and the agent adds only the lines the data cannot say** (`RULE.DEVEX.WORKSPACE.473` · MUST · check:stop). `spn-devex workstream handover <workstream>` reads the rows, the cards, the live orders and the pins, writes the block into the arc's log and prints it. The agent pastes it and adds `continue:` and `do not touch:`. The `continue:` line opens with the workstream and its arc, as `<NNN>-<subject>/N<nnn>`, because the next window is bound to the workstream it opens with, and the stop check sends back a block whose line opens on neither. A block typed by hand is checked for its nine labels and rewritten when one is missing, which is the cost this rule removes. The command prints the block as aligned lines in a fence, each value wrapped under its label, and the log keeps the one line.

**The reply that hands over is a shape**, which the agent's table of closing moments states. It opens on `## ✈️ Handing over <arc> (<title>)`, then *What we delivered* and *What we learned*, then a `&nbsp;` line, the fenced block, a `&nbsp;` line, and one short paragraph that says where the next window picks up, ends on `Thank you 👍`, and asks you to retire this window. The close comes before the block, in the same reply, so you never have to ask the window to retire before it says what it delivered. The once-and-last rule below (RULE.DEVEX.WORKSPACE.393) and the nine labels after it (RULE.DEVEX.WORKSPACE.394) stand as they are.

**A block that changes is given again whole.** When a finding on a handover reply, or a fact found
after it, changes any line of the block, answer with the whole block once more, corrected and ready to
paste, never a line or a field to put in place of another: the developer copies the block, and a
fragment leaves them merging two messages. A finding that changes no line of the block is answered
without it: fix what the finding names and point at the block above it. The check keeps the rows it read when a whole block was written, and
while those rows have not moved it asks for no second block. A new block is owed only when the work
has moved since. **A card that is open at a handover is one line, never the card in full**: name it
on the block's `open:` line with its number and its question. The full card is on the approach page,
and the next window reads it there. **An open point is written as the question, and the options weighed are named as considered, never as the options themselves** (`RULE.DEVEX.AGENT.086` · MUST · short), so the next window starts from the question and weighs the options fresh.

### A new subject: another arc, or a workstream of its own

**Different nature is never a reason to fork.** An arc carries its own work and its own highest
document, so one workstream holds a driver change, an estate change and a plugin change at once.

**Managing the arcs inside a workstream is the agent's, and creating a workstream is always the
developer's decision** (`RULE.DEVEX.WORKSPACE.243` · MUST · check:workstream-open).

| The act | Who decides | The other side |
| --- | --- | --- |
| opening arcs as the plan becomes clear; merging, re-goaling or deleting one never decided; ordering them | the agent | the developer may guide it at any moment, and their word replaces your choice |
| creating a workstream, in `open/` or in `backlog/` | the developer, always | you may suggest one, with the trigger you saw, and you ask |

**Do not ask before you manage an arc, and say what you did.** One line is enough: which arc you
opened, merged, re-goaled or deleted, and why. **The developer still agrees what an arc builds.**
Managing the arcs decides where the rows live and in what order they run. An arc builds on a go, and
the developer answers a card before its scope changes. A workstream is a boundary, with its own page,
its own number and its own tie to a window, so you never create one alone.

#### Before a workstream exists, you know six things, in the old shape

**Create a workstream only on the developer's yes to a block that says six things back — MUST**
(`RULE.DEVEX.WORKSPACE.308` · MUST · skill:spn-devex/ideate). They ask for one, or you suggest one while they discuss something else and they
agree. Read what you can from disk first, never ask again for what they already said, and ask two or three
plain questions at a time until you can say these back in one block.

| What you need | What it becomes |
| --- | --- |
| **the subject**, in a few words | the folder's name |
| **the goal**: what is true when it is done, for whom, and how we will know | the page's description, and the proof of the last arc |
| **why now**: what goes wrong if nothing changes | `Why` |
| **what it reaches**, as far as is known: the domains, the apps, the sites | the domains, and whether a partner is affected |
| **what they want to see first**, and in what form | the `ideate` arc and its preview |
| **the limits**: what must not change, and what a release may be | the traps, and the rows that are never written |

You do not need the arcs, the rows or the sizes: shaping finds those. At the yes, run `workstream open`, which takes
the six things as one block and refuses a block with one missing. A new workstream stays the developer's call, so
the command carries their words and logs them. It takes the next free number and records it, writes the approach
page from the block, and opens the two fixed arcs, `ideate` first and `follow-ups` last. The `ideate` arc is opened for what
they want to see first, with its preview, and it writes no `N<nnn>`: where the shape is settled, the `ideate` arc proposes the
one build arc, and that arc is opened from its decided preview. A workstream opened into `backlog/` names its blocker. Each
build arc you expect is one line in `How`. From its first write the workstream passes `workstream state check` and the Stop
hook, with `ideate` and `follow-ups` and no rows.

#### Shaping: arcs open as the plan becomes clear

**An arc is the work the developer reviews together on one preview and releases together — MUST**
(`RULE.DEVEX.WORKSPACE.280` · MUST · short). Work they would review or release apart is another arc. An arc is never one
per repository: a row names the repository it touches, so one arc reaches as many repositories as its
work does. Arcs with the developer's go are built in parallel, each in any window.

1. As the discussion makes things clear, an expected line in `How` becomes an arc with its own preview.
   Merge arcs that turn out to be reviewed together or that release the same package, and rewrite an arc's
   goal when the discussion moves it. A preview section already written moves with the arc that takes it.
2. An arc never decided is reshaped freely: renumbered, merged or deleted (`arc delete`), with no history.
3. Several arcs can be `PROPOSED` at once, and none is a placeholder: an arc opens only when its title,
   subject and goal are known, and the write that opens it writes its preview and its `What` entry. A line
   whose arc is not known yet stays a line in `How`.
4. Rows may be written before the go, as the plan of the build; none starts until the arc is `DECIDED`.
5. Planning jobs fill the preview and the arc's facts, and the arc stays `PROPOSED` the whole time. Write no
   `plan.md` while an arc is `PROPOSED`; at the go, write one only where there are traps or a move table.
6. Tell each move in one line: *N002 opened from How: the platform's screens and flows, with its preview.*

**A planning job has no status, ever.** It is a read or a draft that prepares a preview, done by you, and by
a child only when it would take more than about 15 minutes. What comes back is facts and the preview's
section, with no report file.

### An arc carries what its rows act on

**An arc is a brief, not a summary.** You are reading it without having been in the room when it was argued, so everything you need has to be in front of you — and the same is true of whoever picks it up after you.

**So a row acting on a set carries the members, never the count.** *Sixteen questions*, *twenty-eight moves*, *nine rules* — a row that names the number and not the things has left the specification somewhere you cannot reach, and a conversation is not a place. **The failure looks exactly like success**: the arc reads complete, every row has a sentence, and you invent a different sixteen.

**Where the set is too large for the row, it goes to a section of that arc's `plan.md`, and the row names it by path and heading**, such as `notes/N007/plan.md#the-move-table`. A set a script reads sits beside the script, in `scripts/`. `notes/` is the workstream's **working papers**, not its scratch — the line between the two is that a row names a working paper by path, and nothing names scratch.

**An arc's notes folder holds `arc.html`, `samples/`, `plan.md`, `orders/`, `scripts/` and `work/`, and nothing else** (`RULE.DEVEX.WORKSPACE.262` · MUST · check:workstream-owner). None of the six is owed by every arc: make each when the arc has something to put in it. Never create a seventh entry there; each kind of thing you keep already has its place. **A sample is for the developer to review, and the work's own record is not**: the approach page links every sample, so a view's whole words, a proof's output or a baseline put in `samples/` reads as something they were asked to look at. Those go in `work/`, which the page does not list. One level up the same holds: `notes/` and `arcs/` hold only `N<nnn>/` folders, and a note loose at `notes/` is a section of the plan of the arc it belongs to, or of the workstream's first open arc where it names none. The hook refuses a write that would make one, and `state check` names one already there.

| What you have in hand | Where it goes |
| --- | --- |
| a screenshot, a rendered page, any real file of the kind the work produces | `samples/`, which may hold sub-folders of its own |
| a view's whole words, a proof's output, a scan or a baseline taken before a change, a patch set aside | `work/`, which may hold sub-folders of its own |
| a fact, a how-to, an inventory, a measurement, an ideation note | a section of `plan.md` |
| a fact pinned to the commit it was read at | a record in the arc's `facts.jsonl`, by `workstream fact write` |
| a question card, open, answered or dropped | a record in `questions.jsonl`, by the `workstream decision` commands |
| a brief for a delegated run, its report or its ledger | `orders/` |
| what a mechanical row runs, and the data it reads | `scripts/` |

`workstream state check` names any other entry with where it belongs, and the PreToolUse hook refuses a write that would create one. Plugin migration 002 brings open and backlog workstreams to this tree, never `closed/`. The developer's words: *"allowing dynamic structure at certain folders will not help drive better"*.

**Three rules follow.**

- **A row producing many files carries one worked example.** Twenty-six documents described as *a real answer rather than a placeholder* is twenty-six placeholders, because that is what a brief without an example produces.
- **An arc carries no counts.** `RULE.DEVEX.WORKSPACE.162` rules it for prose and it is broken most often in arcs. Name the set; let the reader count it.

**Every behaviour row an arc changes is shown on its preview, before and after, in the words of the person it is for** (`RULE.DEVEX.WORKSPACE.329` · MUST · skill:spn-devex/ideate). The sheet's `docs` line for that row points at the preview section, so a decision about what someone sees is made where the developer reads it. The preview also carries *What proves it* (the tests by tier) and *How it ships* (the release chain). A consequence a person would notice that turns up later, in the tiers, comes back as a card.

**And an arc records its traps** — what is known to go wrong on this path, written where you will meet it rather than in a log you will not read first.

#### What each file of an arc holds is decided by its reader

**Before an arc's rows are written, the architect's view decides what the arc needs in each of its
files, and how detailed each one is** (`RULE.DEVEX.WORKSPACE.240` · GUIDE). The test is the file's
reader.

| File | Its reader | It holds |
| --- | --- | --- |
| the approach page, a preview | a builder of any lens, deciding | enough to decide from, and no more. Every decision that sets a shape has its part there before code |
| the plan, a sample, an order | the agent, executing | what removes the agent's second question |

**The developer never sees a decision that reaches code before it reaches the page.** The view asks,
for each decision that sets a shape, where the developer will read it. When the answer is *in the
code*, the page or the preview gains that part first. **A plan that leaves the agent asking is too
thin, and a page that holds the plan is too thick.**

#### A workstream page's reader

**A workstream's page, its approach and its arc pages, has the same reader as a repository's `docs/`, and it follows the same four rules whole.** That reader is a builder of any lens, so the page says *you*, never *the developer* (`docs/doc-sets.md`, § *One reader*). It shows no rule id in running text. It explains each house word where it first appears. And it names its reader, with a partner as the default.

**Card and arc numbers stay out of running text.** A number such as a card's or an arc's belongs in a decisions table or in a link, where a reader can follow it. A sentence says what was decided in words. The records under `.spndevex/`, such as orders, notes and scripts, are written for the agent and are never shown as they are.

#### The order of execution is set before the rows are written

**Before an arc's rows are written, the architect's view sets their order from the kind of work**
(`RULE.DEVEX.WORKSPACE.241` · MUST · skill:spn-devex/ideate). It is one judgement of what order makes the whole work cheapest,
made once, before the first row. Chain order and the kinds of work still hold. This judgement decides
what they leave open.

**The architect's view orders the rows inside one piece of work, and the lead's view orders pieces
of work against each other.** `refs/devex/agent/lenses.md` states both, and
`refs/devex/agent/agent.md` says where one piece of work runs, by its cost.

**If you are executing an arc and a row names a set you cannot see, stop.** The specification is missing rather than obvious, and guessing it is how the same mistake gets made twice.

### The state a row carries

**A row's `state` says where it stands, and each word means one thing** (`RULE.DEVEX.WORKSPACE.249` · GUIDE). It
is a field of the row in the arc's `state.json`, written only by `workstream row add`, `row state`, `row edit` and `workstream
report write`. The close reads it, and so does `workstream rows show`.

| `state` | Means | The close |
| --- | --- | --- |
| `waiting` | written down; what it waits on, in `blockedBy`, has not resolved | refuses |
| `ready` | nothing it waits on is left, and nobody has started it | refuses |
| `running` | somebody is on it now; the log line that set it says since when | refuses |
| `stopped` | somebody began it and put it down; its log line says what was done and what was not | refuses |
| `replaced` | started, then replaced by new rows after the developer's change; its words are kept | passes |
| `landed` | it reached its node, with its commits and its proof | passes |
| `carried` | the work left this workstream, and its proof names where | passes |
| `deferred` | it waits on a named event | passes |

The table names all eight states, the eight a `--state` option takes. `in progress <time>` is how `running` is
shown, never a state word: the state is `running`, and no command takes `in progress`.

**A row found invalid or not needed is dropped, never deferred** (`RULE.DEVEX.WORKSPACE.279` · MUST · skill:spn-devex/build). A deferred row
comes back on its event, and wrong or unneeded work has none. `workstream row drop <arc> <row> --words
"<the developer's words>"` removes it from `state.json`, and its one log line, of kind `dropped`, keeps
the words and the row's *What*. Dropped is no state, so no page shows it and the close never sees it.
Only a waiting, ready or deferred row goes. A row running, stopped, landed or carried is refused, and so
is a row with rows under it or a row another row waits on, until those are dropped or rewritten. The
page moves only where the arc's goal or repositories moved with it, and then only its written *Why* and *What* are owed (`RULE.DEVEX.WORKSPACE.698` · MUST · check:doc-check).

**A row with rows under it takes its state from them**, and never has one written. **A row that waits
on a card names it in `blockedBy`** (`q<n>`): it is not ready while the card is open, nobody picks it
up, and it runs again once the card is answered. A row that began and then met the question is
`stopped`, and its log line names the card.

**An arc's status is one of six: the developer's words are stored, and the rest is worked out — MUST**
(`RULE.DEVEX.WORKSPACE.058` · MUST · check:arc-status) (`RULE.DEVEX.WORKSPACE.307` · MUST · check:arc-status). Only their words and the rows move it; a planning job,
a fact, a preview edit, a card's answer or a row added inside the arc's goal never does.

| Status | Stored or worked out | What it means |
| --- | --- | --- |
| `PROPOSED` | stored | being shaped; never decided, so reshaped freely, with no history |
| `DECIDED` | stored, with their words | their go on its preview, and any wait they gave; no row has started |
| `RUNNING` | worked out | decided, and a row has started; not every row has landed |
| `LANDED` | worked out | every row landed, the deferred, carried and replaced ones left out, and the final proof passed; never reopened |
| `CARRIED` | stored, with where | moved to another workstream |
| `DROPPED` | stored, with the reason | not wanted, once it had been decided |

**One owner works it out, and every reader asks it**: `arcStatus` in the plugin's workstream library, which
the page's status, the *Plan* table, the progress block, a preview's badge, `arc edit`, the `row` commands, `state check`, the
go check and the Stop hook all read. **A stored `PROPOSED` wins over the rows**: when the developer agrees
an arc's goal changed, it goes back to `PROPOSED`, and any row it was building stops until their next go.
**A wait keeps a decided arc from starting**, in this window or the next, until their *start*. `HELD` and
`PART-LANDED` are gone: a stalled arc shows what it is doing and when it last moved, and a held one shows the
wait. **The review-fixes arc** reads `RUNNING` until the developer's word to close stores its `LANDED`.

**A row is a build row, and no row starts before the go** (`RULE.DEVEX.WORKSPACE.278` · MUST · short). Reading and
drafting are planning jobs, never rows. Rows may be written before the go, as the plan of the build; `row
write` refuses one written `running` or `landed` on an arc not `DECIDED`, or holding a wait.

**The running state is a claim, and its log line's age is what a second window reads.** Nothing
expires it, so a second window never takes the row over on its own: it asks the developer, saying how
old the line is.

### An order is one delegated execution, and every order follows the same rules, in the old shape

**On a workstream of records, an order's folder holds its brief, its report and its `patch/`.** `workstream report write <order-id>` folds the report held there. What a helper needs only while it works stays in the session's scratch folder, outside every repository, and is never committed; what must outlive the work goes into the report or the patch. The rest of this section states the older format.

**The rules an agent follows while it carries out an order are stated once, here — MUST**
(`RULE.DEVEX.WORKSPACE.186` · GUIDE). An order cites this section by its name. The arc's
`facts.jsonl` holds only what belongs to that arc: which checkouts the agents share, which nodes are
shared, and which gates an agent may run and what they printed at the pin, each a fact with its id.
**An order is named by its row's id, `orders/<row>.md`, and opens with front matter** — `row`, `model`,
`blockedBy`, `touches`, `decisions`, `facts` — so a command reads it and never its prose. It names
cards, register rows and facts by id, and never copies a ruling or the developer's words.

**An order names its steps by the runbook and the command, and an open order takes the new steps when an install changes them** (`RULE.DEVEX.WORKSPACE.779` · MUST · check:split-plan). Its front matter records `writtenFor: { spn-devex: <v>, spnutils: <v> }`. When an install changes a runbook, a rule or a command an open order uses, bring the order up to date in the same window before its next step runs: add the new steps, drop the retired ones, and write the new versions. `go check` and the session start name each open order that is unversioned, or written for an older spn-devex and citing a runbook whose `changedIn` is newer, with that runbook's steps as they now read.

**A helper that meets a name, a shape or a construct no entry holds stops, and never invents it** (`RULE.DEVEX.WORKSPACE.495` · MUST · check:split-plan). Every order carries the line, whatever its form. The helper returns `needs-you` and lists what it met under the report's `unnamed:`, and `report write` refuses to land a part whose report lists one. A name a helper makes up becomes something every caller depends on.

**Only judgement work longer than about 15 minutes gets an order** (`RULE.DEVEX.WORKSPACE.211` · MUST · short).
The coordinator is the session that writes the orders and reads what comes back. **A mechanical row is
yours**: a pin move, a rename, a prop swap the brief could list. Do it directly, with no child, no brief
and no report. An order carries 10 to 20 minutes of fixed cost before any of the work is done.

**Where a change must be seen to be judged, show one real before-and-after on the arc's preview and
wait for a yes before any order goes out — MUST.** Take one real piece of the code the orders will
change, and show it as it is now and as it will be, in a section of the
[preview](#anything-the-developer-has-not-reviewed-preview-confirm-record-then-code) the developer
decides at the go. An order never makes a preview of its own. A change described in words is read
differently by each agent, and the work is then done twice.

**In an arc that keeps a change sheet, an order names its row, the row names its entries, and the sheet holds the files, the rules, the callers, the tiers and the book lines** (`RULE.DEVEX.WORKSPACE.327` · MUST · check:pretooluse). The order's front matter carries `row`, and the child's first read is `workstream sheet show <arc> --row <row>`. Prose in an order was read and still missed, which is why those fields come from the sheet and not from the order.

**The report is at most 15 lines, and the hand-back at most 8** (`RULE.DEVEX.WORKSPACE.713` · MUST · short).
An order's report is saved beside the order as `orders/<row>.report.md`, its front matter first —
`row`, `outcome` (`landed` · `stopped` · `needs-you`), `proof`, `commits`, `followUps`, `cost` — so
`workstream report write <workstream> <report>` folds it into the arc's rows. It says:

- each row's outcome;
- each gate as its command and its exit code;
- the paths to stage;
- what the agent decided that the order did not say;
- what needs the developer.

**An order's gate is `spnutils apps lint` on each node it touched, and a part runs no test** (`RULE.DEVEX.WORKSPACE.207` · MUST · check:doc-check). The loop is fixed. Documents come first, and
then source. Then type-check each node you touched and stop. Run no spec, no whole tier, no browser walk and no probe, because a tier run between passes repeats minutes of work for each defect it shows; every tier runs once, in the repository's full run, and a new case is shown red as § *Red-first tests* says. The arc's `PROOF` row keeps its place as the final re-check. No source or test file changes while a test
run for that repository is in flight.

**An order states its acceptance as named behaviour ids, and never as a count of a whole tier —
MUST.** The order names the ids its change must prove. A part runs no test, so read the ids as `SUCCESS` from the repository's full run; the part's own proof is the type-check its pass names. An exit code is not acceptance, because the runner exits clean
when a selection matches no case. A count of a whole tier is not acceptance either, because only a
whole run can meet it. Report an id the full run does not name in these words: *nothing proves this*.

**An arc's `PROOF` row is its one final re-check, and the heavy checks run there, once** (`RULE.DEVEX.WORKSPACE.714` · MUST · skill:spn-devex/execute). Once every other row has landed, it asks again, on clean trees, that what the arc's rows touched is proven, as its repository's proof part of the go, after the releases. Every owed tier of each node the arc touched is asked for as a whole through the one command, which runs only the files that lack a verdict for their key, and the browser walks and the look run in this row, once for the arc, and in no order before it. **Show the developer the look of each batch as soon as it lands**, not only at the close.

**An order takes no baseline of its own where a run on the same commit exists — MUST.** The arc's
`facts.jsonl` holds what each gate printed at the pin, and the *Before* number comes from there, named
by the fact's id. Where
no run on that commit exists, run the gate once before you change anything. **Run the gates once, at
the end of each row.** Inside a row, run only the files of what you touched (`RULE.DEVEX.WORKSPACE.712` · MUST · skill:spn-devex/execute): `spnutils repo prove --node <package> --tier <tier>`, and the write loop already runs the tests of each file you write.

### A decision lives on its arc, a handover names where, and a sample follows its standard

**Work stays tagged, and a missing tag is refused where it would be lost** (`RULE.DEVEX.WORKSPACE.675` · MUST · skill:spn-devex/execute). A workstream names its KPIs or gives a `--no-kpi` reason, its codes checked against the catalogue (`RULE.DEVEX.WORKSPACE.623` · MUST · check:workstream-state); a change names a subset of them with `workstream change open --kpis`, a code no Measure of the workstream holds is refused, and altering a change's KPIs after it opened needs the developer's words (`RULE.DEVEX.WORKSPACE.624` · MUST · check:workstream-state). **A decided card names the line of the docs that took it, and the close gate refuses a decided item with none** (`RULE.DEVEX.WORKSPACE.676` · MUST · skill:spn-devex/execute): an answer or a decision carries `landedIn`, the document and line, given with `workstream decision answer --landed-in`, `workstream decision state set … decided --landed-in`, or afterwards with `decision land`; `workstream close` and `go check` refuse an answered question or a decided suggestion with none. **A reader's document names no workstream, number or arc** (`RULE.DEVEX.WORKSPACE.677` · MUST · skill:spn-devex/execute): it says what is built and what is planned, and `docs audit check` reports a page that does not.

**A decision the developer gives becomes a row, a sheet entry or a preview section on the arc it moves, in the reply that agrees it** (`RULE.DEVEX.WORKSPACE.544` · MUST · check:stop). **A handover quotes no decision without naming where it lives** (`RULE.DEVEX.WORKSPACE.545` · MUST · skill:spn-devex/execute). **An edit to a sample first checks it against the current standard for its kind, and a standard that lands under it puts a row on the arc to re-cut it** (`RULE.DEVEX.WORKSPACE.546` · MUST · skill:spn-devex/ideate). **An edit to a surface page sample first asks whether the page is rendered from its tree or copied from the running page, and makes it that way** (`RULE.DEVEX.WORKSPACE.547` · MUST · skill:spn-surface/review).

### Ideating is free. Executing is not. A number is a promise.

**The section above says what an arc must carry. This says when it has to exist** — because both failures that produced these rules happened with the first standard fully in view.

**Ideating owes nothing.** Read code, weigh two shapes, form a view, argue it in chat. Writing a file per turn lands a shape the next message overturns, so nothing is owed until the thinking settles.

**From the first edit, a row must already exist.** Any edit. **Size does not excuse it and neither does approval** — a yes in conversation authorises the change, never the record. The disguise is the one-word fix the developer has already agreed to: it does not feel like a change, and it leaves the identical hole. A session later the file differs from `HEAD` and nothing says why.

**Writing `Q<n>` asserts the card is already on the approach page.** The number is a claim about the record, so do not spend one before the arc exists. Where the shape is still moving, **ask in chat** — a suggestion, `S<n>`, which is free ([suggestion or question](#a-card-is-only-for-what-the-rules-leave-open)) — or ask the developer to open the arc.

**That escape is what makes the rule followable.** Mid-ideation you often cannot write the arc, because the subject has not settled. Stop numbering until it has. Never keep numbering and reconcile the page afterwards: a page reconciled later records the destination and throws away every turn that reached it.

### Anything the developer has not reviewed: preview, confirm, record, then code

| Step | What it is |
| --- | --- |
| **preview** | build only enough to show the thing — real output, a sample entry, a before and after. Say plainly that nothing is committed to |
| **confirm** | the choices in a table, each with a recommendation. They decide from the thing rather than from a description |
| **record** | the row in the arc that owns it. An approved preview is a section of the arc's one page, `notes/N<nnn>/arc.html`, linked from the arc's `What` entry. One that was shown in chat is written into that preview with the answer |
| **code** | only now, and against the row |

**A preview explains a change, and a sample is the thing itself** (`RULE.DEVEX.WORKSPACE.200` · MUST · check:workstream-state).
**Every arc has its page from the write that opens it, and it holds what must be seen or worded for
the developer to decide** — a look, a rule's wording, a tree; for a pin move, a rename or a change its
rows can list, that is the list. It has one, by a fixed name, `notes/<arc>/arc.html`, copied from
the `arc` skeleton of `docs page add` (`RULE.DEVEX.WORKSPACE.254` · MUST · check:workstream-owner), and it is drawn from the arc's sheet entries rather than typed again: an outline of the changes in the order they connect, one line for each file, and a code block only for an entry marked `judged`. There is no `previews/` folder: each
proposal the arc makes is a section of its one page, and a `*preview*.html` anywhere else under an arc
fails `workstream state check`. A sample is a real file of the kind
the work produces — a template, a report, a document. It keeps its own format and its own name, lives
in `notes/N<nnn>/samples/`, and is never written in the preview layout or built with the page template
(`RULE.DEVEX.WORKSPACE.267` · MUST · check:workstream-state). Make a sample only when the
work produces such a file. Each one reads `PROPOSED` until the developer answers: the preview in its
masthead, whose one status is the arc's, written by the arc's commands (`RULE.DEVEX.WORKSPACE.266` · MUST · check:workstream-state), and a
sample with the section of the preview that links it. Before the go, rewrite a proposal a later one
replaces in place, and say so in the arc's log. The approach page links the preview and every sample:
its `What` is told by construct and holds no entry per arc: each arc's *Plan* row, `#<arc>`, links its preview, and a construct links the arc pages its change comes from;
a page written before that shape keeps `<h4 id="<arc>-what">` entries, which are still read.
The write that opens the arc as `PROPOSED` writes its preview, so a preview always has its arc and a first
sample has a folder to go to. A preview belongs to its arc: a later arc that needs an earlier arc's work
links that arc's *Plan* row, `approach.html#<arc>` (for `N<nnn>`, `ideate` and `follow-ups`), and never links, copies, says again or edits
its preview or sample (`RULE.DEVEX.WORKSPACE.224` · MUST · short). A copy is a second version, and nothing keeps the two in step.
**A change to how something looks is made in the preview first, as often as the developer likes, with no
test** (`RULE.DEVEX.WORKSPACE.274` · MUST · check:workstream-state). It reaches code only through a preview the developer said go on, and is
built once, in one order, with its tests once.

**You pick the form of a preview, and the developer's word overrides it — MUST**
(`RULE.DEVEX.WORKSPACE.201` · MUST · skill:spn-devex/ideate). Every arc has its page. The book lists no fixed kinds: show lines that
change, a layout, a diagram, a whole file, or what a command prints. **Four cases decide how deep a
preview goes** (`RULE.DEVEX.WORKSPACE.224` · MUST · short): they ask for a page, or one of the three rows below that take
it past a few lines. Text that is only long is not one of them.

| The situation | You |
| --- | --- |
| they say *show it here* | show it in chat. A page is shown as the parts that change, with the path of the file |
| they say *make a page* or *make a file* | write it, and link it from the approach page |
| they say neither, and it must be seen to be judged, such as a drawing, a layout or a rendered page | write it, and link it from the approach page |
| they say neither, and it is a long list that they answer row by row | write it, and link it from the approach page |
| they say neither, and the ask is big and is only one subsection of the approach, so its detail does not belong on the page | write it, and link it from the approach page |
| they say neither, and it is none of those three | show it as a line in the arc's preview, or state it on the approach page |
| they approve a preview that was shown in chat | write it into the arc's preview with their answer |
| nobody asked, and it is not one of the cases above | keep it to the arc's preview as it stands |

**A fact has one home** (`RULE.DEVEX.WORKSPACE.223` · GUIDE). When a preview holds the detail of a
change, the approach page gives two or three sentences and the link to go through it. When the page
holds the detail, a preview links the page and does not say it again. A later preview links an
earlier one. A parked item is stated only in the page's `Deferred`. Before you write a table, a tree
or a list, check whether the page or another preview already holds it; if one does, link it. Two
copies of one fact drift apart, and the developer then reads both to learn which one is current.

**A preview is written once and frozen at the go, and one decision gets one section of it** (`RULE.DEVEX.WORKSPACE.224` · MUST · short) (`RULE.DEVEX.WORKSPACE.254` · MUST · check:workstream-owner). A
preview the developer asked for, or one you wrote, stays a file, decided or not. Never fold it fully
into the page and remove it. Once the developer has said go, it is the record of what they decided:
never rewrite it as rows move, land or are added. Show one decision in one section of the arc's
preview, and never in two sections that each show it in another form.

**A preview shows, and an approach page argues** (`RULE.DEVEX.WORKSPACE.233` · MUST · check:doc-check). A preview's sections
are *Overview*, *Today*, *Proposed* and *Where it lands*, and an *Open* only for the questions it raises:
the generated `open` block, the approach page's cards rendered from the same records by `workstream
question show`, with a line back to the approach page (`RULE.DEVEX.WORKSPACE.253` · MUST · check:split-plan). *Overview* names the
decision first, what to look at first and what is not final. *Today* shows the thing as it is, and
*Proposed* shows it as it will be, with its options side by side where a decision is still open. It is drawn from the
sheet's entries: an outline in the order they connect, and a code block only for an entry marked `judged`, shown as the patch
the sheet keeps for it. A section about a path, who speaks to whom, or the parts of one thing carries its figure. *Where
it lands* shows the files that change as one folder tree for each repository, with a link to the approach
page's own `How`. A preview carries no `Why`, `What` or `How` and does not retell how the workstream reached
this point, because the approach page holds that. A question is asked on the approach page, in `Open`,
and its card links the preview that shows the options. **A preview never frames a sample file**: it shows
a thing with the page's own blocks, such as a table, a tree, a figure or a code block, and where the
thing is a real file it links that file in the arc's `samples/` folder.

**A preview's masthead names its arc and shows one status, labelled *Status*, and it is the arc's — MUST**
(`RULE.DEVEX.WORKSPACE.266` · MUST · check:workstream-state). It reads Type · Arc · Progress · Shown · Status, with Status on its own at the row's right, and the *Arc* fact is a badge `N<nnn>`
right after the type, linking the arc's row on the approach page. *Progress* follows it: a short bar and `N of M landed`, counted from the arc's rows, so the developer sees how far the arc has got without going back to the approach page. An arc with no sheet yet has nothing to count, so its masthead leaves Progress out. The status reads `PROPOSED` while the design is not decided, and once decided the
arc's own status, as the one owner works it out (`DECIDED`, `RUNNING`, `LANDED` …), since every status after `PROPOSED`
implies the design was decided. The badge links `../../approach.html#N<nnn>` with no underline (shared
files `1.8.0`), is read from `state.json`
and is written by every `workstream` write and `docs cycles write`: never type it. Plugin migration 003
writes it into the previews of every open and backlog workstream.

**An arc that changes several pages of a surface, or gathers many finds shared as screenshots, keeps each page as a sample of its own under one index** (`RULE.DEVEX.WORKSPACE.520` · GUIDE).
The index is `notes/<arc>/samples/index.html`, the same frame as a repository's index page: a tree in a side panel, with
one page open at a time, grouped by what each is for. The arc's preview links the index once, says what each group holds, and keeps
the decisions and any detail that is the arc's alone. An arc of one page, or with no drawn page, keeps everything on its preview.
Writing, naming, grouping and retiring the pages is the agent's job, and a page a decision has overtaken leaves the index.
`spn-devex docs index write` writes the index from the pages on disk, so the tree is never typed. **A set of previews, samples or reports is a site too: it uses the site's menu and home, and a page whose sidebar lists other pages is that menu and never has a sidebar of its own** (`RULE.DEVEX.WORKSPACE.550` · MUST · skill:spn-devex/ideate). A design language's samples are one such home, each sample in a surface preview, in the repository that owns the language. A sample draws the changes
already decided on its arcs, and never today's code as it stands. A few surface previews are linked from the arc's preview, and many go in a group folder of the samples under the one index (`docs/…/05-pages.md § The surface preview`).

**A sheet entry, one a landed row holds included, may name the case ids its runner credits** (`RULE.DEVEX.WORKSPACE.529` · MUST · check:split-plan). `sheet edit <E> --credits <ids>` writes them, and a CODE or PROOF row lands on a credited id as on a case the run proved, where a tier id of the entry is in no case of the run. Crediting changes none of the work the entry plans, so it flags no landed part stale.

**A sample is the work's own file, never a page built with the page template — MUST**
(`RULE.DEVEX.WORKSPACE.267` · MUST · check:workstream-state). It keeps the format the work produces, and does not link the shared stylesheet
and open with a masthead. Many samples are browsed through `samples/index.html`, which opens each one as it
is. `workstream state check` names a sample built with the page template; a sample of a book page the work
produces passes, its masthead's `Type` naming the page kind, such as `Approach`, or its name the book
skeleton it is a review copy of.

**Draw *Where it lands* as one folder tree for each repository** (`RULE.DEVEX.WORKSPACE.238` · MUST · check:doc-check). A
reviewer understands a change by browsing folders, and a path in a table cell has to be put together in
the head. So never write the section as a table of file paths. Group it by repository, in the order the
work runs. For each repository write one line that names it and says what happens there, and then one
`TREE` block, in Markdown a `tree` fence and never a `text` one:

- one folder or file on each line, and never two columns of entries
- a note in one column on the right: `new`, `changed` or `removed`, then what the change is
- a folder with no note only holds what is under it
- a deep path drawn as folders on their own lines, so the note column stays near the names
- in a preview that is still proposed, the folders and the files that are certain, with a sentence that
  says which ones are not known yet
- each file is one line, taken from the sheet's entries; a change to a file shows as a block only where its entry is
  marked `judged`, and a rename, a copy or a generated file stays that one line

The section is a mix of blocks whose first job is to show the changes. Always draw the tree. After a
repository's tree, add the blocks that show its changes: a diff of one file, code, JSON or a figure. A
table never lists the changes. You decide which changes need a block. Add a block only where the note
beside the entry is not enough to judge the change, and the sheet says so by marking the entry `judged`. Code in such a block is plain with its language tag
and follows its stack's references, as the next two rules say.

**Write a code block plain, and tag it with its language** (`RULE.DEVEX.WORKSPACE.237` · GUIDE). On a
page you write by hand, a code block is `<pre data-lang="ts">` with the code inside it and nothing else:
no `<span>`, and no colour class. Write `&lt;` for `<` and `&amp;` for `&`, as in any HTML text. The
shared script that every page loads colours the block when the page opens, so you run no step to colour
it. The script knows `ts`, `json`, `yaml`, `sql`, `sh`, `diff` and `md`. A block with no language, such
as a tree or a command's output, is `<pre>` with no tag, and it is never coloured.
`spn-devex docs figure colour <page…>` names a block whose file still carries colour spans. The
script colours code from version `1.4.0` of the shared files, so a page that links an earlier version
shows its code plain.

**A preview holds what the developer judges, and nothing you need** (`RULE.DEVEX.WORKSPACE.210` · MUST · short).
It is written for the person who says yes or no. Show the proposal in its final form, the few rules it
rests on, and the choices asked. Every decision that sets a shape has its part there, or on the approach
page, before any code is written. What you measured, the commit you read, the order of the work and the
plan stay in the arc. The approach page follows the same rule: the section *The approach page stays
current* below states it.

How much a preview shows follows the decision, and not the work it took to reach it.

| The change | The preview shows |
| --- | --- |
| a folder or a set of files is restructured | the final tree, with a comment on each line |
| a new page, message or report | a sample of it |
| a rule changes | the sentence before and after |

Before you write a section, ask whether the developer needs it to answer. A section that only shows
how thorough you were goes into the arc's log.

**A preview outside any workstream uses the same template** (`RULE.DEVEX.WORKSPACE.209` · MUST · skill:spn-devex/ideate). When
the developer asks for something no workstream owns and it must be shown as a page, copy
the `arc` skeleton of `docs page add`, name the page `<subject>-preview.html`, and write it into the
session's scratch folder. Leave out the link back to an approach page; the status badge links nothing and reads `PROPOSED` until the developer answers and `DECIDED` after. Hand it over
as its full path. Publish it only when the developer asks, and then give them the link. When a
workstream opens for the work, move the page to its first arc's `notes/N<nnn>/arc.html`.
A sample the page links is a file beside it: publish or move it with the page.

**A plan is optional: an arc keeps `plan.md` only when it has traps, a set or a move table to hold, and it
is written at the go, never while the arc is `PROPOSED`** (`RULE.DEVEX.WORKSPACE.227` · MUST · check:workstream-state). The rows are the
steps, so no row writes a plan. Each fact is pinned in `facts.jsonl` as you read it, so nothing is read a
second time just before the arc runs; it is checked. `git log <commit>..HEAD -- <path>` lists what moved
since the pin, and you re-read only what it names, before each order. The preview is written for the
developer, to approve; a plan, where there is one, is written for you, and it holds nothing the preview or
the rows already say.

**The agent names a release's version from the change, and the arc's preview carries the version and the reason** (`RULE.DEVEX.WORKSPACE.069` · MUST · check:workstream-state).

The agent classifies the change by the versioning rules in the deliver chapter, and writes the version and the reason in the arc's log before the go: `workstream arc edit <ws>/<arc> --note "release <repo> <version>: <why>"`. The preview shows the same line, so the developer reads the version where they read the rest of the arc, and can overrule it there. The developer's go on the arc is the only go, and the release is made at that version. A log line outlives the window where a chat reply does not, and the version belongs to no one window. `release-go` reads every open workstream and refuses a release at a version the change does not support.

**Asking during execution is the failure this avoids.** The question would arrive mid-wave, with the change already built and nothing else able to move until the developer replies. Named at planning, the version costs one line in the log, and execution reads the record instead of waiting for a person.

### A go is written down, or it did not happen

A go is the write that stores `DECIDED` on an arc, and it carries the developer's words
(`RULE.DEVEX.WORKSPACE.278` · MUST · short):

```sh
spn-devex workstream arc edit N004 --status DECIDED --note "the developer, 24 Oct: 'good to go'"
```

From workstream 43 on, `arc edit --status DECIDED` is refused and only `workstream arc approve <arc> --note "<your words>"` decides, once every named reviewer has approved or on the builder's own approval when none is named (`RULE.DEVEX.WORKSPACE.613` · MUST · check:workstream-state); in the old form the same words are written by `arc edit --status DECIDED --note`.

It appends the status line `PROPOSED → DECIDED · the developer, 24 Oct: 'good to go'` to the arc's
`log.jsonl`, and the arc's `state.json` reads `DECIDED`.

**Nothing else counts, because nothing else survives.** A go held in the conversation ends with the
window, and the next session opens on a page it cannot tell from a proposal. **The log gets one note per
milestone, not one per row** (`RULE.DEVEX.WORKSPACE.275` · MUST · check:confirmed): a row that lands or is blocked, an arc that
changes status, a decision of the developer's, and a handover. So the first write into a repository in
a window is checked. An arc holds a go when it stores `DECIDED`, or the close's `LANDED`, and its log holds
the status line that moved it out of `PROPOSED`, with words beside the move. An arc opened straight at
`DECIDED` holds it in its opening line, which carries the developer's words, as the review-fixes arc
does (`RULE.DEVEX.WORKSPACE.261` · MUST · check:workstream-state). A move back to `PROPOSED` needs a go again. A `PROPOSED` arc
holds none, and neither does an arc that reached its status with no such line, because a plan you wrote is not
the developer's agreement. The check reads the window's workstreams (`RULE.DEVEX.WORKSPACE.236` · MUST · short), or every
open one when the window works on none; where no arc of them holds a go, it warns once in the window,
and its note names the command above. Writing the plan never warns, because that is how a session earns
the go.

### The approach page stays current, and part of it is produced

**A workstream's page is named `approach.html`** (`RULE.DEVEX.WORKSPACE.204` · MUST · check:doc-check). The folder carries the
number and the subject, so the file name repeats neither. A workstream that closed under the name
`<subject>-approach.html` keeps it.

**The parts of the page that the arcs and the records decide are produced, never typed — MUST.** They
are the header's status, the places of `How` with their `Arcs:` lines, and the Plan table, which
`spn-devex docs cycles write <workstream>` writes from the arcs' data; the progress block under the table, which `workstream progress write` writes
and every other `workstream` write refreshes (`RULE.DEVEX.WORKSPACE.250` · MUST · check:doc-check); and `Open` with its heading,
which the `workstream decision` commands write from `questions.jsonl`. The table has two columns: Arc,
an item cell with the title, the line and one line of Key: value facts (the preview first, then each sample, by
kind, linked, with no state; a CARRIED or DROPPED reason, or a decided arc's wait, as a fact), and Status, the word as its
badge. Each row carries the arc's address as its id, `id="<arc>"`, then `data-arc="arcs/<arc>/state.json"`
(no stamp: `RULE.DEVEX.WORKSPACE.698`). **`How`'s places come from the rows' `repo`**: each repository the rows name has
its `h3`, which the command adds where `How` has none, and a facts line `Arcs:` naming the arcs whose
rows reach it. The one line under the heading, what changes there and what ships, is yours.

**Every arc has an address on the approach page, `approach.html#N<nnn>`, and every link to an arc points
there** (`RULE.DEVEX.WORKSPACE.263` · MUST · check:workstream-state). The developer: *"no, this is approach.html, let's keep it like
that, such that changing the arc number in the browser quickly opens"*. A preview's masthead links
`../../approach.html#N013`; a plan links the same; an order `../../../approach.html#N013`; a report, a
handover and a command's output name the address. Never link `arcs/<arc>/state.json`: it is data for the
commands. `What` gives an arc no part of its own (an older page keeps `id="<arc>-what"` entries, still read).
`docs cycles write` writes the ids, and `state check` names a row without one. The header's status
reads `PLANNING` while no arc is past `DECIDED`, `IMPLEMENTING` once an arc runs or has landed, and
`DONE` when the workstream closes. The heading of `Open` reads `Open — Q<n> · Q<n>`, each open card by
its number. With no card open it reads `Open — no card is open`. The PreToolUse hook refuses an edit
inside the `progress` or `open` block.

**The progress block shows what is built** (`RULE.DEVEX.WORKSPACE.278` · MUST · short). Only build rows are
recorded, so a chip counts its arc's rows, `0/0` for an arc with no row yet, with no bar to fill, and never
shows a status word: the chip's left edge, its tooltip and its accessible name say the status. The bottom bar shows the arcs still open first, the running ones and then the rest not closed, each group
in the order the arcs run, `ideate` first and `follow-ups` last, and the closed arcs after them, so the open arcs are in view at the bar's
start without scrolling. A chip whose arc has a preview opens that preview in a new tab, with no arrow on
the chip: its tooltip and its accessible name say so, so the number, the title and the count keep one line
and every chip's bar stands at one height. A chip whose arc has none keeps the jump to its row. *Overall*'s bar counts rows, and its word is the workstream's own, the one the page's header
shows, so the two never disagree: `PLANNING` until the first row of any arc starts, then `IMPLEMENTING`,
which says *waiting for your review* once every arc has landed, and `DONE` on the word to close. The done
colour appears only when the arc's rows work out `LANDED`.

**An arc that moves never puts the approach page behind** (`RULE.DEVEX.WORKSPACE.698` · MUST · check:doc-check). The
page's *Plan*, *How* and *Deferred* are drawn from the arcs' and the suggestions' records, so an arc proposed,
re-goaled or widened to a new repository changes them with no edit, and no stamp is kept on a *Plan* row. A workstream of the old shape has four pages, each in three zones and written for a developer (`RULE.DEVEX.WORKSPACE.694` · MUST · check:doc-check) and (`RULE.DEVEX.WORKSPACE.697` · MUST · skill:spn-devex/build): the approach, the ideate arc, each build arc and the follow-ups arc. Only what
judgement writes, *Why* and *What*, is the agent's to keep true, and an arc's domains are its content headings: the
approach's domains are their union (`RULE.DEVEX.WORKSPACE.696` · MUST · check:artifact-workstream-outline.spec.ts). `workstream state check` fails an arc with no preview
and an arc whose own *Plan* row does not link it, and the Stop hook refuses to end a turn on it. A `What` or `How` subsection that has a preview ends in a *Read the
preview →* line. The subsection says the decision in two or three sentences, and the preview holds
the detail. The page never states a preview's tables, trees or lists a second time, and one section
of the page never repeats another (`RULE.DEVEX.WORKSPACE.223` · GUIDE).

**A write that changes an arc's status, or a row's state, refreshes every view of it in the same command**
(`RULE.DEVEX.WORKSPACE.273` · MUST · check:workstream-state). The views are the approach page's status card, its Plan table and
headings, and the arc preview's Status badge. `workstream arc edit` and the `row` commands (and `report write`) rewrite them across
all the workstream's arcs when `status` or a row's `state` moved, and says each view in its line:
`ok · N015 · status · approach: card, cycles · preview badge`. A `question` write does the same when an answer
moves a status. Never run `docs cycles write` by hand to catch up after a status write. The go's write lists
each line of `notes/N<nnn>/arc.html` whose text says *proposed*, in any case, outside the masthead's status
badge: bring each one current, with the preview's `Open`, in the same turn. Nothing checks those lines, because
which of them is still a proposal is yours to read. A view that disagrees
with the arc's data is a finding of `workstream state check`, naming the arc, the view and the command that
fixes it. What a status leaves in prose, an arc's `What` or its Log line, stays yours.

**The page is written for the developer who decides** (`RULE.DEVEX.WORKSPACE.225` · MUST · check:doc-check). It holds
what they need to decide, in plain words: the problem, the decision, the options weighed and what
each costs. Keep your own material in the arc and its notes: how you checked a fact, what you first
proposed in chat, the names of your scripts and note files, and full lists of files or names. A
finding says what was found, and a link to the note serves a reader who wants the evidence. You read
the arc, so nothing is lost by keeping it there.

**Every page walks up one step, by the breadcrumb, which is the masthead's first line** (`RULE.DEVEX.WORKSPACE.232` · MUST · check:corpus).
A preview goes back to its approach page, at the subsection it serves. An approach page is the top of its
workstream's chain, so its first line holds no link. In its back link and its previous and next doors, a page opens a
page; a link inside the content, *Where to go next* included, may open a markdown file, a sample or a preview.

**The page links one version of the shared stylesheet and script as its base, and holds no copy of
them** (`RULE.DEVEX.WORKSPACE.214` · MUST · check:doc-check). An approach page and a preview keep the two lines their template
has. One links `docs-language.css` by the version's address, and the other loads `docs-page.js` from the
same version, and the version's folder carries the Geist and Geist Mono fonts the stylesheet reads, in a `fonts/` folder beside it. A page that holds a copy of its styles keeps the faults of the day it was written, and
a shared file is fixed once for every page. Use the shared classes first. Where the page has a case
they do not cover, reach for a utility of the standard set, such as `flex` or `text-faint`. Where no
utility fits either, add one `<style>` block of its own after the stylesheet's line; a class it
defines itself takes no `sds-` prefix, and never a utility's name.

**Every class on the page opens with `sds-`** (`RULE.DEVEX.WORKSPACE.216` · GUIDE). An open card is a
`div.sds-open` wrapping an `h4` whose `id` is `q<n>`, and its parts are `sds-key` and
`sds-recommended`. A decided card is a `div.sds-card`. The Summary is `p.sds-subtitle`, and the
Description is `p.sds-standfirst`. A page that has not moved to the shared stylesheet still holds the
earlier names, with no prefix. The checks read the shared names only, so such a page is moved first.

**You commit the workstream's folder, by path, and you never push it — MUST**
(`RULE.DEVEX.WORKSPACE.213` · GUIDE). The commit goes into the git repository that holds `.spndevex`. Commit the
folder at three moments: when an arc lands, when a card is answered, and before a script edits the
approach page. Name the folder in the commit, so it holds that workstream and nothing another window
has written. A page that is not in git exists in one place, and a script that empties it leaves no
copy. This is the coordinator's commit: an agent carrying out an order still commits nothing.

**An arc is named by its number, `N<nnn>`** (`RULE.DEVEX.WORKSPACE.203` · MUST · check:workstream-state): three digits, as a workstream's
number has. Its subject, its title (the full phrase that names the cycle) and its goal are fields of its
data. One address names its two folders, `arcs/<arc>/` and `notes/<arc>/`.

**An arc's subject is one to three words, at most 24 characters, in kebab-case — MUST**
(`RULE.DEVEX.WORKSPACE.265` · MUST · check:workstream-state). A noun phrase a reader recognises, such as `layout-model` or `web-stack`,
never a sentence. `arc edit --subject` refuses a longer one and `state check` names one. A long subject
in another workspace is a finding for that workstream's own window, never renamed by guessing.

**Each arc's data folder holds one name file, `arcs/<arc>/<subject>.md`, leading with the arc's goal**
(`RULE.DEVEX.WORKSPACE.264` · MUST · check:workstream-state). `goal` is one or two sentences of the outcome once the arc is done, in a
reader's words; set it with `arc edit <arc> --goal "…"`, and `state check` names an arc without one. The
file holds, in order, the title, the goal, the status with its reason, what the arc decides, its repos, and
links to `../../approach.html#N<nnn>`, the preview, the plan and the samples; no rows, no log. `arc edit`,
`report write` and `docs cycles write` write it, and rename it with the subject. Never write it by hand:
the hook refuses it, and `state check` names a hand edit and a second `.md` in the folder.

### Nothing is published unless the developer asks, in the old shape

| The page is | It lives in | Handed over as |
| --- | --- | --- |
| an approach page, or a proposed preview or sample | the workstream's folder under `.spndevex/workstreams/`, in no repository | its full path |
| a report, or any other page of a site | records of the site's dataset, committed in its repository | the link to the page |

### What each state is held to

Nothing above is enforced by good intentions. Every transition that can be checked is:

| Held | By |
| --- | --- |
| a page keeps its shape and its voice, and its Plan section holds a table that matches the arcs | `doc-check.ts`, on every write |
| the outline folds | `doc-check.ts` |
| an answered card does not sit in `Open` | `split-plan.ts`, on every write |
| every row accounted for before a close — a row still waiting, ready, running or stopped refuses | `split-plan.ts --gate close` |
| a file a script owns, and a `progress` or `open` block | `workstream-owner.ts`, on every write |
| a card on a page that is its record rendered, and never typed | `questions.ts`, on every write to a page |
| each open and backlog workstream whole: its data, one preview per arc, each arc's `What` entry linking its own preview and no other, each arc's row in Plan, an approach page to stand on, a stored `LANDED` arc with every row landed, every card equal to its record, the report of each landed row with an order | `workstream state check`; the Stop hook refuses a turn while it fails for this window's workstream |
| a row started before the go or against a wait, a stored status moved without the developer's words, `RUNNING` written, and a row added to an arc that reads `LANDED` | `workstream arc edit`, `row add` and `row state` refuses it; `workstream state check` names a row running on an arc not `DECIDED` or holding a wait |
| an arc ever decided deleted, or one never decided dropped | `workstream arc delete` and `arc edit`, which name the other |
| a close while an arc is `PROPOSED` or `DECIDED`, or before the `follow-ups` arc has landed, while `go check` finds anything, or while a part of the plan has not landed and was not dropped on the developer's words by `go drop` | `split-plan.ts --gate close` |
| a close while a worktree of the workstream's set holds uncommitted or unmerged work | `split-plan.ts --gate close` |
| a running row of an arc the window wrote named with the age of its log line, never called runnable | `stop.ts`, when a turn ends |
| a row waiting on a card open in `questions.jsonl` never called runnable | `stop.ts`, when a turn ends |
| a card raised in full once, under **Needs you** at the top of its reply, and named in one line in a reply that ends the work or stops it | `stop.ts`, when a turn ends |
| an answered card shown on a preview (its `shownIn`) whose arc's notes did not move is named once, as a note and not a refusal, and a proposed arc carries no review point to a later row of itself | `stop.ts`, when a turn ends |
| a page published without being asked is met by a reminder, never a refusal | `pretooluse.ts`, on a publish |
| a page that links its stylesheet from outside is refused on a publish, and the refusal names `docs styles bundle` | `pretooluse.ts`, on a publish |
| a reply that passes work on carries a handover block with all nine labels and no `{…}` of the template left, once while the rows have not moved, and names each open card | `stop.ts`, when a turn ends |
| while a row is in progress, only a finding about the reply sends the agent back, and the rest is found again when it waits | `stop.ts`, when a turn ends |
| the short rules are in the agent's context from the first turn | `orientation.ts`, at session start |
| what landed, said out loud | `closed.ts`, after the folder moves |
| what the agent's own machinery costs | `timing.ts`, on every hook run |
| a repository write while no arc of the window's workstreams reads `DECIDED`, `RUNNING` or `LANDED` with the developer's words where it left `PROPOSED`, in a status line or in the opening line of an arc opened at `DECIDED` | `confirmed.ts`, on the first such write in a window |
