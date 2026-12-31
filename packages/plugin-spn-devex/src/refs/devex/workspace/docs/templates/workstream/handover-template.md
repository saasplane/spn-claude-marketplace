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
        "seen": "21e9f22c"
      }
    ]
  },
  "agentInstructions": "Before writing. Look at the records and not at what you remember: which orders are open, which questions, what was decided since the last handover, what still runs. Then name what the records cannot say: what the person asked for that holds for all the work, and what the next window should start with.\n\nWho reads it. The agent in the next window, which knows nothing of this one, and the person, who reads it once to see that nothing was lost. The agent acts on it at once. So each line must be true now, and name things so they can be found.\n\nThe first block is for a workstream kept as records. It is written from the records, so copy it whole and change only what runs now, where something is missing. Continue names the order to start from and the files to read first. Do not touch names what somebody else is still working on.\n\nThe second block is for a workstream of the older shape, with an arc and its rows. Keep its nine labels, their order and the column. Name an exact model and how hard it should think. Name a piece of work by what it does and not by its number.\n\nAn open point is written as the question it is, with what was considered beside it, never as something decided. Too thin: open: the plan limit. Right: open: does a waiting invitation hold a place in the plan; considered: yes, from the moment it is sent, or no, only when it is accepted.\n\nUse one block and take out the other.\n\nBefore saving. Start from the block alone, in your mind: do you know what to do in the first ten minutes, and what not to touch? Leave no placeholder.",
  "page": {
    "id": "template-handover",
    "title": "Handover of a workstream",
    "description": "Use it for the block that gives a workstream from one window to the next.",
    "keywords": [
      "handover",
      "window",
      "next",
      "open points"
    ]
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § Mid-work handover · § Forced reload
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->

```text
handover · {number} {subject}
open orders: {each order not landed, in the turn it runs: id, status, title, its step, what it waits for}
open decisions: {each open question or suggestion, by number and title}
decided, and in no step: {each answer no order carries yet}
running: {each order under way, who runs it, its step}
decisions since {day of the last handover}: {each decision and its answer}
Standing directions: {what the developer said that holds for all the work}
pins: {the commit each checkout stands at, and any local build it uses}
live now: {the servers that run}
continue: {the order the next window starts from, and the files it reads first}
do not touch: {the files and runs to leave alone, or nothing}
```

```text
continue:     workstream `{NNN-subject}`, arc `{arc}`, in a `{repository}` window; where it stands: `spn-devex workstream go show {arc}`
              — or, after a plugin reload — open workstream `{next NNN-subject}`;
              `{NNN-subject}` {arc} waits on it
model:        {an exact model, such as Opus 5.5}, effort {low · medium · high · xhigh · max}
read first:   `{absolute path}/approach.html#{arc}` (the arc), `spn-devex workstream go show {NNN}/{arc}` (the parts and what each waits on),
              `{absolute path}/notes/{arc}/plan.md` (§ Traps, § Commands), then
              `{the order or seat file being changed}`
pins:         {repo} {short sha} · {repo} {short sha} · {package} {version} released;
              re-run the plan's stale check first — `git -C {repo} log {sha}..HEAD -- {paths}`
state:        `spn-devex workstream go show {NNN}/{arc}` — or, with no go, what every row reached:
              landed, stopped with what was and was not done, held on a card, or not started
live now:     {what is installed and live} · waits for the window:
              {what only a new window reads} — or "no reload"
done when:    Commands row `{name}` → {Green after}
do not touch: {files or arcs this window must leave alone}
open:         Q{n} on `{approach page}` — {the question, as the developer would answer it}; weighed: {each option
              considered, by name} — or "none"
```
