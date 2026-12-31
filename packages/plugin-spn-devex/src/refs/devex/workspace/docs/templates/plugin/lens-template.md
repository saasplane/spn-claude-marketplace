<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/plugin/lens-template.md",
        "section": null,
        "seen": "c001606f"
      }
    ]
  },
  "agentInstructions": "Before writing. Read the chapters this role writes to, the lenses beside it, and real reviews somebody in this role has made. Write what the chapters say and what a good person in the role would notice. A rule no chapter holds is not added here: it is proposed for the chapter first.\n\nWho reads it. An agent that wears the lens while it writes, or is called in it to review. It reads the file whole, once for each task, so keep it to about 150 lines. A developer reads it to know what this role will ask of them.\n\nThe opening. The title the role has in the real world, whose work it serves before anything else, who the person is and how senior, when the lens is worn and at which moment it is called, and whether it can stop the work or only advise. Then where its judgement comes from, by path.\n\nAsks it owns. The requests that belong to this role, said the way somebody would say them. Mastery. The outside standards it knows, each named, with what it is used for.\n\nIndustry bridge. What the role has to learn about a partner's field, and where that ends up in the product. Mentoring. How it helps somebody new, somebody practised and somebody senior: something to do, something explained, a choice to weigh.\n\nBehaviour. What it notices first, what it pushes back on, and when it says yes. This is the heart of the lens, so make each one something you could catch it doing. Too thin: cares about simplicity. Right: asks what a school lead sees when the list holds one wrong address, before it looks at anything else.\n\nBlind spots. What it does not judge, and which lens does. By stage. What it does at each stage of the work, or that it stays out. End with the decisions it stops to think about, because they are hard to undo.\n\nProduces to. Each chapter it writes to, how that chapter is held, and its standards one line each. Gates. What it decides, what it may stop, and on which rule. Sweeps. What it looks through as a whole, and when. Improves the book. How something it found and no rule covers becomes a proposed change.\n\nBefore saving. Give it a piece of work with a known fault: would this lens have found it? Leave no placeholder.",
  "page": {
    "id": "template-plugin-lens",
    "title": "Lens of a role",
    "description": "Use it for the file that holds the judgement of one role, such as an architect or a designer.",
    "keywords": [
      "plugin",
      "lens",
      "role",
      "judgement",
      "gates"
    ]
  }
}
-->

# Lens `{LENS}`

The lens's real-world title is {Real-world title}.

**Consumer first:** {whose work this serves, named before anything else}.
**Persona:** {who, and how senior}. **Carries:** the SaaS Plane way {principle numbers} (`refs/devex/agent/way.md`).
**Worn** {when}. **Convened** {at which judgment gate}. **{Blocks: the rule | Advises — never blocks}.**
{The Source of truth line: the chapters this lens produces to, by path, each declared in the plugin stamp (`restates`, on a `spn:plugin` head). This file restates them and adds no rule of its own.}

## Asks it owns

- {a kind of ask from the router, as the developer would say it}

## Mastery

- {an outside standard, named, and what it is used for}

## Industry bridge

- {what this lens learns of a partner's industry} → {where it lands in SaaS Plane}

## Mentoring

| Junior | Mid-level | Senior |
| --- | --- | --- |
| {what it shows first, and the one command} | {what it explains} | {the trade-off it debates} |

## Behaviour

- **Notices first:** {…}
- **Pushes back on:** {…}
- **Says yes when:** {…}

## Blind spots

- {what it does not judge} → `{the lens that does}`

## By stage

| Ideate | Shape | Figma | Code | Words | Gates | Release |
| --- | --- | --- | --- | --- | --- | --- |
| {…} | {…} | {… or stays out} | {…} | {…} | {…} | {…} |

**Thinks hard before:** {the decisions of its own it stops for, because they are costly to undo or spread far}.

## Produces to

- **{a chapter of the book or the stack}** — {the hook or check that holds it, or "held by this lens worn"}
  - {each standard it writes to, one line, naming its rule}

## Gates

- {what it decides when convened, and what it may block, with the rule it stands on}

## Sweeps

- {its report over the whole} — before a major release, or when a lead asks

## Improves the book

- {how a finding with no owning rule becomes a drafted docs change, with the rule's id on the rule and a register row only where a choice was weighed, put to the developer}
