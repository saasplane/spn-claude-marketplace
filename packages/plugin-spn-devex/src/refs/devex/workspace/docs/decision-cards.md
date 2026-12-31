<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md",
        "section": "Approach document",
        "seen": "4d320eaf"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md",
        "section": "When cards apply",
        "seen": "ad97d5b1"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/03-agent/01-agent/01-agent.md",
        "section": "Progress replies",
        "seen": "55ebb4ec"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/03-agent/01-agent/01-agent.md",
        "section": "Proposal previews",
        "seen": "b7706e01"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md",
        "section": "Question records",
        "seen": "dd212645"
      }
    ]
  }
}
-->

# Decision cards — the shape, and where it is defined

**The card's layout, its short form for a card seen before, and the batch of at most three are stated in the book's replies chapter** (`spn-foundation/docs/04-capabilities/01-devex/03-agent/01-agent/04-replies.md`, section The question).

**The book owns this grammar.** It is stated in the foundation's
`docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md`, under *Approach document* → `Open`, and
several of its clauses are **MUST**. This file exists because the plugins ship without the
book beside them. It restates the grammar for an agent that cannot open that chapter, and it
must be kept in step with it. **When the two disagree, the book wins.** The book states that section for the approach page of the old workstream shape: a workstream of the new shape has no approach document, and its first page is the Overview, followed by a page for each domain it uses and by Delivery. The card's grammar is the same wherever the card is drawn.

**A card is held on its decision, in the workstream's records.** `workstream decision raise` writes it, the site draws it under *Questions* while it is open, and an answered one is drawn on no page: its answer is written into the pages it settles. What only the older shape of arcs needs (the approach page, the arc's log and preview, the page markup) stands under [the last heading](#the-old-shape-until-042-closes).

## It governs conversation, not just documents

The chapter is explicit, and this is the clause most often missed:

> *Open items put to a person in chat follow this layout exactly as a document's Open section
> does. That covers a status reply, an answer to "what's left?", and a pending-work
> report at any moment.*

**Every phrasing below is one question.** *"open items"* — the book's own wording —
· *"what's left?"* · *"open questions"* · *"open cards"* · *"what's open"* · *"what's pending"*
· *"where are we"*. The list is illustrative, not exhaustive: **anything asking what is
outstanding is this question.** None is a lighter version of another, and none earns a looser
answer. Each gets the full shape, every part, for every item, exactly as a document's `Open`
section does.

**Read the cards with `spn-devex workstream decision list`, never by opening a record's file.** With no workstream named it lists only the workstreams this window owns, because a window speaks of its own workstreams and no other (`RULE.DEVEX.WORKSPACE.236` · MUST · short). Another workstream's cards are read only when the developer names it, and every workstream's only with `--every`.

The phrasing does not choose the shape; **what the person must do** chooses it:

| They must… | Answer with |
| --- | --- |
| **decide** something before work continues | decision cards — one per open item, full shape |
| **know what is still coming** — agreed, merely unfinished | a checklist — one line per item, in the order they will be done |
| **do nothing** — finished, nothing open | a plain confirmation. Say what changed and stop |

A reply to *"what's left?"* often carries both. Then it carries both, **separated** — never
mixed into one paragraph, because a question buried in a status update is a question nobody
answers. And never invent a card to look thorough: a manufactured question costs real
attention and teaches the reader to skim the ones that matter.

## A card is only for what the rules leave open

**Decide what the book, the plugin references and the lenses settle, and put a card only for what
they leave open** (`RULE.DEVEX.WORKSPACE.193` · MUST · short). Before raising a card, read what exists: the
code, the book, the plugin references, the lenses and the decisions already recorded. What they settle, you decide: record the
decision and its reason, and name it to the developer in one line. A question the book
already answers costs the developer's attention for nothing.

**An answered card binds every later workstream** (`RULE.DEVEX.WORKSPACE.498` · MUST · short). Before settling a doubt, or amending a register row to match what the code does, search the decisions already answered, in this workstream and in the closed ones (`decision list <workstream> --state answered`). An answer found there stands: code that drifted from it goes back to it, or comes to the developer as a card that cites it. A card answered once is never asked again and never quietly undone.

**Before recommending an option, say whether the subject is core or periphery** (`RULE.DEVEX.WORKSPACE.479` · MUST · short). Core is what is used many times: the book, the constructs, the shared libraries, the plugins and their commands. Periphery is one feature, one page, one workstream's own files. For core, recommend the option that leaves it right, because a mistake in core is paid for at every use, so its cost decides nothing; an option that only moves the problem to a later change or release is named a deferral. For periphery the cheaper option may win, and the card says why. The views the agent brings for the decision make the call, and the developer is never asked to bring a lens.

**Get the construct right, not every feature** (`RULE.DEVEX.WORKSPACE.194` · MUST · short). While you shape a
change, propose the constructs the ask needs and their patterns, correct on their own, and stop there.
What they make possible later is one line, *later, not now*, never a construct or an option of its own.

**A proposal starts from the construct that already exists for its kind of problem** (`RULE.DEVEX.WORKSPACE.491` · MUST · check:questions). Before options are drafted, the agent names the kind of problem, finds the nearest existing construct of that kind by path, and drafts from it: the existing pattern and *leave it* are among the options, or the card says why one does not apply. The agent also searches this workstream's answers and suggestions for an answer already given. A card or a suggestion records what this took: its nearest construct by a path that exists (or *none*, which in the builder's workspace links the suggestion that fills the gap), its signs of complexity, the options considered and set aside on an *Others:* line, and *core* or *periphery* on its recommendation. `decision raise` and `decision raise --kind SUGGESTION` refuse a new card that leaves one out; a card raised before this rule reads them as optional.

**The views a card carries are the ones its signs call for, made fresh and on record** (`RULE.DEVEX.WORKSPACE.492` · MUST · check:questions). The repository sign is worked out from the paths the card cites, never taken from the agent. Two signs or more need that many fresh views, and the partner sign a Partner view among them. A view counts as fresh only when its whole words are on record and a panel's launch for that lens is too. A fresh view's brief is written from the card's why, what, nearest construct and signs, so it reads the problem before any proposal, and it is shown the proposals only after it has answered. `decision brief <decision>` prints the brief.

**A proposal in chat ends as a card or a suggestion, or carries its cards in full in its Open questions section** (`RULE.DEVEX.WORKSPACE.493` · MUST · check:stop). A suggestion may be put in chat with its `S<n>`. A question put to the developer is recorded before the reply ends, and the reply names its `Q<n>`: in full, or, when the reply shows a proposal and the question is the developer's or a partner's to decide, in full in the proposal's Open questions section at its end (`RULE.DEVEX.WORKSPACE.711` · MUST · check:stop). The turn-end check sends back a reply that puts a choice to the developer without an open `Q<n>` or a recorded `S<n>`, a choice being lettered options or a question between ways, and one that names a number no record holds. So never write a number before the record exists: while the shape still moves, ask in chat with no number.

**A proposal shown to the developer carries the choices the agent settled, and ends with the open questions only the developer or a partner must decide** (`RULE.DEVEX.WORKSPACE.711` · MUST · check:stop). How the work runs, its timing, its gates, how often it is reviewed, and whether a thing is backfilled or built now, is decided inside the proposal: write each as *decided in this proposal: X, because …*, with what was weighed in one line. The **Open questions** section holds only what is theirs to decide, a goal, the scope, a product or brand choice, or a cost they carry, each card in full: its `Q<n>`, why, the views, two or three lettered options with what each does and costs, and the recommendation with its reason. A proposal with nothing of theirs to decide has no Open questions section, and no lettered question stands beside a proposal that already decides it: approving the proposal is the decision. Keep one copy of the proposal current and show it updated, each round showing only what changed, and the whole only when it is asked for. Each card is still recorded as `Q<n>` by `workstream decision raise` first, and answered with the developer's words. A card with no proposal beside it keeps its full form under **Needs you** at the top. The turn-end check passes a reply when every raised card is in full (its `Q<n>`, lettered options and a recommendation) under an **Open questions** heading near its end. The developer, 30 December 2026: *"so you think how agent need to behave like those persona and just show proposal that coveres why showing open questions separatelty rather agent should cover this as proposal and only ask question that dev or partner need to decide for chnage preparing proposal"*.

**One kind of decision is taken out of that: a decision that sets a shape, a name, a member, a check
or the direction of a dependency** (`RULE.DEVEX.WORKSPACE.383` · MUST · skill:spn-devex/ideate) (decision `RULE.DEVEX.WORKSPACE.239`). Decide it alone where a rule
settles it, or where the purpose the book states for the construct settles it and no option shifts a
boundary, adds cost or is a matter of taste; name the rule or the purpose, log the decision, and the
developer can overrule it. Otherwise put it to the developer before it is built, with what the views
said, as a suggestion or as a card. Where a rule gives a result its own purpose would not, say the
rule is wrong and propose its change in the work in hand.

**Suggestion or question** (`RULE.DEVEX.WORKSPACE.199` · MUST · check:stop) (`RULE.DEVEX.WORKSPACE.252` · MUST · short). While no change
owns the subject, put a suggestion, `S<n>`, in chat, and record it the moment it is raised with
`spn-devex workstream decision raise <workstream> --kind SUGGESTION --title "…" --words "…"`, which gives it its number. A
suggestion is light (`RULE.DEVEX.AGENT.245` · MUST · skill:spn-devex/ideate): the idea, why, where it lands and when, with no options table. A choice
that would change the proposal is a question, and a question is a whole card. When one reply holds both, the questions and the suggestions sit in two
sections. Once the answer settles the shape, a change opens on it, and anything still open becomes a question, `Q<n>`, drawn under *Questions*.

**A question is put when its answer is next, and at most three stand in one reply.** The answer to one often settles another, so order them by what waits on them. The rest stay `OPEN` in the records until their turn.

**A question reaches the developer for one of three reasons, and for no other** (`RULE.DEVEX.WORKSPACE.384` · MUST · skill:spn-devex/ideate):

| Reason | What it covers |
| --- | --- |
| **a boundary shifts** | the scope of a change or a workstream, a published contract or interface, the security or trust posture, deleting the product's data or a person's, cost or infrastructure, what a user sees. The agent's own measurements, notes and logs are not data in this sense |
| **information is missing** | a fact that no reading and no measurement can supply |
| **the choice is people's** | priority, taste, business direction |

**Before a card or a suggestion is raised, three questions are asked and their answers are held in the record.** Is it already answered, in the book, a reference, a register, a closed card or the code? Is the premise true, and what would make the question unnecessary? Does the answer change what a person sees or pays for, a boundary, a promise, or a real trade-off nothing settles? `decision raise` and `decision raise --kind SUGGESTION` run the lookup (`spn-devex precedent find`) themselves, show what it finds, and refuse a record whose `settled` block is empty: `answered` says what was found and why it does not settle the question, `premise` says what would make it unnecessary and where in the code it was checked, and `changes` is `PRODUCT`, `BOUNDARY`, `PROMISE` or `TRADE_OFF`. **An engineering call with a clear recommendation is the agent's.** It decides it, logs it with `workstream decision write` and the one line that reverses it, and reports it in one line. In a workstream of records `decision write` does not log it: write the call and its reason on the page it changes, or in the step's `--found`. A panel is asked the premise question before it weighs the options (`refs/devex/agent/lenses.md`).

**No `Needs you` line, no ask a reply ends on, and no card or suggestion puts to the developer how the work runs**
(`RULE.DEVEX.WORKSPACE.467` · MUST · check:stop) and in no card or suggestion (`RULE.DEVEX.WORKSPACE.468` · MUST · check:questions). What the agent
chapter gives the agent, it decides, does, and reports in one line. A `Needs you` line holds a card's question, a page to look
at, or an act no grant covers. The stop check sends back a reply that asks leave for, or asks a question about, the order of the
work, the agent's own measurements or files, its worktrees and branches, or an act a grant covers; `workstream decision raise`
and `workstream decision raise --kind SUGGESTION` refuse one whose question and options are all acts of running the work. In the builder's
workspace, a workstream that changes the agent may raise one, because there the agent's design is the subject.

## The card

| Part | What it carries |
| --- | --- |
| **Number + summary** | Numbered **`Q<n>`**, and the numbering is **stable across the whole exchange** — Q3 is Q3 in the question, the discussion, the answer and the page that later states it. One prefix, because a corpus that has used `O1`, `D1`, bare `1` and a trailing `card D58` costs the reader a guess before they can reply. An `S<n>` suggestion put in chat is no card: it takes the light form, and never reaches a page. The summary names the **choice**, not the topic |
| **Why** | Comes first and stands by itself. The problem in plain words, and what it costs to leave as is: the failure it causes. It does not lean on a detail that What has not given yet. It names which of the three reasons makes the choice the developer's. A why gets its reason first: the proposal changes only on the developer's word to change it or when the reason does not hold. Never *"for consistency"*. On the page its label is `Why it matters` |
| **What** | The facts that back the Why, concretely: the file, the rule, what is there today, the before → after, in names and counts, not adjectives. It starts from what exists, with the file and the line. It cites what the agent read, and `decision raise` refuses a card that cites nothing |
| **Views** | Short. One line says who spoke, why those views, and how each was made. Then each view has its name in bold and its reason in one or two plain sentences that a developer can follow without opening the code. A view says only what Why and What do not already say. It names no option by its letter, because the options come after it. A harder question may take a sentence or two more. Views with nothing to add are named together in one line. Two views that disagree still stand as two lines. Such as: **Views** — four fresh views: the architect, the server developer, the partner and product. **Architect:** The job module finds a schedule only by its exact key. If the version is in the key, the module must remember every key it has used. **Product:** A person never sees the request key, so a version kept there tells them nothing. **Server developer and Partner:** No objection. You shorten a view's words for the card, and keep its name and its meaning. Keep what a fresh view wrote in full on record, and do not link it from the card. The voice is unchanged: a colleague speaking, in short full sentences, never a slogan, and never a summary of what "the views" thought (`RULE.DEVEX.AGENT.090` · MUST · skill:spn-devex/ideate). The agent picks the views from what is being decided and their number from the signs of complexity (`refs/devex/agent/lenses.md`). The part is required, on the card and in chat |
| **Options** | A **table**: lettered, trade-off in its own column. *"Leave it"* is a real option wherever viable, with its cost stated |
| **→ Recommendation** | One option, carrying the reason it wins, and citing what decides it. It names the subject's place, core or periphery, and calls an option that only moves the problem a deferral. It may name the views it rests on, in a clause |
| **Preview** | Where the decision is a shape — an outline, a tree, a sample row, a code fragment — inline. A reader who must ask *"show me"* was handed an undecidable card. Where a page shows the options, the card links it, and the question is still asked and answered on the card. A code fragment is written to its stack's own naming and code standards (`RULE.DEVEX.WORKSPACE.235` · MUST · short). Its shape is stated once, in *The preview of a choice* below |

**The preview of a choice has one shape in the three places a choice is put to the developer.** A card carries what it is about, `CODE`, `FLOW` or `OTHER`, and each option's code with the recommended option marked. It carries a Today block only where real code exists and an option changes it, and then only the lines that differ; a flow's card shows the journey in steps, before and after. A suggestion's preview carries the same block, or a link only where a page already shows it. A recommendation in chat or in a report carries the same short block, at most about 15 lines, with real names and a name not yet defined marked as proposed. **Agent mechanics are the exception:** they show as a journey and an outcome, never as line-by-line plugin code. **A code card or a code suggestion with no preview is refused** at `decision raise` and `decision raise --kind SUGGESTION`; a card whose nearest construct is a `.ts`, `.tsx` or `.sql` file or a path under `/src/` is a `CODE` card whatever it says, and a card already stored is never judged again. The preview is the smallest fragment that shows the idea and how the options differ: a few lines for each option, only what differs, elided with `...`, never the whole change the option would make. The full change lives in the workstream's worktree and its pages. The card record carries `about`, `preview` (`today` and `reason`, the reason the recommended option is shown as it is) and `settled`. A question reaches the developer only if it changes what a person sees or pays for, a boundary or a promise, or a real trade-off nothing settles.

**The parts come in that order** (`RULE.DEVEX.WORKSPACE.242` · MUST · check:doc-check): the number and summary, Why, What,
Views, Options, the recommendation, and the preview. Every page already runs Why, What, How, so a card
that opens with Why reads as the page around it does. The views come before the options, so the
developer knows what each role saw before weighing the choices.

**A card put in chat follows the same order and the same shortness.** In an ordinary
reply that is not a card, a view may still say what it objects to at the length the point needs.

**A card drawn on a page is an open one, so it carries a recommendation and no `Decision` field.** An answered card leaves the page: its answer is written into the pages it settles.

**A card is raised, never typed** (`RULE.DEVEX.WORKSPACE.253` · MUST · check:split-plan). Every question is one record, and only the `workstream decision` commands write it:

| Command | What it does |
| --- | --- |
| `decision raise <workstream> --kind QUESTION --file card.json` | writes the card on the decision and prints it; `--template` prints a complete card. A card with a part missing is refused, and so is one whose What cites nothing it read: add the file and line, or a fact id. A question in words alone takes `--title` and `--words`, and its page shows no options |
| `decision answer <decision-id> --words "…" [--choice <letter>] [--written-in <page-id>,…]` | records the answer in the developer's words; `--choice` takes only the letter of an option the card holds |
| `decision land <decision-id> --in <page-id>,…` | names the pages the answer was written into, where they are written later; the workstream's own id stands for its Overview |
| `decision drop <decision-id> --words "…"` | records the withdrawal |

**Each option on a card is one decision** (`RULE.DEVEX.WORKSPACE.442` · MUST · skill:spn-devex/ideate). An option never bundles an extra deliverable, such as a preview nobody asked for, because a bundled option makes the developer accept a second thing to get the first.

**Options are a table.** Lettered, one row each, the trade-off in its own column. Prose
alternatives cannot be scanned and cannot be answered by reference — and in markdown the
`| --- |` separator row is required, or the block renders as literal text.

**A design question is filled as an expert would fill it.** Each option's trade-off is set against
the book, against industry practice with a named source — OWASP ASVS, NIST 800-63, the twelve-factor
app, a pattern's own literature — and against the domain's usual workflow. Each lens names the
references it judges against (`refs/devex/agent/lenses/`), so the lens that owns the question says
which source to cite.

**Trade-offs are concrete or absent.** *"Simpler"* is not one; *"one file to change instead of
twenty, at the cost of a second name for one concept"* is.

## Self-contained across sittings

A card assumes **no conversation context and no memory of the session that wrote it** — people
decide days later. Each one carries what led to the question — the change, the finding, the
realization that surfaced it. State what is true today, and what happens if nothing is
decided. Name where the decision lands once made: the row, the chapter, the repo.

Leaving that to conversation history is leaving it out.

## Closing a sheet

More than one card closes by showing how to answer by number — *"Q1A, Q2 confirm, Q5–Q9 yes"* —
so the whole sheet settles in one line. An answer that cannot be given by number means the
sheet was not numbered.

**A number is never reused and never restarts.** A card answered earlier in the exchange leaves a
gap, and the gap is the record that it was settled. Renumbering what is left makes the answer you
already gave point at a different question. A reopened card keeps its number and gains a letter —
`Q6` becomes `Q6A`, then `Q6B` — so a log reading *reopened twice, then settled* still resolves.

**A card raised in conversation keeps the number it was given there.** The person has been reading
those numbers, so the page uses them rather than starting a second run.

> Restates `01-devex/05-workspace/04-docs/05-pages.md` — *The approach document* → `Open`. Where the two
> disagree, the chapter wins.

## While a card is open

**An order that waits on a card's answer is held, and no other** (`RULE.DEVEX.WORKSPACE.188` · MUST · short): `order hold <order> --reason "…"`, naming the question. Orders the answer cannot change keep running.

**A card is shown in full once, at the top of the reply that raises it — MUST**
(`RULE.DEVEX.AGENT.115` · MUST · check:stop) (`RULE.DEVEX.WORKSPACE.189` · MUST · check:orientation). It goes under **Needs you** at the start of that reply, in markdown, and
never again in the body of the same reply. A reply opens with **Needs you** only when a new question
arrives in it, or when the work is done or blocked and you now wait. Then each open card is named in
one line — its number, its question, and where it is — and that line is complete, also when it names
the letter you recommend. A progress reply, sent while an order of this window is `RUNNING`,
carries no such part and repeats no open card. The full card stays in the question's record. A reply that shows a proposal puts each card the developer or a partner must decide in full in the proposal's Open questions section at its end, and has no such section when nothing is theirs to decide (`RULE.DEVEX.WORKSPACE.711` · MUST · check:stop).
`refs/devex/workspace/workstream.md` § *The reply while work runs shows what needs you, then what
moved* holds that shape.

**The cards named there are those of the workstream you are working on — MUST**
(`RULE.DEVEX.WORKSPACE.197` · MUST · check:orientation). A card of another workstream belongs to the window that works
there, so the reply does not name it, even to say it is set aside, unless your prompt asked about that card or that workstream. A handover's `open:` line holds only this workstream's cards. A workstream you open while you help shape an idea is yours from then on. A workstream is
yours by the record commands the window runs on it, or because its first prompt or a handover named it (`RULE.DEVEX.WORKSPACE.236` · MUST · short); a window that works on
none asks no card.

**An answer lands in the record and in the page that states it in the same turn, and in a sample only where
the sample shows that card** (`RULE.DEVEX.WORKSPACE.385` · MUST · check:stop): recorded before the turn ends,
folded into the page, and carried by a step of every order it affects. A change nobody has started takes a
review point now, never in a later order of itself.

**Everything else the discussion adds is tracked and executed, not asked about.** A step the agent can name, an order that moves, a clause a chapter turns out to need, a check whose message is wrong: each becomes a step of a running order, a new order, or a new change on an answered decision, and work continues in the same turn. Asking *shall I add this step?* hands back the one part of the work the agent could finish alone. A go is asked for only once the orders and their steps are written, because the steps are the execution checklist.

## Deferred

A deferred card keeps every part and adds its **trigger** — what brings it back. *"Later"* is
not a trigger; an event somebody will notice happening is: *the first consumer outside this
repo*, *the next time anyone touches the emitter*.

## Tone

Write to a colleague. Full sentences in **What** and **Why**; tables where things are compared.
A wall of clipped fragments is not dense, it is unreadable — it makes the reader rebuild the
sentences the writer declined to write.

A reply reads as one person talking to another: full sentences, everyday words, in the order you would say them aloud, never a row of clipped verdicts or a slogan (`RULE.DEVEX.AGENT.091` · MUST · short). The developer's words and decisions are quoted exactly, and only a spelling slip is corrected (`RULE.DEVEX.AGENT.144` · MUST · short).

**Never close your own question.** Draft options and recommend; a person decides. A question the
rules settle never becomes a card in the first place: you decide it and log why.

## The old shape, until 042 closes

This holds for 042 alone and is removed whole when it closes. There a row stands for an order and an arc for a change.

On the page, *Plan*, *How* and *Deferred* are drawn from the records and never rewritten when a part moves, and no stamp is kept on a *Plan* row (`RULE.DEVEX.WORKSPACE.698` · MUST · check:doc-check); only *Why* and *What* are the agent's to keep true. A decided card folds into the section that then states it.

**In this shape the card is an arc's.** The record is the workstream's `questions.jsonl` (a suggestion's, `suggestions.jsonl`), the `open` block of the approach page renders it, and a card is never written there by hand. A suggestion is never written on the approach page; one already recorded as a whole card with options is still read, and no new one is written so.

| Command | What it does |
| --- | --- |
| `decision raise <arc> --kind QUESTION --file card.json` | takes the next number from the record, writes the record, and puts the card in the approach page's `Open`. `card.json` is the card with its title, and a card with a part missing is refused, and so is a card whose What cites nothing it read: add the file and line, or a fact id, for what the card says about today, for example `scripts/commands/workstream/question.ts:68` or `f9` |
| `decision show <qN> --in notes/<arc>/arc.html` | shows the card in that preview's `Open`, with a line back to the approach page |
| `decision answer <qN> --key A --words "…"` | records the answer in the developer's words, and takes the card off every page |
| `decision drop <qN> --words "…"` | records the withdrawal, and takes the card off every page |

**What an answer means stays yours to write.** After `decision answer`, write the decision into the
page's `What`, with the `q<n>` anchor on the statement and no Q number on view, and into the preview
section it settles; then write the arc's log line through `workstream arc edit <arc> --note "…"`.
`decision answer` names both in its own line. The PreToolUse hook refuses a card written by hand and
an edit inside an `open` block, and `workstream state check` fails an open record whose card is not on
the approach page, or a preview's card that differs from its record.

**On the page, a card is a `div.sds-open` wrapping an `h4` whose `id` is its number, and that is the
one shape** (`RULE.DEVEX.WORKSPACE.147` · MUST · check:split-plan) (`RULE.DEVEX.WORKSPACE.216` · GUIDE). The markup is
`<div class="sds-open"><h4 id="q<n>">`. The number is lower case in the `id`, and it is written
`Q<n>` for a reader. Each part's label is a `span.sds-key`, the options are a table inside the card,
the views are one more labelled block after What and before the options table, and the
recommendation is a `div.sds-recommended`. The labels come in the order `Why it matters`, `What`,
`Views`, `Options`. The views block is the label, one paragraph on who spoke, why those and how each
was made, and then one short paragraph for each view, opening with its name in `<strong>`:
`<p><strong>Architect:</strong> …</p>`. Views with nothing to add share one paragraph:
`<p><strong>Server developer and Partner:</strong> No objection.</p>`. A decided card is a `div.sds-card`. The renderer
writes this markup from the record, and the checks
find an open card by this shape and by nothing else. So a card written in another shape makes a page
look as if it has no questions.

**A page that has not moved to the shared stylesheet still holds the earlier names**, `div.open` and
`div.card`, with no prefix. The checks read the shared names only, so move the page before you add a
card to it: a check names a page that links no shared stylesheet, and says how to move it.

**While a card is open there**, a row that only waits on its answer, with nothing half-done, carries `⏸ held on Q<n>`; a row that began and then met the question is `◐ stopped`, and its `→` names the card. **An answer lands in the card and the arc in the same turn**: a log line, a change to every row it affects, and the preview only where the card's `shownIn` names it. At the end of the turn the Stop hook reads the `answered` lines this window added to the arc's `log.jsonl`, and where such a card has a preview in `shownIn` and the arc's notes did not move, it leaves a note, which is no refusal. A `PROPOSED` arc never carries a review point to a later row of itself.
