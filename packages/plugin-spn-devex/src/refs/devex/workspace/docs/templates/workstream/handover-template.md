<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/workstream/handover-template.md",
        "section": null,
        "seen": "2ed5f89e"
      }
    ]
  },
  "template": {
    "pages": [
      "WORKSTREAM_HANDOVER"
    ],
    "head": null,
    "rail": false,
    "sections": [
      {
        "heading": null,
        "required": true,
        "note": "The handover block in a fenced text block: the lines `workstream handover` writes from the records, or the nine labels of the old shape, in order, each with its value.",
        "depth": {
          "lines": 9,
          "block": "code"
        }
      }
    ]
  },
  "page": null
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § Mid-work handover · § Forced reload
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- THE COMMAND WRITES THE BLOCK. `spn-devex workstream handover <workstream> --continue "…" --do-not-touch "…"` prints the first
     block below from the records and keeps it on the workstream's record; you copy it whole into the reply's fence, under
     `## ✈️ Handing over <title>`, and change no line of it but `live now:`, where a helper no order names is added. -->
```text
handover · {{number}} {{subject}}
open orders: {{each order not landed, in the turn it runs: id, status, title, its step, what it waits for}}
open decisions: {{each open question or suggestion, by number and title}}
decided, and in no step: {{each answer no order carries yet}}
running: {{each order under way, who runs it, its step}}
decisions since {{day of the last handover}}: {{each decision and its answer}}
Standing directions: {{what the developer said that holds for all the work}}
pins: {{the commit each checkout stands at, and any local build it uses}}
live now: {{the servers that run}}
continue: {{the order the next window starts from, and the files it reads first}}
do not touch: {{the files and runs to leave alone, or nothing}}
```

<!-- THE OLD SHAPE. Everything below is for a workstream of the old shape alone, an arc with its rows, and goes when the last one closes.
     The reply that hands over is `## ✈️ Handing over <arc> (<title>)`, `### 📦 What we delivered`, `### 🧠 What we learned`, a
     literal `&nbsp;` line, this block in a fence, a literal `&nbsp;` line, then one short paragraph that says where the next
     window picks up, ends on `Thank you 👍`, and asks the developer to retire this window. The nine labels, their order (`open:` last), the column and the fenced block stay as they are. On `continue:`, a row
     and a part are named by what they do, never by number. On `open:`, each card is named by its title in a few words, beside
     its number.
     The handover: written into the arc's log AND given in the reply as a fenced block (02-workstream/01-workstream.md).
     A window change the agent chooses is offered as the last line of a reply, and the block is given when the developer
     says yes; a forced stop gives it at once.
     The `open:` line is each open point written as the question, with the options considered named as weighed, never as its
     options, so the window that picks it up weighs them fresh (RULE.DEVEX.AGENT.086).
     The handover's state and next steps are what `spn-devex workstream go show` prints, so in a go the `state:` line names that
     command rather than retyping them; the block keeps only what the data cannot say. Nine lowercase labels, in this order. Every value starts in the column `do not touch:` sets; a value longer than
     about 100 characters wraps, and each continuation line is indented to the value column. No blank lines inside.
     `{{arc}}` stands for the arc's address, `N<nnn>`, `ideate` or `follow-ups`.
     The window that picks this up compares its own model and effort with `model:` before it acts, so name an exact model and an effort. -->
```text
continue:     workstream `{{NNN-subject}}`, arc `{{arc}}`, in a `{{repository}}` window; where it stands: `spn-devex workstream go show {{arc}}`
              — or, after a plugin reload — open workstream `{{next NNN-subject}}`;
              `{{NNN-subject}}` {{arc}} waits on it
model:        {{an exact model, such as Opus 5.5}}, effort {{low · medium · high · xhigh · max}}
read first:   `{{absolute path}}/approach.html#{{arc}}` (the arc), `spn-devex workstream go show {{NNN}}/{{arc}}` (the parts and what each waits on),
              `{{absolute path}}/notes/{{arc}}/plan.md` (§ Traps, § Commands), then
              `{{the order or seat file being changed}}`
pins:         {{repo}} {{short sha}} · {{repo}} {{short sha}} · {{package}} {{version}} released;
              re-run the plan's stale check first — `git -C {{repo}} log {{sha}}..HEAD -- {{paths}}`
state:        `spn-devex workstream go show {{NNN}}/{{arc}}` — or, with no go, what every row reached:
              landed, stopped with what was and was not done, held on a card, or not started
live now:     {{what is installed and live}} · waits for the window:
              {{what only a new window reads}} — or "no reload"
done when:    Commands row `{{name}}` → {{Green after}}
do not touch: {{files or arcs this window must leave alone}}
open:         Q{{n}} on `{{approach page}}` — {{the question, as the developer would answer it}}; weighed: {{each option
              considered, by name}} — or "none"
```
