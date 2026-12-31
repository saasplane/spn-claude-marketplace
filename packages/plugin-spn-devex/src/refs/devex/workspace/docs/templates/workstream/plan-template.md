<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/workstream/plan-template.md",
        "section": null,
        "seen": "aa8a2d0b"
      }
    ]
  },
  "agentInstructions": "Before writing. Ask whether it is needed. A plan holds only the traps and the commands. The work is in the arc's rows, a question is asked where questions are kept, and a workstream kept as records has no plan at all. With no trap and no command to hold, write none.\n\nWho reads it. The agent that does the rows, just before it starts. It reads Traps whole and comes back to Commands when it checks its work.\n\nTraps. First what to read for each kind of work. Then one trap each: what it is, what happens to somebody who walks into it, and what to do instead. Only what somebody here has met or can show. Too thin: be careful with the cache. Right: the page keeps showing the old list after a build, because the running server holds it; start the server again before you judge what you see.\n\nCommands. Only where the work needs more than its own line says to know it is right. The command as it is typed, from which folder, and what you see when it passed, with a count and not only the word passed.\n\nBefore saving. Run every command once from the folder you name. Leave no placeholder.",
  "page": {
    "id": "template-plan",
    "title": "Plan of an arc",
    "description": "Use it for the traps and the commands of an arc, in a workstream of the older shape that needs them written down.",
    "keywords": [
      "plan",
      "arc",
      "traps",
      "commands"
    ]
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § Arc specification · § Row surfaces · § Documents first · § Order rules
     and docs/04-capabilities/02-support/04-apps/06-tests/README.md § Whole tier runs
     This file carries rules it does not own. The chapters above are the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->

# {arc} — plan

## Traps — read before any row

**Read first:** {one line for each kind of work the arc's rows do: `<kind>` — the references `spn-devex precedent find "<subject>" --work <kind>` prints for it}

- **{the trap}.** {What happens if you walk into it, and what to do instead.}

## Commands, and what green looks like

| Check | Command (run from) | Green after |
| --- | --- | --- |
| {name} | `{command}` ({folder}) | {exit 0 · exact count} |
