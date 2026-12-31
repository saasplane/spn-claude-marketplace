<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/docs/capabilities/capability-template.md",
        "section": null,
        "seen": "fa1f6b42"
      }
    ]
  },
  "agentInstructions": "Before writing. Read the page of the construct, the standard of the stack this package is written in, and the package's code. Mark each part of the construct that the code handles the usual way, and each that it does not. The second list is this chapter. Write what is true now: what is not built yet is not in it.\n\nWho reads it. A developer, on the team or at a partner, about to change this package. They know the stack and may not know this construct. They read the opening to learn where to start, use Where to open the right file, and read the one special handling their change touches. The code's comments explain the line, so this chapter never does. Write you.\n\nThe opening. No heading beyond the title. What of the construct this package carries, and the decision that is not the usual pattern, in one paragraph. Too thin: this package implements invitations. Right: this package holds the invitation and its end, and one thing here is not the pattern: a list of invitations is written whole or not at all, so the count against the plan and the writes stand in one step.\n\nWhere. One row for each place the construct lives: the part, the path and what it is. This is the map a developer opens the code with. Every path must exist.\n\nFollows the pattern. One line for each pattern used unchanged, with a link to where the stack states it. Explain none. If everything follows the pattern, say so and stop: a short chapter is a good sign.\n\nSpecial handling. One ### for each method, flow or rule handled in another way, usually three to eight in a large construct. Why: the rule of the construct that forces it, and what breaks without it. What: what happens that the pattern does not do. How: the way it works, in words, with the one place in the code to read. A few lines of code, or a drawing of who calls whom, where the order is the point. Too thin: invitations are sent in a transaction. Right: why, a lead must never have to work out which half was sent; what, one bad address stops the whole list, and the answer gives a reason for each line; how, the service checks every line, counts the members and the waiting invitations, and writes in one step, and the emails are asked for only after the writes are kept.\n\nBetween modules. What this package takes from others for this construct, and what it gives them: calls, events, shared services. A table where there is more than one, each with why. Leave it out when it stands alone.\n\nThe page's head. The page opens with a head of its own above the first heading. The title is the construct, then the package: Invitation in the academies module. The description is one plain sentence of at most 160 characters that says what is true for the reader, with no figure and no slogan. The summary is one paragraph: what the page is, why somebody would read it, and how it runs. The head also names the construct it carries. Do not repeat any of them under the first heading.\n\nBefore saving. Open every path. Then ask somebody's question, such as where the seven days are counted, and find it from here. Leave no placeholder.",
  "page": {
    "id": "template-capability",
    "title": "Capability chapter",
    "description": "Use it for the chapter that tells a developer how one package carries one construct.",
    "keywords": [
      "capability",
      "package",
      "pattern",
      "special handling"
    ]
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/03-tree.md § Capabilities seat · § `Where` row
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->

# {Construct} in {package}

{What of the construct this package carries, and the decision that is not the usual pattern}

## Where

| Part of the construct | Lives in | What it is |
| --- | --- | --- |
| {Part} | `{path}` | {what it is} |

## Follows the pattern

- {Pattern}: [{where the stack states it}]({link})

## Special handling

### {Method, flow or rule}

**Why** {the rule that forces it, and what breaks without it}

**What** {what happens that the pattern does not do}

**How** {the way it works, and the one place to read}

## Between modules

| Direction | With | What | Why |
| --- | --- | --- | --- |
| {takes or gives} | {module} | {what} | {why} |
