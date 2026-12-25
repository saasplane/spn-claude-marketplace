<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/02-constructs/01-devex/01-lifecycle/07-operate.md",
        "seen": "63d62d11"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/01-lifecycle/07-operate.md",
        "seen": "5eaff8f6"
      }
    ]
  }
}
-->

# Operate — watching it, fixing it, and feeding that back

**Source of truth:** the foundation's `02-constructs/01-devex/01-lifecycle/07-operate.md` and `04-capabilities/01-devex/01-lifecycle/07-operate.md`. Read this as the restatement; the book governs.

## Why it is a phase and not a department

**A capability that works and cannot be watched is a capability nobody can support.** A fix that cannot be applied safely is not a fix.

**The thing to unlearn is that operations is a separate discipline with its own tools and its own record.** Here it feeds the same loop: what an incident taught becomes a document change, a check, or a register row only where a choice was weighed, an answer reversed or a conflict settled — not a runbook nobody else can find.

## What a change owes before it can be operated at all

**Signals, and a way to reach them.** A change that ships with no way to see whether it is working has not finished; it has only stopped.

**An agent reads the same signals a person does.** There is no separate machine-facing view, because a second view is a second thing to keep true.

## The order an incident is handled in

**Stop the harm, then find the cause, then fix it, then write down what it taught.** Reordering these is the commonest way an incident runs long: a cause hunted before the harm is stopped is a cause found late, while the harm continues.

## One runbook construct for every recurring moment

**A runbook is the written steps for a moment that recurs, followed rather than remembered; the response to a known failure is one kind.** An incident follows a runbook, and so does a handover, a commit and push, a pull request and a release. It is one of five kinds an agent's rule can take, each doing one job: a rule states what holds; a skill does one unit of work and opens a template; a runbook orders the steps of a moment and names the command and check for each; a command does the mechanical part of a step; a check reads an artifact and says whether the moment was done.

**A runbook is one Markdown file with a JSON head, and the head is versioned surface.** The head names the runbook, its triggers, its steps by id with the command or rule each carries, the check that reads the result, and whether the moment blocks the end of a turn and whether a step is a trust step. The body is the reader's page. A page points at its check by name and holds no check text, and a trigger is claimed by one runbook only. The shape is `refs/devex/workspace/docs/templates/runbook/runbook-template.md`.

**A runbook states no rule.** What decides a step is the rule it names, and a runbook that restated one would give it a second home. A second construct for the agent's own moments, or steps inside each skill, were weighed and not taken: two formats would fork the first time a moment is both, as a release is, and a moment crosses skills.

**Who is reached on call is not declared anywhere yet; declaring it in the estate is proposed.** The incident order names no person and the estate holds no key for one today, so who do I call is answered by the team's own, and no tool reads it.

**Closing an incident owes something back.** The loop is only closed when what it taught has landed where the next person will meet it: the owning chapter, a check that fires at write time, or a register row only where a choice was weighed, an answer reversed or a conflict settled.

## What this phase never does

**It never becomes the place a rule lives.** A rule discovered in an incident belongs in the chapter that owns it. Left in an incident record, it is a rule nobody outside that incident will ever read.

**It never edits built output to make a symptom go away.** That works, ships, and disappears at the next build.
