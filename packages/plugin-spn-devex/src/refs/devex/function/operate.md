<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/02-constructs/01-devex/01-lifecycle/07-operate.md",
        "seen": "cd3fd2d6"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/01-lifecycle/07-operate.md",
        "seen": "993f7bd6"
      }
    ]
  }
}
-->

# Operate — watching it, fixing it, and feeding that back

**Source of truth:** the foundation's `02-constructs/01-devex/01-lifecycle/07-operate.md` and `04-capabilities/01-devex/01-lifecycle/07-operate.md`. Read this as the restatement; the book governs.

## Why it is a phase and not a department

**A capability that works and cannot be watched is a capability nobody can support.** A fix that cannot be applied safely is not a fix. Operate is the one phase that meets the system live, under load, with a customer waiting, and the only one whose findings are about the standards rather than the code.

**The thing to unlearn is that operations is a separate discipline with its own tools and its own record.** Operating is three verbs on one loop: observe what build instrumented and deliver provisioned, respond by runbook, and maintain the estate as ordinary paved-road changes, planned and delivered like any feature. The last arrow of the loop feeds the next ideate, so a lesson becomes a requirement and not a local repair; a phase that ended the sequence would let the same incident return under another name.

## What a change owes before it can be operated at all

**Signals, and a way to reach them.** A change that ships with no way to see whether it is working has not finished; it has only stopped. Four things are owed:

- **Structured logs** carrying the request or job identity on every line, so one request can be followed end to end.
- **The error code** from the declared vocabulary, so the same failure is countable across instances.
- **A health signal** the orchestrator can read, so a broken instance is replaced and not served from.
- **The version it is running**, stated by every instance, so an incident can be tied to a release.

Correlation is carried from the entry through every call, log line and queued message, never reconstructed; a log line is written for whoever reads it at three in the morning and holds no secret, token or customer data; what is measured is what a customer feels. Observability is a thread through build, deliver and operate, so a capability missing its signals is incomplete in build, not a gap found here.

**An agent reads the same signals a person does.** There is no separate machine-facing view, because a second view is a second thing to keep true. An operating agent reads them through the same contracts, proposes a response, and never acts past the authorization it was given.

## The order an incident is handled in

**Stabilize before diagnosing.** Roll back, scale out or shed load first; the cause can be found from evidence afterwards, and a system that keeps failing while it is studied is a choice somebody made.

**Change one thing, and write down that you changed it.** An estate mutated by three people at once cannot be reasoned about, and the record of what was done is the follow-up's only input.

**Never hand-edit a running estate as the fix.** A console change is a rollback with no record, and the next apply removes it. Where the estate must be touched by hand, that is an explicit, named, temporary act, and reversing it into a declared change is part of closing the incident.

**Nothing destructive happens without confirmation.** A teardown, a reset or a data-affecting migration step states what it will do, waits to be told to proceed, and reports what it did.

## One runbook construct for every recurring moment

**A runbook is the written steps for a moment that recurs, followed rather than remembered; the response to a known failure is one kind.** An incident follows a runbook, and so does a handover, a commit and push, a pull request and a release. It is one of five kinds an agent's rule can take, each doing one job: a rule states what holds; a skill does one unit of work and opens a template; a runbook orders the steps of a moment and names the command and check for each; a command does the mechanical part of a step; a check reads an artifact and says whether the moment was done.

**A runbook is one Markdown file with a JSON head, and the head is versioned surface.** The head names the runbook, its triggers, its steps by id with the command or rule each carries, the check that reads the result, and whether the moment blocks the end of a turn and whether a step is a trust step. The body is the reader's page. A page points at its check by name and holds no check text, and a trigger is claimed by one runbook only. The shape is `refs/devex/workspace/docs/templates/runbook/runbook-template.md`.

**A runbook states no rule.** What decides a step is the rule it names, and a runbook that restated one would give it a second home. A second construct for the agent's own moments, or steps inside each skill, were weighed and not taken: two formats would fork the first time a moment is both, as a release is, and a moment crosses skills.

**Who is reached on call is not declared anywhere yet; declaring it in the estate is proposed.** The incident order names no person and the estate holds no key for one today, so who do I call is answered by the team's own, and no tool reads it.

**Closing an incident owes something back.** An incident that changes nothing but a dashboard will happen again. Closing one produces at least one of these:

- an **incident record** in the owning node's artifacts pocket, kept and dated, because one that is overwritten is not a record;
- a **behaviour row**, when the gap was a capability nobody had specified;
- a **register row**, when a standard turned out to be wrong, because patching the instance and leaving the standard is how the same incident returns;
- a **case carrying the behaviour id**, as the proof; a fix with no case is a claim.

**Treat a standard that produced the failure as the defect.** A known failure happening a second time with no recorded cause is an escalation, never a repeat of the same manual step.

## What this phase never does

**It never provisions on its own initiative.** Bringing infrastructure up or down belongs to deliver for an estate and bootstrap for the local stack, invoked deliberately against a named target.

**It never fixes code.** A defect found here re-enters at ideate; an urgent fix still walks the phases, only faster. It never edits built output to make a symptom go away, and it never treats a symptom twice.

**It never becomes the place a rule lives.** A rule discovered in an incident belongs in the chapter that owns it.
