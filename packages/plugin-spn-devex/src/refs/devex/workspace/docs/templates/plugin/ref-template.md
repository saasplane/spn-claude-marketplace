<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/plugin/ref-template.md",
        "section": null,
        "seen": "9ccd483e"
      }
    ]
  },
  "template": null,
  "page": null
}
-->

<!-- restates: {{docs/04-capabilities/<domain>/<chapter>.md}} @ {{hash}} · read by: {{skill}}, {{hook}} -->
<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/04-discipline.md § Restatement discipline
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- A ref repeats what a chapter says and adds nothing. The header names the chapter and its hash; restate-drift.ts reports the
     ref when the chapter moves, and lists a ref no skill or hook reads. Condensed, never a copy of the whole chapter:
     the rules a skill acts from, in the chapter's own terms. Copied from ref-template.md. -->
# {{Chapter title}} — restated

{{The rules, one line each with the chapter's parenthesis, in the chapter's terms, grouped as the chapter groups them. Facts and terms, never the
chapter's phrasing. Where the model is needed, point at `refs/constructs/…` instead of repeating it.}}

- {{…}} (`{{RULE.X.NNN}}` · {{level}} · {{holder}})
- {{…}} (`{{RULE.X.NNN}}` · GUIDE)
