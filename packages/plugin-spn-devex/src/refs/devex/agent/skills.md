<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/02-constructs/01-devex/03-agent/02-skills.md",
        "seen": "f49a4906"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/03-agent/02-skills/01-skills.md",
        "seen": "dccbb18e"
      }
    ]
  }
}
-->

# Skills — the closed vocabulary, and why a value spells its owner

**Source of truth:** the foundation's `02-constructs/01-devex/03-agent/02-skills.md` and `04-capabilities/01-devex/03-agent/02-skills/01-skills.md`. Read this as the restatement; the book governs.

**Read this before writing or renaming a skill.** The value, the folder and the shipping plugin have to agree, and only one of the three is something you type.

## A skill is matched, never routed

**A skill's description is written so a session can tell, from your words alone, whether this is the unit of work you want.** There is no intake step, because the classification already happened when you typed.

**So two skills with nearly the same description compete**, and the matching gets worse as the pair grows. A skill answering several close asks keeps one description and routes inside itself.

**A match needs the description in front of the session, so a `SKILL.md` opens with its frontmatter** (`RULE.DEVEX.AGENT.108` · MUST · skill:spn-devex/build). Its first line is `---`, then `name` and `description`; the `spn:plugin` head and anything else come after it. The runtime reads frontmatter only at the start of the file, and a skill that opens with anything else is still a command you can type, but the session is never offered it, so no ask in plain words reaches it. A check in the marketplace refuses one of its own plugins' `SKILL.md` files whose first line is not `---`, and reads no partner's file.

**A skill's description names every job the skill walks** (`RULE.DEVEX.AGENT.150` · GUIDE). The session chooses a skill by its description before it reads a single step, and a job the description leaves out is one it does without the skill.

## The execute skill fires when the developer gives the go

**The moment the developer gives the go, the `execute` skill carries it out, so the plan is never left to memory** (`RULE.DEVEX.AGENT.158` · MUST · skill:spn-devex/execute). Its description names the job: it plans from the orders, briefs every helper from its order, runs the full suites once per repository after the last review, and releases in chain order. It walks eight steps in this order: the scope (every decision answered, its change open, its orders made, each approved line a step of one; what is missing is said and no order starts); the plan (`workstream go plan`, any fault put right first); the briefs (`workstream go write`; a helper claims its order before it works); the orders (`workstream go start`, which approves no release; orders that wait on nothing run side by side, one at a time within a repository, each report folded with `workstream order report write`; a decision that changes mid-run holds only the orders it reaches, with `go hold --decision` and then `go resume --decision`); the review rounds (each round's changes built, released locally and switched to where used, only the touched tests run); the full runs (after the developer's last review, recorded in their words, the affected suites once per repository); the release (`workstream release approve` by the owner, then `release ship` in chain order); and the close (`workstream close` passes once every piece of the work is accounted for). A workstream of the old shape is walked by its change sheets until it closes. The skill states no rule of its own: the rules it follows stay in the chapters that own them.

## A value spells its owner, and a folder never does

**A skill's value is `{DOMAIN}_{SKILL}`, and the domain comes from the claim of the plugin that ships it** (`RULE.DEVEX.AGENT.025` · GUIDE). The skill values are one enum, `SPDevExAgentSkillType`, read in domain order: devex, product, surface, apps and infra. Within devex the values read in stage order with the three stage-less ones last, and apps and infra share the same six words.

```text
packages/plugin-spn-devex/src/skills/bootstrap/     →  DEVEX_BOOTSTRAP
packages/plugin-spn-product/src/skills/shape/       →  PRODUCT_SHAPE
packages/plugin-spn-surface/src/skills/design/      →  SURFACE_DESIGN
packages/plugin-spn-apps/src/skills/implement/      →  APPS_IMPLEMENT
packages/plugin-spn-infra/src/skills/implement/     →  INFRA_IMPLEMENT
```

**The folder name stays bare.** A plugin shipping into a shared vocabulary needs the prefix so nothing collides and so every value says who answers for it, but writing the prefix into the folder too would put one fact in two places, and the copy is the one that drifts.

**So conformance here is a three-way check: the folder, the value derived from it, and the plugin that ships it must agree.** A value with no folder, or a folder with no value, is a defect a listing finds. The prefix names the owning domain, never a stage.

**The rule is wider than skills. Where an enum names something on disk, the two agree exactly.**

| Enum | Names |
| --- | --- |
| `SPDevExAgentLensType` | one lens file per value |
| `SPDevExAgentSkillType` | one skill folder per value: the folder bare, the value starting with the plugin's domain |
| `SPDocTemplateType` | the templates the `report` skill covers: one skill taking a template argument, never one skill per template |
| `SPAppsKindType` | one scaffold per value |
| `SPDevExDocSeatType` · `SPAppsSymbolGroupType` · `SPAppsTestTierType` | the folders those values name |

**Every template is realized by a skill.** The skill owns the sections, the page and, for the derived reports, the sources it must read first. Mechanics that need determinism are scripts or commands, and the skill reads their output rather than reasoning about it.

## The mappings are many-to-one

**A skill is mapped to a stage, never named after one** (`RULE.DEVEX.AGENT.014` · GUIDE). Proving a claim against the code is something every phase does, so a skill for it belongs to no single phase, and naming every skill after a phase would leave that one nowhere to sit. Each list changes on its own clock: adding a phase no longer implies adding a skill, and adding a skill no longer argues with the phase list.

**The same holds where a skill reaches the deterministic tool.** A skill drives a command group, and the two vocabularies are mapped rather than matched: one skill may span two groups, and one group may serve several skills.

## Skills and roles

**Each role on a team is served by the skills of its own work, and the agent fills every role that nobody holds** (`RULE.DEVEX.AGENT.249` · MUST · skill:spn-devex/ideate). The founder or product person is served by `PRODUCT_BRIEF`, `PRODUCT_SHAPE` and `DEVEX_IDEATE`; the architect by `DEVEX_IDEATE`, `DEVEX_BUILD` and a provider's `IMPLEMENT` for its contract step; the designer by `SURFACE_LANGUAGE`, `SURFACE_DESIGN` and a provider's `IMPLEMENT` for its web steps; the engineer by a provider's `IMPLEMENT`, `RUN` and `VERIFY` and the estate's `IMPLEMENT`. A person is never asked to switch a skill. The agent says which role it is taking and leaves that role's decisions with the person.

## The set is closed, and the product skills are Ideate's

**The skill set is one closed list across five plugins, and the ideate skill hands the product's parts to the product skills and its pages to the surface skills** (`RULE.DEVEX.AGENT.183` · MUST · skill:spn-devex/ideate). The product skills brief the industry, write the product's shape and read it back before Build takes the approved pages, shape growth, write the product's words and draw its business documents. The ideate skill runs the shaping and stays the one door: it never writes the product's parts or draws its pages itself.

**Growth and content are product skills, and neither waits for the Analytics module** (`RULE.DEVEX.AGENT.188` · GUIDE). A request for either is answered by its skill, `PRODUCT_GROWTH` or `PRODUCT_CONTENT`. Neither is linked to the Analytics module for now, so a figure is one read by hand from a named source on a named day.

## What a skill may never do

**A skill that states a rule stated nowhere else has become a second source nothing audits.** Name the chapter or the ref that holds the rule instead.

**A stack-agnostic skill needing a concrete step reads a file the stack's own provider folder ships.** Copying the skill per stack is what the provider folders exist to prevent.

**No plugin may name another plugin's file path.** A cross-plugin address is a name, never a path — a partner's install has no sibling directory to reach into.

**A path written in a plugin file names a file the installed plugins carry** (`RULE.DEVEX.AGENT.070` · GUIDE). A path the install does not carry sends the agent to nothing, and it writes the rule it expected to find.
